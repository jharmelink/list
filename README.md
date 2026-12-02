# @jharmelink/list

An immutable, type-safe list for TypeScript.

Every method that changes the list returns a new `List`. Methods that only make sense for some item types (`sum`,
`join`, `add`, `equals`, `mergeBy`) only compile on a list of those items.

## Installation

```sh
yarn add @jharmelink/list
```

```sh
npm install @jharmelink/list
```

The package is ESM only and needs Node 22 or later.

## Create

```ts
import { List } from '@jharmelink/list';

List.of(1, 2, 3); // from arguments
List.from([1, 2, 3]); // from an array, another list or any iterable
```

`List.from` copies its input, so later changes to the source array do not change the list.

## Read

| Method                          | Description                                                          |
| ------------------------------- | -------------------------------------------------------------------- |
| `length`                        | Number of items                                                      |
| `isEmpty()`                     | `true` when the list has no items                                    |
| `get(index)`                    | Item at index, or `undefined` if out of bounds                       |
| `first()`                       | First item, or `undefined`                                           |
| `last()`                        | Last item, or `undefined`                                            |
| `find(predicate)`               | First matching item, or `undefined`; a type guard narrows the result |
| `findIndex(predicate)`          | Index of the first matching item, or `-1`                            |
| `includes(item)`                | `true` if the item is in the list                                    |
| `every(predicate)`              | `true` if all items satisfy the predicate                            |
| `some(predicate)`               | `true` if any item satisfies the predicate                           |
| `reduce(reducer, initialValue)` | Standard reduce                                                      |
| `groupBy(identifier, mapper?)`  | Group items into a `Map` of arrays                                   |
| `mapBy(identifier, mapper?)`    | Index items into a `Map`; the last item per key wins                 |
| `toArray()`                     | A copy of the items as an array                                      |
| `toJSON()`                      | Same as `toArray()`, so `JSON.stringify` gives `[...]`               |

Every list is iterable, so `for...of`, spread and `Array.from` work:

```ts
const list = List.of(1, 2, 3);

for (const item of list) {
  console.log(item);
}

[...list]; // [1, 2, 3]
```

### groupBy and mapBy

```ts
const users = List.of(
  { id: '1', team: 'red', name: 'John' },
  { id: '2', team: 'blue', name: 'Jane' },
  { id: '3', team: 'red', name: 'Joe' },
);

users.groupBy(u => u.team);
// Map { 'red' => [{ id: '1', ... }, { id: '3', ... }], 'blue' => [{ id: '2', ... }] }

users.groupBy(
  u => u.team,
  u => u.name,
);
// Map { 'red' => ['John', 'Joe'], 'blue' => ['Jane'] }

users.mapBy(u => u.id); // Map { '1' => { id: '1', ... }, '2' => { ... }, '3' => { ... } }
users.mapBy(
  u => u.id,
  u => u.name,
); // Map { '1' => 'John', '2' => 'Jane', '3' => 'Joe' }
```

## Transform

Each of these returns a new list.

```ts
List.of(1, 2).concat([3, 4]); // List [1, 2, 3, 4]
List.of(1, 2).concat(List.of(3, 4)); // List [1, 2, 3, 4]

List.of(1, 2, 2, 3).distinct(); // List [1, 2, 3]

List.of(1, 2, 3).filter(n => n > 1); // List [2, 3]

List.of([1, 2], [3, 4]).flat(); // List [1, 2, 3, 4]
List.of(1, 2).flatMap(n => [n, n * 10]); // List [1, 10, 2, 20]

List.of(1, 2, 3).map(n => n * 2); // List [2, 4, 6]

List.of(1, 2, 3).reverse(); // List [3, 2, 1]
List.of(1, 2, 3).shuffle(); // List [2, 1, 3], order varies
```

### distinctBy

Keep the first item per key, with an optional value mapper.

```ts
const users = List.of({ id: '1', name: 'John' }, { id: '2', name: 'Jane' }, { id: '1', name: 'Johnny' });

users.distinctBy(u => u.id); // List [{ id: '1', name: 'John' }, { id: '2', name: 'Jane' }]
users.distinctBy(
  u => u.id,
  u => u.name,
); // List ['John', 'Jane']
```

### filterNullish

Remove `null` and `undefined` items. With a value accessor, also remove items whose value is `null` or `undefined`.

```ts
List.of(1, null, 2, undefined).filterNullish(); // List<number> [1, 2]
List.of({ n: 1 }, { n: null }).filterNullish(item => item.n); // List [{ n: 1 }]
```

### sortBy, sort and toSorted

`sortBy` sorts by a number or string key. Pass `'desc'` to reverse.

```ts
const users = List.of({ name: 'Joe' }, { name: 'Alice' });

users.sortBy(u => u.name); // List [{ name: 'Alice' }, { name: 'Joe' }]
users.sortBy(u => u.name, 'desc'); // List [{ name: 'Joe' }, { name: 'Alice' }]
```

