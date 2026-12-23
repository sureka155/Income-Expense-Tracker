
// Getting HTML elements

const transactionForm = document.getElementById("transactionForm");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");

const totalIncome = document.getElementById("totalIncome");
const totalExpense = document.getElementById("totalExpense");
const balance = document.getElementById("balance");

const transactionList = document.getElementById("transactionList");
const errorMessage = document.getElementById("errorMessage");

const searchInput = document.getElementById("searchInput");
const filterType = document.getElementById("filterType");

const themeBtn = document.getElementById("themeBtn");
const exportBtn = document.getElementById("exportBtn");


// Loading saved transactions

let transactions = JSON.parse(
    localStorage.getItem("transactions")
) || [];


// Setting today's date

const getTodayDate = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

dateInput.value = getTodayDate();


// Saving transactions in localStorage

const saveTransactions = () => {
    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );
};


// Formatting currency

const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR"
    }).format(amount);
};


// Adding a new transaction

transactionForm.addEventListener("submit", (event) => {

    event.preventDefault();

    const description = descriptionInput.value.trim();
    const amount = Number(amountInput.value);
    const type = typeInput.value;
    const category = categoryInput.value;
    const date = dateInput.value;

    // Form validation

    if (
        !description ||
        !amountInput.value.trim() ||
        !type ||
        !category ||
        !date
    ) {
        errorMessage.textContent = "Please fill in all fields.";
        return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
        errorMessage.textContent =
            "Please enter an amount greater than zero.";
        return;
    }

    // Correct date validation (Local Date)

    const [year, month, day] = date.split("-").map(Number);

    const selectedDate = new Date(year, month - 1, day);

    if (
        !date ||
        selectedDate.getFullYear() !== year ||
        selectedDate.getMonth() !== month - 1 ||
        selectedDate.getDate() !== day
    ) {
        errorMessage.textContent = "Please enter a valid date.";
        return;
    }

    // Creating transaction object

    const transaction = {
        id: crypto.randomUUID(),
        description,
        amount,
        type,
        category,
        date
    };

    // Adding transaction to array

    transactions.push(transaction);

    saveTransactions();

    transactionForm.reset();

    dateInput.value = getTodayDate();

    errorMessage.textContent = "";

    renderTransactions();

});


// Updating summary cards

const updateSummary = () => {

    const income = transactions
        .filter(item => item.type === "income")
        .reduce((total, item) => total + item.amount, 0);

    const expense = transactions
        .filter(item => item.type === "expense")
        .reduce((total, item) => total + item.amount, 0);

    const currentBalance = income - expense;

    totalIncome.textContent = formatCurrency(income);

    totalExpense.textContent = formatCurrency(expense);

    balance.textContent = formatCurrency(currentBalance);

};


// Displaying transactions

const renderTransactions = () => {

    transactionList.innerHTML = "";

    // Search and filter functionality

    const searchText = searchInput.value.toLowerCase();

    const selectedType = filterType.value;

    const filteredTransactions = transactions.filter(item => {

        const matchesSearch =
            item.description.toLowerCase().includes(searchText) ||
            item.category.toLowerCase().includes(searchText);

        const matchesType =
            selectedType === "all" || item.type === selectedType;

        return matchesSearch && matchesType;

    });

    // Empty state

    if (filteredTransactions.length === 0) {

        transactionList.innerHTML = `
            <div class="empty-state">
                <div>💰</div>
                <h3>No Transactions Found</h3>
                <p>Try adding a transaction or changing your search.</p>
            </div>
        `;

    } else {

        filteredTransactions.forEach(item => {

            const transactionElement = document.createElement("div");

            transactionElement.className = "transaction-item";

            const amountClass =
                item.type === "income" ? "income-text" : "expense-text";

            const sign =
                item.type === "income" ? "+" : "-";

            const formattedDate =
                new Date(item.date + "T00:00:00").toLocaleDateString("en-IN");

            transactionElement.innerHTML = `
                <div class="transaction-info">
                    <h3></h3>
                    <p></p>
                </div>

                <div class="transaction-right">
                    <span class="transaction-amount ${amountClass}">
                        ${sign}${formatCurrency(item.amount)}
                    </span>

                    <button class="delete-btn" data-id="${item.id}">
                        Delete
                    </button>
                </div>
            `;

            transactionElement.querySelector("h3").textContent =
                item.description;

            transactionElement.querySelector(".transaction-info p").textContent =
                `${item.category} • ${formattedDate}`;

            transactionList.appendChild(transactionElement);

        });

    }

    updateSummary();

};


// Deleting a transaction

transactionList.addEventListener("click", (event) => {

    if (event.target.classList.contains("delete-btn")) {

        const transactionId = event.target.dataset.id;

        transactions = transactions.filter(
            item => item.id !== transactionId
        );

        saveTransactions();

        renderTransactions();

    }

});


// Search transactions

searchInput.addEventListener("input", renderTransactions);


// Filter transactions

filterType.addEventListener("change", renderTransactions);


// Dark and light mode

themeBtn.addEventListener("click", () => {

    document.body.classList.toggle("dark-mode");

    const isDarkMode =
        document.body.classList.contains("dark-mode");

    themeBtn.textContent =
        isDarkMode ? "☀️ Light Mode" : "🌙 Dark Mode";

});


// Export transactions as CSV

exportBtn.addEventListener("click", () => {

    if (transactions.length === 0) {
        alert("No transactions available to export!");
        return;
    }

    const headers = [
        "Description",
        "Amount",
        "Type",
        "Category",
        "Date"
    ];

    const rows = transactions.map(item => [
        item.description,
        item.amount,
        item.type,
        item.category,
        item.date
    ]);

    const escapeCSV = (value) => {
        return `"${String(value).replace(/"/g, '""')}"`;
    };

    const csvContent = [
        headers,
        ...rows
    ].map(row =>
        row.map(escapeCSV).join(",")
    ).join("\n");

    const blob = new Blob(
        ["\uFEFF" + csvContent],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);

    const downloadLink = document.createElement("a");

    downloadLink.href = url;
    downloadLink.download = "transactions.csv";

    downloadLink.click();

    URL.revokeObjectURL(url);

});


// Display saved transactions when page loads

renderTransactions();
