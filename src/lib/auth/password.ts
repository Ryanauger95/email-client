/**
 * Password Hashing and Verification
 *
 * Uses bcrypt for secure password hashing. All passwords are hashed
 * before storage; plaintext passwords are never persisted.
 */

import bcrypt from "bcryptjs";
import { BCRYPT_SALT_ROUNDS } from "./config";

/**
 * Hash a plaintext password using bcrypt.
 */
export async function hashPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(BCRYPT_SALT_ROUNDS);
  return bcrypt.hash(password, salt);
}

/**
 * Verify a plaintext password against a stored bcrypt hash.
 */
export async function verifyPassword(
  password: string,
  hash: string,
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}
