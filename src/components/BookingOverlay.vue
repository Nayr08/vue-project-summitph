<template>
    <div class="booking-overlay">
        <div class="booking-inner">
            <button class="booking-back" @click="close">← Back</button>

            <!-- Toggle Sidebar Button -->
            <button class="sidebar-toggle" @click="sidebarOpen = !sidebarOpen" :class="{ 'open': sidebarOpen }">
                <i :class="sidebarOpen ? 'ph ph-caret-right' : 'ph ph-caret-left'"></i>
            </button>

            <!-- Fullscreen background video -->
            <video v-if="videoSrc && !videoError" ref="videoPlayer" :src="videoSrc" class="booking-video-bg"
                :class="{ 'video-dimmed': sidebarOpen }" playsinline autoplay muted loop @error="handleVideoError"
                @play="onVideoPlay"></video>
            <div v-else class="video-fallback">
                <p>Video not available</p>
            </div>

            <aside class="booking-sidebar" :class="{ 'closed': !sidebarOpen }">
                <h4>Book {{ selectedMountainName }} - {{ selectedTrailName }}</h4>

                <!-- Hikers Section -->
                <label class="section-label">Hikers</label>
                <div class="participant-input">
                    <input v-model="nameInput" placeholder="Hiker name" />
                    <input v-model.number="ageInput" type="number" placeholder="Age" min="1" max="120" />
                    <button @click.prevent="addHiker">Add</button>
                </div>
                <small class="muted">Add each hiker's details. (Name & Age required)</small>

                <ul class="participant-list">
                    <li v-for="(hiker, idx) in hikers" :key="idx">
                        <div class="hiker-info">
                            <div class="hiker-name">{{ hiker.name }}</div>
                            <div class="hiker-age">Age: {{ hiker.age }}</div>
                        </div>
                        <button class="small" @click.prevent="removeHiker(idx)">Remove</button>
                    </li>
                </ul>

                <!-- Date Section -->
                <label class="section-label">Date</label>
                <input type="date" v-model="bookingDate" :min="getMinDate()" />

                <!-- Trail Selection -->
                <label class="section-label">Select Trail</label>
                <select v-model="selectedTrailName" @change="updateSelectedTrail">
                    <option value="">Choose a trail</option>
                    <option v-for="(trailName, idx) in selectedMountainTrails" :key="idx" :value="trailName">
                        {{ trailName }}
                    </option>
                </select>

                <!-- Add-ons Section -->
                <label class="section-label">Add-ons</label>
                <div v-if="availableAddons.length > 0" class="addons-container">
                    <div v-for="addon in availableAddons" :key="addon.id" class="addon-item">
                        <div class="addon-info">
                            <span class="addon-name">{{ addon.name }}</span>
                            <span class="addon-price">₱{{ addon.price }}</span>
                        </div>
                        <input type="number" v-model.number="selectedAddons[addon.id]" min="0" placeholder="Qty" />
                    </div>
                </div>
                <div v-else class="no-addons">
                    <p>No add-ons available</p>
                </div>

                <!-- Terms & Conditions -->
                <div class="terms-container">
                    <label>
                        <input type="checkbox" v-model="agreedToTerms" />
                        <span>I agree to the terms and conditions</span>
                    </label>
                </div>

                <!-- Price Summary -->
                <div class="price-summary">
                    <div class="price-row">
                        <span>Base Price ({{ hikers.length }} hiker{{ hikers.length !== 1 ? 's' : '' }})</span>
                        <span>₱{{ basePriceTotal }}</span>
                    </div>
                    <div v-if="addonsPriceTotal > 0" class="price-row">
                        <span>Add-ons</span>
                        <span>₱{{ addonsPriceTotal }}</span>
                    </div>
                    <div class="price-row total">
                        <span>Total</span>
                        <span>₱{{ totalPrice }}</span>
                    </div>
                    <div class="price-row downpayment">
                        <span>Downpayment (30%)</span>
                        <span>₱{{ downpayment }}</span>
                    </div>
                </div>

                <!-- Submit Button -->
                <button class="submit-btn" @click="submitBooking" :disabled="!isFormValid || isSubmitting">
                    {{ isSubmitting ? 'Processing...' : 'Continue to Booking' }}
                </button>
            </aside>

            <!-- Transaction Review Modal -->
            <transition name="fade">
                <div v-if="showReview" class="review-modal">
                    <div class="review-card">
                        <header class="review-header">
                            <div class="check">✔️</div>
                            <h2>Booking Confirmed!</h2>
                            <p class="sub">Your booking has been successfully recorded.</p>
                        </header>

                        <section class="review-body">
                            <div class="review-item">
                                <span class="label">Reference #:</span>
                                <span class="value">{{ currentBookingRef }}</span>
                            </div>
                            <div class="review-item">
                                <span class="label">Trail:</span>
                                <span class="value">{{ selectedMountainName }} - {{ selectedTrailName }}</span>
                            </div>
                            <div class="review-item">
                                <span class="label">Date:</span>
                                <span class="value">{{ bookingDate }}</span>
                            </div>
                            <div class="review-item">
                                <span class="label">Hikers:</span>
                                <span class="value">{{hikers.map(h => h.name).join(', ')}}</span>
                            </div>
                            <div v-if="selectedAddonsList.length > 0" class="review-item">
                                <span class="label">Add-ons:</span>
                                <span class="value">{{ selectedAddonsList.join(', ') }}</span>
                            </div>
                            <div class="review-item">
                                <span class="label">Total Amount:</span>
                                <span class="value total">₱{{ totalPrice }}</span>
                            </div>
                            <div class="review-item">
                                <span class="label">Downpayment Due:</span>
                                <span class="value">₱{{ downpayment }}</span>
                            </div>
                        </section>

                        <footer class="review-footer">
                            <button class="ok" @click="proceedToDashboard">Proceed to Dashboard</button>
                            <button class="download" @click="downloadSummary">Download Receipt</button>
                        </footer>
                    </div>
                </div>
            </transition>

            <!-- Payment Modal -->
            <PaymentModal :isOpen="showPaymentModal" :totalPrice="totalPrice" @close="showPaymentModal = false"
                @payment-success="handlePaymentSuccess" @payment-failure="handlePaymentFailure" />
        </div>
    </div>
