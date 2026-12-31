export interface CouncilRequest {
  question: string;
  context?: string;
}

export interface ModelResponse {
  provider: string;
  model: string;
  answer: string;
  latencyMs: number;
  error?: string;
  round: "independent" | "peer-review";
}

export interface Synthesis {
  summary: string;
  agreements: string[];
  disagreements: string[];
  limitations: string[];
  responses: ModelResponse[];
  reviews: ModelResponse[];
}

export interface ModelProvider {
  readonly name: string;
  readonly model: string;
  isConfigured(): boolean;
  consult(request: CouncilRequest): Promise<ModelResponse>;
}
