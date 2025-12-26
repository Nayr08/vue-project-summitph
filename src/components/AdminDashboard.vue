<template>
    <section class="admin-dashboard">
        <!-- Header -->
        <div class="dashboard-header">
            <div class="header-content">
                <h1>Admin Dashboard</h1>
                <div class="header-actions">
                    <div class="admin-info">
                        <span class="role-badge">Admin</span>
                        <span class="admin-email">{{ adminEmail }}</span>
                    </div>
                    <button @click="logout" class="logout-btn">
                        <i class="ph ph-sign-out"></i>
                        Logout
                    </button>
                </div>
            </div>
        </div>

        <!-- Navigation Tabs -->
        <div class="dashboard-nav">
            <button v-for="tab in tabs" :key="tab" @click="activeTab = tab"
                :class="['nav-tab', { active: activeTab === tab }]">
                {{ tab }}
            </button>
        </div>

        <!-- Main Content -->
        <div class="dashboard-content">
            <!-- Mountains Management -->
            <div v-if="activeTab === 'Mountains'" class="tab-content">
                <div class="section-header">
                    <h2>Mountain Management</h2>
                    <div class="button-group">
                        <button @click="openAddMountainModal" class="btn-primary">
                            <i class="ph ph-plus"></i>
                            Add Mountain
                        </button>
                        <button @click="openMapPicker" class="btn-primary btn-map">
                            <i class="ph-fill ph-map-pin"></i>
                            Pick from Map
                        </button>
                    </div>
                </div>

                <div class="mountains-grid">
                    <div v-for="mountain in mountains" :key="mountain.id" class="mountain-card">
                        <div class="mountain-card-header">
                            <img :src="getMountainImageUrl(mountain.image)" :alt="mountain.name" class="mountain-img">
                            <div class="availability-badge"
                                :class="mountain.available === 'yes' ? 'available' : 'unavailable'">
                                <i :class="mountain.available === 'yes' ? 'ph ph-check-circle' : 'ph ph-x-circle'"></i>
                                {{ mountain.available === 'yes' ? 'Available' : 'Unavailable' }}
                            </div>
                        </div>
                        <div class="mountain-info">
                            <h3>{{ mountain.name }}</h3>
                            <p class="location">{{ mountain.location }}</p>
                            <p class="difficulty" :class="mountain.difficulty.toLowerCase()">
                                {{ mountain.difficulty }}
                            </p>
                            <div class="mountain-details">
                                <span><i class="ph ph-mountain"></i> {{ mountain.elevation }}</span>
                                <span><i class="ph ph-clock"></i> {{ mountain.duration }}</span>
                            </div>
                            <div class="availability-toggle">
                                <label class="toggle-label">
                                    <input type="checkbox" :checked="mountain.available === 'yes'"
                                        @change="toggleAvailability(mountain)" class="toggle-input">
                                    <span class="toggle-slider"></span>
                                    <span class="toggle-text">{{ mountain.available === 'yes' ? 'Available for booking'
                                        : 'Not available' }}</span>
                                </label>
                            </div>
                            <div class="mountain-actions">
                                <button @click="editMountain(mountain)" class="btn-edit">
                                    <i class="ph ph-pencil"></i>
                                    Edit
                                </button>
                                <button @click="deleteMountain(mountain.id)" class="btn-delete">
                                    <i class="ph ph-trash"></i>
                                    Delete
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Bookings Management -->
            <div v-if="activeTab === 'Bookings'" class="tab-content">
                <div class="section-header">
                    <h2>Booking Management</h2>
                    <div class="filter-group">
                        <select v-model="bookingStatusFilter" class="filter-select">
                            <option value="">All Status</option>
                            <option value="pending">Pending</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="cancelled">Cancelled</option>
                            <option value="completed">Completed</option>
                        </select>
                        <button @click="refreshPage" class="btn-refresh" title="Refresh booking data">
                            <i class="ph-fill ph-arrow-clockwise"></i> Refresh
                        </button>
                    </div>
                </div>

                <div class="bookings-table">
                    <table>
                        <thead>
                            <tr>
                                <th>Booking ID</th>
                                <th>Email</th>
                                <th>Mountain</th>
                                <th>Date</th>
                                <th>Hikers</th>
                                <th>Total Amount</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="booking in filteredBookings" :key="booking.id">
                                <td>{{ booking.id }}</td>
                                <td>{{ booking.email }}</td>
                                <td>{{ booking.mountain_name }}</td>
                                <td>{{ formatDate(booking.booking_date) }}</td>
                                <td>{{ booking.number_of_hikers }}</td>
                                <td>₱{{ parseFloat(booking.total_price).toLocaleString('en-PH', {
                                    minimumFractionDigits:
                                        2
                                }) }}</td>
                                <td>
                                    <span class="status-badge" :class="booking.booking_status">
                                        {{ booking.booking_status }}
                                    </span>
                                </td>
                                <td>
                                    <button @click="viewBooking(booking)" class="btn-small">View</button>
                                    <button @click="updateBookingStatus(booking)" class="btn-small">Update</button>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- Users Management -->
            <div v-if="activeTab === 'Users'" class="tab-content">
                <div class="section-header">
                    <h2>User Management</h2>
                </div>

                <div class="users-table">
                    <table>
                        <thead>
                            <tr>
                                <th>Email</th>
                                <th>Platform</th>
                                <th>Joined Date</th>
                                <th>Bookings</th>
                                <th>Total Spent</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="user in users" :key="user.email">
                                <td>{{ user.email }}</td>
                                <td>{{ user.platform }}</td>
                                <td>{{ formatDate(user.created_at) }}</td>
                                <td>{{ user.booking_count || 0 }}</td>
                                <td>₱{{ user.total_spent || 0 }}</td>
                                <td>
                                    <button @click="viewUserDetails(user)" class="btn-small">Details</button>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- Statistics -->
            <div v-if="activeTab === 'Statistics'" class="tab-content">
                <div class="stats-grid">
                    <div class="stat-card">
                        <div class="stat-icon">
                            <i class="ph-fill ph-mountains"></i>
                        </div>
                        <div class="stat-content">
                            <p class="stat-label">Total Mountains</p>
                            <h3 class="stat-value">{{ mountains.length }}</h3>
                        </div>
                    </div>

                    <div class="stat-card">
                        <div class="stat-icon">
                            <i class="ph-fill ph-calendar"></i>
                        </div>
                        <div class="stat-content">
                            <p class="stat-label">Total Bookings</p>
                            <h3 class="stat-value">{{ bookings.length }}</h3>
                        </div>
                    </div>

                    <div class="stat-card">
                        <div class="stat-icon">
                            <i class="ph-fill ph-users"></i>
                        </div>
                        <div class="stat-content">
                            <p class="stat-label">Total Users</p>
                            <h3 class="stat-value">{{ users.length }}</h3>
                        </div>
                    </div>

                    <div class="stat-card">
                        <div class="stat-icon">
                            <i class="ph-fill ph-money"></i>
                        </div>
                        <div class="stat-content">
                            <p class="stat-label">Total Revenue</p>
                            <h3 class="stat-value">₱{{ totalRevenue.toLocaleString() }}</h3>
                        </div>
                    </div>
                </div>

                <div class="chart-section">
                    <h3>Booking Status Distribution</h3>
                    <div class="status-distribution">
                        <div v-for="status in bookingStatusCounts" :key="status.status" class="status-item">
                            <span class="status-name">{{ status.status }}</span>
                            <div class="progress-bar">
                                <div class="progress-fill" :style="{ width: status.percentage + '%' }"></div>
                            </div>
                            <span class="status-count">{{ status.count }}</span>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Add-ons Management -->
            <div v-if="activeTab === 'Add-ons'" class="tab-content">
                <div class="section-header">
                    <h2>Add-ons Management</h2>
                    <button @click="showAddAddonModal = true" class="btn-primary">
                        <i class="ph ph-plus"></i>
                        Add Add-on
                    </button>
                </div>

                <div class="addons-grid">
                    <div v-for="addon in addons" :key="addon.id" class="addon-card">
                        <h3>{{ addon.addon_name }}</h3>
                        <p class="addon-desc">{{ addon.description }}</p>
                        <div class="addon-price">₱{{ addon.price }}</div>
                        <div class="addon-status">
                            <span class="status-badge" :class="addon.is_available ? 'available' : 'unavailable'">
                                {{ addon.is_available ? 'Available' : 'Unavailable' }}
                            </span>
                        </div>
                        <div class="addon-actions">
                            <button @click="editAddon(addon)" class="btn-edit">Edit</button>
                            <button @click="toggleAddonAvailability(addon)" class="btn-toggle">
                                {{ addon.is_available ? 'Disable' : 'Enable' }}
                            </button>
                            <button @click="deleteAddon(addon.id)" class="btn-delete">Delete</button>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Tickets Management -->
            <div v-if="activeTab === 'Tickets'" class="tab-content">
                <div class="section-header">
                    <h2>Support Tickets</h2>
                </div>

                <div class="tickets-list">
                    <div v-if="supportTickets.length === 0" class="empty-state">
                        <p>No support tickets yet</p>
                    </div>
                    <div v-for="ticket in supportTickets" :key="ticket.id" class="ticket-item">
                        <div class="ticket-header">
                            <div class="ticket-info">
                                <h3>{{ ticket.subject }}</h3>
                                <p class="ticket-email">From: {{ ticket.user_email }}</p>
                            </div>
                            <div class="ticket-meta">
                                <span class="status-badge" :class="`status-${ticket.status}`">
                                    {{ ticket.status }}
                                </span>
                                <span class="category-badge" :class="`cat-${ticket.category}`">
                                    {{ ticket.category }}
                                </span>
                            </div>
                        </div>
                        <p class="ticket-message">{{ ticket.message }}</p>
                        <div class="ticket-footer">
                            <span class="ticket-date">Created: {{ formatTicketDate(ticket.created_at) }}</span>
                            <button @click="viewTicketDetails(ticket)" class="btn-view">View Details</button>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Add Mountain Modal -->
        <div v-if="showAddMountainModal" class="modal-overlay" @click.self="showAddMountainModal = false">
            <div class="modal">
                <button @click="closeAddMountainModal" class="modal-close">×</button>
                <h2>{{ editingMountain ? 'Edit Mountain' : 'Add New Mountain' }}</h2>

                <form @submit.prevent="saveMountain" class="form">
                    <input v-model="mountainForm.name" type="text" placeholder="Mountain Name" required>
                    <input v-model="mountainForm.location" type="text" placeholder="Location" required>
                    <input v-model="mountainForm.elevation" type="text" placeholder="Elevation">
                    <input v-model="mountainForm.duration" type="text" placeholder="Duration">
                    <input v-model="mountainForm.description" type="text" placeholder="Description">
                    <input v-model="mountainForm.price" type="number" placeholder="Price" required>
                    <select v-model="mountainForm.difficulty" required>
                        <option value="">Select Difficulty</option>
                        <option value="Easy">Easy</option>
                        <option value="Moderate">Moderate</option>
                        <option value="Difficult">Difficult</option>
                        <option value="Hard">Hard</option>
                    </select>

                    <!-- Image Upload Section -->
                    <div class="image-upload-section">
                        <label class="image-upload-label">Mountain Image</label>
                        <div class="image-upload-container">
                            <input @change="handleImageUpload" type="file" accept="image/*" ref="imageFileInput"
                                class="image-input" placeholder="Choose an image file">
                            <span v-if="mountainForm.imageName" class="image-name">{{ mountainForm.imageName }}</span>
                            <span v-else-if="mountainForm.image && !mountainForm.image.startsWith('http')"
                                class="image-name">{{ mountainForm.image }}</span>
                            <span v-else class="image-hint">Choose image from file or paste image URL</span>
                        </div>
                        <p class="image-info-text">Or paste image URL (for existing external images):</p>
                        <input v-model="mountainForm.imageUrl" type="text" placeholder="Paste Image URL (optional)">
                    </div>

                    <input v-model="mountainForm.coordinates" type="text"
                        placeholder="Coordinates [longitude, latitude] e.g. [125.27109, 6.98734]">
                    <input v-model="mountainForm.highlights" type="text" placeholder="Highlights (comma separated)">
                    <input v-model="mountainForm.trails" type="text" placeholder="Trails (comma separated)">

                    <div class="form-actions">
                        <button type="submit" class="btn-primary" :disabled="isUploadingImage">
                            {{ isUploadingImage ? 'Uploading...' : (editingMountain ? 'Update' : 'Create') }}
                        </button>
                        <button type="button" @click="closeAddMountainModal" class="btn-secondary">Cancel</button>
                    </div>
                </form>
            </div>
        </div>

        <!-- Map Picker Modal -->
        <div v-if="showMapPickerModal" class="modal-overlay" @click.self="closeMapPicker">
            <div class="map-picker-modal">
                <button @click="closeMapPicker" class="modal-close">×</button>
                <h2>Pick Mountain Location from Map</h2>
                <div class="location-picker-instructions">
                    <button @click="toggleMapPickerMode" class="picker-toggle-btn"
                        :class="{ 'active': isMapPickerActive }" title="Enable location picker mode">
                        <i :class="isMapPickerActive ? 'ph-fill ph-x' : 'ph-fill ph-plus'"></i>
                    </button>
                    <p v-if="selectedLocationData" class="location-selected-text">
                        <strong style="color: #10b981;">✓</strong> {{ selectedLocationData.location }}
                    </p>
                </div>
                <MapViewer ref="mapViewer" :isAdminMode="true" @location-selected="onLocationSelected" />
                <div class="map-picker-actions">
                    <button @click="closeMapPicker" class="btn-secondary">Cancel</button>
                    <button @click="confirmLocationSelection" class="btn-primary" :disabled="!selectedLocationData"
                        :title="selectedLocationData ? 'Add this location to the form' : 'Select a location first'">
                        Add Location
                    </button>
                </div>
            </div>
        </div>

        <!-- Add Add-on Modal -->
        <div v-if="showAddAddonModal" class="modal-overlay" @click.self="showAddAddonModal = false">
            <div class="modal">
                <button @click="showAddAddonModal = false" class="modal-close">×</button>
                <h2>{{ editingAddon ? 'Edit Add-on' : 'Add New Add-on' }}</h2>

                <form @submit.prevent="saveAddon" class="form">
                    <input v-model="addonForm.addon_name" type="text" placeholder="Add-on Name" required>
                    <input v-model="addonForm.description" type="text" placeholder="Description">
                    <input v-model="addonForm.price" type="number" placeholder="Price" required>
                    <label>
                        <input v-model="addonForm.is_available" type="checkbox">
                        Available
                    </label>

                    <div class="form-actions">
                        <button type="submit" class="btn-primary">{{ editingAddon ? 'Update' : 'Create' }}</button>
                        <button type="button" @click="showAddAddonModal = false" class="btn-secondary">Cancel</button>
                    </div>
                </form>
            </div>
        </div>

        <!-- Alert Modal -->
        <div v-if="showAlertModal" class="modal-overlay" @click.self="showAlertModal = false">
            <div class="alert-modal">
                <div class="alert-icon">
                    <i class="ph ph-info"></i>
                </div>
                <h2>{{ alertTitle }}</h2>
                <p class="alert-content">{{ alertMessage }}</p>
                <button @click="showAlertModal = false" class="btn-primary">OK</button>
            </div>
        </div>

        <!-- Confirm Modal (for deletions and status confirmations) -->
        <div v-if="showConfirmModal" class="modal-overlay" @click.self="showConfirmModal = false">
            <div class="confirm-modal">
                <div class="confirm-icon">
                    <i class="ph ph-warning"></i>
                </div>
                <h2>{{ confirmTitle }}</h2>
                <p class="confirm-content">{{ confirmMessage }}</p>
                <div class="confirm-actions">
                    <button @click="executeConfirmAction" class="btn-danger">Confirm</button>
                    <button @click="showConfirmModal = false" class="btn-secondary">Cancel</button>
                </div>
            </div>
        </div>

        <!-- Ticket Details Modal -->
        <div v-if="showTicketDetailsModal && selectedTicketDetail" class="modal-overlay"
            @click.self="showTicketDetailsModal = false">
            <div class="ticket-details-modal">
                <button @click="showTicketDetailsModal = false" class="modal-close">×</button>
                <div class="ticket-modal-header">
                    <div>
                        <h2>{{ selectedTicketDetail.subject }}</h2>
                        <p class="sender-email">{{ selectedTicketDetail.user_email }}</p>
                    </div>
                    <div class="ticket-badges">
                        <span class="category-badge" :class="`cat-${selectedTicketDetail.category}`">
                            {{ selectedTicketDetail.category }}
                        </span>
                        <span class="status-badge" :class="`status-${selectedTicketDetail.status}`">
                            {{ selectedTicketDetail.status }}
                        </span>
                    </div>
                </div>

                <div class="ticket-detail-header">
                    <div class="detail-row">
                        <span class="label">Created:</span>
                        <span class="value">{{ formatTicketDate(selectedTicketDetail.created_at) }}</span>
                    </div>
                    <div v-if="selectedTicketDetail.resolved_at" class="detail-row">
                        <span class="label">Resolved:</span>
                        <span class="value">{{ formatTicketDate(selectedTicketDetail.resolved_at) }}</span>
                    </div>
                </div>

                <div class="ticket-message-section">
                    <h3>Message</h3>
                    <p>{{ selectedTicketDetail.message }}</p>
                </div>

                <div v-if="selectedTicketDetail.admin_reply" class="admin-reply-section">
                    <h3>Admin Reply</h3>
                    <p>{{ selectedTicketDetail.admin_reply }}</p>
                    <span class="reply-date">Replied: {{ formatTicketDate(selectedTicketDetail.admin_reply_at) }}</span>
                </div>

                <div class="modal-actions">
                    <button @click="showTicketDetailsModal = false" class="btn-secondary">Close</button>
                </div>
            </div>
        </div>

        <!-- Booking Details Modal -->
        <div v-if="showBookingModal && currentBooking" class="modal-overlay" @click.self="showBookingModal = false">
            <div class="booking-details-modal">
                <button @click="showBookingModal = false" class="modal-close">×</button>
                <h2>Booking Details</h2>
                <div class="booking-details">
                    <div class="detail-row">
                        <span class="label">Booking ID:</span>
                        <span class="value">{{ currentBooking.id }}</span>
                    </div>
                    <div class="detail-row">
                        <span class="label">Email:</span>
                        <span class="value">{{ currentBooking.email }}</span>
                    </div>
                    <div class="detail-row">
                        <span class="label">Mountain:</span>
                        <span class="value">{{ currentBooking.mountain_name }}</span>
                    </div>
                    <div class="detail-row">
                        <span class="label">Date:</span>
                        <span class="value">{{ formatDate(currentBooking.booking_date) }}</span>
                    </div>
                    <div class="detail-row">
                        <span class="label">Number of Hikers:</span>
                        <span class="value">{{ currentBooking.number_of_hikers }}</span>
                    </div>
                    <div class="detail-row">
                        <span class="label">Total Price:</span>
                        <span class="value">₱{{ parseFloat(currentBooking.total_price).toLocaleString('en-PH', {
                            minimumFractionDigits: 2
                        }) }}</span>
                    </div>
                    <div class="detail-row">
                        <span class="label">Payment Status:</span>
                        <span class="value payment-status">
                            <span class="status-badge"
                                :class="currentBooking.payment_status === 'paid' ? 'paid' : 'unpaid'">
                                {{ currentBooking.payment_status === 'paid' ? '✓ Paid' : '✗ Unpaid' }}
                            </span>
                        </span>
                    </div>
                    <div class="detail-row">
                        <span class="label">Booking Status:</span>
                        <span class="value">
                            <span class="status-badge" :class="currentBooking.booking_status">
                                {{ currentBooking.booking_status }}
                            </span>
                        </span>
                    </div>
                    <div class="detail-row" v-if="currentBooking.hikers && currentBooking.hikers.length > 0">
                        <span class="label">Hikers:</span>
                        <div class="hikers-list">
                            <div v-for="(hiker, idx) in currentBooking.hikers" :key="idx" class="hiker-item">
                                {{ idx + 1 }}. {{ hiker.hiker_name }} ({{ hiker.hiker_age }} years old)
                            </div>
                        </div>
                    </div>
                    <div class="detail-row" v-if="currentBooking.addons && currentBooking.addons.length > 0">
                        <span class="label">Add-ons:</span>
                        <div class="addons-list">
                            <div v-for="(addon, idx) in currentBooking.addons" :key="idx" class="addon-item">
                                <span class="addon-name">{{ addon.addon_name }}</span>
                                <span class="addon-qty">x{{ addon.quantity || 1 }}</span>
                                <span class="addon-price">₱{{ parseFloat(addon.addon_price || 0).toLocaleString('en-PH',
                                    { minimumFractionDigits: 2 }) }}</span>
                            </div>
                        </div>
                    </div>
                </div>
                <button @click="showBookingModal = false" class="btn-primary">Close</button>
            </div>
        </div>

        <!-- User Details Modal -->
        <div v-if="showUserDetailsModal && currentUser" class="modal-overlay"
            @click.self="showUserDetailsModal = false">
            <div class="user-details-modal">
                <button @click="showUserDetailsModal = false" class="modal-close">×</button>
                <h2>User Details</h2>
                <div class="user-details">
                    <div class="detail-row">
                        <span class="label">Email:</span>
                        <span class="value">{{ currentUser.email }}</span>
                    </div>
                    <div class="detail-row">
                        <span class="label">Platform:</span>
                        <span class="value">{{ currentUser.platform }}</span>
                    </div>
                    <div class="detail-row">
                        <span class="label">Joined Date:</span>
                        <span class="value">{{ formatDate(currentUser.created_at) }}</span>
                    </div>
                    <div class="detail-row">
                        <span class="label">Number of Bookings:</span>
                        <span class="value">{{ currentUser.booking_count || 0 }}</span>
                    </div>
                    <div class="detail-row">
                        <span class="label">Total Spent:</span>
                        <span class="value">₱{{ (currentUser.total_spent || 0).toLocaleString('en-PH', {
                            minimumFractionDigits: 2
                        }) }}</span>
                    </div>
                </div>
                <button @click="showUserDetailsModal = false" class="btn-primary">Close</button>
            </div>
        </div>

        <!-- Status Update Modal -->
        <div v-if="showStatusUpdateModal" class="modal-overlay" @click.self="showStatusUpdateModal = false">
            <div class="status-update-modal">
                <button @click="showStatusUpdateModal = false" class="modal-close">×</button>
                <h2>Update Booking Status</h2>
                <div class="status-options">
                    <p class="current-status">Current Status: <strong>{{ currentBooking?.booking_status }}</strong></p>
                    <div class="status-buttons">
                        <button v-for="status in ['pending', 'confirmed', 'cancelled', 'completed']" :key="status"
                            @click="newBookingStatus = status"
                            :class="['status-btn', { active: newBookingStatus === status }]">
                            {{ status }}
                        </button>
                    </div>
                </div>
                <div class="modal-actions">
                    <button @click="confirmStatusUpdate" class="btn-primary">Update</button>
                    <button @click="showStatusUpdateModal = false" class="btn-secondary">Cancel</button>
                </div>
            </div>
        </div>
    </section>
