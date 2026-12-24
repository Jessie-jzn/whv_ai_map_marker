import { test } from "node:test";
import assert from "node:assert/strict";
import worker from "../src/index.js";

const id = "a".repeat(32);
const env = { WHV_EXTENSION_ID: id };
function send(options, body = "{}", origin = id) {
  return worker.fetch(new Request("https://example.com/v1/chat/completions", {
    method: "POST", body,
    headers: { Origin: "chrome-extension://" + origin, "CF-Connecting-IP": "192.0.2.1" },
  }), options);
}

test("legacy endpoints require configuration and an exact extension origin", async () => {
  assert.equal((await send({})).status, 410);
  assert.equal((await send(env, "{}", "b".repeat(32))).status, 403);
});

test("legacy endpoints fail closed without quota enforcement", async () => {
  assert.equal((await send(env)).status, 503);
  const RATE_LIMITER = { limit: async () => ({ success: false }) };
  assert.equal((await send({ ...env, RATE_LIMITER })).status, 429);
});

test("size checks apply to actual bytes even without Content-Length", async () => {
  const RATE_LIMITER = { limit: async () => ({ success: true }) };
  const response = await send({ ...env, RATE_LIMITER }, "澳".repeat(24000));
  assert.equal(response.status, 413);
});
