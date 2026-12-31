import type { CouncilRequest, ModelProvider, Synthesis } from "./types.js";

export class AICouncil {
  constructor(private readonly providers: ModelProvider[]) {
    if (providers.length === 0) {
      throw new Error("AICouncil requires at least one model provider.");
    }
  }

  async deliberate(request: CouncilRequest): Promise<Synthesis> {
    if (!request.question.trim()) {
      throw new Error("Question must not be empty.");
    }

    const responses = await Promise.all(
      this.providers.map((provider) => provider.consult(request))
    );

    return {
      summary: "Responses collected. Dedicated synthesis and evidence-aware comparison are planned.",
      agreements: [],
      disagreements: [],
      responses
    };
  }
}
