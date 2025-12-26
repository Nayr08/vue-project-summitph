<template>
    <div class="dashboard-wrapper">
        <!-- Header Navigation -->
        <nav class="dashboard-nav">
            <div class="nav-content">
                <div class="logo-section">
                    <i class="ph-fill ph-mountains"></i>
                    <h1>SUMMIT<span class="accent">PH</span></h1>
                </div>
                <div class="button-group">
                    <button @click="goHome" class="home-btn">
                        <i class="ph ph-house"></i>
                        Back to Home
                    </button>
                    <button @click="logout" class="logout-btn">
                        <i class="ph ph-sign-out"></i>
                        Logout
                    </button>
                </div>
            </div>
        </nav>

        <!-- Main Content -->
        <div class="dashboard-container">
            <!-- Profile Section -->
            <section class="profile-section">
                <div class="profile-card">
                    <div class="profile-header">
                        <div class="avatar">
                            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                            </svg>
                        </div>
                        <div class="profile-info">
                            <h2>{{ userEmail }}</h2>
                            <p class="member-since">Member since {{ memberSince }}</p>
                        </div>
                    </div>
                    <div class="profile-stats">
                        <div class="stat-item">
                            <i class="ph ph-mountain"></i>
                            <div>
                                <span class="stat-label">Hikes</span>
                                <span class="stat-value">{{ hikesCompleted }}</span>
                            </div>
                        </div>
                        <div class="stat-item">
                            <i class="ph ph-path"></i>
                            <div>
                                <span class="stat-label">Distance</span>
                                <span class="stat-value">{{ totalDistance }} km</span>
                            </div>
                        </div>
                        <div class="stat-item">
                            <i class="ph ph-arrow-up"></i>
                            <div>
                                <span class="stat-label">Elevation</span>
                                <span class="stat-value">{{ totalElevation }} m</span>
                            </div>
                        </div>
                    </div>
                    <button @click="startAdventure" class="start-adventure-btn">
                        <i class="ph ph-play-circle"></i>
                        Start Adventure
                    </button>
                </div>
            </section>

            <!-- Tabs Navigation -->
            <div class="tabs-container">
                <button v-for="tab in tabs" :key="tab.id" @click="activeTab = tab.id"
                    :class="['tab-btn', { active: activeTab === tab.id }]">
                    {{ tab.label }}
                </button>
            </div>

            <!-- Bookings Tab -->
            <section v-if="activeTab === 'bookings'" class="content-section">
                <div class="section-header">
                    <h3 class="section-title">My Bookings</h3>
                </div>
                <div v-if="bookings.length > 0" class="bookings-grid">
                    <div v-for="(booking, idx) in bookings" :key="booking.id" class="booking-card-wrapper"
                        :style="{ animationDelay: idx * 0.1 + 's' }">
                        <div class="booking-card-flip"
                            :class="{ flipped: flippedBookings[booking.id], cancelled: booking.status.toLowerCase() === 'cancelled' }"
                            @click="toggleFlip(booking.id)">
                            <!-- Front of card -->
                            <div class="booking-card-front">
                                <div class="booking-image">
                                    <img :src="getMountainImageUrl(booking.imageUrl)" :alt="booking.trailName" />
                                    <span v-if="booking.status.toLowerCase() === 'cancelled'"
                                        class="countdown-badge cancelled">
                                        Cancelled
                                    </span>
                                    <span v-else-if="isUpcoming(booking.date)" class="countdown-badge"
                                        :class="{ 'hike-now': getDaysUntil(booking.date) === 0 }">
                                        <span v-if="getDaysUntil(booking.date) > 0">{{ getDaysUntil(booking.date) }}d to
                                            go</span>
                                        <span v-else>0d HIKE NOW</span>
                                    </span>
                                    <span v-else class="countdown-badge completed">
                                        completed
                                    </span>
                                </div>
                                <div class="booking-details">
                                    <h4>{{ booking.trailName }}</h4>
                                    <p class="location"><i class="ph ph-map-pin"></i> {{ booking.location }}</p>
                                    <p class="date"><i class="ph ph-calendar"></i> {{ formatDate(booking.date) }}</p>
                                    <p class="difficulty" :class="'diff-' + booking.difficulty.toLowerCase()">
                                        <i class="ph ph-mountain"></i> {{ booking.difficulty }}
                                    </p>
                                    <p class="price">₱{{ (booking.price * booking.hikers.length) +
                                        calculateAddonsTotal(booking.addons) }}</p>
                                    <button @click.stop="toggleFlip(booking.id)" class="details-btn">
                                        View Details
                                    </button>
                                </div>
                            </div>

                            <!-- Back of card -->
                            <div class="booking-card-back" @click="toggleFlip(booking.id)">
                                <div class="booking-back-content">
                                    <h4>{{ booking.trailName }}</h4>
                                    <div class="detail-item">
                                        <span class="label">Hikers ({{ booking.hikers.length }}):</span>
                                    </div>
                                    <div v-for="hiker in booking.hikers" :key="hiker.id" class="hiker-item">
                                        <p class="hiker-name">{{ hiker.hiker_name }}</p>
                                    </div>
                                    <div class="detail-item">
                                        <span class="label">Duration:</span>
                                        <span class="value">{{ booking.duration }}</span>
                                    </div>
                                    <div class="detail-item">
                                        <span class="label">Elevation:</span>
                                        <span class="value">{{ booking.elevation }}</span>
                                    </div>
                                    <div class="detail-item">
                                        <span class="label">Difficulty:</span>
                                        <span class="value">{{ booking.difficulty }}</span>
                                    </div>
                                    <div class="detail-item">
                                        <span class="label">Location:</span>
                                        <span class="value">{{ booking.location }}</span>
                                    </div>
                                    <div class="detail-item">
                                        <span class="label">Booking Date:</span>
                                        <span class="value">{{ formatDate(booking.date) }}</span>
                                    </div>
                                    <div class="detail-item">
                                        <span class="label">Price per Hiker:</span>
                                        <span class="value price">₱{{ booking.price }}</span>
                                    </div>
                                    <div v-if="booking.addons.length > 0" class="detail-item">
                                        <span class="label">Add-ons:</span>
                                    </div>
                                    <div v-for="addon in booking.addons" :key="addon.id" class="addon-item">
                                        <p class="addon-name">{{ addon.addon_name }} x{{ addon.quantity }} - ₱{{
                                            addon.addon_price * addon.quantity }}</p>
                                    </div>
                                    <div class="detail-item total-price">
                                        <span class="label">Total Price:</span>
                                        <span class="value price">₱{{ (booking.price * booking.hikers.length) +
                                            calculateAddonsTotal(booking.addons) }}</span>
                                    </div>
                                    <div class="booking-actions">
                                        <button v-if="booking.status.toLowerCase() !== 'cancelled'"
                                            @click.stop="openEditModal(booking)" class="edit-btn">
                                            <i class="ph ph-pencil"></i> Edit
                                        </button>
                                        <button v-if="booking.status.toLowerCase() !== 'cancelled'"
                                            @click.stop="cancelBooking(booking.id)" class="cancel-btn">
                                            <i class="ph ph-x-circle"></i> Cancel
                                        </button>
                                        <button @click.stop="toggleFlip(booking.id)" class="back-btn">
                                            ← Back
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div v-else class="empty-state">
                    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                            d="M12 8v4m0 4v.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                    </svg>
                    <p>No {{ activeBookingFilter.toLowerCase() }} bookings yet. <router-link to="/">Start your
                            adventure!</router-link></p>
                </div>
            </section>

            <!-- Achievements Tab -->
            <section v-if="activeTab === 'achievements'" class="content-section">
                <h3 class="section-title">Your Achievements</h3>
                <div class="achievements-grid">
                    <div v-for="achievement in achievements" :key="achievement.id" class="achievement-card">
                        <div class="achievement-icon" :class="achievement.unlocked ? 'unlocked' : 'locked'">
                            {{ achievement.icon }}
                        </div>
                        <h4>{{ achievement.title }}</h4>
                        <p>{{ achievement.description }}</p>
                        <span v-if="achievement.unlocked" class="unlocked-badge">
                            Unlocked
                        </span>
                        <span v-else class="locked-badge">
                            Locked
                        </span>
                    </div>
                </div>
            </section>

            <!-- Edit Booking Modal -->
            <transition name="fade">
                <div v-if="editingBooking" class="modal-overlay" @click="closeEditModal">
                    <div class="modal-content" @click.stop>
                        <div class="modal-header">
                            <h2>Edit Booking</h2>
                            <button @click="closeEditModal" class="modal-close">×</button>
                        </div>
                        <div class="modal-body">
                            <div class="edit-section">
                                <h3>Edit Booking</h3>
                                <p class="booking-ref">Booking ID: {{ editingBooking.id }}</p>

                                <!-- Trail Selector (Trails within the mountain) -->
                                <div class="edit-field">
                                    <label>Select Trail Route</label>
                                    <p class="mountain-name">📍 {{ editingBooking.trailName }}</p>
                                    <select
                                        v-if="editingBooking.trailsAvailable && editingBooking.trailsAvailable.length > 0"
                                        v-model="editingBooking.selectedTrail" class="trail-select">
                                        <option v-for="(trail, idx) in editingBooking.trailsAvailable" :key="idx"
                                            :value="trail">
                                            {{ trail }}
                                        </option>
                                    </select>
                                    <div v-else class="no-trails-msg">
                                        <p>No alternative trails available for this mountain</p>
                                    </div>
                                    <p class="trail-info">
                                        Selected: <strong>{{ editingBooking.selectedTrail || 'No trail selected'
                                            }}</strong>
                                    </p>
                                </div>

                                <div class="edit-field">
                                    <label>Booking Date</label>
                                    <input type="date" v-model="editingBooking.date" />
                                </div>

                                <div class="edit-field">
                                    <label>Hikers ({{ editingBooking.hikers.length }})</label>
                                    <div class="hikers-list">
                                        <div v-for="(hiker, idx) in editingBooking.hikers" :key="idx"
                                            class="hiker-edit">
                                            <input v-model="hiker.hiker_name" placeholder="Hiker name" />
                                            <input v-model.number="hiker.hiker_age" type="number" placeholder="Age" />
                                            <button @click="removeHiker(idx)" class="remove-btn">Remove</button>
                                        </div>
                                    </div>
                                    <button @click="addHikerRow" class="add-btn">+ Add Hiker</button>
                                </div>

                                <div class="edit-field">
                                    <label>Add-ons</label>
                                    <div v-if="editingBooking.addons.length > 0" class="addons-list">
                                        <div v-for="(addon, idx) in editingBooking.addons" :key="idx"
                                            class="addon-edit">
                                            <div class="addon-info">
                                                <span class="addon-name">{{ addon.addon_name }}</span>
                                                <span class="addon-price">₱{{ addon.addon_price }}</span>
                                            </div>
                                            <div class="addon-controls">
                                                <input v-model.number="addon.quantity" type="number" min="0"
                                                    placeholder="Qty" class="qty-input" />
                                                <button @click="removeAddon(idx)" class="remove-btn">Remove</button>
                                            </div>
                                        </div>
                                    </div>
                                    <div v-else class="no-addons-msg">
                                        <p>No add-ons in this booking</p>
                                    </div>

                                    <!-- Available Add-ons Browser -->
                                    <div class="available-addons">
                                        <h4>Add More Add-ons</h4>
                                        <div v-if="availableAddons.length > 0" class="addons-browser">
                                            <div v-for="addon in availableAddons" :key="addon.id" class="addon-option">
                                                <div class="addon-details">
                                                    <span class="addon-title">{{ addon.name }}</span>
                                                    <span class="addon-cat">{{ addon.category }}</span>
                                                    <p class="addon-desc">{{ addon.description }}</p>
                                                    <span class="addon-price-tag">₱{{ addon.price }}</span>
                                                </div>
                                                <button @click="addAddonToBooking(addon)" class="add-addon-btn">
                                                    <i class="ph ph-plus"></i> Add
                                                </button>
                                            </div>
                                        </div>
                                        <div v-else class="no-addons-available">
                                            <p>No add-ons available</p>
                                        </div>
                                    </div>
                                </div>

                                <div class="price-summary">
                                    <div class="price-row">
                                        <span>Base Price ({{ editingBooking.hikers.length }} hiker{{
                                            editingBooking.hikers.length !== 1 ? 's' : '' }})</span>
                                        <span>₱{{ editingBooking.price * editingBooking.hikers.length }}</span>
                                    </div>
                                    <div v-if="addonsTotal > 0" class="price-row">
                                        <span>Add-ons</span>
                                        <span>₱{{ addonsTotal }}</span>
                                    </div>
                                    <div class="price-row total">
                                        <span>New Total</span>
                                        <span>₱{{ (editingBooking.price * editingBooking.hikers.length) + addonsTotal
                                            }}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button @click="closeEditModal" class="btn-cancel">Cancel</button>
                            <button @click="saveChanges" class="btn-save">Save Changes</button>
                        </div>
                    </div>
                </div>
            </transition> <!-- Statistics Tab -->
            <section v-if="activeTab === 'statistics'" class="content-section">
                <h3 class="section-title">Adventure Statistics</h3>
                <div class="stats-container">
                    <div class="stat-card">
                        <h4>Elevation Conquered</h4>
                        <div class="stat-chart">
                            <div class="chart-bar" :style="{ height: elevationPercentage + '%' }"></div>
                        </div>
                        <p>{{ totalElevation }} m / 10,000 m goal</p>
                    </div>
                    <div class="stat-card">
                        <h4>Distance Traveled</h4>
                        <div class="stat-chart">
                            <div class="chart-bar" :style="{ height: distancePercentage + '%' }"></div>
                        </div>
                        <p>{{ totalDistance }} km / 100 km goal</p>
                    </div>
                    <div class="stat-card">
                        <h4>Hikes This Year</h4>
                        <div class="stat-number">{{ hikesThisYear }}</div>
                        <p>Steady progress!</p>
                    </div>
                </div>
            </section>

            <!-- Notification Modal -->
            <div v-if="notification.show" class="notification-modal" :class="`notification-${notification.type}`">
                <div class="notification-content">
                    <p>{{ notification.message }}</p>
                    <button @click="notification.show = false" class="notification-close">✕</button>
                </div>
            </div>

            <!-- Confirmation Modal -->
            <div v-if="confirmModal.show" class="confirm-modal-overlay">
                <div class="confirm-modal">
                    <div class="confirm-modal-header">
                        <h2>{{ confirmModal.title }}</h2>
                        <button class="confirm-close" @click="closeConfirmModal">✕</button>
                    </div>
                    <div class="confirm-modal-body">
                        <p>{{ confirmModal.message }}</p>
                    </div>
                    <div class="confirm-modal-footer">
                        <button class="confirm-cancel" @click="closeConfirmModal">No, Keep It</button>
                        <button class="confirm-confirm" @click="executeConfirmAction">Yes, Cancel</button>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import { useAuthStore } from '../stores/auth'
