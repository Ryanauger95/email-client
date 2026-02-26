/**
 * Profile Build Job Processor
 *
 * BullMQ worker processor for user profile building jobs.
 * Analyzes a user's sent emails to create or update their
 * writing style profile.
 */

import type {
  BuildProfileJobPayload,
  UpdateProfileJobPayload,
  ProfileJobResult,
} from "../types";

// TODO: Import Job type from "bullmq"
// import type { Job } from "bullmq";

/**
 * Process a profile build job (initial build).
 *
 * @param job - The BullMQ job containing the build payload
 * @returns The profile build result
 */
export async function processProfileBuildJob(
  job: { data: BuildProfileJobPayload; id?: string },
): Promise<ProfileJobResult> {
  // TODO: Import buildUserProfile from "../../ai/profile/builder"
  // TODO: Import getDefaultProvider from "../../ai/providers/factory"
  // TODO: Fetch the user's sent emails from the database (up to maxEmails)
  // TODO: Get the user's default LLM provider
  // TODO: Call buildUserProfile with the emails
  // TODO: Store the profile in the database
  // TODO: Return the result
  //
  // Implementation outline:
  //   const { userId, maxEmails = 100 } = job.data;
  //   log.info("Processing profile build job", { jobId: job.id, userId });
  //
  //   const sentEmails = await db.email.findMany({
  //     where: { account: { userId }, isDraft: false },
  //     orderBy: { sentAt: "desc" },
  //     take: maxEmails,
  //   });
  //   const provider = await getDefaultProvider(userId);
  //   const profile = await buildUserProfile(userId, sentEmails, provider);
  //   await db.userProfile.upsert({ where: { userId }, create: profile, update: profile });
  //   return { userId, emailsAnalyzed: profile.emailsAnalyzed, confidence: profile.confidence };

  void job;
  throw new Error("Not implemented: processProfileBuildJob");
}

/**
 * Process a profile update job (incremental update).
 *
 * @param job - The BullMQ job containing the update payload
 * @returns The profile update result
 */
export async function processProfileUpdateJob(
  job: { data: UpdateProfileJobPayload; id?: string },
): Promise<ProfileJobResult> {
  // TODO: Import updateProfile from "../../ai/profile/builder"
  // TODO: Fetch new sent emails since the specified date
  // TODO: Get the user's default LLM provider
  // TODO: Call updateProfile with the new emails
  // TODO: Return the result

  void job;
  throw new Error("Not implemented: processProfileUpdateJob");
}
