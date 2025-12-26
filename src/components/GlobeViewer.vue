<template>
    <div class="app">
        <!-- Navigation -->
        <nav :class="['nav', { 'nav-scrolled': scrollY > 50 }]">
            <div class="container">
                <div class="nav-content">
                    <div class="logo">
                        <i class="ph-fill ph-mountains"></i>
                        <span class="logo-text">SUMMIT<span class="logo-highlight">PH</span></span>
                    </div>

                    <div class="nav-links">
                        <button class="btn btn-primary" @click="handleBookNow">Book Now</button>
                        <!-- User Avatar Section with Dropdown -->
                        <div v-if="userEmail" class="user-menu">
                            <button class="user-avatar-btn" @click="toggleUserMenu">
                                <div class="user-avatar">
                                    <i class="ph ph-user"></i>
                                </div>
                                <span class="user-name">{{ userEmail.split('@')[0] }}</span>
                                <i :class="userMenuOpen ? 'ph ph-caret-up' : 'ph ph-caret-down'"></i>
                            </button>
                            <!-- Dropdown Menu -->
                            <transition name="fade">
                                <div v-if="userMenuOpen" class="user-dropdown">
                                    <a href="#" @click.prevent="goConnects" class="dropdown-item">
                                        <i class="ph ph-chats-circle"></i>
                                        My Connects
                                    </a>
                                    <a href="#" @click.prevent="goDashboard" class="dropdown-item">
                                        <i class="ph ph-layout"></i>
                                        Dashboard
                                    </a>
                                    <div class="dropdown-divider"></div>
                                    <a href="#" @click.prevent="handleLogout" class="dropdown-item danger">
                                        <i class="ph ph-sign-out"></i>
                                        Logout
                                    </a>
                                </div>
                            </transition>
                        </div>
                    </div>

                    <button class="menu-toggle" @click="isMenuOpen = !isMenuOpen">
                        <i :class="isMenuOpen ? 'ph ph-x' : 'ph ph-list'"></i>
                    </button>
                </div>

                <div v-if="isMenuOpen" class="mobile-menu">
                    <button class="btn btn-primary btn-full" @click="handleBookNow">Book Now</button>
                    <!-- Mobile User Section -->
                    <div v-if="userEmail" class="mobile-user-section">
                        <button class="user-avatar-btn" @click="toggleUserMenu">
                            <div class="user-avatar">
                                <i class="ph ph-user"></i>
                            </div>
                            <span>{{ userEmail.split('@')[0] }}</span>
                        </button>
                        <div v-if="userMenuOpen" class="user-dropdown-mobile">
                            <a href="#" @click.prevent="viewProfile" class="dropdown-item">
                                <i class="ph ph-user"></i>
                                My Profile
                            </a>
                            <a href="#" @click.prevent="goDashboard" class="dropdown-item">
                                <i class="ph ph-layout"></i>
                                Dashboard
                            </a>
                            <div class="dropdown-divider"></div>
                            <a href="#" @click.prevent="handleLogout" class="dropdown-item danger">
                                <i class="ph ph-sign-out"></i>
                                Logout
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </nav>

        <!-- Hero Section -->
        <section class="hero">
            <div class="hero-overlay"></div>
            <div class="hero-bg" :style="{ transform: `translateY(${scrollY * 0.5}px)` }"></div>

            <div class="hero-content">
                <div class="badge">
                    <span class="pulse-dot">
                        <span class="pulse-ring"></span>
                        <span class="pulse-core"></span>
                    </span>
                    <span class="badge-text">Now Accepting Bookings</span>
                </div>

                <h1 class="hero-title">
                    Explore the<br />
                    <span class="gradient-text">Philippine Mountains</span>
                </h1>

                <p class="hero-subtitle">
                    Book guided hiking adventures to the Philippines' most breathtaking peaks.
                    Professional guides, safety equipment, and unforgettable experiences.
                </p>

                <div class="hero-buttons">
                    <button @click="scrollToTrails" class="btn btn-gradient">
                        Featured Trails
                        <i class="ph ph-caret-right"></i>
                    </button>
                    <button class="btn btn-glass" @click="openMap">
                        <i class="ph ph-compass"></i>
                        View Map
                    </button>
                </div>

                <div class="stats">
                    <div class="stat-item">
                        <div class="stat-value">1,200+</div>
                        <div class="stat-label">Happy Hikers</div>
                    </div>
                    <div class="stat-item stat-border">
                        <div class="stat-value">15+</div>
                        <div class="stat-label">Trail Destinations</div>
                    </div>
                    <div class="stat-item">
                        <div class="stat-value">4.9★</div>
                        <div class="stat-label">Average Rating</div>
                    </div>
                </div>
            </div>

            <div class="scroll-indicator">
                <div class="scroll-mouse">
                    <div class="scroll-wheel"></div>
                </div>
            </div>
        </section>

        <!-- Features -->
        <section class="features">
            <div class="container">
                <div class="features-grid">
                    <div v-for="(feature, idx) in features" :key="idx" class="feature-card">
                        <i :class="feature.icon" class="feature-icon"></i>
                        <h3 class="feature-title">{{ feature.title }}</h3>
                        <p class="feature-description">{{ feature.description }}</p>
                    </div>
                </div>
            </div>
        </section>

        <!-- Trails Section -->
        <section id="trails" class="trails">
            <div class="container">
                <div class="section-header">
                    <h2 class="section-title">
                        Featured <span class="highlight">Trails</span>
                    </h2>
                    <p class="section-subtitle">Choose your next adventure from our curated selection</p>
                </div>

                <div class="trails-grid">
                    <div v-for="trail in trails" :key="trail.id" class="trail-card">
                        <div class="trail-image">
                            <img :src="getMountainImageUrl(trail.image)" :alt="trail.name" />
                            <div class="trail-difficulty">{{ trail.difficulty }}</div>
                            <div class="trail-gradient"></div>
                        </div>

                        <div class="trail-content">
                            <div class="trail-header">
                                <div>
                                    <h3 class="trail-name">{{ trail.name }}</h3>
                                    <p class="trail-location">
                                        <i class="ph ph-map-pin"></i>
                                        {{ trail.location }}
                                    </p>
                                </div>
                                <div class="trail-rating">
                                    <div class="rating-stars">
                                        <i class="ph-fill ph-star"></i>
                                        <span>{{ trail.rating }}</span>
                                    </div>
                                    <p class="rating-count">{{ trail.reviews }} reviews</p>
                                </div>
                            </div>

                            <p class="trail-description">{{ trail.description }}</p>

                            <div class="trail-meta">
                                <div class="meta-item">
                                    <i class="ph ph-clock"></i>
                                    <span>{{ trail.duration }}</span>
                                </div>
                                <div class="meta-item">
                                    <i class="ph ph-mountains"></i>
                                    <span>{{ trail.elevation }}</span>
                                </div>
                            </div>

                            <div class="trail-highlights">
                                <span v-for="(highlight, idx) in trail.highlights.slice(0, 2)" :key="idx"
                                    class="highlight-tag">
                                    {{ highlight }}
                                </span>
                            </div>

                            <div class="trail-footer">
                                <div>
                                    <p class="price-label">Starting at</p>
                                    <p class="price-value">₱{{ trail.price }}</p>
                                </div>
                                <button @click="handleTrailBooking(trail)" class="btn btn-book">
                                    Book Now
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        <!-- CTA Section -->
        <section class="cta">
            <div class="cta-bg"></div>
            <div class="cta-content">
                <h2 class="cta-title">Ready for Your Next Adventure?</h2>
                <p class="cta-text">
                    Join thousands of hikers who've experienced the beauty of Philippine mountains
                </p>
                <button @click="handleStartBooking" class="btn btn-white btn-heartbeat">
                    Start Booking
                    <i class="ph ph-caret-right"></i>
                </button>
            </div>
        </section>

        <!-- Footer -->
        <footer class="footer">
            <div class="container">
                <div class="footer-grid">
                    <div class="footer-brand">
                        <div class="footer-logo">
                            <i class="ph-fill ph-mountains"></i>
                            <span>SUMMITPH</span>
                        </div>
                        <p class="footer-tagline">Your trusted partner for Philippine mountain adventures.</p>
                    </div>

                    <div class="footer-column">
                        <h4 class="footer-heading">Quick Links</h4>
                        <div class="footer-links">
                            <a href="#">Browse Trails</a>
                            <a href="#">About Us</a>
                            <a href="#">Safety Guidelines</a>
                        </div>
                    </div>

                    <div class="footer-column">
                        <h4 class="footer-heading">Support</h4>
                        <div class="footer-links">
                            <a href="#">FAQs</a>
                            <a href="#">Contact</a>
                            <a href="#">Terms & Conditions</a>
                        </div>
                    </div>

                    <div class="footer-column">
                        <h4 class="footer-heading">Contact</h4>
                        <div class="footer-contact">
                            <p>info@summitph.com</p>
                            <p>+63 912 345 6789</p>
                            <p>Manila, Philippines</p>
                        </div>
                    </div>
                </div>

                <div class="footer-bottom">
                    <p>&copy; 2024 SummitPH. All rights reserved. Climb responsibly, leave no trace.</p>
                </div>
            </div>
        </footer>

        <!-- Booking Modal -->
        <transition name="fade">
            <div v-if="selectedTrail" class="modal-overlay" @click.self="selectedTrail = null">
                <div class="modal">
                    <div class="modal-header">
                        <div>
                            <h3 class="modal-title">Book Your Adventure</h3>
                            <p class="modal-subtitle">
                                {{ selectedTrail.name }}, {{ selectedTrail.location }}
                            </p>
                        </div>
                        <button @click="selectedTrail = null" class="modal-close">
                            <i class="ph ph-x"></i>
                        </button>
                    </div>

                    <div class="modal-content">
                        <div class="price-box">
                            <div class="price-info">
                                <div>
                                    <p class="price-box-label">Total Price</p>
                                    <p class="price-box-value">
                                        ₱{{ selectedTrail.price * formData.participants }}
                                    </p>
                                    <p class="price-box-detail">
                                        ₱{{ selectedTrail.price }} × {{ formData.participants }} participant(s)
                                    </p>
                                </div>
                                <div class="duration-info">
                                    <p class="duration-label">Duration</p>
                                    <p class="duration-value">{{ selectedTrail.duration }}</p>
                                </div>
                            </div>
                        </div>

                        <div class="form-group">
                            <label class="form-label">
                                <i class="ph ph-calendar"></i>
                                Hiking Date
                            </label>
                            <input type="date" :min="new Date().toISOString().split('T')[0]" v-model="formData.date"
                                class="form-input" />
                        </div>

                        <div class="form-group">
                            <label class="form-label">
                                <i class="ph ph-users"></i>
                                Number of Participants
                            </label>
                            <input type="number" min="1" max="10" v-model.number="formData.participants"
                                class="form-input" />
                        </div>

                        <div class="form-group">
                            <label class="form-label">Full Name</label>
                            <input type="text" v-model="formData.name" class="form-input"
                                placeholder="Juan Dela Cruz" />
                        </div>

                        <div class="form-group">
                            <label class="form-label">Email</label>
                            <input type="email" v-model="formData.email" class="form-input"
                                placeholder="juan@example.com" />
                        </div>

                        <div class="form-group">
                            <label class="form-label">Phone Number</label>
                            <input type="tel" v-model="formData.phone" class="form-input"
                                placeholder="+63 912 345 6789" />
                        </div>

                        <button @click="handleBooking" class="btn btn-submit">
                            Confirm Booking
                        </button>

                        <p class="modal-disclaimer">
                            By booking, you agree to our terms and conditions. Cancellation policy applies.
                        </p>
                    </div>
                </div>
            </div>
        </transition>

        <!-- Signup Modal -->
        <transition name="fade">
            <div v-if="showSignup" class="signup-overlay" @click="closeSignup">
                <div class="signup-modal" @click.stop>
                    <button class="signup-close" @click="closeSignup">
                        <i class="ph ph-x"></i>
                    </button>
                    <SignupForm @signup-success="handleSignupSuccess" @close="closeSignup" />
                </div>
            </div>
        </transition>
    </div>
