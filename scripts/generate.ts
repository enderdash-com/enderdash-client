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

// oxlint-disable-next-line eslint/no-restricted-properties -- `bun run generate` entry point: it runs the program once, and the package has no platform runtime that provides runMain.
await Effect.runPromise(generateClient().pipe(Effect.provide(openApiGeneratorLayer)));
