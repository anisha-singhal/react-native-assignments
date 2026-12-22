// Run: node scripts/cart-logic.test.mjs   (Node 23.6+ runs the .ts import directly)
import assert from 'node:assert/strict';

import { addProduct, decrementProduct, getCount } from '../src/context/cart-logic.ts';

const notebook = { id: '1', name: 'Spiral Notebook', image: '', category_id: '1', quantity: 'A5, 200 pages', price: 50 };
const notebookA4 = { id: '8', name: 'Spiral Notebook', image: '', category_id: '3', quantity: 'A4, 300 pages', price: 95 };

// Add the same notebook twice -> one row, count 2
let cart = addProduct([], notebook);
const afterFirstAdd = cart;
cart = addProduct(cart, notebook);
assert.equal(cart.length, 1);
assert.equal(getCount(cart, '1'), 2);
// The old state was not mutated
assert.equal(afterFirstAdd[0].count, 1);

// Same display name, different id -> separate rows
cart = addProduct(cart, notebookA4);
assert.equal(cart.length, 2);
assert.equal(getCount(cart, '8'), 1);
assert.equal(getCount(cart, '1'), 2);

// Unknown id -> 0
assert.equal(getCount(cart, '999'), 0);

// A12: ADD -> 1 -> plus -> 2 -> minus -> 1 -> minus -> row removed
let flow = addProduct([], notebook);
flow = addProduct(flow, notebook);
assert.equal(getCount(flow, '1'), 2);
flow = decrementProduct(flow, '1');
assert.equal(getCount(flow, '1'), 1);
flow = decrementProduct(flow, '1');
assert.deepEqual(flow, []); // removed, not kept as a zero-count row

// Unknown id: other rows unchanged
const before = addProduct(addProduct([], notebook), notebookA4);
const after = decrementProduct(before, '999');
assert.deepEqual(after, before);

// Rapid taps: five functional updates queued from the same starting state all count
let state = addProduct([], notebook);
const queued = Array.from({ length: 5 }, () => (prev) => addProduct(prev, notebook));
for (const update of queued) state = update(state);
assert.equal(getCount(state, '1'), 6);

console.log('cart-logic: all tests passed');
