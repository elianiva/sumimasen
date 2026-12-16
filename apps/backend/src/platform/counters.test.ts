import { assert, it } from '@effect/vitest'
import * as Cause from 'effect/Cause'
import * as Effect from 'effect/Effect'
import * as ErrorReporter from 'effect/ErrorReporter'
import * as Layer from 'effect/Layer'
import { Counters } from '../contexts/counter/Counters.ts'
import { countersOver } from './counters.ts'

const down = { fetch: () => Promise.reject(new Error('The Counter Worker is down.')) }

it.effect('an unreachable Counter Worker answers ApiError and reports the fault', () => {
  const reported: Array<Cause.Cause<unknown>> = []
  const recorder = ErrorReporter.layer([
    ErrorReporter.make(({ cause }) => {
      reported.push(cause)
    }),
  ])

  return Effect.gen(function* () {
    const counters = yield* Counters
    const failure = yield* Effect.flip(counters.increment('visits', 1))

    assert.strictEqual(failure._tag, 'ApiError')
    assert.strictEqual(failure.message, 'Counters are unavailable. Try again.')
    assert.strictEqual(reported.length, 1)
  }).pipe(Effect.provide(Layer.mergeAll(countersOver(down), recorder)))
})
