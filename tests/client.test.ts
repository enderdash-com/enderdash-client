import assert from "node:assert/strict";

import { Effect } from "effect";

import { createEnderdashHeyApiClient, createEnderDashHeyApiClient } from "../src/index.js";
import { effectTest } from "./effect-test.js";

effectTest.each([
  ["Enderdash", createEnderdashHeyApiClient],
  // oxlint-disable-next-line typescript/no-deprecated -- This test covers the deprecated compatibility alias.
  ["legacy EnderDash", createEnderDashHeyApiClient],
] as const)(
  "%s client retains custom endpoints and API-key authentication",
  (_name, createClient) =>
    Effect.gen(function* () {
      const requests: Request[] = [];
      const client = createClient({
        apiKey: "test-api-key",
        baseUrl: "https://example.com/api",
        // Bun's fetch type also requires `preconnect`.
        fetch: Object.assign(
          (input: RequestInfo | URL, init?: RequestInit) => {
            requests.push(new Request(input, init));
            return Promise.resolve(Response.json({ ok: true }));
          },
          { preconnect: fetch.preconnect },
        ),
      });

      yield* Effect.promise(() => client.get({ url: "/health" }));

      assert.equal(requests.length, 1);
      const [request] = requests;
      assert.ok(request);
      assert.equal(request.url, "https://example.com/api/health");
      assert.equal(request.headers.get("X-API-Key"), "test-api-key");
    }),
);
