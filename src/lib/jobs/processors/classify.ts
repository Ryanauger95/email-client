/**
 * Classification Job Processor
 *
 * BullMQ worker processor for email classification jobs.
 * Classifies individual threads or batches of threads using
 * the configured LLM provider.
 */

import type {
  ClassifyThreadJobPayload,
  ClassifyBatchJobPayload,
  ClassifyJobResult,
} from "../types";
import { prisma } from "@/lib/db";
import { getDefaultProvider } from "@/lib/ai/providers/factory";
import { classifyThread, classifyThreadsBatch } from "@/lib/ai/classification/classifier";
import type { ClassificationInput } from "@/lib/ai/classification/types";
import { log } from "@/lib/utils/logger";

/**
 * Build a ClassificationInput from a thread ID by fetching data from the DB.
 */
async function buildInputFromThread(
  threadId: string,
): Promise<ClassificationInput | null> {
  const thread = await prisma.emailThread.findUnique({
    where: { id: threadId },
    include: {
      emails: {
        orderBy: { receivedAt: "asc" },
        select: {
          from: true,
          to: true,
          cc: true,
          bodyText: true,
          receivedAt: true,
        },
      },
      account: { select: { email: true } },
    },
  });

  if (!thread) return null;

  return {
    threadId: thread.id,
    subject: thread.subject ?? "(no subject)",
    messages: thread.emails.map((e) => ({
      from: e.from,
      to: e.to,
      cc: e.cc,
      body: e.bodyText ?? "",
      sentAt: e.receivedAt,
    })),
    userEmail: thread.account.email,
  };
}

/**
 * Process a single thread classification job.
 */
export async function processClassifyJob(
  job: { data: ClassifyThreadJobPayload; id?: string },
): Promise<ClassifyJobResult> {
  const { threadId, userId } = job.data;
  log.info("Processing classification job", { jobId: job.id, threadId });

  const input = await buildInputFromThread(threadId);
  if (!input) {
    log.warn("Thread not found for classification", { threadId });
    return { threadId, category: "summary", priority: "low", confidence: 0 };
  }

  const provider = await getDefaultProvider(userId);
  const result = await classifyThread(input, provider);

  await prisma.threadClassification.upsert({
    where: { threadId },
    update: {
      category: result.category,
      confidence: result.confidence,
      reasoning: result.reasoning,
      suggestedAction: result.suggestedActions[0]?.type ?? null,
      modelUsed: provider.getModel(),
    },
    create: {
      threadId,
      category: result.category,
      confidence: result.confidence,
      reasoning: result.reasoning,
      suggestedAction: result.suggestedActions[0]?.type ?? null,
      modelUsed: provider.getModel(),
    },
  });

  log.info("Classification job complete", {
    jobId: job.id,
    threadId,
    category: result.category,
  });

  return {
    threadId,
    category: result.category,
    priority: result.priority,
    confidence: result.confidence,
  };
}

/**
 * Process a batch classification job.
 */
export async function processClassifyBatchJob(
  job: { data: ClassifyBatchJobPayload; id?: string },
): Promise<ClassifyJobResult[]> {
  const { threadIds, userId } = job.data;
  log.info("Processing batch classification job", {
    jobId: job.id,
    count: threadIds.length,
  });

  const inputs: ClassificationInput[] = [];
  for (const threadId of threadIds) {
    const input = await buildInputFromThread(threadId);
    if (input) inputs.push(input);
  }

  if (inputs.length === 0) {
    log.warn("No threads found for batch classification", { threadIds });
    return [];
  }

  const provider = await getDefaultProvider(userId);
  const results = await classifyThreadsBatch(inputs, provider);

  // Store all results
  const jobResults: ClassifyJobResult[] = [];
  for (let i = 0; i < results.length; i++) {
    const result = results[i];
    const threadId = inputs[i].threadId;

    await prisma.threadClassification.upsert({
      where: { threadId },
      update: {
        category: result.category,
        confidence: result.confidence,
        reasoning: result.reasoning,
        suggestedAction: result.suggestedActions[0]?.type ?? null,
        modelUsed: provider.getModel(),
      },
      create: {
        threadId,
        category: result.category,
        confidence: result.confidence,
        reasoning: result.reasoning,
        suggestedAction: result.suggestedActions[0]?.type ?? null,
        modelUsed: provider.getModel(),
      },
    });

    jobResults.push({
      threadId,
      category: result.category,
      priority: result.priority,
      confidence: result.confidence,
    });
  }

  log.info("Batch classification job complete", {
    jobId: job.id,
    classified: jobResults.length,
  });

  return jobResults;
}
