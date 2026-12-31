import type { ModelProvider } from "./types.js";
import { MockProvider } from "./providers/mock.js";
import { OpenAIProvider } from "./providers/openai.js";
import { AnthropicProvider } from "./providers/anthropic.js";
import { GeminiProvider } from "./providers/gemini.js";

export interface AppConfig {
  host: string;
  port: number;
  enablePeerReview: boolean;
  providers: ModelProvider[];
}

export function loadConfig(): AppConfig {
  const providers: ModelProvider[] = [
    new OpenAIProvider(process.env.OPENAI_API_KEY ?? "", process.env.OPENAI_MODEL ?? "gpt-4.1-mini"),
    new AnthropicProvider(process.env.ANTHROPIC_API_KEY ?? "", process.env.ANTHROPIC_MODEL ?? "claude-3-5-haiku-latest"),
    new GeminiProvider(process.env.GOOGLE_AI_API_KEY ?? "", process.env.GEMINI_MODEL ?? "gemini-2.0-flash")
  ].filter((provider) => provider.isConfigured());

  if (providers.length === 0) providers.push(new MockProvider());

  return {
    host: process.env.HOST ?? "127.0.0.1",
    port: Number(process.env.PORT ?? 3000),
    enablePeerReview: process.env.ENABLE_PEER_REVIEW !== "false",
    providers
  };
}
