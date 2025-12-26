# Payment System Integration Guide

## Overview
A decoy payment system has been integrated into the TrailQuest booking flow. The system simulates a realistic payment experience with multiple payment methods, card validation, and a 90% success rate for testing purposes.

## Components

### 1. **PaymentModal.vue** (New Component)
A comprehensive payment modal with the following features:

#### Payment Steps:
1. **Payment Method Selection**
   - GCash
   - Maya
   - Bank Transfer
   - Credit Card
   
2. **Payment Form** (for card-based methods)
   - Cardholder name input
   - Card number with auto-formatting (spaces every 4 digits)
   - Expiry date with auto-formatting (MM/YY)
   - CVV validation (3 digits)
   - Real-time form validation

3. **Payment Processing**
   - 1.5 second simulated processing delay
   - 90% success rate (10% randomly fails)
   - Generates transaction IDs

4. **Success/Failure States**
   - Success: Shows transaction ID, amount, and payment method
   - Failure: Shows reason and allows retry

#### Features:
- Glass-morphism design matching the TrailQuest aesthetic
- Phosphor icons for visual consistency
- Responsive modal with smooth animations
- Form validation with real-time feedback
- Transaction ID generation

### 2. **BookingOverlay.vue** (Modified)
Updated to integrate payment flow:

#### Changes Made:
- Added `PaymentModal` component import
- Added new reactive states:
  - `showPaymentModal`: Controls payment modal visibility
  - `currentBooking`: Stores the booking being processed

#### Modified Methods:
1. **submitBooking()**
   - Creates booking with `payment_status: 'pending'`
   - Stores booking in `currentBooking.value`
   - Shows review modal
   - Automatically opens payment modal

2. **proceedToPayment()**
   - Hides review modal
   - Opens payment modal for user to complete payment

3. **handlePaymentSuccess(paymentData)**
   - Updates booking `payment_status` to 'paid' in database
   - Shows success message with transaction ID
   - Redirects to map after 1 second

4. **handlePaymentFailure()**
   - Closes payment modal
   - Allows user to retry

### 3. **supabase.ts** (Modified)
Added new function:

```typescript
export async function updateBookingPaymentStatus(bookingId: number, paymentStatus: string)
```

This function updates the `payment_status` column in the bookings table.

## Database Integration

### Bookings Table
The existing `payment_status` column is used:
```sql
payment_status character varying(50) null default 'pending'::character varying
```

### Payment Status Values:
- `'pending'` - Booking created, payment not yet processed
- `'paid'` - Payment successfully processed
- `'failed'` - Payment failed (for future use)

## User Flow

```
1. User fills booking form (hikers, date, trail, add-ons)
2. User clicks "Proceed to Payment"
3. Booking created with payment_status = 'pending'
4. Review modal shows booking details
5. User clicks "Proceed to Payment" button in review
6. Payment Modal opens
7. User selects payment method
8. For card methods: Enters card details
9. System processes payment (simulated 1.5s delay)
10. Success (90%): Update payment_status to 'paid', show confirmation
11. Failure (10%): Show error, allow retry
12. After success: Redirect to map after 1 second
```

## Testing the Payment System

### Test Cases:

1. **Card Details Validation**
   - Card number: Must be 16 digits
   - Expiry: Must be MM/YY format
   - CVV: Must be 3 digits
   - Name: Required field

2. **Success Scenario**
   - ~90% of payments succeed
   - Check database: `payment_status` should be 'paid'

3. **Failure Scenario**
   - ~10% of payments fail with random error message
   - User can retry with different method

4. **Payment Methods**
   - GCash: Shows card form
   - Maya: Shows card form
   - Bank Transfer: Skips form, shows success (for demo purposes)
   - Credit Card: Shows card form

## Visual Design

- **Colors**: Dark theme (#0f172a, #1e293b) with green accent (#10b981)
- **Icons**: Phosphor icons (phone, credit-card, bank, check-circle, x-circle)
- **Animations**: SlideUp entrance, FadeInScale content, Pulse success icon
- **Feedback**: Real-time form validation, disabled states for invalid forms

## Security Notes

⚠️ **IMPORTANT**: This is a decoy/demo system.
- Card data is NOT actually processed or stored
- No real payment gateway integration
- Suitable for development and testing only
- For production, integrate with real payment providers (Stripe, PayMongo, etc.)

## Future Enhancements

1. **Real Payment Gateway**
   - Replace decoy logic with actual Stripe/PayMongo integration
   - PCI compliance handling
   - Secure token processing

2. **Payment History**
   - Store transaction IDs and details
   - Show payment history in client dashboard

3. **Refunds**
   - Admin ability to process refunds
   - Update payment_status to 'refunded'

4. **Email Receipts**
   - Send confirmation email with receipt
   - Include transaction details and booking info

5. **Multiple Installments**
   - Support 30% down + installment payments
   - Track installment schedule

## Code References

### Import Statement:
```javascript
import PaymentModal from './PaymentModal.vue'
```

### Usage in Template:
```html
<PaymentModal
    :isOpen="showPaymentModal"
    :totalPrice="totalPrice"
    @close="showPaymentModal = false"
    @payment-success="handlePaymentSuccess"
    @payment-failure="handlePaymentFailure"
/>
```

### Event Handlers:
```javascript
async function handlePaymentSuccess(paymentData) {
    // Update payment_status in database
    await updateBookingPaymentStatus(currentBooking.value.id, 'paid')
    // Redirect to map
}

function handlePaymentFailure() {
    // Allow user to retry
}
```

## Summary

The decoy payment system provides a complete, realistic payment flow for testing the TrailQuest booking system. It includes form validation, payment method selection, and database integration for tracking payment status. This can be easily swapped out for a real payment gateway when moving to production.
