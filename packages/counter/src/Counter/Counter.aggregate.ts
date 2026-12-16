import * as Domain from '@alchemy.run/domain'
import * as Schema from 'effect/Schema'
import { CounterId } from './Counter.id.ts'
import { Increment, Incremented, InvalidStep, MAX_STEP } from './Increment.command.ts'

export class Counter extends Domain.Aggregate('Counter', {
  id: CounterId,
  state: Schema.Struct({ total: Schema.Int }),
  initial: { total: 0 },
  commands: [Increment],
  keyOf: (command) => command.counterId,
  decide: {
    Increment: (counter, command) =>
      command.by < 1 || command.by > MAX_STEP
        ? new InvalidStep({ max: MAX_STEP })
        : [new Incremented({ by: command.by, total: counter.total + command.by })],
  },
  evolve: {
    Incremented: (_, event) => ({ total: event.total }),
  },
  reply: {
    Increment: (counter) => ({ total: counter.total }),
  },
}) {}
