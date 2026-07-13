# Implementation Plan: Premium Course Purchase System

## Overview

This implementation plan converts the design into executable tasks for building the premium course purchase system. The tasks are organized to build incrementally, with early validation through testing. The implementation uses JavaScript for backend and TypeScript for frontend components, integrating with the existing TypingHub platform infrastructure.

## Tasks

- [ ] 1. Create Purchase model and database schema
  - Create `backend/models/Purchase.js` with Mongoose schema
  - Define schema fields: userId, courseId, transactionId, purchaseDate, expiryDate, status, amount, currency, paymentMethod, renewedFrom, adminNotes
  - Add compound unique index on (userId, courseId, status='active')
  - Add indexes on userId, courseId, and expiryDate
  - Add pre-save validation for expiryDate > purchaseDate
  - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 4.7, 4.8, 4.9, 14.1, 14.2, 14.3, 14.4, 14.5, 14.6_

- [ ]* 1.1 Write property test for Purchase model validation
  - **Property 4: Purchase data integrity**
  - **Validates: Requirements 14.1, 14.2, 14.3, 14.4, 14.5**

- [ ] 2. Implement mock payment service
  - Create `backend/services/mockPaymentService.js`
  - Implement `processPayment(request)` method
  - Add network delay simulation (1500-3000ms random)
  - Generate unique transaction IDs using UUID
  - Validate amount > 0 and courseId is provided
  - Return success response with transactionId or error message
  - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5_

- [ ]* 2.1 Write unit tests for mock payment service
  - Test transaction ID uniqueness
  - Test amount validation
  - Test network delay is within range
  - Test error responses for invalid input
  - _Requirements: 3.1, 3.2, 3.3, 3.4_

- [ ]* 2.2 Write property test for transaction ID uniqueness
  - **Property 7: Mock payment transaction ID uniqueness**
  - **Validates: Requirements 3.2, 3.3**

- [ ] 3. Create purchase controller and API routes
  - [ ] 3.1 Create `backend/controllers/purchaseController.js`
    - Implement `createPurchase` - Process payment and create purchase record
    - Implement `getMyPurchases` - Get authenticated user's purchases
    - Implement `checkCourseAccess` - Verify active purchase for course
    - Implement `getAllPurchases` - Admin: get all purchases with pagination
    - Implement `extendValidity` - Admin: extend purchase expiry date
    - Implement `revokeAccess` - Admin: revoke course access
    - _Requirements: 3.6, 4.1, 4.6, 5.1, 5.2, 6.2, 6.3, 6.4, 8.1-8.9, 10.1-10.10, 11.1-11.8, 12.1-12.8_

  - [ ] 3.2 Create `backend/routes/purchases.js`
    - POST /api/purchases - Create purchase (requires auth)
    - GET /api/purchases/my-purchases - Get user purchases (requires auth)
    - GET /api/purchases/check-access/:courseId - Check access (requires auth)
    - GET /api/purchases/admin/all - Get all purchases (requires admin)
    - PATCH /api/purchases/admin/extend/:id - Extend validity (requires admin)
    - PATCH /api/purchases/admin/revoke/:id - Revoke access (requires admin)
    - _Requirements: 3.6, 4.1, 8.1, 10.1, 11.1, 12.1_

  - [ ] 3.3 Register purchase routes in `backend/server.js`
    - Import purchase routes
    - Mount routes at /api/purchases
    - _Requirements: 3.6, 4.1_


- [ ]* 3.4 Write unit tests for purchase controller
  - Test createPurchase with valid data
  - Test createPurchase duplicate prevention
  - Test getMyPurchases returns user's purchases only
  - Test checkCourseAccess allows active purchases
  - Test checkCourseAccess denies expired purchases
  - Test extendValidity updates expiry date
  - Test revokeAccess changes status to revoked
  - _Requirements: 3.6, 4.1, 6.2, 6.3, 6.4, 6.5, 6.6, 11.4, 11.5, 12.3, 12.4_

- [ ]* 3.5 Write property test for expiry date calculation
  - **Property 1: Purchase expiry date calculation correctness**
  - **Validates: Requirements 1.1, 1.2, 1.3, 4.6, 4.7**

- [ ]* 3.6 Write property test for active purchase uniqueness
  - **Property 2: Active purchase uniqueness**
  - **Validates: Requirements 4.9, 17.1, 17.2, 17.4, 17.5**

