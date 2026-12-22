# SpaceHub

**A Creative & Professional Space Booking Marketplace**

> Project status: Planning  
> Initial market: Egypt — Cairo and Giza  
> Primary objective: Build a production-minded software product while demonstrating strong software engineering skills and effective AI-assisted development.

---

## 1. Product Overview

SpaceHub is a two-sided marketplace that connects customers looking to rent creative and professional spaces with space owners who want to list and manage their properties.

Customers can discover, compare, and book spaces based on their needs, location, availability, and budget.

Space owners can manage their listings, pricing, availability, and reservations through a dedicated management experience.

The initial product focuses on creative and professional spaces in Cairo and Giza, with an architecture that can support additional space categories in the future.

## 2. Problem Statement

Finding and booking creative or professional spaces can be a fragmented experience.

Customers often need to search across social media pages, individual websites, and direct communication channels to:

- Discover suitable spaces.
- Compare prices, facilities, and locations.
- Confirm availability.
- Understand booking conditions.
- Complete a reservation.

Space owners may also lack a centralized system to:

- Showcase their spaces.
- Manage availability and pricing.
- Receive and organize reservations.
- Track booking and payment statuses.
- Manage their business operations.

SpaceHub aims to bring these activities into one consistent booking experience.

## 3. Product Vision

Build a unified platform that makes discovering and booking creative and professional spaces easier for customers and gives owners practical tools to manage their businesses.

The long-term vision is to expand beyond the initial market and support multiple categories of bookable spaces without compromising the booking experience or requiring a complete redesign of the core system.

## 4. Initial Market & Target Audience

### Geographic Scope

- Country: Egypt.
- Initial cities: Cairo and Giza.

### Initial Space Categories

- Photography studios.
- Podcast studios.
- Content creation studios.
- Meeting rooms.

### User Types

**Customers**

- Individuals.
- Freelancers.
- Content creators.
- Small businesses.
- Teams looking for professional spaces.

**Space Owners**

- Independent studio owners.
- Businesses operating multiple spaces.
- Professional workspace providers.

**Platform Administrators**

- Manage users and listings.
- Review reported content.
- Monitor reservations and platform activity.
- Handle operational issues.

## 5. Core Value Proposition

### For Customers

- Discover spaces through a centralized marketplace.
- Search and filter by location, category, price, facilities, and availability.
- Compare available options.
- Book spaces through a structured reservation process.
- Pay online through a supported payment provider.

### For Space Owners

- Create and manage space listings.
- Upload images and provide detailed information.
- Configure pricing and availability.
- Manage reservations.
- Track reservation and payment statuses.

### Competitive Differentiation

SpaceHub will focus on two complementary capabilities:

1. **AI-Powered Discovery:** Help customers express their needs naturally and translate them into useful search criteria.
2. **Owner Management:** Provide owners with practical tools for managing listings, availability, pricing, and reservations.

AI should improve existing product capabilities rather than replace deterministic business logic.

## 6. MVP Scope

The first release will focus on delivering a complete booking experience for the initial market.

### 6.1 Authentication & User Management

- Customer registration and login.
- Owner registration and login.
- Secure authentication.
- Role-based authorization.
- User profile management.

### 6.2 Space Listings

- Create, update, and delete listings.
- Upload and manage space images.
- Define category and description.
- Specify location and facilities.
- Configure pricing.
- Publish or unpublish listings.
- Admin moderation where required.

### 6.3 Search & Discovery

- Browse published spaces.
- Filter by category.
- Filter by location.
- Filter by price.
- Filter by facilities.
- Search by availability.
- Pagination and sorting.

### 6.4 Availability & Pricing

- Configure available booking periods.
- Define hourly pricing.
- Support different booking durations.
- Prevent overlapping confirmed reservations.
- Handle temporary booking holds and expiration.

### 6.5 Booking Engine

- Select a space and booking period.
- Validate availability on the server.
- Calculate booking prices on the server.
- Create reservation records.
- Manage reservation lifecycle.
- Handle booking expiration and cancellation.
- Prevent double booking under concurrent requests.

