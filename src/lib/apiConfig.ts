"use client";

const API_KEY_STORAGE_KEY = "sk-GWaYxMLLfiN6xFI6xqxQ5ZPxXXqsSotOTdvgvzjl6398fqaa";
const API_BASE_URL = "https://apihub.agnes-ai.com/v1";

/**
 * Get the stored API key from localStorage
 */
export function getApiKey(): string | null {
  if (typeof window === "undefined") return null;
  // First check localStorage for user-configured key
  const storedKey = localStorage.getItem(API_KEY_STORAGE_KEY);
  if (storedKey) {
    console.log("[API] Using API key from localStorage");
    return storedKey;
  }
  // Fall back to environment variable from .env.local
  const envKey = process.env.NEXT_PUBLIC_API_KEY;
  if (envKey) {
    console.log("[API] Using API key from environment variable (.env.local)");
  } else {
    console.warn("[API] No API key found in localStorage or environment variable");
  }
  return envKey || null;
}

/**
 * Store the API key in localStorage
 */
export function setApiKey(key: string): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(API_KEY_STORAGE_KEY, key);
}

/**
 * Remove the API key from localStorage
 */
export function removeApiKey(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(API_KEY_STORAGE_KEY);
}

/**
 * Check if an API key is configured
 */
export function hasApiKey(): boolean {
  const key = getApiKey();
  return key !== null && key.length > 0;
}

/**
 * Get the API base URL
 */
export function getApiBaseUrl(): string {
  return API_BASE_URL;
}

/**
 * Build the full API endpoint URL
 */
export function getApiEndpoint(endpoint: string): string {
  return `${API_BASE_URL}${endpoint}`;
}

/**
 * Send a chat completion request to the LLM
 */
export async function sendChatRequest(
  messages: Array<{ role: "system" | "user" | "assistant"; content: string }>,
  onChunk?: (chunk: string) => void,
  abortSignal?: AbortSignal
): Promise<string> {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error("API key not configured. Please set your API key in Settings.");
  }

  const url = getApiEndpoint("/chat/completions");
  console.log("[API] Request URL:", url);
  console.log("[API] Request method: POST");
  console.log("[API] Messages count:", messages.length);

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "agnes-2.0-flash",
      messages,
      stream: true,
      max_tokens: 2048,
      temperature: 0.7,
    }),
    signal: abortSignal,
  });

  if (!response.ok) {
    throw new Error(`API request failed: ${response.statusText}`);
  }

  // Streaming response
  const reader = response.body?.getReader();
  if (!reader) {
    throw new Error("Failed to read response stream");
  }

  const decoder = new TextDecoder();
  let fullResponse = "";

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value, { stream: true });
      const lines = chunk.split("\n");

      for (const line of lines) {
        if (line.startsWith("data: ") && line !== "data: [DONE]") {
          try {
            const data = JSON.parse(line.slice(6));
            const content = data.choices?.[0]?.delta?.content;
            if (content) {
              fullResponse += content;
              onChunk?.(content);
            }
          } catch {
            // Skip malformed JSON
          }
        }
      }
    }
  } finally {
    reader.releaseLock();
  }

  return fullResponse;
}

/**
 * Send a non-streaming chat request
 */
export async function sendChatRequestSync(
  messages: Array<{ role: "system" | "user" | "assistant"; content: string }>
): Promise<string> {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error("API key not configured. Please set your API key in Settings.");
  }

  const response = await fetch(getApiEndpoint("/chat/completions"), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "agnes-2.0-flash",
      messages,
      max_tokens: 2048,
      temperature: 0.7,
    }),
  });

  if (!response.ok) {
    throw new Error(`API request failed: ${response.statusText}`);
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content ?? "No response generated.";
}