- [ ] 4. Create course access middleware
  - Create `backend/middleware/courseAccess.js`
  - Implement `verifyCourseAccess` middleware function
  - Extract courseId from request parameters
  - Query Purchase model for active purchase with userId and courseId
  - Check expiry date is after current date
  - Call next() if valid, return 403 with message if invalid
  - Handle no purchase found, expired purchase, revoked purchase cases
  - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6_

- [ ]* 4.1 Write unit tests for course access middleware
  - Test access granted for valid active purchase
  - Test access denied for no purchase
  - Test access denied for expired purchase
  - Test access denied for revoked purchase
  - Test error message includes appropriate action (Buy Now / Renew)
  - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6_

- [ ]* 4.2 Write property test for access control validity
  - **Property 3: Access control validity check**
  - **Validates: Requirements 6.1, 6.2, 6.3, 6.4, 6.5, 6.6**

- [ ] 5. Update coursesData with pricing and validity
  - Update `react-frontend/src/data/coursesData.ts`
  - Add `numericPrice` field to Course interface
  - Add `validityMonths` field to Course interface
  - Update all course objects with correct prices (₹79, ₹199, ₹299)
  - Update all course objects with validity periods (6 or 12 months)
  - Ensure Individual Exam courses have ₹79 price and 6 months validity
  - Ensure Complete Typing course has ₹199 price and 12 months validity
  - Ensure All Access Pass has ₹299 price and 12 months validity
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 19.1, 19.2, 19.3_

- [ ] 6. Create PaymentModal component
  - Create `react-frontend/src/components/Payment/PaymentModal.tsx`
  - Create `react-frontend/src/components/Payment/PaymentModal.css`
  - Accept props: isOpen, onClose, course (id, title, price, validity)
  - Display course details and total amount
  - Create mock payment form (card number, CVV, expiry, cardholder name)
  - Add form validation for payment fields
  - Implement loading state during payment processing
  - Call POST /api/purchases on form submit
  - Handle success response: show success message and redirect to course
  - Handle error response: display error message to user
  - _Requirements: 2.4, 3.1, 3.2, 3.3, 15.1, 15.3, 15.6, 18.1, 18.2_

- [ ]* 6.1 Write unit tests for PaymentModal
  - Test form validation for all fields
  - Test loading state display during submission
  - Test success message and redirect on successful payment
  - Test error message display on payment failure
  - _Requirements: 2.4, 3.1, 15.1, 15.3, 15.6_


- [ ] 7. Update TypingCourseLanding with purchase buttons
  - Update `react-frontend/src/pages/TypingCourseLanding.tsx`
  - Update pricing section to display correct prices from coursesData
  - Display validity period for each course (6 months / 1 year)
  - Change button text from "Get Started" to "Buy Now" or "Enroll Now"
  - Import and add PaymentModal state management
  - Wire "Buy Now" buttons to open PaymentModal with course details
  - Add authentication check before opening PaymentModal
  - If not authenticated, show login modal first, then payment modal
  - Store intended course in state for post-login purchase
  - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 16.1, 16.2, 16.3_

- [ ] 8. Create MyPurchases dashboard page
  - Create `react-frontend/src/pages/MyPurchases.tsx`
  - Create `react-frontend/src/pages/MyPurchases.css`
  - Fetch purchases from GET /api/purchases/my-purchases
  - Display table with columns: Course Name, Purchase Date, Expiry Date, Status, Days Left, Action
  - Format dates as DD/MM/YYYY
  - Calculate remaining validity in days for active purchases
  - Display "Active" status with green badge
  - Display "Expired" status with red badge
  - Sort purchases by purchase date (newest first)
  - Add "Access Course" button for active purchases (links to course content)
  - Add "Renew Plan" button for expired purchases (opens PaymentModal)
  - Handle empty state (no purchases yet)
  - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5, 8.6, 8.7, 8.8, 8.9, 9.1, 9.2, 9.3, 9.4, 9.5, 20.1_

- [ ]* 8.1 Write unit tests for MyPurchases component
  - Test purchase list renders correctly
  - Test date formatting displays DD/MM/YYYY
  - Test remaining days calculation
  - Test status badge color coding (green for active, red for expired)
  - Test sorting by purchase date
  - Test empty state display
  - _Requirements: 8.1-8.9, 9.1-9.5_

- [ ]* 8.2 Write property test for remaining validity calculation
  - **Property 5: Remaining validity calculation**
  - **Validates: Requirements 9.1, 9.2, 9.3, 9.4**

