# Layali Node.js Backend

This is the Node.js backend for the Layali platform, built with Express.js and TypeScript.

## Project Structure

- `src/v1/routes`: API Routes
- `src/v1/controllers`: Request handlers
- `src/v1/entities`: TypeORM entities (database schema)
- `src/v1/validations`: Input validation schemas

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Set up environment variables:
   - Copy `.env.example` to `.env` and fill in the required values.
   - See the detailed requirements and commands in [docs/env-and-ops.md](docs/env-and-ops.md).

3. Run the development server:
   ```bash
   npm run dev
   ```

## Documentation

- [Migrations](src/v1/migrations/README.md) – How to run and create database migrations
- Environment & Ops: [docs/env-and-ops.md](docs/env-and-ops.md)
- API Map: [docs/api-map.md](docs/api-map.md)

## Tech Stack

- **Runtime**: Node.js
- **Language**: TypeScript
- **Framework**: Express.js
- **Database**: MySQL (TypeORM)

## First Run Checklist

- Ensure Node >= 22.0.0
- Copy .env.example to .env and fill required values
- Verify env via tests:
  ```bash
  npm test
  ```
- Start MySQL and update credentials in .env
- Run migrations:
  ```bash
  npm run migration:run
  ```
- Optional: seed data in scripts/ (if provided)
- Seed amenities:
  ```bash
  npm run seed:amenities
  ```
- Seed sample search data:
  ```bash
  npm run seed:search
  ```
- Start dev server:
  ```bash
  npm run dev
  ```

## Production build and configuration

The generated `dist/index.js` bundle is not tracked. Build from the reviewed source before starting or packaging a release:

```sh
npm ci
npm run type-check
npm test -- --runInBand
npm run build
npm start
```

Configure the deployment environment before startup; use `.env.example` as the template and rotate any previously exposed credentials. CI uses an isolated test signing key and SQLite fixtures, with external email/geocoding mocked. It does not validate production provider accounts or deployment configuration.
