import {
  createClient,
  createClientFromEnv,
} from "@aws-amplifygen3/backend-client-js";

export type AmplifyBackendClient = ReturnType<typeof createClient>;

let browserClient: AmplifyBackendClient | undefined;

export function isBackendConfiguredInBrowser(): boolean {
  return Boolean(
    process.env.AMPLIFY_BACKEND_URL &&
      process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY
  );
}

/**
 * Browser-safe singleton client using Amplify Gen 3's inlined backend URL & publishable key.
 * Call only inside 'use client' effects or event handlers (never during SSR render).
 */
export function getBrowserBackend(): AmplifyBackendClient | null {
  if (typeof window === "undefined") return null;
  if (!isBackendConfiguredInBrowser()) return null;

  if (!browserClient) {
    browserClient = createClient(
      process.env.AMPLIFY_BACKEND_URL!,
      process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY!
    );
  }
  return browserClient;
}

/**
 * Server-side client for SSR / Route Handlers. Returns null gracefully when
 * AMPLIFY_BACKEND_URL is not yet provisioned (e.g. standalone next build or offline demo).
 */
export function getServerBackend(): AmplifyBackendClient | null {
  if (
    !process.env.AMPLIFY_BACKEND_URL ||
    !process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY
  ) {
    return null;
  }
  try {
    return createClientFromEnv();
  } catch {
    return null;
  }
}
