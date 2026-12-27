import { BunRuntime, BunServices } from "@effect/platform-bun";
import { createClient } from "@hey-api/openapi-ts";
import { Effect, Layer } from "effect";

import {
  GENERATED_OUTPUT,
  GenerateClientError,
  OpenApiGenerator,
  generateClient,
  trimGeneratedSources,
} from "./generate-client.js";

const openApiGeneratorLayer = Layer.effect(
  OpenApiGenerator,
  Effect.gen(function* () {
    const services = yield* Effect.context<BunServices.BunServices>();
    const trim = trimGeneratedSources(GENERATED_OUTPUT).pipe(Effect.provideContext(services));
    return OpenApiGenerator.of({
      generate: (config) => {
        const failed = (cause: unknown) => GenerateClientError.make({ input: config.input, cause });
        return Effect.tryPromise({ try: () => createClient(config), catch: failed }).pipe(
          Effect.andThen(trim.pipe(Effect.mapError(failed))),
        );
      },
    });
  }),
).pipe(Layer.provide(BunServices.layer));

BunRuntime.runMain(generateClient().pipe(Effect.provide(openApiGeneratorLayer)));
