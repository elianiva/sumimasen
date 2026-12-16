export { ApiError } from './errors.ts'
export { API_PREFIX, RPC_PATH } from './paths.ts'
export { CounterRpc, CounterTotal } from './counter.ts'
export { SystemRpc, SystemStatus } from './system.ts'

import { CounterRpc } from './counter.ts'
import { SystemRpc } from './system.ts'

/** The complete wire contract served by the API Worker. */
export class Api extends SystemRpc.merge(CounterRpc) {}
