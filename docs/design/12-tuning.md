---
title: 12. Tuning
summary: Every knob the playtests set: clock, Patience, score, radii, and timeouts.
section: design
order: 12
---

The game's ending, pressure, and score are knobs, not fixed rules, and playtests set them. Each
Scenario can override any knob. The values below are starting points.

## Ending

| Knob         | Default                              | What it does                                                                       |
| ------------ | ------------------------------------ | ---------------------------------------------------------------------------------- |
| Clock        | On                                   | The Scenario ends at its end time. Unsolved, the player can retry at once.         |
| Clock speed  | 1 in-game minute per 10 real seconds | A 60-minute Scenario window lasts 10 real minutes.                                 |
| Clock pauses | During Conversations                 | The clock stops while a Conversation is Live, so speaking slowly costs nothing.    |
| Soft end     | Off                                  | When on, the Scenario continues past the end time, and the result screen notes it. |

Pausing the clock during Conversations is the default because time pressure while speaking punishes
exactly the beginners the game is for. The clock still pushes the player to plan who to visit.

## Patience

Each NPC has Patience from 0 to 10, starting at 6.

| Event                                                         | Change |
| ------------------------------------------------------------- | ------ |
| Right greeting for the time of day                            | +1     |
| すみません before asking (Button NPC)                         | +1     |
| Thanking the NPC                                              | +1     |
| `not_understood(unclear)`                                     | −1     |
| `not_understood(language)`                                    | −2     |
| Wrong register, such as plain form to a clerk at N3 and above | −1     |
| Walking away mid-Conversation without a goodbye               | −1     |

At 0 Patience the NPC ends the Conversation politely and will not talk again for 2 in-game hours. At
pre-N5 and N5, Patience never falls below 2. The Patience knob can be off for a relaxed mode, and
Manner Locks then always open.

## Score

The result screen shows the knobs that are on. All are off by default except Goal reached.

| Knob         | Measures                                            |
| ------------ | --------------------------------------------------- |
| Goal reached | Whether the player reached the Goal before the end. |
| Time         | In-game time to the Goal.                           |
| Politeness   | Sum of Patience gains across NPCs.                  |
| Vocabulary   | Share of Vocabulary targets the player said.        |
| Misses       | Count of `not_understood` events.                   |
| No Subtitles | Whether Subtitles were off the whole Attempt.       |

## Proximity

| Knob              | Default  | Notes                                                  |
| ----------------- | -------- | ------------------------------------------------------ |
| Hearing range     | 5 tiles  | Opens the Session.                                     |
| Talk range        | 2 tiles  | Streams the microphone.                                |
| Listener margin   | 0.5 tile | Stops flipping between two close NPCs.                 |
| Linger time       | 20 s     | How long a Session stays open after the player leaves. |
| Max open Sessions | 3        | The farthest Ready Session closes first beyond this.   |

## Hints

| Knob        | Default        | What it does                                          |
| ----------- | -------------- | ----------------------------------------------------- |
| Hint wait   | 4 real minutes | Time without a new Fact before overheard lines start. |
| Phone calls | Unlimited      | A hard mode can cap them.                             |

## Cost

| Knob                | Default                                 | What it does                                  |
| ------------------- | --------------------------------------- | --------------------------------------------- |
| Token rate limit    | 30 per player per 10 minutes            | The API Worker refuses tokens past this.      |
| Session audio cap   | 4 real minutes                          | The NPC wraps up the Conversation after this. |
| Scenario cost cap   | Set after M0                            | Measured cost per Scenario, with headroom.    |
| Context compression | On, trigger 25,000 tokens, target 8,000 | Bounds the cost of a long Conversation.       |
