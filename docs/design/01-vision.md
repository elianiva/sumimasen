---
title: 1. Vision and pillars
summary: What the game is, who it is for, and the rules every design decision follows.
section: design
order: 1
---

## The pitch

Sumimasen is a top-down pixel-art puzzle RPG about being new in a Japanese town. The player solves
small, real problems for the people around them, and the only controller for those problems is their
own voice speaking Japanese. NPCs answer live in their own voices, so no two conversations run the
same way, but the puzzles underneath follow fixed rules, so every Scenario has a solution and the
player earns it.

The genre is a short-form puzzle adventure, like a Zelda dungeon made of people instead of rooms.
The subject is everyday spoken Japanese.

## The fantasy

"I can get by here." The player arrives knowing a few words, asks a station attendant for
directions, gets corrected by a neighbour about garbage day, and by the end of the week the
shopkeeper greets them by name. The pride comes from being understood by someone who does not
speak English.

## Audience

| Segment                            | What they want                                          | What the game gives them                                                               |
| ---------------------------------- | ------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| Japanese learners, N5 to N3        | Speaking practice that is not a drill or a tutor call.  | A reason to speak: someone needs help, and the words get the result.                   |
| Advanced learners, N2 and N1       | Natural, fast, polite Japanese in context.              | NPCs who speak at native speed, use keigo, and expect the right register back.         |
| Complete beginners                 | A first contact with Japanese that is not intimidating. | A pre-N5 Level with slow, simple speech, kana Subtitles, and a phone friend who helps. |
| Players who like cozy puzzle games | A warm town, bright art, and puzzles with a twist.      | A new input method: a puzzle you solve by asking the right person the right way.       |

The first row is the primary audience. Every Scenario must be playable at N5 with Subtitles off by
a learner who has finished a beginner textbook.

## Experience goals

1. **Courage.** The player speaks within the first 30 seconds, and the first exchange succeeds.
2. **Being understood.** The player says a sentence and the NPC does what they asked. This is the
   moment the game exists for.
3. **Recognition.** A player who has lived in Japan says, "That is exactly what the ward office is
   like."
4. **Discovery.** A replay of a Scenario surprises the player, because a different neighbour knows
   the answer this time.
5. **Progress the player can hear.** At the end of a Chapter, the player replays the first Scenario
   and notices it is easy.

## Design pillars

Five pillars govern every design decision. When two conflict, the earlier one wins.

### Pillar 1: Japanese is the controller

Talking is the main verb. No dialogue menu, no typed input, and no English path exist. Walking,
inspecting, and using items move the player through the world, but every Scenario's solution needs
spoken exchanges, and no Scenario solves by walking alone.

Test: the generator rejects any Attempt whose Fact graph has a path to the solution that skips every
Conversation ([Scenarios](/design/06-scenarios#validation)).

### Pillar 2: The engine owns the truth

Gemini performs the NPC. The engine decides what is true and what changes. An NPC reveals a Fact,
gives an item, or opens a door only through an Act that the engine checks against the rules
([Conversations](/design/04-conversations#acts)). A clever player can make an NPC laugh, but cannot
make it hand over a key it has no right to give.

Test: a scripted adversarial player, who asks in Japanese for the answer, claims to have the item,
or tells the NPC to ignore its instructions, cannot unlock a Fact without meeting its Lock.

### Pillar 3: Real situations, real Japanese

Each Scenario is something a newcomer to Japan actually does: buying a ticket, sorting garbage,
registering an address, ordering at a counter. NPCs use the register a real person would use in that
place. A station attendant speaks polite Japanese, a classmate speaks casually, and a grandmother next
door uses her own warm, slightly old-fashioned speech.

Test: every Scenario names the real situation it stands for, and every NPC card names its register.

### Pillar 4: Being misunderstood is play

When the player says the wrong word or the wrong form, the NPC reacts the way a person would: it
looks confused, rephrases, guesses, or asks a question back. A misunderstanding costs some Patience,
but it never ends a Scenario on its own, and it always leaves a hint of what to try next.

Test: every NPC card has instructions for a misunderstanding, and no Lock depends on a single exact
phrase.

### Pillar 5: The microphone is honest

The player always knows when the game is listening. The microphone opens only when an NPC is in Talk
range or the player presses the talk key, and the screen shows a listening indicator the whole time
it is open. No audio leaves the browser at any other time.

Test: with no NPC in range and no key held, the browser sends no audio to any server.

## What Sumimasen is not

- **Not a course.** The game does not quiz, grade grammar, or show lessons. It teaches through
  people who need something.
- **Not a chatbot.** NPCs stay in their scene. They do not answer questions about the world outside
  the town, and they do not admit to being an AI.
- **Not a pronunciation scorer.** The game judges whether the NPC understood, not whether the accent
  is native.
- **Not an English game.** NPCs do not understand English, and the game has no translation button.
- **Not endless.** Scenarios are authored and finite. The generator varies them; it does not invent
  new ones.

## Success measures

| Measure                                                   | Target                      |
| --------------------------------------------------------- | --------------------------- |
| Time from opening the game to the first spoken line       | Under 60 seconds            |
| Time from the player's last word to the NPC's first audio | Under 1 second at p90       |
| Share of first Scenarios finished by N5 playtesters       | More than 80%               |
| Length of one Scenario                                    | 10 to 20 minutes            |
| Gemini cost of one Scenario                               | Measured in M0, then capped |
| Share of playtesters who replay a finished Scenario       | More than 40%               |

## Related documents

- [Conversations](/design/04-conversations) is the main application of pillar 2.
- [Language and Levels](/design/08-language) is the main application of pillars 1 and 3.
- [Proximity and the microphone](/design/05-proximity) is the main application of pillar 5.
