import Anthropic from "@anthropic-ai/sdk";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { input } from "@inquirer/prompts";
import * as logger from "./logger.js";

const MODEL = "claude-sonnet-4-5-20250514";

let client: Anthropic | null = null;

async function resolveApiKey(): Promise<string> {
  // 1. Environment variable
  if (process.env.ANTHROPIC_API_KEY) {
    return process.env.ANTHROPIC_API_KEY;
  }

  // 2. .env file in cwd
  try {
    const envContent = await readFile(resolve(process.cwd(), ".env"), "utf-8");
    const match = envContent.match(/^ANTHROPIC_API_KEY=(.+)$/m);
    if (match?.[1]) {
      return match[1].trim();
    }
  } catch {
    // no .env file, continue
  }

  // 3. Interactive prompt
  logger.warn("No Anthropic API key found.");
  logger.info("Set ANTHROPIC_API_KEY env var or add it to a .env file.\n");

  const key = await input({
    message: "Enter your Anthropic API key:",
  });

  if (!key.trim()) {
    throw new Error("API key is required to continue.");
  }

  return key.trim();
}

export async function getClient(): Promise<Anthropic> {
  if (client) return client;

  const apiKey = await resolveApiKey();
  client = new Anthropic({ apiKey });

  // Validate with a tiny request
  try {
    await client.messages.create({
      model: MODEL,
      max_tokens: 10,
      messages: [{ role: "user", content: "hi" }],
    });
  } catch (err: unknown) {
    client = null;
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes("401") || msg.includes("auth")) {
      throw new Error(
        "Invalid API key. Check your ANTHROPIC_API_KEY and try again."
      );
    }
    throw new Error(`Failed to connect to Anthropic: ${msg}`);
  }

  return client;
}

export interface LLMResponse {
  text: string;
}

export async function ask(
  systemPrompt: string,
  userMessage: string,
  maxTokens = 2048
): Promise<LLMResponse> {
  const c = await getClient();
  const response = await c.messages.create({
    model: "claude-sonnet-4-5-20250514",
    max_tokens: maxTokens,
    system: systemPrompt,
    messages: [{ role: "user", content: userMessage }],
  });

  const block = response.content[0];
  if (block.type !== "text") {
    throw new Error("Unexpected response type from LLM");
  }

  return { text: block.text };
}

export async function askJSON<T>(
  systemPrompt: string,
  userMessage: string,
  maxTokens = 2048
): Promise<T> {
  const response = await ask(systemPrompt, userMessage, maxTokens);
  // Extract JSON from the response — handle markdown code blocks
  let jsonStr = response.text.trim();
  const fenceMatch = jsonStr.match(/```(?:json)?\s*\n?([\s\S]*?)\n?```/);
  if (fenceMatch) {
    jsonStr = fenceMatch[1].trim();
  }
  return JSON.parse(jsonStr) as T;
}
