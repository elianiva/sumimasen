---
title: '13. Chapter 1: First week in town'
summary: The first Chapter's five Scenarios, with the first one specified in full.
section: design
order: 13
---

Chapter 1 is the player's first week in 坂下町 (Sakashita-chō). Its five Scenarios are the things every
newcomer to Japan does in the first days: find home, register, learn the garbage rules, shop at night,
and start school. The first Scenario is specified in full below. The other four are outlines until
the first one passes playtests.

## The Scenarios

| #   | Scenario             | Real situation                          | Place and time                        | Templates                   | Unlocks after |
| --- | -------------------- | --------------------------------------- | ------------------------------------- | --------------------------- | ------------- |
| 1   | Where is home?       | Finding your apartment from the station | Station to apartment, Sat 14:00–16:00 | Directions                  | Start         |
| 2   | The ward office      | Registering your address (転入届)       | Ward office branch, Mon 9:00–12:00    | Paperwork, Directions       | 1             |
| 3   | Garbage day          | Sorting garbage and the collection days | Apartment block, Tue 7:30–8:30        | Sort, Relay, Lost item      | 1             |
| 4   | The konbini at night | Buying, paying, and asking at a counter | Konbini and street, Wed 21:30–23:00   | Order, Lost item            | 2 or 3        |
| 5   | First day at school  | Introducing yourself and finding a room | School, Thu 8:00–9:00                 | Matching, Relay, Directions | 4             |

The order teaches in layers: asking where (1), handing over and form language (2), days and rules
(3), counter Japanese and numbers (4), and a self-introduction to a group (5).

## Regulars of Chapter 1

| Regular                 | Role                                                            | Register                             | Appears in |
| ----------------------- | --------------------------------------------------------------- | ------------------------------------ | ---------- |
| 田中さん (Tanaka-san)   | Neighbour in room 202, 72, grows tomatoes, has a cat named モモ | Warm, polite, a little old-fashioned | 1, 3, 4    |
| 山本さん (Yamamoto-san) | The landlord, 50s, always busy with the garden                  | Brisk polite form                    | 1, 3       |
| けんた (Kenta)          | A boy, 9, who lives in the block and knows every shortcut       | Casual, fast, a child's words        | 1, 3, 5    |
| 佐藤さん (Satō-san)     | Konbini clerk on the night shift, a university student          | Counter keigo, casual off-script     | 2, 4       |
| みき (Miki)             | The Phone friend                                                | やさしい日本語, friendly plain form  | All        |

## Scenario 1: Where is home?

The player arrives at 坂下 station on a Saturday afternoon with a suitcase, the address of their new
apartment, and a letter for the landlord. They need to find the building, find the landlord, and get
the key before the landlord leaves at 16:00.

### Situation and opening

Miki calls as the player leaves the ticket gate: "着いた? アパートは コーポさくら だよ。大家さんに
かぎを もらってね。" (You're here? The apartment is Kōpo Sakura. Get the key from the landlord.)

The player starts knowing two Facts: the building's name, コーポさくら, and its address, 坂下町3丁目.
They carry one item, the landlord's letter.

### Goal

The player opens the door of room 203 with the key.

### Fact graph

```mermaid
flowchart LR
  start([Start: name, address, letter]) --> F2[F2: the way to 3-chome]
  F2 --> F3[F3: Kōpo Sakura is behind the shrine]
  F3 --> F4[F4: the landlord is in the garden]
  F4 --> L1{L1: introduce yourself}
  L1 --> L2{L2: hand over the letter}
  L2 --> key[Item: key to 203]
  key --> goal([Goal: open 203])
```

| Id  | Fact or Lock                                                                                      | Kind   | Possible holders (Seed picks one)                              |
| --- | ------------------------------------------------------------------------------------------------- | ------ | -------------------------------------------------------------- |
| F2  | 3-chome is straight down the shopping street, then right at the bakery.                           | Fact   | Station attendant, the bakery owner, a map sign at the station |
| F3  | Kōpo Sakura is the yellow building behind the shrine.                                             | Fact   | 田中さん, けんた, the bakery owner                             |
| F4  | The landlord is in the garden at the back, and leaves at 16:00.                                   | Fact   | 田中さん, けんた, a notice on the mailboxes                    |
| L1  | The landlord talks business only after the player gives their name and says よろしくお願いします. | Phrase | 山本さん                                                       |
| L2  | The landlord gives the key after reading the letter.                                              | Item   | 山本さん                                                       |

