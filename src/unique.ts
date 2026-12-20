import CoreManager from './CoreManager';

/**
 * Returns a key of a value for a `Set`, which is the same for strictly equal values and for Parse
 * objects with the same class name and id. Strings and numbers are keyed as prefixed strings, which
 * are hashed with a random seed.
 *
 * @param value The value.
 * @returns {any} The key.
 */
export function keyOf(value: any): any {
  if (value instanceof CoreManager.getParseObject()) {
    return `o${JSON.stringify([value.className, value._getId()])}`;
  }
  if (typeof value === 'string') {
    return `s${value}`;
  }
  if (typeof value === 'number') {
    return `n${value}`;
  }
  return value;
}

/**
 * Returns the elements of an array without duplicates, keeping the first of them.
 *
 * @param arr The array.
 * @returns {Array} The elements without duplicates.
 */
export default function unique<T>(arr: T[]): T[] {
  const keys = new Set();
  return arr.filter(value => {
    // NaN is not equal to itself
    if (Number.isNaN(value)) {
      return true;
    }
    const key = keyOf(value);
    if (keys.has(key)) {
      return false;
    }
    keys.add(key);
    return true;
  });
}
