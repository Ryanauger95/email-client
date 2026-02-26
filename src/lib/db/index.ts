/**
 * Database Client Re-export
 *
 * Central entry point for database access throughout the application.
 * Import from `@/lib/db` instead of accessing Prisma directly.
 */

export { prisma, default } from "./client";
