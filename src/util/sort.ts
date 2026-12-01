export class Sort {
  // A fixed locale keeps the order the same on every machine.
  private static readonly collator = new Intl.Collator('en');

  static sort<T>(
    items: readonly T[],
    identifier: (item: T) => number | string,
    order: 'asc' | 'desc' = 'asc',
  ): readonly T[] {
    const direction = order === 'desc' ? -1 : 1;

    return items.toSorted((a, b) => direction * Sort.compare(identifier(a), identifier(b)));
  }

  private static compare(a: number | string, b: number | string): number {
    if (typeof a === 'string' && typeof b === 'string') {
      return Sort.collator.compare(a, b);
    }

    if (typeof a === 'number' && typeof b === 'number') {
      return Sort.compareNumbers(a, b);
    }

    return typeof a === 'number' ? -1 : 1;
  }

  private static compareNumbers(a: number, b: number): number {
    if (Number.isNaN(a) || Number.isNaN(b)) {
      return Number(Number.isNaN(a)) - Number(Number.isNaN(b));
    }

    return a - b;
  }
}
