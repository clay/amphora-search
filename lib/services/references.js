'use strict';

const refProp = '_ref';

/**
 * Whether a value is an object, an array or a function (what lodash's `_.isObject` accepts).
 *
 * @param {*} value
 * @returns {Boolean}
 */
function isObject(value) {
  return value !== null && (typeof value === 'object' || typeof value === 'function');
}

/**
 * Whether a value can be the `length` of an array-like: a non-negative integer.
 *
 * @param {*} value
 * @returns {Boolean}
 */
function isLength(value) {
  return typeof value === 'number' && value > -1 && value % 1 === 0 && value <= Number.MAX_SAFE_INTEGER;
}

/**
 * The objects and arrays directly inside a value, in order.
 *
 * This keeps the rule of the lodash 3 that lodash-ny-util shipped, which this package used to
 * rely on: anything with a valid numeric `length` is read like an array, by index from 0 to
 * length - 1, and its other keys are not visited. So `{ length: 3, image: { _ref: 'a' } }`
 * does not show `image` to `listDeepObjects`. An object like that in a component's data keeps
 * the `_ref` of everything next to its `length` when the op is indexed; changing that would
 * change documents that are in the indices today.
 *
 * @param {*} value
 * @returns {Array}
 */
function childObjects(value) {
  const found = [],
    length = value ? value.length : 0;
  let i, keys;

  if (isLength(length)) {
    for (i = 0; i < length; i++) {
      if (isObject(value[i])) {
        found.push(value[i]);
      }
    }
  } else {
    keys = Object.keys(value);

    for (i = 0; i < keys.length; i++) {
      if (isObject(value[keys[i]])) {
        found.push(value[keys[i]]);
      }
    }
  }

  return found;
}

/**
 * Every object nested anywhere inside `root` that has a truthy `prop`. Same objects, same order
 * as lodash-ny-util's `listDeepObjects(root, prop)`: the traversal takes the last of the
 * pending objects first, and a parent's matches are listed in key order.
 *
 * @param {*} root
 * @param {String} [prop]
 * @returns {Array}
 */
function listDeepObjects(root, prop = refProp) {
  const list = [],
    queue = [root];
  let cursor, items, i;

  while (queue.length) {
    cursor = queue.pop();
    items = childObjects(cursor);

    for (i = 0; i < items.length; i++) {
      if (items[i][prop]) {
        list.push(items[i]);
      }

      queue.push(items[i]);
    }
  }

  return list;
}

/**
 * Search indices are not allowed to reference things (at least currently), because when the results are returned in a
 * template, they will be composed just like any other component.  This might be beneficial behaviour later, but not now.
 * Deletes every `_ref` inside an op, in place.
 *
 * @param {object} op
 * @returns {object}
 */
function removeRefs(op) {
  const objects = listDeepObjects(op, refProp);

  for (let i = 0; i < objects.length; i++) {
    delete objects[i][refProp];
  }

  return op;
}

module.exports.listDeepObjects = listDeepObjects;
module.exports.removeRefs = removeRefs;
