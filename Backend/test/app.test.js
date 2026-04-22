import test from "node:test";
import assert from "node:assert/strict";

process.env.NODE_ENV = "test";
process.env.OPENAI_API_KEY ||= "test-api-key";

const { default: app } = await import("../src/app.js");

const listen = () =>
  new Promise((resolve, reject) => {
    const server = app.listen(0, () => resolve(server));
    server.on("error", reject);
  });

const close = (server) =>
  new Promise((resolve, reject) => {
    server.close((err) => (err ? reject(err) : resolve()));
  });

test("GET /api/health returns service status", async (t) => {
  const server = await listen();
  t.after(() => close(server));
  const { port } = server.address();

  const response = await fetch(`http://127.0.0.1:${port}/api/health`);
  const body = await response.json();

  assert.equal(response.status, 200);
  assert.deepEqual(body, {
    success: true,
    status: "ok",
    service: "ai-wealth-backend",
  });
});

test("POST /api/chat rejects missing messages", async (t) => {
  const server = await listen();
  t.after(() => close(server));
  const { port } = server.address();

  const response = await fetch(`http://127.0.0.1:${port}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message: "   " }),
  });
  const body = await response.json();

  assert.equal(response.status, 400);
  assert.equal(body.success, false);
  assert.equal(body.error.type, "BadRequestError");
  assert.equal(
    body.error.message,
    "Field 'message' is required and must be a non-empty string"
  );
});

test("unknown API routes return a structured 404", async (t) => {
  const server = await listen();
  t.after(() => close(server));
  const { port } = server.address();

  const response = await fetch(`http://127.0.0.1:${port}/api/unknown`);
  const body = await response.json();

  assert.equal(response.status, 404);
  assert.deepEqual(body, {
    success: false,
    error: {
      type: "NotFound",
      message: "Route not found: GET /api/unknown",
    },
  });
});
