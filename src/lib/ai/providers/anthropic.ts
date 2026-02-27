/**
 * Anthropic LLM Provider
 *
 * Implementation of the BaseLLMProvider for Anthropic's API.
 * Supports Claude 4, Claude 3.5, and other Anthropic models.
 */

import Anthropic from "@anthropic-ai/sdk";
import {
  BaseLLMProvider,
  type LLMMessage,
  type LLMOptions,
  type LLMResponse,
  type LLMProviderConfig,
} from "./base";
import { ProviderError } from "@/lib/utils/errors";

export class AnthropicProvider extends BaseLLMProvider {
  private client: Anthropic;

  constructor(config: LLMProviderConfig) {
    super(config);
    this.client = new Anthropic({
      apiKey: config.apiKey,
      baseURL: config.baseUrl ?? undefined,
    });
  }

  async complete(prompt: string, options?: LLMOptions): Promise<LLMResponse> {
    return this.chat([{ role: "user", content: prompt }], options);
  }

  async chat(
    messages: LLMMessage[],
    options?: LLMOptions,
  ): Promise<LLMResponse> {
    const merged = { ...this.config.defaultOptions, ...options };

    // Anthropic uses a top-level "system" param, not a system role in messages
    const systemMessage = messages
      .filter((m) => m.role === "system")
      .map((m) => m.content)
      .join("\n\n");

    const chatMessages = messages
      .filter((m) => m.role !== "system")
      .map((m) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      }));

    try {
      const response = await this.client.messages.create({
        model: this.config.model,
        max_tokens: merged.maxTokens ?? 4096,
        ...(systemMessage ? { system: systemMessage } : {}),
        messages: chatMessages,
        temperature: merged.temperature,
        top_p: merged.topP,
        stop_sequences: merged.stopSequences,
      });

      const textBlock = response.content.find((c) => c.type === "text");

      return {
        content: textBlock?.text ?? "",
        finishReason: this.mapStopReason(response.stop_reason),
        usage: {
          promptTokens: response.usage.input_tokens,
          completionTokens: response.usage.output_tokens,
          totalTokens:
            response.usage.input_tokens + response.usage.output_tokens,
        },
        model: response.model,
      };
    } catch (error) {
      if (error instanceof ProviderError) throw error;
      throw new ProviderError(
        "Anthropic",
        error instanceof Error ? error.message : "Unknown error",
        error instanceof Error ? error : undefined,
      );
    }
  }

  private mapStopReason(
    reason: string | null,
  ): LLMResponse["finishReason"] {
    switch (reason) {
      case "end_turn":
        return "stop";
      case "max_tokens":
        return "length";
      default:
        return "stop";
    }
  }
}
