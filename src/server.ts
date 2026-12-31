import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { AICouncil } from "./council.js";
import type { ModelProvider } from "./types.js";

const page = join(process.cwd(), "public", "index.html");

export function startServer(host: string, port: number, providers: ModelProvider[], enablePeerReview: boolean) {
  const server = createServer(async (request, response) => {
    const url = new URL(request.url ?? "/", `http://${host}:${port}`);
    response.setHeader("X-Content-Type-Options", "nosniff");
    response.setHeader("Referrer-Policy", "no-referrer");
    if (url.pathname === "/api/health") {
      response.writeHead(200, { "Content-Type": "application/json" });
      response.end(JSON.stringify({ ok: true, providers: providers.map((provider) => ({ name: provider.name, model: provider.model, configured: provider.isConfigured() })) }));
      return;
    }
    if (url.pathname === "/api/council" && request.method === "POST") {
      let body = "";
      for await (const chunk of request) {
        body += chunk;
        if (body.length > 100_000) { response.writeHead(413); response.end("Request too large"); return; }
      }
      try {
        const input = JSON.parse(body) as { question?: string; context?: string };
        if (!input.question?.trim()) { response.writeHead(400); response.end(JSON.stringify({ error: "Question is required." })); return; }
        const council = new AICouncil(providers, enablePeerReview);
        const result = await council.deliberate({ question: input.question.slice(0, 12000), context: input.context?.slice(0, 12000) });
        response.writeHead(200, { "Content-Type": "application/json" });
        response.end(JSON.stringify(result));
      } catch (error) {
        response.writeHead(500, { "Content-Type": "application/json" });
        response.end(JSON.stringify({ error: error instanceof Error ? error.message : "Unexpected error" }));
      }
      return;
    }
    if (url.pathname === "/" || url.pathname === "/index.html") {
      try {
        const html = await readFile(page);
        response.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
        response.end(html);
      } catch {
        response.writeHead(500); response.end("UI file not found. Run the server from the project root.");
      }
      return;
    }
    response.writeHead(404); response.end("Not found");
  });
  server.listen(port, host, () => process.stdout.write(`AI Council listening on http://${host}:${port}\n`));
  return server;
}
