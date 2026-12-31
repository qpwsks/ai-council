export interface CouncilRequest {
  question: string;
  context?: string;
}

export interface ModelResponse {
  provider: string;
  model: string;
  answer: string;
  latencyMs: number;
}

export interface Synthesis {
  summary: string;
  agreements: string[];
  disagreements: string[];
  responses: ModelResponse[];
}

export interface ModelProvider {
  readonly name: string;
  readonly model: string;
  consult(request: CouncilRequest): Promise<ModelResponse>;
}
