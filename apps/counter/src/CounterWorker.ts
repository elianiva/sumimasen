import * as Cloudflare from '@alchemy.run/cloudflare'
import * as DomainCloudflare from '@alchemy.run/domain/Cloudflare'
import { Counters, CountersHandlers } from '@sumimasen/counter/Counters.model'
import { CountersApi } from '@sumimasen/counter/CountersApi.api'
import * as Effect from 'effect/Effect'
import * as Layer from 'effect/Layer'
import { compatibility, observability } from '../../../workers.ts'

const CountersLive = Counters.layer(CountersHandlers).pipe(
  Layer.provide(DomainCloudflare.layerDurableObjects()),
)

/**
 * Hosts the Counters model on Durable Objects and serves `CountersApi`, its only
 * contract. It has no public URL: the API Worker reaches it through the
 * `COUNTERS` service binding that `alchemy.run.ts` declares.
 */
export default class CounterWorker extends Cloudflare.Worker<CounterWorker>()(
  'CounterWorker',
  { main: import.meta.url, compatibility, observability, workersDev: false },
  Effect.gen(function* () {
    const api = yield* CountersApi
    return { fetch: api.fetch }
  }).pipe(Effect.provide(CountersLive)),
) {}
