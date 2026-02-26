/**
 * Base LLM Provider
 *
 * Abstract base class that defines the interface all LLM providers
 * must implement. Provides common types for messages, responses,
 * and configuration options.
 */

/** Role of a message in a chat conversation */
export type LLMMessageRole = "system" | "user" | "assistant";

/** A single message in a chat conversation */
export interface LLMMessage {
  role: LLMMessageRole;
  content: string;
}

/** Configuration options for LLM requests */
export interface LLMOptions {
  /** Maximum tokens to generate in the response */
  maxTokens?: number;
  /** Sampling temperature (0.0 = deterministic, 1.0 = creative) */
  temperature?: number;
  /** Top-p nucleus sampling parameter */
  topP?: number;
  /** Stop sequences that halt generation */
  stopSequences?: string[];
  /** Whether to stream the response */
  stream?: boolean;
  /** JSON mode — instruct the model to return valid JSON */
  jsonMode?: boolean;
}

/** Response from an LLM provider */
export interface LLMResponse {
  /** The generated text content */
  content: string;
  /** The reason generation stopped */
  finishReason: "stop" | "length" | "content_filter" | "error";
  /** Token usage statistics */
  usage: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
  /** The model ID that was used */
  model: string;
}

/** Configuration for instantiating an LLM provider */
export interface LLMProviderConfig {
  /** The API key for the provider */
  apiKey: string;
  /** The specific model to use (e.g., "gpt-4o", "claude-sonnet-4-20250514") */
  model: string;
  /** Optional base URL override for the API */
  baseUrl?: string;
  /** Default options applied to all requests */
  defaultOptions?: LLMOptions;
}

/**
 * Abstract base class for LLM providers.
 * All provider implementations must extend this class.
 */
export abstract class BaseLLMProvider {
  protected config: LLMProviderConfig;

  constructor(config: LLMProviderConfig) {
    this.config = config;
  }

  /**
   * Get the model identifier being used by this provider.
   */
  getModel(): string {
    return this.config.model;
  }

  /**
   * Send a single prompt and get a completion response.
   *
   * @param prompt - The text prompt to complete
   * @param options - Optional generation parameters
   * @returns The LLM response
   */
  abstract complete(prompt: string, options?: LLMOptions): Promise<LLMResponse>;

  /**
   * Send a multi-turn chat conversation and get a response.
   *
   * @param messages - The conversation history
   * @param options - Optional generation parameters
   * @returns The LLM response
   */
  abstract chat(
    messages: LLMMessage[],
    options?: LLMOptions,
  ): Promise<LLMResponse>;
}
