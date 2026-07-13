# Requirements Document

## Introduction

The Premium Course Purchase System enables TypingHub users to purchase typing courses for government exam preparation with time-bound validity periods. The system implements a complete purchase workflow including payment processing (initially using a mock payment service), course access control based on purchase status and expiry dates, user purchase history dashboard, and comprehensive administrative controls for purchase management.

This feature extends the existing TypingHub platform which currently has JWT authentication, course catalog display, user models with basic fields, and mock payment service infrastructure.

## Glossary

- **System**: The Premium Course Purchase System
- **Payment_Processor**: The mock payment service that simulates payment transactions
- **Course_Access_Controller**: The middleware that verifies user permissions to access course content
- **Purchase_Manager**: The backend service that handles purchase creation, storage, and retrieval
- **User_Dashboard**: The frontend interface displaying purchased courses and their status
- **Admin_Panel**: The administrative interface for managing purchases and user access
- **Validity_Period**: The time duration from purchase date during which a course remains accessible
- **Expiry_Date**: The calculated date when a course's validity period ends
- **Purchase_Record**: A database document containing course purchase details, dates, and status
- **Active_Purchase**: A purchase record where the current date is before the expiry date
- **Expired_Purchase**: A purchase record where the current date is after the expiry date
- **Course_Catalog**: The collection of available typing courses with pricing and metadata
- **Transaction_ID**: A unique identifier generated for each payment transaction

## Requirements

### Requirement 1: Course Pricing and Validity Configuration

**User Story:** As a platform administrator, I want courses to have defined prices and validity periods, so that the system can enforce time-bound access control.

#### Acceptance Criteria

1. THE System SHALL store Individual Exam Mock Courses with a price of ₹79 and a validity period of 6 months
2. THE System SHALL store Complete Typing Course with a price of ₹199 and a validity period of 1 year
3. THE System SHALL store All Access Pass with a price of ₹299 and a validity period of 1 year
4. WHEN a course definition is updated, THE System SHALL validate that the price is a positive number
5. WHEN a course definition is updated, THE System SHALL validate that the validity period is a positive integer representing months

### Requirement 2: Landing Page Purchase Interface

**User Story:** As a prospective customer, I want to see course prices with validity information and purchase buttons on the landing page, so that I can quickly understand the offering and initiate purchase.

#### Acceptance Criteria

1. THE System SHALL display the correct price for each course in the pricing section
2. THE System SHALL display the validity period for each course (6 months or 1 year)
3. THE System SHALL render an "Enroll Now" or "Buy Now" button for every course displayed
4. WHEN a user clicks a purchase button, THE System SHALL redirect to the payment interface
5. IF the user is not authenticated, THEN THE System SHALL display the authentication modal before proceeding to payment

### Requirement 3: Mock Payment Processing

**User Story:** As a user, I want to complete course purchases using a mock payment system, so that I can access premium courses during the development phase.

#### Acceptance Criteria

1. WHEN a user submits payment details, THE Payment_Processor SHALL validate the payment information
2. WHEN payment validation succeeds, THE Payment_Processor SHALL generate a unique Transaction_ID
3. WHEN payment is processed successfully, THE Payment_Processor SHALL return a success response with the Transaction_ID
4. IF payment validation fails, THEN THE Payment_Processor SHALL return an error message describing the validation failure
5. THE Payment_Processor SHALL simulate a network delay between 1500ms and 3000ms to mimic real payment processing
6. WHEN a payment is completed, THE System SHALL create a Purchase_Record in MongoDB with the user ID, course ID, Transaction_ID, purchase date, and calculated Expiry_Date

### Requirement 4: Purchase Record Storage

**User Story:** As the system, I want to persistently store purchase records with all necessary details, so that course access can be verified and managed.

#### Acceptance Criteria

1. WHEN a purchase is successful, THE Purchase_Manager SHALL create a Purchase_Record in the database
2. THE Purchase_Record SHALL contain the user ID referencing the authenticated user
3. THE Purchase_Record SHALL contain the course ID referencing the purchased course
4. THE Purchase_Record SHALL contain the Transaction_ID from the Payment_Processor
5. THE Purchase_Record SHALL contain the purchase date as the current timestamp
6. WHEN storing a Purchase_Record, THE Purchase_Manager SHALL calculate the Expiry_Date by adding the course's validity period to the purchase date
7. THE Purchase_Record SHALL contain the calculated Expiry_Date
8. THE Purchase_Record SHALL contain a status field initialized to "active"
9. THE System SHALL create a unique index on the combination of user ID and course ID to prevent duplicate active purchases

