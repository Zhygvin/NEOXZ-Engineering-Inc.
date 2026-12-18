import test from "node:test";
import assert from "node:assert/strict";
import { MAX_PROMPT_LENGTH, validateGenerateRequest } from "../src/validation.mjs";

test("accepts a non-empty prompt and trims surrounding whitespace", () => {
  assert.deepEqual(validateGenerateRequest({ prompt: "  hello  " }), {
    ok: true,
    value: { prompt: "hello" }
  });
});

test("rejects non-object bodies", () => {
  assert.equal(validateGenerateRequest(null).ok, false);
  assert.equal(validateGenerateRequest([]).ok, false);
});

test("rejects unexpected fields", () => {
  assert.equal(validateGenerateRequest({ prompt: "hello", model: "other" }).ok, false);
});

test("rejects empty and oversized prompts", () => {
  assert.equal(validateGenerateRequest({ prompt: " " }).ok, false);
  assert.equal(validateGenerateRequest({ prompt: "x".repeat(MAX_PROMPT_LENGTH + 1) }).ok, false);
});

test("rejects non-string prompts", () => {
  assert.equal(validateGenerateRequest({ prompt: 123 }).ok, false);
});
