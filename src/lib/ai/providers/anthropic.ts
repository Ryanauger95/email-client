/**
 * Anthropic LLM Provider
 *
 * Implementation of the BaseLLMProvider for Anthropic's API.
 * Supports Claude 3.5 Sonnet, Claude 3 Opus, Claude 3 Haiku,
 * and other Anthropic models.
 */

import {
  BaseLLMProvider,
  type LLMMessage,
  type LLMOptions,
  type LLMResponse,
  type LLMProviderConfig,
} from "./base";

/**
 * Anthropic-specific provider implementation.
 * Uses the Anthropic Messages API.
 */
export class AnthropicProvider extends BaseLLMProvider {
  private readonly baseUrl: string;
  private readonly apiVersion = "2023-06-01";

  constructor(config: LLMProviderConfig) {
    super(config);
    this.baseUrl = config.baseUrl ?? "https://api.anthropic.com/v1";
  }

  /**
   * Send a single prompt as a completion request.
   * Internally wraps it as a single-user-message chat request.
   */
  async complete(prompt: string, options?: LLMOptions): Promise<LLMResponse> {
    // TODO: Wrap the prompt in a user message and call this.chat()
    //
    // Implementation:
    //   return this.chat([{ role: "user", content: prompt }], options);

    void prompt;
    void options;
    throw new Error("Not implemented: AnthropicProvider.complete");
  }

  /**
   * Send a multi-turn chat conversation to the Anthropic Messages API.
   */
  async chat(
    messages: LLMMessage[],
    options?: LLMOptions,
  ): Promise<LLMResponse> {
    // TODO: Import Anthropic SDK or use fetch to POST to /messages
    // TODO: Separate system messages from user/assistant messages
    //       (Anthropic uses a top-level "system" param, not a system role in messages)
    // TODO: Map LLMMessage[] to Anthropic's message format
    // TODO: Apply options (maxTokens -> max_tokens, temperature, etc.)
    // TODO: Parse the response into LLMResponse format
    // TODO: Handle rate limiting with exponential backoff
    //
    // Implementation outline:
    //   const systemMessage = messages.find(m => m.role === "system")?.content;
    //   const chatMessages = messages.filter(m => m.role !== "system");
    //   const response = await fetch(`${this.baseUrl}/messages`, {
    //     method: "POST",
    //     headers: {
    //       "Content-Type": "application/json",
    //       "x-api-key": this.config.apiKey,
    //       "anthropic-version": this.apiVersion,
    //     },
    //     body: JSON.stringify({
    //       model: this.config.model,
    //       system: systemMessage,
    //       messages: chatMessages,
    //       max_tokens: options?.maxTokens ?? 4096,
    //       ...
    //     }),
    //   });

    void messages;
    void options;
    throw new Error("Not implemented: AnthropicProvider.chat");
  }
}
