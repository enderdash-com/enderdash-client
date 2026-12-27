# Enderdash Client

TypeScript client for the Enderdash HTTP API.

The client is generated from Enderdash's OpenAPI document. It calls the Enderdash HTTP API at `https://app.enderdash.com/api/http`. Queries are `GET` requests with query parameters, mutations are `POST` requests with a JSON body, and responses are plain JSON.

Version 0.2.0 moved the client from the removed `/api/trpc` endpoint to `/api/http`. Read [the changelog](CHANGELOG.md) to upgrade from 0.1.x.

## Install

```bash
bun add @enderdash/client
```

## Usage

```ts
import { createEnderdashClient } from "@enderdash/client";

const enderdash = createEnderdashClient({
  apiKey: process.env.ENDERDASH_API_KEY,
});

const { data: servers, error } = await enderdash.servers.listServers({
  query: { organizationSlug: "test" },
});

await enderdash.servers.updateServer({
  body: { organizationSlug: "test", serverId: "<server id>", name: "lobby-eu" },
});
```

Each method resolves to `{ data, error, response }`. When the API rejects a request, `error` holds the JSON error body, for example `{ code: "UNAUTHORIZED", message: "Unauthorized", status: 401 }`. Pass `throwOnError: true` to reject with that body instead.

To configure an existing hey-api client, for example the exported default `client`, call `configureEnderdashClient(client, options)`.

Pass `baseUrl` when targeting a local or self-hosted Enderdash app:

```ts
const enderdash = createEnderdashClient({
  apiKey: process.env.ENDERDASH_API_KEY,
  baseUrl: "https://app.enderdash.localhost:1355/api/http",
});
```

## Match a request to a server log

If your server accepts `X-Request-ID`, generate a fresh opaque ID for each call. Pass it in the call's `headers` so concurrent requests keep separate IDs. For example, with the low-level client:

```ts
import { createEnderdashHeyApiClient } from "@enderdash/client";

const client = createEnderdashHeyApiClient({
  apiKey: process.env.ENDERDASH_API_KEY,
});
const requestId = crypto.randomUUID();
const { response } = await client.get({
  url: "/servers/listServers",
  query: { organizationSlug: "test" },
  headers: { "X-Request-ID": requestId },
});
```

If you collect diagnostics, record only the operation name, request ID and `response.status`. Keep headers, URLs, request bodies and credentials out of logs. The server may assign its own ID. Browser requests need the server to allow this header through CORS.

## Regenerate

The repository includes the generated client. Regenerate it only when you intend to update the API.
In an adjacent Enderdash checkout, run `bun run generate-openapi` from its root and review
`packages/app/public/openapi.json`. Then run this command from the client checkout.

```bash
ENDERDASH_OPENAPI_SPEC=../Enderdash/packages/app/public/openapi.json bun run generate
```

You can also pass a local server's OpenAPI URL in `ENDERDASH_OPENAPI_SPEC`.
If you omit it, the generator fetches `https://app.enderdash.com/openapi.json`.

## Development

```bash
bun install --frozen-lockfile
bun run check
bun run test
bun run build
bun run pack:check
```

## Publishing

Publishing a GitHub release or starting the [publish workflow](.github/workflows/publish.yml)
manually runs the same checks before either registry receives the package.

The workflow publishes to npm and JSR with GitHub OpenID Connect tokens.

Before the first npm release, configure npm trusted publishing for `@enderdash/client` with:

- owner: `enderdash-com`
- repository: `enderdash-client`
- workflow: `publish.yml`

Before the first JSR release, create or open `@enderdash/client` on JSR, then link it to:

- repository: `enderdash-com/enderdash-client`

Then publish by creating a GitHub release for the version in `package.json`.

## Contributing and support

Read [the contribution guide](CONTRIBUTING.md) for development and review.
Use [the support guide](SUPPORT.md) for questions and issue routing.

The former `EnderDash` client exports remain available as deprecated aliases. Use the `Enderdash` exports in new integrations.