</template>

<script setup>
import { onMounted, onUnmounted, ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import html2canvas from 'html2canvas'
import {
    fetchMountains,
    fetchMountainById,
    fetchAddonList,
    createBooking,
    createHikers,
    createBookingAddons,
    updateBookingPaymentStatus
} from '../lib/supabase'
import PaymentModal from './PaymentModal.vue'

const route = useRoute()
const router = useRouter()

// Get mountain from history state, route params, or sessionStorage
const state = window.history.state || {}
let selectedMountain = state.trail || null

// Try to get from sessionStorage if not in history state
if (!selectedMountain && typeof window !== 'undefined') {
    try {
        const storedMountain = sessionStorage.getItem('selectedMountain')
        if (storedMountain) {
            selectedMountain = JSON.parse(storedMountain)
            console.log('📦 Mountain retrieved from sessionStorage:', selectedMountain)
        }
    } catch (e) {
        console.warn('Could not parse sessionStorage mountain data:', e)
    }
}

const mountainId = selectedMountain ? selectedMountain.id : (route.params.id || '')
const videoSrc = mountainId ? `/videos/trail-${mountainId}.mp4` : ''

if (selectedMountain) {
    console.log('✅ Mountain data available:', selectedMountain)
} else {
    console.warn('⚠️ No mountain data in state or sessionStorage')
}

const videoPlayer = ref(null)
const videoError = ref(false)
const videoAudio = ref(null) // Audio for video background music

// Function to handle video error and fallback to default
const handleVideoError = () => {
    videoError.value = true
    // Fallback to default video
    if (videoPlayer.value) {
        videoPlayer.value.src = '/videos/mountainpreview.mp4'
        videoError.value = false
    }
}

// Form data
const hikers = ref([])
const nameInput = ref('')
const ageInput = ref(null)
const bookingDate = ref('')
const selectedTrailName = ref('')
const agreedToTerms = ref(false)
const sidebarOpen = ref(true)
const showPaymentModal = ref(false)
const currentBooking = ref(null)

// Mountain and trail data
const selectedMountainName = ref(selectedMountain?.name || '')
const selectedMountainTrails = ref([])
const availableAddons = ref([])
const selectedAddons = ref({})
const trailPrice = ref(selectedMountain?.price || 0)

// Booking state
const showReview = ref(false)
const isSubmitting = ref(false)
const currentBookingRef = ref('')

// Get minimum date (today)
function getMinDate() {
    const today = new Date()
    return today.toISOString().split('T')[0]
}

// Computed properties
const basePriceTotal = computed(() => {
    return hikers.value.length * trailPrice.value
})

const addonsPriceTotal = computed(() => {
    return availableAddons.value.reduce((sum, addon) => {
        const qty = selectedAddons.value[addon.id] || 0
        return sum + (addon.price * qty)
    }, 0)
})

const totalPrice = computed(() => {
    return basePriceTotal.value + addonsPriceTotal.value
})

const downpayment = computed(() => {
    return Math.round(totalPrice.value * 0.3)
})

const selectedAddonsList = computed(() => {
    return availableAddons.value
        .filter(addon => selectedAddons.value[addon.id] > 0)
        .map(addon => `${addon.name} x${selectedAddons.value[addon.id]}`)
})

const isFormValid = computed(() => {
    return hikers.value.length > 0 &&
        bookingDate.value &&
        selectedTrailName.value &&
        agreedToTerms.value
})

// Methods
function addHiker() {
    if (!nameInput.value || ageInput.value === null) {
        alert('Please enter hiker name and age')
        return
    }

    hikers.value.push({
        name: nameInput.value,
        age: ageInput.value
    })

    nameInput.value = ''
    ageInput.value = null
}

function removeHiker(idx) {
    hikers.value.splice(idx, 1)
}

function updateSelectedTrail() {
    // selectedTrailName is already set via v-model
    // Price stays the same as the mountain price
    console.log('Selected trail:', selectedTrailName.value)
}

async function submitBooking() {
    if (!isFormValid.value) {
        alert('Please complete all required fields')
        return
    }

    isSubmitting.value = true

    try {
        const userEmail = localStorage.getItem('userEmail')
        if (!userEmail) {
            alert('Please log in first')
            router.push('/')
            return
        }

        // Create main booking record with pending payment status
        const bookingPayload = {
            email: userEmail,
            mountain_id: parseInt(mountainId),
            trail_name: selectedTrailName.value,
            booking_date: bookingDate.value,
            number_of_hikers: hikers.value.length,
            total_price: totalPrice.value,
            payment_status: 'pending',
            booking_status: 'confirmed',
            special_requests: null
        }

        console.log('📝 Booking Payload:', bookingPayload)
        const booking = await createBooking(bookingPayload)
        if (!booking) {
            alert('Error creating booking. Please try again.')
            return
        }

        console.log('✅ Booking Created:', booking)

        // Create hiker records
        const hikerRecords = hikers.value.map(hiker => ({
            booking_id: booking.id,
            hiker_name: hiker.name,
            hiker_age: hiker.age
        }))

        await createHikers(hikerRecords)

        // Create addon records
        const addonRecords = []
        Object.entries(selectedAddons.value).forEach(([addonId, qty]) => {
            if (qty > 0) {
                const addon = availableAddons.value.find(a => a.id === parseInt(addonId))
                if (addon) {
                    addonRecords.push({
                        booking_id: booking.id,
                        addon_name: addon.name,
                        addon_price: addon.price,
                        quantity: qty
                    })
                }
            }
        })

        if (addonRecords.length > 0) {
            await createBookingAddons(addonRecords)
        }

        // Store booking data and show payment modal first
        currentBooking.value = booking
        currentBookingRef.value = booking.id
        showReview.value = false
        showPaymentModal.value = true

    } catch (error) {
        console.error('Error submitting booking:', error)
        alert('An error occurred while submitting your booking. Please try again.')
    } finally {
        isSubmitting.value = false
    }
}

function proceedToDashboard() {
    showReview.value = false
    router.replace({ name: 'dashboard' })
}

async function handlePaymentSuccess(paymentData) {
    try {
        console.log('✅ Payment successful:', paymentData)

        // Update booking payment status to 'paid' in the database
        if (currentBooking.value && currentBooking.value.id) {
            await updateBookingPaymentStatus(currentBooking.value.id, 'paid')
            console.log('💳 Payment status updated to paid')
        }

        showPaymentModal.value = false

        // Show review modal with transaction details
        showReview.value = true

    } catch (error) {
        console.error('Error handling payment success:', error)
        alert('Error processing payment success. Please contact support.')
    }
}

function handlePaymentFailure() {
    console.log('❌ Payment failed')
    showPaymentModal.value = false
}

function closeReview() {
    showReview.value = false
    router.replace({ name: 'map' })
}

async function downloadSummary() {
    try {
        // Create a temporary receipt container
        const receiptContainer = document.createElement('div')
        receiptContainer.style.cssText = `
            width: 500px;
            background: white;
            padding: 40px;
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            color: #333;
            box-sizing: border-box;
        `

        // Receipt content
        const recipientEmail = localStorage.getItem('userEmail') || 'user@email.com'
        const receiptHTML = `
            <div style="text-align: center; margin-bottom: 30px;">
                <h1 style="margin: 0 0 10px 0; color: #2d5016; font-size: 28px;">TRAILQUEST</h1>
                <p style="margin: 0; color: #666; font-size: 12px;">Mountain Adventure Booking Confirmation</p>
            </div>
            
            <div style="border-top: 2px solid #2d5016; border-bottom: 2px solid #2d5016; padding: 20px 0; margin-bottom: 20px;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 12px;">
                    <span style="font-weight: bold; color: #2d5016;">BOOKING REFERENCE:</span>
                    <span style="font-family: monospace; font-weight: bold;">${currentBookingRef.value || 'N/A'}</span>
                </div>
                <div style="display: flex; justify-content: space-between; margin-bottom: 12px;">
                    <span style="font-weight: bold; color: #2d5016;">EMAIL:</span>
                    <span>${recipientEmail}</span>
                </div>
                <div style="display: flex; justify-content: space-between;">
                    <span style="font-weight: bold; color: #2d5016;">DATE ISSUED:</span>
                    <span>${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                </div>
            </div>
            
            <div style="margin-bottom: 20px;">
                <h3 style="margin: 0 0 15px 0; color: #2d5016; font-size: 14px; text-transform: uppercase;">Booking Details</h3>
                
                <div style="display: flex; justify-content: space-between; margin-bottom: 10px; font-size: 14px;">
                    <span style="color: #666;">Mountain & Trail:</span>
                    <span style="font-weight: 500;">${selectedMountainName.value} - ${selectedTrailName.value}</span>
                </div>
                
                <div style="display: flex; justify-content: space-between; margin-bottom: 10px; font-size: 14px;">
                    <span style="color: #666;">Booking Date:</span>
                    <span style="font-weight: 500;">${new Date(bookingDate.value).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                </div>
                
                <div style="display: flex; justify-content: space-between; margin-bottom: 15px; font-size: 14px;">
                    <span style="color: #666;">Number of Hikers:</span>
                    <span style="font-weight: 500;">${hikers.value.length}</span>
                </div>
                
                <div style="background: #f9f9f9; padding: 12px; border-radius: 4px; margin-bottom: 15px; font-size: 13px;">
                    <p style="margin: 0 0 8px 0; font-weight: bold; color: #2d5016;">Hikers:</p>
                    ${hikers.value.map(h => `<div style="margin-bottom: 4px;">• ${h.name} (${h.age} years old)</div>`).join('')}
                </div>
                
                ${selectedAddonsList.value.length > 0 ? `
                <div style="background: #f9f9f9; padding: 12px; border-radius: 4px; margin-bottom: 15px; font-size: 13px;">
                    <p style="margin: 0 0 8px 0; font-weight: bold; color: #2d5016;">Add-ons:</p>
                    ${selectedAddonsList.value.map(addon => `<div style="margin-bottom: 4px;">• ${addon}</div>`).join('')}
                </div>
                ` : ''}
            </div>
            
            <div style="border-top: 2px solid #e0e0e0; padding-top: 20px; margin-top: 20px;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 12px; font-size: 16px;">
                    <span style="color: #666;">Base Price (${hikers.value.length} hiker${hikers.value.length !== 1 ? 's' : ''}):</span>
                    <span>₱${(hikers.value.length * trailPrice.value).toLocaleString()}</span>
                </div>
                
                ${addonsPriceTotal.value > 0 ? `
                <div style="display: flex; justify-content: space-between; margin-bottom: 12px; font-size: 16px;">
                    <span style="color: #666;">Add-ons Total:</span>
                    <span>₱${addonsPriceTotal.value.toLocaleString()}</span>
                </div>
                ` : ''}
                
                <div style="display: flex; justify-content: space-between; margin-bottom: 15px; padding-bottom: 15px; border-bottom: 2px solid #2d5016; font-size: 18px; font-weight: bold;">
                    <span style="color: #2d5016;">TOTAL AMOUNT:</span>
                    <span style="color: #2d5016;">₱${totalPrice.value.toLocaleString()}</span>
                </div>
                
                <div style="display: flex; justify-content: space-between; font-size: 16px; background: #e8f5e9; padding: 12px; border-radius: 4px;">
                    <span style="color: #2d5016; font-weight: bold;">DOWNPAYMENT REQUIRED (30%):</span>
                    <span style="color: #2d5016; font-weight: bold; font-size: 20px;">₱${downpayment.value.toLocaleString()}</span>
                </div>
            </div>
            
            <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #e0e0e0; font-size: 12px; color: #999;">
                <p style="margin: 0 0 8px 0;">Thank you for booking with TrailQuest!</p>
                <p style="margin: 0;">For support, contact us at support@trailquest.com</p>
            </div>
        `

        receiptContainer.innerHTML = receiptHTML
        document.body.appendChild(receiptContainer)

        // Convert HTML to canvas and then to PNG
        const canvas = await html2canvas(receiptContainer, {
            backgroundColor: '#ffffff',
            scale: 2,
            logging: false,
            useCORS: true,
            allowTaint: true
        })

        // Remove the temporary container
        document.body.removeChild(receiptContainer)

        // Convert canvas to blob and download
        canvas.toBlob((blob) => {
            const url = URL.createObjectURL(blob)
            const a = document.createElement('a')
            a.href = url
            a.download = `receipt-${currentBookingRef.value || new Date().getTime()}.png`
            document.body.appendChild(a)
            a.click()
            document.body.removeChild(a)
            URL.revokeObjectURL(url)
        }, 'image/png')
    } catch (error) {
        console.error('Error generating receipt:', error)
        alert('Error generating receipt. Please try again.')
    }
}

function close() {
    stopVideoMusic()
    router.replace({ name: 'map' })
}

function onVideoPlay() {
    // Initialize and play video background music when video starts playing
    if (!videoAudio.value) {
        videoAudio.value = new Audio('/music/musicforvideo.mp3')
        videoAudio.value.loop = true
        videoAudio.value.volume = 0.5 // Set volume to 50%
    }

    // Play the audio
    videoAudio.value.play().catch(err => {
        console.warn('Could not autoplay video background music:', err)
    })

    console.log('Video background music playing')
}

function stopVideoMusic() {
    // Stop video background music
    if (videoAudio.value) {
        videoAudio.value.pause()
        videoAudio.value.currentTime = 0
    }
}

onMounted(async () => {
    try {
        // Load available add-ons
        const addons = await fetchAddonList()
        availableAddons.value = addons

        // Initialize selected addons object
        addons.forEach(addon => {
            selectedAddons.value[addon.id] = 0
        })

        // If mountain was passed, parse its trails
        if (selectedMountain) {
            console.log('🏔️ Selected Mountain:', selectedMountain)
            selectedMountainName.value = selectedMountain.name
            trailPrice.value = selectedMountain.price

            // Parse comma-separated trails from the mountain data
            if (selectedMountain.trails) {
                console.log('📍 Trails String:', selectedMountain.trails)
                const trails = selectedMountain.trails
                    .split(',')
                    .map(t => t.trim())
                    .filter(t => t.length > 0)
                console.log('✅ Parsed Trails:', trails)
                selectedMountainTrails.value = trails

                // Auto-select first trail if available
                if (trails.length > 0) {
                    selectedTrailName.value = trails[0]
                    console.log('🎯 Auto-selected trail:', trails[0])
                }
            } else {
                console.warn('⚠️ Mountain has no trails field')
            }
        } else {
            console.warn('⚠️ No mountain data passed to BookingOverlay')
        }
    } catch (error) {
        console.error('Error loading booking data:', error)
    }
})

onUnmounted(() => {
    // Clean up video music when component is unmounted
    stopVideoMusic()
})
</script>

<style scoped>
@import url('https://unpkg.com/@phosphor-icons/web@2.0.3/src/regular/style.css');
@import url('https://unpkg.com/@phosphor-icons/web@2.0.3/src/fill/style.css');

* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

.booking-overlay {
    position: fixed;
    inset: 0;
    background: rgba(2, 6, 23, 0.8);
    z-index: 2500;
    display: flex;
    align-items: center;
    justify-content: center;
}

.booking-inner {
    width: 100%;
    height: 100%;
    position: relative;
    display: block;
}

.booking-back {
    position: absolute;
    left: 18px;
    top: 12px;
    z-index: 2600;
    background: rgba(15, 23, 42, 0.95);
    backdrop-filter: blur(16px);
    border: 1px solid rgba(16, 185, 129, 0.3);
    color: white;
    padding: 0.5rem 0.9rem;
    border-radius: 9999px;
    font-weight: 600;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    transition: all 0.2s;
}

.booking-back:hover {
    transform: translateX(-3px);
}

.sidebar-toggle {
    position: fixed;
    right: 0;
    top: 50%;
    transform: translateY(-50%);
    background: rgba(16, 185, 129, 0.2);
    border: 1px solid rgba(16, 185, 129, 0.3);
    color: #10b981;
    width: 40px;
    height: 80px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    z-index: 2551;
    border-radius: 8px 0 0 8px;
    transition: all 0.3s ease;
    margin-right: 0;
}

.sidebar-toggle.open {
    margin-right: 380px;
}

.sidebar-toggle:hover {
    background: rgba(16, 185, 129, 0.3);
    border-color: #10b981;
}

.sidebar-toggle i {
    font-size: 1.5rem;
    transition: transform 0.3s ease;
}

.booking-video-bg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    filter: brightness(1);
    transition: filter 0.4s ease;
}

