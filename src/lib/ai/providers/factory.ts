/**
 * LLM Provider Factory
 *
 * Creates the correct LLM provider instance based on a user's
 * LLM configuration. Reads from the LlmConfiguration database
 * model to determine which provider and model to use.
 */

import { BaseLLMProvider, type LLMProviderConfig } from "./base";
import { OpenAIProvider } from "./openai";
import { AnthropicProvider } from "./anthropic";
import { GoogleAIProvider } from "./google";
import { decrypt } from "@/lib/encryption";
import { prisma } from "@/lib/db";
import { NotFoundError, ProviderError } from "@/lib/utils/errors";

/** Supported LLM provider identifiers */
export type LLMProviderType = "openai" | "anthropic" | "google";

/** Default models per provider */
const DEFAULT_MODELS: Record<LLMProviderType, string> = {
  openai: "gpt-4o",
  anthropic: "claude-sonnet-4-20250514",
  google: "gemini-1.5-pro",
};

/** Shape of the LlmConfiguration database record */
export interface LlmConfigurationRecord {
  id: string;
  userId: string;
  provider: string;
  model: string | null;
  apiKey: string;
  baseUrl?: string | null;
  isDefault: boolean;
}

/**
 * Create an LLM provider instance from a configuration record.
 */
export function createLLMProvider(
  config: LlmConfigurationRecord,
): BaseLLMProvider {
  const providerType = config.provider as LLMProviderType;
  const decryptedKey = decrypt(config.apiKey);
  const model =
    config.model ?? DEFAULT_MODELS[providerType] ?? "gpt-4o";

  const providerConfig: LLMProviderConfig = {
    apiKey: decryptedKey,
    model,
    baseUrl: config.baseUrl ?? undefined,
  };

  switch (providerType) {
    case "openai":
      return new OpenAIProvider(providerConfig);
    case "anthropic":
      return new AnthropicProvider(providerConfig);
    case "google":
      return new GoogleAIProvider(providerConfig);
    default:
      throw new ProviderError(
        config.provider,
        `Unsupported LLM provider: ${config.provider}`,
      );
  }
}

/**
 * Get the default LLM provider for a user.
 */
export async function getDefaultProvider(
  userId: string,
): Promise<BaseLLMProvider> {
  const config = await prisma.llmConfiguration.findFirst({
    where: { userId, isDefault: true, isActive: true },
  });

  if (!config) {
    throw new NotFoundError(
      "LLM configuration not found. Please configure an AI provider in Settings → AI.",
    );
  }

  return createLLMProvider(config);
}