- [ ] 9. Add MyPurchases route and navigation
  - Add route for /my-purchases in React Router configuration
  - Add "My Purchases" link in user navigation menu/dashboard
  - Ensure route is protected (requires authentication)
  - _Requirements: 8.1_

- [ ] 10. Create AdminPurchaseManagement component
  - Create `react-frontend/src/admin/components/PurchaseManagement/PurchaseManagement.tsx`
  - Create `react-frontend/src/admin/components/PurchaseManagement/PurchaseManagement.css`
  - Fetch all purchases from GET /api/purchases/admin/all with pagination
  - Display table with columns: User Name, User Email, Course Name, Purchase Date, Expiry Date, Status, Amount, Actions
  - Implement pagination controls (prev/next, page numbers)
  - Add filtering options: by course, by status (active/expired/revoked), by date range
  - Add sorting options: by purchase date, expiry date, user name
  - Display total purchases count and total revenue
  - Add "Extend Validity" button for each purchase (opens modal)
  - Add "Revoke Access" button for each purchase (shows confirmation dialog)
  - Implement "Extend Validity" modal with months input field
  - Handle extend validity action via PATCH /api/purchases/admin/extend/:id
  - Handle revoke access action via PATCH /api/purchases/admin/revoke/:id
  - Add CSV export functionality (download all filtered purchases)
  - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.5, 10.6, 10.7, 10.8, 10.9, 10.10, 11.1, 11.2, 11.3, 11.4, 11.5, 11.6, 11.7, 11.8, 12.1, 12.2, 12.3, 12.4, 12.5, 12.6, 12.7, 12.8_


- [ ]* 10.1 Write unit tests for AdminPurchaseManagement
  - Test purchase list rendering
  - Test pagination controls
  - Test filtering by course, status, date range
  - Test sorting functionality
  - Test extend validity modal display
  - Test revoke access confirmation dialog
  - Test CSV export functionality
  - _Requirements: 10.1-10.10, 11.1-11.8, 12.1-12.8_

- [ ] 11. Add AdminPurchaseManagement to admin panel
  - Add route for /admin/purchases in admin router
  - Add "Purchase Management" link to admin navigation menu
  - Ensure route is protected (requires admin authentication)
  - _Requirements: 10.1_

- [ ] 12. Implement course unlock on successful purchase
  - In purchaseController.createPurchase, after creating Purchase record
  - Update User.purchasedCourses array: add courseId if not already present
  - Increment User.stats.purchasedCourses counter
  - Ensure atomic update using MongoDB transaction or findOneAndUpdate
  - Handle errors gracefully: if unlock fails, log error and notify user to contact support
  - Return success response with redirect URL to course content page
  - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5_

- [ ]* 12.1 Write unit tests for course unlock
  - Test purchasedCourses array is updated
  - Test stats.purchasedCourses counter is incremented
  - Test duplicate courseId is not added to array
  - Test error handling when update fails
  - _Requirements: 5.1, 5.2, 5.4, 5.5_

- [ ]* 12.2 Write property test for user purchase list consistency
  - **Property 6: User purchase list consistency**
  - **Validates: Requirements 5.1, 5.2, 4.1**

- [ ] 13. Implement expired course handling
  - Create utility function to check purchase expiry status
  - In frontend course access logic, check purchase status via API
  - If purchase is expired, display lock overlay on course content page
  - Show "Your access has expired" message with expiry date
  - Display "Renew Plan" button that opens PaymentModal with course details
  - In purchaseController, implement automatic status update from 'active' to 'expired' when checking access
  - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 15.5_

- [ ] 14. Implement renewal purchase workflow
  - When user clicks "Renew Plan", pre-fill PaymentModal with course details
  - In purchaseController.createPurchase, check for existing purchase (any status)
  - If existing purchase found, create new Purchase with renewedFrom field pointing to old purchase
  - Update old purchase status to 'renewed'
  - Calculate new expiry date from current date (not old expiry date)
  - Use current course price, not original purchase price
  - Display renewal history in MyPurchases page (link to previous purchases)
  - _Requirements: 20.1, 20.2, 20.3, 20.4, 20.5, 20.6_

- [ ] 15. Add authentication integration
  - Verify JWT middleware is applied to all purchase routes
  - Extract userId from decoded JWT token in purchase controller
  - Handle missing JWT token: return 401 with "Authentication required" message
  - Handle invalid JWT token: return 401 with "Invalid authentication token" message
  - Store intended courseId in localStorage when user clicks "Buy Now" before login
  - After successful login/registration, check localStorage for intended courseId
  - If found, redirect to payment flow for that course
  - Clear courseId from localStorage after purchase initiated
  - _Requirements: 16.1, 16.2, 16.3, 16.4, 16.5_


