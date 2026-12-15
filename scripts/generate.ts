import { BunRuntime } from "@effect/platform-bun";
import { createClient } from "@hey-api/openapi-ts";
import { Effect, Layer } from "effect";

import { GenerateClientError, OpenApiGenerator, generateClient } from "./generate-client.js";

const openApiGeneratorLayer = Layer.succeed(OpenApiGenerator, {
  generate: (config) =>
    Effect.tryPromise({
      try: () => createClient(config),
      catch: (cause) => GenerateClientError.make({ input: config.input, cause }),
    }).pipe(Effect.asVoid),
});

BunRuntime.runMain(generateClient().pipe(Effect.provide(openApiGeneratorLayer)));
