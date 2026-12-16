import * as Cloudflare from '@alchemy.run/cloudflare'
import * as DomainCloudflare from '@alchemy.run/domain/Cloudflare'
import * as Test from '@alchemy.run/test/Vitest'
import { assert } from '@effect/vitest'
import * as Effect from 'effect/Effect'
import * as Layer from 'effect/Layer'
import { FetchHttpClient, HttpClient } from 'effect/http'
import { RpcClient, RpcSerialization } from 'effect/rpc'
import { Api, RPC_PATH } from '@sumimasen/rpc'
import Stack from '../alchemy.run.ts'

const { test, beforeAll, afterAll, deploy, destroy } = Test.make({
  providers: Layer.mergeAll(Cloudflare.providers(), DomainCloudflare.providers()),
  dev: true,
})

const stack = beforeAll(deploy(Stack))
afterAll(destroy(Stack))

/** A browser's RPC client, pointed at the website origin. */
const browserClient = (url: string) =>
  RpcClient.layerProtocolHttp({ url: new URL(RPC_PATH, url).href }).pipe(
    Layer.provide(RpcSerialization.layerJson),
    Layer.provide(FetchHttpClient.layer),
  )

test(
  'the website origin serves the RPC contract through the service binding',
  Effect.gen(function* () {
    const { url } = yield* stack
    assert.isDefined(url, 'The dev stack gives the website a local URL.')
    const response = yield* Effect.gen(function* () {
      const client = yield* RpcClient.make(Api)
      return yield* client.systemStatusGet()
    }).pipe(Effect.provide(browserClient(url)))

    assert.deepStrictEqual(response, { message: 'The API Worker is connected.' })
  }),
)

test(
  'a counter call reaches the Counters model through the API Worker and its binding',
  Effect.gen(function* () {
    const { url } = yield* stack
    assert.isDefined(url, 'The dev stack gives the website a local URL.')
    yield* Effect.gen(function* () {
      const client = yield* RpcClient.make(Api)
      const counterId = 'stack-test'
      const before = yield* client.counterGet({ counterId })

      yield* client.counterIncrement({ counterId, by: 2 })
      const after = yield* client.counterIncrement({ counterId, by: 3 })
      const refused = yield* Effect.flip(client.counterIncrement({ counterId, by: 0 }))

      assert.strictEqual(after.total, before.total + 5)
      assert.strictEqual(refused._tag, 'ApiError')
      assert.strictEqual(refused.message, 'A step must be from 1 to 100.')
    }).pipe(Effect.provide(browserClient(url)))
  }),
)

test(
  'the website origin serves the app shell',
  Effect.gen(function* () {
    const { url } = yield* stack
    assert.isDefined(url, 'The dev stack gives the website a local URL.')
    const response = yield* HttpClient.get(url).pipe(Effect.provide(FetchHttpClient.layer))

    assert.strictEqual(response.status, 200)
    assert.include(yield* response.text, '<div id="root">')
  }),
)
