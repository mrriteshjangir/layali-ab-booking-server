# TypeORM Migrations

Schema changes are applied via migrations (not `synchronize`). Run migrations before starting the app in production or when the schema has changed.

## Commands

- **Run pending migrations**  
  `npm run migration:run`

- **Revert the last migration**  
  `npm run migration:revert`

- **Create a new blank migration**  
  `npm run migration:create src/v1/migrations/YourMigrationName`

After creating a new migration, add it to the `migrations` array in `src/v1/assets/configs/db/data-source.ts`.

## First-time / production

1. Put a single `.env` in the **project root** (not in `dist/`). The server and `migration:run` both load it from there.
2. Ensure MySQL is running and `.env` has correct `MYSQL_*` variables.
3. Run `npm run migration:run`.
4. Start the app (`npm run start` or `npm run dev`).

## Adding a new migration

1. Change entities as needed.
2. Create a migration: `npm run migration:create src/v1/migrations/DescribeYourChange`.
3. Implement `up()` and `down()` in the new file.
4. Register it in `data-source.ts` in the `migrations` array (path to the new `.ts` file).
5. Run `npm run migration:run`.
