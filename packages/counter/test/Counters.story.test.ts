import { Story } from '@alchemy.run/domain/Story'
import { it } from '@effect/vitest'
import { Counter } from '../src/Counter/Counter.aggregate.ts'
import { CounterId } from '../src/Counter/Counter.id.ts'
import { Increment, Incremented, InvalidStep } from '../src/Counter/Increment.command.ts'
import { Counters } from '../src/Counters.model.ts'

const story = Story.make(Counters, {})
const counter = Counter.ref(CounterId.make('visits'))

it.effect('an increment adds the step to the recorded total', () =>
  story(
    Story.given(counter, new Incremented({ by: 5, total: 5 })),
    Story.when(new Increment({ counterId: counter.id, by: 3 })),
    Story.then(counter, new Incremented({ by: 3, total: 8 })),
    Story.replied({ total: 8 }),
  ),
)

it.effect.each([0, 101])('a step of %i is refused', (by) =>
  story(
    Story.when(new Increment({ counterId: counter.id, by })),
    Story.rejected(new InvalidStep({ max: 100 })),
  ),
)
