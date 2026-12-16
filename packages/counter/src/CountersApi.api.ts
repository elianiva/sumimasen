import * as Domain from '@alchemy.run/domain'
import { Counters } from './Counters.model.ts'

export class CountersApi extends Domain.Api(
  'CountersApi',
  {
    model: Counters,
    commands: ['Increment'],
    views: ['CounterTotal'],
    streams: [],
    queries: [],
  },
  { description: 'What the API Worker may call on the Counters model.' },
) {}
