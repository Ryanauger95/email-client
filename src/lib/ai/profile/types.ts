/**
 * User Profile & Writing Analysis Types
 *
 * Types for the AI-powered user profiling system that analyzes
 * a user's sent emails to learn their writing style, tone,
 * and communication patterns.
 */

/** Analysis of a user's writing tone and style */
export interface ToneAnalysis {
  /** Overall formality level (0.0 = very casual, 1.0 = very formal) */
  formalityScore: number;
  /** Descriptive labels for the detected tone */
  toneLabels: string[];
  /** How the tone varies by recipient type */
  toneByContext: {
    /** Tone when writing to superiors */
    toSuperiors: string;
    /** Tone when writing to peers */
    toPeers: string;
    /** Tone when writing to direct reports */
    toDirectReports: string;
    /** Tone when writing to external contacts */
    toExternal: string;
  };
  /** Common greeting styles used */
  greetingStyles: string[];
  /** Common sign-off styles used */
  signOffStyles: string[];
}

/** Patterns extracted from a user's writing */
export interface WritingPatterns {
  /** Average sentence length in words */
  averageSentenceLength: number;
  /** Average email length in words */
  averageEmailLength: number;
  /** Frequently used phrases */
  commonPhrases: string[];
  /** Vocabulary complexity score (0.0 = simple, 1.0 = complex) */
  vocabularyComplexity: number;
  /** Whether the user tends to use bullet points */
  usesBulletPoints: boolean;
  /** Whether the user tends to use numbered lists */
  usesNumberedLists: boolean;
  /** Common response time patterns */
  responseTimePatterns: {
    /** Average reply time in hours by priority */
    urgent: number;
    normal: number;
  };
}

/** The complete profile data for a user */
export interface ProfileData {
  /** User ID this profile belongs to */
  userId: string;
  /** Tone analysis results */
  tone: ToneAnalysis;
  /** Writing pattern analysis */
  patterns: WritingPatterns;
  /** Summary description of the user's writing style */
  styleSummary: string;
  /** Number of emails analyzed to build this profile */
  emailsAnalyzed: number;
  /** When this profile was last updated */
  lastUpdatedAt: Date;
  /** Confidence in the profile accuracy (0.0 to 1.0) */
  confidence: number;
}

/** Input for profile building */
export interface ProfileBuildInput {
  userId: string;
  /** Sent emails to analyze for writing style */
  sentEmails: Array<{
    to: string[];
    cc: string[];
    subject: string;
    body: string;
    sentAt: Date;
  }>;
}
