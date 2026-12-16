---
title: 6. Scenarios and the generator
summary: Chapters, authored Scenarios, the Seed, and the five steps that build an Attempt.
section: design
order: 6
---

We write every Scenario by hand as a set of rules, and a seeded generator turns those rules into one
playable Attempt. The author decides the situation, the cast, and what the player must learn. The
generator decides who knows what, where things are, and which door is locked. Gemini decides the
exact words.

Both extremes fail. A fully generated story drifts, repeats itself, and cannot be checked: nothing
proves it is solvable or that it teaches the Japanese the Level promises. A fully fixed Scenario is
solved once and then known, so a replay teaches nothing. Authored rules with a seeded layout keep
every Attempt solvable and checkable while a replay still asks different people different questions.
The cost is author time: the generator multiplies content, but every Fact and role still has a
writer.

The player picks which Scenario to play. The game has no daily seed and no random run, because a
learner chooses what to practise.

## Chapters

A Chapter is an ordered group of Scenarios that share one town and one story. The Chapter screen
shows them as a map of the town with a pin for each Scenario. A Scenario lists the Scenarios it needs
finished first, so a Chapter can be a straight line, a fork, or a set the player plays in any order.

The player picks any unlocked Scenario and a Level for it. No Scenario locks behind a Level, and the
Chapter remembers the highest Level each Scenario was finished at.

[Chapter 1](/design/13-chapter-1) is the first Chapter, "First week in town".

## What a Scenario holds

A Scenario is one content file. Its fields:

| Field              | What it sets                                                                      | Example (Garbage day)                                                       |
| ------------------ | --------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| Situation          | The real-life situation, in one line, and the phone friend's opening line.        | Sorting and putting out garbage on the right day.                           |
| Place and time     | The map area, the day of the week, the start time, and the end time.              | The apartment block and its street, Tuesday 7:30 to 8:30.                   |
| Goal               | The last node of the Fact graph.                                                  | The burnable garbage is at the right collection point before 8:30.          |
| Templates          | The puzzle templates the generator may pick from, with weights.                   | Lost item (weight 1), Relay (weight 2), Sort (weight 3).                    |
| Cast               | Roles, each with a role card, a kind (Proximity or Button), and a voice pool.     | Neighbour, building manager, collection worker, child on the way to school. |
| Facts              | The Facts the template needs, with authored wordings at each Level.               | Burnable garbage goes out on Tuesday and Friday.                            |
| Map objects        | Signs, doors, notices, and items the generator may place, each with spawn points. | The collection point sign, the building notice board, a bag of cans.        |
| Vocabulary targets | The words and phrases this Scenario teaches, by Level.                            | 燃えるゴミ, 燃えないゴミ, 何曜日, 出す.                                     |
| Unlocks            | The Scenarios that open when this one is finished.                                | The konbini at night.                                                       |

A role card is the authored part of an NPC card: the personality, the register, the personal details
the generator may choose among, and the lines the role must or must not say. The generator fills the
rest ([Conversations](/design/04-conversations#the-npc-card)).

## The Seed

Every Attempt has a Seed, a 32-bit number. The Seed and the Scenario file decide every choice the
generator makes, using Ritmo's seeded random, so the same Seed always builds the same Attempt. A
replay picks a new Seed. A bug report carries the Seed, and the Seed and the Act log replay the
Attempt ([Technology](/design/11-technology#replays)).

## The five steps that build an Attempt

1. **Fix the place and time.** Load the map area and set the clock to the Scenario's start time. The
   time sets who is present, which shops are open, and the right greeting: おはようございます before
   about 10:00, こんにちは in the day, こんばんは after dark.
2. **Choose a template.** Pick one of the Scenario's puzzle templates by weight. The template defines
   the shape of the Fact graph ([Puzzles](/design/07-puzzles#templates)).
3. **Build and place the Fact graph.** Instantiate the template's graph with the Scenario's Facts,
   then place each Fact on a holder: an NPC or a Map object. Place each Lock's Key on a holder the
   player can reach before the Lock. Validate the result ([below](#validation)), and draw again on
   failure, up to 50 times.
4. **Cast the NPCs.** Give each role a name, an age, a personal detail, and a voice from its voice
   pool, all from the Seed. Build each NPC card from the role card, the Facts placed on it, the
   player's Level, and the Vocabulary targets.
5. **Lay out the map.** Put NPCs and Map objects on their spawn points, close the doors the graph
   locks, and apply the palette for the time of day.

## Validation

A placed graph passes when all of these hold. A Scenario whose rules cannot produce a passing graph
in 50 draws fails the content test, so a broken Scenario never reaches a player.

- **Solvable.** A walk from the start reaches the Goal, opening each Lock with Keys found before it.
- **Spoken.** Every path to the Goal goes through at least two Conversations
  ([pillar 1](/design/01-vision#pillar-1-japanese-is-the-controller)).
- **Spread.** No NPC holds more than two Facts on the critical path, so the player must talk to
  several people.
- **Reachable.** Every holder stands on a tile the player can walk to before the Lock that hides it.
- **Varied.** Two Seeds of the same Scenario differ in at least one Fact holder. The content test
  checks this over 100 Seeds.
- **Timed.** The shortest solution, at the reference walking speed with three Exchanges per Fact,
  fits in half the Scenario's clock.

## Regulars

A Regular is an NPC who appears in more than one Scenario of a Chapter, such as the neighbour or the
konbini clerk. A Regular keeps the same name, face, and voice across the Chapter, whatever the Seed,
so the town feels like a place where the player knows people. The Seed varies only which Facts a
Regular holds in a given Attempt.

A Regular remembers the player across Scenarios through the Memory section of its card: whether
they have met, the player's name if the player gave it, and one line about how the last meeting went.
The browser keeps this record with the Chapter's progress.

## What the generator does not do

- It does not write new Scenarios, new roles, or new Facts. Every line of content has an author.
- It does not ask Gemini for anything while building. The build is deterministic and runs in a test
  without a network.
- It does not pick the player's words or the NPC's words. Only the Conversation does.
