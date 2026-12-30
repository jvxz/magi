export function objectKeys<T extends object>(o: T): (keyof T)[] {
  return Object.keys(o) as (keyof T)[]
}

/** https://docs.tsafe.dev/objectFromEntries */
export function objectFromEntries<Entry extends readonly [string, any]>(
  entries: readonly Entry[],
): { [Key in Entry[0]]: Extract<Entry, readonly [Key, any]>[1] } {
  return Object.fromEntries(entries) as any
}

/** https://docs.tsafe.dev/objectentries */
export function objectEntries<O extends Record<string, any>>(
  o: O,
): Exclude<{ [Key in keyof O]: [Key, O[Key]] }[keyof O], undefined>[] {
  return Object.entries(o) as any
}

type ObjectValues<T> = T extends object ? T[keyof T] : never
export function objectValues<T extends object>(obj: T): Array<ObjectValues<T>> {
  return Object.values(obj) as Array<ObjectValues<T>>
}
