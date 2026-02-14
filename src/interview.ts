import { input } from "@inquirer/prompts";
import { askJSON } from "./utils/llm.js";
import * as logger from "./utils/logger.js";

export interface InterviewResult {
  projectName: string;
  description: string;
  coreFeature: string;
  targetUser: string;
  primaryWorkflow: string;
  needsDatabase: boolean;
  needsAuth: boolean;
  needsExternalAPIs: string[];
  suggestedTemplate:
    | "web-app"
    | "api-server"
    | "mcp-server"
    | "cli-tool"
    | "python-api"
    | "mobile-app";
  confidence: number;
}

const SYSTEM_PROMPT = `You are VibeLaunch's project interview agent. Your job is to understand what the user wants to build and extract structured information.

You will receive the user's project description and optionally their answers to follow-up questions.

IMPORTANT RULES:
1. You must return valid JSON matching the schema below — nothing else.
2. If the description is clear enough to fill all fields confidently, do so.
3. If critical information is missing (coreFeature, targetUser, or primaryWorkflow are unclear), set "needsClarification" to true and provide 1-3 targeted follow-up questions in "questions".
4. suggestedTemplate MUST be one of: web-app, api-server, mcp-server, cli-tool, python-api, mobile-app
5. confidence is 0-1 indicating how sure you are about the template choice.
6. projectName should be a valid directory name (lowercase, hyphens, no spaces).

JSON Schema:
{
  "needsClarification": boolean,
  "questions": string[] | null,
  "result": {
    "projectName": string,
    "description": string,
    "coreFeature": string,
    "targetUser": string,
    "primaryWorkflow": string,
    "needsDatabase": boolean,
    "needsAuth": boolean,
    "needsExternalAPIs": string[],
    "suggestedTemplate": "web-app" | "api-server" | "mcp-server" | "cli-tool" | "python-api" | "mobile-app",
    "confidence": number
  }
}

Template selection guide:
- "web-app": SaaS, dashboard, web app, landing page, admin panel, any browser-based UI
- "api-server": REST API, backend service, webhook handler, microservice
- "mcp-server": MCP server, AI tool, Claude integration, model context protocol
- "cli-tool": command-line tool, CLI utility, terminal app, developer tool
- "python-api": Python backend, ML project, data pipeline, FastAPI service, anything Python
- "mobile-app": mobile app, iOS/Android, React Native, cross-platform app`;

interface LLMInterviewResponse {
  needsClarification: boolean;
  questions: string[] | null;
  result: InterviewResult;
}

export async function runInterview(): Promise<InterviewResult> {
  logger.step(1, "Tell me about your project\n");

  const description = await input({
    message: "What do you want to build?",
  });

  if (!description.trim()) {
    throw new Error("Please provide a project description.");
  }

  let conversationContext = `User's project description: "${description}"`;
  let round = 0;
  const maxRounds = 3;

  while (round < maxRounds) {
    const spin = logger.spinner("Thinking...");

    let response: LLMInterviewResponse;
    try {
      response = await askJSON<LLMInterviewResponse>(
        SYSTEM_PROMPT,
        conversationContext
      );
      spin.stop();
    } catch (err) {
      spin.stop();
      throw err;
    }

    if (
      !response.needsClarification ||
      !response.questions?.length ||
      round >= maxRounds - 1
    ) {
      // We have enough info
      logger.nl();
      return response.result;
    }

    // Ask follow-up questions
    logger.nl();
    logger.info("A few quick questions to nail the details:\n");

    const answers: string[] = [];
    for (const q of response.questions) {
      const answer = await input({ message: q });
      answers.push(answer);
    }

    conversationContext += `\n\nFollow-up answers:\n${response.questions
      .map((q, i) => `Q: ${q}\nA: ${answers[i]}`)
      .join("\n")}`;

    round++;
  }

  // Shouldn't reach here, but safety fallback
  throw new Error("Interview failed after maximum clarification rounds.");
}
