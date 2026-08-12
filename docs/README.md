# COBOL Account Management Documentation

This project contains a small COBOL-based account management system that demonstrates a menu-driven program for viewing, crediting, and debiting a balance. The logic is split across three COBOL programs so the user interface, business logic, and data persistence are separated into distinct modules.

## Project structure

- `src/cobol/main.cob` — entry point for the application menu
- `src/cobol/operations.cob` — transaction logic for balance checks and account updates
- `src/cobol/data.cob` — in-memory storage for the current balance

## File-by-file overview

### 1. `main.cob`

Program name: `MainProgram`

Purpose:
- Starts the account management UI
- Presents a simple menu for the user
- Routes the selected action to the operations module

Key behavior:
- Displays the following options:
  1. View Balance
  2. Credit Account
  3. Debit Account
  4. Exit
- Accepts a numeric choice from the user
- Uses `EVALUATE` to dispatch to the correct logic
- Repeats until the user chooses to exit

Important function flow:
- `CALL 'Operations' USING 'TOTAL '` for viewing the account balance
- `CALL 'Operations' USING 'CREDIT'` for crediting funds
- `CALL 'Operations' USING 'DEBIT '` for debiting funds

This file acts as the user interface and controller layer.

### 2. `operations.cob`

Program name: `Operations`

Purpose:
- Executes the balance-related business operations
- Reads the current balance from persistent storage
- Updates the balance after a deposit or withdrawal
- Enforces basic validation for financial transactions

Key variables:
- `OPERATION-TYPE` — records the action requested by the menu (`TOTAL`, `CREDIT`, or `DEBIT`)
- `AMOUNT` — numeric value entered by the user for deposits or withdrawals
- `FINAL-BALANCE` — working copy of the current balance

Key logic:
- If the operation is `TOTAL`, it reads the stored balance and displays it
- If the operation is `CREDIT`, it:
  - asks for an amount
  - reads the current balance
  - adds the amount
  - writes the new balance back to storage
- If the operation is `DEBIT`, it:
  - asks for an amount
  - reads the current balance
  - checks whether the balance is sufficient
  - subtracts the amount only if enough funds are available
  - writes the updated balance back to storage when valid

Business rules:
- A default account balance of `1000.00` is initialized
- Debit transactions are only allowed when `FINAL-BALANCE >= AMOUNT`
- If funds are insufficient, the program prints: `Insufficient funds for this debit.`
- The system treats the balance as a numeric, decimal value with two implied decimal places

### 3. `data.cob`

Program name: `DataProgram`

Purpose:
- Stores the system's current account balance in memory
- Provides a central read/write layer for other COBOL programs

Key variables:
- `STORAGE-BALANCE` — the persisted balance value
- `OPERATION-TYPE` — indicates whether the call is a `READ` or `WRITE`
- `BALANCE` — passed by reference from the calling program

Key logic:
- If the operation type is `READ`, it copies `STORAGE-BALANCE` into the passed balance field
- If the operation type is `WRITE`, it copies the incoming balance into `STORAGE-BALANCE`

This file acts as a simple data access layer and keeps the balance state centralized.

## Student-account business rules and assumptions

Although the application is not explicitly labeled as a student account system, the code reflects a minimal account model that could apply to a student account:

- The account starts with an initial balance of `1000.00`
- A student or account holder can view the remaining balance
- A positive credit increases the balance
- A debit decreases the balance only when sufficient funds exist
- The system prevents overdrafts by rejecting debit amounts larger than the current balance

Important note:
- There are no student-specific rules such as age restrictions, tuition credits, scholarship discounts, or account status checks in the current implementation
- The program uses a generic account model rather than a full student records system

## Summary

This COBOL project demonstrates a classic three-layer design:

- `main.cob` handles the user interface
- `operations.cob` contains the core account business rules
- `data.cob` manages the balance state

Together, these files model a simple account management flow with balance inquiry, balance addition, and balance withdrawal logic.

## Sequence diagram: data flow

```mermaid
sequenceDiagram
    actor User
    participant Main as main.cob
    participant Ops as operations.cob
    participant Data as data.cob

    User->>Main: Select menu option
    Main->>Main: Display menu and accept choice

    alt View Balance
        Main->>Ops: CALL 'Operations' USING 'TOTAL '
        Ops->>Data: CALL 'DataProgram' USING 'READ', FINAL-BALANCE
        Data-->>Ops: Return STORAGE-BALANCE
        Ops-->>User: Display current balance
    else Credit Account
        Main->>Ops: CALL 'Operations' USING 'CREDIT'
        User->>Ops: Enter credit amount
        Ops->>Data: CALL 'DataProgram' USING 'READ', FINAL-BALANCE
        Data-->>Ops: Return current balance
        Ops->>Ops: ADD AMOUNT TO FINAL-BALANCE
        Ops->>Data: CALL 'DataProgram' USING 'WRITE', FINAL-BALANCE
        Data->>Data: Set STORAGE-BALANCE = FINAL-BALANCE
        Ops-->>User: Display updated balance
    else Debit Account
        Main->>Ops: CALL 'Operations' USING 'DEBIT '
        User->>Ops: Enter debit amount
        Ops->>Data: CALL 'DataProgram' USING 'READ', FINAL-BALANCE
        Data-->>Ops: Return current balance
        Ops->>Ops: Check if FINAL-BALANCE >= AMOUNT
        alt Sufficient funds
            Ops->>Ops: SUBTRACT AMOUNT FROM FINAL-BALANCE
            Ops->>Data: CALL 'DataProgram' USING 'WRITE', FINAL-BALANCE
            Data->>Data: Set STORAGE-BALANCE = FINAL-BALANCE
            Ops-->>User: Display debited balance
        else Insufficient funds
            Ops-->>User: Display "Insufficient funds for this debit."
        end
    else Exit
        Main->>User: Exit program
    end
``` 
