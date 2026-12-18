import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { createApp } from "../src/app.mjs";

async function withServer(app, run) {
  const server = createServer(app);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  try {
    await run(`http://127.0.0.1:${address.port}`);
  } finally {
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  }
}

function makeApp(overrides = {}) {
  return createApp({
    verifyIdToken: async (token, checkRevoked) => {
      assert.equal(checkRevoked, true);
      if (token !== "valid-token") throw new Error("invalid token");
      return { uid: "user-1" };
    },
    generateContent: async (prompt) => `generated: ${prompt}`,
    readiness: () => ({ ready: true, checks: { configured: true } }),
    logger: { error() {} },
    ...overrides
  });
}

test("liveness and readiness report observed service state", async () => {
  await withServer(makeApp(), async (base) => {
    const live = await fetch(`${base}/health/live`);
    assert.equal(live.status, 200);
    assert.deepEqual(await live.json(), { status: "live" });

    const ready = await fetch(`${base}/health/ready`);
    assert.equal(ready.status, 200);
    assert.deepEqual(await ready.json(), { status: "ready", checks: { configured: true } });
  });

  await withServer(makeApp({ readiness: () => ({ ready: false, checks: { configured: false } }) }), async (base) => {
    const response = await fetch(`${base}/health/ready`);
    assert.equal(response.status, 503);
  });
});

test("AI route rejects missing and invalid bearer tokens", async () => {
  await withServer(makeApp(), async (base) => {
    const missing = await fetch(`${base}/v1/ai/generate`, {
      method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ prompt: "hello" })
    });
    assert.equal(missing.status, 401);

    const invalid = await fetch(`${base}/v1/ai/generate`, {
      method: "POST", headers: { authorization: "Bearer bad", "content-type": "application/json" }, body: JSON.stringify({ prompt: "hello" })
    });
    assert.equal(invalid.status, 401);
  });
});

test("AI route authenticates, validates, and returns generated content", async () => {
  await withServer(makeApp(), async (base) => {
    const response = await fetch(`${base}/v1/ai/generate`, {
      method: "POST",
      headers: { authorization: "Bearer valid-token", "content-type": "application/json" },
      body: JSON.stringify({ prompt: "hello" })
    });
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { text: "generated: hello" });
  });
});

test("AI route rejects extra payload fields", async () => {
  await withServer(makeApp(), async (base) => {
    const response = await fetch(`${base}/v1/ai/generate`, {
      method: "POST",
      headers: { authorization: "Bearer valid-token", "content-type": "application/json" },
      body: JSON.stringify({ prompt: "hello", apiKey: "should-not-be-accepted" })
    });
    assert.equal(response.status, 400);
  });
});

test("AI route applies per-user request rate limits", async () => {
  await withServer(makeApp(), async (base) => {
    const send = () => fetch(`${base}/v1/ai/generate`, {
      method: "POST",
      headers: { authorization: "Bearer valid-token", "content-type": "application/json" },
      body: JSON.stringify({ prompt: "hello" })
    });
    for (let i = 0; i < 20; i += 1) assert.equal((await send()).status, 200);
    const limited = await send();
    assert.equal(limited.status, 429);
    assert.ok(Number(limited.headers.get("retry-after")) > 0);
  });
});
