/**
 * File Context Enrichment
 *
 * Automatically searches the user's file manifest for files relevant
 * to an email thread. Extracts keywords from the thread subject and
 * recent message bodies, then queries the file index for matches.
 */

import { prisma } from "@/lib/db";
import { log } from "@/lib/utils/logger";

export interface SuggestedFile {
  id: string;
  name: string;
  path: string;
  mimeType: string;
  provider: string;
  connectionId: string;
  relevance: number;
  webViewLink: string | null;
}

interface ThreadContext {
  subject: string;
  messages: Array<{ body: string }>;
  userEmail: string;
}

/**
 * Extract file-related keywords from thread content.
 * Looks for filenames with extensions, document references, and key nouns.
 */
function extractFileKeywords(thread: ThreadContext): string[] {
  const allText = [
    thread.subject,
    ...thread.messages.slice(-5).map((m) => m.body),
  ].join(" ");

  const keywords: Set<string> = new Set();

  // Match filenames with extensions (e.g., "report.pdf", "budget.xlsx")
  const fileNamePattern = /\b[\w-]+\.(pdf|docx?|xlsx?|pptx?|csv|txt|png|jpg|jpeg|gif|zip|md)\b/gi;
  const fileMatches = allText.match(fileNamePattern);
  if (fileMatches) {
    for (const match of fileMatches) {
      keywords.add(match.toLowerCase());
      // Also add the stem without extension
      const stem = match.replace(/\.\w+$/, "");
      if (stem.length >= 3) keywords.add(stem.toLowerCase());
    }
  }

  // Look for common file reference phrases and extract the noun after them
  const refPatterns = [
    /(?:attach(?:ed|ing)?|see|find|check|review|look at|refer to|open)\s+(?:the\s+)?["']?([a-zA-Z][\w\s-]{2,30})["']?/gi,
  ];
  for (const pattern of refPatterns) {
    let match;
    while ((match = pattern.exec(allText)) !== null) {
      const term = match[1].trim().toLowerCase();
      // Filter out common non-file words
      if (term.length >= 3 && !STOP_WORDS.has(term)) {
        keywords.add(term);
      }
    }
  }

  return Array.from(keywords).slice(0, 8);
}

const STOP_WORDS = new Set([
  "the", "this", "that", "into", "your", "will", "have", "been",
  "with", "from", "they", "them", "their", "what", "when", "where",
  "which", "about", "would", "could", "should", "there", "these",
  "those", "other", "some", "more", "here", "just", "also",
  "email", "message", "thread", "reply", "thanks", "thank", "please",
  "below", "above", "following", "attached", "attachment",
]);

/**
 * Search the user's file manifest for files relevant to the thread.
 * Returns up to `maxFiles` matching files sorted by relevance.
 */
export async function findRelevantFiles(
  userId: string,
  thread: ThreadContext,
  maxFiles: number = 5,
): Promise<SuggestedFile[]> {
  const keywords = extractFileKeywords(thread);

  if (keywords.length === 0) {
    return [];
  }

  log.info("File context: extracted keywords", { userId, keywords });

  // Find the user's active file connections
  const connections = await prisma.fileConnection.findMany({
    where: { userId, isActive: true },
    select: { id: true },
  });

  if (connections.length === 0) return [];

  const connectionIds = connections.map((c) => c.id);

  // Search for each keyword and aggregate results
  const fileScores = new Map<string, { file: SuggestedFile; score: number }>();

  for (const keyword of keywords) {
    const matches = await prisma.fileManifest.findMany({
      where: {
        connectionId: { in: connectionIds },
        isFolder: false,
        name: { contains: keyword, mode: "insensitive" },
      },
      include: { connection: { select: { provider: true } } },
      take: 10,
    });

    for (const match of matches) {
      const nameLower = match.name.toLowerCase();
      const keywordLower = keyword.toLowerCase();

      // Score: exact match > starts with > contains
      let score = 0.4;
      if (nameLower === keywordLower || nameLower === `${keywordLower}.${match.mimeType?.split("/")[1]}`) {
        score = 1.0;
      } else if (nameLower.startsWith(keywordLower)) {
        score = 0.8;
      } else if (nameLower.includes(keywordLower)) {
        score = 0.6;
      }

      const existing = fileScores.get(match.id);
      if (existing) {
        // Multiple keyword hits boost the score
        existing.score = Math.min(1.0, existing.score + score * 0.3);
      } else {
        fileScores.set(match.id, {
          file: {
            id: match.id,
            name: match.name,
            path: match.path,
            mimeType: match.mimeType ?? "application/octet-stream",
            provider: match.connection.provider,
            connectionId: match.connectionId,
            relevance: score,
            webViewLink: match.webViewLink,
          },
          score,
        });
      }
    }
  }

  // Sort by score descending, return top N
  const sorted = Array.from(fileScores.values())
    .sort((a, b) => b.score - a.score)
    .slice(0, maxFiles);

  const results = sorted.map(({ file, score }) => ({
    ...file,
    relevance: Math.round(score * 100) / 100,
  }));

  log.info("File context: found relevant files", {
    userId,
    fileCount: results.length,
  });

  return results;
}