import { supabase, getMountainImageUrl } from '../lib/supabase'
import { fetchAchievementDefinitions, fetchUserAchievements } from '../lib/supabase'

export default {
    name: 'Dashboard',
    data() {
        return {
            activeTab: 'bookings',
            userEmail: '',
            memberSince: '',
            hikesCompleted: 0,
            hikesThisYear: 0,
            totalDistance: 0,
            totalElevation: 0,
            bookings: [],
            achievements: [],
            allAchievementDefinitions: [],
            flippedBookings: {}, // Track which booking cards are flipped
            editingBooking: null, // For edit modal
            activeBookingFilter: 'All',
            availableTrails: [], // For trail selector in edit modal
            availableAddons: [], // For addon selector in edit modal
            notification: {
                show: false,
                message: '',
                type: 'success' // 'success', 'error', 'warning'
            },
            confirmModal: {
                show: false,
                title: '',
                message: '',
                action: null,
                actionData: null
            },
            tabs: [
                { id: 'bookings', label: 'My Bookings' },
                { id: 'achievements', label: 'Achievements' },
                { id: 'statistics', label: 'Statistics' }
            ],
            authStore: null
        }
    },
    computed: {
        elevationPercentage() {
            const numericElevation = typeof this.totalElevation === 'string'
                ? parseInt(this.totalElevation.replace(/[^0-9]/g, ''))
                : this.totalElevation
            return Math.min((numericElevation / 10000) * 100, 100)
        },
        distancePercentage() {
            return Math.min((this.totalDistance / 100) * 100, 100)
        },
        addonsTotal() {
            if (!this.editingBooking) return 0
            return this.editingBooking.addons.reduce((sum, addon) => {
                return sum + (addon.addon_price * addon.quantity)
            }, 0)
        },
        filteredBookings() {
            if (this.activeBookingFilter === 'All') {
                return this.bookings
            }
            return this.bookings.filter(booking => {
                const status = booking.status || ''
                return status.toLowerCase() === this.activeBookingFilter.toLowerCase()
            })
        }
    },
    async mounted() {
        this.authStore = useAuthStore()
        await this.loadUserData()
        await this.loadBookings()
        await this.loadAvailableTrails()
        await this.loadAvailableAddons()
        await this.loadAchievements()
        this.updateAchievementProgress()
    },
    methods: {
        // Get mountain image URL (from bucket or external URL)
        getMountainImageUrl(filename) {
            return getMountainImageUrl(filename)
        },

        async loadUserData() {
            try {
                const email = localStorage.getItem('userEmail')
                if (!email) {
                    this.$router.push('/')
                    return
                }

                this.userEmail = email
                const createdDate = localStorage.getItem('userCreatedAt')
                if (createdDate) {
                    this.memberSince = new Date(createdDate).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long'
                    })
                } else {
                    this.memberSince = new Date().toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long'
                    })
                }

                // Calculate stats - only count COMPLETED bookings
                const completedBookings = this.bookings.filter(b =>
                    b.status && b.status.toLowerCase() === 'completed'
                )
                this.hikesCompleted = completedBookings.length
                this.hikesThisYear = completedBookings.filter(b => {
                    const year = new Date(b.date).getFullYear()
                    return year === new Date().getFullYear()
                }).length
            } catch (error) {
                console.error('Error loading user data:', error)
            }
        },

        async loadBookings() {
            try {
                const email = localStorage.getItem('userEmail')
                if (!email) return

                const { data, error } = await supabase
                    .from('bookings')
                    .select('*')
                    .eq('email', email)

                if (error) {
                    console.error('Error fetching bookings:', error)
                    return
                }

                // Map bookings with trail details
                if (data) {
                    this.bookings = await Promise.all(
                        data.map(async (booking) => {
                            const trail = await this.getTrailDetails(booking.mountain_id)
                            const { data: hikersData, error: hikersError } = await supabase
                                .from('hikers')
                                .select('*')
                                .eq('booking_id', booking.id)

                            const { data: addonsData, error: addonsError } = await supabase
                                .from('booking_addons')
                                .select('*')
                                .eq('booking_id', booking.id)

                            const hikers = !hikersError ? (hikersData || []) : []
                            const addons = !addonsError ? (addonsData || []) : []

                            return {
                                id: booking.id,
                                mountain_id: booking.mountain_id,
                                trailName: trail?.name || 'Unknown Trail',
                                location: trail?.location || 'Unknown Location',
                                date: booking.booking_date,
                                difficulty: trail?.difficulty || 'Unknown',
                                price: trail?.price || 0,
                                imageUrl: trail?.image || 'https://via.placeholder.com/400x300?text=Trail',
                                status: (booking.booking_status && booking.booking_status.toLowerCase() === 'cancelled') ? 'Cancelled' : this.getBookingStatus(booking.booking_date),
                                elevation: trail?.elevation || 0,
                                duration: trail?.duration || '',
                                trailsAvailable: trail?.trails ? trail.trails.split(',').map(t => t.trim()) : [], // Parse comma-separated trails
                                selectedTrail: booking.trail_name || (trail?.trails ? trail.trails.split(',')[0].trim() : ''), // Current selected trail
                                hikers: hikers,
                                addons: addons
                            }
                        })
                    )

                    // Calculate stats - only count COMPLETED bookings
                    const completedBookings = this.bookings.filter(b =>
                        b.status && b.status.toLowerCase() === 'completed'
                    )
                    this.hikesCompleted = completedBookings.length
                    // Parse elevation from string format like "2,954m" to number
                    this.totalElevation = completedBookings.reduce((sum, b) => {
                        let elevValue = b.elevation || 0
                        if (typeof elevValue === 'string') {
                            elevValue = parseInt(elevValue.replace(/[^0-9]/g, '')) || 0
                        }
                        return sum + elevValue
                    }, 0)
                    this.totalDistance = completedBookings.length * 5 // Mock: assume ~5km per hike
                    this.hikesThisYear = completedBookings.filter(b => {
                        const year = new Date(b.date).getFullYear()
                        return year === new Date().getFullYear()
                    }).length
                }
            } catch (error) {
                console.error('Error loading bookings:', error)
            }
        },

        async getTrailDetails(mountainId) {
            try {
                const { data, error } = await supabase
                    .from('mountains')
                    .select('*')
                    .eq('id', mountainId)
                    .single()

                if (error) {
                    console.error('Error fetching trail:', error)
                    return null
                }

                return data
            } catch (error) {
                console.error('Error getting trail details:', error)
                return null
            }
        },

        formatElevation(elevation) {
            // Parse elevation string and format as number
            if (typeof elevation === 'string') {
                return parseInt(elevation.replace(/[^0-9]/g, '')) || 0
            }
            return elevation || 0
        },

        getBookingStatus(bookingDate) {
            const date = new Date(bookingDate)
            const today = new Date()
            return date > today ? 'Upcoming' : 'Completed'
        },

        async loadAvailableTrails() {
            try {
                const { data, error } = await supabase
                    .from('mountains')
                    .select('id, name, location, price, difficulty, elevation, duration')
                    .eq('available', 'yes')
                    .order('name', { ascending: true })

                if (error) {
                    console.error('Error fetching trails:', error)
                    return
                }

                this.availableTrails = data || []
            } catch (error) {
                console.error('Error in loadAvailableTrails:', error)
            }
        },

        async loadAvailableAddons() {
            try {
                const { data, error } = await supabase
                    .from('addon_list')
                    .select('id, name, price, category, description')
                    .eq('is_available', true)
                    .order('category', { ascending: true })

                if (error) {
                    console.error('Error fetching addons:', error)
                    return
                }

                this.availableAddons = data || []
            } catch (error) {
                console.error('Error in loadAvailableAddons:', error)
            }
        },

        async loadAchievements() {
            try {
                const email = localStorage.getItem('userEmail')
                if (!email) return

                // Fetch all achievement definitions
                this.allAchievementDefinitions = await fetchAchievementDefinitions()

                // Fetch user's unlocked achievements
                const unlockedAchievements = await fetchUserAchievements(email)
                const unlockedIds = new Set(unlockedAchievements.map(a => a.achievement_id))

                // Map achievements with unlock status
                this.achievements = this.allAchievementDefinitions.map(def => ({
                    id: def.id,
                    icon: def.icon,
                    title: def.name,
                    description: def.description,
                    category: def.category,
                    unlocked: unlockedIds.has(def.id),
                    unlockedDate: unlockedAchievements.find(a => a.achievement_id === def.id)?.unlocked_at || ''
                }))
            } catch (error) {
                console.error('Error loading achievements:', error)
            }
        },

        updateAchievementProgress() {
            // Parse elevation properly
            const numericElevation = this.totalElevation

            // Check which achievements should be unlocked based on current stats
            // Peak Seeker - 5 hikes
            if (this.hikesCompleted >= 5) {
                const achievement = this.achievements.find(a => a.title === 'Peak Seeker')
                if (achievement && !achievement.unlocked) {
                    this.unlockAchievementForUser('Peak Seeker')
                }
            }

            // Summit Master - 5000m elevation
            if (numericElevation >= 5000) {
                const achievement = this.achievements.find(a => a.title === 'Summit Master')
                if (achievement && !achievement.unlocked) {
                    this.unlockAchievementForUser('Summit Master')
                }
            }

            // Trail Blazer - 10 different trails
            if (this.hikesCompleted >= 10) {
                const achievement = this.achievements.find(a => a.title === 'Trail Blazer')
                if (achievement && !achievement.unlocked) {
                    this.unlockAchievementForUser('Trail Blazer')
                }
            }

            // Marathon Hiker - 50km
            if (this.totalDistance >= 50) {
                const achievement = this.achievements.find(a => a.title === 'Marathon Hiker')
                if (achievement && !achievement.unlocked) {
                    this.unlockAchievementForUser('Marathon Hiker')
                }
            }
        },

        async unlockAchievementForUser(achievementTitle) {
            try {
                const email = localStorage.getItem('userEmail')
                if (!email) return

                const achievement = this.allAchievementDefinitions.find(a => a.name === achievementTitle)
                if (!achievement) return

                // Call Supabase to unlock
                const { data, error } = await supabase
                    .from('user_achievements')
                    .insert([{
                        email,
                        achievement_id: achievement.id
                    }])

                // Ignore RLS errors (code 42501) and unique constraint errors (23505) - still update local state
                if (error && error.code !== '42501' && error.code !== '23505') {
                    console.error('Error unlocking achievement:', error)
                    return
                }

                // Update local state regardless of RLS policy
                const achievementCard = this.achievements.find(a => a.id === achievement.id)
                if (achievementCard) {
                    achievementCard.unlocked = true
                    achievementCard.unlockedDate = new Date().toISOString()
                    console.log('✅ Achievement unlocked (local):', achievementTitle)
                }
            } catch (error) {
                console.error('Error in unlockAchievementForUser:', error)
            }
        },

        formatDate(dateString) {
            return new Date(dateString).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            })
        },

        viewBookingDetails(booking) {
            // Navigate to booking details or show modal
            console.log('Viewing booking details:', booking)
        },

        getStatusIcon(status) {
            const icons = {
                'Upcoming': 'ph ph-calendar-blank',
                'Completed': 'ph ph-check-circle',
                'Cancelled': 'ph ph-x-circle'
            }
            return icons[status] || 'ph ph-info'
        },

        isUpcoming(date) {
            const bookingDate = new Date(date)
            const today = new Date()
            return bookingDate > today
        },

        getDaysUntil(date) {
            const bookingDate = new Date(date)
            const today = new Date()
            // Set time to start of day for accurate day difference
            today.setHours(0, 0, 0, 0)
            bookingDate.setHours(0, 0, 0, 0)
            const timeDiff = bookingDate - today
            const daysDiff = Math.floor(timeDiff / (1000 * 3600 * 24))
            return daysDiff > 0 ? daysDiff : 0
        },

        showNotification(message, type = 'success') {
            this.notification = {
                show: true,
                message,
                type
            }
            // Auto-hide after 3 seconds
            setTimeout(() => {
                this.notification.show = false
            }, 3000)
        },

        toggleFlip(bookingId) {
            // Toggle flip state for the booking card
            // Ensure the property exists first
            if (!(bookingId in this.flippedBookings)) {
                this.flippedBookings[bookingId] = false
            }
            // Create a new object to trigger reactivity
            this.flippedBookings = { ...this.flippedBookings, [bookingId]: !this.flippedBookings[bookingId] }
            console.log('Flipped:', bookingId, this.flippedBookings[bookingId])
        },

        startAdventure() {
            // Navigate to the map viewer to start booking
            this.$router.push({ name: 'map' })
        },

        async logout() {
            try {
                this.authStore = useAuthStore()
                this.authStore.logout()
                this.$router.push('/')
            } catch (error) {
                console.error('Error logging out:', error)
            }
        },
        goHome() {
            this.$router.push('/');
        },

        openEditModal(booking) {
            // Deep clone the booking to avoid modifying original while editing
            this.editingBooking = {
                ...booking,
                hikers: JSON.parse(JSON.stringify(booking.hikers)),
                addons: JSON.parse(JSON.stringify(booking.addons)),
                originalHikerIds: booking.hikers.map(h => h.id), // Track original hiker IDs for deletion
                originalAddonIds: booking.addons.map(a => a.id) // Track original addon IDs for deletion
            }
        },

        closeEditModal() {
            this.editingBooking = null
        },

        async cancelBooking(bookingId) {
            try {
                this.confirmModal = {
                    show: true,
                    title: 'Cancel Booking',
                    message: 'Are you sure you want to cancel this booking? This action cannot be undone.',
                    action: 'confirmCancelBooking',
                    actionData: bookingId
                }
            } catch (error) {
                console.error('Error in cancelBooking:', error)
                this.showNotification('Failed to cancel booking: ' + error.message, 'error')
            }
        },

        async confirmCancelBooking(bookingId) {
            try {
                const { data, error } = await supabase
                    .from('bookings')
                    .update({
                        booking_status: 'cancelled'
                    })
                    .eq('id', bookingId)
                    .select()

                if (error) {
                    console.error('Error cancelling booking:', error)
                    this.showNotification('Failed to cancel booking. Please try again.', 'error')
                    return
                }

                // Update the booking status in local state
                const booking = this.bookings.find(b => b.id === bookingId)
                if (booking) {
                    booking.status = 'Cancelled'
                }

                this.showNotification('Booking cancelled successfully', 'success')
                this.closeConfirmModal()
            } catch (error) {
                console.error('Error in confirmCancelBooking:', error)
                this.showNotification('Failed to cancel booking: ' + error.message, 'error')
            }
        },

        closeConfirmModal() {
            this.confirmModal = {
                show: false,
                title: '',
                message: '',
                action: null,
                actionData: null
            }
        },

        executeConfirmAction() {
            if (this.confirmModal.action === 'confirmCancelBooking') {
                this.confirmCancelBooking(this.confirmModal.actionData)
            }
        },

        addHikerRow() {
            if (this.editingBooking) {
                this.editingBooking.hikers.push({
                    hiker_name: '',
                    hiker_age: null
                })
            }
        },

        removeHiker(idx) {
            if (this.editingBooking) {
                this.editingBooking.hikers.splice(idx, 1)
            }
        },

        removeAddon(idx) {
            if (this.editingBooking) {
                this.editingBooking.addons.splice(idx, 1)
            }
        },

        addAddonToBooking(addon) {
            if (!this.editingBooking) return

            // Check if addon is already added
            const existingAddon = this.editingBooking.addons.find(a => a.addon_name === addon.name)
            if (existingAddon) {
                existingAddon.quantity = (existingAddon.quantity || 1) + 1
            } else {
                // Add new addon to booking
                this.editingBooking.addons.push({
                    addon_name: addon.name,
                    addon_price: parseFloat(addon.price),
                    quantity: 1
                })
            }
        },

        calculateAddonsTotal(addons) {
            return addons.reduce((sum, addon) => sum + (addon.addon_price * addon.quantity), 0)
        },

        async saveChanges() {
            try {
                // Validate hikers before saving
                for (const hiker of this.editingBooking.hikers) {
                    if (!hiker.hiker_name || hiker.hiker_age === null || hiker.hiker_age === undefined) {
                        this.showNotification('Please fill in all hiker details (name and age)', 'error')
                        return
                    }
                }

                console.log('Saving booking changes:', {
                    id: this.editingBooking.id,
                    newDate: this.editingBooking.date,
                    mountainId: this.editingBooking.mountain_id,
                    selectedTrail: this.editingBooking.selectedTrail,
                    hikers: this.editingBooking.hikers,
                    addons: this.editingBooking.addons
                })

                // Calculate total price (mountain price stays the same, only trail name changes)
                const basePrice = this.editingBooking.price
                const addonsTotal = this.editingBooking.addons.reduce((sum, addon) => {
                    return sum + (addon.addon_price * addon.quantity)
                }, 0)
                const newTotalPrice = (basePrice * this.editingBooking.hikers.length) + addonsTotal

                console.log('Price calculation:', { basePrice, addonsTotal, newTotalPrice })

                // Update booking date, trail, total price in supabase
                const userEmail = localStorage.getItem('userEmail')
                const { data: updateData, error: bookingError } = await supabase
                    .from('bookings')
                    .update({
                        booking_date: this.editingBooking.date,
                        mountain_id: this.editingBooking.mountain_id,
                        trail_name: this.editingBooking.selectedTrail,
                        total_price: newTotalPrice,
                        number_of_hikers: this.editingBooking.hikers.length
                    })
                    .eq('id', this.editingBooking.id)
                    .select()

                console.log('Booking update result:', { data: updateData, bookingError, id: this.editingBooking.id, userEmail })
                if (bookingError) {
                    console.error('RLS or other error:', bookingError)
                    throw bookingError
                }
                if (!updateData || updateData.length === 0) {
                    console.warn('No rows updated - possible RLS policy issue or ID mismatch')
                    throw new Error('Failed to update booking - no rows affected')
                }

                // Update hikers
                for (const hiker of this.editingBooking.hikers) {
                    if (hiker.id) {
                        // Update existing hiker
                        const { error: hikerError } = await supabase
                            .from('hikers')
                            .update({
                                hiker_name: hiker.hiker_name,
                                hiker_age: parseInt(hiker.hiker_age)
                            })
                            .eq('id', hiker.id)

                        if (hikerError) {
                            console.error('Error updating hiker:', hikerError)
                            throw hikerError
                        }
                    } else {
                        // Insert new hiker - check if it has required fields
                        if (!hiker.hiker_name || hiker.hiker_age === null) {
                            continue
                        }
                        const { error: insertError } = await supabase
                            .from('hikers')
                            .insert([{
                                booking_id: this.editingBooking.id,
                                hiker_name: hiker.hiker_name,
                                hiker_age: parseInt(hiker.hiker_age)
                            }])

                        if (insertError) {
                            console.error('Error inserting new hiker:', insertError)
                            throw insertError
                        }
                    }
                }

                // Delete hikers that were removed
                const currentHikerIds = this.editingBooking.hikers
                    .filter(h => h.id) // Only existing hikers have IDs
                    .map(h => h.id)
                const hikerIdsToDelete = this.editingBooking.originalHikerIds.filter(
                    id => !currentHikerIds.includes(id)
                )
                for (const hikerId of hikerIdsToDelete) {
                    const { error: deleteError } = await supabase
                        .from('hikers')
                        .delete()
                        .eq('id', hikerId)

                    if (deleteError) {
                        console.error('Error deleting hiker:', deleteError)
                        throw deleteError
                    }
                    console.log('Deleted hiker with ID:', hikerId)
                }

                // Update add-ons
                for (const addon of this.editingBooking.addons) {
                    if (addon.id) {
                        // Update existing addon quantity
                        const { error: addonError } = await supabase
                            .from('booking_addons')
                            .update({
                                quantity: parseInt(addon.quantity) || 0
                            })
                            .eq('id', addon.id)

                        if (addonError) {
                            console.error('Error updating addon:', addonError)
                            throw addonError
                        }
                    } else {
                        // Insert new addon
                        if (!addon.addon_name || !addon.addon_price) {
                            continue
                        }
                        const { error: insertError } = await supabase
                            .from('booking_addons')
                            .insert([{
                                booking_id: this.editingBooking.id,
                                addon_name: addon.addon_name,
                                addon_price: addon.addon_price,
                                quantity: parseInt(addon.quantity) || 1
                            }])

                        if (insertError) {
                            console.error('Error inserting new addon:', insertError)
                            throw insertError
                        }
                    }
                }

                // Delete add-ons that were removed
                const currentAddonIds = this.editingBooking.addons
                    .filter(a => a.id) // Only existing addons have IDs
                    .map(a => a.id)
                const addonIdsToDelete = this.editingBooking.originalAddonIds.filter(
                    id => !currentAddonIds.includes(id)
                )
                for (const addonId of addonIdsToDelete) {
                    const { error: deleteError } = await supabase
                        .from('booking_addons')
                        .delete()
                        .eq('id', addonId)

                    if (deleteError) {
                        console.error('Error deleting addon:', deleteError)
                        throw deleteError
                    }
                    console.log('Deleted addon with ID:', addonId)
                }

                // Reload bookings to reflect changes
                await this.loadBookings()
                this.closeEditModal()
                this.showNotification('Booking updated successfully!', 'success')
            } catch (error) {
                console.error('Error saving changes:', error)
                this.showNotification('Failed to save changes: ' + (error.message || error), 'error')
            }
        }
    }
}
</script>

