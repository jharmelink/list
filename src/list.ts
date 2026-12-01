import { Addable, Comparable, Mergeable } from '~/interface';
import { Distinct } from '~/util/distinct';
import { Empty } from '~/util/empty';
import { Shuffle } from '~/util/shuffle';
import { Sort } from '~/util/sort';

export class List<T> {
  private constructor(private readonly items: readonly T[]) {}

  static from<T>(iterable?: Iterable<T> | ArrayLike<T>): List<T> {
    return new List(Array.from(iterable ?? []));
  }

  static of<T>(...items: readonly T[]): List<T> {
    return new List(items);
  }

  get length(): number {
    return this.items.length;
  }

  [Symbol.iterator](): IterableIterator<T> {
    return this.items[Symbol.iterator]();
  }

  /**
   * Folds all items into the initialValue using each item's `add`.
   */
  add<A extends Addable<A>>(this: List<A>, initialValue: A): A {
    return this.items.reduce((acc, cur) => acc.add(cur), initialValue);
  }

  concat(items?: Iterable<T>): List<T> {
    return items ? new List([...this.items, ...items]) : this;
  }

  distinct(): List<T> {
    return new List([...Distinct.distinct(this.items)]);
  }

  distinctBy<K>(identifier: (item: T) => K): List<T>;
  distinctBy<K, L>(identifier: (item: T) => K, mapper: (item: T) => L): List<L>;
  distinctBy<K, L>(identifier: (item: T) => K, mapper?: (item: T) => L): List<T | L> {
    return new List([...Distinct.distinctBy(this.items, identifier, mapper)]);
  }

  /**
   * Returns true when both hold the same items the same number of times, in any order, using each item's `equals`.
   */
  equals<C extends Comparable<C>>(this: List<C>, other: Iterable<C>): boolean {
    const remaining = [...other];

    if (remaining.length !== this.items.length) {
      return false;
    }

    return this.items.every(item => {
      const index = remaining.findIndex(candidate => item.equals(candidate));

      if (index < 0) {
        return false;
      }

      remaining.splice(index, 1);

      return true;
    });
  }

  every(predicate: (item: T, index: number, array: readonly T[]) => boolean): boolean {
    return this.toArray().every(predicate);
  }

  filter<S extends T>(predicate: (item: T, index: number, array: readonly T[]) => item is S): List<S>;
  filter(predicate: (item: T, index: number, array: readonly T[]) => boolean): List<T>;
  filter(predicate: (item: T, index: number, array: readonly T[]) => boolean): List<T> {
    return new List(this.toArray().filter(predicate));
  }

  /**
   * Removes `null` and `undefined` items. With a value accessor, also removes items whose value is `null` or
   * `undefined`.
   */
  filterNullish<K>(value?: (item: T) => K): List<NonNullable<T>> {
    return new List(Empty.filter(this.items, value));
  }

  find<S extends T>(predicate: (item: T, index: number, array: readonly T[]) => item is S): S | undefined;
  find(predicate: (item: T, index: number, array: readonly T[]) => boolean): T | undefined;
  find(predicate: (item: T, index: number, array: readonly T[]) => boolean): T | undefined {
    return this.toArray().find(predicate);
  }

  findIndex(predicate: (item: T, index: number, array: readonly T[]) => boolean): number {
    return this.toArray().findIndex(predicate);
  }

  first(): T | undefined {
    return this.items[0];
  }

  flat<D extends number = 1>(depth?: D): List<FlatArray<readonly T[], D>> {
    return new List(this.items.flat(depth));
  }

  flatMap<K>(mapper: (item: T, index: number, array: readonly T[]) => readonly K[]): List<K> {
    return new List(this.toArray().flatMap((item, index, array) => mapper(item, index, array)));
  }

  get(index: number): T | undefined {
    if (index < 0 || index >= this.items.length) {
      return undefined;
    }

    return this.items[index];
  }

