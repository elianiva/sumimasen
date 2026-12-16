# Sumimasen

住みません (Sumimasen) is a top-down pixel-art puzzle RPG. A newcomer to a Japanese town solves small
problems for its people by speaking Japanese out loud, and Gemini 4 Live voices every NPC. The full
design is in [the design document](docs/design/index.md).

This file is the game vocabulary. Code, UI copy, and the design documents use these words.

## Language

### Structure

**Chapter**:
An ordered group of Scenarios that share one town and one story.
_Avoid_: level, act, world, episode

**Scenario**:
One authored situation with a Goal, a cast, puzzle templates, and Vocabulary targets. The player picks
one to play.
_Avoid_: quest, mission, stage, run

**Attempt**:
One play of a Scenario, built by the generator from the Scenario and a Seed.
_Avoid_: run, session, playthrough, try

**Seed**:
The number that decides every generator choice in an Attempt.
_Avoid_: random seed (in UI copy), key

**Goal**:
The last node of a Scenario's Fact graph. Reaching it ends the Attempt.
_Avoid_: objective, win condition

**Level**:
The Japanese level the player picks for an Attempt, from pre-N5 to N1. It sets NPC speech, Vocabulary
targets, and script.
_Avoid_: difficulty, JLPT (alone), tier

**Subtitle mode**:
Off, NPC, or Both. Chosen per Attempt with the Level.
_Avoid_: captions, transcript mode

### Puzzles

**Fact**:
A piece of information the player learns from an NPC or a Map object.
_Avoid_: clue, hint, info

**Fact graph**:
The Facts, items, Locks, and Keys of an Attempt, from the start to the Goal.
_Avoid_: quest graph, mission graph, puzzle tree

**Lock**:
A condition that hides a Fact or an item, or blocks a door.
_Avoid_: gate, requirement, condition (alone)

**Key**:
What opens a Lock: a Fact, an item, a Phrase, or a time.
_Avoid_: solution, unlock

**Holder**:
The NPC or Map object that holds a Fact or an item.
_Avoid_: source, owner

**Template**:
A reusable Fact graph shape, such as Directions or Relay, that a Scenario allows.
_Avoid_: puzzle type, archetype

**Map puzzle**:
A part of the Fact graph solved by walking and inspecting: a door, a sign, a notice, an object.
_Avoid_: environment puzzle, overworld puzzle

### People

**NPC**:
A person in the town whom Gemini voices in a Conversation.
_Avoid_: character, agent, bot

**Role**:
The authored part of an NPC: personality, register, details, voice pool, and Ambient lines.
_Avoid_: archetype, persona

**Regular**:
An NPC who appears in several Scenarios of a Chapter with the same name, face, and voice, and
remembers the player.
_Avoid_: recurring NPC, main character

**Phone friend**:
みき, the Japanese friend the player can call at any time for hints in やさしい日本語.
_Avoid_: helper, guide, tutor

**Patience**:
An NPC's mood from 0 to 10. Politeness raises it, and misunderstandings lower it.
_Avoid_: mood, affinity, friendship

**Emote**:
The bubble over an NPC's head that shows its reaction.
_Avoid_: icon, emoji, reaction

### Conversation

**Conversation**:
The exchange between the player and one NPC, from the first line to the goodbye.
_Avoid_: dialogue, chat, talk

**Exchange**:
One line from the player and the NPC's answer.
_Avoid_: turn (in UI copy), message

**Session**:
The Gemini Live connection that voices one NPC for one Conversation.
_Avoid_: call, socket, stream

**NPC card**:
The system instruction of a Session: role, place and time, Level, rules, Known and Locked Facts, and
Acts.
_Avoid_: prompt, persona, character sheet

**Act**:
A function call from the NPC, such as `share_fact`, that the engine checks before anything changes.
_Avoid_: tool call (in design text), action, command

**Hearing range**:
The radius around an NPC where its Session opens without audio.
_Avoid_: detection range, outer radius

**Talk range**:
The radius around an NPC where the microphone streams to it.
_Avoid_: interaction range, inner radius

**Listener**:
The one NPC who receives the player's microphone audio.
_Avoid_: active NPC, target

**Proximity NPC**:
An NPC who starts a Conversation when the player enters its Talk range.
_Avoid_: auto NPC

**Button NPC**:
An NPC who starts a Conversation only when the player presses talk while facing it.
_Avoid_: manual NPC

**Ambient line**:
A short cached line an NPC says without a Session. It never carries a Fact.
_Avoid_: bark, idle line, background chatter

**Linger time**:
How long a Session stays open after the player leaves Hearing range.
_Avoid_: timeout, grace period

### Language

**Vocabulary target**:
A word or Phrase a Scenario teaches at a Level.
_Avoid_: lesson, keyword

**Phrase**:
A set expression, such as よろしくお願いします, that can open a Phrase Lock in any natural form.
_Avoid_: key phrase, password

**Phrasebook**:
The player's record of every Vocabulary target and Phrase heard, with the sentence and the speaker.
_Avoid_: dictionary, glossary, notebook
