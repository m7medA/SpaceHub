# Engineering Task DB-001: Design and Implement SpaceHub Database Schema

**Project:** SpaceHub  
**Task Type:** Backend / Database Engineering  
**Priority:** High  
**Status:** Ready for Implementation  
**Database:** PostgreSQL  
**ORM:** Prisma  
**Environment:** Node.js + TypeScript

---

## 1. Objective

Design and implement the initial relational database schema for SpaceHub using Prisma ORM and PostgreSQL.

SpaceHub is a two-sided marketplace that connects customers looking for creative and professional spaces with owners who list and manage their spaces.

The database must support:

- User authentication and authorization.
- Space listing management.
- Listing images and custom amenities.
- Weekly operating hours.
- Availability exceptions.
- Hourly reservations.
- Temporary booking holds.
- Multiple payment attempts per reservation.
- Payment provider integration.

The implementation must follow relational database principles, enforce appropriate constraints, and avoid unnecessary complexity.

## 2. Required Models

Implement the following models:

1. User
2. UserToken
3. SpaceListing
4. ListingImage
5. ListingAmenity
6. OperatingHours
7. AvailabilityException
8. Reservation
9. Payment

## 3. Business Requirements

### A. User and Authentication

- A user has first name, last name, email, password hash, role, and timestamps.
- Email must be unique and normalized before storage.
- Passwords must never be stored as plaintext.
- Supported roles:
  - CUSTOMER
  - OWNER
  - ADMIN
- Both CUSTOMER and OWNER can make reservations.
- OWNER can create and manage multiple listings.
- Email verification is required before making a reservation.

### B. User Tokens

Use one reusable token model for different token purposes.

Supported token types:

- EMAIL_VERIFICATION
- PASSWORD_RESET

Requirements:

- Store a hash of the token, not its raw value.
- Every token belongs to one user.
- Tokens have an expiration date.
- Tokens can be consumed or revoked.
- A consumed, revoked, or expired token must not be reusable.

### C. Space Listings

Each listing represents one independently bookable space.

Required information:

- Owner.
- Title.
- Unique slug.
- Description.
- Category.
- Hourly price.
- Currency.
- Capacity.
- City.
- Area.
- Full address.
- Latitude and longitude.
- Listing status.
- Creation and update timestamps.

Supported categories:

- PHOTOGRAPHY_STUDIO
- PODCAST_STUDIO
- CONTENT_CREATION_STUDIO
- MEETING_ROOM

Supported listing statuses:

- DRAFT
- PUBLISHED
- PAUSED

Additional requirements:

- An owner can create multiple listings.
- A listing belongs to exactly one owner.
- Each listing has one category.
- Owners can add custom amenities.
- Owners can configure a minimum booking duration, with a system minimum of one hour.
- There is no fixed system maximum booking duration.
- A listing cannot be published without at least one image.
- A published listing must have one primary image.
- Location information is visible on the listing details page.

### D. Listing Images

A listing can have multiple images.

Each image must contain:

- Listing reference.
- Image URL or storage key.
- Primary image indicator.
- Display order.
- Creation timestamp.

Requirements:

- An image belongs to one listing.
- A listing can have only one primary image.
- Display order cannot be negative.
- The application must ensure a listing has an image before publishing it.

### E. Operating Hours

Owners configure recurring weekly operating hours.

Example:

- Sunday: 12:00–20:00
- Monday: 12:00–20:00
- Tuesday: 12:00–20:00
- Wednesday: 12:00–20:00
- Thursday: 12:00–20:00
- Friday: Closed
- Saturday: Closed

Requirements:

- Operating hours belong to a listing.
- A listing can have multiple operating periods on the same day.
- Days without operating-hour records are considered closed.
- Store the day of the week and opening/closing times.
- Validate that the opening time is earlier than the closing time.
- Prevent overlapping operating periods for the same listing and day.

Use Sunday = 0 through Saturday = 6.

### F. Availability Exceptions

Owners can configure exceptional unavailable periods using a calendar.

Examples:

- Close a listing for an entire day.
- Close a listing for multiple consecutive days.
- Close a listing for a specific time range within a day.

Each exception must contain:

- Listing reference.
- Start date and time.
- End date and time.
- Optional reason.
- Creation and update timestamps.

Requirements:

- An exception belongs to one listing.
- Start must be earlier than end.
- Exceptions represent unavailable periods.
- The initial implementation does not need to support changing the regular operating schedule for a specific date.

### G. Reservations

Customers can select a listing and a desired booking date range.

The system must:

- Create a temporary reservation when the customer starts the booking process.
- Give the customer 15 minutes to complete payment.
- Allow payment retries while the reservation remains eligible for payment.
- Release the temporary reservation when it expires, provided payment has not succeeded.
- Confirm the reservation only after receiving a verified payment result.

Required reservation information:

- Customer reference.
- Listing reference.
- Start date and time.
- End date and time.
- Total calculated operating hours.
- Hourly price snapshot at booking time.
- Total price snapshot.
- Currency.
- Reservation status.
- Hold expiration timestamp.
- Creation and update timestamps.

Supported reservation statuses:

- PENDING_PAYMENT
- CONFIRMED
- CANCELLED
- EXPIRED

Business rules:

- Start time must be earlier than end time.
- Duration must be greater than zero.
- The minimum booking duration is controlled by the listing configuration, with a system minimum of one hour.
- There is no fixed system maximum duration.
- Calculate billable hours using the listing's operating hours and applicable availability exceptions.
- Closed days and unavailable periods must not be counted as operating hours.
- Preserve the agreed hourly price and total price even if the owner changes the listing price later.
- A confirmed reservation must not expire because its original hold expiration timestamp has passed.
- Customers request cancellation of confirmed reservations by contacting the owner. Automatic cancellation policies and free-cancellation windows are out of scope for this version.

**Important:** Do not assume that a simple availability check followed by an insert guarantees protection against concurrent bookings. Document this as a separate engineering concern for the booking implementation.

### H. Payments

A reservation can have multiple payment attempts.

Required payment information:

- Reservation reference.
- Payment provider.
- Checkout Session ID.
- Provider Payment ID.
- Payment status.
- Amount.
- Currency.
- Creation and update timestamps.

Supported payment statuses:

- PENDING
- SUCCEEDED
- FAILED
- EXPIRED

Supported payment providers initially:

- STRIPE

Business rules:

- Each payment attempt belongs to one reservation.
- Each checkout session must have a unique identifier within its provider.
- Provider payment identifiers must not be duplicated within the same provider.
- Provider Payment ID can be absent if the provider has not created a payment object yet.
- Amount must be greater than zero.
- Currency must be stored with the amount.
- A failed payment attempt does not automatically cancel the reservation.
- A customer can create another payment attempt while the reservation is still eligible for payment.
- A verified successful payment must trigger reservation confirmation.
- Payment and reservation statuses must remain separate.

## 4. Relationships to Implement

- User 1:N UserToken
- User 1:N SpaceListing
- User 1:N Reservation
- SpaceListing 1:N ListingImage
- SpaceListing 1:N ListingAmenity
- SpaceListing 1:N OperatingHours
- SpaceListing 1:N AvailabilityException
- SpaceListing 1:N Reservation
- Reservation 1:N Payment

Use appropriate foreign keys and define deletion behavior deliberately.

## 5. Database Constraints and Indexes

Implement appropriate:

- Primary keys.
- Foreign keys.
- Unique constraints.
- Not-null constraints.
- Check constraints where supported.
- Indexes for common lookup and filtering operations.

At minimum, consider:

- Unique normalized user email.
- Unique listing slug.
- Unique token hash.
- Unique payment session identifier per provider.
- Unique provider payment identifier per provider when present.
- Positive listing price.
- Positive listing capacity.
- Positive reservation duration.
- Positive payment amount.
- Valid reservation date range.
- Valid availability exception date range.
- Valid operating hours.
- Unique amenity name per listing after normalization.
- At most one primary image per listing.

Do not add arbitrary indexes without a query-related reason.

## 6. Technical Requirements

- Use Prisma ORM with PostgreSQL.
- Use UUID primary keys.
- Use appropriate PostgreSQL native types.
- Use precise numeric types for financial values.
- Use timezone-aware timestamps for actual reservation dates.
- Use TIME for recurring operating hours.
- Use enums for the agreed fixed status and category values.
- Use explicit relation fields and foreign-key scalar fields.
- Keep the schema normalized without introducing unnecessary models.
- Do not implement Redis, microservices, or other infrastructure unrelated to this task.

## 7. Deliverables

Submit the following:

1. A complete Prisma schema.
2. A successful Prisma schema validation.
3. A database migration generated from the schema.
4. A successful migration against the development database.
5. A short explanation of every model and its relationships.
6. A short explanation of important constraints and indexes.
7. A list of any decisions or limitations that still need clarification.

## 8. Acceptance Criteria

The task is considered complete when:

- All required models are implemented.
- All required relationships work correctly.
- The schema validates successfully.
- The migration creates the expected PostgreSQL tables, enums, foreign keys, and indexes.
- The database enforces the required uniqueness and row-level constraints.
- No unnecessary duplicate data structures have been introduced.
- The developer can explain why each field and relationship exists.
- Any constraint that cannot be represented directly in Prisma is identified rather than silently ignored.

## 9. Out of Scope

Do not implement the following as part of this task:

- Payment processing logic.
- Stripe webhook handlers.
- Refund processing.
- Automated cancellation policies.
- Review and rating system.
- AI-powered search.
- Advanced booking concurrency protection.

These will be handled in separate engineering tasks.

---

**Expected result:** A maintainable initial database schema that supports the SpaceHub MVP and provides a solid foundation for implementing the backend APIs.