### Requirement 5: Instant Course Unlocking

**User Story:** As a user, I want immediate access to the course after successful payment, so that I can start learning without delay.

#### Acceptance Criteria

1. WHEN a payment succeeds, THE System SHALL add the course ID to the user's purchasedCourses array
2. WHEN a payment succeeds, THE System SHALL update the user's stats to reflect the new purchase count
3. WHEN the course is unlocked, THE System SHALL redirect the user to the course content page
4. THE System SHALL complete the unlock operation within 2 seconds of payment confirmation
5. IF the unlock operation fails, THEN THE System SHALL log the error and display a support contact message to the user

### Requirement 6: Course Access Control Middleware

**User Story:** As the system, I want to verify course access before serving premium content, so that only users with valid purchases can access paid courses.

#### Acceptance Criteria

1. WHEN a user requests access to a premium course, THE Course_Access_Controller SHALL verify the user is authenticated
2. WHEN verifying course access, THE Course_Access_Controller SHALL query the database for an Active_Purchase matching the user ID and course ID
3. WHEN verifying course access, THE Course_Access_Controller SHALL compare the current date with the Purchase_Record Expiry_Date
4. IF an Active_Purchase exists with an Expiry_Date after the current date, THEN THE Course_Access_Controller SHALL allow access
5. IF no Active_Purchase exists, THEN THE Course_Access_Controller SHALL deny access and return a 403 status code
6. IF an Active_Purchase exists but the Expiry_Date is before the current date, THEN THE Course_Access_Controller SHALL deny access and return a 403 status code with an "expired" indicator

### Requirement 7: Expired Course Handling

**User Story:** As a user with an expired course, I want to see that my access has expired and have the option to renew, so that I can continue learning.

#### Acceptance Criteria

1. WHEN a user accesses an expired course page, THE System SHALL display a lock icon or overlay indicating expired status
2. WHEN a user accesses an expired course page, THE System SHALL display a "Renew Plan" button
3. WHEN a user clicks the "Renew Plan" button, THE System SHALL redirect to the purchase flow for that course
4. THE System SHALL update the Purchase_Record status to "expired" when the Expiry_Date passes
5. WHEN a user renews an expired course, THE System SHALL create a new Purchase_Record with a new purchase date and Expiry_Date

### Requirement 8: User Purchases Dashboard

**User Story:** As a user, I want to view all my purchased courses with their status and validity information, so that I can track my learning investments.

#### Acceptance Criteria

1. THE User_Dashboard SHALL display a list of all Purchase_Records for the authenticated user
2. FOR EACH Purchase_Record, THE User_Dashboard SHALL display the course name
3. FOR EACH Purchase_Record, THE User_Dashboard SHALL display the purchase date in a readable format (DD/MM/YYYY)
4. FOR EACH Purchase_Record, THE User_Dashboard SHALL display the Expiry_Date in a readable format (DD/MM/YYYY)
5. FOR EACH Active_Purchase, THE User_Dashboard SHALL calculate and display the remaining validity in days (e.g., "45 days left")
6. FOR EACH Purchase_Record, THE User_Dashboard SHALL display the status as either "Active" or "Expired"
7. WHEN displaying Active_Purchase records, THE User_Dashboard SHALL use a green status indicator
8. WHEN displaying Expired_Purchase records, THE User_Dashboard SHALL use a red status indicator
9. THE User_Dashboard SHALL sort purchases by purchase date in descending order (newest first)

### Requirement 9: Purchase Validity Calculation

**User Story:** As the system, I want to accurately calculate remaining validity for active purchases, so that users see correct information.

#### Acceptance Criteria

1. WHEN calculating remaining validity, THE System SHALL compute the difference between the Expiry_Date and the current date
2. THE System SHALL express the remaining validity as a whole number of days
3. IF the remaining validity is less than 1 day, THEN THE System SHALL display "Expires today"
4. IF the remaining validity is negative, THEN THE System SHALL display "Expired" instead of a negative number
5. WHEN displaying remaining validity, THE System SHALL use singular "day" for 1 day and plural "days" for all other values

### Requirement 10: Admin View All Purchases

**User Story:** As an administrator, I want to view all purchases across all users, so that I can monitor platform revenue and usage.

#### Acceptance Criteria

