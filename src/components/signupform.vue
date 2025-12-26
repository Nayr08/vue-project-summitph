<template>
    <div class="auth-wrapper" @click="closeModal">
        <div class="auth-modal" @click.stop>
            <!-- Close Button -->
            <button class="close-btn" @click="closeModal" title="Close">
                <i class="ph ph-x"></i>
            </button>

            <!-- Header -->
            <div class="auth-header">
                <div class="logo-container">
                    <i class="ph-fill ph-mountains"></i>
                    <h1 class="logo-text">SUMMIT<span class="logo-accent">PH</span></h1>
                </div>
                <p class="header-subtitle">Start your mountain adventure</p>
            </div>

            <!-- Form Container -->
            <form class="form-container" @submit.prevent="handleSubmit">
                <!-- Toggle Login/Signup -->
                <div class="toggle-container">
                    <button type="button" @click="toggleLoginMode(true)" :class="['toggle-btn', { active: isLogin }]">
                        Login
                    </button>
                    <button type="button" @click="toggleLoginMode(false)" :class="['toggle-btn', { active: !isLogin }]">
                        Sign Up
                    </button>
                </div>

                <!-- Social Auth Buttons -->
                <div class="social-buttons">
                    <button type="button" @click="handleSocialAuth('google')" class="social-btn google-btn">
                        <svg class="social-icon" viewBox="0 0 24 24">
                            <path fill="#4285F4"
                                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                            <path fill="#34A853"
                                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                            <path fill="#FBBC05"
                                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                            <path fill="#EA4335"
                                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                        </svg>
                        Continue with Google
                    </button>

                    <button type="button" @click="handleSocialAuth('facebook')" class="social-btn facebook-btn">
                        <svg class="social-icon" fill="currentColor" viewBox="0 0 24 24">
                            <path
                                d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                        </svg>
                        Continue with Facebook
                    </button>
                </div>

                <!-- Divider -->
                <div class="divider">
                    <div class="divider-line"></div>
                    <span class="divider-text">Or continue with email</span>
                    <div class="divider-line"></div>
                </div>

                <!-- Error Message for Wrong Credentials (Login) -->
                <div v-if="isLogin && errors.credentials" class="error-message">
                    <i class="ph ph-warning"></i>
                    {{ errors.credentials }}
                </div>

                <!-- Email/Password Form -->
                <div class="input-group">
                    <label class="input-label">Email</label>
                    <div class="input-wrapper">
                        <svg class="input-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z">
                            </path>
                        </svg>
                        <input v-model="email" type="email" class="input-field" :class="{ 'input-error': errors.email }"
                            placeholder="your@email.com" @blur="validateEmail" required />
                    </div>
                    <div v-if="errors.email" class="field-error">{{ errors.email }}</div>
                </div>

                <div class="input-group">
                    <label class="input-label">Password</label>
                    <div class="input-wrapper">
                        <svg class="input-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z">
                            </path>
                        </svg>
                        <input v-model="password" type="password" class="input-field"
                            :class="{ 'input-error': errors.password }" placeholder="••••••••" required />
                    </div>
                    <div v-if="errors.password" class="field-error">{{ errors.password }}</div>
                </div>

                <div v-if="!isLogin" class="input-group">
                    <label class="input-label">Confirm Password</label>
                    <div class="input-wrapper">
                        <svg class="input-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z">
                            </path>
                        </svg>
                        <input v-model="confirmPassword" type="password" class="input-field"
                            :class="{ 'input-error': errors.confirmPassword }" placeholder="••••••••"
                            @blur="validateConfirmPassword" required />
                    </div>
                    <div v-if="errors.confirmPassword" class="field-error">{{ errors.confirmPassword }}</div>
                </div>

                <div v-if="isLogin" class="forgot-password">
                    <a href="#" class="forgot-link">Forgot password?</a>
                </div>

                <button type="submit" class="submit-btn" :disabled="loading">
                    {{ isLogin ? 'Login' : 'Create Account' }}
                </button>
            </form>
        </div>

        <!-- Social Auth Modal -->
        <transition name="fade">
            <div v-if="showSocialModal" class="social-modal-overlay" @click="showSocialModal = false">
                <div class="social-modal" @click.stop>
                    <button class="modal-close" @click="showSocialModal = false">
                        <i class="ph ph-x"></i>
                    </button>
                    <div class="social-modal-content">
                        <h2 class="social-modal-title">{{ capitalizeFirst(socialPlatform) }} Sign Up</h2>
                        <p class="social-modal-subtitle">Complete your registration</p>

                        <!-- Error Message for Social Form -->
                        <div v-if="errors.credentials" class="error-message">
                            <i class="ph ph-warning"></i>
                            {{ errors.credentials }}
                        </div>

                        <div class="input-group">
                            <label class="input-label">Email</label>
                            <div class="input-wrapper">
                                <svg class="input-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                        d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z">
                                    </path>
                                </svg>
                                <input v-model="socialEmail" type="email" class="input-field"
                                    :class="{ 'input-error': errors.socialEmail }" placeholder="your@email.com"
                                    required />
                            </div>
                            <div v-if="errors.socialEmail" class="field-error">{{ errors.socialEmail }}</div>
                        </div>

                        <div class="input-group">
                            <label class="input-label">Password</label>
                            <div class="input-wrapper">
                                <svg class="input-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                        d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z">
                                    </path>
                                </svg>
                                <input v-model="socialPassword" type="password" class="input-field"
                                    :class="{ 'input-error': errors.socialPassword }" placeholder="••••••••" required />
                            </div>
                            <div v-if="errors.socialPassword" class="field-error">{{ errors.socialPassword }}</div>
                        </div>

                        <button @click="handleSocialSubmit" class="submit-btn" :disabled="loading">
                            Complete {{ capitalizeFirst(socialPlatform) }} Sign Up
                        </button>
                    </div>
                </div>
            </div>
        </transition>
    </div>
