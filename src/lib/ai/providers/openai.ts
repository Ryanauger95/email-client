/**
 * OpenAI LLM Provider
 *
 * Implementation of the BaseLLMProvider for OpenAI's API.
 * Supports GPT-4, GPT-4o, GPT-3.5 Turbo, and other OpenAI models.
 */

import OpenAI from "openai";
import {
  BaseLLMProvider,
  type LLMMessage,
  type LLMOptions,
  type LLMResponse,
  type LLMProviderConfig,
} from "./base";
import { ProviderError } from "@/lib/utils/errors";

export class OpenAIProvider extends BaseLLMProvider {
  private client: OpenAI;

  constructor(config: LLMProviderConfig) {
    super(config);
    this.client = new OpenAI({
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

    try {
      const response = await this.client.chat.completions.create({
        model: this.config.model,
        messages: messages.map((m) => ({
          role: m.role,
          content: m.content,
        })),
        max_tokens: merged.maxTokens,
        temperature: merged.temperature,
        top_p: merged.topP,
        stop: merged.stopSequences,
        ...(merged.jsonMode
          ? { response_format: { type: "json_object" as const } }
          : {}),
      });

      const choice = response.choices[0];
      if (!choice) {
        throw new ProviderError("OpenAI", "No response choices returned");
      }

      return {
        content: choice.message.content ?? "",
        finishReason: this.mapFinishReason(choice.finish_reason),
        usage: {
          promptTokens: response.usage?.prompt_tokens ?? 0,
          completionTokens: response.usage?.completion_tokens ?? 0,
          totalTokens: response.usage?.total_tokens ?? 0,
        },
        model: response.model,
      };
    } catch (error) {
      if (error instanceof ProviderError) throw error;
      throw new ProviderError(
        "OpenAI",
        error instanceof Error ? error.message : "Unknown error",
        error instanceof Error ? error : undefined,
      );
    }
  }

  private mapFinishReason(
    reason: string | null,
  ): LLMResponse["finishReason"] {
    switch (reason) {
      case "stop":
        return "stop";
      case "length":
        return "length";
      case "content_filter":
        return "content_filter";
      default:
        return "stop";
    }
  }
}
