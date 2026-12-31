import { AICouncil } from "./council.js";
import { MockProvider } from "./providers/mock.js";

async function main(): Promise<void> {
  const question = process.argv.slice(2).join(" ").trim();

  if (!question) {
    console.error('Usage: npm start -- "Your question here"');
    process.exitCode = 1;
    return;
  }

  const council = new AICouncil([new MockProvider()]);
  const result = await council.deliberate({ question });
  console.log(JSON.stringify(result, null, 2));
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
