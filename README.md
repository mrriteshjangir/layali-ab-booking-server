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
   Copy `.env.example` to `.env` and fill in the required values.

3. Run the development server:
   ```bash
   npm run dev
   ```

## Documentation

- [Migrations](src/v1/migrations/README.md) – How to run and create database migrations

## Tech Stack

- **Runtime**: Node.js
- **Language**: TypeScript
- **Framework**: Express.js
- **Database**: MySQL (TypeORM)
