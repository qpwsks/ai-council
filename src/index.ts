import { loadConfig } from "./config.js";
import { AICouncil } from "./council.js";
import { startServer } from "./server.js";

async function main(): Promise<void> {
  const config = loadConfig();
  const question = process.argv.slice(2).join(" ").trim();
  if (question) {
    const result = await new AICouncil(config.providers, config.enablePeerReview).deliberate({ question });
    console.log(JSON.stringify(result, null, 2));
    return;
  }
  startServer(config.host, config.port, config.providers, config.enablePeerReview);
}
main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
