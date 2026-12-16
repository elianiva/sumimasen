import * as Schema from 'effect/Schema'

export const CounterId = Schema.String.pipe(Schema.brand('CounterId'))
export type CounterId = typeof CounterId.Type
