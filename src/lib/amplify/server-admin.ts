import { createClient } from "@aws-amplifygen3/backend-client-js";
import { fromNodeProviderChain } from "@aws-sdk/credential-providers";

export type AmplifyAdminClient = ReturnType<typeof createClient>;

let adminClient: AmplifyAdminClient | undefined;

/**
 * Server-only Amplify Gen 3 SigV4-authenticated admin client (service_role).
 * Uses the environment's IAM role (amplifygen3:Connect) with zero static secret keys.
 * NEVER import this module from a 'use client' component.
 */
export function getServerAdminBackend(): AmplifyAdminClient | null {
  const url = process.env.AMPLIFY_BACKEND_URL;
  if (!url) return null;

  if (!adminClient) {
    adminClient = createClient(url, {
      awsCredentialsProvider: fromNodeProviderChain(),
    });
  }
  return adminClient;
}
