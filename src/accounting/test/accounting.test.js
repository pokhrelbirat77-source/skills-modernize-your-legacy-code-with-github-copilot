const test = require('node:test');
const assert = require('node:assert/strict');
const { AccountStore, viewBalance, creditAccount, debitAccount, handleChoice, createApp } = require('../index.js');

test('TC-01: app starts and displays menu options', () => {
  const app = createApp();
  const choice = 1;
  const result = app.handleChoice(choice);

  assert.equal(result.continueApp, true);
  assert.match(result.message, /Current balance:/);
});

test('TC-02: view balance returns the starting balance', () => {
  const store = new AccountStore(1000.0);
  const result = viewBalance(store);

  assert.equal(result, 'Current balance: 1000.00');
});

test('TC-03: credit account increases balance correctly', () => {
  const store = new AccountStore(1000.0);
  const result = creditAccount(250.0, store);

  assert.equal(result, 'Amount credited. New balance: 1250.00');
  assert.equal(store.readBalance(), 1250.0);
});

test('TC-04: whole-number credit input is accepted', () => {
  const store = new AccountStore(1000.0);
  const result = creditAccount(100, store);

  assert.equal(result, 'Amount credited. New balance: 1100.00');
  assert.equal(store.readBalance(), 1100.0);
});

test('TC-05: debit account decreases balance when funds are sufficient', () => {
  const store = new AccountStore(1000.0);
  const result = debitAccount(200.0, store);

  assert.equal(result, 'Amount debited. New balance: 800.00');
  assert.equal(store.readBalance(), 800.0);
});

test('TC-06: debit account is rejected when funds are insufficient', () => {
  const store = new AccountStore(1000.0);
  const result = debitAccount(1500.0, store);

  assert.equal(result, 'Insufficient funds for this debit.');
  assert.equal(store.readBalance(), 1000.0);
});

test('TC-07: invalid menu option shows validation message', () => {
  const store = new AccountStore(1000.0);
  const result = handleChoice(9, store);

  assert.equal(result.continueApp, true);
  assert.equal(result.message, 'Invalid choice, please select 1-4.');
});

test('TC-08: exit menu option ends the application loop', () => {
  const store = new AccountStore(1000.0);
  const result = handleChoice(4, store);

  assert.equal(result.continueApp, false);
  assert.equal(result.message, 'Exiting the program. Goodbye!');
});

test('TC-09: initial account balance defaults to 1000.00', () => {
  const store = new AccountStore();

  assert.equal(store.readBalance(), 1000.0);
  assert.equal(viewBalance(store), 'Current balance: 1000.00');
});

test('TC-10: credit adds to the previous balance', () => {
  const store = new AccountStore(1000.0);
  creditAccount(250.0, store);
  const result = viewBalance(store);

  assert.equal(result, 'Current balance: 1250.00');
});

test('TC-11: debit subtracts from the previous balance when sufficient funds exist', () => {
  const store = new AccountStore(1000.0);
  debitAccount(200.0, store);
  const result = viewBalance(store);

  assert.equal(result, 'Current balance: 800.00');
});

test('TC-12: insufficient debit leaves balance unchanged', () => {
  const store = new AccountStore(1000.0);
  debitAccount(1500.0, store);
  const result = viewBalance(store);

  assert.equal(result, 'Current balance: 1000.00');
});

test('TC-13: repeated balance reads return same value until state changes', () => {
  const store = new AccountStore(1000.0);
  const first = viewBalance(store);
  const second = viewBalance(store);

  assert.equal(first, 'Current balance: 1000.00');
  assert.equal(second, 'Current balance: 1000.00');
});

test('TC-14: updated balance persists within same runtime session', () => {
  const store = new AccountStore(1000.0);
  creditAccount(50.0, store);
  const result = viewBalance(store);

  assert.equal(result, 'Current balance: 1050.00');
});

test('TC-15: read operation returns stored balance without modifying it', () => {
  const store = new AccountStore(1000.0);
  const before = store.readBalance();
  const result = viewBalance(store);
  const after = store.readBalance();

  assert.equal(before, 1000.0);
  assert.equal(result, 'Current balance: 1000.00');
  assert.equal(after, 1000.0);
});

test('TC-16: write operation stores the new balance', () => {
  const store = new AccountStore(1000.0);
  creditAccount(150.0, store);
  assert.equal(store.readBalance(), 1150.0);

  debitAccount(25.0, store);
  assert.equal(store.readBalance(), 1125.0);
});

test('TC-17: credit then debit in same session yields correct final balance', () => {
  const store = new AccountStore(1000.0);
  creditAccount(300.0, store);
  debitAccount(150.0, store);
  const result = viewBalance(store);

  assert.equal(result, 'Current balance: 1150.00');
});

test('TC-18: debit then credit in same session yields correct final balance', () => {
  const store = new AccountStore(1000.0);
  debitAccount(100.0, store);
  creditAccount(250.0, store);
  const result = viewBalance(store);

  assert.equal(result, 'Current balance: 1150.00');
});

test('TC-19: negative amount is not explicitly validated by current implementation', () => {
  const store = new AccountStore(1000.0);
  const result = debitAccount(-50, store);

  assert.equal(result, 'Amount debited. New balance: 1050.00');
  assert.equal(store.readBalance(), 1050.0);
});

test('TC-20: decimal amount is accepted and processed accurately', () => {
  const store = new AccountStore(1000.0);
  const result = creditAccount(25.5, store);

  assert.equal(result, 'Amount credited. New balance: 1025.50');
  assert.equal(store.readBalance(), 1025.5);
});
