// Run: node scripts/cart-logic.test.mjs   (Node 23.6+ runs the .ts import directly)
import assert from 'node:assert/strict';

import { addProduct, decrementProduct, getCount, getTotalAmount, getTotalItems, removeProduct } from '../src/context/cart-logic.ts';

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

// A13: two Rs.50 notebooks + one Rs.30 pen = 3 items, Rs.130; minus one notebook = 2 items, Rs.80
const pen = { id: '2', name: 'Blue Gel Pen', image: '', category_id: '1', quantity: '1 pen', price: 30 };
let basket = addProduct(addProduct(addProduct([], notebook), notebook), pen);
assert.equal(getTotalItems(basket), 3);
assert.equal(getTotalAmount(basket).toFixed(2), '130.00');
basket = decrementProduct(basket, '1');
assert.equal(getTotalItems(basket), 2);
assert.equal(getTotalAmount(basket).toFixed(2), '80.00');
assert.equal(getTotalItems([]), 0);
assert.equal(getTotalAmount([]), 0);

// A14: Rs.80 x 2 + Rs.25 x 3 = 5 units, 2 rows, Rs.235; remove the Rs.80 row -> Rs.75
const cookies = { id: '5', name: 'Oat Cookies', image: '', category_id: '2', quantity: '200 g', price: 80 };
const peanuts = { id: '4', name: 'Masala Peanuts', image: '', category_id: '2', quantity: '150 g', price: 25 };
let cart14 = [];
for (let i = 0; i < 2; i++) cart14 = addProduct(cart14, cookies);
for (let i = 0; i < 3; i++) cart14 = addProduct(cart14, peanuts);
assert.equal(cart14.length, 2);
assert.equal(getTotalItems(cart14), 5);
assert.equal(getTotalAmount(cart14).toFixed(2), '235.00');
cart14 = removeProduct(cart14, '5');
assert.equal(cart14.length, 1);
assert.equal(getCount(cart14, '4'), 3); // the unrelated row is untouched
assert.equal(getTotalAmount(cart14).toFixed(2), '75.00');

// A15 bug fix: the price changed in the database between two adds -> the row uses the latest price
const notebookNewPrice = { ...notebook, price: 60 };
let repriced = addProduct([], { ...notebook, price: 55 });
repriced = addProduct(repriced, notebookNewPrice);
assert.equal(getTotalItems(repriced), 2);
assert.equal(getTotalAmount(repriced).toFixed(2), '120.00');

console.log('cart-logic: all tests passed');