Validation picks holders so that F2, F3, and F4 come from at least two different NPCs, and at most one
of them comes from a sign or notice. The Seed also decides whether the bakery is open (a Time Lock on
the bakery owner) and whether けんた is at the shrine or the park.

### Cast

| Role              | Kind      | Register                                       | Wants                                                                  |
| ----------------- | --------- | ---------------------------------------------- | ---------------------------------------------------------------------- |
| Station attendant | Proximity | Polite, clear, a little formal                 | Nothing. Helpful but busy; Patience falls fast if rushed.              |
| Bakery owner      | Proximity | Friendly, chatty Kansai colour at N3 and above | Wants the player to try the melon bread.                               |
| 田中さん          | Proximity | Warm, polite                                   | Wants to know who the new neighbour is.                                |
| けんた            | Button    | Casual, fast                                   | Playing with a ball; answers only after the player gets his attention. |
| 山本さん          | Button    | Brisk polite                                   | Busy watering; wants the player to introduce themself properly.        |

### Vocabulary targets

| Level  | Targets                                                                                |
| ------ | -------------------------------------------------------------------------------------- |
| Pre-N5 | すみません, ありがとうございます, どこ, みぎ, ひだり, かぎ                             |
| N5     | すみません, 〜はどこですか, まっすぐ, 右, 左, 後ろ, 大家さん, よろしくお願いします, 鍵 |
| N4     | N5 targets, 〜に行きたいんですが, 曲がる, 〜の向こう, 引っ越してきました               |
| N3+    | N4 targets, 〜を探しているんですが, 突き当たり, お世話になります                       |

### Example exchange at N5

This is an example of one passing Conversation, not a script. Gemini says it its own way each time.

> **Player:** すみません。コーポさくらは どこですか。
> **田中さん:** コーポさくら? ああ、神社の後ろの 黄色い たてものですよ。(`share_fact(F3)`)
> **Player:** ありがとうございます。
> **田中さん:** あら、新しい 人? よろしくね。(`react(happy)`)

### Seed variation

| What changes                  | Range                                                   |
| ----------------------------- | ------------------------------------------------------- |
| Holders of F2, F3, F4         | 3 × 3 × 3 combinations before validation                |
| Bakery open or closed         | Closed on some Seeds; its owner is then out of the cast |
| けんた's position             | The shrine or the park                                  |
| 田中さん's personal detail    | Her cat, her tomatoes, or her grandson in Osaka         |
| The station attendant's voice | One of the role's voice pool                            |

### Hints

- Miki, on the Phone, knows the address and suggests asking the station attendant first.
- 山本さん, before L1, says she is waiting for the new tenant to introduce themself.
- After the Hint wait, 田中さん's Ambient line near the shrine mentions the yellow building.

### Acceptance

The Scenario is ready for playtests when the content tests pass for 100 Seeds, a scripted player
solves it in under 10 in-game minutes of walking, and five N5 playtesters finish it with Subtitles on
within 20 real minutes.

## Scenario 2: The ward office (outline)

The player must register their address. The counter needs the passport, the lease, and a filled 転入届
form, in order. The form's fields come from the lease (address) and from asking the clerk. A queue
ticket machine is a Map puzzle: the player must choose the right counter's button by its sign. A
retired volunteer at the entrance knows which counter, on some Seeds. Targets: 〜をお願いします, 書く,
名前, 住所, 番号.

## Scenario 3: Garbage day (outline)

The player wakes on Tuesday with three bags: burnable, cans, and plastic. Only burnable goes out
today. 田中さん knows the days, the notice board has the calendar, and the collection point sign shows
the categories. けんた lost his own bag on the way, a Lost item side thread. 山本さん scolds a wrong
bag. Targets: 燃えるゴミ, 燃えないゴミ, 何曜日, 出す, 今日, 明日.

## Scenario 4: The konbini at night (outline)

Late at night the player needs a phone charger, dinner, and a stamp for a letter. 佐藤さん knows the
konbini sells stamps but not where they are kept. Counter Japanese drives it: 温めますか, 袋は, ポイント
カード. A customer left an umbrella, and returning it raises the clerk's Patience. Targets: 〜ありますか,
温めてください, 袋, いくら, 切手.

## Scenario 5: First day at school (outline)

The player must find their classroom, introduce themself to the class, and deliver a message from the
office to the homeroom teacher. Classmates are Button NPCs, each busy with something. The Matching
template asks the player to find the class representative from descriptions. The self-introduction is a
Phrase Lock with the whole class present. Targets: 自己紹介, 〜から来ました, 教室, 何年何組, 先生.
