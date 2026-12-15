# Changelog

## 0.2.1

All 140 API methods now return typed success data. For example, TypeScript knows that each server in `result.data` from `servers.listServers()` has a `name` and an `id`. Dates remain strings in HTTP responses. The client does not validate responses at runtime.

## 0.2.0

Enderdash replaced its tRPC API with oRPC. The `/api/trpc` endpoint no longer exists, so every request from 0.1.x fails. This release calls the OpenAPI-compatible endpoint `/api/http` instead.

### Breaking changes

- The default base URL is now `https://app.enderdash.com/api/http`. If you pass `baseUrl`, change `/api/trpc` to `/api/http`.
- Requests and responses are plain JSON. The client no longer uses `superjson`, and the `@trpc/openapi` and `superjson` dependencies are gone.
- Query inputs are plain query parameters. Replace `query: { input: { ... } }` with `query: { ... }`.
- Responses are no longer wrapped. Read `data` instead of `data.result.data`. Dates arrive as ISO strings, not `Date` objects.
- Request paths use slashes: `/servers/listServers` instead of `/servers.listServers`. This matters only if you call `client.get` or `client.post` with a URL yourself.
- Error responses are typed JSON bodies with `code`, `message` and `status`, for example `{ "code": "UNAUTHORIZED", "status": 401 }`. They replace the tRPC error envelope.
- The success types in the current Enderdash OpenAPI document have no response schema, so `data` is typed as `unknown`. Narrow it in your code.
- Methods that Enderdash renamed or removed:

  | 0.1.x                                                             | 0.2.0                                                                                                                   |
  | ----------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
  | `servers.createOAuthClient`                                       | `organizations.createGameOAuthClient`                                                                                   |
  | `servers.listOAuthClients`                                        | `organizations.listGameOAuthClients`                                                                                    |
  | `servers.rotateOAuthClientSecret`                                 | `organizations.rotateGameOAuthClientSecret`                                                                             |
  | `ocelot.listOcelotConversations`                                  | `ocelot.listOcelotThreads`                                                                                              |
  | `ocelot.getOcelotConversation`                                    | `ocelot.getOcelotThread`                                                                                                |
  | `ocelot.deleteOcelotConversation`                                 | `ocelot.deleteOcelotThread`                                                                                             |
  | `ocelot.preflightToolAction`                                      | removed                                                                                                                 |
  | `activity.listAlertDestinations`, `create…`, `update…`, `delete…` | `alerts.listContactPoints`, `create…`, `update…`, `delete…`                                                             |
  | `activity.listAlertRules`, `create…`, `update…`, `delete…`        | `alerts.listRoutingPolicies`, `create…`, `update…`, `delete…` and `alerts.getBuiltInRules`, `alerts.updateBuiltInRules` |
  | `activity.listAlertDeliveries`                                    | `alerts.listDeliveries`                                                                                                 |

  The alert methods have new inputs. Check the generated types before you move a call.

The exported functions and types keep their names: `createEnderdashClient`, `createEnderdashHeyApiClient`, `configureEnderdashClient`, `EnderdashClientOptions`, `Sdk`, `Client`, `client` and the generated types. The deprecated `EnderDash` aliases remain.

### Added

- `DEFAULT_ENDERDASH_BASE_URL` exports the default base URL.
- The SDK covers the new Enderdash procedures, for example `alerts`, `chat`, `knowledge`, `notifications` and `pwa`.

### Migration

```ts
// 0.1.x
const result = await enderdash.servers.listServers({
  query: { input: { organizationSlug: "test" } },
});
const servers = result.data?.result.data;

// 0.2.0
const { data: servers, error } = await enderdash.servers.listServers({
  query: { organizationSlug: "test" },
});
if (error) {
  console.error(error.code, error.message);
}
```

Mutations keep their `body` shape:

```ts
await enderdash.servers.updateServer({
  body: { organizationSlug: "test", serverId: "<server id>", name: "lobby-eu" },
});
```