  groupBy<K>(identifier: (item: T) => K): Map<K, readonly T[]>;
  groupBy<K, L>(identifier: (item: T) => K, mapper: (item: T) => L): Map<K, readonly L[]>;
  groupBy<K, L>(identifier: (item: T) => K, mapper: (item: T) => T | L = item => item): Map<K, ReadonlyArray<T | L>> {
    return this.items.reduce((acc, cur) => {
      const key = identifier(cur);
      const group = acc.get(key);

      if (group) {
        group.push(mapper(cur));
      } else {
        acc.set(key, [mapper(cur)]);
      }

      return acc;
    }, new Map<K, Array<T | L>>());
  }

  includes(item: T): boolean {
    return this.items.includes(item);
  }

  isEmpty(): boolean {
    return this.items.length === 0;
  }

  join(this: List<string>, separator?: string): string {
    return this.items.join(separator);
  }

  last(): T | undefined {
    return this.items.at(-1);
  }

  map<K>(mapper: (item: T, index: number, array: readonly T[]) => K): List<K> {
    return new List(this.toArray().map(mapper));
  }

  mapBy<K>(identifier: (item: T) => K): Map<K, T>;
  mapBy<K, L>(identifier: (item: T) => K, mapper: (item: T) => L): Map<K, L>;
  mapBy<K, L>(identifier: (item: T) => K, mapper: (item: T) => T | L = item => item): Map<K, T | L> {
    return this.items.reduce((acc, cur) => acc.set(identifier(cur), mapper(cur)), new Map<K, T | L>());
  }

  /**
   * Returns the maximum value in the list, or `undefined` when the list is empty.
   */
  max(this: List<number>): number | undefined {
    return this.items.length > 0 ? this.items.reduce((acc, cur) => Math.max(acc, cur)) : undefined;
  }

  /**
   * Merges items that share a key using each item's `merge`. Keys are compared like `Map` keys.
   */
  mergeBy<M extends Mergeable<M>, K>(this: List<M>, identifier: (item: M) => K): List<M> {
    const merged = this.items.reduce((acc, cur) => {
      const key = identifier(cur);
      const existing = acc.get(key);

      return acc.set(key, existing === undefined ? cur : existing.merge(cur));
    }, new Map<K, M>());

    return new List([...merged.values()]);
  }

  /**
   * Returns the minimum value in the list, or `undefined` when the list is empty.
   */
  min(this: List<number>): number | undefined {
    return this.items.length > 0 ? this.items.reduce((acc, cur) => Math.min(acc, cur)) : undefined;
  }

  reduce<K>(reducer: (acc: K, cur: T, index: number, array: readonly T[]) => K, initialValue: K): K {
    return this.toArray().reduce(reducer, initialValue);
  }

  reverse(): List<T> {
    return new List(this.items.toReversed());
  }

  shuffle(): List<T> {
    return new List(Shuffle.shuffle(this.items));
  }

  some(predicate: (item: T, index: number, array: readonly T[]) => boolean): boolean {
    return this.toArray().some(predicate);
  }

  /**
   * Sorts numbers ascending (`NaN` last) or strings alphabetically.
   */
  sort<S extends number | string>(this: List<S>): List<S> {
    return this.sortBy(item => item);
  }

  /**
   * Sorts by a number or string key. Ascending, numbers sort before strings and `NaN` sorts after every other number.
   * `'desc'` reverses the whole order, so strings come first and `NaN` comes before every other number.
   */
  sortBy(identifier: (item: T) => number | string, order: 'asc' | 'desc' = 'asc'): List<T> {
    return new List(Sort.sort(this.items, identifier, order));
  }

  /**
   * Subtracts all items in the list from the initialValue.
   */
  sub(this: List<number>, initialValue = 0): number {
    return this.items.reduce((acc, cur) => acc - cur, initialValue);
  }

  /**
   * Adds all items in the list to the initialValue.
   */
  sum(this: List<number>, initialValue = 0): number {
    return this.items.reduce((acc, cur) => acc + cur, initialValue);
  }

  toArray(): T[] {
    return [...this.items];
  }

  toJSON(): T[] {
    return this.toArray();
  }

  toSorted(compareFn: (a: T, b: T) => number): List<T> {
    return new List(this.items.toSorted(compareFn));
  }
}
