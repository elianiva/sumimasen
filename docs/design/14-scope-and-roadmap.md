---
title: 14. Scope and roadmap
summary: What the first release contains, the milestones, and open questions.
section: design
order: 14
---

The first release is Chapter 1, single player, in a desktop browser. Every milestone ends with
something a person can play, and the first one exists only to find out whether a live voice NPC is
fast, cheap, and obedient enough to build on.

## What the first release contains

- The town of 坂下町, with the areas Chapter 1 needs.
- The five Scenarios of [Chapter 1](/design/13-chapter-1).
- Five Regulars and about 15 other roles.
- All six Levels and all three Subtitle modes.
- The Phone, the Phrasebook, and the result screen.
- Proximity voice, the Listener, Button NPCs, and Ambient lines.
- Local progress, settings, and replays from a bug report.

## Scope rules

- A feature that needs English in the world is out.
- A feature that lets Gemini decide state without an Act is out.
- A new template enters only when a Scenario needs it.
- A new Chapter starts only after the previous one passes playtests.

## Milestones

| #   | Milestone             | Done when                                                                                                                                                                                                   |
| --- | --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| M0  | Voice spike           | One NPC in an empty room, with a token from the Worker, the NPC card, and two Acts. We measure latency, the refusal rate of the fixed rules, idle Session billing, and the cost of a 3-minute Conversation. |
| M1  | One Scenario, greybox | Scenario 1 plays end to end with placeholder art: proximity, Listener, Acts, Fact graph, generator, Phone. Voice audition done.                                                                             |
| M2  | One Scenario, real    | Scenario 1 with final art, audio, Emotes, Subtitles, Phrasebook, and result screen. Five N5 playtesters.                                                                                                    |
| M3  | Chapter 1             | All five Scenarios, Regulars' Memory, the Chapter screen, and the tuning set from playtests.                                                                                                                |
| M4  | Release               | Cost cap, rate limits, error reporting, accessibility pass, and a public build.                                                                                                                             |
| M5  | Co-op (later)         | Two players in one Attempt with lockstep and one owner per Session.                                                                                                                                         |

M0 can end the project as designed. If latency is above 1.5 seconds at p90, or NPCs share Locked
Facts in more than 1 in 20 adversarial turns, the design changes before M1: for example, a
push-to-talk fallback, or Acts that the engine speaks with text-to-speech instead of Gemini.

## Out of scope

- Mobile browsers and native apps.
- Pronunciation scoring.
- User-made Scenarios.
- Languages other than Japanese.
- Accounts. Progress stays in the browser until multiplayer needs an identity.

## Open questions

- Does Gemini 4 Live keep the Level limits through a whole Conversation, or does it need a context
  update every few turns?
- Can an ephemeral token lock the setup message, so a modified client cannot change the NPC card?
- How does a player who has no microphone, or cannot speak, play? A typed-Japanese mode would keep the
  language rule but break the audio-only promise.
- In co-op, can two players talk to one NPC at once, and whose Session hears whom?
- Should voice chat between co-op players use proximity too?
- What does a later Chapter look like: a new town, or new places in 坂下町?
