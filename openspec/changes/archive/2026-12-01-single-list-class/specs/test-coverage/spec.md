# Spec Delta

## ADDED Requirements

### Requirement: Types are checked by a separate command
The project SHALL provide a typecheck command that fails on a type error in source or test files. The tests SHALL include, for every type-specific `List` method, a call on a list of the wrong item type that is expected not to compile.

#### Scenario: Type error in a test file
- **WHEN** a test file contains a type error and `yarn typecheck` is run
- **THEN** the command exits with a non-zero code

#### Scenario: Type-specific method becomes callable on any list
- **WHEN** a type-specific method such as `sum` loses its item type restriction and `yarn typecheck` is run
- **THEN** the command exits with a non-zero code

### Requirement: Every List method is tested
All public methods of `List` SHALL have at least one passing test scenario, including the type-specific methods `sum`, `sub`, `min`, `max`, `join`, `sort`, `add`, `equals` and `mergeBy`.

#### Scenario: every / some
- **WHEN** `every` or `some` is called with a predicate
- **THEN** it returns the correct boolean result

#### Scenario: first / last
- **WHEN** `first()` or `last()` is called on a non-empty list
- **THEN** it returns the correct element

#### Scenario: get with valid index
- **WHEN** `get(n)` is called with an in-bounds index
- **THEN** it returns the element at that index

#### Scenario: get with out-of-bounds index
- **WHEN** `get(n)` is called with a negative or too-large index
- **THEN** it returns `undefined`

#### Scenario: find / findIndex
- **WHEN** `find` or `findIndex` is called with a matching predicate
- **THEN** it returns the correct item or index

#### Scenario: includes
- **WHEN** `includes` is called with a present value
- **THEN** it returns `true`

#### Scenario: reduce
- **WHEN** `reduce` accumulates over items
- **THEN** it returns the correct accumulated value

#### Scenario: toArray
- **WHEN** `toArray()` is called
- **THEN** it returns a copy of the items

#### Scenario: length
- **WHEN** `length` is accessed
- **THEN** it returns the number of items

#### Scenario: concat
- **WHEN** `concat` is called with an array or a list
- **THEN** the result contains items from both

#### Scenario: distinct removes duplicates
- **WHEN** `distinct()` is called on a list with duplicates
- **THEN** the result contains only unique values

#### Scenario: flat
- **WHEN** `flat()` is called on a list of arrays
- **THEN** the result is a flattened list

#### Scenario: map
- **WHEN** `map` is called with a transform function
- **THEN** each item is transformed

#### Scenario: shuffle
- **WHEN** `shuffle()` is called
- **THEN** the result has the same length and contains the same elements

#### Scenario: sortBy ascending
- **WHEN** `sortBy` is called with a key function
- **THEN** items are sorted in ascending order

#### Scenario: sortBy descending
- **WHEN** `sortBy` is called with `'desc'`
- **THEN** items are sorted in descending order

#### Scenario: sort orders values
- **WHEN** `sort()` is called on a list of numbers or strings
- **THEN** values are in natural ascending order

#### Scenario: toSorted
- **WHEN** `toSorted` is called with a comparator
- **THEN** items are sorted accordingly

#### Scenario: type-specific methods
- **WHEN** a type-specific method is called on a list of matching items
- **THEN** it returns the correct result

## REMOVED Requirements

### Requirement: List methods are tested
**Reason**: It requires tests for the `to*List` conversion methods and for `sortBy` with `reverse = true`, which no longer exist.
**Migration**: Replaced by "Every List method is tested". The conversion methods scenario is dropped; `map` and `flatMap` cover it.

### Requirement: AbstractList methods are tested
**Reason**: `AbstractList` is removed; its methods are now on `List`.
**Migration**: The scenarios moved to "Every List method is tested".

### Requirement: NumberList and StringList methods are tested
**Reason**: `NumberList` and `StringList` are removed; their methods are now type-specific methods on `List`, and `filterEmpty` is renamed to `filterNullish`.
**Migration**: The scenarios moved to "Every List method is tested".
