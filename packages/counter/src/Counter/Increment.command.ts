import * as Domain from '@alchemy.run/domain'
import * as Schema from 'effect/Schema'
import { CounterId } from './Counter.id.ts'

export const MAX_STEP = 100

export class Incremented extends Domain.Event('Incremented', {
  by: Schema.Int,
  total: Schema.Int,
}) {}

export class InvalidStep extends Domain.Rejection(
  'InvalidStep',
  { max: Schema.Int },
  { description: 'The step is below 1 or above the largest step a counter accepts.' },
) {}

export class Increment extends Domain.Command(
  'Increment',
  {
    input: { counterId: CounterId, by: Schema.Int },
    events: [Incremented],
    rejects: [InvalidStep],
    reply: { total: Schema.Int },
  },
  { description: 'Add a step from 1 to 100 to a counter and reply with its new total.' },
) {}