</template>

<script>
import { fetchMountains, fetchUserBookings, fetchAddonList, supabase, uploadMountainImage, getMountainImageUrl, deleteMountainImage } from '../lib/supabase'
import MapViewer from './MapViewer.vue'
import { useAuthStore } from '../stores/auth'

export default {
    name: 'AdminDashboard',
    components: {
        MapViewer
    },
    data() {
        return {
            adminEmail: localStorage.getItem('userEmail') || '',
            activeTab: 'Mountains',
            tabs: ['Mountains', 'Bookings', 'Users', 'Statistics', 'Add-ons', 'Tickets'],

            mountains: [],
            bookings: [],
            users: [],
            addons: [],
            supportTickets: [],

            showAddMountainModal: false,
            showAddAddonModal: false,
            showMapPickerModal: false,
            editingMountain: null,
            editingAddon: null,

            // Alert/Modal states
            showAlertModal: false,
            showConfirmModal: false,
            showBookingModal: false,
            showUserDetailsModal: false,
            showStatusUpdateModal: false,
            showTicketDetailsModal: false,
            selectedTicketDetail: null,
            alertTitle: '',
            alertMessage: '',
            confirmAction: null,
            confirmTitle: '',
            confirmMessage: '',
            currentBooking: null,
            currentUser: null,
            newBookingStatus: '',

            mountainForm: {
                name: '',
                location: '',
                elevation: '',
                duration: '',
                description: '',
                price: '',
                difficulty: '',
                image: '',
                imageUrl: '',
                imageName: '',
                imageFile: null,
                coordinates: '',
                highlights: '',
                trails: ''
            },

            selectedLocationData: null,

            isMapPickerActive: false,
            isUploadingImage: false,

            addonForm: {
                addon_name: '',
                description: '',
                price: '',
                is_available: true
            },

            bookingStatusFilter: '',
            authStore: null
        }
    },
    computed: {
        filteredBookings() {
            if (!this.bookingStatusFilter) return this.bookings
            return this.bookings.filter(b => b.status === this.bookingStatusFilter)
        },

        totalRevenue() {
            return this.bookings.reduce((sum, b) => sum + (parseFloat(b.total_price) || 0), 0)
        },

        bookingStatusCounts() {
            const counts = {}
            this.bookings.forEach(b => {
                counts[b.booking_status] = (counts[b.booking_status] || 0) + 1
            })

            const total = this.bookings.length || 1
            return Object.entries(counts).map(([status, count]) => ({
                status,
                count,
                percentage: (count / total) * 100
            }))
        }
    },
    async mounted() {
        // Initialize auth store
        this.authStore = useAuthStore()

        // Check if user is admin
        const userEmail = localStorage.getItem('userEmail')
        const userRole = localStorage.getItem('userRole')

        if (!userEmail) {
            this.$router.push('/')
            return
        }

        // Check if user has admin role
        if (userRole !== 'admin') {
            this.showAlert('Access Denied', 'Only admins can access this dashboard')
            this.$router.push('/')
            return
        }

        // Load data
        await this.loadMountains()
        await this.loadBookings()
        await this.loadUsers()
        await this.loadAddons()
        await this.loadSupportTickets()
    },
    methods: {
        // Get mountain image URL (from bucket or external URL)
        getMountainImageUrl(filename) {
            return getMountainImageUrl(filename)
        },

        async loadMountains() {
            this.mountains = await fetchMountains()
        },

        async loadBookings() {
            try {
                const { data, error } = await supabase
                    .from('bookings')
                    .select(`
                        *,
                        mountains:mountain_id (name),
                        hikers (*),
                        booking_addons (*)
                    `)
                    .order('created_at', { ascending: false })

                if (error) throw error

                // Map the data to match expected format
                this.bookings = (data || []).map(booking => ({
                    ...booking,
                    mountain_name: booking.mountains?.name || 'Unknown',
                    total_amount: booking.total_price,
                    status: booking.booking_status,
                    hikers: booking.hikers || [],
                    addons: booking.booking_addons || []
                }))
            } catch (err) {
                console.error('Error loading bookings:', err)
                this.bookings = []
            }
        },

        refreshPage() {
            window.location.reload()
        },

        async loadUsers() {
            try {
                // Fetch all accounts with client role
                const { data, error } = await supabase
                    .from('accounts')
                    .select('*')
                    .eq('role', 'client')
                    .order('created_at', { ascending: false })

                if (error) throw error

                // Add booking statistics to each user
                this.users = (data || []).map(user => {
                    const userBookings = this.bookings.filter(b => b.email === user.email)
                    return {
                        ...user,
                        booking_count: userBookings.length,
                        total_spent: userBookings.reduce((sum, b) => sum + (parseFloat(b.total_amount) || 0), 0)
                    }
                })
            } catch (err) {
                console.error('Error loading users:', err)
                this.users = []
            }
        },

        async loadAddons() {
            try {
                const { data, error } = await supabase
                    .from('addon_list')
                    .select('*')
                    .order('id', { ascending: true })

                if (error) throw error
                this.addons = (data || []).map(addon => ({
                    ...addon,
                    addon_name: addon.name
                }))
            } catch (err) {
                console.error('Error loading addons:', err)
                this.addons = []
            }
        },

        async loadSupportTickets() {
            try {
                const { data, error } = await supabase
                    .from('admin_messages')
                    .select('*')
                    .order('created_at', { ascending: false, nullsFirst: false })

                if (error) throw error
                this.supportTickets = data || []
            } catch (err) {
                console.error('Error loading support tickets:', err)
                this.supportTickets = []
            }
        },

        editMountain(mountain) {
            this.editingMountain = mountain.id
            // Create a copy and convert arrays back to strings for editing
            const formData = { ...mountain }

            // Convert coordinates array back to string format
            if (formData.coordinates && Array.isArray(formData.coordinates)) {
                formData.coordinates = JSON.stringify(formData.coordinates)
            }

            // Convert highlights array back to string format
            if (formData.highlights && Array.isArray(formData.highlights)) {
                formData.highlights = formData.highlights.join(', ')
            }

            // Convert trails array/string if needed
            if (formData.trails && Array.isArray(formData.trails)) {
                formData.trails = formData.trails.join(', ')
            }

            this.mountainForm = formData
            this.showAddMountainModal = true
        },

        openAddMountainModal() {
            this.resetMountainForm()
            this.showAddMountainModal = true
        },

        closeAddMountainModal() {
            this.showAddMountainModal = false
            this.resetMountainForm()
        },

        openMapPicker() {
            this.resetMountainForm()
            this.showMapPickerModal = true
        },

        closeMapPicker() {
            this.showMapPickerModal = false
            this.selectedLocationData = null
            this.isMapPickerActive = false
        },

        toggleMapPickerMode() {
            this.isMapPickerActive = !this.isMapPickerActive
            if (this.$refs.mapViewer) {
                this.$refs.mapViewer.toggleAdminPicker()
            }
        },

        async onLocationSelected(locationData) {
            // locationData contains { coordinates, location }
            // Store the selected location data
            this.selectedLocationData = locationData
            console.log('Location selected:', locationData)
        },

        confirmLocationSelection() {
            if (!this.selectedLocationData) return

            // Pre-fill the mountain form with the selected location
            this.mountainForm.coordinates = `[${this.selectedLocationData.coordinates[0]}, ${this.selectedLocationData.coordinates[1]}]`
            this.mountainForm.location = this.selectedLocationData.location

            // Reset the location data and close map picker
            this.selectedLocationData = null
            this.closeMapPicker()

            // Open the add mountain modal
            this.showAddMountainModal = true
        },

        handleImageUpload(event) {
            const file = event.target.files?.[0]
            if (!file) return

            this.mountainForm.imageFile = file
            this.mountainForm.imageName = file.name
            this.mountainForm.imageUrl = '' // Clear URL field if file is selected
        },

        async saveMountain() {
            try {
                this.isUploadingImage = true

                if (this.editingMountain) {
                    const editData = { ...this.mountainForm }
                    delete editData.id
                    delete editData.imageFile
                    delete editData.imageName

                    // Handle image upload if a new file is selected
                    if (editData.imageFile) {
                        try {
                            const filename = await uploadMountainImage(editData.imageFile, editData.name)
                            editData.image = filename
                        } catch (err) {
                            this.showAlert('Error', 'Failed to upload image: ' + err.message)
                            this.isUploadingImage = false
                            return
                        }
                    } else if (editData.imageUrl) {
                        // Use URL if provided
                        editData.image = editData.imageUrl
                        editData.imageUrl = ''
                    }

                    // Parse coordinates string to array
                    if (editData.coordinates) {
                        try {
                            editData.coordinates = JSON.parse(editData.coordinates)
                        } catch (e) {
                            this.showAlert('Error', 'Invalid coordinates format. Use [longitude, latitude]')
                            this.isUploadingImage = false
                            return
                        }
                    }

                    // Parse highlights to array
                    if (editData.highlights) {
                        editData.highlights = editData.highlights.split(',').map(h => h.trim()).filter(h => h)
                    }

                    // Parse trails if it's a string
                    if (editData.trails && typeof editData.trails === 'string') {
                        // Keep as is
                    }

                    const { error } = await supabase
                        .from('mountains')
                        .update(editData)
                        .eq('id', this.editingMountain)

                    if (error) throw error
                } else {
                    // For new mountains, handle image upload first
                    let imageValue = ''

                    if (this.mountainForm.imageFile) {
                        try {
                            imageValue = await uploadMountainImage(this.mountainForm.imageFile, this.mountainForm.name)
                        } catch (err) {
                            this.showAlert('Error', 'Failed to upload image: ' + err.message)
                            this.isUploadingImage = false
                            return
                        }
                    } else if (this.mountainForm.imageUrl) {
                        // Use URL if provided
                        imageValue = this.mountainForm.imageUrl
                    }

                    // For new mountains, create a clean object with only necessary fields - NO ID
                    const newMountain = {
                        name: this.mountainForm.name,
                        location: this.mountainForm.location,
                        elevation: this.mountainForm.elevation,
                        duration: this.mountainForm.duration,
                        description: this.mountainForm.description,
                        price: this.mountainForm.price,
                        difficulty: this.mountainForm.difficulty,
                        image: imageValue,
                        trails: this.mountainForm.trails,
                        available: 'yes'
                    }

                    // Parse coordinates string to array
                    if (this.mountainForm.coordinates) {
                        try {
                            newMountain.coordinates = JSON.parse(this.mountainForm.coordinates)
                        } catch (e) {
                            this.showAlert('Error', 'Invalid coordinates format. Use [longitude, latitude]')
                            this.isUploadingImage = false
                            return
                        }
                    }

                    // Parse highlights to array
                    if (this.mountainForm.highlights) {
                        newMountain.highlights = this.mountainForm.highlights.split(',').map(h => h.trim()).filter(h => h)
                    } else {
                        newMountain.highlights = []
                    }

                    // Ensure no ID field exists
                    if ('id' in newMountain) {
                        delete newMountain.id
                    }

                    const { error } = await supabase
                        .from('mountains')
                        .insert([newMountain])

                    if (error) throw error
                }

                await this.loadMountains()
                this.closeAddMountainModal()
                this.showAlert('Success', 'Mountain saved successfully!')
            } catch (err) {
                console.error('Error saving mountain:', err)
                this.showAlert('Error', 'Error saving mountain: ' + err.message)
            } finally {
                this.isUploadingImage = false
            }
        },

        deleteMountain(id) {
            this.confirmTitle = 'Delete Mountain'
            this.confirmMessage = 'Are you sure you want to delete this mountain?'
            this.confirmAction = () => this.confirmDeleteMountain(id)
            this.showConfirmModal = true
        },

        async confirmDeleteMountain(id) {
            try {
                // First, delete all bookings associated with this mountain
                const { error: deleteBookingsError } = await supabase
                    .from('bookings')
                    .delete()
                    .eq('mountain_id', id)

                if (deleteBookingsError) {
                    console.error('Error deleting associated bookings:', deleteBookingsError)
                    throw new Error('Failed to delete associated bookings: ' + deleteBookingsError.message)
                }

                // Then delete the mountain
                const { error } = await supabase
                    .from('mountains')
                    .delete()
                    .eq('id', id)

                if (error) throw error
                await this.loadMountains()
                this.showConfirmModal = false
                this.showAlert('Success', 'Mountain deleted successfully!')
            } catch (err) {
                console.error('Error deleting mountain:', err)
                this.showAlert('Error', 'Error deleting mountain: ' + err.message)
            }
        },

        async toggleAvailability(mountain) {
            try {
                const newAvailability = mountain.available === 'yes' ? 'no' : 'yes'

                const { error } = await supabase
                    .from('mountains')
                    .update({ available: newAvailability })
                    .eq('id', mountain.id)

                if (error) throw error

                // Update local state
                mountain.available = newAvailability
                this.showAlert('Success', `Mountain ${newAvailability === 'yes' ? 'is now available' : 'is no longer available'}!`)
            } catch (err) {
                console.error('Error updating availability:', err)
                this.showAlert('Error', 'Error updating availability: ' + err.message)
            }
        },

        resetMountainForm() {
            this.mountainForm = {
                name: '',
                location: '',
                elevation: '',
                duration: '',
                description: '',
                price: '',
                difficulty: '',
                image: '',
                imageUrl: '',
                imageName: '',
                imageFile: null,
                coordinates: '',
                highlights: '',
                trails: ''
            }
            this.editingMountain = null
            // Reset file input
            if (this.$refs.imageFileInput) {
                this.$refs.imageFileInput.value = ''
            }
        },

        editAddon(addon) {
            this.editingAddon = addon.id
            this.addonForm = { ...addon }
            this.showAddAddonModal = true
        },

        async saveAddon() {
            try {
                const addonData = {
                    name: this.addonForm.addon_name,
                    description: this.addonForm.description,
                    price: this.addonForm.price,
                    is_available: this.addonForm.is_available
                }

                if (this.editingAddon) {
                    const { error } = await supabase
                        .from('addon_list')
                        .update(addonData)
                        .eq('id', this.editingAddon)

                    if (error) throw error
                } else {
                    const { error } = await supabase
                        .from('addon_list')
                        .insert([addonData])

                    if (error) throw error
                }

                await this.loadAddons()
                this.showAddAddonModal = false
                this.resetAddonForm()
                this.showAlert('Success', 'Add-on saved successfully!')
            } catch (err) {
                console.error('Error saving addon:', err)
                this.showAlert('Error', 'Error saving addon: ' + err.message)
            }
        },

        deleteAddon(id) {
            this.confirmTitle = 'Delete Add-on'
            this.confirmMessage = 'Are you sure you want to delete this add-on?'
            this.confirmAction = () => this.confirmDeleteAddon(id)
            this.showConfirmModal = true
        },

        async confirmDeleteAddon(id) {
            try {
                const { error } = await supabase
                    .from('addon_list')
                    .delete()
                    .eq('id', id)

                if (error) throw error
                await this.loadAddons()
                this.showConfirmModal = false
                this.showAlert('Success', 'Add-on deleted successfully!')
            } catch (err) {
                console.error('Error deleting addon:', err)
                this.showAlert('Error', 'Error deleting add-on: ' + err.message)
            }
        },

        async toggleAddonAvailability(addon) {
            try {
                const { error } = await supabase
                    .from('addon_list')
                    .update({ is_available: !addon.is_available })
                    .eq('id', addon.id)

                if (error) throw error
                await this.loadAddons()
            } catch (err) {
                console.error('Error updating addon:', err)
            }
        },

        resetAddonForm() {
            this.addonForm = {
                addon_name: '',
                description: '',
                price: '',
                is_available: true
            }
            this.editingAddon = null
        },

        formatDate(date) {
            if (!date) return 'N/A'
            return new Date(date).toLocaleDateString()
        },

        async viewBooking(booking) {
            try {
                // Fetch the latest booking data from the database
                const { data, error } = await supabase
                    .from('bookings')
                    .select(`
                        *,
                        mountains:mountain_id (name),
                        hikers (*),
                        booking_addons (*)
                    `)
                    .eq('id', booking.id)
                    .single()

                if (error) throw error

                // Map the fresh data to match expected format
                this.currentBooking = {
                    ...data,
                    mountain_name: data.mountains?.name || 'Unknown',
                    total_amount: data.total_price,
                    status: data.booking_status,
                    hikers: data.hikers || [],
                    addons: data.booking_addons || []
                }
                this.showBookingModal = true
            } catch (error) {
                console.error('Error loading booking details:', error)
                this.showAlert('Error', 'Failed to load booking details')
            }
        },

        updateBookingStatus(booking) {
            this.currentBooking = booking
            this.newBookingStatus = booking.booking_status
            this.showStatusUpdateModal = true
        },

        confirmStatusUpdate() {
            if (!this.newBookingStatus) {
                this.showAlert('Error', 'Please select a status')
                return
            }
            if (this.newBookingStatus === this.currentBooking.booking_status) {
                this.showAlert('Info', 'Status is already set to ' + this.newBookingStatus)
                return
            }
            this.showStatusUpdateModal = false
            this.updateBookingStatusInDB(this.currentBooking.id, this.newBookingStatus)
        },

        async updateBookingStatusInDB(bookingId, newStatus) {
            try {
                const { error } = await supabase
                    .from('bookings')
                    .update({
                        booking_status: newStatus,
                        updated_at: new Date().toISOString()
                    })
                    .eq('id', bookingId)

                if (error) throw error
                await this.loadBookings()
                this.showAlert('Success', 'Booking status updated to ' + newStatus + ' successfully!')
            } catch (err) {
                console.error('Error updating booking:', err)
                this.showAlert('Error', 'Error updating booking: ' + err.message)
            }
        },

        viewUserDetails(user) {
            this.currentUser = user
            this.showUserDetailsModal = true
        },

        // Modal helper methods
        showAlert(title, message) {
            this.alertTitle = title
            this.alertMessage = message
            this.showAlertModal = true
        },

        executeConfirmAction() {
            if (this.confirmAction) {
                this.confirmAction()
                this.confirmAction = null
            }
        },

        logout() {
            this.authStore.logout()
            this.$router.push('/')
        },

        formatTicketDate(dateString) {
            if (!dateString) return ''
            const date = new Date(dateString)
            return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        },

        viewTicketDetails(ticket) {
            this.selectedTicketDetail = ticket
            this.showTicketDetailsModal = true
        }
    }
}
</script>

