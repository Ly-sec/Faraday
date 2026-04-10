export type Severity = "low" | "medium" | "high";

export type RuleAction = "none" | "warn" | "delete" | "escalate";

export type ModerationInput = {
  messageId: string;
  guildId?: string;
  channelId: string;
  authorId: string;
  authorIsBot: boolean;
  content: string;
  mentions: number;
  timestampMs: number;
};

export type RuleContext = {
  getRecentMessageTimes(userId: string): number[];
  setRecentMessageTimes(userId: string, timestamps: number[]): void;
  getRecentMessageContents(userId: string): Array<{content: string; timestampMs: number}>;
  setRecentMessageContents(userId: string, messages: Array<{content: string; timestampMs: number}>): void;
};

export type RuleHit = {
  ruleId: string;
  reason: string;
  severity: Severity;
  suggestedAction: RuleAction;
  confidence: number;
};

export type RuleEvaluation = {
  hit?: RuleHit;
};

export type ModerationRule = {
  id: string;
  evaluate(input: ModerationInput, context: RuleContext): RuleEvaluation;
};

export type PipelineResult = {
  action: RuleAction;
  highestSeverity: Severity | null;
  hits: RuleHit[];
};
