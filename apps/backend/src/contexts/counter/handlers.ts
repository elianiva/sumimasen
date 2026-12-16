import * as Effect from 'effect/Effect'
import { CounterRpc } from '@sumimasen/rpc'
import { Counters } from './Counters.ts'

export const CounterHandlers = CounterRpc.toLayer(
  Effect.gen(function* () {
    const counters = yield* Counters
    return CounterRpc.of({
      counterGet: ({ counterId }) =>
        counters.total(counterId).pipe(Effect.map((total) => ({ total }))),
      counterIncrement: ({ counterId, by }) =>
        counters.increment(counterId, by).pipe(Effect.map((total) => ({ total }))),
    })
  }),
)
