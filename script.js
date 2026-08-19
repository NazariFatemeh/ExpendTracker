"use strict";

const STORAGE_KEY = "expense-tracker-transactions";

const form = document.querySelector("#transaction-form");
const titleInput = document.querySelector("#title");
const amountInput = document.querySelector("#amount");

const transactionList = document.querySelector("#transaction-list");
const emptyState = document.querySelector("#empty-state");
const transactionCount = document.querySelector("#transaction-count");

const balanceElement = document.querySelector("#balance");
const incomeElement = document.querySelector("#income");
const expensesElement = document.querySelector("#expenses");

const titleError = document.querySelector("#title-error");
const amountError = document.querySelector("#amount-error");
const typeError = document.querySelector("#type-error");

let transactions = loadTransactions();

function loadTransactions() {
  try {
    const savedTransactions = localStorage.getItem(STORAGE_KEY);

    if (!savedTransactions) {
      return [];
    }

    const parsedTransactions = JSON.parse(savedTransactions);

    return Array.isArray(parsedTransactions) ? parsedTransactions : [];
  } catch (error) {
    console.error("Could not load transactions:", error);
    return [];
  }
}

function saveTransactions() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

function formatCurrency(amount) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
}

function getSelectedType() {
  const selectedType = document.querySelector('input[name="type"]:checked');

  return selectedType ? selectedType.value : "";
}

function createTransactionId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function clearErrors() {
  titleError.textContent = "";
  amountError.textContent = "";
  typeError.textContent = "";

  titleInput.classList.remove("input-error");
  amountInput.classList.remove("input-error");
}

function validateForm() {
  clearErrors();

  const title = titleInput.value.trim();
  const amount = Number(amountInput.value);
  const type = getSelectedType();

  let isValid = true;

  if (!title) {
    titleError.textContent = "Please enter a title.";
    titleInput.classList.add("input-error");
    isValid = false;
  }

  if (!amountInput.value.trim()) {
    amountError.textContent = "Please enter an amount.";
    amountInput.classList.add("input-error");
    isValid = false;
  } else if (!Number.isFinite(amount) || amount <= 0) {
    amountError.textContent = "Amount must be a positive number.";
    amountInput.classList.add("input-error");
    isValid = false;
  }

  if (!type) {
    typeError.textContent = "Please select a transaction type.";
    isValid = false;
  }

  return isValid;
}

function calculateIncome() {
  return transactions
    .filter((transaction) => transaction.type === "income")
    .reduce((total, transaction) => total + transaction.amount, 0);
}

function calculateExpenses() {
  return transactions
    .filter((transaction) => transaction.type === "expense")
    .reduce((total, transaction) => total + transaction.amount, 0);
}

function calculateBalance() {
  return calculateIncome() - calculateExpenses();
}

function updateSummary() {
  const income = calculateIncome();
  const expenses = calculateExpenses();
  const balance = income - expenses;

  balanceElement.textContent = formatCurrency(balance);
  incomeElement.textContent = formatCurrency(income);
  expensesElement.textContent = formatCurrency(expenses);
}

function createTransactionElement(transaction) {
  const transactionElement = document.createElement("article");

  transactionElement.className = `transaction-item ${transaction.type}`;

  const sign = transaction.type === "income" ? "+" : "-";

  transactionElement.innerHTML = `
    <div class="transaction-indicator"></div>

    <div class="transaction-info">
      <h3 class="transaction-title"></h3>
      <p class="transaction-type">${transaction.type}</p>
    </div>

    <div class="transaction-right">
      <span class="transaction-amount">
        ${sign}${formatCurrency(transaction.amount)}
      </span>

      <button
        class="delete-button"
        type="button"
        aria-label="Delete ${transaction.title}"
        data-id="${transaction.id}"
      >
        ×
      </button>
    </div>
  `;

  const titleElement = transactionElement.querySelector(".transaction-title");

  titleElement.textContent = transaction.title;

  return transactionElement;
}

function renderTransactions() {
  transactionList.innerHTML = "";

  if (transactions.length === 0) {
    emptyState.hidden = false;
  } else {
    emptyState.hidden = true;

    const transactionElements = transactions.map(createTransactionElement);

    transactionList.append(...transactionElements);
  }

  const count = transactions.length;

  transactionCount.textContent =
    count === 1 ? "1 transaction" : `${count} transactions`;
}

function updateUI() {
  renderTransactions();
  updateSummary();
}

function addTransaction(event) {
  event.preventDefault();

  if (!validateForm()) {
    return;
  }

  const newTransaction = {
    id: createTransactionId(),
    title: titleInput.value.trim(),
    amount: Number(amountInput.value),
    type: getSelectedType(),
  };

  transactions = [newTransaction, ...transactions];

  saveTransactions();
  updateUI();

  form.reset();
  clearErrors();

  titleInput.focus();
}

function deleteTransaction(transactionId) {
  transactions = transactions.filter(
    (transaction) => transaction.id !== transactionId,
  );

  saveTransactions();
  updateUI();
}

form.addEventListener("submit", addTransaction);

transactionList.addEventListener("click", (event) => {
  const deleteButton = event.target.closest(".delete-button");

  if (!deleteButton) {
    return;
  }

  const transactionId = deleteButton.dataset.id;

  deleteTransaction(transactionId);
});

updateUI();