### 6.6 Payments

- Integrate a suitable online payment provider.
- Support checkout sessions.
- Verify payment notifications through signed webhooks.
- Handle duplicate webhook events safely.
- Keep payment status separate from reservation status.
- Handle failed, expired, and successful payments.

**Payment provider selection is subject to validating business eligibility, supported countries, marketplace payment capabilities, and payout requirements.** Previous Stripe experience is useful, but it does not automatically establish that Stripe Connect or the required marketplace payment flow is available for this business model in Egypt.

### 6.7 Owner Dashboard

- Manage listings.
- Manage availability.
- View incoming reservations.
- View reservation details.
- Track reservation and payment statuses.
- Manage cancellations where permitted.

### 6.8 AI-Powered Discovery

Introduce an AI-assisted search experience after the conventional search functionality is reliable.

Example customer request:

"I need a photography studio in New Cairo for three hours this Friday, with professional lighting, under EGP 2,000."

The AI component should:

1. Interpret the customer's request.
2. Extract structured search criteria.
3. Validate and normalize the extracted values.
4. Pass the criteria to the regular search service.
5. Return matching spaces based on actual database results.

The AI must never invent availability, prices, or booking confirmations.

The backend remains responsible for validating and executing all business operations.

---

## 7. Booking Model — Initial Direction

The initial booking model will support hourly reservations.

A customer selects:

- A bookable space or resource.
- A start time.
- An end time.

The backend validates the requested period against availability and existing reservations.

The system must handle concurrent booking attempts safely.

### Important Domain Distinction

The initial domain model will distinguish between:

- **Space:** The property or listing displayed on the marketplace.
- **Resource:** The actual unit that can be reserved.
- **Availability:** The periods during which a resource can be booked.
- **Reservation:** A customer's request to reserve a resource.
- **Payment:** The financial transaction associated with a reservation.

This distinction will be validated against real use cases before finalizing the database schema.

---

## 8. Out of Scope for the Initial MVP

The following capabilities are intentionally deferred:

- Expansion to all space categories.
- Native mobile applications.
- Advanced dynamic pricing.
- Subscriptions and membership plans.
- Loyalty and reward systems.
- Advanced analytics and business intelligence.
- AI-powered owner assistant.
- Automated refunds beyond the initial supported cancellation flow.
- Microservices architecture.

These features may be considered after validating the initial product.

## 9. Technical Direction

The initial technical stack:

| Layer             | Technology                      |
| ----------------- | ------------------------------- |
| Backend Runtime   | Node.js                         |
| Backend Framework | Express                         |
| Language          | TypeScript                      |
| Database          | PostgreSQL                      |
| ORM               | Prisma                          |
| Validation        | Zod                             |
| Automated Testing | Vitest                          |
| API Testing       | Supertest                       |
| Frontend          | Next.js                         |
| AI Integration    | LLM API with structured outputs |
| Payments          | Provider to be validated        |

### Architectural Principles

- Start with a modular monolith.
- Keep business logic independent of HTTP handlers.
- Separate domain rules from infrastructure concerns.
- Validate all external input.
- Enforce authorization on the server.
- Use database transactions where consistency requires them.
- Design booking operations to handle concurrency.
- Make payment processing resilient to retries and duplicate events.
- Avoid unnecessary abstractions and infrastructure.

The architecture should evolve in response to real requirements rather than speculative future scale.

## 10. Engineering Quality Requirements

The project should demonstrate practical software engineering practices.

### Code Quality

- Type-safe implementation.
- Clear module boundaries.
- Consistent error handling.
- Maintainable naming and structure.
- Environment-based configuration.
- Secure handling of secrets.

### Testing

- Unit tests for business rules.
- Integration tests for API endpoints.
- Database-backed tests for critical operations.
- Authentication and authorization tests.
- Booking conflict and concurrency tests.
- Payment webhook tests.
- End-to-end tests for the main booking flow.

