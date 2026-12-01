# list Specification

## Purpose

Defines the behavior consumers rely on from the immutable `List`: how a list is created, that it never changes, which operations are limited to which item types, and how equality, merging, sorting and number operations behave.

## Requirements

### Requirement: A list never changes after creation
A list SHALL hold its own copy of the items. Changing the source the list was created from, or an array the list returned, MUST NOT change the list. Every transforming operation SHALL return a new list and leave the original as it was.

#### Scenario: Source array changes after creation
- **WHEN** a list is created from an array and an item is then pushed to that array
- **THEN** the list still holds the original items

#### Scenario: Returned array changes
- **WHEN** an item is pushed to the array returned by `toArray()`
- **THEN** the list still holds the original items

#### Scenario: Transforming operation
- **WHEN** `reverse()` is called on a list
- **THEN** it returns a new list in reverse order and the original list keeps its order

### Requirement: Type-specific operations are limited to matching items
Operations that only make sense for some item types SHALL be rejected at compile time on a list of other items: `sum`, `sub`, `min` and `max` need numbers, `join` needs strings, `sort` needs numbers or strings, `add` needs addable items, `equals` needs comparable items and `mergeBy` needs mergeable items.

#### Scenario: Number operation on a string list
- **WHEN** `sum()` is called on a list of strings
- **THEN** the code does not compile

#### Scenario: Items that are both addable and comparable
- **WHEN** a list holds items that implement both `add` and `equals`
- **THEN** both `add` and `equals` can be called on that one list

### Requirement: Callbacks receive the index and the array
Callbacks passed to `map`, `filter`, `flatMap`, `find`, `findIndex`, `every`, `some` and `reduce` SHALL receive the item index and the items as defined values.

#### Scenario: Index used in a mapper
- **WHEN** `map((item, index) => item + index)` is called on a list of numbers
- **THEN** the code compiles and each item is increased by its index

### Requirement: Equality counts duplicates
`equals` SHALL return true only when both sides hold the same items the same number of times, in any order, compared with each item's `equals`. It SHALL accept a list or an array.

#### Scenario: Same items in another order
- **WHEN** a list of `1, 2` is compared with a list of `2, 1`
- **THEN** the result is true

#### Scenario: Different duplicates
- **WHEN** a list of `1, 1, 2` is compared with a list of `1, 2, 2`
- **THEN** the result is false

#### Scenario: Different length
- **WHEN** a list of `1` is compared with a list of `1, 1`
- **THEN** the result is false

### Requirement: Minimum and maximum
`min` and `max` SHALL return the smallest and largest number in the list, for a list of any size, and SHALL return `undefined` for an empty list.

#### Scenario: Empty list
- **WHEN** `min()` or `max()` is called on an empty list
- **THEN** the result is `undefined`

#### Scenario: Large list
- **WHEN** `max()` is called on a list of 500,000 numbers
- **THEN** it returns the largest number without an error

### Requirement: Sorting by key has a fixed order
`sortBy` SHALL sort by a number or string key, ascending by default and descending with `'desc'`. In ascending order, `NaN` SHALL come after every other number and numbers SHALL come before strings. Strings SHALL be compared with a fixed locale so the order is the same on every machine.

#### Scenario: NaN key
- **WHEN** a list of `3, NaN, 1, 2` is sorted
- **THEN** the result is `1, 2, 3, NaN`

#### Scenario: Mixed keys
- **WHEN** a list of `'b', 2, 'a', 1` is sorted by its items
- **THEN** the result is `1, 2, 'a', 'b'`

#### Scenario: Descending
- **WHEN** `sortBy` is called with `'desc'`
- **THEN** the items are in descending key order

### Requirement: Merging by key
`mergeBy` SHALL merge items that share a key into one item using each item's `merge`, keep the position of the first item per key, and compare keys the way a `Map` does.

#### Scenario: Shared key
- **WHEN** a list of beer 5, wine 2, beer 3 is merged by name
- **THEN** the result is beer 8, wine 2

#### Scenario: NaN key
- **WHEN** two items with a `NaN` key are merged by that key
- **THEN** the result is one merged item

### Requirement: Removing nullish items
`filterNullish` SHALL remove `null` and `undefined` items. With a value accessor it SHALL also remove items whose value is `null` or `undefined`, and MUST keep other falsy values such as `0`.

#### Scenario: Nullish items
- **WHEN** `filterNullish()` is called on a list of `1, null, 2, undefined`
- **THEN** the result is `1, 2`

#### Scenario: Value accessor
- **WHEN** `filterNullish(item => item.n)` is called on items with `n` of `1`, `null`, `undefined` and `0`
- **THEN** the items with `n` of `1` and `0` remain

### Requirement: A list serializes as an array
A list SHALL serialize to JSON as an array of its items.

#### Scenario: JSON
- **WHEN** `JSON.stringify` is called on a list of `1, 2`
- **THEN** the result is `[1,2]`
