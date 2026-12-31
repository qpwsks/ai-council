import type { CouncilRequest, ModelProvider, ModelResponse, Synthesis } from "./types.js";

function terms(text: string): Set<string> {
  return new Set((text.toLowerCase().match(/[a-z0-9\u4e00-\u9fff]{3,}/g) ?? []).filter((word) => !["the", "and", "that", "with", "this", "from", "是的", "以及", "可以"].includes(word)));
}

function compare(responses: ModelResponse[]): { agreements: string[]; disagreements: string[] } {
  if (responses.length < 2) return { agreements: [], disagreements: [] };
  const sets = responses.map((response) => terms(response.answer));
  const common = [...sets[0]].filter((word) => sets.every((set) => set.has(word))).slice(0, 12);
  const all = new Set(sets.flatMap((set) => [...set]));
  const varied = [...all].filter((word) => sets.filter((set) => set.has(word)).length === 1).slice(0, 12);
  return {
    agreements: common.length ? [`Shared terms across responses: ${common.join(", ")}`] : ["No reliable lexical agreement could be extracted."],
    disagreements: varied.length ? [`Terms appearing in only one response: ${varied.join(", ")}. These are review signals, not proof of substantive disagreement.`] : ["No clear lexical divergence signal was detected."]
  };
}

export class AICouncil {
  constructor(private readonly providers: ModelProvider[], private readonly enablePeerReview = true) {
    if (providers.length === 0) throw new Error("AICouncil requires at least one provider.");
  }

  async deliberate(request: CouncilRequest): Promise<Synthesis> {
    if (!request.question.trim()) throw new Error("Question must not be empty.");
    const initial = await Promise.all(this.providers.map(async (provider): Promise<ModelResponse> => {
      const started = Date.now();
      try { return await provider.consult(request); }
      catch (error) {
        return { provider: provider.name, model: provider.model, answer: "", latencyMs: Date.now() - started, error: error instanceof Error ? error.message : String(error), round: "independent" };
      }
    }));
    const successful = initial.filter((response) => !response.error);
    const reviews: ModelResponse[] = [];

    if (this.enablePeerReview && successful.length > 1) {
      const reviewContext = successful.map((response) => `[${response.provider}/${response.model}]\n${response.answer}`).join("\n\n---\n\n");
      const reviewRequest: CouncilRequest = {
        question: "Review the independent responses above. Identify factual weaknesses, missing assumptions, contradictions, and the strongest points. Do not invent citations. Clearly label uncertainty.",
        context: `Original question: ${request.question}\n\nIndependent responses:\n${reviewContext}`
      };
      const reviewResults = await Promise.all(this.providers.filter((provider) => provider.isConfigured()).map(async (provider): Promise<ModelResponse> => {
        const started = Date.now();
        try {
          const result = await provider.consult(reviewRequest);
          return { ...result, round: "peer-review" };
        } catch (error) {
          return { provider: provider.name, model: provider.model, answer: "", latencyMs: Date.now() - started, error: error instanceof Error ? error.message : String(error), round: "peer-review" };
        }
      }));
      reviews.push(...reviewResults);
    }

    const comparison = compare(successful);
    return {
      summary: successful.length
        ? `${successful.length} of ${initial.length} providers returned a response. ${reviews.filter((review) => !review.error).length} peer reviews completed. This is an evidence-organizing summary, not an independently verified factual verdict.`
        : "No provider returned a successful response. Check API keys, model availability, and network connectivity.",
      agreements: comparison.agreements,
      disagreements: comparison.disagreements,
      limitations: [
        "Lexical overlap is only a rough signal; it does not establish factual agreement.",
        "Responses and reviews may contain errors or unsupported claims. Verify important statements independently.",
        "No external source verification or citation validation is performed yet."
      ],
      responses: initial,
      reviews
    };
  }
}
