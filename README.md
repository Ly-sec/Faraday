# Faraday

Faraday is a moderation layer for Fluxer, built on the same idea as a Faraday cage: isolate disruptive noise so it cannot flood the room.

It uses a rule pipeline:
- spam burst
- excessive mentions
- invite links (`fluxer.gg` / Discord invite links)
- excessive caps
- contextual abuse scoring

The pipeline behavior is configurable through `.env` thresholds and toggles.

Abuse scoring is lexicon-backed (`@2toad/profanity`) plus context (directedness, threats, recent message streak), with env-tunable delete thresholds.

## Quickstart

1. Install deps:

```bash
pnpm install
```

2. Create env file:

```bash
cp .env.example .env
```

3. Add your bot token in `.env`, then run:

```bash
pnpm dev
```

## Scripts

- `pnpm dev` local run with `tsx`
- `pnpm build` compile TypeScript
- `pnpm start` build + run compiled output
- `pnpm check` typecheck only

## Config

`.env` is split into these sections:
- Core
: `FLUXER_BOT_TOKEN`
- Logging
: `FARADAY_DEBUG`, `FARADAY_LOG_LEVEL`
- Global moderation switch
: `FARADAY_MODERATION_ENABLED`
- Rule toggles
: `FARADAY_RULE_SPAM_BURST_ENABLED`, `FARADAY_RULE_EXCESSIVE_MENTIONS_ENABLED`, `FARADAY_RULE_INVITE_LINK_ENABLED`, `FARADAY_RULE_EXCESSIVE_CAPS_ENABLED`, `FARADAY_RULE_CONTEXTUAL_ABUSE_ENABLED`, `FARADAY_RULE_FRAGMENTED_PROFANITY_ENABLED`
- Caps
: `FARADAY_EXCESSIVE_CAPS_RATIO`, `FARADAY_EXCESSIVE_CAPS_MIN_LENGTH`
- Spam burst
: `FARADAY_SPAM_WINDOW_MS`, `FARADAY_SPAM_MAX_MESSAGES`
- Mentions and invites
: `FARADAY_MAX_MENTIONS`, `FARADAY_BLOCK_INVITES`
- Abuse scoring
: `FARADAY_DELETE_ON_HIGH_SEVERITY`, `FARADAY_ABUSE_DELETE_SCORE`, `FARADAY_ABUSE_CONTEXT_WINDOW_MS`, `FARADAY_ABUSE_CONTEXT_HISTORY_SIZE`

Key toggles:
- `FARADAY_MODERATION_ENABLED` hard on/off switch for all moderation
- `FARADAY_RULE_*_ENABLED` enable/disable each rule independently
- `FARADAY_BLOCK_INVITES` controls Fluxer + Discord invite moderation
- `FARADAY_ABUSE_DELETE_SCORE` tunes delete strictness for contextual abuse scoring
- `FARADAY_SPAM_*` tune spam burst behavior
- `FARADAY_DEBUG` enables structured logs (off by default)
