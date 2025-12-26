<template>
    <transition name="fade">
        <div v-if="isOpen" class="payment-modal-overlay">
            <div class="payment-modal">
                <button class="close-btn" @click="closeModal">
                    <i class="ph ph-x"></i>
                </button>

                <div v-if="step === 'payment-method'" class="payment-step payment-method-step">
                    <h2>Select Payment Method</h2>
                    <p class="description">Choose your preferred payment method</p>

                    <div class="payment-methods">
                        <button v-for="method in paymentMethods" :key="method.id" class="payment-method-btn"
                            :class="{ 'active': selectedPaymentMethod === method.id }"
                            @click="selectPaymentMethod(method.id)">
                            <i :class="method.icon"></i>
                            <span>{{ method.name }}</span>
                        </button>
                    </div>

                    <div class="price-display">
                        <span>Total Amount Due:</span>
                        <span class="amount">₱{{ totalPrice }}</span>
                    </div>

                    <button class="proceed-btn" @click="proceedToPayment" :disabled="!selectedPaymentMethod">
                        Proceed to Payment
                    </button>
                </div>

                <div v-else-if="step === 'payment-form'" class="payment-step payment-form-step">
                    <h2>{{ getPaymentMethodName() }}</h2>
                    <p class="description">Complete your payment details</p>

                    <div class="form-group">
                        <label>Cardholder Name</label>
                        <input v-model="cardholderName" type="text" placeholder="John Doe"
                            @keyup.enter="processPayment" />
                    </div>

                    <div class="form-row">
                        <div class="form-group">
                            <label>Card Number</label>
                            <input v-model="cardNumber" type="text" placeholder="1234 5678 9012 3456" maxlength="19"
                                @input="formatCardNumber" @keyup.enter="processPayment" />
                        </div>
                    </div>

                    <div class="form-row">
                        <div class="form-group">
                            <label>Expiry Date</label>
                            <input v-model="expiryDate" type="text" placeholder="MM/YY" maxlength="5"
                                @input="formatExpiryDate" @keyup.enter="processPayment" />
                        </div>
                        <div class="form-group">
                            <label>CVV</label>
                            <input v-model="cvv" type="text" placeholder="123" maxlength="3"
                                @keyup.enter="processPayment" />
                        </div>
                    </div>

                    <div class="price-display">
                        <span>Total Amount Due:</span>
                        <span class="amount">₱{{ totalPrice }}</span>
                    </div>

                    <button class="proceed-btn" @click="processPayment" :disabled="isProcessing || !isPaymentFormValid">
                        <span v-if="!isProcessing">Pay ₱{{ totalPrice }}</span>
                        <span v-else>
                            <i class="ph ph-spinner animate-spin"></i> Processing...
                        </span>
                    </button>

                    <button class="back-btn" @click="step = 'payment-method'" :disabled="isProcessing">
                        Back
                    </button>
                </div>

                <div v-else-if="step === 'success'" class="payment-step success-step">
                    <div class="success-icon">
                        <i class="ph ph-check-circle"></i>
                    </div>
                    <h2>Payment Successful!</h2>
                    <p class="description">Your payment has been processed</p>

                    <div class="success-details">
                        <div class="detail-row">
                            <span>Transaction ID:</span>
                            <span class="mono">{{ transactionId }}</span>
                        </div>
                        <div class="detail-row">
                            <span>Amount:</span>
                            <span>₱{{ totalPrice }}</span>
                        </div>
                        <div class="detail-row">
                            <span>Method:</span>
                            <span>{{ getPaymentMethodName() }}</span>
                        </div>
                        <div class="detail-row">
                            <span>Status:</span>
                            <span class="status-paid">Paid</span>
                        </div>
                    </div>

                    <button class="proceed-btn" @click="finishPayment">
                        Complete Booking
                    </button>
                </div>

                <div v-else-if="step === 'failure'" class="payment-step failure-step">
                    <div class="failure-icon">
                        <i class="ph ph-x-circle"></i>
                    </div>
                    <h2>Payment Failed</h2>
                    <p class="description">{{ failureReason }}</p>

                    <button class="proceed-btn" @click="step = 'payment-form'">
                        Try Again
                    </button>

                    <button class="back-btn" @click="step = 'payment-method'">
                        Choose Different Method
                    </button>
                </div>
            </div>
        </div>
    </transition>
</template>

<script setup>
import { ref, computed } from 'vue'

const props = defineProps({
    isOpen: {
        type: Boolean,
        default: false
    },
    totalPrice: {
        type: Number,
        required: true
    }
})

