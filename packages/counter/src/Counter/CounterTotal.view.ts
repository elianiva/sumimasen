import * as Domain from '@alchemy.run/domain'
import * as Schema from 'effect/Schema'
import { Counter } from './Counter.aggregate.ts'

export class CounterTotal extends Domain.View(
  'CounterTotal',
  {
    from: [Counter],
    key: Counter,
    state: Schema.Struct({ total: Schema.Int }),
    initial: { total: 0 },
    evolve: {
      Incremented: (_, event) => ({ total: event.total }),
    },
  },
  { description: 'The current total of one counter.' },
) {}