</template>

<script>
import { useAuthStore } from '../stores/auth'
import { useRouter } from 'vue-router'

export default {
    data() {
        return {
            isLogin: true,
            email: '',
            password: '',
            confirmPassword: '',
            showSocialModal: false,
            socialPlatform: '',
            socialEmail: '',
            socialPassword: '',
            loading: false,
            authStore: null,
            router: null,
            errors: {
                email: '',
                password: '',
                confirmPassword: '',
                credentials: '',
                socialEmail: '',
                socialPassword: ''
            }
        }
    },
    mounted() {
        this.authStore = useAuthStore()
        this.router = useRouter()
    },
    methods: {
        closeModal() {
            // Emit close event to parent component
            this.$emit('close');
        },
        toggleLoginMode(mode) {
            this.isLogin = mode;
            this.resetForm();
        },
        validateEmail() {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!this.email) {
                this.errors.email = 'Email is required';
            } else if (!emailRegex.test(this.email)) {
                this.errors.email = 'Please enter a valid email address';
            } else {
                this.errors.email = '';
            }
        },
        validateConfirmPassword() {
            if (this.password && this.confirmPassword && this.password !== this.confirmPassword) {
                this.errors.confirmPassword = 'Passwords do not match';
            } else {
                this.errors.confirmPassword = '';
            }
        },
        clearErrors() {
            this.errors = {
                email: '',
                password: '',
                confirmPassword: '',
                credentials: '',
                socialEmail: '',
                socialPassword: ''
            };
        },
        async handleSubmit() {
            this.clearErrors();
            this.validateEmail();
            if (this.errors.email) return;
            if (!this.password) {
                this.errors.password = 'Password is required';
                return;
            }
            if (!this.isLogin && this.confirmPassword) {
                this.validateConfirmPassword();
                if (this.errors.confirmPassword) return;
            }
            if (!this.isLogin && this.password !== this.confirmPassword) {
                this.errors.confirmPassword = 'Passwords do not match';
                return;
            }
            this.loading = true;
            try {
                if (this.isLogin) {
                    // Login using auth store
                    const user = await this.authStore.login(this.email, this.password)
                    console.log('Login successful:', user);
                    this.resetForm();
                    // Emit success event for parent component
                    this.$emit('signup-success');

                    // Auto-detect role and redirect
                    if (user.role === 'admin') {
                        this.$router.push('/admin-dashboard');
                    } else {
                        this.$router.push('/dashboard');
                    }
                } else {
                    // Create account using auth store
                    const user = await this.authStore.signup(this.email, this.password, 'client')
                    console.log('Account created:', user);
                    this.resetForm();
                    // Emit success event for parent component
                    this.$emit('signup-success');
                    // Redirect to client dashboard (new users are always clients)
                    this.$router.push('/dashboard');
                }
            } catch (err) {
                console.error('Error:', err);
                if (this.isLogin) {
                    this.errors.credentials = 'Invalid email or password';
                } else {
                    this.errors.credentials = 'Error creating account: ' + err.message;
                }
            } finally {
                this.loading = false;
            }
        },

        handleSocialAuth(platform) {
            this.socialPlatform = platform;
            this.showSocialModal = true;
            this.socialEmail = '';
            this.socialPassword = '';
        },

        async handleSocialSubmit() {
            this.clearErrors();
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!this.socialEmail) {
                this.errors.socialEmail = 'Email is required';
                return;
            } else if (!emailRegex.test(this.socialEmail)) {
                this.errors.socialEmail = 'Please enter a valid email address';
                return;
            }
            if (!this.socialPassword) {
                this.errors.socialPassword = 'Password is required';
                return;
            }

            this.loading = true;

            try {
                const user = await this.authStore.signup(this.socialEmail, this.socialPassword, 'client', this.socialPlatform)
                console.log('Social account created:', user);
                this.showSocialModal = false;
                this.resetForm();
                // Emit success event for parent component
                this.$emit('signup-success');
                // Redirect to client dashboard
                this.$router.push('/dashboard');
            } catch (err) {
                console.error('Error:', err);
                this.errors.credentials = 'Error creating account: ' + err.message;
            } finally {
                this.loading = false;
            }
        },

        resetForm() {
            this.email = '';
            this.password = '';
            this.confirmPassword = '';
            this.socialEmail = '';
            this.socialPassword = '';
            this.clearErrors();
        },

        capitalizeFirst(str) {
            if (!str) return '';
            return str.charAt(0).toUpperCase() + str.slice(1);
        }
    }
}
</script>

