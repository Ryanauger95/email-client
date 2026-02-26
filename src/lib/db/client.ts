/**
 * Prisma Client Singleton
 *
 * Standard Next.js pattern to prevent multiple Prisma Client instances
 * during hot-reloading in development. In production, a single instance
 * is created and reused.
 */

import { PrismaClient } from "@prisma/client";

// TODO: Add custom logging configuration for Prisma queries
// TODO: Add query event handlers for performance monitoring
// TODO: Consider adding middleware for soft-delete, audit logging, etc.

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

/**
 * Singleton Prisma Client instance.
 * In development, the client is stored on `globalThis` to survive
 * hot-module replacement without creating new connections.
 */
export const prisma: PrismaClient =
  globalForPrisma.prisma ??
  new PrismaClient({
    // TODO: Configure log levels based on environment
    // log: process.env.NODE_ENV === "development"
    //   ? ["query", "error", "warn"]
    //   : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

export default prisma;
