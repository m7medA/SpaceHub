# Booking Lifecycle & Concurrency

## 1. Overview

SpaceHub allows customers to search for available spaces, view listing details, and book a space for a specific time slot.

The booking process follows these steps:

1. The customer searches for spaces by selecting a date and time.
2. The system returns listings available for the requested time.
3. The customer opens a listing to view its details, images, price, and rating.
4. The customer clicks **Book Now**.
5. The system creates a temporary booking hold for 15 minutes.
6. The customer proceeds to the payment page.
7. The booking is confirmed only after successful payment.

The system must prevent expired or cancelled bookings from blocking availability indefinitely.

## 2. Reservation Lifecycle

### Reservation statuses

| Status            | Description                                                        |
| ----------------- | ------------------------------------------------------------------ |
| `PENDING_PAYMENT` | A temporary booking hold has been created and is awaiting payment. |
| `CONFIRMED`       | Payment was successful and the booking is confirmed.               |
| `CANCELLED`       | The reservation was cancelled before confirmation.                 |
| `EXPIRED`         | The payment deadline passed without a confirmed payment.           |

### Reservation transitions

- `PENDING_PAYMENT` → `CONFIRMED`: Payment is successfully verified.
- `PENDING_PAYMENT` → `CANCELLED`: The booking is cancelled.
- `PENDING_PAYMENT` → `EXPIRED`: The 15-minute hold expires.
- `CONFIRMED` → `CANCELLED`: Cancellation after confirmation, subject to the cancellation policy (to be designed separately).

A confirmed reservation must not become expired simply because its original hold deadline has passed.

## 3. Payment Lifecycle

Payment has its own lifecycle, separate from the reservation.

| Status      | Description                                                 |
| ----------- | ----------------------------------------------------------- |
| `PENDING`   | Payment has been initiated but its result is not yet known. |
| `SUCCEEDED` | The payment provider has confirmed successful payment.      |
| `FAILED`    | The payment provider has confirmed that payment failed.     |
| `EXPIRED`   | The payment session expired without successful payment.     |

### Payment rules

- A reservation must not be confirmed based only on the customer returning to the success page.
- The backend must verify payment success through a trusted payment-provider response, such as a verified webhook.
- A confirmed payment should result in a confirmed reservation.
- A confirmed payment failure should allow the reservation to be cancelled and the temporary hold released.
- An unknown payment result must not be treated as a confirmed failure.

## 4. Temporary Booking Hold

When a customer clicks **Book Now**, the system creates a temporary reservation.

The hold duration is **15 minutes**.

The reservation should contain:

- `createdAt`: When the reservation was created.
- `expiresAt`: When the temporary hold expires.
- `status`: Initially `PENDING_PAYMENT`.

The expiration time is calculated as:

`expiresAt = createdAt + 15 minutes`

During this period, the requested time slot is considered temporarily unavailable to other customers.

The hold starts when the customer initiates booking, not when they search or view the listing.

### Expiration behavior

When the hold expires:

- The reservation becomes `EXPIRED` if payment has not succeeded.
- The listing's time slot becomes available again.
- The system must not expire a reservation that has already been confirmed.

A background expiration mechanism may be introduced to process expired holds. The initial implementation can use a simpler expiration strategy, provided expired reservations are excluded from availability calculations.

## 5. Booking Flow

```text
Customer searches for a space
          |
          v
View available listings
          |
          v
Open listing details
          |
          v
Click "Book Now"
          |
          v
Create temporary reservation
(PENDING_PAYMENT)
          |
          v
Set expiration: 15 minutes
          |
          v
Redirect to payment
          |
          v
     Payment result
       /    |     \
      /     |      \
   Success  Failed  Unknown
     |       |        |
     v       v        v
 CONFIRMED CANCELLED  Keep pending
                      until result
                      or expiration
```

## 6. Race Conditions & Double Booking

### 6.1 What is a race condition?

A race condition can happen when two or more customers attempt to book the same listing for overlapping time slots at nearly the same time.

Example:

