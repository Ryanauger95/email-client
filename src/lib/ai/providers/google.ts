/**
 * Google AI (Gemini) LLM Provider
 *
 * Implementation of the BaseLLMProvider for Google's Generative AI API.
 * Supports Gemini Pro, Gemini Ultra, and other Google AI models.
 */

import { GoogleGenerativeAI } from "@google/generative-ai";
import {
  BaseLLMProvider,
  type LLMMessage,
  type LLMOptions,
  type LLMResponse,
  type LLMProviderConfig,
} from "./base";
import { ProviderError } from "@/lib/utils/errors";

export class GoogleAIProvider extends BaseLLMProvider {
  private genAI: GoogleGenerativeAI;

  constructor(config: LLMProviderConfig) {
    super(config);
    this.genAI = new GoogleGenerativeAI(config.apiKey);
  }

  async complete(prompt: string, options?: LLMOptions): Promise<LLMResponse> {
    return this.chat([{ role: "user", content: prompt }], options);
  }

  async chat(
    messages: LLMMessage[],
    options?: LLMOptions,
  ): Promise<LLMResponse> {
    const merged = { ...this.config.defaultOptions, ...options };

    // Extract system instruction from messages
    const systemParts = messages
      .filter((m) => m.role === "system")
      .map((m) => m.content);
    const systemInstruction = systemParts.length
      ? systemParts.join("\n\n")
      : undefined;

    // Map messages to Google's content format, skipping system messages
    const contents = messages
      .filter((m) => m.role !== "system")
      .map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content }],
      }));

    try {
      const model = this.genAI.getGenerativeModel({
        model: this.config.model,
        ...(systemInstruction ? { systemInstruction } : {}),
        generationConfig: {
          maxOutputTokens: merged.maxTokens,
          temperature: merged.temperature,
          topP: merged.topP,
          stopSequences: merged.stopSequences,
          ...(merged.jsonMode
            ? { responseMimeType: "application/json" }
            : {}),
        },
      });

      const result = await model.generateContent({ contents });
      const response = result.response;
      const text = response.text();
      const usage = response.usageMetadata;

      return {
        content: text,
        finishReason: this.mapFinishReason(
          response.candidates?.[0]?.finishReason,
        ),
        usage: {
          promptTokens: usage?.promptTokenCount ?? 0,
          completionTokens: usage?.candidatesTokenCount ?? 0,
          totalTokens: usage?.totalTokenCount ?? 0,
        },
        model: this.config.model,
      };
    } catch (error) {
      if (error instanceof ProviderError) throw error;
      throw new ProviderError(
        "Google AI",
        error instanceof Error ? error.message : "Unknown error",
        error instanceof Error ? error : undefined,
      );
    }
  }

  private mapFinishReason(
    reason: string | undefined,
  ): LLMResponse["finishReason"] {
    switch (reason) {
      case "STOP":
        return "stop";
      case "MAX_TOKENS":
        return "length";
      case "SAFETY":
        return "content_filter";
      default:
        return "stop";
    }
  }
}