<style scoped>
.auth-wrapper {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.7);
    z-index: 3000;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 1rem;
}

.auth-modal {
    width: 100%;
    max-width: 32rem;
    background: rgba(15, 23, 42, 0.95);
    backdrop-filter: blur(12px);
    border-radius: 1rem;
    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
    overflow: hidden;
    border: 1px solid rgba(16, 185, 129, 0.2);
    display: flex;
    flex-direction: column;
    max-height: 90vh;
    position: relative;
}

.close-btn {
    position: absolute;
    top: 1rem;
    right: 1rem;
    z-index: 3001;
    background: rgba(15, 23, 42, 0.8);
    border: 1px solid rgba(16, 185, 129, 0.3);
    color: white;
    width: 2.5rem;
    height: 2.5rem;
    border-radius: 50%;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.5rem;
    transition: all 0.3s ease;
}

.close-btn:hover {
    background: rgba(16, 185, 129, 0.2);
    border-color: rgba(16, 185, 129, 0.6);
    color: #10b981;
}

.close-btn:active {
    transform: scale(0.95);
}

.auth-header {
    background: linear-gradient(to right, #10b981, #3b82f6);
    padding: 0.4rem;
    text-align: center;
}

.logo-container {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    margin-bottom: 0.5rem;
}

.logo-container i {
    font-size: 2rem;
    color: white;
}

.logo-text {
    font-size: 1.5rem;
    font-weight: bold;
    color: white;
    margin: 0;
}

.logo-accent {
    color: #6ee7b7;
}

.header-subtitle {
    color: rgba(255, 255, 255, 0.9);
    font-size: 0.875rem;
    margin: 0;
}

.form-container {
    padding: 1rem;
    flex: 1;
    overflow-y: auto;
    overflow-x: hidden;
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
    font-size: 0.8rem;
}

.toggle-container {
    display: flex;
    gap: 0.5rem;
    margin-bottom: 0.5rem;
    background: #1e293b;
    border-radius: 0.5rem;
    padding: 0.25rem;
}

.toggle-btn {
    flex: 1;
    padding: 0.4rem 0.75rem;
    border-radius: 0.375rem;
    font-weight: 500;
    border: none;
    cursor: pointer;
    color: #94a3b8;
    background: transparent;
    transition: all 0.3s;
    font-size: 0.75rem;
}

.toggle-btn:hover {
    color: white;
}

.toggle-btn.active {
    background: #10b981;
    color: white;
    box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.3);
}

.social-buttons {
    display: flex;
    flex-direction: column;
    gap: 0.3rem;
    margin-bottom: 0.5rem;
}

.social-btn {
    width: 100%;
    font-weight: 500;
    padding: 0.625rem 1rem;
    border-radius: 0.5rem;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.75rem;
    cursor: pointer;
    border: none;
    transition: all 0.3s;
    font-size: 0.875rem;
}

.google-btn {
    background: white;
    color: #374151;
    border: 1px solid #e5e7eb;
}

