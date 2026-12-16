---
title: 2. Influences and research
summary: Which games and methods the design borrows from, and what it takes from each.
section: design
order: 2
---

Sumimasen borrows its look from top-down RPGs, its puzzle structure from lock-and-key dungeon design,
and its core idea, talking to characters in free speech, from a small set of conversation games.
This page names each influence and the one thing the design takes from it.

## Top-down RPGs

| Game                             | What the design takes                                                                      |
| -------------------------------- | ------------------------------------------------------------------------------------------ |
| Pokémon HeartGold and SoulSilver | Readability: a 16-pixel grid, clear silhouettes, and a town the player learns in one walk. |
| Eastward                         | Density: small towns packed with detail, signs, and props that reward looking closely.     |
| Sea of Stars                     | Light and colour: saturated palettes and time of day as a change of light.                 |
| Mother 3                         | Tone: ordinary people, odd humour, and warmth that turns sad without warning.              |

The design takes none of their combat. Sumimasen has no battles and no health.

## Dungeons as lock-and-key graphs

Joris Dormans and Sander Bakkes describe Zelda dungeons as mission graphs: a set of locks, the keys
that open them, and the order the player must find them in. A generator can build the graph first and
lay out the space after, which keeps every generated dungeon solvable.

Sumimasen uses the same method with people in place of rooms. A Lock is a condition, such as "the
landlord gives the key only after you introduce yourself", and a Key is a Fact or an item. The
generator builds the Fact graph for a Scenario, then places Facts on NPCs and Map objects
([Puzzles](/design/07-puzzles#the-fact-graph)).

## Conversation games

| Game      | What the design takes                                                                                                                                                                                                                          |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Façade    | The promise of free input with characters, and its cost: when the parser fails, the player feels ignored. Sumimasen answers a failure with a visible reaction and a hint ([pillar 4](/design/01-vision#pillar-4-being-misunderstood-is-play)). |
| Event[0]  | One character, typed free input, and a puzzle that the character holds. The character's mood is a mechanic.                                                                                                                                    |
| Her Story | Facts the player assembles from fragments, where the player's own question is the search key.                                                                                                                                                  |

## Language learning games

| Game or method                                   | What the design takes                                                                                                                                                                 |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Immersion and comprehensible input               | Speech slightly above the learner's level, with context that makes it understandable. Levels set the NPC's speech so it stays in this range ([Language](/design/08-language#levels)). |
| やさしい日本語 (yasashii nihongo, easy Japanese) | Japanese simplified for newcomers, used by Japanese municipalities for residents who are still learning. The phone friend explains words in it instead of in English.                 |
| Tandem and conversation exchange                 | The value of a real listener. The NPC must understand the player for anything to happen.                                                                                              |

## Ritmo and its games

Ritmo is the ECS runtime the game runs on ([Technology](/design/11-technology)). Its games, such as
Inkline Town and Spirit Call, show the shape a Ritmo game takes: rules in a headless simulation that
tests run without a screen, a PixiJS host that draws, and Effect for everything around it. The Town
demo on the Ritmo site, where two players walk and press a key to talk, is the closest existing
picture of Sumimasen's town layer.

## Sources

- Joris Dormans and Sander Bakkes, "Generating Missions and Spaces for Adaptable Play Experiences",
  IEEE Transactions on Computational Intelligence and AI in Games, 2011.
- Ritmo documentation, <https://ritmo.typeonce.dev/docs/>.
- Gemini Live API documentation, listed in the
  [research note](https://github.com/elianiva/sumimasen/blob/main/docs/research/gemini-live.md).