- [ ] 16. Implement purchase confirmation and receipt
  - Create PurchaseConfirmation component
  - Display confirmation page after successful purchase with all details
  - Show course name, price paid, transaction ID, purchase date, expiry date
  - Add "Download Receipt" button
  - Create utility function to generate PDF receipt using jsPDF or similar
  - Include TypingHub logo, user name, course details, payment details in PDF
  - Generate unique receipt number (e.g., REC-{timestamp}-{transactionId})
  - Store receipt reference in Purchase record (optional)
  - Add receipt download functionality to MyPurchases page
  - _Requirements: 18.1, 18.2, 18.3, 18.4, 18.5, 18.6_

- [ ] 17. Implement concurrent purchase prevention
  - In purchaseController.createPurchase, use MongoDB transaction
  - Check for existing active purchase at start of transaction
  - If active purchase exists, rollback transaction and return 409 error
  - Return error message: "You already have an active subscription to this course"
  - Rely on compound unique index (userId, courseId, status='active') for database-level enforcement
  - Handle unique index violation error and return user-friendly message
  - _Requirements: 17.1, 17.2, 17.3, 17.4, 17.5_

- [ ]* 17.1 Write integration test for concurrent purchases
  - Test two simultaneous purchase requests for same user/course
  - Verify only one succeeds
  - Verify other returns 409 error
  - _Requirements: 17.1, 17.2, 17.3, 17.4, 17.5_

- [ ] 18. Add comprehensive error handling and user feedback
  - Implement centralized error handler middleware for purchase routes
  - Map error types to user-friendly messages
  - Add toast notifications for success/error messages in frontend
  - Payment failure: "Payment processing failed. Please try again."
  - Network error: "Connection error. Please check your internet and try again."
  - Access denied (no purchase): "Purchase required to access this course" with "Buy Now" link
  - Access denied (expired): "Your course access has expired" with "Renew" button
  - Success message: "Purchase successful! Your course is now unlocked. Valid until {expiryDate}."
  - Implement error logging with context (userId, courseId, error message, stack trace)
  - Log all database errors with detailed information
  - Return generic 500 error to users, detailed logs server-side
  - _Requirements: 15.1, 15.2, 15.3, 15.4, 15.5, 15.6, 15.7, 15.8_

- [ ] 19. Checkpoint - Ensure all tests pass
  - Run all unit tests
  - Run all property-based tests
  - Run integration tests
  - Fix any failing tests
  - Verify API endpoints work with Postman or similar tool
  - Test authentication flow
  - Test payment flow end-to-end
  - Verify database indexes are created
  - Check server logs for any errors
  - Ask the user if questions arise


- [ ] 20. Manual QA and polish
  - Test complete purchase flow on staging environment
  - Verify all UI components are responsive on mobile/tablet
  - Test with different screen sizes and browsers
  - Verify loading states and animations work smoothly
  - Test error scenarios: network timeout, invalid card, etc.
  - Verify admin panel functionality
  - Test edge cases: expired purchase, duplicate purchase attempt, etc.
  - Review and update user-facing text for clarity
  - Ensure accessibility: keyboard navigation, screen reader support
  - Performance check: API response times, page load times
  - Ask the user for feedback and make any requested adjustments

## Notes

- Tasks marked with `*` are optional test-related sub-tasks and can be skipped for faster MVP delivery
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation of functionality
- Property tests validate universal correctness properties across all inputs
- Unit tests validate specific examples and edge cases
- Integration tests verify component interactions work correctly
- Backend uses JavaScript (Node.js with Mongoose)
- Frontend uses TypeScript (React with TypeScript)
- Initial implementation uses mock payment service (no real payment processing)
- Design supports future Razorpay integration by replacing mockPaymentService

## Implementation Order Rationale

1. **Data Layer First:** Create Purchase model to establish data structure
2. **Business Logic:** Build mock payment service and purchase controller
3. **API Layer:** Create routes and middleware for access control
4. **Data Updates:** Update course data with pricing/validity information
5. **Frontend Components:** Build UI components for payment and purchase display
6. **Integration:** Wire everything together with authentication and error handling
7. **Testing & Polish:** Comprehensive testing and user experience refinement

This order ensures each component can be tested independently and integrated incrementally.