`sort` sorts a list of numbers or strings.

```ts
List.of(3, 1, 2).sort(); // List [1, 2, 3]
List.of('c', 'a', 'b').sort(); // List ['a', 'b', 'c']
```

Strings are compared with the `en` locale, so the order is the same on every machine. In ascending order, numbers sort
before strings and `NaN` sorts after every other number. `'desc'` reverses the whole order, so strings come first and
`NaN` comes before every other number. For any other order use `toSorted` with your own comparator:

```ts
List.of(3, 1, 2).toSorted((a, b) => b - a); // List [3, 2, 1]
```

## Number lists

These only compile on a `List<number>`.

```ts
List.of(1, 2, 3).sum(); // 6
List.of(1, 2, 3).sum(10); // 16

List.of(1, 2, 3).sub(10); // 4
List.of(1, 2, 3).sub(); // -6, the initial value defaults to 0

List.of(1, 2, 3).min(); // 1
List.of(1, 2, 3).max(); // 3
List.of<number>().max(); // undefined
```

## String lists

`join` only compiles on a `List<string>`.

```ts
List.of('a', 'b', 'c').join(); // 'a,b,c'
List.of('a', 'b', 'c').join(' - '); // 'a - b - c'
```

## Lists of your own types

### add

Fold all items into one using each item's `add`. The items must implement `Addable<T>`.

```ts
import { Addable, List } from '@jharmelink/list';

class Payment implements Addable<Payment> {
  constructor(
    readonly note: string,
    readonly amount: number,
  ) {}

  add(other: Payment) {
    return new Payment(this.note, this.amount + other.amount);
  }
}

const payments = List.of(new Payment('first', 100), new Payment('second', 200), new Payment('third', 300));

payments.add(new Payment('total', 0)); // Payment('total', 600)
```

### equals

Check that two lists hold the same items the same number of times, in any order, using each item's `equals`. The items
must implement `Comparable<T>`.

```ts
import { Comparable, List } from '@jharmelink/list';

class Tag implements Comparable<Tag> {
  constructor(readonly name: string) {}

  equals(other: Tag) {
    return this.name === other.name;
  }
}

const a = List.of(new Tag('x'), new Tag('y'));
const b = List.of(new Tag('y'), new Tag('x'));

a.equals(b); // true
a.equals([new Tag('x'), new Tag('x')]); // false
```

### mergeBy

Merge items that share a key using each item's `merge`. The items must implement `Mergeable<T>`.

```ts
import { List, Mergeable } from '@jharmelink/list';

class Drink implements Mergeable<Drink> {
  constructor(
    readonly name: string,
    readonly amount: number,
  ) {}

  merge(other: Drink) {
    return new Drink(this.name, this.amount + other.amount);
  }
}

const drinks = List.of(new Drink('beer', 5), new Drink('wine', 2), new Drink('beer', 3));

drinks.mergeBy(d => d.name); // List [Drink('beer', 8), Drink('wine', 2)]
```

### Existing classes

A class that already has a matching method works without changes. With
[decimal.js](https://www.npmjs.com/package/decimal.js), one list supports both `add` and `equals`:

```ts
import Decimal from 'decimal.js';

const decimals = List.of(new Decimal(23.56), new Decimal(12.34));

decimals.add(new Decimal(0)); // Decimal(35.9)
decimals.equals([new Decimal(12.34), new Decimal(23.56)]); // true
```

## Interfaces

```ts
interface Addable<T> {
  add(other: T): T;
}

interface Comparable<T> {
  equals(other: T): boolean;
}

interface Mergeable<T> {
  merge(other: T): T;
}
```

## Migrating from 3.x

- Node 22 or later is required.

## Migrating from 1.x

- `NumberList`, `StringList`, `AddableList`, `ComparableList`, `MergeableList` and `AbstractList` are removed. Use
  `List` for everything.
- `toXxxList(mapper)` becomes `map(mapper)`, and `flattenToXxxList(mapper)` becomes `flatMap(mapper)`.
- `new List(items)` is removed. Use `List.from(items)` or `List.of(...items)`.
- `filterEmpty` is renamed to `filterNullish`.
- `sortBy(key, true)` becomes `sortBy(key, 'desc')`.
- `equals` now counts duplicates: `[1, 1, 2]` no longer equals `[1, 2, 2]`. It also accepts a list.
- `min()` and `max()` return `undefined` for an empty list instead of `Infinity` and `-Infinity`.
- `add`, `equals` and `mergeBy` no longer check at runtime that items have the method. The compiler checks it.
- `toArray()` returns a copy.
- `JSON.stringify(list)` gives an array instead of `{"items": [...]}`.
- `nonNullable` is no longer exported.
- String sorting uses the `en` locale instead of the machine's locale.