const emit = defineEmits(['close', 'payment-success', 'payment-failure'])

// Payment methods
const paymentMethods = [
    {
        id: 'gcash',
        name: 'GCash',
        icon: 'ph ph-phone'
    },
    {
        id: 'maya',
        name: 'Maya',
        icon: 'ph ph-credit-card'
    },
    {
        id: 'bank_transfer',
        name: 'Bank Transfer',
        icon: 'ph ph-bank'
    },
    {
        id: 'card',
        name: 'Credit Card',
        icon: 'ph ph-credit-card'
    }
]

// Form states
const step = ref('payment-method')
const selectedPaymentMethod = ref(null)
const cardholderName = ref('')
const cardNumber = ref('')
const expiryDate = ref('')
const cvv = ref('')
const isProcessing = ref(false)
const transactionId = ref('')
const failureReason = ref('')

// Format card number (add spaces)
function formatCardNumber(event) {
    let value = cardNumber.value.replace(/\s/g, '')
    let formatted = value.replace(/(\d{4})/g, '$1 ').trim()
    cardNumber.value = formatted.substring(0, 19)
}

// Format expiry date (MM/YY)
function formatExpiryDate(event) {
    let value = expiryDate.value.replace(/\D/g, '')
    if (value.length >= 2) {
        value = value.slice(0, 2) + '/' + value.slice(2, 4)
    }
    expiryDate.value = value
}

// Computed property to check if form is valid
const isPaymentFormValid = computed(() => {
    const cardValid = cardNumber.value.replace(/\s/g, '').length === 16
    const expiryValid = expiryDate.value.match(/^\d{2}\/\d{2}$/)
    const cvvValid = cvv.value.length === 3
    const nameValid = cardholderName.value.trim().length > 0

    return cardValid && expiryValid && cvvValid && nameValid
})

function selectPaymentMethod(methodId) {
    selectedPaymentMethod.value = methodId
}

function proceedToPayment() {
    if (selectedPaymentMethod.value === 'bank_transfer') {
        // For bank transfer, show bank details
        step.value = 'success'
        transactionId.value = generateTransactionId()
        return
    }
    step.value = 'payment-form'
}

function getPaymentMethodName() {
    const method = paymentMethods.find(m => m.id === selectedPaymentMethod.value)
    return method ? method.name : 'Payment'
}

function generateTransactionId() {
    return 'TXN' + Math.random().toString(36).substring(2, 11).toUpperCase()
}

async function processPayment() {
    if (!isPaymentFormValid.value) return

    isProcessing.value = true

    // Simulate payment processing with 1-2 second delay
    await new Promise(resolve => setTimeout(resolve, 1500))

    // Decoy payment logic: 90% success rate
    const isSuccess = Math.random() < 0.9

    if (isSuccess) {
        transactionId.value = generateTransactionId()
        step.value = 'success'
        isProcessing.value = false
    } else {
        // Random failure reasons for variety
        const reasons = [
            'Insufficient funds. Please check your account balance.',
            'Card declined. Please verify your card details.',
            'Network error. Please try again later.',
            'Invalid card information. Please check your details.',
            'Transaction timeout. Please try again.'
        ]
        failureReason.value = reasons[Math.floor(Math.random() * reasons.length)]
        step.value = 'failure'
        isProcessing.value = false
    }
}

function finishPayment() {
    emit('payment-success', {
        paymentMethod: selectedPaymentMethod.value,
        transactionId: transactionId.value,
        amount: props.totalPrice,
        status: 'paid'
    })
    closeModal()
}

function closeModal() {
    step.value = 'payment-method'
    selectedPaymentMethod.value = null
    cardholderName.value = ''
    cardNumber.value = ''
    expiryDate.value = ''
    cvv.value = ''
    isProcessing.value = false
    emit('close')
}
</script>

<style scoped>
.payment-modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.8);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 2000;
    backdrop-filter: blur(4px);
}

.payment-modal {
    background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 20px;
    width: 90%;
    max-width: 500px;
    padding: 40px;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
    position: relative;
    animation: slideUp 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
    color: #e2e8f0;
}

@keyframes slideUp {
    from {
        opacity: 0;
        transform: translateY(30px);
    }

    to {
        opacity: 1;
        transform: translateY(0);
    }
}

.close-btn {
    position: absolute;
    top: 20px;
    right: 20px;
    background: rgba(255, 255, 255, 0.1);
    border: none;
    color: #e2e8f0;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.3s ease;
}

.close-btn:hover {
    background: rgba(255, 255, 255, 0.2);
    transform: rotate(90deg);
}

