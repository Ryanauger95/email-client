/**
 * Validation Schemas
 *
 * Zod schemas for validating API request payloads, form data,
 * and configuration objects. These schemas are used both on the
 * server (API routes) and optionally on the client (form validation).
 */

// TODO: Import z from "zod"
// import { z } from "zod";

// ============================================================
// Auth Schemas
// ============================================================

/**
 * Login request validation schema.
 */
// TODO: Uncomment when zod is installed
// export const loginSchema = z.object({
//   email: z.string().email("Invalid email address"),
//   password: z.string().min(1, "Password is required"),
// });
// export type LoginInput = z.infer<typeof loginSchema>;

/** Placeholder type until zod is installed */
export interface LoginInput {
  email: string;
  password: string;
}

/**
 * Registration request validation schema.
 */
// TODO: Uncomment when zod is installed
// export const registerSchema = z.object({
//   email: z.string().email("Invalid email address"),
//   password: z
//     .string()
//     .min(8, "Password must be at least 8 characters")
//     .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
//     .regex(/[a-z]/, "Password must contain at least one lowercase letter")
//     .regex(/[0-9]/, "Password must contain at least one number"),
//   name: z.string().min(1, "Name is required").max(100),
// });
// export type RegisterInput = z.infer<typeof registerSchema>;

export interface RegisterInput {
  email: string;
  password: string;
  name: string;
}

// ============================================================
// Settings Schemas
// ============================================================

/**
 * User settings update validation schema.
 */
// TODO: Uncomment when zod is installed
// export const settingsSchema = z.object({
//   name: z.string().min(1).max(100).optional(),
//   timezone: z.string().optional(),
//   defaultLlmConfigId: z.string().uuid().optional(),
//   notificationsEnabled: z.boolean().optional(),
//   autoClassify: z.boolean().optional(),
//   syncIntervalMinutes: z.number().min(1).max(60).optional(),
// });
// export type SettingsInput = z.infer<typeof settingsSchema>;

export interface SettingsInput {
  name?: string;
  timezone?: string;
  defaultLlmConfigId?: string;
  notificationsEnabled?: boolean;
  autoClassify?: boolean;
  syncIntervalMinutes?: number;
}

// ============================================================
// Email Schemas
// ============================================================

/**
 * Send email request validation schema.
 */
// TODO: Uncomment when zod is installed
// export const sendEmailSchema = z.object({
//   accountId: z.string().uuid(),
//   to: z.array(z.string().email()).min(1, "At least one recipient is required"),
//   cc: z.array(z.string().email()).optional(),
//   bcc: z.array(z.string().email()).optional(),
//   subject: z.string().min(1, "Subject is required"),
//   body: z.string().min(1, "Body is required"),
//   contentType: z.enum(["text", "html"]).default("text"),
//   threadId: z.string().optional(),
//   inReplyTo: z.string().optional(),
// });
// export type SendEmailInput = z.infer<typeof sendEmailSchema>;

export interface SendEmailInput {
  accountId: string;
  to: string[];
  cc?: string[];
  bcc?: string[];
  subject: string;
  body: string;
  contentType?: "text" | "html";
  threadId?: string;
  inReplyTo?: string;
}

// ============================================================
// Delegation Schemas
// ============================================================

/**
 * Delegation request validation schema.
 */
// TODO: Uncomment when zod is installed
// export const delegationSchema = z.object({
//   threadId: z.string().uuid(),
//   delegateId: z.string().uuid(),
//   message: z.string().max(1000).optional(),
//   includeThread: z.boolean().default(true),
// });
// export type DelegationInput = z.infer<typeof delegationSchema>;

export interface DelegationInput {
  threadId: string;
  delegateId: string;
  message?: string;
  includeThread?: boolean;
}

// ============================================================
// LLM Configuration Schemas
// ============================================================

/**
 * LLM configuration creation/update validation schema.
 */
// TODO: Uncomment when zod is installed
// export const llmConfigSchema = z.object({
//   provider: z.enum(["openai", "anthropic", "google"]),
//   model: z.string().min(1, "Model name is required"),
//   apiKey: z.string().min(1, "API key is required"),
//   baseUrl: z.string().url().optional(),
//   isDefault: z.boolean().default(false),
// });
// export type LlmConfigInput = z.infer<typeof llmConfigSchema>;

export interface LlmConfigInput {
  provider: "openai" | "anthropic" | "google";
  model: string;
  apiKey: string;
  baseUrl?: string;
  isDefault?: boolean;
}

// ============================================================
// Draft Schemas
// ============================================================

/**
 * Draft generation request validation schema.
 */
// TODO: Uncomment when zod is installed
// export const generateDraftSchema = z.object({
//   threadId: z.string().uuid(),
//   tone: z.string().optional(),
//   length: z.enum(["short", "medium", "long"]).optional(),
//   keyPoints: z.array(z.string()).optional(),
//   additionalInstructions: z.string().max(500).optional(),
// });
// export type GenerateDraftInput = z.infer<typeof generateDraftSchema>;

export interface GenerateDraftInput {
  threadId: string;
  tone?: string;
  length?: "short" | "medium" | "long";
  keyPoints?: string[];
  additionalInstructions?: string;
}

/**
 * Draft refinement request validation schema.
 */
// TODO: Uncomment when zod is installed
// export const refineDraftSchema = z.object({
//   originalDraft: z.string().min(1),
//   feedback: z.string().min(1, "Feedback is required"),
//   sectionsToChange: z.array(z.object({
//     original: z.string(),
//     instruction: z.string(),
//   })).optional(),
// });
// export type RefineDraftInput = z.infer<typeof refineDraftSchema>;

export interface RefineDraftInput {
  originalDraft: string;
  feedback: string;
  sectionsToChange?: Array<{
    original: string;
    instruction: string;
  }>;
}

// ============================================================
// Validation Helper
// ============================================================

/**
 * Validate input data against a schema and throw a ValidationError if invalid.
 *
 * @param schema - The Zod schema to validate against
 * @param data - The data to validate
 * @returns The validated and typed data
 * @throws ValidationError if validation fails
 */
export function validate<T>(
  schema: { parse: (data: unknown) => T },
  data: unknown,
): T {
  // TODO: Use schema.safeParse for better error handling
  // TODO: On failure, convert Zod errors into ValidationError with fieldErrors
  //
  // Implementation:
  //   const result = schema.safeParse(data);
  //   if (!result.success) {
  //     const fieldErrors: Record<string, string[]> = {};
  //     for (const issue of result.error.issues) {
  //       const path = issue.path.join(".");
  //       fieldErrors[path] = fieldErrors[path] || [];
  //       fieldErrors[path].push(issue.message);
  //     }
  //     throw new ValidationError("Validation failed", fieldErrors);
  //   }
  //   return result.data;

  void schema;
  void data;
  throw new Error("Not implemented: validate");
}
