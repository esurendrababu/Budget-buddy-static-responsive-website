let transactions = JSON.parse(localStorage.getItem("transactions")) || [];
let goal = Number(localStorage.getItem("goal")) || 0;

let historyStack = [];
const MAX_UNDO = 2;
const REMINDER_LIMIT = 10000;
let reminderShown = false;

/* DOM ELEMENTS */
const descInput = document.getElementById("desc");
const amountInput = document.getElementById("amount");
const dateInput = document.getElementById("date");
const typeSelect = document.getElementById("type");
const categorySelect = document.getElementById("category");
const goalAmount = document.getElementById("goalAmount");

const incomeSpan = document.getElementById("income");
const expenseSpan = document.getElementById("expense");
const balanceSpan = document.getElementById("balance");

const goalDisplay = document.getElementById("goalDisplay");
const savedDisplay = document.getElementById("savedDisplay");
const remainingDisplay = document.getElementById("remainingDisplay");
const goalProgress = document.getElementById("goalProgress");

/* TOAST */
function showToast(msg) {
  const toast = document.getElementById("toast");
  toast.innerText = msg;
  toast.classList.add("show");

  if (navigator.vibrate) navigator.vibrate(100);

  setTimeout(() => toast.classList.remove("show"), 2500);
}

/* SAVE STATE FOR UNDO */
function saveState() {
  historyStack.push(JSON.stringify(transactions));
  if (historyStack.length > MAX_UNDO) historyStack.shift();
}

/* ADD TRANSACTION WITH DATE + CONFIRMATION */
function addTransaction() {
  const desc = descInput.value;
  const amount = Number(amountInput.value);
  const type = typeSelect.value;
  const category = categorySelect.value;

  // 📅 Date (default = today)
  const date =
    dateInput.value ||
    new Date().toISOString().split("T")[0];

  if (!desc || amount <= 0) {
    showToast("⚠️ Enter valid details");
    return;
  }

  const emojiMap = {
    Food: "🍔",
    Travel: "🚗",
    Shopping: "🛍",
    Bills: "💡",
    Other: "📦"
  };

  const confirmMessage =
    `Date: ${date}\n` +
    `Amount: ₹${amount}\n` +
    `Type: ${type === "income" ? "💰 Income" : "💸 Expense"}\n` +
    `Category: ${emojiMap[category]} ${category}\n\n` +
    `Click OK to continue`;

  // 🔔 CONFIRMATION ALERT
  if (!confirm(confirmMessage)) {
    showToast("❌ Transaction cancelled");
    return;
  }

  saveState();

  transactions.push({ desc, amount, type, category, date });
  localStorage.setItem("transactions", JSON.stringify(transactions));

  // Auto-clear
  descInput.value = "";
  amountInput.value = "";
  dateInput.value = "";

  updateDashboard();
  updateCategoryChart();

  showToast("✅ Transaction added");
}

/* GOAL */
function setGoal() {
  const g = Number(goalAmount.value);
  if (g <= 0) {
    showToast("⚠️ Enter valid goal");
    return;
  }
  goal = g;
  localStorage.setItem("goal", goal);
  updateDashboard();
  showToast("🎯 Goal updated");
}

/* DASHBOARD */
function updateDashboard() {
  let income = 0, expense = 0;

  transactions.forEach(t =>
    t.type === "income" ? income += t.amount : expense += t.amount
  );

  const balance = income - expense;

  incomeSpan.innerText = income;
  expenseSpan.innerText = expense;
  balanceSpan.innerText = balance;

  updateGoal(balance);

  if (balance >= REMINDER_LIMIT && !reminderShown) {
    showToast(`🎉 Balance reached ₹${balance}`);
    reminderShown = true;
  }
}

/* GOAL UI */
function updateGoal(balance) {
  goalDisplay.innerText = goal;
  savedDisplay.innerText = balance;
  remainingDisplay.innerText = Math.max(goal - balance, 0);

  if (goal > 0) {
    goalProgress.value = Math.min((balance / goal) * 100, 100);
  }
}

/* UNDO */
function undoLast() {
  if (historyStack.length === 0) {
    showToast("↩ Nothing to undo");
    return;
  }

  transactions = JSON.parse(historyStack.pop());
  localStorage.setItem("transactions", JSON.stringify(transactions));

  updateDashboard();
  updateCategoryChart();
  showToast("↩ Action undone");
}

/* EXPORT CSV (WITH DATE) */
function exportCSV() {
  let csv = "Date,Description,Amount,Type,Category\n";
  transactions.forEach(t =>
    csv += `${t.date},${t.desc},${t.amount},${t.type},${t.category}\n`
  );

  const blob = new Blob([csv], { type: "text/csv" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "BudgetBuddy_Data.csv";
  a.click();
}

/* RESET */
function resetMonth() {
  if (!confirm("Reset all data?")) return;
  transactions = [];
  localStorage.removeItem("transactions");
  updateDashboard();
  updateCategoryChart();
  showToast("🔄 Data reset");
}

updateDashboard();