1. THE Admin_Panel SHALL display a paginated list of all Purchase_Records from all users
2. FOR EACH Purchase_Record, THE Admin_Panel SHALL display the user's name and email
3. FOR EACH Purchase_Record, THE Admin_Panel SHALL display the course name
4. FOR EACH Purchase_Record, THE Admin_Panel SHALL display the purchase date
5. FOR EACH Purchase_Record, THE Admin_Panel SHALL display the Expiry_Date
6. FOR EACH Purchase_Record, THE Admin_Panel SHALL display the current status (Active or Expired)
7. THE Admin_Panel SHALL provide filtering options by course, status, and date range
8. THE Admin_Panel SHALL provide sorting options by purchase date, expiry date, and user name
9. THE Admin_Panel SHALL display the total count of purchases and total revenue
10. THE Admin_Panel SHALL support exporting purchase data to CSV format

### Requirement 11: Admin Extend Validity

**User Story:** As an administrator, I want to extend the validity period for specific users, so that I can provide customer support and resolve access issues.

#### Acceptance Criteria

1. WHEN an administrator selects a Purchase_Record, THE Admin_Panel SHALL display an "Extend Validity" action button
2. WHEN an administrator clicks "Extend Validity", THE Admin_Panel SHALL display a form to specify the extension duration in months
3. WHEN an administrator submits the extension, THE System SHALL validate that the extension duration is a positive integer
4. WHEN the extension is valid, THE System SHALL add the specified months to the current Expiry_Date
5. WHEN the extension is applied, THE System SHALL update the Purchase_Record with the new Expiry_Date
6. IF the Purchase_Record status is "expired", THEN THE System SHALL update the status to "active" after extending validity
7. WHEN the extension is successful, THE System SHALL log the admin action with timestamp, admin ID, user ID, course ID, and extension duration
8. THE System SHALL display a success confirmation message after extending validity

### Requirement 12: Admin Revoke Access

**User Story:** As an administrator, I want to cancel or revoke course access for specific users, so that I can handle refunds, violations, or policy enforcement.

#### Acceptance Criteria

1. WHEN an administrator selects a Purchase_Record, THE Admin_Panel SHALL display a "Revoke Access" action button
2. WHEN an administrator clicks "Revoke Access", THE Admin_Panel SHALL display a confirmation dialog
3. WHEN an administrator confirms revocation, THE System SHALL update the Purchase_Record status to "revoked"
4. WHEN access is revoked, THE System SHALL set the Expiry_Date to the current date
5. WHEN access is revoked, THE System SHALL remove the course ID from the user's purchasedCourses array
6. WHEN access is revoked, THE System SHALL log the admin action with timestamp, admin ID, user ID, course ID, and revocation reason
7. WHEN revocation is successful, THE System SHALL display a success confirmation message
8. IF revocation fails, THEN THE System SHALL display an error message with the failure reason

### Requirement 13: Admin Payment History

**User Story:** As an administrator, I want to view detailed payment transaction history, so that I can reconcile payments and investigate issues.

#### Acceptance Criteria

1. THE Admin_Panel SHALL display a paginated list of all payment transactions
2. FOR EACH transaction, THE Admin_Panel SHALL display the Transaction_ID
3. FOR EACH transaction, THE Admin_Panel SHALL display the user name and email
4. FOR EACH transaction, THE Admin_Panel SHALL display the course name
5. FOR EACH transaction, THE Admin_Panel SHALL display the payment amount
6. FOR EACH transaction, THE Admin_Panel SHALL display the payment method (card, UPI, netbanking)
7. FOR EACH transaction, THE Admin_Panel SHALL display the transaction timestamp
8. FOR EACH transaction, THE Admin_Panel SHALL display the transaction status (success, failed, pending, refunded)
9. THE Admin_Panel SHALL provide filtering options by date range, payment method, and status
10. THE Admin_Panel SHALL display the total transaction count and total amount for the filtered results

### Requirement 14: Purchase Data Integrity

**User Story:** As the system, I want to ensure purchase data remains consistent and accurate, so that access control and reporting are reliable.

#### Acceptance Criteria

1. THE System SHALL validate that every Purchase_Record has a valid user ID referencing an existing user
2. THE System SHALL validate that every Purchase_Record has a valid course ID referencing an existing course
3. THE System SHALL validate that the purchase date is not in the future
4. THE System SHALL validate that the Expiry_Date is after the purchase date
5. WHEN updating a Purchase_Record, THE System SHALL validate that the status is one of: "active", "expired", or "revoked"
6. THE System SHALL create a unique compound index on (user ID, course ID, status) where status is "active" to prevent duplicate active purchases
7. THE System SHALL automatically update Purchase_Record status from "active" to "expired" when the Expiry_Date passes (via scheduled job or lazy evaluation)

### Requirement 15: Error Handling and User Feedback

