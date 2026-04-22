process.env.NODE_ENV = "test";
process.env.OPENAI_API_KEY ||= "test-api-key";

await import("./tool.types.test.js");
await import("./toolRouter.service.test.js");
await import("./app.test.js");
