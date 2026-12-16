---
title: 8. Language and Levels
summary: Levels, Vocabulary targets, the Phrasebook, Subtitle modes, and the Japanese-only rule.
section: design
order: 8
---

The player picks a Level for each Attempt. The Level changes how NPCs speak, which words the
Scenario teaches, and how written Japanese appears. It never changes the puzzle, so a Scenario at N5
and at N1 has the same Fact graph for the same Seed.

## Levels

| Level  | NPC speech                                                                          | Vocabulary and grammar                            | Signs and Subtitles               |
| ------ | ----------------------------------------------------------------------------------- | ------------------------------------------------- | --------------------------------- |
| Pre-N5 | Very slow, one short sentence per turn, repeats key words, uses gestures in Emotes. | Greetings, numbers, a few nouns per Scenario.     | Kana only, with spaces.           |
| N5     | Slow, short sentences, です/ます form.                                              | JLPT N5 lists.                                    | Kanji with furigana.              |
| N4     | Natural pace, simple compound sentences, some plain form between friends.           | N4 lists, て-form requests, giving and receiving. | Kanji with furigana.              |
| N3     | Natural pace, everyday casual speech, light keigo at counters.                      | N3 lists, conditionals, passive.                  | Kanji with furigana on N2+ kanji. |
| N2     | Native pace, full keigo where real, some regional colour.                           | N2 lists.                                         | Plain kanji.                      |
| N1     | Native pace, idioms, indirect requests, people who hedge.                           | Anything a real person would say.                 | Plain kanji.                      |

The Level section of the NPC card states these limits ([Conversations](/design/04-conversations#the-npc-card)).
Gemini follows them well in short turns but drifts in long ones, so the fixed rules also tell the
NPC to speak more simply after two misunderstandings.

Speech speed is set by instruction, not by audio processing. Verify in M1 whether the Live API
exposes a speaking-rate setting for Gemini 4 Live, and use it if it does.

## The Japanese-only rule

NPCs do not understand English or any language other than Japanese. Two checks enforce it, because
Gemini switches languages mid-session on its own and would otherwise answer an English question in
English.

1. **The card.** The fixed rules tell the NPC to act confused and call `not_understood(reason:
   "language")` when the player uses another language.
2. **The transcript.** The engine reads the input transcript of each player turn. A turn that is
   mostly non-Japanese script counts as a language miss, whatever the NPC did. If the NPC answered
   the content of that turn anyway, the engine sends a context update that repeats rule 1.

The second check catches the NPC that forgets rule 1, so the rule holds even on a bad turn. Loan words
in katakana, names, and single English words inside a Japanese sentence, such as "スマホ" or a
brand name, count as Japanese.

## Vocabulary targets

A Vocabulary target is a word or Phrase a Scenario teaches, listed by Level. The Scenario's Facts and
Locks use them, so the player meets each target in a situation that needs it. When the player says a
target, the NPC calls `heard_phrase(id)`, and the engine records it.

Targets come from three places in a Scenario:

- **The Fact wordings.** The NPC says the target when it shares a Fact, such as 燃えるゴミ when it
  explains garbage day.
- **Phrase Locks.** A Lock that needs the player to say the target, such as よろしくお願いします to
  the landlord.
- **Signs.** A sign uses the target, so the player who asks about it hears it spoken.

## The Phrasebook

The Phrasebook is how the player learns new words in a game without a dictionary. It opens from the
pause menu, never during a Conversation. It holds every Vocabulary target and Phrase the player has
heard, each with the sentence the player heard it in, the NPC who said it, and a button to hear the
NPC say it again.

A word enters the Phrasebook when an NPC says it in a Conversation, when the player reads it on a
sign, or when the Phone friend explains it. The Phrasebook gives the meaning in やさしい日本語 with an
example, and in English only at pre-N5 and N5. This keeps the English out of the world but gives a
beginner a footing.

Before a Scenario, its brief lists the targets the player has not met yet, as the phone friend's
note: "you might hear these today". With Subtitles off, the brief is the only place the player sees
them written before playing.

## Subtitle modes

Subtitles are a difficulty setting, chosen per Attempt with the Level.

| Mode | What appears                                                                      |
| ---- | --------------------------------------------------------------------------------- |
| Off  | Nothing. The player has only the voice, Emotes, and the world.                    |
| NPC  | The NPC's lines in a bubble, from the output transcript, in the Level's script.   |
| Both | The NPC's lines and the player's own lines, so the player sees what Gemini heard. |

Off is the default from N4 up. NPC is the default at pre-N5 and N5. Both helps a player who wonders
why an NPC did not understand: the transcript shows what the microphone caught.

## The result screen

The result screen shows what happened, not a grade. It lists:

- The Goal and whether the player reached it, with the in-game time it took.
- Each NPC the player talked to, with the Emote that ended the Conversation.
- The Vocabulary targets the player said, and the ones they only heard.
- Three of the player's own lines, from the input transcript, that unlocked something.
- Score knobs that are on, such as politeness or time ([Tuning](/design/12-tuning#score)).

Hearing their own successful lines read back is the strongest progress the game can show, so they
lead the screen.
