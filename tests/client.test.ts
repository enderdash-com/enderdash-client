import assert from "node:assert/strict";

import { Cause, Effect } from "effect";

import { createClient, createConfig } from "../src/generated/client/index.js";
import {
  configureEnderdashClient,
  createEnderdashClient,
  createEnderdashHeyApiClient,
  createEnderDashHeyApiClient,
  DEFAULT_ENDERDASH_BASE_URL,
  type EnderdashClientOptions,
  Sdk,
} from "../src/index.js";
import { effectTest } from "./effect-test.js";

// Records each request and answers with a fixed JSON response. Bun's fetch type also requires
// `preconnect`.
function recordingFetch(response: () => Response) {
  const requests: Request[] = [];
  const fetchFn: EnderdashClientOptions["fetch"] = Object.assign(
    (input: RequestInfo | URL, init?: RequestInit) => {
      requests.push(new Request(input, init));
      return Promise.resolve(response());
    },
    { preconnect: fetch.preconnect },
  );
  return { fetch: fetchFn, requests };
}

const onlyRequest = (requests: readonly Request[]): Request => {
  assert.equal(requests.length, 1);
  const [request] = requests;
  assert.ok(request);
  return request;
};

effectTest.each([
  ["Enderdash", createEnderdashHeyApiClient],
  // oxlint-disable-next-line typescript/no-deprecated -- This test covers the deprecated compatibility alias.
  ["legacy EnderDash", createEnderDashHeyApiClient],
] as const)("%s client retains custom endpoints and API-key authentication", (_name, create) =>
  Effect.gen(function* () {
    const { fetch, requests } = recordingFetch(() => Response.json({ ok: true }));
    const client = create({ apiKey: "test-api-key", baseUrl: "https://example.com/api", fetch });

    yield* Effect.promise(() =>
      client.get({ url: "/health", headers: { "X-Request-ID": "test-reference" } }),
    );

    const request = onlyRequest(requests);
    assert.equal(request.url, "https://example.com/api/health");
    assert.equal(request.headers.get("X-Request-ID"), "test-reference");
    assert.equal(request.headers.get("X-API-Key"), "test-api-key");
  }),
);

effectTest("queries send plain query parameters to the hosted HTTP API", () =>
  Effect.gen(function* () {
    const servers = [{ id: "server-1", name: "lobby" }];
    const { fetch, requests } = recordingFetch(() => Response.json(servers));
    const enderdash = createEnderdashClient({ apiKey: "test-api-key", fetch });

    const result = yield* Effect.promise(() =>
      enderdash.servers.listServers({ query: { organizationSlug: "test" } }),
    );

    const request = onlyRequest(requests);
    assert.equal(DEFAULT_ENDERDASH_BASE_URL, "https://app.enderdash.com/api/http");
    assert.equal(request.method, "GET");
    assert.equal(
      request.url,
      "https://app.enderdash.com/api/http/servers/listServers?organizationSlug=test",
    );
    assert.equal(request.headers.get("X-API-Key"), "test-api-key");
    // Responses are plain JSON, without a tRPC `result.data` envelope or superjson metadata.
    const names: string[] | undefined = result.data?.map((server) => server.name);
    assert.deepEqual(names, ["lobby"]);
    assert.deepEqual(result.data, servers);
  }),
);

effectTest("chat composer incidents expose their identifiers and server labels", () =>
  Effect.gen(function* () {
    const incidents = [
      {
        id: "incident-1",
        serverId: "server-1",
        serverName: "Lobby",
        startedAt: "2026-12-01T10:00:00Z",
        status: "open",
      },
    ];
    const { fetch } = recordingFetch(() =>
      Response.json({ activities: [], incidents, members: [], servers: [], organizationId: "org" }),
    );
    const enderdash = createEnderdashClient({ fetch });
    const result = yield* Effect.promise(() =>
      enderdash.chat.getComposerOptions({ query: { organizationSlug: "test" } }),
    );

    const first = result.data?.incidents[0];
    assert.ok(first);
    const id: string = first.id;
    const serverName: string | null = first.serverName;
    assert.equal(id, "incident-1");
    assert.equal(serverName, "Lobby");
  }),
);

effectTest("mutations send the input as a plain JSON body", () =>
  Effect.gen(function* () {
    const { fetch, requests } = recordingFetch(() => Response.json({ success: true }));
    const enderdash = createEnderdashClient({ baseUrl: "http://localhost:4000/api/http", fetch });

    const result = yield* Effect.promise(() =>
      enderdash.servers.updateServer({
        body: { organizationSlug: "test", serverId: "server-1", name: "lobby-2" },
      }),
    );

    const request = onlyRequest(requests);
    assert.equal(request.method, "POST");
    assert.equal(request.url, "http://localhost:4000/api/http/servers/updateServer");
    assert.equal(request.headers.get("Content-Type"), "application/json");
    assert.equal(request.headers.get("X-API-Key"), null);
    const body: unknown = yield* Effect.tryPromise({
      try: () => request.json(),
      catch: (cause) => new Cause.UnknownError(cause, "Failed to read json in test"),
    });
    assert.deepEqual(body, {
      organizationSlug: "test",
      serverId: "server-1",
      name: "lobby-2",
    });
    assert.deepEqual(result.data, { success: true });
  }),
);

effectTest("API errors surface as the typed error body", () =>
  Effect.gen(function* () {
    const unauthorized = {
      defined: true,
      code: "UNAUTHORIZED",
      message: "Unauthorized",
      status: 401,
    } as const;
    const { fetch } = recordingFetch(() => Response.json(unauthorized, { status: 401 }));
    const enderdash = createEnderdashClient({ apiKey: "wrong-key", fetch });

    const result = yield* Effect.promise(() =>
      enderdash.servers.listServers({ query: { organizationSlug: "test" } }),
    );

    assert.equal(result.data, undefined);
    assert.equal(result.response?.status, 401);
    assert.deepEqual(result.error, unauthorized);
  }),
);

effectTest("configureEnderdashClient points an existing client at the HTTP API", () =>
  Effect.gen(function* () {
    const { fetch, requests } = recordingFetch(() => Response.json([]));
    const client = createClient(createConfig({ baseUrl: "https://example.com/api/trpc" }));

    configureEnderdashClient(client, {
      apiKey: "test-api-key",
      fetch,
      headers: [["X-Request-Source", "tests"]],
    });
    yield* Effect.promise(() => new Sdk({ client }).organizations.listOrganizationTeam());

    const request = onlyRequest(requests);
    assert.equal(
      request.url,
      "https://app.enderdash.com/api/http/organizations/listOrganizationTeam",
    );
    assert.equal(request.headers.get("X-API-Key"), "test-api-key");
    assert.equal(request.headers.get("X-Request-Source"), "tests");
  }),
);
