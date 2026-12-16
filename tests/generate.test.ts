import { expect } from "bun:test";

import { ConfigProvider, Effect, Option, Result, Schema } from "effect";

import {
  type ClientConfig,
  DEFAULT_OPENAPI_SPEC,
  GENERATED_OUTPUT,
  GenerateClientError,
  OpenApiGenerator,
  generateClient,
} from "../scripts/generate-client.js";
import { effectTest } from "./effect-test.js";

const runGenerate = Effect.fnUntraced(function* (env: Record<string, string>, fail?: unknown) {
  const configs: ClientConfig[] = [];
  const result = yield* generateClient().pipe(
    Effect.provideService(OpenApiGenerator, {
      generate: (config) => {
        configs.push(config);
        return fail === undefined
          ? Effect.void
          : Effect.fail(GenerateClientError.make({ input: config.input, cause: fail }));
      },
    }),
    Effect.provideService(ConfigProvider.ConfigProvider, ConfigProvider.fromEnv({ env })),
    Effect.result,
  );
  return { configs, result };
});

effectTest("generation uses the production spec by default", () =>
  Effect.gen(function* () {
    const { configs, result } = yield* runGenerate({});

    expect(Result.isSuccess(result)).toBe(true);
    expect(configs).toHaveLength(1);
    expect(configs[0]?.input).toBe(DEFAULT_OPENAPI_SPEC);
    expect(configs[0]?.output).toMatchObject({ path: GENERATED_OUTPUT });
  }),
);

effectTest("ENDERDASH_OPENAPI_SPEC overrides the spec source", () =>
  Effect.gen(function* () {
    const { configs } = yield* runGenerate({ ENDERDASH_OPENAPI_SPEC: "./openapi.json" });

    expect(configs[0]?.input).toBe("./openapi.json");
  }),
);

effectTest("generator failures surface as a typed error with the spec source", () =>
  Effect.gen(function* () {
    const { result } = yield* runGenerate({ ENDERDASH_OPENAPI_SPEC: "./missing.json" }, "boom");

    const failure = Result.getFailure(result);
    expect(Option.isSome(failure)).toBe(true);
    expect(Option.exists(failure, Schema.is(GenerateClientError))).toBe(true);
    expect(failure.pipe(Option.map((error) => error.message))).toStrictEqual(
      Option.some("Could not generate the client from ./missing.json"),
    );
  }),
);