.booking-video-bg.video-dimmed {
    filter: brightness(0.4);
}

.video-fallback {
    position: absolute;
    inset: 0;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
}

.booking-sidebar {
    position: absolute;
    right: 0;
    top: 0;
    width: 380px;
    height: 100%;
    background: rgba(15, 23, 42, 0.95);
    backdrop-filter: blur(12px);
    border-left: 1px solid rgba(16, 185, 129, 0.2);
    overflow-y: auto;
    padding: 2rem 1.5rem;
    z-index: 2550;
    transform: translateX(0);
    transition: transform 0.3s ease;
}

.booking-sidebar.closed {
    transform: translateX(100%);
}

.booking-sidebar h4 {
    font-size: 1.5rem;
    margin-bottom: 1.5rem;
    color: white;
    background: linear-gradient(135deg, #10b981, #3b82f6);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
}

.section-label {
    display: block;
    font-weight: 600;
    color: #10b981;
    margin-top: 1.5rem;
    margin-bottom: 0.5rem;
    font-size: 0.875rem;
    text-transform: uppercase;
    letter-spacing: 0.05em;
}

input,
select {
    width: 100%;
    padding: 0.75rem;
    padding-right: 2.5rem;
    background-color: #1e293b;
    color: #e2e8f0;
    border: 1px solid #334155;
    border-radius: 0.5rem;
    margin-bottom: 0.75rem;
    font-size: 0.875rem;
    transition: all 0.3s;
}

select {
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%23e2e8f0' d='M6 9L1 4h10z'/%3E%3C/svg%3E");
    background-repeat: no-repeat;
    background-position: right 0.75rem center;
    appearance: none;
    -webkit-appearance: none;
    -moz-appearance: none;
}

select option {
    color: #e2e8f0;
    background-color: #1e293b;
}

select option:checked {
    background: linear-gradient(#10b981, #10b981);
    background-color: #10b981 !important;
    color: white;
}

input:focus,
select:focus {
    border-color: #10b981;
    outline: none;
    box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.1);
}

.participant-input {
    display: grid;
    grid-template-columns: 1fr 0.7fr 0.8fr;
    gap: 0.5rem;
    margin-bottom: 0.75rem;
}

.participant-input input {
    margin-bottom: 0;
}

.participant-input button {
    padding: 0.75rem;
    background: linear-gradient(135deg, #10b981, #3b82f6);
    color: white;
    border: none;
    border-radius: 0.5rem;
    cursor: pointer;
    font-weight: 500;
    transition: all 0.3s;
}

.participant-input button:hover {
    transform: translateY(-2px);
    box-shadow: 0 5px 15px rgba(16, 185, 129, 0.3);
}

.muted {
    color: #94a3b8;
    font-size: 0.75rem;
    display: block;
    margin-bottom: 1rem;
}

.participant-list {
    list-style: none;
    margin-bottom: 1rem;
}

.participant-list li {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0.75rem;
    background: #1e293b;
    border: 1px solid #334155;
    border-radius: 0.5rem;
    margin-bottom: 0.5rem;
}

.hiker-info {
    flex: 1;
}

.hiker-name {
    color: white;
    font-weight: 500;
    margin-bottom: 0.25rem;
}

.hiker-age {
    color: #94a3b8;
    font-size: 0.75rem;
}

.participant-list button {
    padding: 0.375rem 0.75rem;
    background: #ef4444;
    color: white;
    border: none;
    border-radius: 0.375rem;
    cursor: pointer;
    font-size: 0.75rem;
    transition: all 0.3s;
}

.participant-list button:hover {
    background: #dc2626;
}

.addons-container {
    background: #1e293b;
    border: 1px solid #334155;
    border-radius: 0.5rem;
    padding: 1rem;
    margin-bottom: 1rem;
}

.addon-item {
    display: grid;
    grid-template-columns: 1fr 80px;
    align-items: center;
    gap: 1rem;
    margin-bottom: 0.75rem;
}

.addon-item:last-child {
    margin-bottom: 0;
}

.addon-info {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex: 1;
}

.addon-name {
    color: white;
    font-weight: 500;
    font-size: 0.875rem;
}

.addon-price {
    color: #10b981;
    font-weight: 600;
    font-size: 0.875rem;
}

.addon-item input {
    margin-bottom: 0;
    padding: 0.5rem;
    text-align: center;
}

.no-addons {
    color: #94a3b8;
    text-align: center;
    padding: 1rem;
    font-size: 0.875rem;
}

.terms-container {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    margin: 1.5rem 0;
    padding: 1rem;
    background: rgba(16, 185, 129, 0.1);
    border-radius: 0.5rem;
}

.terms-container label {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    cursor: pointer;
    margin: 0;
}

.terms-container input[type="checkbox"] {
    width: auto;
    margin: 0;
    cursor: pointer;
}

.terms-container span {
    color: white;
    font-size: 0.875rem;
}

.price-summary {
    background: #1e293b;
    border: 1px solid #334155;
    border-radius: 0.5rem;
    padding: 1rem;
    margin: 1.5rem 0;
}

.price-row {
    display: flex;
    justify-content: space-between;
    color: #cbd5e1;
    margin-bottom: 0.75rem;
    font-size: 0.875rem;
}

.price-row span:last-child {
    color: white;
    font-weight: 600;
}

.price-row.total {
    border-top: 1px solid #334155;
    padding-top: 0.75rem;
    color: white;
    font-weight: bold;
    font-size: 1rem;
    margin-bottom: 0.5rem;
}

.price-row.total span:last-child {
    color: #10b981;
    font-size: 1.25rem;
}

.price-row.downpayment {
    color: #fbbf24;
}

.submit-btn {
    width: 100%;
    padding: 1rem;
    background: linear-gradient(135deg, #10b981 0%, #3b82f6 100%);
    color: white;
    border: none;
    border-radius: 0.5rem;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.3s;
    margin-top: 1rem;
}

.submit-btn:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 10px 25px rgba(16, 185, 129, 0.3);
}

.submit-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
}

/* Review Modal */
.review-modal {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.7);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 3000;
}

