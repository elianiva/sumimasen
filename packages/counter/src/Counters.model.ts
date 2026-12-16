import * as Domain from '@alchemy.run/domain'
import * as Layer from 'effect/Layer'
import { Counter } from './Counter/Counter.aggregate.ts'
import { CounterTotal } from './Counter/CounterTotal.view.ts'

export class Counters extends Domain.Model(
  'Counters',
  { aggregates: [Counter], views: [CounterTotal] },
  { description: 'An example model. Replace it with your first bounded context.' },
) {}

export const CountersHandlers = Layer.empty
