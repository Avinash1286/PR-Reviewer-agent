import { App } from "@octokit/app";
import { Octokit } from "@octokit/rest"; // This import is used now

// Ensure required environment variables are present
if (!process.env.GITHUB_APP_ID || !process.env.GITHUB_PRIVATE_KEY || !process.env.WEBHOOK_SECRET) {
  throw new Error("Missing required GitHub App environment variables.");
}

const appId = process.env.GITHUB_APP_ID;
const privateKey = process.env.GITHUB_PRIVATE_KEY;
const webhookSecret = process.env.WEBHOOK_SECRET;

const app = new App({
  appId,
  privateKey,
  webhooks: {
    secret: webhookSecret,
  },
  // --- FIX ADDED HERE ---
  // We explicitly tell the App instance to use the full Octokit class
  // from "@octokit/rest". This ensures that any client it creates
  // will have all the necessary methods like .issues, .pulls, etc.
  Octokit: Octokit,
});

const installationOctokits = new Map<number, Octokit>();

/**
 * Provides an authenticated Octokit instance for a given installation ID.
 * Caches instances to avoid re-authenticating for every request.
 */
export async function getInstallationOctokit(installationId: number): Promise<Octokit> {
  if (installationOctokits.has(installationId)) {
    return installationOctokits.get(installationId)!;
  }

  // Now, this call will correctly return a full-featured Octokit instance
  const installationOctokit = (await app.getInstallationOctokit(
    installationId
  )) as Octokit;

  installationOctokits.set(installationId, installationOctokit);
  return installationOctokit;
}

export const verifyWebhookSignature = app.webhooks.verify;