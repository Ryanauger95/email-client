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

/** Shape of an email account record from the database */
interface EmailAccount {
  id: string;
  provider: EmailProvider;
  accessToken: string;
  refreshToken: string;
}

/** Union type of all supported email clients */
export type EmailClient = GmailClient | OutlookClient;

/**
 * Create and return the appropriate email client for the given account.
 *
 * @param account - The email account with provider type and credentials
 * @returns An instance of the correct email client
 * @throws Error if the provider type is not supported
 *
 * @example
 * ```ts
 * const account = await db.emailAccount.findUnique({ where: { id } });
 * const client = getEmailProvider(account);
 * const messages = await client.listMessages();
 * ```
 */
export function getEmailProvider(account: EmailAccount): EmailClient {
  // TODO: Decrypt the stored access/refresh tokens before creating the client
  // TODO: Return the correct client instance based on account.provider
  //
  // Implementation:
  //   switch (account.provider) {
  //     case EmailProvider.GMAIL:
  //       return new GmailClient(account.accessToken, account.refreshToken);
  //     case EmailProvider.OUTLOOK:
  //       return new OutlookClient(account.accessToken, account.refreshToken);
  //     default:
  //       throw new ProviderError(`Unsupported email provider: ${account.provider}`);
  //   }

  void account;
  throw new Error("Not implemented: getEmailProvider");
}

/**
 * Get the OAuth2 authorization URL for a given email provider.
 *
 * @param provider - The email provider to get the auth URL for
 * @param state - Optional state parameter for CSRF protection
 * @returns The OAuth2 authorization URL
 */
export function getEmailProviderAuthUrl(
  provider: EmailProvider,
  state?: string,
): string {
  // TODO: Return the correct auth URL based on provider type
  //
  // Implementation:
  //   switch (provider) {
  //     case EmailProvider.GMAIL:
  //       return GmailClient.getAuthUrl(state);
  //     case EmailProvider.OUTLOOK:
  //       return OutlookClient.getAuthUrl(state);
  //     default:
  //       throw new ProviderError(`Unsupported email provider: ${provider}`);
  //   }

  void provider;
  void state;
  throw new Error("Not implemented: getEmailProviderAuthUrl");
}
