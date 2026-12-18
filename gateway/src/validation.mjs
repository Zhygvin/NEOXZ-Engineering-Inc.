export const MAX_PROMPT_LENGTH = 12000;

export function validateGenerateRequest(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { ok: false, error: "Request body must be a JSON object." };
  }

  const keys = Object.keys(body);
  if (keys.some((key) => key !== "prompt")) {
    return { ok: false, error: "Only the prompt field is accepted." };
  }

  if (typeof body.prompt !== "string") {
    return { ok: false, error: "Prompt must be a string." };
  }

  const prompt = body.prompt.trim();
  if (prompt.length === 0) {
    return { ok: false, error: "Prompt cannot be empty." };
  }

  if (prompt.length > MAX_PROMPT_LENGTH) {
    return { ok: false, error: `Prompt exceeds the ${MAX_PROMPT_LENGTH} character limit.` };
  }

  return { ok: true, value: { prompt } };
}
