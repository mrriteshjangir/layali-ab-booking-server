# API Map
 
- Overview
  - Validation uses Ajv via [jsonValidator.ts](file:///Users/ritesh/Workspace/ab-booking/node/src/v1/libs/jsonValidator.ts) and schemas in [validations](file:///Users/ritesh/Workspace/ab-booking/node/src/v1/validations).
  - Auth middleware attaches userData in [auth.ts](file:///Users/ritesh/Workspace/ab-booking/node/src/v1/middleware/auth.ts).
  - Shared DTOs and interfaces live in [interfaces/index.ts](file:///Users/ritesh/Workspace/ab-booking/node/src/v1/interfaces/index.ts); enums/types in [types/index.ts](file:///Users/ritesh/Workspace/ab-booking/node/src/v1/types/index.ts).
 
- User
  - Routes: [user.route.ts](file:///Users/ritesh/Workspace/ab-booking/node/src/v1/routes/user.route.ts)
  - Controllers: [user.controller.ts](file:///Users/ritesh/Workspace/ab-booking/node/src/v1/controllers/user.controller.ts)
  - Validations: [user.validation.ts](file:///Users/ritesh/Workspace/ab-booking/node/src/v1/validations/user.validation.ts)
  - Endpoints
    - POST /user/login → AuthVal → loginUser
    - POST /user/email/verify-otp → VerifyOtpVal → verifyOtpAPI
    - POST /user/email/send-otp → SendEmailOtpVal → sendEmailOtpAPI
    - POST /user/signup → SignupVal → signup → sendEmailOtpAPI
    - GET /user → verify → getUserAPI
    - POST /user/email/update → verify → verifyAndUpdateEmailAPI
    - PUT /user → verify → UpdateUserVal → updateUserAPI
    - PUT /user/change-password → verify → ChangePasswordVal → changePasswordAPI
    - POST /user/fcm-token → verify → SaveFcmTokenVal → saveFcmTokenAPI
    - DELETE /user/fcm-token → verify → RemoveFcmTokenVal → removeFcmTokenAPI
 
- Listing
  - Routes: [listing.route.ts](file:///Users/ritesh/Workspace/ab-booking/node/src/v1/routes/listing.route.ts)
  - Controllers: [listing.controller.ts](file:///Users/ritesh/Workspace/ab-booking/node/src/v1/controllers/listing.controller.ts)
  - Validations: [listing.validation.ts](file:///Users/ritesh/Workspace/ab-booking/node/src/v1/validations/listing.validation.ts)
  - Endpoints
    - POST /listing → verify → CreateListingVal → createListing
    - GET /listing/:id → getListingDetails
    - PUT /listing/:id/amenities → UpdateAmenitiesVal → updateAmenities
    - GET /listing/:id/availability → getAvailability
    - POST /listing/:id/sync-calendar → verify → syncCalendar
 
- Search
  - Routes: [search.route.ts](file:///Users/ritesh/Workspace/ab-booking/node/src/v1/routes/search.route.ts)
  - Controllers: [search.controller.ts](file:///Users/ritesh/Workspace/ab-booking/node/src/v1/controllers/search.controller.ts)
  - Validations: [search.validation.ts](file:///Users/ritesh/Workspace/ab-booking/node/src/v1/validations/search.validation.ts)
  - Endpoints
    - GET /search → SearchListingVal (query) → searchListings
 
- Amenity
  - Routes: [amenity.route.ts](file:///Users/ritesh/Workspace/ab-booking/node/src/v1/routes/amenity.route.ts)
  - Controllers: [amenity.controller.ts](file:///Users/ritesh/Workspace/ab-booking/node/src/v1/controllers/amenity.controller.ts)
  - Endpoints
    - GET /amenities → getAmenities
 
- Upload
  - Routes: [upload.route.ts](file:///Users/ritesh/Workspace/ab-booking/node/src/v1/routes/upload.route.ts)
  - Helpers: [file.ts](file:///Users/ritesh/Workspace/ab-booking/node/src/v1/helpers/file.ts)
  - Endpoints
    - GET /upload/presigned-url → generatePresignedUploadUrl
 
- Helpers
  - Email: [helpers/email/index.ts](file:///Users/ritesh/Workspace/ab-booking/node/src/v1/helpers/email/index.ts), [helpers/email/resend/index.ts](file:///Users/ritesh/Workspace/ab-booking/node/src/v1/helpers/email/resend/index.ts)
  - Notifications: [helpers/fcm.ts](file:///Users/ritesh/Workspace/ab-booking/node/src/v1/helpers/fcm.ts)
  - General: [helpers/index.ts](file:///Users/ritesh/Workspace/ab-booking/node/src/v1/helpers/index.ts)
 
