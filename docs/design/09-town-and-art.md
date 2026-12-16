---
title: 9. Town, art, and feel
summary: The town, time of day, the pixel-art style, Emotes, and the screen layout.
section: design
order: 9
---

The game is drawn in bright, top-down pixel art on a 16-pixel grid, with one fixed palette. The town
is small enough to learn in one Chapter and dense enough that every corner holds a sign, a person,
or a prop worth inspecting.

## The town

The first town is 坂下町 (Sakashita-chō), a fictional neighbourhood at the bottom of a hill, one train
stop from a bigger city. It is small on purpose: a station, a shopping street, an apartment block, a
school, a ward office branch, a konbini, a park, and a small shrine. Every Chapter 1 Scenario happens
somewhere in it, so the player learns the streets by walking them.

Each area is built from authored room templates. The generator places NPCs and Map objects on spawn
points inside them, but it does not move buildings or streets, so the town stays the same between
Attempts ([Scenarios](/design/06-scenarios)).

## Time of day

The clock runs in every Scenario. Time changes three things:

- **Light.** A palette swap per time band: morning, day, evening, and night. Night adds lit windows
  and street lamps as light sprites.
- **People.** Each NPC role has hours. Students walk to school in the morning, the konbini clerk
  changes at night, the ward office closes at 17:15.
- **Language.** The right greeting depends on the time, and an NPC notices a wrong one.

## Art direction

| Rule                | Value                                                                          |
| ------------------- | ------------------------------------------------------------------------------ |
| Grid                | 16 × 16 pixel tiles. Characters are 16 × 24 so heads overlap the tile above.   |
| Internal resolution | 480 × 270, scaled by a whole number to the window, so pixels stay square.      |
| Palette             | One palette of 48 colours, saturated, with warm shadows. No colour outside it. |
| Outlines            | Dark coloured outlines, not black, one pixel, on characters and props.         |
| Animation           | Walk in 4 frames per direction, talk in 2 frames, idle breathing in 2 frames.  |
| Camera              | Follows the player with a small dead zone, snaps to whole pixels.              |

The palette references are Sea of Stars for light and colour, Eastward for density, and Pokémon
HeartGold and SoulSilver for readability ([Influences](/design/02-influences#top-down-rpgs)).

AI-made sprites go through `ritmo-tools` before they enter the game, which snaps them onto a true
pixel grid and the palette, and evens out animation sheets.

## NPCs on screen

An NPC's sprite shows who they are at a glance: a uniform for a station attendant, a school bag for
a student, an apron for a shopkeeper. Every NPC has a nameplate that appears when the player is in
Talk range, written in the Level's script.

An NPC turns to face the player when the player enters its Talk range, and turns back to its task
when the player leaves. A Button NPC does not turn until the player gets its attention.

## Emotes

Emotes are the main feedback channel, because the player may have Subtitles off and may not catch
every word. Each Emote is a 12 × 12 bubble over the NPC's head that holds for 1.5 seconds.

| Emote         | Shown when                                          |
| ------------- | --------------------------------------------------- |
| Lightbulb     | A Fact or item moved to the player.                 |
| Question mark | `not_understood` was called.                        |
| Sweat drop    | Patience fell below half.                           |
| Heart         | The player did something especially polite or kind. |
| Note          | The NPC is happy, from `react(happy)`.              |
| Anger mark    | Patience is nearly empty.                           |
| Ellipsis      | The NPC is thinking, during a `BLOCKING` Act.       |

## Screen layout

The world fills the screen. The HUD holds three things and nothing else:

- The clock, top right, as the in-game time.
- The listening indicator, under the Listener, while the microphone streams.
- The bag, bottom left, as item icons, only when the player carries something.

No quest log, minimap, or objective arrow appears. The Phone friend is the quest log: the player
calls and asks.

## Feel

- A short chime plays when a Fact unlocks, with the lightbulb Emote.
- The camera nudges toward the Listener while a Conversation is Live, so the player sees the NPC's
  face.
- Footsteps change with the ground: wood, tile, gravel, and grass.
- The player's sprite bows when the input transcript shows すみません, ありがとうございます, or
  お願いします. It costs nothing and players love seeing it.