.payment-step {
    animation: fadeInScale 0.4s ease;
}

@keyframes fadeInScale {
    from {
        opacity: 0;
        transform: scale(0.95);
    }

    to {
        opacity: 1;
        transform: scale(1);
    }
}

h2 {
    color: #fff;
    margin-bottom: 8px;
    font-size: 24px;
}

.description {
    color: #94a3b8;
    margin-bottom: 24px;
    font-size: 14px;
}

/* Payment Methods Step */
.payment-methods {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
    margin-bottom: 32px;
}

.payment-method-btn {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 20px;
    background: rgba(255, 255, 255, 0.05);
    border: 2px solid rgba(255, 255, 255, 0.1);
    border-radius: 12px;
    color: #e2e8f0;
    cursor: pointer;
    transition: all 0.3s ease;
    font-size: 14px;
}

.payment-method-btn:hover {
    background: rgba(255, 255, 255, 0.08);
    border-color: rgba(16, 185, 129, 0.5);
}

.payment-method-btn.active {
    background: rgba(16, 185, 129, 0.2);
    border-color: #10b981;
    box-shadow: 0 0 20px rgba(16, 185, 129, 0.3);
}

.payment-method-btn i {
    font-size: 24px;
}

/* Payment Form Step */
.form-group {
    margin-bottom: 16px;
}

.form-group label {
    display: block;
    margin-bottom: 8px;
    font-size: 14px;
    color: #cbd5e1;
    font-weight: 500;
}

.form-group input {
    width: 100%;
    padding: 12px 16px;
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 8px;
    color: #e2e8f0;
    font-size: 14px;
    transition: all 0.3s ease;
}

.form-group input:focus {
    outline: none;
    background: rgba(255, 255, 255, 0.08);
    border-color: #10b981;
    box-shadow: 0 0 12px rgba(16, 185, 129, 0.2);
}

.form-group input::placeholder {
    color: #64748b;
}

.form-row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
}

/* Price Display */
.price-display {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 16px;
    background: rgba(16, 185, 129, 0.1);
    border: 1px solid rgba(16, 185, 129, 0.2);
    border-radius: 8px;
    margin-bottom: 24px;
    margin-top: 24px;
}

.price-display .amount {
    font-size: 20px;
    font-weight: bold;
    color: #10b981;
}

/* Success Step */
.success-icon {
    text-align: center;
    margin-bottom: 24px;
}

.success-icon i {
    font-size: 64px;
    color: #22c55e;
    animation: pulse 2s infinite;
}

.success-details {
    background: rgba(255, 255, 255, 0.03);
    border-radius: 8px;
    padding: 16px;
    margin-bottom: 24px;
}

.detail-row {
    display: flex;
    justify-content: space-between;
    padding: 8px 0;
    border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.detail-row:last-child {
    border-bottom: none;
}

.detail-row span:first-child {
    color: #94a3b8;
}

.detail-row .mono {
    font-family: 'Courier New', monospace;
    color: #10b981;
}

.detail-row .status-paid {
    color: #22c55e;
    font-weight: bold;
}

/* Failure Step */
.failure-icon {
    text-align: center;
    margin-bottom: 24px;
}

.failure-icon i {
    font-size: 64px;
    color: #ef4444;
}

/* Buttons */
.proceed-btn,
.back-btn {
    width: 100%;
    padding: 12px 24px;
    border: none;
    border-radius: 8px;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.3s ease;
    text-transform: uppercase;
    letter-spacing: 0.5px;
}

.proceed-btn {
    background: linear-gradient(135deg, #10b981 0%, #059669 100%);
    color: white;
    margin-bottom: 12px;
}

.proceed-btn:hover:not(:disabled) {
    box-shadow: 0 0 20px rgba(16, 185, 129, 0.4);
    transform: translateY(-2px);
}

.proceed-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
}

.back-btn {
    background: rgba(255, 255, 255, 0.1);
    color: #e2e8f0;
    border: 1px solid rgba(255, 255, 255, 0.2);
}

.back-btn:hover:not(:disabled) {
    background: rgba(255, 255, 255, 0.15);
}

.back-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
}

/* Animations */
@keyframes pulse {

    0%,
    100% {
        opacity: 1;
    }

    50% {
        opacity: 0.7;
    }
}

.animate-spin {
    animation: spin 1s linear infinite;
}

@keyframes spin {
    from {
        transform: rotate(0deg);
    }

    to {
        transform: rotate(360deg);
    }
}

/* Fade transition */
.fade-enter-active,
.fade-leave-active {
    transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
    opacity: 0;
}
</style>
