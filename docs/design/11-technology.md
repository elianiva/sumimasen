---
title: 11. Technology
summary: Ritmo, PixiJS, Effect, the Workers, ephemeral tokens, replays, and multiplayer later.
section: design
order: 11
---

The game runs in a desktop browser. Ritmo runs the rules as a headless simulation, PixiJS draws them,
and Effect runs everything else: the Gemini Sessions, the microphone, storage, and the server. The
browser talks to Gemini directly with a short-lived token from our API Worker, so voice audio never
passes through our servers.

## The stack

| Layer          | Tool                                                     | Owns                                                             |
| -------------- | -------------------------------------------------------- | ---------------------------------------------------------------- |
| Simulation     | `@typeonce/ritmo`                                        | The world, the Fact graph, Locks, Patience, the clock, movement. |
| Loop and input | `@typeonce/ritmo-browser`                                | The fixed-step loop, keyboard and gamepad input.                 |
| Rendering      | PixiJS, `@typeonce/ritmo-render`, `@typeonce/ritmo-pixi` | Sprites, tile maps, Emotes, light, the camera.                   |
| Voice          | Gemini 4 Live over WebSocket                             | NPC speech, the player's transcript, Acts.                       |
| Services       | Effect                                                   | Sessions, microphone, audio playback, storage, the RPC client.   |
| Menus          | Effect UI (`effect/ui`) and Panda CSS                    | Title, Chapter screen, settings, Phrasebook, result screen.      |
| Server         | Cloudflare Workers with Alchemy                          | Ephemeral tokens, rate limits, and later, Rooms for multiplayer. |
| Assets         | `@typeonce/ritmo-tools`                                  | Pixel art clean-up, sound effect recipes, music loops.           |
| Debugging      | `@typeonce/ritmo-devtools`                               | Headless runs, replays, "why did this value change".             |

## Where the code lives

The repository already separates the website, the API Worker, and the wire contract. The game adds
one package for its rules:

| Path                  | Holds                                                                                                                                  |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `packages/simulation` | Ritmo schema and systems, the generator, Scenario content, and the NPC card builder. Imports no browser API, so tests run it headless. |
| `apps/web`            | The Pixi host, the Effect services for Gemini, microphone, and audio, and the Effect UI menus.                                         |
| `apps/backend`        | The token handler and its rate limit.                                                                                                  |
| `packages/rpc`        | The token RPC: its request, response, and declared errors.                                                                             |

`packages/simulation` is a real boundary: it runs in tests, in the browser, and later in a Room on the
server. Single-player progress stays in the browser, so the first release needs no Domain model.

## Gemini Sessions in the browser

The browser connects to the Live API WebSocket itself. The flow for one Session:

1. The game asks the API Worker for a token over RPC, with the Scenario id and the NPC id.
2. The API Worker checks its per-player rate limit, then creates an ephemeral token with the Gemini
   API key it holds as a secret. The token allows one Session, must start within 1 minute, and
   expires after 30 minutes, which are the Live API's defaults.
3. The browser opens the WebSocket with the token and sends the setup message: the model, the NPC
   card as the system instruction, the Act declarations, the voice, transcription settings, and
   session resumption.
4. Audio flows both ways until the Session closes ([Conversations](/design/04-conversations#the-session-lifecycle)).

The Gemini API key never reaches the browser. A leaked token is good for one Session for at most 30
minutes. The token handler can also lock the setup to the fields it expects, if the token API allows
it; verify in M0. Without that lock, a modified client could send its own NPC card, but in single
player the only person it cheats is the player.

The alternative is to relay audio through a Worker that holds the key. That adds a network hop in
each direction to every utterance and makes a Worker hold a long WebSocket per Conversation, so the
browser connects to Gemini directly and the Worker only issues tokens. Multiplayer keeps the same
flow, with one Session owner per NPC ([below](#multiplayer-later)).

`GeminiSession` is an Effect service in `apps/web`. It wraps the WebSocket in a scoped resource, turns
server messages into a stream of typed events (audio, transcript, Act, interrupted, goAway,
resumption handle), and closes the socket when its scope ends. The Listener system in Ritmo does not
see the WebSocket; it sees Session events as input.

## Acts enter the simulation as input

Ritmo's simulation is deterministic: the same inputs give the same world, frame for frame. Gemini is
not deterministic, so its output enters the simulation the same way a key press does, as an input
event on a known frame.

1. Gemini calls `share_fact(F3)`. The `GeminiSession` service emits an Act event.
2. The host queues it as a Ritmo input for the next fixed step.
3. The Acts system checks it against the Fact graph and writes the result: the Fact moves, or the Act
   is refused.
4. The host reads the result and sends the function response to Gemini.

The engine logs every accepted and refused Act with its frame.

## Replays

An Attempt replays from three things: the Scenario version, the Seed, and the input log (movement,
talk key, and Acts with their frames). A replay runs headless in `ritmo-devtools` without Gemini, the
microphone, or a screen, and reproduces every Lock and every Patience change. A bug report carries
these three things, and an agent can replay it and ask the devtools why a Lock opened or not.

The replay leaves out the audio and the transcripts. They stay in the browser unless the player
attaches them to a bug report.

## Storage

The browser keeps progress in local storage, encoded with Effect Schema: finished Scenarios with the
best Level and Subtitle mode, the Phrasebook, Regulars' Memory lines, and settings. Every field has a
decoding default, so an old save loads after an update.

## Content tests

`packages/simulation` tests run without a network:

- Every Scenario builds a valid Attempt for 100 Seeds, and the validation rules hold
  ([Scenarios](/design/06-scenarios#validation)).
- Every NPC card fits a token budget and contains no Locked Fact's content.
- A scripted player solves every Scenario through Acts alone, and an adversarial script that sends
  Acts out of order never opens a Lock early.

A separate, manual suite runs scripted Japanese audio against real Gemini Sessions to measure the
pass rate of the fixed rules, such as the share of English questions the NPC refuses. It costs money,
so it runs before a release, not on every commit.

## Multiplayer later

The first release is single player, and nothing in it may block co-op. The plan for later:

- **Lockstep, not rollback.** `ritmo-netcode` supports both. A slow puzzle game with no fast reactions
  does not need rollback, and lockstep is simpler to reason about with Acts as inputs.
- **One owner per Session.** The player who is the Listener owns that NPC's Session. Their browser
  receives the Acts and broadcasts them as inputs, so every player's simulation applies the same Act
  on the same frame.
- **A Room per Attempt.** A Durable Object holds the Room, as in Quorum, and relays inputs.
- **Co-op design.** Each player hears only the NPCs near them, so two players in different places
  must tell each other what they heard to solve the puzzle. In Japanese, ideally, though the game does
  not police voice chat between players.

Proximity voice between players, and two players talking to one NPC at once, are open questions
([Scope](/design/14-scope-and-roadmap#open-questions)).
