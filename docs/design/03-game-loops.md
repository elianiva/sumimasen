---
title: 3. Game loops
summary: The five nested loops, from one utterance to replaying a Chapter at a higher Level.
section: design
order: 3
---

Sumimasen has five nested loops, and each feeds the one above it. The shortest loop, one spoken
line and its answer, must feel good on its own, because the player repeats it a hundred times in a
Scenario.

| Loop | Name         | What the player does                                     | How long it runs        |
| ---- | ------------ | -------------------------------------------------------- | ----------------------- |
| L4   | Mastery      | Replays Chapters at a higher Level or with Subtitles off | Unbounded               |
| L3   | Chapter      | Plays the Scenarios of a Chapter, in any order it allows | 1 to 2 hours            |
| L2   | Scenario     | Arrives, explores, solves the problem, reaches the Goal  | 10 to 20 minutes        |
| L1   | Conversation | Approaches an NPC, talks, gets or misses a Fact          | 30 seconds to 3 minutes |
| L0   | Exchange     | Says one line, hears the answer, reads the reaction      | 3 to 15 seconds         |

## L0: Exchange (3 to 15 seconds)

The player says one line, and the NPC answers.

1. **Speak.** The listening indicator pulses while the player talks. Gemini's voice activity
   detection decides when the line ends.
2. **Hear.** The NPC answers within about one second. Its sprite plays a talk animation, and with
   Subtitles on, the line appears in a bubble over its head.
3. **Read the reaction.** An Emote appears over the NPC: a lightbulb when a Fact unlocks, a question
   mark when it did not understand, a sweat drop when it is losing Patience, a heart when the player
   was especially polite.

The reaction carries the feedback, so the player learns whether they were understood even with
Subtitles off and without understanding every word of the answer.

## L1: Conversation (30 seconds to 3 minutes)

```mermaid
flowchart LR
  approach[Approach] --> greet[Greet] --> ask[Ask] --> react[React] --> close[Close]
  react -->|not understood| ask
  react -->|Fact unlocked| close
```

| Step     | What the player does                            | What the game provides                                                   |
| -------- | ----------------------------------------------- | ------------------------------------------------------------------------ |
| Approach | Walks into an NPC's Hearing range.              | The Session opens in the background ([Proximity](/design/05-proximity)). |
| Greet    | Says the greeting that fits the time and place. | A Proximity NPC greets first. The right greeting raises Patience.        |
| Ask      | Asks for what they need, in their own words.    | The NPC answers in character, at the player's Level.                     |
| React    | Rephrases, follows up, or thanks the NPC.       | Emotes, Patience, and an Act when a Lock opens.                          |
| Close    | Says goodbye or walks away.                     | The NPC says goodbye. The Session closes after the Linger time.          |

Rules that keep this loop deep:

- **The player chooses the words.** No phrase list appears on screen during a Conversation. The
  Phrasebook is open between Conversations, not during them.
- **Order matters.** Greeting first, asking politely, and thanking at the end change the NPC's
  Patience, the same way they change a real person's mood.
- **NPCs remember the Attempt.** An NPC who already gave a Fact says so and repeats it more
  briefly. An NPC the player was rude to stays cooler for the rest of the Attempt.

## L2: Scenario (10 to 20 minutes)

```mermaid
flowchart LR
  arrive[Arrive] --> explore[Explore] --> talk([L1 Conversations]) --> facts[Facts] --> locks[Locks open] --> goal[Goal]
  facts -->|new place or person| explore
```

The player arrives with one sentence of motivation, spoken by the phone friend, such as "you need
to get your residence card registered today". The Goal is the last node of the Fact graph. Facts
open Map puzzles, and Map puzzles reveal new NPCs and new Facts, so the Scenario alternates between
talking and walking.

A Scenario ends when the player reaches the Goal, or when an ending knob fires, such as the clock
reaching closing time ([Tuning](/design/12-tuning#ending)). The result screen shows what the player
did, not a grade ([Language](/design/08-language#the-result-screen)).

## L3: Chapter (1 to 2 hours)

A Chapter is a group of Scenarios that share a place and a story, such as the first week in town.
Finishing a Scenario unlocks the next ones the Chapter lists, and some Scenarios open in any order.
The town stays the same across a Chapter, so the player learns its streets and its people, and NPCs
from earlier Scenarios appear again as Regulars ([Scenarios](/design/06-scenarios#regulars)).

## L4: Mastery (unbounded)

The player replays any finished Scenario at any Level and Subtitle mode. A new Seed changes who knows
what, so a replay is a new puzzle with familiar people. The Chapter screen marks each Scenario with
the highest Level the player finished it at, with Subtitles off or on.

## What the loops leave out

- **No daily login, no streak.** The game does not ask the player to come back, and a missed day
  costs nothing.
- **No grind.** No currency or experience points. Progress is which Scenarios the player can finish
  at which Level.
