---
title: Game design document
summary: The internal design document: every system, rule, and open question behind the game.
section: design
order: 0
---

This is the internal design document behind 住みません (Sumimasen), a top-down pixel-art puzzle RPG
in which the player speaks Japanese out loud to solve problems for the people of a small town. The
pages describe what the game does, in the present tense. Where a mechanic is not built yet, the page
says so, and every number is a balance target until a measurement replaces it.

## The game in one paragraph

You just moved to a Japanese town, and you do not live here yet. You walk up to people, and when you
are close enough they hear you and you hear them. Every NPC is voiced live by Gemini 4 Live, and the
only way to talk is to speak Japanese into the microphone. Each Scenario is a small problem from a
newcomer's life, such as finding your apartment, learning which day the burnable garbage goes out, or
registering at the ward office. A seeded generator spreads the Facts of the solution across NPCs,
signs, doors, and objects, so a replay of the same Scenario asks different people different
questions. Gemini performs the NPC, but the game engine decides what the NPC may reveal or hand over,
so the player can charm an NPC but cannot talk the answer out of one.

The name is a pun. すみません ("excuse me", "sorry") is the word a newcomer says to everyone. 住みません
reads as "I don't live here", which is the newcomer's situation.

## Table of Contents

| #   | Document                                              | Answers                                                                                 |
| --- | ----------------------------------------------------- | --------------------------------------------------------------------------------------- |
| 1   | [Vision and pillars](/design/01-vision)               | What the game is, who it is for, and the rules every design decision follows.           |
| 2   | [Influences and research](/design/02-influences)      | Which games and methods the design borrows from, and what it takes from each.           |
| 3   | [Game loops](/design/03-game-loops)                   | The five nested loops, from one utterance to replaying a Chapter at a higher Level.     |
| 4   | [Conversations](/design/04-conversations)             | How Gemini 4 Live voices an NPC, the NPC card, Acts, and the Session lifecycle.         |
| 5   | [Proximity and the microphone](/design/05-proximity)  | Hearing range, Talk range, the Listener, Button NPCs, and Ambient lines.                |
| 6   | [Scenarios and the generator](/design/06-scenarios)   | Chapters, authored Scenarios, the Seed, and the five steps that build an Attempt.       |
| 7   | [Puzzles](/design/07-puzzles)                         | Puzzle templates, the Fact graph, Locks and Keys, and Map puzzles.                      |
| 8   | [Language and Levels](/design/08-language)            | Levels, Vocabulary targets, the Phrasebook, Subtitle modes, and the Japanese-only rule. |
| 9   | [Town, art, and feel](/design/09-town-and-art)        | The town, time of day, the pixel-art style, Emotes, and the screen layout.              |
| 10  | [Audio](/design/10-audio)                             | Voices, spatial audio, ducking, Ambient lines, sound effects, and music.                |
| 11  | [Technology](/design/11-technology)                   | Ritmo, PixiJS, Effect, the Workers, ephemeral tokens, replays, and multiplayer later.   |
| 12  | [Tuning](/design/12-tuning)                           | Every knob the playtests set: clock, Patience, score, radii, and timeouts.              |
| 13  | [Chapter 1: First week in town](/design/13-chapter-1) | The first Chapter's five Scenarios, with the first one specified in full.               |
| 14  | [Scope and roadmap](/design/14-scope-and-roadmap)     | What the first release contains, the milestones, and open questions.                    |

## Reference documents

| Document                                                                                             | Use it for                                                               |
| ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| [CONTEXT.md](https://github.com/elianiva/sumimasen/blob/main/CONTEXT.md)                             | The game vocabulary. Code, UI copy, and these documents use these words. |
| [Gemini Live research](https://github.com/elianiva/sumimasen/blob/main/docs/research/gemini-live.md) | What the Live API supports, with sources, as of December 2026.           |

## Conventions in these documents

- **Bold Capitalized** words, such as **Scenario**, **Fact**, and **Listener**, are game terms
  defined in [CONTEXT.md](https://github.com/elianiva/sumimasen/blob/main/CONTEXT.md).
- Japanese appears in kana or kanji with the reading in parentheses the first time it matters on a
  page, such as 燃えるゴミ (moeru gomi, burnable garbage).
- Every number is a balance target unless the text says otherwise. [Tuning](/design/12-tuning) lists
  the knobs and their starting values.
- Each page records its decisions where they apply: what the game does, the alternatives it did not
  take, and why. The repository keeps no separate decision records.
- Facts about Gemini come from Google's documentation in December 2026 and are listed with their
  sources in the research note. "Verify" marks a fact the docs state inconsistently or that the
  first spike must measure.