<style scoped>
@import url('https://unpkg.com/@phosphor-icons/web@2.0.3/src/regular/style.css');
@import url('https://unpkg.com/@phosphor-icons/web@2.0.3/src/fill/style.css');

.admin-dashboard {
    min-height: 100vh;
    background: linear-gradient(to bottom right, #0f172a, #1e293b);
    color: #e2e8f0;
}

/* Header */
.dashboard-header {
    background: linear-gradient(to right, #1e293b, #0f172a);
    border-bottom: 2px solid rgba(16, 185, 129, 0.3);
    padding: 1.5rem 2rem;
    box-shadow: 0 8px 16px rgba(0, 0, 0, 0.3);
    animation: slideDown 0.6s ease-out;
}

@keyframes slideDown {
    from {
        opacity: 0;
        transform: translateY(-20px);
    }

    to {
        opacity: 1;
        transform: translateY(0);
    }
}

.header-content {
    max-width: 1400px;
    margin: 0 auto;
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.dashboard-header h1 {
    font-size: 2rem;
    font-weight: 700;
    background: linear-gradient(to right, #10b981, #34d399);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    animation: fadeInLeft 0.6s ease-out;
}

@keyframes fadeInLeft {
    from {
        opacity: 0;
        transform: translateX(-20px);
    }

    to {
        opacity: 1;
        transform: translateX(0);
    }
}

.header-actions {
    display: flex;
    align-items: center;
    gap: 2rem;
    animation: fadeInRight 0.6s ease-out;
}

@keyframes fadeInRight {
    from {
        opacity: 0;
        transform: translateX(20px);
    }

    to {
        opacity: 1;
        transform: translateX(0);
    }
}

.admin-info {
    display: flex;
    align-items: center;
    gap: 1rem;
}

.role-badge {
    background: rgba(16, 185, 129, 0.2);
    color: #10b981;
    padding: 0.5rem 1rem;
    border-radius: 9999px;
    font-size: 0.875rem;
    font-weight: 600;
    border: 1px solid rgba(16, 185, 129, 0.3);
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.role-badge:hover {
    background: rgba(16, 185, 129, 0.3);
    box-shadow: 0 4px 12px rgba(16, 185, 129, 0.2);
}

.admin-email {
    color: #cbd5e1;
    font-size: 0.9rem;
}

.logout-btn {
    background: linear-gradient(135deg, #ef4444, #dc2626);
    border: none;
    color: white;
    padding: 0.75rem 1.25rem;
    border-radius: 0.5rem;
    cursor: pointer;
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    position: relative;
    overflow: hidden;
}

.logout-btn::before {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: rgba(255, 255, 255, 0.2);
    transition: left 0.5s ease;
}

.logout-btn:hover::before {
    left: 100%;
}

.logout-btn:hover {
    transform: translateY(-3px);
    box-shadow: 0 12px 24px rgba(239, 68, 68, 0.4);
}

/* Navigation Tabs */
.dashboard-nav {
    display: flex;
    border-bottom: 2px solid rgba(16, 185, 129, 0.2);
    background: rgba(30, 41, 59, 0.5);
    padding: 0 2rem;
    max-width: 1400px;
    margin: 0 auto;
    gap: 0;
    overflow-x: auto;
}

.nav-tab {
    background: none;
    border: none;
    color: #94a3b8;
    padding: 1rem 1.5rem;
    cursor: pointer;
    font-weight: 600;
    border-bottom: 3px solid transparent;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    white-space: nowrap;
    position: relative;
}

.nav-tab:hover {
    color: #10b981;
}

.nav-tab.active {
    color: #10b981;
    border-bottom-color: #10b981;
}

.nav-tab.active::after {
    content: '';
    position: absolute;
    bottom: -2px;
    left: 0;
    width: 100%;
    height: 3px;
    background: linear-gradient(to right, #10b981, transparent);
    animation: slideRight 0.4s ease-out;
}

@keyframes slideRight {
    from {
        width: 0;
    }

    to {
        width: 100%;
    }
}

/* Content Area */
.dashboard-content {
    max-width: 1400px;
    margin: 0 auto;
    padding: 2rem;
}

.tab-content {
    animation: fadeInScale 0.4s ease-out;
}

@keyframes fadeInScale {
    from {
        opacity: 0;
        transform: scale(0.98);
    }

    to {
        opacity: 1;
        transform: scale(1);
    }
}

.section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 2rem;
    gap: 1rem;
}

.section-header h2 {
    font-size: 1.5rem;
    font-weight: 700;
}

.button-group {
    display: flex;
    gap: 0.75rem;
}

/* Buttons */
.btn-primary {
    background: linear-gradient(135deg, #10b981, #059669);
    border: none;
    color: white;
    padding: 0.75rem 1.5rem;
    border-radius: 0.5rem;
    cursor: pointer;
    font-weight: 600;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    position: relative;
    overflow: hidden;
}

.btn-primary::before {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: rgba(255, 255, 255, 0.2);
    transition: left 0.5s ease;
}

.btn-primary:hover::before {
    left: 100%;
}

.btn-primary:hover {
    transform: translateY(-3px);
    box-shadow: 0 12px 24px rgba(16, 185, 129, 0.4);
}

.btn-primary:active {
    transform: translateY(-1px);
}

.btn-primary:disabled {
    background: linear-gradient(135deg, #64748b, #475569);
    cursor: not-allowed;
    opacity: 0.6;
}

.btn-primary:disabled:hover {
    transform: none;
    box-shadow: none;
}

.btn-secondary {
    background: rgba(148, 163, 184, 0.2);
    border: 1px solid rgba(148, 163, 184, 0.3);
    color: #e2e8f0;
    padding: 0.75rem 1.5rem;
    border-radius: 0.5rem;
    cursor: pointer;
    font-weight: 600;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.btn-secondary:hover {
    background: rgba(148, 163, 184, 0.3);
    border-color: rgba(148, 163, 184, 0.5);
    box-shadow: 0 8px 16px rgba(148, 163, 184, 0.2);
}

.btn-small {
    background: rgba(59, 130, 246, 0.2);
    border: 1px solid rgba(59, 130, 246, 0.3);
    color: #3b82f6;
    padding: 0.5rem 1rem;
    border-radius: 0.375rem;
    cursor: pointer;
    font-size: 0.875rem;
    margin-right: 0.5rem;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.btn-small:hover {
    background: rgba(59, 130, 246, 0.4);
    transform: translateY(-2px);
    box-shadow: 0 6px 12px rgba(59, 130, 246, 0.25);
}

.btn-edit {
    background: rgba(59, 130, 246, 0.2);
    border: 1px solid rgba(59, 130, 246, 0.3);
    color: #3b82f6;
    padding: 0.5rem 1rem;
    border-radius: 0.375rem;
    cursor: pointer;
    font-size: 0.875rem;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin-right: 0.5rem;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    flex: 1;
}

.btn-edit:hover {
    background: rgba(59, 130, 246, 0.35);
    transform: translateY(-2px);
    box-shadow: 0 6px 12px rgba(59, 130, 246, 0.25);
}

.btn-delete {
    background: rgba(239, 68, 68, 0.2);
    border: 1px solid rgba(239, 68, 68, 0.3);
    color: #ef4444;
    padding: 0.5rem 1rem;
    border-radius: 0.375rem;
    cursor: pointer;
    font-size: 0.875rem;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    flex: 1;
}

.btn-delete:hover {
    background: rgba(239, 68, 68, 0.35);
    transform: translateY(-2px);
    box-shadow: 0 6px 12px rgba(239, 68, 68, 0.25);
}

.btn-toggle {
    background: rgba(245, 158, 11, 0.2);
    border: 1px solid rgba(245, 158, 11, 0.3);
    color: #f59e0b;
    padding: 0.5rem 1rem;
    border-radius: 0.375rem;
    cursor: pointer;
    font-size: 0.875rem;
    margin-right: 0.5rem;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.btn-toggle:hover {
    background: rgba(245, 158, 11, 0.3);
}

/* Mountains Grid */
.mountains-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 1.5rem;
}

.mountain-card {
    background: linear-gradient(to bottom right, rgba(30, 41, 59, 0.8), rgba(15, 23, 42, 0.8));
    border: 1px solid rgba(16, 185, 129, 0.2);
    border-radius: 0.75rem;
    overflow: hidden;
    transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
    animation: slideInUp 0.6s ease-out backwards;
}

@keyframes slideInUp {
    from {
        opacity: 0;
        transform: translateY(20px);
    }

    to {
        opacity: 1;
        transform: translateY(0);
    }
}

.mountain-card:hover {
    border-color: rgba(16, 185, 129, 0.8);
    box-shadow: 0 20px 40px rgba(16, 185, 129, 0.3);
    transform: translateY(-8px);
    background: linear-gradient(to bottom right, rgba(30, 41, 59, 1), rgba(15, 23, 42, 0.95));
}

.mountain-card-header {
    position: relative;
    overflow: hidden;
}

.mountain-img {
    width: 100%;
    height: 200px;
    object-fit: cover;
    transition: transform 0.6s cubic-bezier(0.4, 0, 0.2, 1);
}

.mountain-card:hover .mountain-img {
    transform: scale(1.1);
}

.availability-badge {
    position: absolute;
    top: 0.75rem;
    right: 0.75rem;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.5rem 0.75rem;
    border-radius: 0.5rem;
    font-size: 0.75rem;
    font-weight: 600;
    backdrop-filter: blur(8px);
    border: 1px solid;
    animation: fadeInDown 0.5s ease-out;
}

@keyframes fadeInDown {
    from {
        opacity: 0;
        transform: translateY(-10px);
    }

    to {
        opacity: 1;
        transform: translateY(0);
    }
}

.availability-badge.available {
    background: rgba(34, 197, 94, 0.15);
    color: #22c55e;
    border-color: rgba(34, 197, 94, 0.5);
}

.availability-badge.unavailable {
    background: rgba(239, 68, 68, 0.15);
    color: #ef4444;
    border-color: rgba(239, 68, 68, 0.5);
}

.mountain-info {
    padding: 1.5rem;
}

.mountain-info h3 {
    font-size: 1.25rem;
    font-weight: 700;
    margin-bottom: 0.5rem;
    color: white;
}

.location {
    color: #10b981;
    font-size: 0.875rem;
    margin-bottom: 0.5rem;
}

.difficulty {
    display: inline-block;
    padding: 0.25rem 0.75rem;
    border-radius: 9999px;
    font-size: 0.75rem;
    font-weight: 600;
    margin-bottom: 1rem;
}

.difficulty.easy {
    background: rgba(34, 197, 94, 0.2);
    color: #22c55e;
}

.difficulty.moderate {
    background: rgba(245, 158, 11, 0.2);
    color: #f59e0b;
}

.difficulty.difficult {
    background: rgba(239, 68, 68, 0.2);
    color: #ef4444;
}

.difficulty.hard {
    background: rgba(239, 68, 68, 0.2);
    color: #ef4444;
}

.mountain-details {
    display: flex;
    gap: 1rem;
    font-size: 0.875rem;
    color: #cbd5e1;
    margin-bottom: 1rem;
}

.mountain-details span {
    display: flex;
    align-items: center;
    gap: 0.5rem;
}

/* Availability Toggle */
.availability-toggle {
    margin: 1rem 0;
    padding: 0.75rem;
    background: rgba(16, 185, 129, 0.05);
    border-radius: 0.5rem;
    border: 1px solid rgba(16, 185, 129, 0.2);
}

.toggle-label {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    cursor: pointer;
    user-select: none;
}

.toggle-input {
    display: none;
}

.toggle-slider {
    position: relative;
    width: 44px;
    height: 24px;
    background: #475569;
    border-radius: 9999px;
    transition: all 0.3s ease;
    flex-shrink: 0;
}

.toggle-slider::after {
    content: '';
    position: absolute;
    width: 20px;
    height: 20px;
    background: white;
    border-radius: 50%;
    top: 2px;
    left: 2px;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.toggle-input:checked+.toggle-slider {
    background: #10b981;
    box-shadow: 0 0 10px rgba(16, 185, 129, 0.5);
}

.toggle-input:checked+.toggle-slider::after {
    left: 22px;
    transform: scale(1.05);
}

.toggle-text {
    font-size: 0.875rem;
    color: #cbd5e1;
    transition: color 0.3s ease;
}

.toggle-input:checked~.toggle-text {
    color: #22c55e;
}

.mountain-actions {
    display: flex;
    gap: 0.5rem;
}

.mountain-actions button {
    flex: 1;
}

/* Bookings Table */
.bookings-table,
.users-table {
    background: linear-gradient(to bottom right, rgba(30, 41, 59, 0.8), rgba(15, 23, 42, 0.8));
    border: 1px solid rgba(16, 185, 129, 0.2);
    border-radius: 0.75rem;
    overflow-x: auto;
}

table {
    width: 100%;
    border-collapse: collapse;
}

thead {
    background: rgba(16, 185, 129, 0.1);
}

th {
    padding: 1rem;
    text-align: left;
    font-weight: 600;
    color: #10b981;
    border-bottom: 1px solid rgba(16, 185, 129, 0.2);
}

td {
    padding: 1rem;
    border-bottom: 1px solid rgba(16, 185, 129, 0.1);
}

tbody tr:hover {
    background: rgba(16, 185, 129, 0.05);
}

.status-badge {
    padding: 0.5rem 1rem;
    border-radius: 9999px;
    font-size: 0.875rem;
    font-weight: 600;
}

.status-badge.pending {
    background: rgba(245, 158, 11, 0.2);
    color: #f59e0b;
}

.status-badge.confirmed {
    background: rgba(34, 197, 94, 0.2);
    color: #22c55e;
}

.status-badge.cancelled {
    background: rgba(239, 68, 68, 0.2);
    color: #ef4444;
}

.status-badge.completed {
    background: rgba(59, 130, 246, 0.2);
    color: #3b82f6;
}

.status-badge.available {
    background: rgba(34, 197, 94, 0.2);
    color: #22c55e;
}

.status-badge.unavailable {
    background: rgba(239, 68, 68, 0.2);
    color: #ef4444;
}

.status-badge.paid {
    background: rgba(34, 197, 94, 0.2);
    color: #22c55e;
}

.status-badge.unpaid {
    background: rgba(239, 68, 68, 0.2);
    color: #ef4444;
}

/* Statistics */
.stats-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 1.5rem;
    margin-bottom: 2rem;
}

.stat-card {
    background: linear-gradient(135deg, rgba(30, 41, 59, 0.8), rgba(15, 23, 42, 0.8));
    border: 1px solid rgba(16, 185, 129, 0.2);
    border-radius: 0.75rem;
    padding: 1.5rem;
    display: flex;
    align-items: center;
    gap: 1.5rem;
    transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
    animation: slideInUp 0.6s ease-out;
    position: relative;
    overflow: hidden;
}

.stat-card::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: linear-gradient(45deg, transparent, rgba(16, 185, 129, 0.1), transparent);
    transform: translateX(-100%);
    transition: transform 0.6s ease;
    pointer-events: none;
}

.stat-card:hover::before {
    transform: translateX(100%);
}

.stat-card:hover {
    transform: translateY(-8px);
    border-color: rgba(16, 185, 129, 0.4);
    box-shadow: 0 12px 32px rgba(16, 185, 129, 0.15);
}

.stat-card:nth-child(1) {
    animation-delay: 0.1s;
}

.stat-card:nth-child(2) {
    animation-delay: 0.2s;
}

.stat-card:nth-child(3) {
    animation-delay: 0.3s;
}

.stat-card:nth-child(4) {
    animation-delay: 0.4s;
}

.stat-icon {
    width: 80px;
    height: 80px;
    background: rgba(16, 185, 129, 0.1);
    border-radius: 0.75rem;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 2rem;
    color: #10b981;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    animation: iconPulse 2s ease-in-out infinite;
}

@keyframes iconPulse {
    0% {
        background: rgba(16, 185, 129, 0.1);
        box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.3);
    }

    50% {
        background: rgba(16, 185, 129, 0.15);
        box-shadow: 0 0 0 8px rgba(16, 185, 129, 0);
    }

    100% {
        background: rgba(16, 185, 129, 0.1);
        box-shadow: 0 0 0 0 rgba(16, 185, 129, 0);
    }
}

.stat-card:hover .stat-icon {
    transform: scale(1.1) rotateY(10deg);
    background: rgba(16, 185, 129, 0.2);
    box-shadow: 0 8px 16px rgba(16, 185, 129, 0.2);
}

.stat-content {
    flex: 1;
}

.stat-label {
    color: #cbd5e1;
    font-size: 0.875rem;
    margin-bottom: 0.5rem;
}

.stat-value {
    font-size: 2rem;
    font-weight: 700;
    color: #10b981;
}

.chart-section {
    background: linear-gradient(to bottom right, rgba(30, 41, 59, 0.8), rgba(15, 23, 42, 0.8));
    border: 1px solid rgba(16, 185, 129, 0.2);
    border-radius: 0.75rem;
    padding: 1.5rem;
}

.chart-section h3 {
    margin-bottom: 1.5rem;
}

.status-distribution {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
}

.status-item {
    display: grid;
    grid-template-columns: 100px 1fr 50px;
    align-items: center;
    gap: 1rem;
}

.status-name {
    font-weight: 600;
}

.progress-bar {
    height: 30px;
    background: rgba(148, 163, 184, 0.1);
    border-radius: 0.375rem;
    overflow: hidden;
}

.progress-fill {
    height: 100%;
    background: linear-gradient(to right, #10b981, #34d399);
    transition: width 0.3s ease;
}

.status-count {
    text-align: center;
    color: #cbd5e1;
}

/* Add-ons Grid */
.addons-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 1.5rem;
}

.addon-card {
    background: linear-gradient(to bottom right, rgba(30, 41, 59, 0.8), rgba(15, 23, 42, 0.8));
    border: 1px solid rgba(16, 185, 129, 0.2);
    border-radius: 0.75rem;
    padding: 1.5rem;
    transition: all 0.3s;
}

.addon-card:hover {
    border-color: rgba(16, 185, 129, 0.5);
    box-shadow: 0 8px 16px rgba(16, 185, 129, 0.2);
}

.addon-card h3 {
    font-size: 1.1rem;
    margin-bottom: 0.5rem;
}

.addon-desc {
    color: #cbd5e1;
    font-size: 0.875rem;
    margin-bottom: 1rem;
    min-height: 40px;
}

.addon-price {
    font-size: 1.5rem;
    font-weight: 700;
    color: #10b981;
    margin-bottom: 1rem;
}

.addon-status {
    margin-bottom: 1rem;
}

.addon-actions {
    display: flex;
    gap: 0.5rem;
}

.addon-actions button {
    flex: 1;
    font-size: 0.875rem;
    padding: 0.5rem;
}

/* Tickets Section */
.tickets-list {
    display: flex;
    flex-direction: column;
    gap: 1rem;
}

.empty-state {
    text-align: center;
    padding: 2rem;
    color: #94a3b8;
    font-size: 1.1rem;
}

.ticket-item {
    background: linear-gradient(to bottom right, rgba(30, 41, 59, 0.8), rgba(15, 23, 42, 0.8));
    border: 1px solid rgba(16, 185, 129, 0.2);
    border-radius: 0.75rem;
    padding: 1.5rem;
    transition: all 0.3s;
}

.ticket-item:hover {
    border-color: rgba(16, 185, 129, 0.5);
    box-shadow: 0 8px 16px rgba(16, 185, 129, 0.2);
}

.ticket-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 1rem;
    gap: 1rem;
}

.ticket-info h3 {
    margin: 0 0 0.5rem 0;
    font-size: 1.1rem;
}

.ticket-email {
    margin: 0;
    color: #cbd5e1;
    font-size: 0.875rem;
}

.ticket-meta {
    display: flex;
    gap: 0.5rem;
    flex-wrap: wrap;
    justify-content: flex-end;
}

.status-badge {
    padding: 0.35rem 0.75rem;
    border-radius: 0.375rem;
    font-size: 0.8rem;
    font-weight: 600;
}

.status-open {
    background: rgba(59, 130, 246, 0.2);
    color: #60a5fa;
}

.status-in_progress {
    background: rgba(249, 115, 22, 0.2);
    color: #fb923c;
}

.status-resolved {
    background: rgba(34, 197, 94, 0.2);
    color: #86efac;
}

.status-closed {
    background: rgba(94, 109, 126, 0.2);
    color: #cbd5e1;
}

.category-badge {
    padding: 0.35rem 0.75rem;
    border-radius: 0.375rem;
    font-size: 0.8rem;
    font-weight: 600;
}

.cat-booking {
    background: rgba(59, 130, 246, 0.2);
    color: #60a5fa;
}

.cat-payment {
    background: rgba(34, 197, 94, 0.2);
    color: #86efac;
}

.cat-technical {
    background: rgba(249, 115, 22, 0.2);
    color: #fb923c;
}

.cat-feedback {
    background: rgba(168, 85, 247, 0.2);
    color: #c084fc;
}

.cat-general {
    background: rgba(94, 109, 126, 0.2);
    color: #cbd5e1;
}

.ticket-message {
    color: #cbd5e1;
    margin: 0 0 1rem 0;
    line-height: 1.5;
}

.ticket-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-top: 1rem;
    border-top: 1px solid rgba(16, 185, 129, 0.1);
}

.ticket-date {
    color: #94a3b8;
    font-size: 0.875rem;
}

.btn-view {
    background: linear-gradient(135deg, #10b981 0%, #059669 100%);
    color: white;
    border: none;
    padding: 0.5rem 1rem;
    border-radius: 0.375rem;
    cursor: pointer;
    font-weight: 600;
    font-size: 0.875rem;
    transition: all 0.3s;
}

.btn-view:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
}

/* Modal */
.modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.7);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
}

.modal {
    background: linear-gradient(to bottom right, #1e293b, #0f172a);
    border: 1px solid rgba(16, 185, 129, 0.3);
    border-radius: 0.75rem;
    padding: 2rem;
    max-width: 500px;
    width: 90%;
    max-height: 90vh;
    overflow-y: auto;
    position: relative;
}

.modal-close {
    position: absolute;
    top: 1rem;
    right: 1rem;
    background: none;
    border: none;
    color: #cbd5e1;
    font-size: 1.5rem;
    cursor: pointer;
    transition: color 0.3s;
}

.modal-close:hover {
    color: #10b981;
}

.modal h2 {
    font-size: 1.5rem;
    margin-bottom: 1.5rem;
    color: #10b981;
}

.map-picker-modal {
    background: linear-gradient(to bottom right, #1e293b, #0f172a);
    border: 1px solid rgba(16, 185, 129, 0.3);
    border-radius: 0.75rem;
    padding: 1.5rem;
    max-width: 90vw;
    width: 90%;
    max-height: 90vh;
    display: flex;
    flex-direction: column;
    position: relative;
    overflow: hidden;
}

.map-picker-modal h2 {
    font-size: 1.5rem;
    margin-bottom: 0.5rem;
    color: #10b981;
    z-index: 5;
}

.map-instruction {
    color: #cbd5e1;
    font-size: 0.9rem;
    margin-bottom: 1rem;
    z-index: 5;
}

.location-picker-instructions {
    background-color: rgba(15, 23, 42, 0.8);
    border: 1px solid rgba(16, 185, 129, 0.2);
    border-radius: 0.5rem;
    padding: 1rem;
    margin-bottom: 1rem;
    z-index: 5;
    display: flex;
    align-items: center;
    gap: 1rem;
}

.location-selected-text {
    color: #cbd5e1;
    font-size: 0.9rem;
    margin: 0;
    flex: 1;
}

.picker-toggle-btn {
    width: 48px;
    height: 48px;
    padding: 0;
    background-color: #10b981;
    color: white;
    border: none;
    border-radius: 8px;
    cursor: pointer;
    font-size: 1.5rem;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
    transition: all 0.3s ease;
    flex-shrink: 0;
}

.picker-toggle-btn:hover:not(.active) {
    background-color: #059669;
    transform: scale(1.1);
    box-shadow: 0 6px 16px rgba(16, 185, 129, 0.4);
}

.picker-toggle-btn:active:not(.active) {
    transform: scale(0.95);
}

.picker-toggle-btn.active {
    background-color: #dc2626;
    cursor: crosshair;
}

.picker-toggle-btn.active:hover {
    background-color: #b91c1c;
    transform: scale(1.05);
}

.map-picker-modal .map-section {
    flex: 1;
    min-height: 500px;
    border-radius: 0.5rem;
    overflow: hidden;
    border: 1px solid rgba(16, 185, 129, 0.3);
    position: relative;
    margin-bottom: 1rem;
}

.map-picker-modal .map {
    width: 100%;
    height: 100%;
    border-radius: 0.5rem;
}

.map-picker-actions {
    display: flex;
    gap: 1rem;
    justify-content: flex-end;
    z-index: 5;
}

.form {
    display: flex;
    flex-direction: column;
    gap: 1rem;
}

.form input,
.form select,
.form textarea {
    background: rgba(148, 163, 184, 0.1);
    border: 1px solid rgba(148, 163, 184, 0.3);
    color: #e2e8f0;
    padding: 0.75rem;
    border-radius: 0.5rem;
    font-size: 0.9rem;
    font-family: inherit;
    transition: all 0.3s;
}

.form input:focus,
.form select:focus,
.form textarea:focus {
    background: rgba(148, 163, 184, 0.2);
    border-color: rgba(16, 185, 129, 0.5);
    outline: none;
}

.form label {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    color: #e2e8f0;
}

.form label input[type="checkbox"] {
    width: 20px;
    height: 20px;
    cursor: pointer;
}

.image-upload-section {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
}

.image-upload-label {
    color: #e2e8f0;
    font-weight: 600;
    font-size: 0.95rem;
    margin-bottom: 0.25rem;
}

.image-upload-container {
    position: relative;
    display: flex;
    align-items: center;
    gap: 1rem;
    padding: 0.75rem;
    background: rgba(148, 163, 184, 0.1);
    border: 2px dashed rgba(16, 185, 129, 0.3);
    border-radius: 0.5rem;
    transition: all 0.3s;
}

.image-upload-container:hover {
    border-color: rgba(16, 185, 129, 0.6);
    background: rgba(16, 185, 129, 0.05);
}

.image-input {
    flex: 1;
    background: transparent !important;
    border: none !important;
    color: #e2e8f0;
    padding: 0 !important;
    cursor: pointer;
}

.image-input::file-selector-button {
    background: rgba(16, 185, 129, 0.2);
    border: 1px solid rgba(16, 185, 129, 0.3);
    color: #10b981;
    padding: 0.5rem 1rem;
    border-radius: 0.375rem;
    cursor: pointer;
    transition: all 0.3s;
    font-weight: 600;
}

.image-input::file-selector-button:hover {
    background: rgba(16, 185, 129, 0.3);
    border-color: rgba(16, 185, 129, 0.5);
}

.image-name {
    color: #10b981;
    font-weight: 600;
    font-size: 0.9rem;
}

.image-hint {
    color: #94a3b8;
    font-size: 0.85rem;
}

.image-info-text {
    color: #94a3b8;
    font-size: 0.85rem;
    margin: 0;
}

.form-actions {
    display: flex;
    gap: 1rem;
    margin-top: 1rem;
}

.form-actions button {
    flex: 1;
}

.filter-group {
    display: flex;
    gap: 1rem;
}

.filter-select {
    background-color: #1e293b;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%23e2e8f0' d='M6 9L1 4h10z'/%3E%3C/svg%3E");
    background-repeat: no-repeat;
    background-position: right 0.75rem center;
    color: #e2e8f0;
    padding: 0.75rem;
    padding-right: 2.5rem;
    border: 1px solid #334155;
    border-radius: 0.5rem;
    font-size: 0.9rem;
    cursor: pointer;
    appearance: none;
    -webkit-appearance: none;
    -moz-appearance: none;
    transition: all 0.3s;
}

.filter-select:hover {
    border-color: #10b981;
}

.filter-select:focus {
    border-color: #10b981;
    outline: none;
    box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.1);
}

.filter-select option {
    color: #e2e8f0;
    background-color: #1e293b;
    padding: 0.5rem;
}

.filter-select option:checked {
    background: linear-gradient(#10b981, #10b981);
    background-color: #10b981 !important;
    color: white;
    font-weight: 600;
}

.btn-refresh {
    background-color: #10b981;
    color: white;
    border: none;
    padding: 0.75rem 1.25rem;
    border-radius: 0.5rem;
    font-size: 0.9rem;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    transition: all 0.3s;
}

.btn-refresh:hover {
    background-color: #059669;
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
}

.btn-refresh:active {
    transform: translateY(0);
}

.btn-refresh i {
    font-size: 1rem;
}

@media (max-width: 768px) {
    .header-content {
        flex-direction: column;
        gap: 1rem;
    }

    .dashboard-nav {
        overflow-x: auto;
    }

    .nav-tab {
        white-space: nowrap;
    }

    .mountains-grid,
    .addons-grid {
        grid-template-columns: 1fr;
    }

    .status-item {
        grid-template-columns: 80px 1fr 40px;
    }

    table {
        font-size: 0.875rem;
    }

    th,
    td {
        padding: 0.75rem 0.5rem;
    }
}

/* Alert Modal */
.alert-modal {
    background: white;
    border-radius: 1rem;
    padding: 2rem;
    max-width: 400px;
    text-align: center;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
    animation: slideUp 0.3s ease-out;
}

.alert-modal .alert-icon {
    font-size: 3rem;
    color: #10b981;
    margin-bottom: 1rem;
}

.alert-modal h2 {
    color: #1e293b;
    margin-bottom: 1rem;
}

.alert-modal .alert-content {
    color: #64748b;
    margin-bottom: 1.5rem;
    line-height: 1.6;
}

/* Confirm Modal */
.confirm-modal {
    background: white;
    border-radius: 1rem;
    padding: 2rem;
    max-width: 400px;
    text-align: center;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
    animation: slideUp 0.3s ease-out;
}

.confirm-modal .confirm-icon {
    font-size: 3rem;
    color: #ef4444;
    margin-bottom: 1rem;
}

.confirm-modal h2 {
    color: #1e293b;
    margin-bottom: 1rem;
}

.confirm-modal .confirm-content {
    color: #64748b;
    margin-bottom: 1.5rem;
    line-height: 1.6;
}

.confirm-actions {
    display: flex;
    gap: 1rem;
    justify-content: center;
}

.confirm-actions .btn-danger {
    background-color: #ef4444;
    color: white;
    padding: 0.75rem 1.5rem;
    border-radius: 0.5rem;
    border: none;
    cursor: pointer;
    font-weight: 600;
    transition: background-color 0.2s;
}

.confirm-actions .btn-danger:hover {
    background-color: #dc2626;
}

.confirm-actions .btn-secondary {
    background-color: #e2e8f0;
    color: #1e293b;
    padding: 0.75rem 1.5rem;
    border-radius: 0.5rem;
    border: none;
    cursor: pointer;
    font-weight: 600;
    transition: background-color 0.2s;
}

.confirm-actions .btn-secondary:hover {
    background-color: #cbd5e1;
}

/* Booking Details Modal */
.booking-details-modal {
    background: white;
    border-radius: 1rem;
    padding: 2rem;
    max-width: 600px;
    max-height: 90vh;
    overflow-y: auto;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
    animation: slideUp 0.3s ease-out;
    color: #1e293b;
}

.ticket-details-modal {
    background: linear-gradient(to bottom right, #1e293b, #0f172a);
    border: 1px solid rgba(16, 185, 129, 0.3);
    border-radius: 1rem;
    padding: 2rem;
    max-width: 700px;
    max-height: 90vh;
    overflow-y: auto;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
    animation: slideUp 0.3s ease-out;
    color: #e2e8f0;
    position: relative;
}

.ticket-modal-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 1rem;
    margin-bottom: 1.5rem;
    padding-bottom: 1.5rem;
    border-bottom: 1px solid rgba(16, 185, 129, 0.2);
}

.ticket-modal-header h2 {
    margin: 0 0 0.5rem 0;
    color: #f1f5f9;
    font-size: 1.5rem;
}

.sender-email {
    margin: 0;
    color: #60a5fa;
    font-size: 1.1rem;
    font-weight: 600;
}

.ticket-badges {
    display: flex;
    gap: 0.75rem;
    flex-wrap: wrap;
    justify-content: flex-end;
}

.ticket-detail-header {
    background: rgba(30, 41, 59, 0.4);
    padding: 1rem;
    border-radius: 0.75rem;
    margin-bottom: 1.5rem;
}

.ticket-message-section,
.admin-reply-section {
    background: rgba(30, 41, 59, 0.4);
    padding: 1rem;
    border-radius: 0.75rem;
    margin-bottom: 1.5rem;
}

.ticket-message-section h3,
.admin-reply-section h3 {
    margin-top: 0;
    margin-bottom: 0.5rem;
    color: #f1f5f9;
}

.ticket-message-section p,
.admin-reply-section p {
    margin: 0 0 0.5rem 0;
    color: #cbd5e1;
    line-height: 1.6;
    white-space: pre-wrap;
    word-break: break-word;
}

.reply-date {
    display: block;
    color: #94a3b8;
    font-size: 0.875rem;
    margin-top: 0.5rem;
}

.booking-details-modal {
    background: white;
    border-radius: 1rem;
    padding: 2rem;
    max-width: 600px;
    max-height: 90vh;
    overflow-y: auto;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
    animation: slideUp 0.3s ease-out;
    color: #1e293b;
}

.booking-details-modal h2 {
    margin-bottom: 1.5rem;
    color: #1e293b;
}

.booking-details {
    margin-bottom: 1.5rem;
}

.detail-row {
    display: flex;
    justify-content: space-between;
    padding: 1rem;
    border-bottom: 1px solid #e2e8f0;
    align-items: flex-start;
}

.detail-row:last-child {
    border-bottom: none;
}

.detail-row .label {
    font-weight: 600;
    color: #475569;
    min-width: 150px;
}

.detail-row .value {
    color: white;
    text-align: right;
    flex: 1;
}

.hikers-list {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
}

.hiker-item {
    background-color: #f1f5f9;
    padding: 0.5rem;
    border-radius: 0.25rem;
    font-size: 0.875rem;
}

.addons-list {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    text-align: right;
}

.addon-item {
    background-color: #f0fdf4;
    padding: 0.75rem;
    border-radius: 0.25rem;
    font-size: 0.875rem;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 1rem;
}

.addon-name {
    font-weight: 600;
    color: #1e293b;
    flex: 1;
    text-align: left;
}

.addon-qty {
    color: #64748b;
    min-width: 50px;
}

.addon-price {
    color: #10b981;
    font-weight: 600;
    min-width: 80px;
}

.booking-details-modal .btn-primary {
    width: 100%;
    padding: 0.75rem;
    background-color: #10b981;
    color: white;
    border: none;
    border-radius: 0.5rem;
    cursor: pointer;
    font-weight: 600;
    transition: background-color 0.2s;
}

.booking-details-modal .btn-primary:hover {
    background-color: #059669;
}

/* User Details Modal */
.user-details-modal {
    background: white;
    border-radius: 1rem;
    padding: 2rem;
    max-width: 500px;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
    animation: slideUp 0.3s ease-out;
    color: #1e293b;
}

.user-details-modal h2 {
    margin-bottom: 1.5rem;
    color: #1e293b;
}

.user-details {
    margin-bottom: 1.5rem;
}

.user-details .detail-row {
    display: flex;
    justify-content: space-between;
    padding: 1rem;
    border-bottom: 1px solid #e2e8f0;
}

.user-details .detail-row:last-child {
    border-bottom: none;
}

.user-details .label {
    font-weight: 600;
    color: #475569;
}

.user-details .value {
    color: #1e293b;
    text-align: right;
}

.user-details-modal .btn-primary {
    width: 100%;
    padding: 0.75rem;
    background-color: #10b981;
    color: white;
    border: none;
    border-radius: 0.5rem;
    cursor: pointer;
    font-weight: 600;
    transition: background-color 0.2s;
}

.user-details-modal .btn-primary:hover {
    background-color: #059669;
}

/* Status Update Modal */
.status-update-modal {
    background: white;
    border-radius: 1rem;
    padding: 2rem;
    max-width: 500px;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
    animation: slideUp 0.3s ease-out;
    color: #1e293b;
}

.status-update-modal h2 {
    margin-bottom: 1.5rem;
    color: #1e293b;
}

.status-options {
    margin-bottom: 1.5rem;
}

.current-status {
    margin-bottom: 1rem;
    color: #64748b;
}

.status-buttons {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 1rem;
    margin-bottom: 1.5rem;
}

.status-btn {
    padding: 0.75rem;
    border: 2px solid #e2e8f0;
    border-radius: 0.5rem;
    background-color: white;
    color: #1e293b;
    cursor: pointer;
    font-weight: 600;
    text-transform: capitalize;
    transition: all 0.2s;
}

.status-btn:hover {
    border-color: #10b981;
    background-color: #f0fdf4;
}

.status-btn.active {
    background-color: #10b981;
    color: white;
    border-color: #10b981;
}

.modal-actions {
    display: flex;
    gap: 1rem;
    justify-content: flex-end;
}

.status-update-modal .btn-primary {
    padding: 0.75rem 1.5rem;
    background-color: #10b981;
    color: white;
    border: none;
    border-radius: 0.5rem;
    cursor: pointer;
    font-weight: 600;
    transition: background-color 0.2s;
}

.status-update-modal .btn-primary:hover {
    background-color: #059669;
}

.status-update-modal .btn-secondary {
    padding: 0.75rem 1.5rem;
    background-color: #e2e8f0;
    color: #1e293b;
    border: none;
    border-radius: 0.5rem;
    cursor: pointer;
    font-weight: 600;
    transition: background-color 0.2s;
}

.status-update-modal .btn-secondary:hover {
    background-color: #cbd5e1;
}

@keyframes slideUp {
    from {
        opacity: 0;
        transform: translateY(20px);
    }

    to {
        opacity: 1;
        transform: translateY(0);
    }
}
</style>
