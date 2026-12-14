/**
 * Generated TypeScript client for the Enderdash HTTP API.
 *
 * @module
 */
import { configureTRPCHeyApiClient } from "@trpc/openapi/heyapi";
import superjson from "superjson";

import {
  createClient as createHeyApiClient,
  createConfig,
  type Client,
} from "./generated/client/index.js";
import { Sdk } from "./generated/sdk.gen.js";

export { client } from "./generated/client.gen.js";
export type { Client } from "./generated/client/index.js";
export { Sdk } from "./generated/sdk.gen.js";
export type * from "./generated/types.gen.js";

export interface EnderdashClientOptions {
  apiKey?: string;
  baseUrl?: string;
  fetch?: typeof fetch;
  headers?: HeadersInit;
}

// oxlint-disable-next-line effecttsgo/missing-pipeable-signature -- Published non-Effect API: it configures a hey-api Client in place, and callers never pipe it.
export function configureEnderdashClient(
  targetClient: Client,
  options: EnderdashClientOptions = {},
): Client {
  const headers = new Headers(options.headers);
  if (options.apiKey !== undefined && options.apiKey !== "") {
    headers.set("X-API-Key", options.apiKey);
  }

  configureTRPCHeyApiClient(targetClient, {
    baseUrl: options.baseUrl ?? "https://app.enderdash.com/api/trpc",
    fetch: options.fetch,
    headers,
    transformer: superjson,
  });

  return targetClient;
}

export function createEnderdashHeyApiClient(options: EnderdashClientOptions = {}): Client {
  const targetClient = createHeyApiClient(
    createConfig({
      baseUrl: options.baseUrl ?? "https://app.enderdash.com/api/trpc",
    }),
  );

  return configureEnderdashClient(targetClient, options);
}

export function createEnderdashClient(options: EnderdashClientOptions = {}): Sdk {
  return new Sdk({ client: createEnderdashHeyApiClient(options) });
}

/** @deprecated Use EnderdashClientOptions. */
export type EnderDashClientOptions = EnderdashClientOptions;

/** @deprecated Use configureEnderdashClient. */
// oxlint-disable-next-line effecttsgo/missing-pipeable-signature -- Published non-Effect API: it configures a hey-api Client in place, and callers never pipe it.
export const configureEnderDashClient = configureEnderdashClient;

/** @deprecated Use createEnderdashHeyApiClient. */
export const createEnderDashHeyApiClient = createEnderdashHeyApiClient;

/** @deprecated Use createEnderdashClient. */
export const createEnderDashClient = createEnderdashClient;
