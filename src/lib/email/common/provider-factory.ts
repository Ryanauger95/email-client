/**
 * Email Provider Factory
 *
 * Returns the correct email client instance based on the provider
 * type of a connected email account. Abstracts away provider-specific
 * client instantiation.
 */

import { GmailClient } from "../gmail/client";
import { OutlookClient } from "../outlook/client";
import { EmailProvider } from "./types";
import { ProviderError } from "@/lib/utils/errors";
import { decrypt } from "@/lib/encryption";

/** Shape of an email account record from the database */
interface EmailAccount {
  id: string;
  provider: string;
  accessToken: string;
  refreshToken: string | null;
}

/** Union type of all supported email clients */
export type EmailClient = GmailClient | OutlookClient;

/**
 * Create and return the appropriate email client for the given account.
 * Decrypts stored tokens before creating the client instance.
 *
 * @param account - The email account with provider type and encrypted credentials
 * @returns An instance of the correct email client
 * @throws ProviderError if the provider type is not supported
 */
export function getEmailProvider(account: EmailAccount): EmailClient {
  const decryptedAccessToken = decrypt(account.accessToken);
  const decryptedRefreshToken = account.refreshToken
    ? decrypt(account.refreshToken)
    : undefined;

  switch (account.provider) {
    case EmailProvider.GMAIL:
      return new GmailClient(decryptedAccessToken, decryptedRefreshToken);
    case EmailProvider.OUTLOOK:
      return new OutlookClient(decryptedAccessToken, decryptedRefreshToken);
    default:
      throw new ProviderError(
        account.provider,
        `Unsupported email provider: ${account.provider}`,
      );
  }
}

/**
 * Get the OAuth2 authorization URL for a given email provider.
 *
 * @param provider - The email provider to get the auth URL for
 * @param state - Optional state parameter for CSRF protection
 * @returns The OAuth2 authorization URL
 */
export function getEmailProviderAuthUrl(
  provider: EmailProvider | string,
  state?: string,
): string {
  switch (provider) {
    case EmailProvider.GMAIL:
      return GmailClient.getAuthUrl(state);
    case EmailProvider.OUTLOOK:
      return OutlookClient.getAuthUrl(state);
    default:
      throw new ProviderError(
        provider,
        `Unsupported email provider: ${provider}`,
      );
  }
}

/**
 * Exchange an authorization code for tokens using the appropriate provider client.
 *
 * @param provider - The email provider
 * @param code - The authorization code
 * @returns Token response from the provider
 */
export async function exchangeCodeForTokens(
  provider: EmailProvider | string,
  code: string,
): Promise<{
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  scopes: string[];
}> {
  switch (provider) {
    case EmailProvider.GMAIL:
      return GmailClient.exchangeCode(code);
    case EmailProvider.OUTLOOK:
      return OutlookClient.exchangeCode(code);
    default:
      throw new ProviderError(
        provider,
        `Unsupported email provider: ${provider}`,
      );
  }
}
