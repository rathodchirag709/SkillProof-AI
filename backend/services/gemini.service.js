import { GoogleGenAI } from "@google/genai";

let geminiClient;

export function isGeminiConfigured() {
  return Boolean(process.env.GEMINI_API_KEY);
}

export async function generateJsonWithGemini({ prompt, fallback, schemaName }) {
  if (!isGeminiConfigured()) {
    return {
      source: "demo",
      data: fallback,
    };
  }

  const modelCandidates = getModelCandidates();
  let lastError;

  try {
    const client = getGeminiClient();

    for (const model of modelCandidates) {
      try {
        const response = await client.models.generateContent({
          model,
          contents: prompt,
          config: {
            systemInstruction:
              "You are SkillProof AI. Return only valid JSON. Do not include markdown, comments, or extra text.",
            responseMimeType: "application/json",
            maxOutputTokens: 900,
          },
        });

        return {
          source: "gemini",
          model,
          data: parseGeminiJson(response.text),
        };
      } catch (error) {
        lastError = error;
      }
    }
  } catch (error) {
    lastError = error;
  }

  return {
    source: "demo",
    data: fallback,
    error: `${schemaName}: ${lastError?.message || "Gemini request failed"}`,
  };
}

function getModelCandidates() {
  const configuredModel = process.env.GEMINI_MODEL || "gemini-2.5-flash-lite";

  return [...new Set([configuredModel, "gemini-2.5-flash-lite", "gemini-2.5-flash"])];
}

function parseGeminiJson(text) {
  if (!text) {
    return {};
  }

  try {
    return JSON.parse(text);
  } catch {
    const jsonStart = text.indexOf("{");
    const jsonEnd = text.lastIndexOf("}");

    if (jsonStart >= 0 && jsonEnd > jsonStart) {
      return JSON.parse(text.slice(jsonStart, jsonEnd + 1));
    }

    throw new Error("Gemini returned invalid JSON");
  }
}

function getGeminiClient() {
  if (!geminiClient) {
    geminiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
    });
  }

  return geminiClient;
}
