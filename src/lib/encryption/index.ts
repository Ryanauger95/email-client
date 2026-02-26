/**
 * Encryption Utilities
 *
 * AES-256-GCM encryption/decryption for securing sensitive data
 * at rest (OAuth tokens, API keys, etc.). Uses the ENCRYPTION_KEY
 * environment variable as the master key.
 *
 * Format: base64(iv + authTag + ciphertext)
 * - IV: 12 bytes (96 bits) — randomly generated per encryption
 * - Auth Tag: 16 bytes (128 bits) — GCM authentication tag
 * - Ciphertext: variable length
 */

/** Length of the initialization vector in bytes */
const IV_LENGTH = 12;

/** Length of the GCM authentication tag in bytes */
const AUTH_TAG_LENGTH = 16;

/** The encryption algorithm used */
const ALGORITHM = "aes-256-gcm";

/**
 * Get the encryption key from environment, validated to be 32 bytes.
 */
function getEncryptionKey(): Buffer {
  // TODO: Read ENCRYPTION_KEY from process.env
  // TODO: Validate it exists and is the correct length (32 bytes / 64 hex chars)
  // TODO: Return as a Buffer
  //
  // Implementation:
  //   const key = process.env.ENCRYPTION_KEY;
  //   if (!key) throw new Error("ENCRYPTION_KEY environment variable is required");
  //   const keyBuffer = Buffer.from(key, "hex");
  //   if (keyBuffer.length !== 32) throw new Error("ENCRYPTION_KEY must be 32 bytes (64 hex characters)");
  //   return keyBuffer;

  void ALGORITHM;
  throw new Error("Not implemented: getEncryptionKey");
}

/**
 * Encrypt a plaintext string using AES-256-GCM.
 *
 * @param plaintext - The string to encrypt
 * @returns Base64-encoded string containing IV + auth tag + ciphertext
 *
 * @example
 * ```ts
 * const encrypted = encrypt("my-secret-oauth-token");
 * // Store `encrypted` in the database
 * ```
 */
export function encrypt(plaintext: string): string {
  // TODO: Import crypto from "node:crypto"
  // TODO: Generate a random IV (12 bytes)
  // TODO: Create a cipher with AES-256-GCM, the key, and the IV
  // TODO: Encrypt the plaintext
  // TODO: Get the auth tag from the cipher
  // TODO: Concatenate IV + authTag + ciphertext and return as base64
  //
  // Implementation:
  //   import crypto from "node:crypto";
  //   const key = getEncryptionKey();
  //   const iv = crypto.randomBytes(IV_LENGTH);
  //   const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  //   const encrypted = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  //   const authTag = cipher.getAuthTag();
  //   const combined = Buffer.concat([iv, authTag, encrypted]);
  //   return combined.toString("base64");

  void plaintext;
  void IV_LENGTH;
  void AUTH_TAG_LENGTH;
  void getEncryptionKey;
  throw new Error("Not implemented: encrypt");
}

/**
 * Decrypt a ciphertext string that was encrypted with encrypt().
 *
 * @param ciphertext - Base64-encoded string containing IV + auth tag + ciphertext
 * @returns The decrypted plaintext string
 *
 * @example
 * ```ts
 * const token = decrypt(encryptedTokenFromDb);
 * // Use `token` for API calls
 * ```
 */
export function decrypt(ciphertext: string): string {
  // TODO: Decode the base64 string
  // TODO: Extract the IV (first 12 bytes), auth tag (next 16 bytes), and ciphertext (rest)
  // TODO: Create a decipher with AES-256-GCM, the key, and the IV
  // TODO: Set the auth tag on the decipher
  // TODO: Decrypt and return the plaintext
  //
  // Implementation:
  //   import crypto from "node:crypto";
  //   const key = getEncryptionKey();
  //   const combined = Buffer.from(ciphertext, "base64");
  //   const iv = combined.subarray(0, IV_LENGTH);
  //   const authTag = combined.subarray(IV_LENGTH, IV_LENGTH + AUTH_TAG_LENGTH);
  //   const encrypted = combined.subarray(IV_LENGTH + AUTH_TAG_LENGTH);
  //   const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
  //   decipher.setAuthTag(authTag);
  //   const decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()]);
  //   return decrypted.toString("utf8");

  void ciphertext;
  throw new Error("Not implemented: decrypt");
}
