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

/** Supported LLM provider identifiers */
export type LLMProviderType = "openai" | "anthropic" | "google";

/** Shape of the LlmConfiguration database record */
export interface LlmConfigurationRecord {
  id: string;
  userId: string;
  provider: LLMProviderType;
  model: string;
  apiKey: string;
  baseUrl?: string | null;
  isDefault: boolean;
}

/**
 * Create an LLM provider instance from a configuration record.
 *
 * @param config - The LLM configuration from the database
 * @returns An instance of the appropriate LLM provider
 * @throws Error if the provider type is not supported
 *
 * @example
 * ```ts
 * const llmConfig = await db.llmConfiguration.findFirst({
 *   where: { userId, isDefault: true },
 * });
 * const provider = createLLMProvider(llmConfig);
 * const response = await provider.chat(messages);
 * ```
 */
export function createLLMProvider(
  config: LlmConfigurationRecord,
): BaseLLMProvider {
  // TODO: Decrypt the API key from the config before using it
  // TODO: Build the LLMProviderConfig from the database record
  // TODO: Return the correct provider instance
  //
  // Implementation:
  //   const providerConfig: LLMProviderConfig = {
  //     apiKey: decrypt(config.apiKey),
  //     model: config.model,
  //     baseUrl: config.baseUrl ?? undefined,
  //   };
  //
  //   switch (config.provider) {
  //     case "openai":
  //       return new OpenAIProvider(providerConfig);
  //     case "anthropic":
  //       return new AnthropicProvider(providerConfig);
  //     case "google":
  //       return new GoogleAIProvider(providerConfig);
  //     default:
  //       throw new ProviderError(`Unsupported LLM provider: ${config.provider}`);
  //   }

  void config;
  throw new Error("Not implemented: createLLMProvider");
}

/**
 * Get the default LLM provider for a user.
 *
 * @param userId - The user's ID
 * @returns The default LLM provider instance
 * @throws Error if no default provider is configured
 */
export async function getDefaultProvider(
  userId: string,
): Promise<BaseLLMProvider> {
  // TODO: Query the database for the user's default LLM configuration
  // TODO: If none found, throw a meaningful error guiding the user to settings
  // TODO: Return createLLMProvider(config)

  void userId;
  throw new Error("Not implemented: getDefaultProvider");
}
