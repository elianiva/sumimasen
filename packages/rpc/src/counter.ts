import { Schema } from 'effect'
import { Rpc, RpcGroup } from 'effect/rpc'
import { ApiError } from './errors.ts'

export const CounterTotal = Schema.Struct({ total: Schema.Int })
export type CounterTotal = typeof CounterTotal.Type

export class CounterRpc extends RpcGroup.make(
  Rpc.make('counterGet', {
    payload: { counterId: Schema.String },
    success: CounterTotal,
    error: ApiError,
  }),
  Rpc.make('counterIncrement', {
    payload: { counterId: Schema.String, by: Schema.Int },
    success: CounterTotal,
    error: ApiError,
  }),
) {}
