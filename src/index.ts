/**
 * Generated TypeScript client for the Enderdash HTTP API.
 *
 * @module
 */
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

/** The Enderdash HTTP API on the hosted app. */
export const DEFAULT_ENDERDASH_BASE_URL = "https://app.enderdash.com/api/http";

export interface EnderdashClientOptions {
  /** A user API key. The client sends it in the `X-API-Key` header. */
  apiKey?: string;
  /** The HTTP API base URL. Defaults to {@link DEFAULT_ENDERDASH_BASE_URL}. */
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

  targetClient.setConfig({
    baseUrl: options.baseUrl ?? DEFAULT_ENDERDASH_BASE_URL,
    headers,
    ...(options.fetch === undefined ? {} : { fetch: options.fetch }),
  });

  return targetClient;
}

export function createEnderdashHeyApiClient(options: EnderdashClientOptions = {}): Client {
  return configureEnderdashClient(createHeyApiClient(createConfig()), options);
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
