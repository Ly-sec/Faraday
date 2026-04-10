import {env} from "../config/env.js";
import {PipelineResult} from "../moderation/types.js";
import {BotRuntime, FluxerMessage} from "./types.js";

export async function handlePipelineResult(runtime: BotRuntime, message: FluxerMessage, result: PipelineResult): Promise<void> {
  if (result.action === "none") {
    return;
  }

  if (result.action === "delete" && env.FARADAY_DELETE_ON_HIGH_SEVERITY) {
    await runtime.deleteMessage(message);
    runtime.logModerationAction({action: "delete", message, hits: result.hits});
    return;
  }

  runtime.logModerationAction({action: "escalate", message, hits: result.hits});
}