.google-btn:hover {
    background: #f9fafb;
}

.facebook-btn {
    background: #1877F2;
    color: white;
}

.facebook-btn:hover {
    background: #166FE5;
}

.social-icon {
    width: 1.25rem;
    height: 1.25rem;
}

.divider {
    position: relative;
    display: flex;
    align-items: center;
    margin-bottom: 0.4rem;
}

.divider-line {
    flex: 1;
    border-top: 1px solid #334155;
}

.divider-text {
    padding: 0 0.5rem;
    color: #94a3b8;
    font-size: 0.875rem;
}

.input-group {
    margin-bottom: 0.4rem;
}

.input-label {
    display: block;
    color: #cbd5e1;
    font-size: 0.875rem;
    font-weight: 500;
    margin-bottom: 0.25rem;
}

.input-wrapper {
    position: relative;
}

.input-icon {
    position: absolute;
    left: 0.75rem;
    top: 50%;
    transform: translateY(-50%);
    width: 1.25rem;
    height: 1.25rem;
    color: #94a3b8;
}

.input-field {
    width: 100%;
    background: #1e293b;
    color: white;
    border: 1px solid #334155;
    border-radius: 0.5rem;
    padding: 0.5rem 0.75rem 0.5rem 2.5rem;
    outline: none;
    transition: all 0.3s;
    box-sizing: border-box;
    font-size: 0.8rem;
}

.input-field:focus {
    border-color: #10b981;
    box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.1);
}

.input-field.input-error {
    border-color: #ef4444;
    background: rgba(239, 68, 68, 0.05);
}

.input-field.input-error:focus {
    border-color: #ef4444;
    box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.1);
}

.field-error {
    color: #ef4444;
    font-size: 0.75rem;
    margin-top: 0.25rem;
    display: flex;
    align-items: center;
    gap: 0.25rem;
}

.error-message {
    background: rgba(239, 68, 68, 0.1);
    border: 1px solid #ef4444;
    color: #fca5a5;
    padding: 0.5rem 0.75rem;
    border-radius: 0.5rem;
    font-size: 0.875rem;
    margin-bottom: 0.5rem;
    display: flex;
    align-items: center;
    gap: 0.5rem;
}

.forgot-password {
    text-align: right;
    margin-bottom: 0.3rem;
}

.forgot-link {
    color: #10b981;
    font-size: 0.875rem;
    text-decoration: none;
}

.forgot-link:hover {
    color: #6ee7b7;
}

.submit-btn {
    width: 100%;
    background: linear-gradient(to right, #10b981, #3b82f6);
    color: white;
    font-weight: bold;
    padding: 0.5rem 0.75rem;
    border-radius: 0.5rem;
    border: none;
    cursor: pointer;
    transition: all 0.3s;
    box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.3);
    font-size: 0.8rem;
    margin-bottom: 0.3rem;
}

.submit-btn:hover:not(:disabled) {
    background: linear-gradient(to right, #059669, #2563eb);
    box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.3);
}

.submit-btn:disabled {
    opacity: 0.6;
    cursor: not-allowed;
}

/* Social Modal Styles */
.social-modal-overlay {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.7);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 3100;
}

.social-modal {
    position: relative;
    background: rgba(15, 23, 42, 0.95);
    backdrop-filter: blur(12px);
    border-radius: 1rem;
    border: 1px solid rgba(16, 185, 129, 0.2);
    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
    max-width: 400px;
    width: 90%;
    padding: 1.5rem 1rem;
    animation: slideUp 0.3s ease-out;
}

.modal-close {
    position: absolute;
    top: 1rem;
    right: 1rem;
    z-index: 3101;
    background: rgba(255, 255, 255, 0.1);
    border: none;
    border-radius: 50%;
    width: 36px;
    height: 36px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    color: white;
    font-size: 1.25rem;
    transition: all 0.2s;
}

.modal-close:hover {
    background: rgba(255, 255, 255, 0.2);
    transform: scale(1.1);
}

.social-modal-content {
    display: flex;
    flex-direction: column;
    gap: 1rem;
}

.social-modal-title {
    font-size: 1.5rem;
    font-weight: bold;
    color: white;
    margin: 0;
    text-align: center;
}

.social-modal-subtitle {
    color: #cbd5e1;
    font-size: 0.875rem;
    text-align: center;
    margin: 0;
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

.form-container {
    padding: 1.5rem;
    flex: 1;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 1rem;
}
</style>