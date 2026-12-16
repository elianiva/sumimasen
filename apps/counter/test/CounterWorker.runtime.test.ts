import * as Cloudflare from '@alchemy.run/cloudflare'
import * as DomainCloudflare from '@alchemy.run/domain/Cloudflare'
import * as Test from '@alchemy.run/test/Vitest'
import { assert } from '@effect/vitest'
import { CounterId } from '@sumimasen/counter/Counter/Counter.id'
import { CountersApi } from '@sumimasen/counter/CountersApi.api'
import * as Effect from 'effect/Effect'
import * as Layer from 'effect/Layer'
import CounterWorker from '../src/CounterWorker.ts'

const { test } = Test.make({
  dev: true,
  providers: Layer.mergeAll(Cloudflare.providers(), DomainCloudflare.providers()),
  sidecar: false,
})

test.provider('the bundled CounterWorker commits increments on Durable Objects', (stack) =>
  Effect.gen(function* () {
    // @effect-diagnostics-next-line anyUnknownInErrorContext:off -- ScratchStack erases provider errors; orDie closes them at this test boundary.
    const worker = yield* stack.deploy(CounterWorker).pipe(Effect.orDie)
    const url = yield* Effect.fromNullishOr(worker.url).pipe(Effect.orDie)
    const api = yield* CountersApi.clientHttp(url)
    const counterId = CounterId.make('runtime')

    yield* api.Increment({ counterId, by: 2 })
    const second = yield* api.Increment({ counterId, by: 3 }, { consistency: 'strong' })
    const view = yield* api.CounterTotal.get(counterId)
    const refused = yield* Effect.flip(api.Increment({ counterId, by: 0 }))

    assert.deepStrictEqual(second.reply, { total: 5 })
    assert.deepStrictEqual(view, { total: 5 })
    assert.strictEqual(refused._tag, 'InvalidStep')
  }).pipe(Effect.scoped),
)