<style scoped>
@import url('https://unpkg.com/@phosphor-icons/web@2.0.3/src/regular/style.css');

* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

.dashboard-wrapper {
    min-height: 100vh;
    background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
    color: white;
}

/* Header Navigation */
.dashboard-nav {
    background: rgba(15, 23, 42, 0.95);
    backdrop-filter: blur(12px);
    border-bottom: 1px solid rgba(16, 185, 129, 0.2);
    padding: 1rem 2rem;
    position: sticky;
    top: 0;
    z-index: 100;
}

.nav-content {
    max-width: 1400px;
    margin: 0 auto;
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.logo-section {
    display: flex;
    align-items: center;
    gap: 0.75rem;
}

.logo-section i {
    font-size: 2rem;
    color: #10b981;
}

.logo-section h1 {
    font-size: 1.5rem;
    font-weight: bold;
}

.accent {
    color: #6ee7b7;
}

.button-group {
    display: flex;
    gap: 1rem;
    align-items: center;
}

.home-btn {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.625rem 1.25rem;
    background: linear-gradient(135deg, #10b981 0%, #059669 100%);
    color: white;
    border: none;
    border-radius: 0.5rem;
    cursor: pointer;
    font-weight: 500;
    transition: all 0.3s;
    font-size: 0.95rem;
}

.home-btn:hover {
    background: linear-gradient(135deg, #059669 0%, #047857 100%);
    transform: translateY(-2px);
    box-shadow: 0 10px 15px -3px rgba(16, 185, 129, 0.3);
}

.logout-btn {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.625rem 1.25rem;
    background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
    color: white;
    border: none;
    border-radius: 0.5rem;
    cursor: pointer;
    font-weight: 500;
    transition: all 0.3s;
    font-size: 0.95rem;
}

.logout-btn:hover {
    background: linear-gradient(135deg, #dc2626 0%, #991b1b 100%);
    transform: translateY(-2px);
    box-shadow: 0 10px 15px -3px rgba(239, 68, 68, 0.3);
}

/* Main Container */
.dashboard-container {
    max-width: 1400px;
    margin: 0 auto;
    padding: 2rem;
}

/* Profile Section */
.profile-section {
    margin-bottom: 2rem;
}

.profile-card {
    background: rgba(30, 41, 59, 0.6);
    backdrop-filter: blur(8px);
    border: 1px solid rgba(16, 185, 129, 0.2);
    border-radius: 1rem;
    padding: 1.25rem;
    box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.2);
    animation: slideInUp 0.6s cubic-bezier(0.34, 1.56, 0.64, 1);
}

@keyframes slideInUp {
    from {
        opacity: 0;
        transform: translateY(40px);
    }

    to {
        opacity: 1;
        transform: translateY(0);
    }
}

.section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 2rem;
    gap: 1.5rem;
    flex-wrap: wrap;
}

.booking-filters {
    display: flex;
    gap: 0.75rem;
    flex-wrap: wrap;
}

.filter-btn {
    background: rgba(30, 41, 59, 0.6);
    border: 1px solid rgba(16, 185, 129, 0.2);
    color: #cbd5e1;
    padding: 0.6rem 1.25rem;
    border-radius: 0.5rem;
    cursor: pointer;
    font-weight: 600;
    font-size: 0.9rem;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.filter-btn:hover {
    background: rgba(16, 185, 129, 0.1);
    border-color: rgba(16, 185, 129, 0.4);
    color: #10b981;
}

.filter-btn.active {
    background: linear-gradient(135deg, rgba(16, 185, 129, 0.3), rgba(16, 185, 129, 0.1));
    border-color: #10b981;
    color: #10b981;
    box-shadow: 0 0 12px rgba(16, 185, 129, 0.2);
}

.booking-status {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.6rem 1rem;
    background: rgba(16, 185, 129, 0.2);
    border: 1px solid rgba(16, 185, 129, 0.4);
    border-radius: 0.5rem;
    color: #10b981;
    font-weight: 600;
    font-size: 0.85rem;
}

.status-completed {
    background: rgba(34, 197, 94, 0.2) !important;
    border-color: rgba(34, 197, 94, 0.4) !important;
    color: #22c55e !important;
}

.status-upcoming {
    background: rgba(59, 130, 246, 0.2) !important;
    border-color: rgba(59, 130, 246, 0.4) !important;
    color: #3b82f6 !important;
    animation: pulse 2s infinite;
}

.status-cancelled {
    background: rgba(239, 68, 68, 0.2) !important;
    border-color: rgba(239, 68, 68, 0.4) !important;
    color: #ef4444 !important;
}

@keyframes pulse {

    0%,
    100% {
        opacity: 1;
    }

    50% {
        opacity: 0.7;
    }
}

.countdown-badge {
    position: absolute;
    top: 1rem;
    right: 1rem;
    background: linear-gradient(135deg, #f59e0b, #f97316);
    color: white;
    padding: 0.5rem 1rem;
    border-radius: 0.5rem;
    font-weight: 600;
    font-size: 0.85rem;
    box-shadow: 0 4px 12px rgba(245, 158, 11, 0.3);
    animation: bounceIn 0.6s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.countdown-badge.hike-now {
    background: linear-gradient(135deg, #10b981, #059669);
    box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
    animation: pulse 1.5s infinite;
}

.countdown-badge.completed {
    background: linear-gradient(135deg, #6366f1, #4f46e5);
    box-shadow: 0 4px 12px rgba(99, 102, 241, 0.3);
    animation: fadeInUp 0.6s ease;
}

.countdown-badge.cancelled {
    background: linear-gradient(135deg, #ef4444, #dc2626);
    box-shadow: 0 4px 12px rgba(239, 68, 68, 0.3);
    animation: fadeInUp 0.6s ease;
}

@keyframes bounceIn {
    from {
        opacity: 0;
        transform: scale(0.3);
    }

    to {
        opacity: 1;
        transform: scale(1);
    }
}

@keyframes fadeInUp {
    from {
        opacity: 0;
        transform: translateY(10px);
    }

    to {
        opacity: 1;
        transform: translateY(0);
    }
}

.profile-header {
    display: flex;
    align-items: center;
    gap: 1.25rem;
    margin-bottom: 1.5rem;
}

.avatar {
    width: 70px;
    height: 70px;
    background: linear-gradient(135deg, #10b981 0%, #3b82f6 100%);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    box-shadow: 0 8px 16px rgba(16, 185, 129, 0.25);
}

.avatar svg {
    width: 45px;
    height: 45px;
    color: white;
}

.profile-info h2 {
    font-size: 1.125rem;
    margin-bottom: 0.25rem;
    font-weight: 600;
}

.member-since {
    color: #94a3b8;
    font-size: 0.8rem;
}

.profile-stats {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 1rem;
    margin-bottom: 1rem;
}

.stat-item {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0.75rem;
    background: rgba(16, 185, 129, 0.05);
    border-radius: 0.75rem;
    border: 1px solid rgba(16, 185, 129, 0.15);
    transition: all 0.3s ease;
}

.stat-item:hover {
    background: rgba(16, 185, 129, 0.1);
    border-color: rgba(16, 185, 129, 0.3);
}

.stat-item i {
    font-size: 1.5rem;
    color: #10b981;
    min-width: 1.5rem;
}

.stat-item div {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
}

.stat-label {
    color: #94a3b8;
    font-size: 0.75rem;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    font-weight: 600;
}

.stat-value {
    font-size: 1.25rem;
    font-weight: 700;
    color: #10b981;
}

.start-adventure-btn {
    width: 100%;
    padding: 0.75rem;
    background: linear-gradient(135deg, #10b981 0%, #059669 100%);
    color: white;
    border: none;
    border-radius: 0.65rem;
    font-size: 0.95rem;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.3s;
    box-shadow: 0 6px 16px rgba(16, 185, 129, 0.25);
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
}

.start-adventure-btn:hover {
    background: linear-gradient(135deg, #059669 0%, #047857 100%);
    transform: translateY(-1px);
    box-shadow: 0 10px 20px rgba(16, 185, 129, 0.3);
}

.start-adventure-btn:active {
    transform: translateY(0);
}

/* Tabs */
.tabs-container {
    display: flex;
    gap: 1rem;
    margin-bottom: 2rem;
    border-bottom: 1px solid rgba(16, 185, 129, 0.1);
    overflow-x: auto;
}

.tab-btn {
    padding: 1rem 1.5rem;
    background: none;
    border: none;
    color: #94a3b8;
    font-weight: 500;
    cursor: pointer;
    position: relative;
    transition: all 0.3s;
    white-space: nowrap;
}

.tab-btn:hover {
    color: #10b981;
}

.tab-btn.active {
    color: #10b981;
}

.tab-btn.active::after {
    content: '';
    position: absolute;
    bottom: -1px;
    left: 0;
    right: 0;
    height: 2px;
    background: #10b981;
}

/* Content Section */
.content-section {
    animation: fadeIn 0.3s ease-in;
}

.section-title {
    font-size: 1.5rem;
    margin-bottom: 1.5rem;
    color: white;
}

@keyframes fadeIn {
    from {
        opacity: 0;
        transform: translateY(10px);
    }

    to {
        opacity: 1;
        transform: translateY(0);
    }
}

/* Bookings Grid */
.bookings-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 2rem;
}

.booking-card-wrapper {
    perspective: 1000px;
    height: 500px;
}

.booking-card-flip {
    position: relative;
    width: 100%;
    height: 100%;
    transition: transform 0.6s;
    transform-style: preserve-3d;
    cursor: pointer;
}

.booking-card-flip.flipped {
    transform: rotateY(180deg);
}

.booking-card-flip.cancelled .booking-card-front,
.booking-card-flip.cancelled .booking-card-back {
    border-color: rgba(239, 68, 68, 0.4);
}

.booking-card-flip.cancelled .booking-card-front {
    opacity: 0.85;
}

.booking-card-front,
.booking-card-back {
    position: absolute;
    width: 100%;
    height: 100%;
    backface-visibility: hidden;
}

.booking-card-front {
    background: rgba(30, 41, 59, 0.8);
    backdrop-filter: blur(12px);
    border: 1px solid rgba(16, 185, 129, 0.2);
    border-radius: 1rem;
    overflow: hidden;
    box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.2);
    display: flex;
    flex-direction: column;
}

.booking-card-back {
    background: rgba(30, 41, 59, 0.95);
    backdrop-filter: blur(12px);
    border: 1px solid rgba(16, 185, 129, 0.3);
    border-radius: 1rem;
    overflow: hidden;
    box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.3);
    transform: rotateY(180deg);
    display: flex;
    flex-direction: column;
    align-items: stretch;
    justify-content: flex-start;
    cursor: pointer;
    position: relative;
}

.booking-card-back::-webkit-scrollbar {
    width: 8px;
}

.booking-card-back::-webkit-scrollbar-track {
    background: rgba(255, 255, 255, 0.05);
    border-radius: 4px;
}

.booking-card-back::-webkit-scrollbar-thumb {
    background: #10b981;
    border-radius: 4px;
    transition: background 0.3s ease;
}

.booking-card-back::-webkit-scrollbar-thumb:hover {
    background: #059669;
}

.booking-card-front:hover {
    border-color: rgba(16, 185, 129, 0.5);
    box-shadow: 0 20px 35px -10px rgba(16, 185, 129, 0.2);
}

.booking-card-back:hover {
    border-color: rgba(16, 185, 129, 0.5);
    box-shadow: 0 20px 35px -10px rgba(16, 185, 129, 0.2);
}

.booking-image {
    position: relative;
    width: 100%;
    height: 200px;
    overflow: hidden;
}

.booking-image img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 0.3s;
}

.booking-card-flip:hover .booking-image img {
    transform: scale(1.05);
}

.booking-status {
    position: absolute;
    top: 1rem;
    right: 1rem;
    padding: 0.5rem 1rem;
    background: rgba(16, 185, 129, 0.9);
    color: white;
    border-radius: 2rem;
    font-size: 0.875rem;
    font-weight: 500;
}

.booking-details {
    padding: 1.5rem;
    flex: 1;
    display: flex;
    flex-direction: column;
}

.booking-details h4 {
    font-size: 1.25rem;
    margin-bottom: 0.75rem;
    color: white;
}

.booking-back-content {
    padding: 1.25rem;
    width: 100%;
    overflow-y: auto;
    max-height: 100%;
    pointer-events: auto;
    display: flex;
    flex-direction: column;
}

.booking-back-content h4 {
    font-size: 1.25rem;
    color: white;
    margin-bottom: 0.75rem;
    text-align: center;
    border-bottom: 2px solid rgba(16, 185, 129, 0.3);
    padding-bottom: 0.5rem;
}

.detail-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0.5rem 0;
    border-bottom: 1px solid rgba(16, 185, 129, 0.1);
    font-size: 0.9rem;
}

.detail-item .label {
    color: rgba(255, 255, 255, 0.7);
    font-weight: 500;
}

.detail-item .value {
    color: #10b981;
    font-weight: 600;
}

.detail-item .price {
    color: #fbbf24;
    font-size: 1.25rem;
}

.total-price {
    border-top: 2px solid rgba(251, 191, 36, 0.3);
    border-bottom: 2px solid rgba(251, 191, 36, 0.3);
    background: rgba(251, 191, 36, 0.1);
    padding: 0.75rem 0 !important;
    margin: 0.5rem 0 !important;
    font-weight: 700;
}

.total-price .price {
    color: #fcd34d;
    font-size: 1.5rem;
}

.hiker-item {
    background: rgba(255, 255, 255, 0.05);
    border-left: 3px solid #10b981;
    padding: 0.5rem;
    margin: 0.25rem 0;
    border-radius: 0.25rem;
}

.hiker-name {
    color: #fff;
    font-weight: 600;
    margin: 0;
    font-size: 0.85rem;
}

.booking-details p {
    color: #cbd5e1;
    margin-bottom: 0.5rem;
    font-size: 0.875rem;
}

.back-btn {
    width: 100%;
    padding: 0.75rem;
    background: linear-gradient(135deg, #10b981 0%, #3b82f6 100%);
    color: white;
    border: none;
    border-radius: 0.5rem;
    cursor: pointer;
    font-weight: 600;
    transition: all 0.3s ease;
    margin-top: 0.75rem;
    font-size: 0.9rem;
}

.back-btn:hover {
    background: linear-gradient(135deg, #059669 0%, #2563eb 100%);
    transform: translateY(-2px);
    box-shadow: 0 5px 15px rgba(16, 185, 129, 0.3);
}

.addon-item {
    padding: 0.5rem 0;
    font-size: 0.85rem;
    color: #cbd5e1;
    border-bottom: 1px dashed rgba(16, 185, 129, 0.2);
}

.addon-item:last-child {
    border-bottom: none;
}

.addon-name {
    margin: 0;
    color: #cbd5e1;
}

.booking-actions {
    display: flex;
    gap: 0.75rem;
    margin-top: 1rem;
}

.edit-btn {
    flex: 1;
    padding: 0.75rem;
    background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
    color: white;
    border: none;
    border-radius: 0.5rem;
    cursor: pointer;
    font-weight: 600;
    transition: all 0.3s ease;
    font-size: 0.9rem;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
}

.edit-btn:hover {
    background: linear-gradient(135deg, #d97706 0%, #b45309 100%);
    transform: translateY(-2px);
    box-shadow: 0 5px 15px rgba(245, 158, 11, 0.3);
}

.edit-btn i {
    font-size: 1rem;
}

.cancel-btn {
    flex: 1;
    padding: 0.75rem;
    background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
    color: white;
    border: none;
    border-radius: 0.5rem;
    cursor: pointer;
    font-weight: 600;
    transition: all 0.3s ease;
    font-size: 0.9rem;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
}

.cancel-btn:hover {
    background: linear-gradient(135deg, #dc2626 0%, #991b1b 100%);
    transform: translateY(-2px);
    box-shadow: 0 5px 15px rgba(239, 68, 68, 0.3);
}

.cancel-btn i {
    font-size: 1rem;
}

.location,
.date,
.price {
    margin-bottom: 0.75rem;
}

.difficulty {
    font-weight: 500;
    margin-bottom: 1rem;
}

.diff-easy {
    color: #10b981;
}

.diff-moderate {
    color: #f59e0b;
}

.diff-hard {
    color: #ef4444;
}

.diff-expert {
    color: #a855f7;
}

.details-btn {
    width: 100%;
    padding: 0.75rem;
    background: linear-gradient(135deg, #10b981 0%, #3b82f6 100%);
    color: white;
    border: none;
    border-radius: 0.5rem;
    cursor: pointer;
    font-weight: 500;
    transition: all 0.3s;
    margin-top: auto;
}

.details-btn:hover {
    background: linear-gradient(135deg, #059669 0%, #2563eb 100%);
    transform: translateY(-2px);
}

.location,
.date,
.price {
    margin-bottom: 0.75rem;
}

.difficulty {
    font-weight: 500;
    margin-bottom: 1rem;
}

.diff-easy {
    color: #10b981;
}

.diff-moderate {
    color: #f59e0b;
}

.diff-hard {
    color: #ef4444;
}

.diff-expert {
    color: #a855f7;
}

.empty-state {
    text-align: center;
    padding: 3rem;
    color: #94a3b8;
}

.empty-state svg {
    width: 4rem;
    height: 4rem;
    margin-bottom: 1rem;
    opacity: 0.5;
}

.empty-state a {
    color: #10b981;
    text-decoration: none;
    font-weight: 500;
}

.empty-state a:hover {
    text-decoration: underline;
}

/* Achievements Grid */
.achievements-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
    gap: 1.5rem;
}

.achievement-card {
    background: rgba(30, 41, 59, 0.8);
    backdrop-filter: blur(12px);
    border: 1px solid rgba(16, 185, 129, 0.2);
    border-radius: 1rem;
    padding: 1.5rem;
    text-align: center;
    transition: all 0.3s;
}

.achievement-card:hover {
    border-color: rgba(16, 185, 129, 0.5);
    transform: translateY(-5px);
}

.achievement-icon {
    font-size: 3rem;
    margin-bottom: 1rem;
    transition: all 0.3s;
}

.achievement-icon.unlocked {
    filter: drop-shadow(0 0 10px rgba(16, 185, 129, 0.5));
}

.achievement-icon.locked {
    filter: grayscale(100%) opacity(0.4);
}

.achievement-card h4 {
    font-size: 1.125rem;
    margin-bottom: 0.5rem;
}

.achievement-card p {
    color: #94a3b8;
    font-size: 0.875rem;
    margin-bottom: 1rem;
}

.unlocked-badge {
    display: inline-block;
    padding: 0.375rem 0.75rem;
    background: rgba(16, 185, 129, 0.2);
    color: #10b981;
    border-radius: 2rem;
    font-size: 0.75rem;
    font-weight: 500;
}

.locked-badge {
    display: inline-block;
    padding: 0.375rem 0.75rem;
    background: rgba(100, 100, 100, 0.2);
    color: #94a3b8;
    border-radius: 2rem;
    font-size: 0.75rem;
    font-weight: 500;
}

/* Statistics */
.stats-container {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 2rem;
}

.stat-card {
    background: rgba(30, 41, 59, 0.8);
    backdrop-filter: blur(12px);
    border: 1px solid rgba(16, 185, 129, 0.2);
    border-radius: 1rem;
    padding: 1.5rem;
}

.stat-card h4 {
    font-size: 1.125rem;
    margin-bottom: 1rem;
}

.stat-chart {
    display: flex;
    align-items: flex-end;
    justify-content: center;
    height: 150px;
    margin-bottom: 1rem;
    background: rgba(0, 0, 0, 0.2);
    border-radius: 0.5rem;
    padding: 1rem;
}

.chart-bar {
    width: 40px;
    background: linear-gradient(135deg, #10b981 0%, #3b82f6 100%);
    border-radius: 0.5rem 0.5rem 0 0;
    transition: height 0.3s;
    min-height: 10px;
}

.stat-number {
    font-size: 2.5rem;
    font-weight: bold;
    color: #10b981;
    text-align: center;
    margin: 1rem 0;
}

.stat-card p {
    color: #94a3b8;
    text-align: center;
    font-size: 0.875rem;
}

/* Responsive */
@media (max-width: 768px) {
    .dashboard-container {
        padding: 1rem;
    }

    .profile-header {
        flex-direction: column;
        text-align: center;
    }

    .profile-stats {
        grid-template-columns: 1fr;
    }

    .bookings-grid {
        grid-template-columns: 1fr;
    }

    .achievements-grid {
        grid-template-columns: repeat(2, 1fr);
    }

    .tabs-container {
        gap: 0.5rem;
    }

    .tab-btn {
        padding: 0.75rem 1rem;
        font-size: 0.875rem;
    }
}

/* Modal Styles */
.modal-overlay {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.7);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
}

.modal-content {
    background: rgba(15, 23, 42, 0.95);
    border: 1px solid rgba(16, 185, 129, 0.2);
    border-radius: 1rem;
    max-width: 600px;
    width: 90%;
    max-height: 90vh;
    overflow-y: auto;
    backdrop-filter: blur(12px);
}

.modal-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1.5rem;
    border-bottom: 1px solid rgba(16, 185, 129, 0.2);
}

.modal-header h2 {
    margin: 0;
    color: #10b981;
    font-size: 1.5rem;
}

.modal-close {
    background: none;
    border: none;
    color: white;
    font-size: 2rem;
    cursor: pointer;
    transition: color 0.3s;
}

.modal-close:hover {
    color: #10b981;
}

.modal-body {
    padding: 1.5rem;
}

.edit-section h3 {
    color: white;
    margin: 0 0 0.5rem 0;
}

.booking-ref {
    color: #94a3b8;
    font-size: 0.875rem;
    margin-bottom: 1.5rem;
}

.edit-field {
    margin-bottom: 1.5rem;
}

.edit-field label {
    display: block;
    color: #10b981;
    font-weight: 600;
    margin-bottom: 0.5rem;
    font-size: 0.9rem;
}

.edit-field input {
    width: 100%;
    padding: 0.75rem;
    background: rgba(30, 41, 59, 0.5);
    border: 1px solid rgba(16, 185, 129, 0.2);
    border-radius: 0.5rem;
    color: white;
    font-size: 0.9rem;
    transition: border-color 0.3s;
}

.edit-field input:focus {
    outline: none;
    border-color: #10b981;
    background: rgba(30, 41, 59, 0.8);
}

.trail-select {
    width: 100%;
    padding: 0.75rem;
    background: rgba(30, 41, 59, 0.5);
    border: 1px solid rgba(16, 185, 129, 0.2);
    border-radius: 0.5rem;
    color: white;
    font-size: 0.9rem;
    transition: border-color 0.3s;
    cursor: pointer;
}

.trail-select:hover {
    border-color: rgba(16, 185, 129, 0.4);
}

.trail-select:focus {
    outline: none;
    border-color: #10b981;
    background: rgba(30, 41, 59, 0.8);
}

.trail-select option {
    background: #0f172a;
    color: white;
}

.trail-info {
    margin-top: 0.5rem;
    color: #cbd5e1;
    font-size: 0.85rem;
}

.mountain-name {
    margin: 0.5rem 0 0.75rem 0;
    color: #10b981;
    font-weight: 600;
    font-size: 0.95rem;
}

.no-trails-msg {
    padding: 0.75rem;
    background: rgba(100, 116, 139, 0.2);
    border: 1px solid rgba(100, 116, 139, 0.3);
    border-radius: 0.375rem;
    margin-bottom: 0.75rem;
}

.no-trails-msg p {
    margin: 0;
    color: #94a3b8;
    font-size: 0.85rem;
    text-align: center;
}

.available-addons {
    margin-top: 1.5rem;
    padding: 1rem;
    background: rgba(16, 185, 129, 0.05);
    border: 1px solid rgba(16, 185, 129, 0.2);
    border-radius: 0.5rem;
}

.available-addons h4 {
    color: #10b981;
    margin-bottom: 1rem;
    font-size: 0.95rem;
}

.addons-browser {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    max-height: 300px;
    overflow-y: auto;
}

.addons-browser::-webkit-scrollbar {
    width: 6px;
}

.addons-browser::-webkit-scrollbar-track {
    background: rgba(255, 255, 255, 0.05);
    border-radius: 3px;
}

.addons-browser::-webkit-scrollbar-thumb {
    background: #10b981;
    border-radius: 3px;
}

.addon-option {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0.75rem;
    background: rgba(30, 41, 59, 0.6);
    border: 1px solid rgba(16, 185, 129, 0.1);
    border-radius: 0.375rem;
    transition: all 0.3s;
}

.addon-option:hover {
    background: rgba(30, 41, 59, 0.8);
    border-color: rgba(16, 185, 129, 0.3);
}

.addon-details {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
}

.addon-title {
    color: white;
    font-weight: 600;
    font-size: 0.9rem;
}

.addon-cat {
    color: #94a3b8;
    font-size: 0.75rem;
    text-transform: uppercase;
}

.addon-desc {
    color: rgba(255, 255, 255, 0.6);
    font-size: 0.8rem;
    margin: 0;
}

.addon-price-tag {
    color: #fcd34d;
    font-weight: 600;
    font-size: 0.85rem;
}

.add-addon-btn {
    margin-left: 0.75rem;
    padding: 0.5rem 0.75rem;
    background: linear-gradient(135deg, rgba(16, 185, 129, 0.3), rgba(16, 185, 129, 0.1));
    border: 1px solid rgba(16, 185, 129, 0.4);
    color: #10b981;
    border-radius: 0.375rem;
    cursor: pointer;
    font-weight: 600;
    font-size: 0.8rem;
    display: flex;
    align-items: center;
    gap: 0.25rem;
    transition: all 0.3s;
    white-space: nowrap;
}

.add-addon-btn:hover {
    background: linear-gradient(135deg, rgba(16, 185, 129, 0.5), rgba(16, 185, 129, 0.2));
    border-color: #10b981;
    transform: scale(1.05);
}

.add-addon-btn i {
    font-size: 0.9rem;
}

.no-addons-available {
    text-align: center;
    color: #94a3b8;
    padding: 1rem 0;
    font-size: 0.85rem;
}

.hikers-list {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
}

.hiker-edit {
    display: flex;
    gap: 0.5rem;
    align-items: center;
}

.hiker-edit input {
    flex: 1;
    padding: 0.5rem;
    background: rgba(30, 41, 59, 0.5);
    border: 1px solid rgba(16, 185, 129, 0.2);
    border-radius: 0.375rem;
    color: white;
    font-size: 0.85rem;
}

.remove-btn {
    padding: 0.5rem 0.75rem;
    background: rgba(239, 68, 68, 0.2);
    border: 1px solid rgba(239, 68, 68, 0.3);
    color: #fca5a5;
    border-radius: 0.375rem;
    cursor: pointer;
    font-size: 0.8rem;
    transition: all 0.3s;
}

.remove-btn:hover {
    background: rgba(239, 68, 68, 0.3);
    border-color: #ef4444;
    color: #ef4444;
}

.add-btn {
    margin-top: 0.5rem;
    padding: 0.5rem 1rem;
    background: rgba(16, 185, 129, 0.1);
    border: 1px solid rgba(16, 185, 129, 0.3);
    color: #10b981;
    border-radius: 0.375rem;
    cursor: pointer;
    font-weight: 600;
    transition: all 0.3s;
    font-size: 0.85rem;
}

.add-btn:hover {
    background: rgba(16, 185, 129, 0.2);
    border-color: #10b981;
}

.price-summary {
    background: rgba(30, 41, 59, 0.5);
    border: 1px solid rgba(16, 185, 129, 0.2);
    border-radius: 0.5rem;
    padding: 1rem;
    margin: 1.5rem 0;
}

.remove-btn {
    background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
    color: white;
    border: none;
    border-radius: 0.5rem;
    padding: 0.5rem 1rem;
    cursor: pointer;
    font-weight: 600;
    transition: all 0.3s;
    font-size: 0.85rem;
}

.remove-btn:hover {
    background: linear-gradient(135deg, #dc2626 0%, #b91c1c 100%);
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(239, 68, 68, 0.3);
}

.add-btn {
    background: linear-gradient(135deg, #10b981 0%, #059669 100%);
    color: white;
    border: none;
    border-radius: 0.5rem;
    padding: 0.5rem 1rem;
    cursor: pointer;
    font-weight: 600;
    transition: all 0.3s;
    font-size: 0.85rem;
    margin-top: 0.5rem;
}

.add-btn:hover {
    background: linear-gradient(135deg, #059669 0%, #047857 100%);
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
}

.addons-list {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    margin-bottom: 1rem;
    background: rgba(30, 41, 59, 0.3);
    padding: 1rem;
    border-radius: 0.5rem;
    border: 1px solid rgba(16, 185, 129, 0.1);
}

.addon-edit {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 1rem;
    padding: 0.75rem;
    background: rgba(51, 65, 85, 0.4);
    border-radius: 0.5rem;
    border: 1px solid rgba(16, 185, 129, 0.15);
}

.addon-info {
    display: flex;
    justify-content: space-between;
    flex: 1;
    gap: 1rem;
}

.addon-name {
    color: #cbd5e1;
    font-weight: 500;
}

.addon-price {
    color: #10b981;
    font-weight: 600;
}

.addon-controls {
    display: flex;
    gap: 0.5rem;
    align-items: center;
}

.qty-input {
    width: 60px;
    padding: 0.5rem;
    background: rgba(30, 41, 59, 0.6);
    border: 1px solid rgba(16, 185, 129, 0.2);
    border-radius: 0.25rem;
    color: #e2e8f0;
    font-size: 0.85rem;
    transition: border-color 0.3s;
}

.qty-input:focus {
    outline: none;
    border-color: #10b981;
    box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.1);
}

.no-addons-msg {
    color: #94a3b8;
    text-align: center;
    padding: 1rem;
    font-style: italic;
}

.price-row {
    display: flex;
    justify-content: space-between;
    padding: 0.5rem 0;
    color: #cbd5e1;
    font-size: 0.9rem;
}

.price-row.total {
    border-top: 1px solid rgba(16, 185, 129, 0.2);
    padding-top: 0.75rem;
    color: #10b981;
    font-weight: 600;
    font-size: 1rem;
}

.modal-footer {
    display: flex;
    gap: 1rem;
    padding: 1.5rem;
    border-top: 1px solid rgba(16, 185, 129, 0.2);
    background: rgba(30, 41, 59, 0.3);
}

.btn-cancel,
.btn-save {
    flex: 1;
    padding: 0.75rem;
    border: none;
    border-radius: 0.5rem;
    cursor: pointer;
    font-weight: 600;
    transition: all 0.3s;
    font-size: 0.9rem;
}

.btn-cancel {
    background: rgba(100, 116, 139, 0.2);
    border: 1px solid rgba(100, 116, 139, 0.3);
    color: #cbd5e1;
}

.btn-cancel:hover {
    background: rgba(100, 116, 139, 0.3);
    border-color: #94a3b8;
}

.btn-save {
    background: linear-gradient(135deg, #10b981 0%, #3b82f6 100%);
    color: white;
}

.btn-save:hover {
    background: linear-gradient(135deg, #059669 0%, #2563eb 100%);
    transform: translateY(-2px);
    box-shadow: 0 5px 15px rgba(16, 185, 129, 0.3);
}

.fade-enter-active,
.fade-leave-active {
    transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
    opacity: 0;
}

/* Notification Modal Styles */
.notification-modal {
    position: fixed;
    top: 20px;
    right: 20px;
    z-index: 9999;
    animation: slideIn 0.3s ease-out;
}

@keyframes slideIn {
    from {
        transform: translateX(400px);
        opacity: 0;
    }

    to {
        transform: translateX(0);
        opacity: 1;
    }
}

.notification-content {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 16px 20px;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    min-width: 300px;
    font-weight: 500;
}

.notification-success .notification-content {
    background-color: #10b981;
    color: white;
    border-left: 4px solid #059669;
}

.notification-error .notification-content {
    background-color: #ef4444;
    color: white;
    border-left: 4px solid #dc2626;
}

.notification-warning .notification-content {
    background-color: #f59e0b;
    color: white;
    border-left: 4px solid #d97706;
}

.notification-close {
    background: none;
    border: none;
    color: inherit;
    font-size: 20px;
    cursor: pointer;
    padding: 0;
    margin-left: 16px;
    opacity: 0.8;
    transition: opacity 0.2s;
}

.notification-close:hover {
    opacity: 1;
}

/* Confirmation Modal Styles */
.confirm-modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.6);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 10000;
    animation: fadeIn 0.2s ease-out;
}

@keyframes fadeIn {
    from {
        opacity: 0;
    }

    to {
        opacity: 1;
    }
}

.confirm-modal {
    background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
    border: 2px solid #2d5016;
    border-radius: 12px;
    max-width: 450px;
    width: 90%;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.4);
    animation: slideDown 0.3s ease-out;
    overflow: hidden;
}

@keyframes slideDown {
    from {
        transform: translateY(-30px);
        opacity: 0;
    }

    to {
        transform: translateY(0);
        opacity: 1;
    }
}

.confirm-modal-header {
    background: linear-gradient(90deg, #2d5016 0%, #3d6b1f 100%);
    padding: 20px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.confirm-modal-header h2 {
    margin: 0;
    color: #fff;
    font-size: 20px;
    font-weight: 600;
}

.confirm-close {
    background: none;
    border: none;
    color: #fff;
    font-size: 24px;
    cursor: pointer;
    padding: 0;
    width: 32px;
    height: 32px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 4px;
    transition: background-color 0.2s;
}

.confirm-close:hover {
    background-color: rgba(255, 255, 255, 0.1);
}

.confirm-modal-body {
    padding: 24px;
    color: #e0e0e0;
    font-size: 15px;
    line-height: 1.6;
}

.confirm-modal-body p {
    margin: 0;
}

.confirm-modal-footer {
    padding: 16px 20px;
    display: flex;
    gap: 12px;
    justify-content: flex-end;
    background: rgba(0, 0, 0, 0.2);
    border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.confirm-cancel,
.confirm-confirm {
    padding: 10px 24px;
    border: none;
    border-radius: 6px;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s;
}

.confirm-cancel {
    background-color: #424242;
    color: #fff;
}

.confirm-cancel:hover {
    background-color: #555;
    transform: translateY(-2px);
}

.confirm-confirm {
    background: linear-gradient(90deg, #dc2626 0%, #ef4444 100%);
    color: #fff;
}

.confirm-confirm:hover {
    background: linear-gradient(90deg, #b91c1c 0%, #dc2626 100%);
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(239, 68, 68, 0.4);
}
</style>