---
title: 5. Proximity and the microphone
summary: Hearing range, Talk range, the Listener, Button NPCs, and Ambient lines.
section: design
order: 5
---

Talking works by walking close to someone. Each NPC has a Hearing range, where its Session opens in
the background, and a smaller Talk range, where the microphone streams to it. Only one NPC, the
Listener, hears the player at a time.

Proximity sits between the two obvious options. An always-open microphone feels natural, but Gemini
bills input the whole time it listens, and a microphone that is always on is a privacy problem.
Push-to-talk is cheap and clear, but it turns talking into a menu action and breaks the feeling of
walking up to a person. Proximity streams only while the player stands next to someone, so it costs
close to push-to-talk and feels close to an open microphone. Button NPCs keep push-to-talk where it
fits the fiction.

## Two ranges per NPC

| Range         | Starting radius | What happens when the player enters                                        |
| ------------- | --------------- | -------------------------------------------------------------------------- |
| Hearing range | 5 tiles         | The Session opens with the NPC card. Microphone and speaker stay off.      |
| Talk range    | 2 tiles         | The NPC becomes the Listener if it is the nearest. The microphone streams. |

Opening a Session takes a token request and a WebSocket setup, which can take a second or more. The
player walks 3 tiles between the two ranges, about 0.75 seconds at walking speed, so most of the setup
happens while the player approaches and the NPC can speak the moment they arrive. A Session that is
Ready sends no audio. Gemini bills proactive-audio models for input the whole time they listen, so
M0 must verify that a Ready Session with no audio stream bills nothing.

The radii are knobs ([Tuning](/design/12-tuning#proximity)). A loud place such as a station shrinks
Talk range, and a quiet library widens it.

## The Listener

The Listener is the NPC whose Talk range the player stands in, and the nearest one when several
ranges overlap. Only the Listener receives microphone audio. A Listener change needs a margin of half
a tile, so a player standing between two NPCs does not flip between them on every step.

The player can also face an NPC to choose it. When the player faces an NPC in Talk range, that NPC is
the Listener even if another is nearer. This lets the player pick one person out of a group, such as
one student in a class.

## Proximity NPCs and Button NPCs

Each NPC is one of two kinds, set by the Scenario.

| Kind          | How a Conversation starts                                 | Use it for                                                                   |
| ------------- | --------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Proximity NPC | Entering Talk range. The NPC greets first.                | People who notice you: a shopkeeper, a neighbour, a station attendant.       |
| Button NPC    | Pressing the talk key while facing the NPC in Talk range. | People busy with something: a student reading, an office clerk with a queue. |

A Button NPC teaches a real skill: getting someone's attention with すみません. The player presses
talk and must open with a word that asks for attention, or the NPC stays busy.

Pressing talk near a Proximity NPC does nothing new. The talk key only starts a Conversation with a
Button NPC and calls the Phone when no NPC is in range.

## The microphone

The microphone opens only when a Listener is Live or the Phone is on. The browser asks for microphone
permission when the player starts their first Scenario, with a screen that explains why, and not
before.

The browser captures audio with echo cancellation, noise suppression, and automatic gain control on,
resamples it to 16 kHz mono PCM, and sends it in chunks of 20 to 40 milliseconds, as the Live API
recommends. Gemini's voice activity detection decides when the player has finished speaking.

The screen shows a listening indicator under the Listener the whole time the microphone streams: a
small pulsing ring that grows with the player's voice level. This is [pillar 5](/design/01-vision#pillar-5-the-microphone-is-honest).

## Echo and headphones

With speakers, the NPC's voice can come back through the microphone, and Gemini may hear itself.
The browser's echo cancellation removes most of it. The game also recommends headphones on the first
start, and it mutes the microphone send while the NPC speaks when the player picks the speaker
setting "no headphones". That setting costs the player the ability to interrupt, so it is off by
default.

## Ambient lines

Only the Listener has a live voice. Other NPCs in view still talk, but with Ambient lines: short
recorded lines that fit their role, such as いらっしゃいませ from a shop counter or a student
laughing. Ambient lines come from Gemini's text-to-speech in the NPC's own voice, generated when the
Scenario is built and cached, so they cost nothing at play time
([Audio](/design/10-audio#ambient-lines)).

Ambient lines carry no Facts. A player who stands and listens to the town hears colour, never a
solution, because a Fact must come from a Conversation ([pillar 1](/design/01-vision#pillar-1-japanese-is-the-controller)).

## Leaving and coming back

When the player leaves Talk range, the microphone stops and the Session returns to Ready. When the
player leaves Hearing range, the Session lingers for the Linger time, 20 seconds by default, then
closes. A player who walks away mid-sentence and comes back within the Linger time finds the NPC
where they left it, with the same context. After that, the NPC's Memory section carries the gist.

## Cost

Gemini bills audio input while the microphone streams. Short Talk ranges, the Listener rule, and the
Ready state keep streaming time close to the time the player is actually talking. The cost per
Scenario is the first measurement of milestone M0 ([Scope](/design/14-scope-and-roadmap#milestones)),
and the game sets a per-Scenario cap after it.