### Security

- Secure password handling.
- Authentication and authorization.
- Input validation.
- Ownership checks for protected resources.
- Rate limiting where appropriate.
- Secure payment webhook verification.
- Protection against common API vulnerabilities.

### Reliability

- Database constraints where appropriate.
- Safe transaction handling.
- Idempotent payment event processing.
- Consistent reservation and payment state transitions.
- Logging and error monitoring.

## 11. AI-Assisted Development Strategy

AI-assisted development is a core part of the engineering process.

The project will be developed using an AI Coding Assistant through the terminal.

The workflow will include:

1. Defining engineering tasks and requirements.
2. Asking AI to explore implementation alternatives.
3. Evaluating generated solutions.
4. Selecting and adapting the most appropriate approach.
5. Reviewing generated code and identifying potential issues.
6. Writing and executing tests.
7. Reviewing edge cases and failure scenarios.
8. Documenting significant technical decisions.

AI-generated code must be understood, reviewed, tested, and modified when necessary.

The goal is not to maximize generated code, but to demonstrate effective engineering judgment while using AI as a development tool.

## 12. Development Milestones

### Milestone 1 — Product & Domain Foundation

- Finalize product requirements.
- Define user journeys.
- Identify domain entities and relationships.
- Document business rules.
- Design the initial database schema.

### Milestone 2 — Backend Foundation

- Initialize Express and TypeScript.
- Configure PostgreSQL and Prisma.
- Establish project structure.
- Implement validation and error handling.
- Configure automated testing.

### Milestone 3 — Users & Listings

- Authentication.
- Authorization.
- User profiles.
- Space and resource management.

### Milestone 4 — Search & Availability

- Search and filtering.
- Availability management.
- Pricing rules.
- Resource scheduling.

### Milestone 5 — Booking Engine

- Reservation lifecycle.
- Booking holds and expiration.
- Transaction safety.
- Concurrency protection.
- Booking tests.

### Milestone 6 — Payments

- Payment provider validation.
- Checkout integration.
- Webhook processing.
- Payment state management.
- Failure and retry handling.

### Milestone 7 — Frontend & Owner Experience

- Customer discovery experience.
- Booking interface.
- Owner dashboard.
- Reservation management.

### Milestone 8 — AI Discovery

- Natural language input.
- Structured search extraction.
- Search integration.
- Validation and fallback behavior.

### Milestone 9 — Production Readiness

- Security review.
- Integration and end-to-end testing.
- Logging and monitoring.
- Deployment.
- Documentation.

---

## 13. Success Criteria

### Product Success

- Customers can discover suitable spaces.
- Customers can complete a valid reservation.
- Owners can manage listings and availability.
- The platform can process payments reliably through the selected provider.
- AI-assisted search returns results grounded in actual listings and availability.

### Engineering Success

- Booking conflicts are prevented under concurrent requests.
- Critical business rules are covered by automated tests.
- Payment webhooks handle duplicate delivery safely.
- User permissions are enforced consistently.
- The application can be deployed and operated with documented configuration.

### AI-Assisted Development Success

- Meaningful AI-assisted implementation is documented.
- Important engineering decisions have clear reasoning.
- AI-generated code is reviewed and tested.
- The Git history reflects real development work.
- The developer can explain the architecture, trade-offs, and failure handling.

---

## 14. Project Ownership & Submission Readiness

SpaceHub is intended to be an independently owned project.

Before submission to any external evaluation program:

- Confirm that all code and assets in the repository can legally be shared.
- Ensure no client-owned code or confidential information is included.
- Review the evaluator's current eligibility and submission requirements.
- Provide a working repository with meaningful documentation.
- Demonstrate the actual development workflow and engineering decisions.

Alignerr acceptance is a target, not a guaranteed outcome.

---

## 15. Guiding Principle

Build a focused product with real functionality and meaningful engineering challenges.

Prioritize correctness, maintainability, security, and understanding over unnecessary complexity.

Expand the product only when the existing foundation supports it.