.review-card {
    background: rgba(15, 23, 42, 0.95);
    backdrop-filter: blur(12px);
    border: 1px solid rgba(16, 185, 129, 0.2);
    border-radius: 1rem;
    max-width: 500px;
    width: 90%;
    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
    animation: slideUp 0.3s ease-out;
}

.review-header {
    background: linear-gradient(135deg, #10b981, #3b82f6);
    padding: 2rem;
    text-align: center;
    border-radius: 1rem 1rem 0 0;
}

.check {
    font-size: 3rem;
    margin-bottom: 1rem;
}

.review-header h2 {
    color: white;
    margin-bottom: 0.5rem;
}

.review-header .sub {
    color: rgba(255, 255, 255, 0.9);
    font-size: 0.875rem;
}

.review-body {
    padding: 2rem;
    color: #cbd5e1;
}

.review-item {
    display: flex;
    justify-content: space-between;
    margin-bottom: 1rem;
    padding-bottom: 1rem;
    border-bottom: 1px solid #334155;
}

.review-item:last-of-type {
    border-bottom: none;
}

.review-item .label {
    color: #94a3b8;
    font-weight: 500;
}

.review-item .value {
    color: white;
    font-weight: 600;
}

.review-item .value.total {
    color: #10b981;
    font-size: 1.25rem;
}

.review-footer {
    display: flex;
    gap: 1rem;
    padding: 1.5rem 2rem;
    border-top: 1px solid #334155;
}

.review-footer button {
    flex: 1;
    padding: 0.75rem;
    border: none;
    border-radius: 0.5rem;
    cursor: pointer;
    font-weight: 600;
    transition: all 0.3s;
}

.review-footer .ok {
    background: linear-gradient(135deg, #10b981, #3b82f6);
    color: white;
}

.review-footer .ok:hover {
    transform: translateY(-2px);
    box-shadow: 0 5px 15px rgba(16, 185, 129, 0.3);
}

.review-footer .download {
    background: transparent;
    color: #10b981;
    border: 1px solid #10b981;
}

.review-footer .download:hover {
    background: rgba(16, 185, 129, 0.1);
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

.fade-enter-active,
.fade-leave-active {
    transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
    opacity: 0;
}

/* Scrollbar styling */
.booking-sidebar::-webkit-scrollbar {
    width: 6px;
}

.booking-sidebar::-webkit-scrollbar-track {
    background: rgba(0, 0, 0, 0.2);
}

.booking-sidebar::-webkit-scrollbar-thumb {
    background: #10b981;
    border-radius: 3px;
}

.booking-sidebar::-webkit-scrollbar-thumb:hover {
    background: #059669;
}

/* Responsive */
@media (max-width: 768px) {
    .booking-sidebar {
        width: 100%;
        max-width: 100%;
    }

    .participant-input {
        grid-template-columns: 1fr;
    }
}
</style>
