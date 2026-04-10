import {RuleAction, ModerationInput, ModerationRule, PipelineResult, RuleContext, Severity} from "../types.js";

const severityWeight: Record<Severity, number> = {
  low: 1,
  medium: 2,
  high: 3
};

const actionWeight: Record<RuleAction, number> = {
  none: 0,
  warn: 1,
  delete: 2,
  escalate: 3
};

function maxSeverity(a: Severity | null, b: Severity): Severity {
  if (!a) {
    return b;
  }

  return severityWeight[a] >= severityWeight[b] ? a : b;
}

function maxAction(a: RuleAction, b: RuleAction): RuleAction {
  return actionWeight[a] >= actionWeight[b] ? a : b;
}

export class ModerationPipeline {
  constructor(
    private readonly rules: ModerationRule[],
    private readonly context: RuleContext
  ) {}

  run(input: ModerationInput): PipelineResult {
    const hits = [];
    let highestSeverity: Severity | null = null;
    let action: RuleAction = "none";

    for (const rule of this.rules) {
      const result = rule.evaluate(input, this.context);
      if (!result.hit) {
        continue;
      }

      hits.push(result.hit);
      highestSeverity = maxSeverity(highestSeverity, result.hit.severity);
      action = maxAction(action, result.hit.suggestedAction);
    }

    return {
      action,
      highestSeverity,
      hits
    };
  }
}
