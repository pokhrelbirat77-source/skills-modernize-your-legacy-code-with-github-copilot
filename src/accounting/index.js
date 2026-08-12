const readline = require('readline');

class AccountStore {
  constructor(initialBalance = 1000.0) {
    this.storageBalance = Number(initialBalance);
  }

  readBalance() {
    return this.storageBalance;
  }

  writeBalance(balance) {
    this.storageBalance = Number(balance);
    return this.storageBalance;
  }
}

const formatMoney = (value) => Number(value).toFixed(2);

function viewBalance(store = defaultStore) {
  const balance = store.readBalance();
  return `Current balance: ${formatMoney(balance)}`;
}

function creditAccount(amount, store = defaultStore) {
  const numericAmount = Number(amount);
  const currentBalance = store.readBalance();
  const updatedBalance = currentBalance + numericAmount;
  store.writeBalance(updatedBalance);
  return `Amount credited. New balance: ${formatMoney(updatedBalance)}`;
}

function debitAccount(amount, store = defaultStore) {
  const numericAmount = Number(amount);
  const currentBalance = store.readBalance();

  if (currentBalance >= numericAmount) {
    const updatedBalance = currentBalance - numericAmount;
    store.writeBalance(updatedBalance);
    return `Amount debited. New balance: ${formatMoney(updatedBalance)}`;
  }

  return 'Insufficient funds for this debit.';
}

function handleChoice(choice, store = defaultStore) {
  switch (choice) {
    case 1:
      return { continueApp: true, message: viewBalance(store) };
    case 2:
      return { continueApp: true, message: 'Enter credit amount: ' };
    case 3:
      return { continueApp: true, message: 'Enter debit amount: ' };
    case 4:
      return { continueApp: false, message: 'Exiting the program. Goodbye!' };
    default:
      return { continueApp: true, message: 'Invalid choice, please select 1-4.' };
  }
}

const defaultStore = new AccountStore();

function createApp() {
  const store = new AccountStore();
  return {
    store,
    viewBalance: () => viewBalance(store),
    creditAccount: (amount) => creditAccount(amount, store),
    debitAccount: (amount) => debitAccount(amount, store),
    handleChoice: (choice) => handleChoice(choice, store),
    formatMoney: (value) => formatMoney(value)
  };
}

function runCli() {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });

  const app = createApp();

  async function promptForAmount(action) {
    console.log(action === 'credit' ? 'Enter credit amount: ' : 'Enter debit amount: ');
    const input = await new Promise((resolve) => rl.question('', (answer) => resolve(answer.trim())));
    const amount = Number(input);
    const result = action === 'credit' ? app.creditAccount(amount) : app.debitAccount(amount);
    console.log(result);
  }

  async function mainLoop() {
    let continueFlag = true;

    while (continueFlag) {
      console.log('--------------------------------');
      console.log('Account Management System');
      console.log('1. View Balance');
      console.log('2. Credit Account');
      console.log('3. Debit Account');
      console.log('4. Exit');
      console.log('--------------------------------');
      console.log('Enter your choice (1-4): ');

      const answer = await new Promise((resolve) => {
        rl.question('', (input) => resolve(input.trim()));
      });

      const choice = Number(answer);
      const result = app.handleChoice(choice);
      if (result.message) {
        if (result.message.startsWith('Current balance:')) {
          console.log(result.message);
        } else if (result.message === 'Invalid choice, please select 1-4.') {
          console.log(result.message);
        } else if (result.message === 'Exiting the program. Goodbye!') {
          console.log(result.message);
          continueFlag = false;
        } else if (result.message === 'Enter credit amount: ' || result.message === 'Enter debit amount: ') {
          const action = result.message.includes('credit') ? 'credit' : 'debit';
          await promptForAmount(action);
        }
      }
      continueFlag = continueFlag && result.continueApp;
    }

    rl.close();
  }

  mainLoop().catch((error) => {
    console.error('Application error:', error);
    rl.close();
  });
}

module.exports = {
  AccountStore,
  formatMoney,
  viewBalance,
  creditAccount,
  debitAccount,
  handleChoice,
  createApp,
  runCli
};

if (require.main === module) {
  runCli();
}
