/**
 * Validation Schemas
 *
 * Zod schemas for validating API request payloads, form data,
 * and configuration objects.
 */

import { z } from "zod";
import { ValidationError } from "./errors";

// ============================================================
// Auth Schemas
// ============================================================

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const registerSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[a-z]/, "Password must contain at least one lowercase letter")
    .regex(/[0-9]/, "Password must contain at least one number"),
  name: z.string().min(1, "Name is required").max(100),
});
export type RegisterInput = z.infer<typeof registerSchema>;

// ============================================================
// Settings Schemas
// ============================================================

export const settingsSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  theme: z.enum(["light", "dark", "system"]).optional(),
  timezone: z.string().optional(),
  defaultAccountId: z.string().optional().nullable(),
  syncInterval: z.number().min(60000).max(3600000).optional(),
});
export type SettingsInput = z.infer<typeof settingsSchema>;

// ============================================================
// Email Schemas
// ============================================================

export const sendEmailSchema = z.object({
  accountId: z.string(),
  to: z.array(z.string().email()).min(1, "At least one recipient is required"),
  cc: z.array(z.string().email()).optional(),
  bcc: z.array(z.string().email()).optional(),
  subject: z.string().min(1, "Subject is required"),
  body: z.string().min(1, "Body is required"),
  contentType: z.enum(["text", "html"]).default("text"),
  threadId: z.string().optional(),
  inReplyTo: z.string().optional(),
});
export type SendEmailInput = z.infer<typeof sendEmailSchema>;

// ============================================================
// Delegation Schemas
// ============================================================

export const delegationSchema = z.object({
  threadId: z.string(),
  delegateId: z.string(),
  message: z.string().max(1000).optional(),
  includeThread: z.boolean().default(true),
});
export type DelegationInput = z.infer<typeof delegationSchema>;

// ============================================================
// LLM Configuration Schemas
// ============================================================

export const llmConfigSchema = z.object({
  provider: z.enum(["openai", "anthropic", "google"]),
  model: z.string().min(1, "Model name is required"),
  apiKey: z.string().min(1, "API key is required"),
  baseUrl: z.string().url().optional(),
  isDefault: z.boolean().default(false),
});
export type LlmConfigInput = z.infer<typeof llmConfigSchema>;

// ============================================================
// Draft Schemas
// ============================================================

export const generateDraftSchema = z.object({
  threadId: z.string(),
  tone: z.string().optional(),
  length: z.enum(["short", "medium", "long"]).optional(),
  keyPoints: z.array(z.string()).optional(),
  additionalInstructions: z.string().max(500).optional(),
});
export type GenerateDraftInput = z.infer<typeof generateDraftSchema>;

export const refineDraftSchema = z.object({
  originalDraft: z.string().min(1),
  feedback: z.string().min(1, "Feedback is required"),
  sectionsToChange: z
    .array(
      z.object({
        original: z.string(),
        instruction: z.string(),
      }),
    )
    .optional(),
});
export type RefineDraftInput = z.infer<typeof refineDraftSchema>;

// ============================================================
// Validation Helper
// ============================================================

/**
 * Validate input data against a Zod schema.
 * Throws a ValidationError with field-level errors on failure.
 */
export function validate<T>(
  schema: z.ZodSchema<T>,
  data: unknown,
): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    const fieldErrors: Record<string, string[]> = {};
    for (const issue of result.error.issues) {
      const path = issue.path.join(".") || "_root";
      fieldErrors[path] = fieldErrors[path] || [];
      fieldErrors[path].push(issue.message);
    }
    throw new ValidationError("Validation failed", fieldErrors);
  }
  return result.data;
}
