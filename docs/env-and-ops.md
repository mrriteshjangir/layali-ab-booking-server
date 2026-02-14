# Environment & Ops

- Node
  - Requires Node >= 22.0.0 (see [package.json](file:///Users/ritesh/Workspace/ab-booking/node/package.json#L32-L34)).

- Environment Variables
  - See example file: [env.example](file:///Users/ritesh/Workspace/ab-booking/node/env.example).
  - Validation rules: [envValidate](file:///Users/ritesh/Workspace/ab-booking/node/src/v1/config/envValidate/index.ts).
  - Required variables (key details):
    - IP, PORT, NODE_ENV
    - BACKEND_URL: must be a valid URL
    - FRONTEND_URL, ALLOWED_DOMAINS
    - JWT_SECRET: at least 32 characters
    - EMAIL_NAME, EMAIL_ADDRESS, RESEND_API_KEY
    - GEOCODING_API_KEY
    - AWS_REGION, AWS_BUCKET_NAME
    - LOGO_URL, SUPPORT_EMAIL
    - MYSQL_HOST, MYSQL_PORT: 1–65535, MYSQL_USER, MYSQL_DB_NAME
  - Recommended:
    - AWS_PRESIGNED_URL_EXPIRES_IN: used by presigned upload endpoint (see [upload.route.ts](file:///Users/ritesh/Workspace/ab-booking/node/src/v1/routes/upload.route.ts#L20-L29))
    - FIREBASE_CREDENTIAL_PATH: service account JSON path for FCM (see [helpers/fcm.ts](file:///Users/ritesh/Workspace/ab-booking/node/src/v1/helpers/fcm.ts#L40-L65)); falls back to firebase-adminsdk.json in project root or parent

- Commands
  - Type-check: npm run type-check
  - Tests: npm test
  - Development:
    - Build dev: npm run build:dev
    - Watch + run: npm run dev:full (webpack watch + nodemon on dist/index.js)
    - Start dev: npm run start:dev
  - Production:
    - Build: npm run build
    - Start: npm run start
  - Migrations:
    - Run: npm run migration:run
    - Revert: npm run migration:revert
    - Create: npm run migration:create

- Helpful Paths
  - Config: [config/db](file:///Users/ritesh/Workspace/ab-booking/node/src/v1/config/db), [config/envValidate](file:///Users/ritesh/Workspace/ab-booking/node/src/v1/config/envValidate)
  - Libs: [loggerInstance.ts](file:///Users/ritesh/Workspace/ab-booking/node/src/v1/libs/loggerInstance.ts), [jsonValidator.ts](file:///Users/ritesh/Workspace/ab-booking/node/src/v1/libs/jsonValidator.ts)
  - Helpers: [file.ts](file:///Users/ritesh/Workspace/ab-booking/node/src/v1/helpers/file.ts), [email/index.ts](file:///Users/ritesh/Workspace/ab-booking/node/src/v1/helpers/email/index.ts), [fcm.ts](file:///Users/ritesh/Workspace/ab-booking/node/src/v1/helpers/fcm.ts)
