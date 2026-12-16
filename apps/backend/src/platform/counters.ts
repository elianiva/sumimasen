import { CountersApi } from '@sumimasen/counter/CountersApi.api'
import { CounterId } from '@sumimasen/counter/Counter/Counter.id'
import { InvalidStep } from '@sumimasen/counter/Counter/Increment.command'
import { ApiError } from '@sumimasen/rpc'
import * as Cause from 'effect/Cause'
import * as Effect from 'effect/Effect'
import * as ErrorReporter from 'effect/ErrorReporter'
import { FetchHttpClient } from 'effect/http'
import * as Layer from 'effect/Layer'
import * as Schema from 'effect/Schema'
import { Counters } from '../contexts/counter/Counters.ts'

/** The part of a Cloudflare service binding this adapter uses. */
export interface ServiceBinding {
  fetch(request: Request): Promise<Response>
}

/**
 * The binding answers any origin; this one only names the target in logs and
 * traces. The Counter Worker has no public URL.
 */
const COUNTERS_ORIGIN = 'https://counters.internal/'

/**
 * The caller gets a declared `ApiError`, which `handler.ts` keeps out of Sentry.
 * An outage is a fault, so the original failure is reported before it is mapped.
 */
const unavailable = (error: unknown) =>
  ErrorReporter.report(Cause.fail(error)).pipe(
    Effect.andThen(Effect.fail(new ApiError({ message: 'Counters are unavailable. Try again.' }))),
  )

/** A refused step is the caller's mistake; anything else means the Worker did not answer. */
const isInvalidStep = Schema.is(InvalidStep)

const incrementFailure = (error: unknown) =>
  isInvalidStep(error)
    ? Effect.fail(new ApiError({ message: `A step must be from 1 to ${error.max}.` }))
    : unavailable(error)

/**
 * Implements the counter context's `Counters` over the Counters Domain model.
 * `CountersApi` is the contract: the adapter calls it with its typed client
 * through the `COUNTERS` service binding and maps its rejections to `ApiError`.
 */
export const countersOver = (binding: ServiceBinding): Layer.Layer<Counters> =>
  Layer.effect(
    Counters,
    Effect.gen(function* () {
      const api = yield* CountersApi.clientHttp(COUNTERS_ORIGIN)

      const total = Effect.fn('Counters.total')(function* (counterId: string) {
        const view = yield* api.CounterTotal.get(CounterId.make(counterId)).pipe(
          Effect.timeout('5 seconds'),
          Effect.catch(unavailable),
        )
        // A counter that never received an increment has no view state yet.
        return view?.total ?? 0
      })

      const increment = Effect.fn('Counters.increment')(function* (counterId: string, by: number) {
        const receipt = yield* api
          .Increment({ counterId: CounterId.make(counterId), by })
          .pipe(Effect.timeout('5 seconds'), Effect.catch(incrementFailure))
        return receipt.reply.total
      })

      return Counters.of({ total, increment })
    }),
  ).pipe(
    Layer.provide(FetchHttpClient.layer),
    Layer.provide(
      Layer.succeed(FetchHttpClient.Fetch, async (input, init) =>
        binding.fetch(new Request(input, init)),
      ),
    ),
  )