1. Customer A searches for a listing and sees that it is available.
2. Customer B searches for the same listing and also sees that it is available.
3. Customer A clicks Book Now.
4. Customer B clicks Book Now before the system has safely registered A's hold.
5. Both requests may create reservations for overlapping time slots if availability checking and reservation creation are not protected against concurrent requests.

This can result in double booking.

### 6.2 Why checking availability is not enough

Checking availability before creating a reservation does not guarantee that the slot will remain available.

The following sequence is unsafe on its own:

1. Check whether the slot is available.
2. If available, create a reservation.

Two concurrent requests can both pass the availability check before either reservation is created.

This is a classic time-of-check-to-time-of-use problem (TOCTOU).

### 6.3 Initial implementation

For the initial version, we will:

- Check listing availability before creating a reservation.
- Exclude active, non-expired `PENDING_PAYMENT` reservations from available slots.
- Include `CONFIRMED` reservations when checking availability.
- Exclude `CANCELLED` and `EXPIRED` reservations.
- Keep the availability-checking and reservation-creation logic in one backend service.

**Important limitation:** An ordinary availability check followed by an insert is not sufficient to guarantee protection against concurrent requests. The initial implementation must be treated as a basic version with a known concurrency limitation until a database-level protection mechanism is implemented and tested.

### 6.4 Future concurrency protection

As the project develops, we will improve the implementation using PostgreSQL capabilities.

Potential improvements include:

- Database transactions.
- Appropriate locking or atomic database operations.
- PostgreSQL exclusion constraints to prevent overlapping active reservations for the same listing.
- Concurrency tests that simulate multiple customers attempting to book the same slot simultaneously.

The final mechanism will be selected based on the actual database schema and booking rules.

The goal is to guarantee that two active reservations cannot occupy overlapping time slots for the same listing.

## 7. Important Edge Cases

The booking lifecycle must eventually handle these scenarios:

| Scenario                                    | Expected behavior                                                                                  |
| ------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Customer closes the payment page            | Hold remains until its expiration or a confirmed payment result.                                   |
| Payment fails                               | Reservation can be cancelled and the hold released.                                                |
| Payment succeeds                            | Reservation becomes confirmed.                                                                     |
| Payment webhook arrives late                | The system must verify the actual payment result before deciding whether the slot can be released. |
| Payment webhook is delivered more than once | Processing must be idempotent; duplicate events must not create duplicate effects.                 |
| Hold expires                                | Reservation becomes expired if payment has not succeeded.                                          |
| Two customers request overlapping slots     | Only one reservation should ultimately be allowed to hold the same time slot.                      |

### Delayed payment confirmation

A particularly important edge case occurs when payment succeeds at the provider, but the webhook arrives after the 15-minute hold expires.

We must not blindly assume that an expired hold means payment failed.

Before implementing automatic expiration and release, we need a safe strategy for reconciling the reservation with the actual payment status. This will be covered in the payment integration and concurrency implementation.

## 8. Scope & Implementation Plan

We will build the booking system incrementally.

### Initial scope

- Search available listings.
- View listing details.
- Create a temporary reservation.
- Apply a 15-minute hold.
- Track reservation and payment statuses separately.
- Confirm reservations after verified successful payment.
- Handle basic cancellation and expiration.
- Exclude active holds and confirmed reservations from availability results.

### Later improvements

- Robust database-level concurrency protection.
- Idempotent webhook processing.
- Safe handling of delayed payment notifications.
- Automated expiration and payment reconciliation.
- Advanced cancellation and refund handling.
- Comprehensive concurrency and failure-recovery tests.

## 9. Design Principles

1. A reservation and a payment are separate domain concepts.
2. A reservation is not confirmed until payment success is verified.
3. A temporary hold lasts 15 minutes.
4. Availability must account for both confirmed reservations and active temporary holds.
5. Availability checks alone do not guarantee protection against double booking.
6. Database-level integrity and concurrency protection will be introduced and tested as the project evolves.
7. The implementation should remain understandable and proportional to the current project scope.

---

**Document status:** Initial design

**Next step:** Review the booking data requirements and translate the lifecycle into a PostgreSQL database design.
