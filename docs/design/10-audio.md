---
title: 10. Audio
summary: Voices, spatial audio, ducking, Ambient lines, sound effects, and music.
section: design
order: 10
---

Audio is the main channel of the game, so the mix gives the Listener's voice priority over
everything. Music and the town sit underneath it, and they duck whenever an NPC or the player speaks.

## Voices

Gemini 4 Live has over 2,000 preset voices. Each role in a Scenario has a voice pool, a short list of
preset voices that fit its age and character, and the Seed picks one. A Regular keeps one voice for the
whole Chapter ([Scenarios](/design/06-scenarios#regulars)).

The voice library is large, but not every voice speaks natural Japanese. The audition step of M1
listens to the library in Japanese and builds the list of usable voices, tagged by apparent age and
tone. Custom voice replication exists for Tier 3 projects, but the game does not use it.

## Spatial audio

The Listener's voice and Ambient lines play through Web Audio panner nodes at the NPC's position, so a
voice comes from the left when the NPC stands to the left. Distance lowers the volume of Ambient
lines. The Listener's voice keeps full volume in Talk range, because the player needs to hear it.

## The mix

| Layer            | Volume while idle | Volume while someone speaks        |
| ---------------- | ----------------- | ---------------------------------- |
| Listener's voice | n/a               | 100%                               |
| Phone friend     | n/a               | 100%, centred, with a phone filter |
| Ambient lines    | 70%               | 25%                                |
| Town ambience    | 60%               | 30%                                |
| Music            | 50%               | 20%                                |
| Sound effects    | 80%               | 60%                                |

Ducking starts when the player's voice crosses the voice level threshold, or when the Listener's audio
starts, and releases 400 milliseconds after both stop.

## Ambient lines

Ambient lines are short recorded lines that NPCs say without a Session, such as いらっしゃいませ, a
greeting to a neighbour, or a laugh. Each role card lists 5 to 10 lines. The build step renders them
with Gemini text-to-speech in each NPC's voice and caches the audio, so an Ambient line costs nothing
at play time. Verify in M1 that the text-to-speech model offers the same preset voices as Gemini 4
Live; if not, Ambient lines use the nearest match and Regulars keep one voice for both.

## Sound effects

`ritmo-tools sound` keeps sound effects as recipes the agent writes and a person auditions. The game
needs about 30: footsteps on four grounds, doors, a gate, a vending machine, the unlock chime, each
Emote's pop, the phone ring and hang-up, and the result screen sting.

## Music

Each area has a short loop, and time of day changes its arrangement: the station is busy in the
morning and sparse at night. `ritmo-tools` music builds loops from a hummed theme. Music stays simple
and low so it never competes with speech.