**User Story:** As a user, I want clear error messages and feedback during the purchase process, so that I understand what happened and what to do next.

#### Acceptance Criteria

1. WHEN payment processing fails, THE System SHALL display a user-friendly error message
2. WHEN network errors occur, THE System SHALL display a message indicating temporary unavailability and suggesting retry
3. WHEN validation errors occur, THE System SHALL display specific field-level error messages
4. WHEN access is denied due to missing purchase, THE System SHALL display a message with a link to the purchase page
5. WHEN access is denied due to expiry, THE System SHALL display a message indicating expiration with a "Renew" button
6. WHEN a purchase is successful, THE System SHALL display a success message with the course name and expiry date
7. THE System SHALL log all errors with sufficient context for debugging (user ID, course ID, error message, stack trace)
8. IF database operations fail, THEN THE System SHALL return a 500 status code with a generic error message to the user while logging detailed error information

### Requirement 16: Authentication Integration

**User Story:** As a user, I want the purchase system to integrate seamlessly with existing authentication, so that my purchases are tied to my account.

#### Acceptance Criteria

1. WHEN a user initiates a purchase, THE System SHALL verify the user is authenticated via JWT token
2. IF the user is not authenticated, THEN THE System SHALL store the intended course ID and redirect to the login page
3. WHEN an unauthenticated user completes login or registration, THE System SHALL redirect to the purchase flow for the previously selected course
4. THE System SHALL extract the user ID from the validated JWT token for all purchase operations
5. THE System SHALL reject purchase requests with invalid or expired JWT tokens with a 401 status code

### Requirement 17: Concurrent Purchase Prevention

**User Story:** As the system, I want to prevent duplicate purchases of the same course while a transaction is in progress, so that users are not charged multiple times.

#### Acceptance Criteria

1. WHEN a user initiates a purchase, THE System SHALL check for any existing Active_Purchase for that user and course
2. IF an Active_Purchase already exists, THEN THE System SHALL reject the new purchase attempt with a message "You already have an active subscription to this course"
3. WHEN a purchase transaction is in progress, THE System SHALL use database transactions to ensure atomicity
4. IF two concurrent purchase requests occur for the same user and course, THEN THE System SHALL allow only one to succeed
5. THE System SHALL use the compound unique index on (user ID, course ID, status="active") to enforce this constraint at the database level

### Requirement 18: Purchase Confirmation and Receipt

**User Story:** As a user, I want to receive confirmation of my purchase with a receipt, so that I have a record for my files.

#### Acceptance Criteria

1. WHEN a purchase is successful, THE System SHALL display a confirmation page with purchase details
2. THE confirmation page SHALL display the course name, price paid, Transaction_ID, purchase date, and Expiry_Date
3. THE System SHALL provide a "Download Receipt" button on the confirmation page
4. WHEN a user clicks "Download Receipt", THE System SHALL generate a PDF receipt with all purchase details
5. THE PDF receipt SHALL include the TypingHub logo, user name, course details, payment details, and a unique receipt number
6. THE System SHALL store a reference to the receipt in the Purchase_Record for future retrieval

### Requirement 19: Course Catalog Integration

**User Story:** As a developer, I want the purchase system to integrate with the existing course catalog, so that course data remains centralized.

#### Acceptance Criteria

1. THE System SHALL retrieve course price from the coursesData.ts file or database course collection
2. THE System SHALL retrieve course validity period from the coursesData.ts file or database course collection
3. WHEN a course's price or validity is updated in the catalog, THE System SHALL use the updated values for new purchases without code changes
4. THE System SHALL validate that the course ID in a purchase request matches an existing course in the catalog
5. IF a course ID is invalid or not found, THEN THE System SHALL reject the purchase request with a "Course not found" error

### Requirement 20: Renewal Purchase Workflow

**User Story:** As a user with an expired course, I want to easily renew my purchase, so that I can continue accessing the course content.

#### Acceptance Criteria

1. WHEN a user clicks "Renew Plan" on an expired course, THE System SHALL pre-fill the payment form with the course details
2. WHEN processing a renewal purchase, THE System SHALL create a new Purchase_Record with a new purchase date
3. WHEN a renewal purchase succeeds, THE System SHALL update the old Purchase_Record status to "renewed"
4. WHEN a renewal purchase succeeds, THE System SHALL add a reference in the new Purchase_Record linking to the previous purchase
5. THE System SHALL display the renewal history in the User_Dashboard showing all purchase iterations for a course
6. WHEN calculating renewal pricing, THE System SHALL apply the current course price, not the original purchase price
