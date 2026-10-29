'use strict';

const filename = __filename.split('/').pop().split('.').shift(),
  lib = require('./' + filename);

describe(filename, () => {
  describe('listDeepObjects', () => {
    const fn = lib.listDeepObjects;

    test('lists the objects with the property, however deep', () => {
      const deep = { _ref: 'c' },
        mid = { name: 'b', child: deep },
        tree = { a: { _ref: 'a' }, list: [mid, { _ref: 'd' }] };

      expect(fn(tree, '_ref')).toEqual([{ _ref: 'a' }, { _ref: 'd' }, deep]);
    });

    test('returns the objects themselves, not copies', () => {
      const ref = { _ref: 'a' };

      expect(fn({ nested: { ref } }, '_ref')[0]).toBe(ref);
    });

    test('takes the last pending object first, and lists a parent\'s matches in key order', () => {
      const x1 = { _ref: 'x1' },
        x2 = { _ref: 'x2' },
        y1 = { _ref: 'y1' },
        tree = { x: { x1, x2 }, y: { y1 } };

      // y is visited before x (it was queued last), so y1 comes before x1 and x2
      expect(fn(tree, '_ref')).toEqual([y1, x1, x2]);
    });

    test('defaults to _ref', () => {
      expect(fn({ a: { _ref: 'x' }, b: { ref: 'y' } })).toEqual([{ _ref: 'x' }]);
    });

    test('ignores a property that is not truthy', () => {
      expect(fn({ a: { _ref: '' }, b: { _ref: 0 }, c: { _ref: null } }, '_ref')).toEqual([]);
    });

    test('does not list the root, even if it has the property', () => {
      expect(fn({ _ref: 'root' }, '_ref')).toEqual([]);
    });

    test('does not list arrays or other values without the property', () => {
      expect(fn({ a: [1, 2], b: 'text', c: null, d: undefined, e: 7 }, '_ref')).toEqual([]);
    });

    test('copes with a root that is not an object', () => {
      expect(fn(undefined, '_ref')).toEqual([]);
      expect(fn(null, '_ref')).toEqual([]);
      expect(fn('text', '_ref')).toEqual([]);
      expect(fn(5, '_ref')).toEqual([]);
    });

    test('lists objects inside arrays, which are not objects with the property themselves', () => {
      expect(fn([{ _ref: 'a' }, [{ _ref: 'b' }]], '_ref')).toEqual([{ _ref: 'a' }, { _ref: 'b' }]);
    });

    test('visits functions as objects, as lodash did', () => {
      const withRef = function () {};

      withRef._ref = 'fn';

      expect(fn({ cb: withRef }, '_ref')).toEqual([withRef]);
    });

    // lodash 3 (inside lodash-ny-util) read anything with a numeric length by index. Documents in
    // the indices were built that way, so a `length` in component data still hides its siblings.
    describe('an object with a numeric length', () => {
      test('is read by index, and its other keys are not visited', () => {
        expect(fn({ length: 3, image: { _ref: 'a' } }, '_ref')).toEqual([]);
      });

      test('shows the objects at its indexes', () => {
        const first = { _ref: 'first' };

        expect(fn({ length: 2, 0: first, 1: { _ref: 'second' }, image: { _ref: 'hidden' } }, '_ref'))
          .toEqual([first, { _ref: 'second' }]);
      });

      test('is read like any other object if length is not a non-negative integer', () => {
        expect(fn({ length: '3', image: { _ref: 'a' } }, '_ref')).toEqual([{ _ref: 'a' }]);
        expect(fn({ length: -1, image: { _ref: 'a' } }, '_ref')).toEqual([{ _ref: 'a' }]);
        expect(fn({ length: 1.5, image: { _ref: 'a' } }, '_ref')).toEqual([{ _ref: 'a' }]);
        expect(fn({ length: null, image: { _ref: 'a' } }, '_ref')).toEqual([{ _ref: 'a' }]);
      });
    });

    test('handles a large tree', () => {
      const tree = { list: [] };

      for (let i = 0; i < 50000; i++) {
        tree.list.push({ _ref: `ref-${i}`, child: { _ref: `child-${i}` } });
      }

      expect(fn(tree, '_ref')).toHaveLength(100000);
    });
  });

  describe('removeRefs', () => {
    const fn = lib.removeRefs;

    test('deletes every _ref inside the op, in place', () => {
      const op = { type: 'put', key: 'k', value: { title: 't', image: { _ref: 'a', url: 'u' }, items: [{ _ref: 'b' }, { text: 'x' }] } },
        result = fn(op);

      expect(result).toBe(op);
      expect(op.value).toEqual({ title: 't', image: { url: 'u' }, items: [{}, { text: 'x' }] });
    });

    test('leaves the op alone if there is nothing to remove', () => {
      expect(fn({ type: 'put', value: { a: 1 } })).toEqual({ type: 'put', value: { a: 1 } });
    });

    test('keeps the _ref of a root that is itself a reference (it is only the objects inside that are listed)', () => {
      expect(fn({ _ref: 'root', value: {} })).toEqual({ _ref: 'root', value: {} });
    });
  });
});
