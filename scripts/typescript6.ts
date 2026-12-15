// @hey-api/openapi-ts imports the TypeScript compiler API from "typescript".
// TypeScript 7 no longer ships that API: its "typescript" entry only exports the
// version. Replace that entry with TypeScript 6. Bun runtime plugins do not call
// onResolve for package imports, so this swaps the loaded module with onLoad.
import typescript6 from "@typescript/typescript6";

Bun.plugin({
  name: "typescript6",
  setup(build) {
    build.onLoad({ filter: /\/node_modules\/typescript\/lib\/version\.cjs$/u }, () => ({
      exports: { default: typescript6, ...typescript6 },
      loader: "object",
    }));
  },
});
