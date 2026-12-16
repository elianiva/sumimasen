---
title: 7. Puzzles
summary: Puzzle templates, the Fact graph, Locks and Keys, and Map puzzles.
section: design
order: 7
---

Every puzzle in Sumimasen is a Fact graph: Facts the player must learn, Locks that hide them, and the
Keys that open the Locks. Conversations and the map both hold Facts, so solving a Scenario means
moving between talking and looking.

## The Fact graph

| Part   | What it is                                                  | Example                                                          |
| ------ | ----------------------------------------------------------- | ---------------------------------------------------------------- |
| Fact   | A piece of information the player learns.                   | The landlord's office is on the second floor.                    |
| Item   | A thing the player carries in the bag.                      | The residence card, a bag of cans, a lost umbrella.              |
| Lock   | A condition that hides a Fact or an item, or blocks a door. | The landlord gives the key only after seeing the contract.       |
| Key    | What opens a Lock: a Fact, an item, a Phrase, or a time.    | The contract (item), よろしくお願いします (Phrase), 9:00 (time). |
| Holder | The NPC or Map object that holds a Fact or an item.         | The landlord, the notice board, the mailbox.                     |
| Goal   | The last node. Reaching it ends the Scenario.               | The player is inside their apartment.                            |

The graph is a directed acyclic graph from the start to the Goal. The generator builds it from a
template, then places it ([Scenarios](/design/06-scenarios#the-five-steps-that-build-an-attempt)).

## Kinds of Lock

| Lock kind | Opens when                                                              | Teaches                                          |
| --------- | ----------------------------------------------------------------------- | ------------------------------------------------ |
| Fact      | The player knows a Fact, and says it to the holder.                     | Relaying information, asking the right question. |
| Item      | The player gives the holder an item (`take_item`).                      | Handing something over: これをどうぞ.            |
| Phrase    | The player uses a Vocabulary target with the holder (`heard_phrase`).   | Set phrases: introductions, apologies, thanks.   |
| Manner    | The holder's Patience is above a threshold when asked.                  | Politeness, greetings, register.                 |
| Time      | The clock passes a time, such as a shop opening.                        | Times and days, planning.                        |
| Presence  | Another NPC is present, such as a teacher who must be in the classroom. | Who to ask, and when.                            |

A Fact Lock needs the player to say the Fact, not just know it. The engine tells the holder the Fact
it is waiting for, and the holder calls `open_lock` when the player says it in any wording that means
the same thing. Gemini judges the meaning; the engine judges whether the Lock may open.

A Phrase Lock accepts any natural form of the Phrase. よろしくお願いします, よろしくお願いいたします, and
よろしく from a classmate all count, because [pillar 4](/design/01-vision#pillar-4-being-misunderstood-is-play)
says no Lock depends on one exact string.

## Templates

A template is a reusable graph shape with named slots. A Scenario lists the templates it allows, and
the generator fills the slots from the Scenario's Facts and cast.

| Template   | Shape                                                                                       | Example                                                                    |
| ---------- | ------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| Directions | A chain of NPCs, each knowing the next step toward a place.                                 | Station attendant → shop owner → child → the apartment building.           |
| Lost item  | The owner describes the item. Witnesses saw where it went. The item is behind a Map puzzle. | A grandmother's umbrella, seen by a student, left at the bus stop bench.   |
| Relay      | NPC A needs to tell NPC B something but cannot go. The player carries the message.          | The teacher asks the player to tell the club captain the room has changed. |
| Matching   | Several NPCs fit a description, and the player asks questions to find the right one.        | Find the student whose name is on the lost notebook.                       |
| Order      | The player orders for someone with requirements, from a menu or a counter.                  | Buy a bento for a coworker who does not eat pork and wants it warmed.      |
| Schedule   | Two NPCs need a time that works for both, and each knows only their own constraints.        | Arrange the move-in time between the landlord and the moving company.      |
| Sort       | The player learns rules from people and signs, then applies them to items.                  | Which bag goes out on which day.                                           |
| Paperwork  | A counter that needs several documents, each from a different place, in a fixed order.      | The ward office needs the passport, the lease, and a filled form.          |

## Map puzzles

Map puzzles are the parts of the graph the player solves by walking and looking. A Conversation
usually opens them, and they usually give a Fact or item that another Conversation needs.

| Map puzzle                      | How it works                                                                                  |
| ------------------------------- | --------------------------------------------------------------------------------------------- |
| Locked door                     | A door opens with an item or when an NPC calls `open_lock`.                                   |
| Sign                            | Inspecting a sign shows it in Japanese. The player must read it, or ask someone what it says. |
| Notice                          | A notice board or a flyer holds a Fact, such as a schedule or a room number.                  |
| Mailbox and nameplate           | Names on mailboxes or doors, read in kanji or kana by Subtitle mode.                          |
| Object                          | Inspecting an object gives an item or a Fact, such as an umbrella under a bench.              |
| Vending machine and ticket gate | Buttons with labels. The player must know which word to press.                                |

Signs are the one place where the game shows written Japanese outside Subtitles. A sign is written at
the player's Level: kana at pre-N5, kanji with furigana from N5 to N3, plain kanji at N2 and N1. A
player who cannot read a sign can always ask an NPC what it says, which turns reading into speaking.

## Hints

The game gives three kinds of hint, each through a person, never through a menu.

1. **The NPC's own hint.** An NPC with a Locked Fact hints at what it wants, in character.
2. **The Phone.** The Phone friend knows what the player knows and suggests who to ask next, in
   やさしい日本語 ([Conversations](/design/04-conversations#the-phone)).
3. **Overheard lines.** When the player is stuck for a long time, an Ambient line near the next holder
   mentions the topic, such as a neighbour muttering about garbage day. The line carries a topic,
   never a Fact.

The Hint wait before overheard lines is a knob ([Tuning](/design/12-tuning#hints)).
