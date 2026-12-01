import { Addable, Comparable, List, Mergeable } from '../src';
import { describe, expect, it } from 'vitest';

class Mock {
  constructor(
    readonly value: number,
    readonly name: string,
  ) {}
}

class Nock {
  constructor(readonly value: number) {}
}

class MockAddable implements Addable<MockAddable> {
  constructor(readonly n: number) {}

  add(other: MockAddable): MockAddable {
    return new MockAddable(this.n + other.n);
  }
}

class MockComparable implements Comparable<MockComparable> {
  constructor(readonly n: number) {}

  equals(other: MockComparable): boolean {
    return this.n === other.n;
  }
}

class MockMergeable implements Mergeable<MockMergeable> {
  constructor(
    readonly id: number,
    readonly n: number,
  ) {}

  merge(other: MockMergeable): MockMergeable {
    return new MockMergeable(this.id, this.n + other.n);
  }
}

// Addable and Comparable at once, like decimal.js.
class Money implements Addable<Money>, Comparable<Money> {
  constructor(readonly cents: number) {}

  add(other: Money): Money {
    return new Money(this.cents + other.cents);
  }

  equals(other: Money): boolean {
    return this.cents === other.cents;
  }
}

describe('List', () => {
  const mock1 = new Mock(1, 'a');
  const mock2 = new Mock(2, 'b');
  const mock3 = new Mock(3, 'a');

  describe('create', () => {
    it('should create an empty list from undefined', () => {
      const list: List<Mock> = List.from();

      expect(list.length).toBe(0);
    });

    it('should create an empty list from null', () => {
      expect(List.from(null as any).length).toBe(0);
    });

    it('should create a list from an iterable', () => {
      expect(List.from(new Set([1, 2])).toArray()).toEqual([1, 2]);
    });

    it('should not change when the source array changes', () => {
      const source = [1, 2];
      const list = List.from(source);

      source.push(3);

      expect(list.toArray()).toEqual([1, 2]);
    });

    it('should not change when the array from toArray changes', () => {
      const list = List.of(1, 2);

      list.toArray().push(3);

      expect(list.toArray()).toEqual([1, 2]);
    });
  });

  describe('read', () => {
    it('should return length', () => {
      expect(List.of(mock1, mock2, mock3).length).toBe(3);
      expect(List.of<Mock>().length).toBe(0);
    });

    it('should tell whether the list is empty', () => {
      expect(List.of<Mock>().isEmpty()).toBe(true);
      expect(List.of(mock1).isEmpty()).toBe(false);
    });

    it('should iterate over the items in order', () => {
      const list = List.of(mock1, mock2, mock3);
      const visited: Mock[] = [];

      for (const item of list) {
        visited.push(item);
      }

      expect(visited).toEqual([mock1, mock2, mock3]);
      expect([...list]).toEqual([mock1, mock2, mock3]);
      expect(Array.from(List.of<Mock>())).toEqual([]);
    });

    it('should serialize to a JSON array', () => {
      expect(JSON.stringify(List.of(1, 2))).toBe('[1,2]');
    });

    it('should return first item', () => {
      expect(List.of(mock1, mock2).first()).toBe(mock1);
      expect(List.of<Mock>().first()).toBeUndefined();
    });

    it('should return last item', () => {
      expect(List.of(mock1, mock2).last()).toBe(mock2);
      expect(List.of<Mock>().last()).toBeUndefined();
    });

    it('should get item by index', () => {
      const list = List.of(mock1, mock2, mock3);

      expect(list.get(0)).toBe(mock1);
      expect(list.get(2)).toBe(mock3);
      expect(list.get(-1)).toBeUndefined();
      expect(list.get(99)).toBeUndefined();
    });

    it('should find the first matching item', () => {
      const list = List.of(mock1, mock2, mock3);

      expect(list.find(item => item.name === 'a')).toBe(mock1);
      expect(list.find(item => item.value === 9)).toBeUndefined();
    });

    it('should find index of matching item', () => {
      const list = List.of(mock1, mock2, mock3);

      expect(list.findIndex(item => item.value === 2)).toBe(1);
      expect(list.findIndex(item => item.value === 9)).toBe(-1);
    });

    it('should check if list includes item', () => {
      expect(List.of(mock1, mock2).includes(mock1)).toBe(true);
      expect(List.of(mock1, mock2).includes(mock3)).toBe(false);
    });

    it('should return true when every item satisfies predicate', () => {
      expect(List.of(mock1, mock2, mock3).every(item => item.value > 0)).toBe(true);
      expect(List.of(mock1, mock2, mock3).every(item => item.value > 1)).toBe(false);
    });

    it('should return true when some item satisfies predicate', () => {
      expect(List.of(mock1, mock2, mock3).some(item => item.value === 2)).toBe(true);
      expect(List.of(mock1, mock2, mock3).some(item => item.value === 9)).toBe(false);
    });

    it('should reduce items to a value', () => {
      expect(List.of(mock1, mock2, mock3).reduce((acc, item) => acc + item.value, 0)).toBe(6);
    });

    it('should pass index and array to callbacks', () => {
      const list = List.of(10, 20);

      expect(list.map((item, index, array) => item + index + array.length).toArray()).toEqual([12, 23]);
      expect(list.filter((_, index) => index === 1).toArray()).toEqual([20]);
      expect(list.flatMap((item, index) => [item, index]).toArray()).toEqual([10, 0, 20, 1]);
      expect(list.every((_, index, array) => index < array.length)).toBe(true);
      expect(list.some((_, index) => index === 1)).toBe(true);
      expect(list.find((_, index) => index === 1)).toBe(20);
      expect(list.findIndex((_, index) => index === 1)).toBe(1);
      expect(list.reduce((acc, _, index, array) => acc + index + array.length, 0)).toBe(5);
    });

    it.each<[string, (list: List<number>, change: (array: readonly number[]) => boolean) => unknown]>([
      ['every', (list, change) => list.every((_, index, array) => change(array) && index >= 0)],
      ['filter', (list, change) => list.filter((_, index, array) => change(array) && index >= 0)],
      ['find', (list, change) => list.find((_, index, array) => change(array) && index < 0)],
      ['findIndex', (list, change) => list.findIndex((_, index, array) => change(array) && index < 0)],
      ['flatMap', (list, change) => list.flatMap((_, index, array) => [change(array), index])],
      ['map', (list, change) => list.map((_, index, array) => change(array) && index >= 0)],
      ['reduce', (list, change) => list.reduce((acc, _, index, array) => change(array) && acc && index >= 0, true)],
      ['some', (list, change) => list.some((_, index, array) => change(array) && index < 0)],
    ])('should not change when a %s callback changes its array', (_, call) => {
      const list = List.of(1, 2);

      call(list, array => {
        (array as number[])[0] = 9;

        return true;
      });

      expect(list.toArray()).toEqual([1, 2]);
    });
  });

  describe('group', () => {
    it('should group by name', () => {
      const group = List.of(mock1, mock2, mock3).groupBy(item => item.name);

      expect(group.size).toBe(2);
      expect(group.get('a')).toEqual([mock1, mock3]);
    });

    it('should group by name with value mapper', () => {
      const group = List.of(mock1, mock2, mock3).groupBy(
        item => item.name,
        item => item.value,
      );

      expect(group.get('a')).toEqual([1, 3]);
      expect(group.get('b')).toEqual([2]);
    });

    it('should map by name', () => {
      const map = List.of(mock1, mock2).mapBy(item => item.name);

      expect(map.get('a')).toBe(mock1);
      expect(map.get('b')).toBe(mock2);
    });

    it('should map by name with value mapper', () => {
      const map = List.of(mock1, mock2).mapBy(
        item => item.name,
        item => item.value,
      );

      expect(map.get('a')).toBe(1);
      expect(map.get('b')).toBe(2);
    });
  });

  describe('transform', () => {
    it('should concat an array', () => {
      expect(List.of(1, 2).concat([3, 4]).toArray()).toEqual([1, 2, 3, 4]);
    });

    it('should concat a list', () => {
      expect(List.of(1, 2).concat(List.of(3, 4)).toArray()).toEqual([1, 2, 3, 4]);
    });

    it('should concat nothing', () => {
      expect(List.of(1, 2).concat().toArray()).toEqual([1, 2]);
    });

    it('should remove duplicates with distinct', () => {
      expect(List.of(1, 2, 2, 3, 3).distinct().toArray()).toEqual([1, 2, 3]);
      expect(List.of('a', 'b', 'a').distinct().toArray()).toEqual(['a', 'b']);
    });

    it('should remove duplicates with distinctBy key function', () => {
      const list = List.of({ id: 1, name: 'a' }, { id: 2, name: 'b' }, { id: 1, name: 'c' });

      expect(list.distinctBy(item => item.id).toArray()).toEqual([
        { id: 1, name: 'a' },
        { id: 2, name: 'b' },
      ]);
    });

    it('should remove duplicates with distinctBy key and value mapper', () => {
      const list = List.of({ id: 1, name: 'a' }, { id: 2, name: 'b' }, { id: 1, name: 'c' });

      expect(
        list
          .distinctBy(
            item => item.id,
            item => item.name,
          )
          .toArray(),
      ).toEqual(['a', 'b']);
    });

    it('should filter by predicate', () => {
      expect(
        List.of(1, 2, 3, 4)
          .filter(n => n % 2 === 0)
          .toArray(),
      ).toEqual([2, 4]);
    });

    it('should narrow the item type with a type guard', () => {
      const mocks: List<Mock> = List.of<Mock | Nock>(mock1, new Nock(3), mock2).filter(item => item instanceof Mock);

      expect(mocks.toArray()).toEqual([mock1, mock2]);
    });

    it('should filter null and undefined items', () => {
      const list: List<Mock> = List.of(mock1, null, mock2, undefined).filterNullish();

      expect(list.toArray()).toEqual([mock1, mock2]);
    });

    it('should filter items with a null or undefined value', () => {
      const list = List.of({ n: 1 }, { n: null }, { n: undefined }, { n: 0 });

      expect(list.filterNullish(item => item.n).toArray()).toEqual([{ n: 1 }, { n: 0 }]);
    });

    it('should flat nested arrays', () => {
      expect(List.of([1, 2], [3, 4]).flat().toArray()).toEqual([1, 2, 3, 4]);
    });

    it('should flatMap items', () => {
      expect(
        List.of(1, 2)
          .flatMap(n => [n, n * 10])
          .toArray(),
      ).toEqual([1, 10, 2, 20]);
    });

    it('should map items', () => {
      expect(
        List.of(1, 2, 3)
          .map(n => String(n * 2))
          .toArray(),
      ).toEqual(['2', '4', '6']);
    });

    it('should reverse without changing the source list', () => {
      const list = List.of(1, 2, 3);

      expect(list.reverse().toArray()).toEqual([3, 2, 1]);
      expect(list.toArray()).toEqual([1, 2, 3]);
    });

    it('should shuffle and keep the same items', () => {
      const list = List.of(1, 2, 3, 4, 5);

      expect(list.shuffle().sort().toArray()).toEqual([1, 2, 3, 4, 5]);
      expect(list.toArray()).toEqual([1, 2, 3, 4, 5]);
    });
  });

  describe('sort', () => {
    it('should sort by a string key', () => {
      expect(
        List.of(mock2, mock1, mock3)
          .sortBy(item => item.name)
          .toArray(),
      ).toEqual([mock1, mock3, mock2]);
    });

    it('should sort by a number key', () => {
      expect(
        List.of(mock2, mock1, mock3)
          .sortBy(item => item.value)
          .toArray(),
      ).toEqual([mock1, mock2, mock3]);
    });

    it('should sort descending', () => {
      expect(
        List.of(mock2, mock1, mock3)
          .sortBy(item => item.value, 'desc')
          .toArray(),
      ).toEqual([mock3, mock2, mock1]);
    });

    it('should sort NaN after every other number', () => {
      expect(List.of(3, Number.NaN, 1, Number.NaN, 2).sort().toArray()).toEqual([1, 2, 3, Number.NaN, Number.NaN]);
    });

    it('should sort numbers before strings', () => {
      expect(
        List.of<number | string>('b', 2, 'a', 1)
          .sortBy(item => item)
          .toArray(),
      ).toEqual([1, 2, 'a', 'b']);
    });

    it('should sort strings first and NaN before every other number when descending', () => {
      expect(
        List.of<number | string>('a', 2, Number.NaN, 'b', 1)
          .sortBy(item => item, 'desc')
          .toArray(),
      ).toEqual(['b', 'a', Number.NaN, 2, 1]);
    });

    it('should sort numbers ascending', () => {
      expect(List.of(3, 1, 4, 1, 5).sort().toArray()).toEqual([1, 1, 3, 4, 5]);
    });

    it('should sort strings alphabetically, lowercase before uppercase', () => {
      expect(List.of('c', 'B', 'a', 'b').sort().toArray()).toEqual(['a', 'b', 'B', 'c']);
    });

    it('should toSorted with comparator', () => {
      expect(
        List.of(3, 1, 2)
          .toSorted((a, b) => b - a)
          .toArray(),
      ).toEqual([3, 2, 1]);
    });
  });

  describe('number items', () => {
    it('should sum', () => {
      expect(List.of(1, 2, 3).sum()).toBe(6);
      expect(List.of(1, 2, 3).sum(10)).toBe(16);
    });

    it('should subtract', () => {
      expect(List.of(1, 2, 3).sub(10)).toBe(4);
      expect(List.of(1, 2, 3).sub()).toBe(-6);
    });

    it('should find the minimum and maximum', () => {
      expect(List.of(3, 1, 5, 2).min()).toBe(1);
      expect(List.of(3, 1, 5, 2).max()).toBe(5);
    });

    it('should return undefined as minimum and maximum of an empty list', () => {
      expect(List.of<number>().min()).toBeUndefined();
      expect(List.of<number>().max()).toBeUndefined();
    });

    it('should find the minimum and maximum of a large list', () => {
      const list = List.from(Array.from({ length: 500_000 }, (_, index) => index));

      expect(list.min()).toBe(0);
      expect(list.max()).toBe(499_999);
    });
  });

  describe('string items', () => {
    it('should join with a separator', () => {
      expect(List.of('a', 'b', 'c').join(', ')).toBe('a, b, c');
    });

    it('should join with a comma by default', () => {
      expect(List.of('a', 'b', 'c').join()).toBe('a,b,c');
    });
  });

  describe('addable items', () => {
    it('should add all items to the initial value', () => {
      const list = List.of(new MockAddable(1), new MockAddable(2), new MockAddable(3));

      expect(list.add(new MockAddable(0)).n).toBe(6);
    });

    it('should return the initial value for an empty list', () => {
      expect(List.of<MockAddable>().add(new MockAddable(7)).n).toBe(7);
    });
  });

  describe('comparable items', () => {
    const comparables = (...values: number[]): List<MockComparable> =>
      List.from(values).map(value => new MockComparable(value));

    it('should equal a list with the same items in another order', () => {
      expect(comparables(1, 2).equals(comparables(2, 1))).toBe(true);
    });

    it('should equal an array with the same items', () => {
      expect(comparables(1, 2).equals([new MockComparable(1), new MockComparable(2)])).toBe(true);
    });

    it('should not equal a list with another item', () => {
      expect(comparables(1, 2).equals(comparables(1, 3))).toBe(false);
    });

    it('should not equal a list of another length', () => {
      expect(comparables(1).equals(comparables())).toBe(false);
      expect(comparables(1).equals(comparables(1, 1))).toBe(false);
    });

    it('should not equal a list that repeats other items', () => {
      expect(comparables(1, 1, 2).equals(comparables(1, 2, 2))).toBe(false);
    });

    it('should equal when both are empty', () => {
      expect(comparables().equals(comparables())).toBe(true);
    });
  });

  describe('mergeable items', () => {
    it('should merge items with the same key, keeping first-seen order', () => {
      const list = List.of(new MockMergeable(1, 10), new MockMergeable(2, 20), new MockMergeable(1, 30));

      expect(list.mergeBy(item => item.id).toArray()).toEqual([new MockMergeable(1, 40), new MockMergeable(2, 20)]);
    });

    it('should merge items with a NaN key', () => {
      const list = List.of(new MockMergeable(Number.NaN, 1), new MockMergeable(Number.NaN, 2));

      expect(list.mergeBy(item => item.id).toArray()).toEqual([new MockMergeable(Number.NaN, 3)]);
    });
  });

  describe('typing', () => {
    it('should allow add and equals on items that are both addable and comparable', () => {
      const list = List.of(new Money(100), new Money(250));

      expect(list.add(new Money(0)).cents).toBe(350);
      expect(list.equals(List.of(new Money(250), new Money(100)))).toBe(true);
    });

    it('should narrow the item type when find gets a type guard', () => {
      const found: number | undefined = List.of<number | string>('a', 1).find(item => typeof item === 'number');

      expect(found).toBe(1);
    });

    it('should reject typed methods on other item types at compile time', () => {
      // Never called: `yarn typecheck` checks the @ts-expect-error lines.
      const typeErrors = () => {
        // @ts-expect-error sum needs number items
        List.of('a').sum();
        // @ts-expect-error join needs string items
        List.of(1).join();
        // @ts-expect-error sort needs number or string items
        List.of(mock1).sort();
        // @ts-expect-error add needs addable items
        List.of(mock1).add(mock1);
        // @ts-expect-error equals needs comparable items
        List.of(mock1).equals([mock1]);
        // @ts-expect-error mergeBy needs mergeable items
        List.of(mock1).mergeBy(item => item.name);
      };

      expect(typeErrors).toBeTypeOf('function');
    });
  });
});
