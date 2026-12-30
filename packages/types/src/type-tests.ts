import type { BaseType, DeepPartial, DeepReadonly, GenFn, PlainObject, StrOrNum, StrOrNumOrBool } from './index'

type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false
type Expect<T extends true> = T

export type BaseTypeTests = [
  Expect<Equal<StrOrNum, string | number>>,
  Expect<Equal<StrOrNumOrBool, string | number | boolean>>,
  Expect<Equal<BaseType, string | number | boolean | null | undefined | symbol | bigint | object>>,
  Expect<Equal<PlainObject<number>, Record<string, number>>>,
  Expect<Equal<GenFn<number>, (v: number) => number>>
]

export type DeepPartialTests = [
  Expect<Equal<DeepPartial<string>, string>>,
  Expect<Equal<DeepPartial<{ a: string; nested: { b: number } }>, { a?: string; nested?: { b?: number } }>>,
  Expect<Equal<DeepPartial<{ d: Date; r: RegExp }>['d'], Date | undefined>>,
  Expect<Equal<DeepPartial<{ fn: (x: number) => string }>['fn'], ((x: number) => string) | undefined>>,
  Expect<Equal<DeepPartial<string[]>, string[]>>,
  Expect<Equal<DeepPartial<[string, { a: number }]>, [string, { a?: number }]>>,
  Expect<Equal<DeepPartial<Map<string, { a: number }>>, Map<string, { a?: number }>>>
]

export type DeepReadonlyTests = [
  Expect<Equal<DeepReadonly<string>, string>>,
  Expect<Equal<DeepReadonly<{ a: { b: string } }>, { readonly a: { readonly b: string } }>>,
  Expect<Equal<DeepReadonly<{ d: Date }>, { readonly d: Date }>>,
  Expect<Equal<DeepReadonly<string[]>, readonly string[]>>,
  Expect<Equal<DeepReadonly<[string, { a: number }]>, readonly [string, { readonly a: number }]>>,
  Expect<Equal<DeepReadonly<Map<string, { a: number }>>, ReadonlyMap<string, { readonly a: number }>>>,
  Expect<Equal<DeepReadonly<Set<string>>, ReadonlySet<string>>>
]
