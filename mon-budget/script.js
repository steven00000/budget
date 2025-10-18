const form = document.getElementById("transaction-form");
const list = document.getElementById("transactions");
const totalEl = document.getElementById("total");
const incomeEl = document.getElementById("income");
const expenseEl = document.getElementById("expense");
const clearBtn = document.getElementById("clear");
const exportBtn = document.getElementById("export");

let transactions = JSON.parse(localStorage.getItem("transactions")) || [];

// 🧮 Met à jour les totaux
function updateValues() {
  const income = transactions
    .filter(t => t.type === "income")
    .reduce((acc, t) => acc + t.amount, 0);
  const expense = transactions
    .filter(t => t.type === "expense")
    .reduce((acc, t) => acc + t.amount, 0);
  const total = income - expense;

  totalEl.textContent = `${total.toFixed(2)} €`;
  incomeEl.textContent = `+${income.toFixed(2)} €`;
  expenseEl.textContent = `-${expense.toFixed(2)} €`;
}

// 🧾 Affiche les transactions (triées par date)
function renderTransactions() {
  list.innerHTML = "";
  // Trie du plus récent au plus ancien
  const sorted = [...transactions].sort(
    (a, b) => new Date(b.dateISO) - new Date(a.dateISO)
  );

  sorted.forEach((t, i) => {
    const li = document.createElement("li");
    li.classList.add("transaction", t.type);
    li.innerHTML = `
      <div>
        <strong>${t.description}</strong> — ${t.amount.toFixed(2)} €
        <br><small>${t.date}</small>
      </div>
      <button onclick="deleteTransaction(${i})">✖</button>
    `;
    list.appendChild(li);
  });
}

// ➕ Ajoute une transaction
function addTransaction(e) {
  e.preventDefault();
  const type = document.getElementById("type").value;
  const desc = document.getElementById("desc").value.trim();
  const amount = parseFloat(document.getElementById("amount").value);
  if (!desc || isNaN(amount)) return;

  const dateObj = new Date();
  const formattedDate = dateObj.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  transactions.push({
    type,
    description: desc,
    amount,
    date: formattedDate,
    dateISO: dateObj.toISOString(), // pour trier facilement
  });

  localStorage.setItem("transactions", JSON.stringify(transactions));
  form.reset();
  updateValues();
  renderTransactions();
}

// ❌ Supprime une transaction
function deleteTransaction(index) {
  transactions.splice(index, 1);
  localStorage.setItem("transactions", JSON.stringify(transactions));
  renderTransactions();
  updateValues();
}

// 🗑️ Supprime tout
function clearAll() {
  if (confirm("Supprimer toutes les transactions ?")) {
    transactions = [];
    localStorage.removeItem("transactions");
    renderTransactions();
    updateValues();
  }
}

// 💾 EXPORT CSV avec tri (plus récentes en premier)
function exportCSV() {
  if (transactions.length === 0) {
    alert("Aucune transaction à exporter !");
    return;
  }

  const sorted = [...transactions].sort(
    (a, b) => new Date(b.dateISO) - new Date(a.dateISO)
  );

  const header = "Date,Type,Description,Montant (€)";
  const rows = sorted.map(
    (t) =>
      `${t.date},${t.type === "income" ? "Recette" : "Dépense"},${t.description.replace(
        /,/g,
        " "
      )},${t.amount.toFixed(2)}`
  );

  const csvContent = [header, ...rows].join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "transactions_monbudget.csv";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

form.addEventListener("submit", addTransaction);
clearBtn.addEventListener("click", clearAll);
exportBtn.addEventListener("click", exportCSV);

renderTransactions();
updateValues();
