import type { CouncilRequest, ModelProvider, ModelResponse } from "../types.js";

export class GeminiProvider implements ModelProvider {
  readonly name = "gemini";
  constructor(private readonly apiKey: string, readonly model: string) {}
  isConfigured(): boolean { return Boolean(this.apiKey); }

  async consult(request: CouncilRequest): Promise<ModelResponse> {
    const started = Date.now();
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(this.model)}:generateContent?key=${encodeURIComponent(this.apiKey)}`;
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: "You are a member of AI Council. Be precise, state assumptions, and distinguish facts from uncertainty." }] },
        contents: [{ role: "user", parts: [{ text: [request.question, request.context ? `\nContext:\n${request.context}` : ""].join("") }] }]
      }),
      signal: AbortSignal.timeout(90000)
    });
    if (!response.ok) throw new Error(`Gemini API ${response.status}: ${(await response.text()).slice(0, 500)}`);
    const data = await response.json() as { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }> };
    const answer = data.candidates?.[0]?.content?.parts?.map((part) => part.text ?? "").join("\n") ?? "No text returned.";
    return { provider: this.name, model: this.model, answer, latencyMs: Date.now() - started, round: "independent" };
  }
}
