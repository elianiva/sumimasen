# Gemini Live API for NPC voices

This note records what the Gemini Live API supports, as Google's documentation stated it in December
2026, and which design rule each fact supports. Gemini 4 Live (`gemini-4-live`) supports everything
the design needs: function calling with both blocking and non-blocking calls, mid-session instruction
updates, and over 2,000 preset voices.

## Sources

- Gemini 4 Live model page, <https://aistudio.google.com/docs/models/gemini-4-live>.
- Gemini 4 Live announcement, Google blog, 2 December 2026.
- Live API capabilities guide, <https://aistudio.google.com/docs/live-api/capabilities>.
- Tool use with Live API, <https://aistudio.google.com/docs/live-api/tools>.
- Start and manage live sessions, <https://docs.cloud.google.com/gemini/platform/models/live-api/start-manage-session>.
- Live API best practices, <https://ai.google.dev/gemini-api/docs/live-api/best-practices>.
- Ephemeral tokens, <https://ai.google.dev/gemini-api/docs/ephemeral-tokens>.
- Developer's guide to Gemini 3.8 Live, <https://docs.cloud.google.com/gemini/platform/models/guides/gemini-3-8-live>.

## What the docs say, and what the design does

| Fact                                                                                                                                                                 | Design rule                                                     |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| Gemini 4 Live replaces Gemini 3.8 Live and 3.8 Live Extended Thinking with one endpoint.                                                                             | Use `gemini-4-live`.                                            |
| Time to first audio is about 0.39 s in the default mode, over 3× faster than 3.8 Live.                                                                               | The 1-second response target is reachable.                      |
| In the default `MINIMAL` thinking mode, function calls can be `NON_BLOCKING` (default) or `BLOCKING`, with response scheduling (`SILENT`, `WHEN_IDLE`, `INTERRUPT`). | State-changing Acts are `BLOCKING`; reports are `NON_BLOCKING`. |
| At `LOW`, `MEDIUM`, or `HIGH` thinking, only `NON_BLOCKING` calls work, with no scheduling.                                                                          | NPCs omit `thinking_level`.                                     |
| A `BLOCKING` call is cancelled when new user input arrives before the response.                                                                                      | Act handlers are idempotent.                                    |
| All functions are declared in the setup message.                                                                                                                     | Every Act is declared when the Session opens.                   |
| `send_context_update` changes instructions and tools mid-session.                                                                                                    | A Lock that opens updates open NPC cards without reconnecting.  |
| Over 2,000 preset voices; voice replication for Tier 3 projects.                                                                                                     | Each role has a voice pool. No replication.                     |
| A connection lasts about 10 minutes, with a `goAway` 60 s before the end.                                                                                            | One Session per Conversation; resumption for drops.             |
| Audio-only Sessions reach the context limit in about 15 minutes without compression. The context window is 128K tokens. Audio is about 25 tokens per second.         | Context compression is on as a safety net.                      |
| Every turn bills the whole retained context again.                                                                                                                   | Sessions stay short.                                            |
| Input and output transcription bill text tokens on top of audio.                                                                                                     | Output transcription only with Subtitles on.                    |
| Proactive audio bills input for the whole time the model listens. It is always on in 3.8 Live.                                                                       | M0 measures whether an idle Session bills.                      |
| The model switches languages mid-stream.                                                                                                                             | Two checks enforce the Japanese-only rule.                      |
| `AudioTranscriptionConfig` takes `custom_vocabulary` on 3.8 Live.                                                                                                    | Pass Vocabulary targets and names; verify on 4 Live.            |
| On barge-in the server sends `interrupted: true`; the client must drop its audio buffer.                                                                             | The browser drops queued NPC audio at once.                     |
| Send 16 kHz PCM input in 20 to 100 ms chunks; output is 24 kHz PCM.                                                                                                  | The microphone pipeline resamples and chunks.                   |
| Ephemeral tokens: default 1 minute to start a Session, 30 minutes to use it, a `uses` count.                                                                         | One token per Session from the API Worker.                      |
| Search tools cannot combine with function calling in one setup.                                                                                                      | NPCs have no Search.                                            |

## To verify in M0

- Whether a Session that receives no audio bills input tokens.
- Whether `custom_vocabulary` works on `gemini-4-live`.
- Whether an ephemeral token can lock the setup message.
- Whether a speaking-rate setting exists for Gemini 4 Live.
- How often NPCs share Locked Facts or answer English under adversarial input.
