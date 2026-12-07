# SpaceHub — Domain Model

**Status:** Initial Draft  
**Version:** 0.1  
**Market:** Egypt — Cairo and Giza  
**Initial Vertical:** Creative & Professional Spaces

---

## 1. Domain Overview

SpaceHub is a two-sided marketplace connecting customers who want to book creative and professional spaces with owners who list and manage those spaces.

The core domain revolves around:

- Users
- Space Listings
- Categories
- Availability
- Reservations
- Payments

The initial model intentionally treats each independently bookable space as a separate listing.

A listing represents one complete bookable unit. The platform does not require owners to divide a physical location into smaller resources.

### Example

An owner has three independently bookable spaces:

- Photography Studio A
- Photography Studio B
- Podcast Studio

Each space is created as a separate listing with its own:

- Description and images.
- Location and facilities.
- Hourly pricing.
- Availability.
- Reservations.

---

## 2. Domain Actors

### Customer

A user who searches for spaces and makes reservations.

Responsibilities:

- Browse available listings.
- Search and filter spaces.
- View listing details.
- Select a booking period.
- Create reservations.
- Complete payments.
- View and manage their reservations.

### Owner

A user who lists and manages bookable spaces.

Responsibilities:

- Create and manage listings.
- Upload listing images.
- Configure pricing.
- Manage availability.
- View incoming reservations.
- Manage reservations according to platform policies.

An owner can manage multiple listings.

### Admin

A platform administrator responsible for platform operations.

Responsibilities:

- Manage users.
- Review and moderate listings.
- Handle reported content.
- Monitor reservations and payments.
- Perform administrative actions.

---

## 3. Core Domain Entities

### 3.1 User

Represents an account registered on the platform.

Initial attributes:

- id
- firstName
- lastName
- email
- passwordHash
- phone
- role
- status
- createdAt
- updatedAt

Initial roles:

- CUSTOMER
- OWNER
- ADMIN

Business rules:

- Email addresses must be unique.
- Passwords must be securely hashed.
- Role-based permissions must be enforced on the server.
- An owner can create and manage multiple listings.
- A customer can create multiple reservations.

### 3.2 SpaceListing

Represents one independently bookable space.

Initial attributes:

- id
- ownerId
- categoryId
- title
- description
- address
- city
- area
- latitude
- longitude
- hourlyPrice
- currency
- capacity
- status
- createdAt
- updatedAt

Possible listing statuses:

- DRAFT
- PUBLISHED
- UNPUBLISHED
- SUSPENDED

Business rules:

- Every listing belongs to exactly one owner.
- An owner can have multiple listings.
- Only published listings are publicly discoverable.
- Only the listing owner or an authorized administrator can manage a listing.
- Each listing has its own pricing and availability.
- A listing represents the entire independently bookable space.

### 3.3 Category

Represents the type of space.

Initial categories:

- PHOTOGRAPHY_STUDIO
- PODCAST_STUDIO
- CONTENT_CREATION_STUDIO
- MEETING_ROOM

Initial attributes:

- id
- name
- slug
- description
- isActive

Business rules:

- Each listing belongs to one category.
- Categories should be manageable without changing the core booking model.
- New categories may be introduced as the marketplace expands.

### 3.4 ListingImage

Represents an image associated with a space listing.

Initial attributes:

- id
- listingId
- imageUrl
- displayOrder
- createdAt

Business rules:

- A listing can have multiple images.
- Every image belongs to one listing.
- Only authorized users can add, update, or remove listing images.

### 3.5 Availability

Represents the periods during which a listing can be booked.

Initial attributes:

- id
- listingId
- dayOfWeek
- startTime
- endTime
- isAvailable
- createdAt
- updatedAt

The initial availability model is based on recurring weekly schedules, with the possibility of adding date-specific exceptions and blocked periods.

Business rules:

- Availability belongs to one listing.
- The owner can configure the listing's available hours.
- A requested booking period must fall within the listing's valid availability.
- Existing reservations must be considered when calculating available periods.
- Availability must be validated on the server.

### 3.6 Reservation

Represents a customer's booking of a specific listing.

Initial attributes:

- id
- customerId
- listingId
- startAt
- endAt
- totalPrice
- currency
- status
- expiresAt
- createdAt
- updatedAt

Initial reservation statuses:

- PENDING
- CONFIRMED
- CANCELLED
- EXPIRED
- COMPLETED

Business rules:

- Every reservation belongs to one customer.
- Every reservation targets one listing.
- The end time must be later than the start time.
- The requested period must satisfy the listing's availability rules.
- The server calculates the final price.
- Conflicting active reservations must not overlap.
- Reservation creation must be safe under concurrent requests.
- Expired pending reservations must not block availability indefinitely.

### 3.7 Payment

Represents a payment attempt associated with a reservation.

Initial attributes:

- id
- reservationId
- provider
- providerPaymentId
- amount
- currency
- status
- paidAt
- createdAt
- updatedAt

Initial payment statuses:

- PENDING
- SUCCEEDED
- FAILED
- EXPIRED
- REFUNDED

Business rules:

- A payment belongs to one reservation.
- Payment status is managed independently from reservation status.
- Payment amounts must be calculated and verified on the server.
- Payment provider notifications must be verified before updating payment records.
- Duplicate webhook events must not cause duplicate financial operations.
- A successful payment must not automatically override invalid reservation state.

---

## 4. Entity Relationships

Initial relationships:

- User (Owner) 1 → N SpaceListing
- User (Customer) 1 → N Reservation
- Category 1 → N SpaceListing
- SpaceListing 1 → N ListingImage
- SpaceListing 1 → N Availability
- SpaceListing 1 → N Reservation
- Reservation 1 → N Payment Attempts

A user may act as a customer and an owner, subject to the final account and authorization design.

### Simplified Domain Diagram

```mermaid
erDiagram
    USER ||--o{ SPACE_LISTING : owns
    USER ||--o{ RESERVATION : creates
    CATEGORY ||--o{ SPACE_LISTING : classifies
    SPACE_LISTING ||--o{ LISTING_IMAGE : contains
    SPACE_LISTING ||--o{ AVAILABILITY : defines
    SPACE_LISTING ||--o{ RESERVATION : receives
    RESERVATION ||--o{ PAYMENT : has

    USER {
        uuid id PK
        string email UK
        string passwordHash
        string role
        string status
    }

    CATEGORY {
        uuid id PK
        string name
        string slug UK
    }

    SPACE_LISTING {
        uuid id PK
        uuid ownerId FK
        uuid categoryId FK
        string title
        decimal hourlyPrice
        string status
    }

    LISTING_IMAGE {
        uuid id PK
        uuid listingId FK
        string imageUrl
        int displayOrder
    }

    AVAILABILITY {
        uuid id PK
        uuid listingId FK
        int dayOfWeek
        time startTime
        time endTime
    }

    RESERVATION {
        uuid id PK
        uuid customerId FK
        uuid listingId FK
        datetime startAt
        datetime endAt
        decimal totalPrice
        string status
    }

    PAYMENT {
        uuid id PK
        uuid reservationId FK
        string providerPaymentId
        decimal amount
        string status
    }
```

---

## 5. Core Business Workflows

### 5.1 Listing Creation

1. An owner creates an account.
2. The owner creates a new listing.
3. The owner selects a category.
4. The owner provides listing details.
5. The owner uploads images.
6. The owner configures hourly pricing.
7. The owner configures availability.
8. The listing is published after satisfying platform requirements.

### 5.2 Booking Flow

1. A customer searches for spaces.
2. The customer selects a listing.
3. The customer chooses a start and end time.
4. The backend validates availability.
5. The backend calculates the total price.
6. The system creates a temporary reservation hold.
7. The customer proceeds to payment.
8. The payment provider processes the payment.
9. The backend verifies the payment notification.
10. The reservation is confirmed after successful payment and final consistency checks.

### 5.3 Payment Failure

1. The payment attempt fails or expires.
2. The payment status is updated.
3. The reservation remains unconfirmed.
4. The reservation hold is released according to its expiration and payment state.
5. The customer can retry when the business rules allow it.

---

## 6. Important Domain Constraints

The following constraints are critical to the correctness of the system:

### Booking Conflicts

Two active reservations must not occupy overlapping periods for the same listing.

The implementation must account for concurrent booking requests, not just sequential availability checks.

### Reservation Expiration

Temporary reservation holds must expire safely.

An expired reservation should no longer prevent another customer from booking the same period.

### Payment Consistency

A reservation must not be confirmed based only on a frontend redirect or client-side response.

Payment confirmation must rely on verified provider notifications and valid reservation state.

### Ownership

Owners must only modify listings and reservations they are authorized to manage.

Customers must only access their own reservation data, except for explicitly public information.

### Pricing

Prices must be calculated and validated by the backend.

Client-submitted totals must never be trusted.

---

## 7. Initial Scope Boundaries

The initial domain model intentionally excludes:

- Multiple independently bookable resources inside one listing.
- Daily or overnight rental models.
- Subscriptions and memberships.
- Dynamic pricing.
- Multi-owner listing management.
- Advanced refund workflows.
- Reviews and ratings.

These capabilities may be introduced after validating the initial product.

---

## 8. Open Design Decisions

The following decisions require further analysis before database implementation:

1. Whether users can have multiple roles under one account or must switch account types.
2. Whether availability uses recurring weekly schedules, date-specific slots, or a combination.
3. How temporary reservation holds interact with payment expiration and delayed webhooks.
4. Whether each reservation supports multiple payment attempts.
5. How cancellations, refunds, and owner policies affect reservation state.
6. Which payment provider supports the intended marketplace and payout model in Egypt.
7. How listing location and address data should be modeled.
8. Whether owners require listing verification before publication.

These decisions must be validated against concrete use cases and technical constraints.

---

## 9. Design Principles

- Model real business concepts rather than database tables alone.
- Keep each independently bookable space as a separate listing.
- Keep reservation and payment lifecycles separate.
- Enforce critical business rules on the backend.
- Protect data consistency under concurrent operations.
- Prefer simple designs that solve verified requirements.
- Keep the domain extensible without prematurely introducing unnecessary abstractions.

**This document is an initial domain model, not a finalized database schema.**
