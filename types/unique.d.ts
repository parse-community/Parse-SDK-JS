/**
 * Returns a key of a value for a `Set`, which is the same for strictly equal values and for Parse
 * objects with the same class name and id. Strings and numbers are keyed as prefixed strings, which
 * are hashed with a random seed.
 *
 * @param value The value.
 * @returns {any} The key.
 */
export declare function keyOf(value: any): any;
/**
 * Returns the elements of an array without duplicates, keeping the first of them.
 *
 * @param arr The array.
 * @returns {Array} The elements without duplicates.
 */
export default function unique<T>(arr: T[]): T[];
