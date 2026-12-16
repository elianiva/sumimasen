import { Context, type Effect } from 'effect'
import type { ApiError } from '@sumimasen/rpc'

/**
 * What the counter context needs from wherever counters live. The context
 * defines it; `apps/backend/src/platform/counters.ts` implements it over the
 * Counters Domain model, and `handler.ts` composes the two.
 */
export class Counters extends Context.Service<
  Counters,
  {
    readonly total: (counterId: string) => Effect.Effect<number, ApiError>
    readonly increment: (counterId: string, by: number) => Effect.Effect<number, ApiError>
  }
>()('sumimasen/backend/Counters') {}
