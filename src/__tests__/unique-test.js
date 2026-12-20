jest.dontMock('../arrayContainsObject');
jest.dontMock('../unique');

let localCount = 0;
const mockObject = function (className, id) {
  this.className = className;
  this.id = id;
  if (!id) {
    this._localId = 'local' + localCount++;
  }
};
mockObject.prototype._getId = function () {
  return this.id || this._localId;
};
jest.setMock('../ParseObject', {
  __esModule: true,
  default: mockObject,
});

const unique = require('../unique').default;
const ParseObject = require('../ParseObject').default;
const CoreManager = require('../CoreManager').default;
jest
  .spyOn(CoreManager, 'getParseObject')
  .mockImplementation(() => require('../ParseObject').default);

describe('unique', () => {
  it('produces an array with unique elements', () => {
    expect(unique([])).toEqual([]);
    expect(unique([1])).toEqual([1]);
    expect(unique([3, 4, 1])).toEqual([3, 4, 1]);
    expect(unique([3, 4, 3, 1])).toEqual([3, 4, 1]);
    expect(unique([2, 2, 2, 2, 2, 2, 2])).toEqual([2]);
    expect(unique(['a', 'b', 'c', 'a', 'd'])).toEqual(['a', 'b', 'c', 'd']);
  });

  it('dedups objects by their id', () => {
    const o = new ParseObject('Item');
    expect(unique([o, o, o])).toEqual([o]);
    expect(unique([new ParseObject('Item'), new ParseObject('Item')]).length).toBe(2);
    expect(
      unique([
        new ParseObject('Item', 'a'),
        new ParseObject('Item', 'b'),
        new ParseObject('Item', 'a'),
      ])
    ).toEqual([new ParseObject('Item', 'a'), new ParseObject('Item', 'b')]);
    expect(
      unique([
        new ParseObject('Item', 'a'),
        new ParseObject('Item', 'b'),
        new ParseObject('Item', 'b'),
        new ParseObject('Item', 'a'),
      ])
    ).toEqual([new ParseObject('Item', 'a'), new ParseObject('Item', 'b')]);
  });

  it('dedups objects by class name and id', () => {
    const a = new ParseObject('Item', 'a');
    const b = new ParseObject('Other', 'a');
    const result = unique([a, b, new ParseObject('Item', 'a')]);
    expect(result.length).toBe(2);
    expect(result[0]).toBe(a);
    expect(result[1]).toBe(b);
  });

  it('dedups other values by strict equality', () => {
    const a = { key: 'value' };
    const b = { key: 'value' };
    const result = unique([a, b, a, -0, 0, null, undefined, null, NaN, NaN]);
    expect(result.length).toBe(7);
    expect(result[0]).toBe(a);
    expect(result[1]).toBe(b);
    expect(Object.is(result[2], -0)).toBe(true);
    expect(result[3]).toBe(null);
    expect(result[4]).toBe(undefined);
    expect(result[5]).toBeNaN();
    expect(result[6]).toBeNaN();
  });

  it('dedups many values in linear time', () => {
    const values = Array.from({ length: 70000 }, (_, i) => i);
    const start = Date.now();
    const result = unique(values.concat(values));
    expect(Date.now() - start).toBeLessThan(1000);
    expect(result).toEqual(values);
  });


  it('dedups many objects in linear time', () => {
    const objects = Array.from({ length: 20000 }, (_, i) => new ParseObject('Item', `id${i}`));
    const duplicates = objects.map(object => new ParseObject('Item', object.id));
    const start = Date.now();
    const result = unique(objects.concat(duplicates));
    expect(Date.now() - start).toBeLessThan(1000);
    expect(result.length).toBe(objects.length);
    expect(result.every((object, i) => object === objects[i])).toBe(true);
  });
});
