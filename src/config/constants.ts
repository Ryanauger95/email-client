/**
 * Application Constants
 *
 * Centralized configuration values used across the application.
 * Update these values to adjust global behavior.
 */

import type { ClassificationCategory } from "@/types/ai";
import type { EmailProvider } from "@/types/email";
import type { LLMProvider } from "@/types/ai";
import type { FileProvider } from "@/types/files";

// TODO: Move sensitive or environment-specific values to .env

/** Application display name */
export const APP_NAME = "Email Manager" as const;

/** Default interval (in milliseconds) between email sync cycles */
export const DEFAULT_SYNC_INTERVAL = 5 * 60 * 1000; // 5 minutes

/** Maximum number of emails to fetch during initial sync */
export const MAX_INITIAL_SYNC = 500;

/** All supported classification categories */
export const CLASSIFICATION_CATEGORIES: ClassificationCategory[] = [
  "actionRequired",
  "followUp",
  "informational",
  "delegatable",
  "spam",
  "newsletter",
];

/** Email providers the app can connect to */
export const SUPPORTED_EMAIL_PROVIDERS: EmailProvider[] = [
  "gmail",
  "outlook",
];

/** LLM providers the user can configure for AI features */
export const SUPPORTED_LLM_PROVIDERS: LLMProvider[] = [
  "openai",
  "anthropic",
  "google",
];

/** File storage providers for context enrichment */
export const SUPPORTED_FILE_PROVIDERS: FileProvider[] = [
  "google-drive",
  "onedrive",
];