</template>

<script>
import { fetchMountains, getMountainImageUrl } from '../lib/supabase'
import { useAuthStore } from '../stores/auth'
import SignupForm from './signupform.vue'

export default {
    name: 'SummitPH',
    components: { SignupForm },
    data() {
        return {
            isMenuOpen: false,
            userMenuOpen: false,
            selectedTrail: null,
            showSignup: false,
            scrollY: 0,
            userEmail: null,
            formData: {
                date: '',
                participants: 1,
                name: '',
                email: '',
                phone: ''
            },
            features: [
                {
                    icon: 'ph-fill ph-shield',
                    title: 'Safety First',
                    description: 'Professional guides and safety equipment included'
                },
                {
                    icon: 'ph-fill ph-medal',
                    title: 'Certified Guides',
                    description: 'Experienced mountaineers with local expertise'
                },
                {
                    icon: 'ph-fill ph-heart',
                    title: 'Eco-Friendly',
                    description: 'Leave no trace principles and environmental care'
                }
            ],
            trails: [
                {
                    id: 1,
                    name: "Mt. Apo",
                    location: "Davao",
                    difficulty: "Difficult",
                    duration: "3-4 days",
                    elevation: "2,954m",
                    price: 4200,
                    rating: 4.8,
                    reviews: 256,
                    image: "https://media.istockphoto.com/id/1303588645/photo/mount-apo-landscape.jpg?s=612x612&w=0&k=20&c=8W1tACVbVn7QSNmWq3oHI-jVsYxd9zTelruL_ntmtMA=",
                    description: "Conquer the highest mountain in the Philippines. A challenging trek through diverse landscapes, from lush forests to volcanic terrain.",
                    highlights: ["Sulfur vents", "Mossy forest", "Eagle habitat"]
                },
                {
                    id: 2,
                    name: "Mt. Dulang-Dulang",
                    location: "Bukidnon",
                    difficulty: "Hard",
                    duration: "2-3 days",
                    elevation: "2,941m",
                    price: 3500,
                    rating: 4.9,
                    reviews: 528,
                    image: "https://i0.wp.com/transitpinas.com/wp-content/uploads/2019/10/LRM_EXPORT_94455256286626_20190919_010528380_resize_14.jpg?resize=800%2C445&ssl=1",
                    description: "A sacred and challenging mountain known for its mystical mossy forests and breathtaking summit views.",
                    highlights: ["Mossy forest", "Sea of clouds", "Panoramic summit"]
                },
                {
                    id: 3,
                    name: "Mt. Pulag",
                    location: "Benguet",
                    difficulty: "Moderate",
                    duration: "2-3 days",
                    elevation: "2,922m",
                    price: 3500,
                    rating: 4.9,
                    reviews: 328,
                    image: "https://upload.wikimedia.org/wikipedia/commons/e/e2/Panoramic_Shot_of_Mt._Pulag_Summit_and_Grassland.jpg",
                    description: "Experience the sea of clouds at the Philippines' third-highest peak. Famous for its grassland summit and diverse flora and fauna.",
                    highlights: ["Sea of clouds", "Dwarf bamboo", "Sunrise views"]
                },


                {
                    id: 4,
                    name: "Mt. Kitanglad",
                    location: "Bukidnon",
                    difficulty: "Moderate",
                    duration: "2 days",
                    elevation: "2,899m",
                    price: 3200,
                    rating: 4.8,
                    reviews: 389,
                    image: "https://lh3.googleusercontent.com/ci/AL18g_SEJqmmbYhQLcW47fDdAPUIqFq5LXECegLSxZwYjte52icXc-JDGM6oAzwsQbBIFppvWzATgA=s1200",
                    description: "A prominent peak in the Kitanglad Range known for its cool climate, mossy forests, and scenic summit. Ideal for nature lovers.",
                    highlights: ["Mossy trails", "Wildlife sightings", "Wide summit views"]
                },
                {
                    id: 5,
                    name: "Mt. Tabayoc",
                    location: "Benguet",
                    difficulty: "Moderate-Hard",
                    duration: "1-2 days",
                    elevation: "2,842m",
                    price: 2500,
                    rating: 4.8,
                    reviews: 267,
                    image: "https://cdn.mountains.com.ph/photos/6756c18f-9465-4280-9f09-658d4a3eda99/179cb27afe0708f324bde13be4227c36.jpg",
                    description: "A mossy-forest mountain with a famous ‘monkey trail’ leading through dense jungle to a forested summit.",
                    highlights: ["Mossy forest", "Forest canopy trail", "Views of Cordillera mountains"]
                },
                {
                    id: 6,
                    name: "Mt. Kalatungan",
                    location: "Bukidnon",
                    difficulty: "Hard",
                    duration: "2-3 days",
                    elevation: "2,860m",
                    price: 3500,
                    rating: 4.8,
                    reviews: 301,
                    image: "https://tagabukidblogs.wordpress.com/wp-content/uploads/2020/03/79345086_762938044220505_2531626145724497920_o.jpg",
                    description: "One of the highest peaks in the Philippines, featuring dense forests, steep trails, and rewarding summit views.",
                    highlights: ["Steep forest trail", "Sea of clouds", "High-altitude wilderness"]
                },
                {
                    id: 7,
                    name: "Mt. Piapayungan",
                    location: "Lanao del Sur",
                    difficulty: "Hard",
                    duration: "3 days",
                    elevation: "2,817m",
                    price: 4000,
                    rating: 4.7,
                    reviews: 142,
                    image: "https://butigbeyondbeauty.com/wp-content/uploads/2025/01/15-1-1024x726.png",
                    description: "An active stratovolcano in Mindanao, featuring rugged terrain, dense forests, and remote trails — ideal for experienced climbers seeking adventure.",
                    highlights: ["Volcanic landscape", "Remote wilderness", "Dense forest trail"]
                },
                {
                    id: 8,
                    name: "Mt. Ragang",
                    location: "Lanao del Sur",
                    difficulty: "Hard",
                    duration: "3 days",
                    elevation: "2,815m",
                    price: 4000,
                    rating: 4.7,
                    reviews: 198,
                    image: "https://travelphilippines.fun/wp-content/uploads/2023/08/Mount-Ragang5.jpg",
                    description: "Also known as Mount Piapayungan, this active stratovolcano offers remote, rugged trails and untouched forests for experienced trekkers.",
                    highlights: ["Remote wilderness", "Volcanic landscape", "Dense forest trail"]
                },
                {
                    id: 9,
                    name: "Mt. Maagnaw",
                    location: "Bukidnon",
                    difficulty: "Hard",
                    duration: "2–3 days",
                    elevation: "2,742m",
                    price: 3200,
                    rating: 4.7,
                    reviews: 221,
                    image: "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEgBvpbOsgSynwwYyYqu5Iahv-PJf4gZMl9kVwjfvJ3Il13rDGg-eit8J1wtPtO7t8Fp2PCYGxo_95xq2jPAyC-7-PfAVLQH8mVVxc1Xhyphenhyphen4Q9q6Db-RrmV_OuffhRl2FLJXcK4kcgiGQKJ0/s1600/20170312_082446-01.jpeg    ",
                    description: "A sacred peak in the Kitanglad Range featuring steep ascents, mossy forests, and serene high-altitude campsites.",
                    highlights: ["Mossy forest", "Steep ridges", "Sacred mountain"]
                },
                {
                    id: 10,
                    name: "Mt. Timbak",
                    location: "Benguet",
                    difficulty: "Easy",
                    duration: "1 day",
                    elevation: "2,717m",
                    price: 1200,
                    rating: 4.6,
                    reviews: 341,
                    image: "https://gttp.images.tshiftcdn.com/271604/x/0/mt-timbak-in-benguet.jpg",
                    description: "One of Benguet’s highest peaks, offering a beginner-friendly hike with scenic views, cultural sites, and cool Cordillera air.",
                    highlights: ["Scenic sunrise", "Atok landscape", "Easy summit trail"]

                }
            ]
        }
    },
    watch: {
        userEmail(newVal) {
            console.log('User email changed:', newVal);
        }
    },
    beforeUnmount() {
        window.removeEventListener('scroll', this.handleScroll);
        document.removeEventListener('click', this.closeUserMenuOnClickOutside);
    },
    methods: {
        // Get mountain image URL (from bucket or external URL)
        getMountainImageUrl(filename) {
            return getMountainImageUrl(filename)
        },

        handleScroll() {
            this.scrollY = window.scrollY;
        },
        handleBookNow() {
            // Check if user is logged in - check localStorage directly
            const userEmail = localStorage.getItem('userEmail');
            if (!userEmail) {
                // Not logged in - show signup form
                this.showSignup = true;
                return;
            }
            // If logged in, navigate to map viewer
            this.$router.push({ name: 'map' });
        },
        openMap() {
            // Allow viewing map without login - login required only when booking
            this.$router.push({ name: 'map' });
        },
        closeSignup() {
            this.showSignup = false;
        },
        handleSignupSuccess() {
            // Update user email after successful signup
            const email = localStorage.getItem('userEmail');
            if (email) {
                this.userEmail = email;
                console.log('Signup success, user email updated:', email);
            }
            this.userMenuOpen = false;
        },
        toggleUserMenu() {
            this.userMenuOpen = !this.userMenuOpen;
        },
        viewProfile() {
            this.userMenuOpen = false;
            alert('Profile page coming soon!');
        },
        goConnects() {
            this.userMenuOpen = false;
            this.$router.push('/connects');
        },
        goDashboard() {
            this.userMenuOpen = false;
            this.$router.push('/dashboard');
        },
        handleLogout() {
            this.userMenuOpen = false;
            const authStore = useAuthStore();
            authStore.logout();
            this.userEmail = null;
            this.$router.push('/');
        },
        closeUserMenuOnClickOutside(event) {
            const userMenu = document.querySelector('.user-menu');
            if (userMenu && !userMenu.contains(event.target)) {
                this.userMenuOpen = false;
            }
        },
        scrollToTrails() {
            // Smooth scroll to the featured trails section
            const trailsSection = document.getElementById('trails');
            if (trailsSection) {
                trailsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        },
        handleStartBooking() {
            // Check if user is logged in
            const userEmail = localStorage.getItem('userEmail');
            if (!userEmail) {
                // Not logged in - show signup form
                this.showSignup = true;
                return;
            }
            // If logged in, navigate to dashboard
            this.$router.push({ name: 'dashboard' });
        },
        handleTrailBooking(trail) {
            // Check if user is logged in
            const userEmail = localStorage.getItem('userEmail');
            if (!userEmail) {
                // Not logged in - show signup form (no alert)
                this.showSignup = true;
                return;
            }
            // If logged in, navigate to map and zoom to the location
            // Store the selected mountain in sessionStorage for MapViewer to access
            sessionStorage.setItem('selectedMountain', JSON.stringify(trail));
            // Navigate to map with the trail ID
            this.$router.push({ name: 'map', params: { id: trail.id } });
        },
        async loadTrails() {
            try {
                const mountains = await fetchMountains()
                this.trails = mountains
            } catch (err) {
                console.error('Failed to load trails:', err)
            }
        },
        handleBooking() {
            if (!this.formData.date || !this.formData.name || !this.formData.email || !this.formData.phone) {
                alert('Please fill in all fields');
                return;
            }

            alert(`Booking confirmed for ${this.selectedTrail.name}!\n\nDate: ${this.formData.date}\nParticipants: ${this.formData.participants}\n\nWe'll send confirmation to ${this.formData.email}`);

            this.selectedTrail = null;
            this.formData = {
                date: '',
                participants: 1,
                name: '',
                email: '',
                phone: ''
            };
        }
    },
    mounted() {
        // Load user email from localStorage
        const email = localStorage.getItem('userEmail');
        if (email) {
            this.userEmail = email;
            console.log('User email loaded in GlobeViewer:', email);
        }
        window.addEventListener('scroll', this.handleScroll);
        document.addEventListener('click', this.closeUserMenuOnClickOutside);
        this.loadTrails();
    },
    beforeUnmount() {
        window.removeEventListener('scroll', this.handleScroll);
    }
}
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap');
@import url('https://unpkg.com/@phosphor-icons/web@2.0.3/src/regular/style.css');
@import url('https://unpkg.com/@phosphor-icons/web@2.0.3/src/bold/style.css');
@import url('https://unpkg.com/@phosphor-icons/web@2.0.3/src/fill/style.css');

* {
    font-family: 'Inter', sans-serif;
}

.app {
    background-color: #020617;
    color: white;
    min-height: 100vh;
}

/* Container */
.container {

    margin: 0 auto;
    padding: 0 3.5rem;
}

/* Navigation */
.nav {
    position: fixed;
    top: 0;
    width: 100%;
    z-index: 40;
    transition: all 0.3s;
    background-color: transparent;
}

.nav-scrolled {
    background-color: rgba(2, 6, 23, 0.95);
    backdrop-filter: blur(16px);
    box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
}

.nav-content {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1rem 0;
}

.logo {
    display: flex;
    align-items: center;
    gap: 0.5rem;
}

.logo i {
    color: #10b981;
    font-size: 2.25rem;
}

.logo-text {
    font-size: 1.5rem;
    font-weight: 700;
}

.logo-highlight {
    color: #10b981;
}

.nav-links {
    display: flex;
    align-items: center;
    gap: 2rem;
}

.nav-link {
    color: rgba(255, 255, 255, 0.7);
    text-decoration: none;
    transition: color 0.2s;
}

.nav-link:hover {
    color: white;
}

.user-section {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0.5rem 1rem;
    background: rgba(16, 185, 129, 0.1);
    border-radius: 2rem;
    border: 1px solid rgba(16, 185, 129, 0.3);
}

.user-avatar {
    width: 2rem;
    height: 2rem;
    background: linear-gradient(135deg, #10b981 0%, #3b82f6 100%);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
}

.user-avatar i {
    color: white;
    font-size: 1rem;
}

.user-name {
    color: #10b981;
    font-size: 0.875rem;
    max-width: 150px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.user-menu {
    position: relative;
    display: flex;
    align-items: center;
}

.user-avatar-btn {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    background: none;
    border: none;
    cursor: pointer;
    padding: 0.5rem 0.75rem;
    border-radius: 0.5rem;
    transition: all 0.3s;
    color: white;
    font-size: 0.875rem;
}

.user-avatar-btn:hover {
    background: rgba(16, 185, 129, 0.1);
}

.user-dropdown {
    position: absolute;
    top: 100%;
    right: 0;
    margin-top: 0.5rem;
    background: rgba(15, 23, 42, 0.95);
    border: 1px solid rgba(16, 185, 129, 0.3);
    border-radius: 0.75rem;
    min-width: 200px;
    box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.4);
    z-index: 1000;
    overflow: hidden;
}

.dropdown-item {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    width: 100%;
    padding: 0.75rem 1rem;
    background: none;
    border: none;
    color: #cbd5e1;
    text-decoration: none;
    cursor: pointer;
    transition: all 0.2s;
    font-size: 0.875rem;
    text-align: left;
}

.dropdown-item:hover {
    background: rgba(16, 185, 129, 0.1);
    color: #10b981;
}

.dropdown-item.danger {
    color: #ef4444;
}

.dropdown-item.danger:hover {
    background: rgba(239, 68, 68, 0.1);
    color: #fca5a5;
}

.dropdown-item i {
    font-size: 1.125rem;
    flex-shrink: 0;
}

.dropdown-divider {
    height: 1px;
    background: rgba(16, 185, 129, 0.2);
    margin: 0.5rem 0;
}

.user-dropdown-mobile {
    margin-top: 0.5rem;
    padding: 0.5rem;
    background: rgba(16, 185, 129, 0.1);
    border-radius: 0.5rem;
}

.mobile-user-section .dropdown-item {
    padding: 0.5rem 0.75rem;
    font-size: 0.8rem;
}

.menu-toggle {
    display: block;
    background: none;
    border: none;
    color: white;
    font-size: 1.5rem;
    cursor: pointer;
}

.mobile-menu {
    margin-top: 1rem;
    padding: 1rem 0;
    border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.mobile-link {
    display: block;
    color: rgba(255, 255, 255, 0.7);
    text-decoration: none;
    padding: 0.75rem 0;
    transition: color 0.2s;
}

.mobile-link:hover {
    color: white;
}

.mobile-user-section {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0.75rem 0;
    border-top: 1px solid rgba(16, 185, 129, 0.2);
    margin-top: 0.75rem;
}

.mobile-user-section span {
    color: #10b981;
    font-size: 0.875rem;
    max-width: 150px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

@media (min-width: 768px) {
    .nav-links {
        display: flex;
    }

    .menu-toggle {
        display: none;
    }

    .mobile-menu {
        display: none;
    }
}

/* Buttons */
.btn {
    padding: 0.5rem 1.5rem;
    border-radius: 9999px;
    font-weight: 600;
    transition: all 0.2s;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    text-decoration: none;
    border: none;
    font-size: 1rem;
}

.btn-primary {
    background-color: #10b981;
    color: white;
}

.btn-primary:hover {
    background-color: #059669;
    transform: scale(1.05);
}

.btn-full {
    width: 100%;
}

.btn-gradient {
    background: linear-gradient(to right, #10b981, #059669);
    color: white;
    padding: 1rem 2rem;
    font-size: 1.125rem;
    font-weight: 700;
    box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
}

.btn-gradient:hover {
    background: linear-gradient(to right, #059669, #047857);
    box-shadow: 0 10px 15px -3px rgba(16, 185, 129, 0.5);
    transform: scale(1.05);
}

.btn-glass {
    background-color: rgba(255, 255, 255, 0.1);
    backdrop-filter: blur(8px);
    border: 1px solid rgba(255, 255, 255, 0.2);
    color: white;
    padding: 1rem 2rem;
    font-size: 1.125rem;
    font-weight: 700;
}

.btn-glass:hover {
    background-color: rgba(255, 255, 255, 0.2);
}

.btn-book {
    background-color: #10b981;
    color: white;
    padding: 0.75rem 1.5rem;
    border-radius: 0.75rem;
}

.btn-book:hover {
    background-color: #059669;
    transform: scale(1.05);
}

.btn-book:active {
    transform: scale(0.95);
}

.btn-white {
    background-color: white;
    color: #064e3b;
    padding: 1rem 2rem;
    font-size: 1.125rem;
    font-weight: 700;
}

.btn-white:hover {
    background-color: rgba(255, 255, 255, 0.9);
    transform: scale(1.05);
}

.btn-heartbeat {
    animation: heartbeat 1.5s ease-in-out infinite;
}

@keyframes heartbeat {
    0% {
        transform: scale(1);
    }

    25% {
        transform: scale(1.1);
    }

    50% {
        transform: scale(1);
    }

    75% {
        transform: scale(1.1);
    }

    100% {
        transform: scale(1);
    }
}

.btn-submit {
    width: 100%;
    background: linear-gradient(to right, #10b981, #059669);
    color: white;
    font-weight: 700;
    padding: 1rem;
    border-radius: 0.75rem;
    box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
}

.btn-submit:hover {
    background: linear-gradient(to right, #059669, #047857);
    box-shadow: 0 10px 15px -3px rgba(16, 185, 129, 0.5);
    transform: scale(1.02);
}

.btn-submit:active {
    transform: scale(0.98);
}

/* Hero Section */
.hero {
    position: relative;
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
}

.hero-overlay {
    position: absolute;
    inset: 0;
    background: linear-gradient(to bottom, rgba(6, 78, 59, 0.5), rgba(2, 6, 23, 0.8), #020617);
    z-index: 10;
}

.hero-bg {
    position: absolute;
    inset: 0;
    background-image: url('https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1920&q=80');
    background-size: cover;
    background-position: center;
}

.hero-content {
    position: relative;
    z-index: 20;
    text-align: center;
    padding: 0 1.5rem;
    max-width: 80rem;
    margin: 0 auto;
}

.badge {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    background-color: rgba(16, 185, 129, 0.2);
    backdrop-filter: blur(8px);
    border: 1px solid rgba(16, 185, 129, 0.3);
    border-radius: 9999px;
    padding: 0.5rem 1rem;
    margin-bottom: 1.5rem;
}

.pulse-dot {
    position: relative;
    display: flex;
    height: 0.5rem;
    width: 0.5rem;
}

.pulse-ring {
    position: absolute;
    display: inline-flex;
    height: 100%;
    width: 100%;
    border-radius: 9999px;
    background-color: #34d399;
    opacity: 0.75;
    animation: ping 1s cubic-bezier(0, 0, 0.2, 1) infinite;
}

.pulse-core {
    position: relative;
    display: inline-flex;
    border-radius: 9999px;
    height: 0.5rem;
    width: 0.5rem;
    background-color: #10b981;
}

.badge-text {
    color: #6ee7b7;
    font-size: 0.875rem;
    font-weight: 600;
}

.hero-title {
    font-size: 3rem;
    font-weight: 700;
    margin-bottom: 1.5rem;
    line-height: 1.2;
}

.gradient-text {
    background: linear-gradient(to right, #34d399, #22d3ee, #60a5fa);
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
}

.hero-subtitle {
    font-size: 1.25rem;
    color: rgba(255, 255, 255, 0.7);
    margin-bottom: 2rem;
    max-width: 42rem;
    margin-left: auto;
    margin-right: auto;
}

.hero-buttons {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    justify-content: center;
    margin-bottom: 4rem;
}

.stats {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 2rem;
    max-width: 48rem;
    margin: 0 auto;
}

.stat-item {
    text-align: center;
}

.stat-border {
    border-left: 1px solid rgba(255, 255, 255, 0.1);
    border-right: 1px solid rgba(255, 255, 255, 0.1);
}

.stat-value {
    font-size: 2.25rem;
    font-weight: 700;
    color: #10b981;
}

.stat-label {
    color: rgba(255, 255, 255, 0.6);
    font-size: 0.875rem;
    margin-top: 0.25rem;
}

.scroll-indicator {
    position: absolute;
    bottom: 2rem;
    left: 50%;
    transform: translateX(-50%);
    z-index: 20;
    animation: bounce 1s infinite;
}

.scroll-mouse {
    width: 1.5rem;
    height: 2.5rem;
    border: 2px solid rgba(255, 255, 255, 0.3);
    border-radius: 9999px;
    display: flex;
    justify-content: center;
    padding-top: 0.5rem;
}

.scroll-wheel {
    width: 0.25rem;
    height: 0.5rem;
    background-color: rgba(255, 255, 255, 0.5);
    border-radius: 9999px;
}

@media (min-width: 640px) {
    .hero-buttons {
        flex-direction: row;
    }
}

@media (min-width: 768px) {
    .hero-title {
        font-size: 4.5rem;
    }
}

/* Features */
.features {
    padding: 5rem 0;
    background: linear-gradient(to bottom, #020617, #0f172a);
}

.features-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 2rem;
}

.feature-card {
    background-color: rgba(255, 255, 255, 0.05);
    backdrop-filter: blur(8px);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 1rem;
    padding: 2rem;
    transition: all 0.2s;
}

.feature-card:hover {
    background-color: rgba(255, 255, 255, 0.1);
    transform: scale(1.05);
}

.feature-icon {
    color: #10b981;
    font-size: 3rem;
    margin-bottom: 1rem;
}

.feature-title {
    font-size: 1.25rem;
    font-weight: 700;
    margin-bottom: 0.5rem;
}

.feature-description {
    color: rgba(255, 255, 255, 0.6);
}

@media (min-width: 768px) {
    .features-grid {
        grid-template-columns: repeat(3, 1fr);
    }
}

/* Trails Section */
.trails {
    padding: 5rem 0;
    background-color: #0f172a;
}

.section-header {
    text-align: center;
    margin-bottom: 4rem;
}

.section-title {
    font-size: 2.25rem;
    font-weight: 700;
    margin-bottom: 1rem;
}

.highlight {
    color: #10b981;
}

.section-subtitle {
    color: rgba(255, 255, 255, 0.6);
    font-size: 1.125rem;
}

.trails-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 2rem;
}

.trail-card {
    background: linear-gradient(to bottom right, #1e293b, #0f172a);
    border-radius: 1rem;
    overflow: hidden;
    border: 1px solid rgba(255, 255, 255, 0.1);
    transition: all 0.2s;
}

.trail-card:hover {
    border-color: rgba(16, 185, 129, 0.5);
    transform: scale(1.05);
}

.trail-image {
    position: relative;
    height: 14rem;
    overflow: hidden;
}

.trail-image img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 0.5s;
}

.trail-card:hover .trail-image img {
    transform: scale(1.1);
}

.trail-difficulty {
    position: absolute;
    top: 1rem;
    right: 1rem;
    background-color: rgba(0, 0, 0, 0.5);
    backdrop-filter: blur(8px);
    padding: 0.25rem 0.75rem;
    border-radius: 9999px;
    font-size: 0.875rem;
    font-weight: 600;
}

.trail-gradient {
    position: absolute;
    inset: 0;
    background: linear-gradient(to top, #0f172a, transparent);
}

.trail-content {
    padding: 1.5rem;
}

.trail-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    margin-bottom: 0.75rem;
}

.trail-name {
    font-size: 1.5rem;
    font-weight: 700;
    margin-bottom: 0.25rem;
}

.trail-location {
    color: #10b981;
    font-size: 0.875rem;
    display: flex;
    align-items: center;
    gap: 0.25rem;
}

.trail-rating {
    text-align: right;
}

.rating-stars {
    display: flex;
    align-items: center;
    gap: 0.25rem;
    color: #facc15;
}

.rating-stars span {
    font-weight: 600;
}

.rating-count {
    color: rgba(255, 255, 255, 0.4);
    font-size: 0.75rem;
}

.trail-description {
    color: rgba(255, 255, 255, 0.6);
    font-size: 0.875rem;
    margin-bottom: 1rem;
}

.trail-meta {
    display: flex;
    gap: 1rem;
    margin-bottom: 1rem;
    font-size: 0.875rem;
}

.meta-item {
    display: flex;
    align-items: center;
    gap: 0.25rem;
    color: rgba(255, 255, 255, 0.6);
}

.trail-highlights {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin-bottom: 1rem;
}

.highlight-tag {
    background-color: rgba(16, 185, 129, 0.2);
    color: #10b981;
    font-size: 0.75rem;
    padding: 0.25rem 0.5rem;
    border-radius: 9999px;
}

.trail-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-top: 1rem;
    border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.price-label {
    color: rgba(255, 255, 255, 0.6);
    font-size: 0.75rem;
}

.price-value {
    font-size: 1.5rem;
    font-weight: 700;
    color: #10b981;
}

@media (min-width: 768px) {
    .trails-grid {
        grid-template-columns: repeat(2, 1fr);
    }

    .section-title {
        font-size: 3rem;
    }
}

@media (min-width: 1024px) {
    .trails-grid {
        grid-template-columns: repeat(3, 1fr);
    }
}

/* CTA Section */
.cta {
    padding: 5rem 0;
    background: linear-gradient(to bottom right, #064e3b, #065f46, #0f172a);
    position: relative;
    overflow: hidden;
}

.cta-bg {
    position: absolute;
    inset: 0;
    opacity: 0.1;
    background-image: url('https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1920&q=80');
    background-size: cover;
}

.cta-content {
    max-width: 56rem;
    margin: 0 auto;
    padding: 0 1.5rem;
    text-align: center;
    position: relative;
    z-index: 10;
}

.cta-title {
    font-size: 2.25rem;
    font-weight: 700;
    margin-bottom: 1.5rem;
}

.cta-text {
    font-size: 1.25rem;
    color: rgba(255, 255, 255, 0.8);
    margin-bottom: 2rem;
}

@media (min-width: 768px) {
    .cta-title {
        font-size: 3rem;
    }
}

/* Footer */
.footer {
    background-color: #020617;
    border-top: 1px solid rgba(255, 255, 255, 0.1);
    padding: 3rem 0;
}

.footer-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 2rem;
    margin-bottom: 2rem;
}

.footer-logo {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin-bottom: 1rem;
}

.footer-logo i {
    color: #10b981;
    font-size: 1.875rem;
}

.footer-logo span {
    font-size: 1.25rem;
    font-weight: 700;
}

.footer-tagline {
    color: rgba(255, 255, 255, 0.6);
    font-size: 0.875rem;
}

.footer-heading {
    font-weight: 700;
    margin-bottom: 1rem;
}

.footer-links {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
}

.footer-links a {
    color: rgba(255, 255, 255, 0.6);
    font-size: 0.875rem;
    text-decoration: none;
    transition: color 0.2s;
}

.footer-links a:hover {
    color: white;
}

.footer-contact {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    color: rgba(255, 255, 255, 0.6);
    font-size: 0.875rem;
}

.footer-bottom {
    border-top: 1px solid rgba(255, 255, 255, 0.1);
    padding-top: 2rem;
    text-align: center;
    color: rgba(255, 255, 255, 0.4);
    font-size: 0.875rem;
}

@media (min-width: 768px) {
    .footer-grid {
        grid-template-columns: repeat(4, 1fr);
    }
}

/* Modal */
.modal-overlay {
    position: fixed;
    inset: 0;
    background-color: rgba(0, 0, 0, 0.7);
    backdrop-filter: blur(8px);
    z-index: 50;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 1rem;
}

.modal {
    background: linear-gradient(to bottom right, #0f172a, #1e293b);
    border-radius: 1rem;
    max-width: 42rem;
    width: 100%;
    max-height: 90vh;
    overflow-y: auto;
    border: 1px solid rgba(16, 185, 129, 0.2);
    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
}

.modal-header {
    position: sticky;
    top: 0;
    background-color: rgba(15, 23, 42, 0.95);
    backdrop-filter: blur(8px);
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    padding: 1.5rem;
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.modal-title {
    font-size: 1.5rem;
    font-weight: 700;
    color: white;
}

.modal-subtitle {
    color: #10b981;
    font-size: 0.875rem;
    margin-top: 0.25rem;
}

.modal-close {
    color: rgba(255, 255, 255, 0.6);
    background: none;
    border: none;
    font-size: 1.5rem;
    cursor: pointer;
    transition: color 0.2s;
}

.modal-close:hover {
    color: white;
}

.modal-content {
    padding: 1.5rem;
}

.price-box {
    background-color: rgba(255, 255, 255, 0.05);
    border-radius: 0.75rem;
    padding: 1rem;
    border: 1px solid rgba(255, 255, 255, 0.1);
    margin-bottom: 1.5rem;
}

.price-info {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.price-box-label {
    color: rgba(255, 255, 255, 0.6);
    font-size: 0.875rem;
}

.price-box-value {
    font-size: 1.875rem;
    font-weight: 700;
    color: #10b981;
}

.price-box-detail {
    color: rgba(255, 255, 255, 0.4);
    font-size: 0.75rem;
    margin-top: 0.25rem;
}

.duration-info {
    text-align: right;
}

.duration-label {
    color: rgba(255, 255, 255, 0.6);
    font-size: 0.875rem;
}

.duration-value {
    color: white;
    font-weight: 600;
}

.form-group {
    margin-bottom: 1.5rem;
}

.form-label {
    display: block;
    color: rgba(255, 255, 255, 0.8);
    font-size: 0.875rem;
    font-weight: 500;
    margin-bottom: 0.5rem;
}

.form-label i {
    margin-right: 0.5rem;
}

.form-input {
    width: 100%;
    background-color: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 0.5rem;
    padding: 0.75rem 1rem;
    color: white;
    font-size: 1rem;
    transition: border-color 0.2s;
}

.form-input:focus {
    outline: none;
    border-color: #10b981;
}

.form-input::placeholder {
    color: rgba(255, 255, 255, 0.4);
}

.modal-disclaimer {
    color: rgba(255, 255, 255, 0.4);
    font-size: 0.75rem;
    text-align: center;
    margin-top: 1rem;
}

/* Transitions */
.fade-enter-active,
.fade-leave-active {
    transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
    opacity: 0;
}

/* Animations */
@keyframes ping {

    75%,
    100% {
        transform: scale(2);
        opacity: 0;
    }
}

@keyframes bounce {

    0%,
    100% {
        transform: translateY(0);
    }

    50% {
        transform: translateY(-10px);
    }
}

/* Signup Modal Styles */
.signup-overlay {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.7);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 3000;
}

.signup-modal {
    position: relative;
    background: white;
    border-radius: 16px;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
    max-width: 500px;
    width: 90%;
    max-height: 90vh;
    overflow-y: auto;
    animation: slideUp 0.3s ease-out;
}

.signup-close {
    position: absolute;
    top: 16px;
    right: 16px;
    z-index: 3001;
    background: rgba(0, 0, 0, 0.05);
    border: none;
    border-radius: 50%;
    width: 40px;
    height: 40px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    font-size: 1.5rem;
    transition: all 0.2s;
}

.signup-close:hover {
    background: rgba(0, 0, 0, 0.1);
    transform: scale(1.1);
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
</style>