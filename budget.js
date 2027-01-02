const uploadInput = document.getElementById("budget-file");
const status = document.getElementById("status");
const form = document.getElementById("budget-form")

const incomeList = document.getElementById("income-list");
const fixedAccountsList = document.getElementById("fixed-account-list");
const bucketList = document.getElementById("bucket-list");
const expenseList = document.getElementById("expense-list");
const budgetCheckInList = document.getElementById("budget-check-in-list");
const budgetFrequency = document.getElementById("budget-frequency");

// persist the budget check-ins
const budgetCheckIns = [];

const periodsPerYear = {
	weekly: 52,
	fortnightly: 26,
	monthly: 12,
	annually: 1
}

function addTestData() {
	budgetFrequency.value = "fortnightly";
	addIncomeRow({name: "Salary", amount: "2200", frequency: "fortnightly"});

	addFixedAccountRow({name: "Rent"});
	addFixedAccountRow({name: "Utilities"});

	addExpenseRow({name: "Rent", amount: "650", frequency: "fortnightly", fixedAccount: "Rent"});
	addExpenseRow({name: "Internet", amount: "100", frequency: "monthly", fixedAccount: "Utilities"});
	addExpenseRow({name: "Power", amount: "180", frequency: "monthly", fixedAccount: "Utilities"});
	addExpenseRow({name: "Phone", amount: "40", frequency: "monthly", fixedAccount: "Utilities"});

	addBucketRow({name: "Daily Expenses", percentage: "60"});
	addBucketRow({name: "Splurge", percentage: "10"});
	addBucketRow({name: "Fire Extinguisher", percentage: "20"});
	addBucketRow({name: "Smile", percentage: "10"});
	refreshFixedAccountChoices();
	updateSummary();
}

// CREATORS ===============================

function createFrequencySelector(value = "fortnightly") {
	const select = document.createElement("select");
	select.className = "frequency";

	const frequencies = [
		["weekly", "Weekly"],
		["fortnightly", "Fortnightly"],
	  	["monthly", "Monthly"],
	  	["annually", "Annually"]
	]

	frequencies.forEach(([frequency, label]) => {
		const option = document.createElement("option");
		option.value = frequency;
		option.textContent = label;
		select.append(option);
	})

	select.value = value;
	return select;
}

function createTextInput(placeholder, value ="") {
	const input = document.createElement("input")
	input.type = "text";
	input.placeholder = placeholder
	input.required = true;
	input.value = value;
	return input;
}

function createAmountInput(value = "") {
	const input = document.createElement("input")
	input.type = "number";
	input.min = 0;
	input.placeholder = "0.00";
	input.required = true;
	input.value = value;
	return input;
}

function createDateInput(value = "") {
	const input = document.createElement("input");
	input.type = "date";

	if (value && !Number.isNaN(Date.parse(value))) {
		input.value = value;
		return input;
	}

	// i dont know what is happening here and javascript sucks honestly
	// why would they make dates so stupid.
	// I get they're hard to work with but what is wiuth this formatting?
	// why is it so hard to just GET THE MONTH or GET THE DAY?
	// why do I need to use .padStart with these magic numbers and strings?
	// why would you ever pass this into production for the entire world to use?
	// https://bobbyhadz.com/blog/javascript-get-month-and-date-in-2-digit-format
	const date = new Date()
	const year = date.getFullYear();
	const month = String(date.getMonth() + 1).padStart(2, '0');
	const day = String(date.getDate()).padStart(2, '0');

	input.value = `${year}-${month}-${day}`;

	return input;
}

function createLabel(text, control) {
	const label = document.createElement("label");
	const span = document.createElement("span");
	span.textContent = text;
	label.append(span, control);
	return label;
}

function createCheckInAmountInput(kind, id, value = "") {
	  const input = createAmountInput(value);
	  input.dataset.kind = kind;
	  input.dataset.id = id;
	  return input;
}

function createRemoveButton() {
	const button = document.createElement("button");
	button.type = "button";
	button.textContent = "Remove";
	button.addEventListener("click", () => {
		button.closest(".row").remove();
		refreshFixedAccountChoices();
		updateSummary();
	});
	return button;
}

function addIncomeRow(data = {}) {
	const row = document.createElement("div");
	row.className = "row income-row";

	row.append(
		createLabel("Income name", createTextInput("Salary", data.name)),
		createLabel("Amount", createAmountInput(data.amount)),
		createLabel(
			"Received",
			createFrequencySelector(data.frequency || "fortnightly")
			),
		createRemoveButton()
	);

	incomeList.append(row);
}

function addFixedAccountRow(data = {}) {
	const row = document.createElement("div");
	row.className = "row fixed-account-row";

	if (data.id) {
		row.dataset.id = data.id;
	} else { 
		row.dataset.id = crypto.randomUUID();
	}

	const name = createTextInput("Utilities", data.name)
	name.addEventListener("input", refreshFixedAccountChoices)

	row.append(
		name,
		createRemoveButton()
	);

	fixedAccountsList.append(row);
	refreshFixedAccountChoices();
}

function addBucketRow(data = {}) {
	const row = document.createElement("div");
	row.className = "row bucket-row";

	if (data.id) {
		row.dataset.id = data.id;
	} else {
		row.dataset.id = crypto.randomUUID();
	}

	const name = createTextInput("Daily Expenses", data.name);

	const percentage = createAmountInput(data.percentage ?? 0);
	percentage.max = "100";

	row.append(
		createLabel("Bucket name", name),
		createLabel("Share of remaining %", percentage),
		createRemoveButton()
	);

	bucketList.append(row);
}

function addExpenseRow(data = {}) {
	const row = document.createElement("div");
	row.className = "row expense-row";

	const fixedAccountSelect = document.createElement("select");
	fixedAccountSelect.className = "fixed-account";

	row.append(
		createLabel("Expense name", createTextInput("Rent", data.name)),
		createLabel("Amount", createAmountInput(data.amount)),
		createLabel(
			"Frequency",
			createFrequencySelector(data.frequency || "fortnightly")
		),
		createLabel("From account", fixedAccountSelect),
		createRemoveButton()
	);

	expenseList.append(row);
	refreshFixedAccountChoices();

	if (data.fixedAccount) {
		fixedAccountSelect.value = data.fixedAccount;
	}
}

function addBudgetCheckInRow(budget, checkIn = {}) {
	const row = document.createElement("div");
	row.className = "row budget-check-in-row";

	row.append(
		createLabel("Check-In Date: ", createDateInput(checkIn.date)),
	);

	console.log(budget)

	for (const fixedAccount of budget.fixedAccounts) {
		let savedAmount = "";

		if (checkIn.fixedAccounts) {
			if (checkIn.fixedAccounts[fixedAccount.id] !== undefined) {
				savedAmount = checkIn.fixedAccounts[fixedAccount.id];
			}
		}

		const input = createCheckInAmountInput(
			"fixedAccount",
			fixedAccount.id,
			savedAmount
		);

		row.append(createLabel(`${fixedAccount.name}: `, input));
	}

	for (const bucket of budget.buckets) {
		let savedAmount = "";

		if (checkIn.buckets) {
			if (checkIn.buckets[bucket.id] !== undefined) {
				savedAmount = checkIn.buckets[bucket.id];
			}
		}

		const input = createCheckInAmountInput(
			"bucket",
			bucket.id,
			savedAmount
		);

		row.append(createLabel(`${bucket.name}: `, input));
	}

	row.append(createRemoveButton());

	budgetCheckInList.append(row);
}

// BUDGET LOGIC =============================== 
function refreshFixedAccountChoices(selectedAccount = "") {
	const accountNames = [];
	const accountRows =  fixedAccountsList.querySelectorAll(".fixed-account-row");

	for (const row of accountRows) {
		const nameInput = row.querySelector('input[type="text"]');
		const name = nameInput.value.trim();

		if (name !== "") {
			accountNames.push(name);
		}
	}

	const selects = expenseList.querySelectorAll(".fixed-account");

	for (const select of selects) {
		const previousChoice = select.value;

		select.replaceChildren();

		const placeholder = document.createElement("option");
		placeholder.value = "";
		placeholder.textContent = "Choose an account";
		select.appendChild(placeholder);

		let previousChoiceStillExists = false;

		for (const name of accountNames) {
			const option = document.createElement("option");
			option.value = name;
			option.textContent = name;
			select.appendChild(option);

			if (name === previousChoice) {
				previousChoiceStillExists = true;
			}
		}

		if (previousChoiceStillExists) {
			select.value = previousChoice;
		}
	}
}

function getBudgetFrequency() {
	const budgetFrequency = document.getElementById("budget-frequency");
	return budgetFrequency.value;
}

function getIncomeRows() {
	const incomes = [];
	const rows = incomeList.querySelectorAll(".income-row");

	for (const row of rows) {
		const nameInput = row.querySelector('input[type="text"]');
		const amountInput = row.querySelector('input[type="number"]');
		const frequencySelect = row.querySelector('.frequency');

		const name = nameInput.value.trim();
		const amount = Number(amountInput.value);
		const frequency = frequencySelect.value;

		incomes.push({
			name: name,
			amount: amount,
			frequency: frequency
		});
	}

	return incomes;
}

function getFixedAccounts() {
	const fixedAccounts = [];
	const rows = fixedAccountsList.querySelectorAll(".fixed-account-row");

	for (const row of rows) {
		const nameInput = row.querySelector('input[type="text"]');

		fixedAccounts.push({
			id: row.dataset.id,
			name: nameInput.value
		});
	}

	return fixedAccounts;
}

function getExpenses() {
	const expenses = [];
	const rows = expenseList.querySelectorAll(".expense-row");

	for (const row of rows) {
		const nameInput = row.querySelector('input[type="text"]');
		const amountInput = row.querySelector('input[type="number"]');
		const frequencySelect = row.querySelector('.frequency');
		const fixedAccountSelect = row.querySelector(".fixed-account");

		const name = nameInput.value.trim();
		const amount = Number(amountInput.value);
		const frequency = frequencySelect.value;
		const fixedAccount = fixedAccountSelect.value;

		expenses.push({
			name: name,
			amount: amount,
			frequency: frequency,
			fixedAccount:fixedAccount
		});
	}

	return expenses;
}

function getBuckets() {
	const buckets = [];
	const rows = bucketList.querySelectorAll(".bucket-row");

	for (const row of rows) {
		const nameInput = row.querySelector('input[type="text"]');
		const percentageInput = row.querySelector('input[type="number"]');

		const percentage = Number(percentageInput.value);

		buckets.push({
			id: row.dataset.id,
			name: nameInput.value,
			percentage: percentage
		})
	}

	let total = 0;
	for (const bucket of buckets) {
		total += Number(bucket.percentage);
	}
	if (total > 100)
	{
		alert("Bucket total can't be greater than 100");
		return;
	}

	return buckets;
}

function getBudgetCheckIns() {
	const rows = budgetCheckInList.querySelectorAll(".budget-check-in-row");
	const checkIns = [];

	for (const row of rows) {
		const dateInput = row.querySelector('input[type="date"]');

		const checkIn = {
			date: "",
			fixedAccounts: {},
			buckets: {}
		};

		if (dateInput) {
			checkIn.date = dateInput.value;
		}

		const amountInputs = row.querySelectorAll("input[data-kind][data-id]");

		for (const input of amountInputs) {
			if (input.dataset.kind === "fixedAccount") {
				checkIn.fixedAccounts[input.dataset.id] = input.value;
			}

			if (input.dataset.kind === "bucket") {
				checkIn.buckets[input.dataset.id] = input.value;
			}
		}

		checkIns.push(checkIn);
	}

	return checkIns;
}

function getBudget() {

	console.log(getBudgetCheckIns());
	return {
		budgetFrequency: getBudgetFrequency(),
		incomes: getIncomeRows(),
		fixedAccounts: getFixedAccounts(),
		expenses: getExpenses(),
		buckets: getBuckets(),
		budgetCheckIns: getBudgetCheckIns(),
	};
}

// SUMMARY ===============================
function convertAmountToTargetFrequency(amount, originalFrequency, targetFrequency) {
	const annualAmount = amount * periodsPerYear[originalFrequency];
	return annualAmount / periodsPerYear[targetFrequency];
}

// function createSummaryElement(container, text) {
// 	const p = document.createElement("p");
// 	p.textContent = text;
// 	container.append(p);
// }

function createSummaryTable(container, headers, rows) {
	container.replaceChildren();

	// dont display table if there is no data
	if (rows.length == 0) {
		return;
	}

	const table = document.createElement("table");
	const thead = document.createElement("thead");
	const theadRow = document.createElement("tr");

	for (const header of headers) {
		const th = document.createElement("th");
		th.textContent = header;
		theadRow.append(th);
	}

	thead.append(theadRow);
	table.append(thead);

	const tbody = document.createElement("tbody");

	for (const row of rows) {
		const tr = document.createElement("tr");

		for (const value of row) {
			const td = document.createElement("td");
			td.textContent = value;
			tr.append(td);
		}

		tbody.append(tr);
	}

	table.append(tbody);
	container.append(table);
}

function convertAmountToMoneyFormat(amount) {
	// https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat
	const numberFormat = Intl.NumberFormat(undefined, {style: "currency", currency: "NZD"});
	const convertedAmount = numberFormat.format(amount);
	return convertedAmount;
}

let budgetSummaryFrequencyLabel = document.getElementById("frequency-label");

function updateFrequencyLabel(targetFrequency) {
	let frequency = "";

	switch (targetFrequency) {
	case "weekly":
		frequency = "Weekly";
		break;
	case "fortnightly":
		frequency = "Fortnightly";
		break;
	case "monthly":
		frequency = "Monthly";
		break;
	default:
		"_";
	}

	budgetSummaryFrequencyLabel.textContent = frequency;
}

function updateSummary() {
	const budget = getBudget();
	const targetFrequency = budget.budgetFrequency;

	updateFrequencyLabel(targetFrequency)

	let incomeTotal = 0;
	for (const income of budget.incomes) {
		incomeTotal += convertAmountToTargetFrequency(
			income.amount, income.frequency, targetFrequency
		);
	}

	let fixedAccountTotals = new Map();
	for (const fixedAccount of budget.fixedAccounts) {
		fixedAccountTotals.set(fixedAccount.name, 0);
	}

	for (const expense of budget.expenses) {
		const convertedExpense = 
			convertAmountToTargetFrequency(
				expense.amount, 
				expense.frequency, 
				targetFrequency
			);
		
		let currentValue = fixedAccountTotals.get(expense.fixedAccount);
		fixedAccountTotals.set(
			expense.fixedAccount,
			currentValue + convertedExpense);
	}

	let fixedAccountTotal = 0;
	for (const [key, value] of fixedAccountTotals){
		fixedAccountTotal += value;
	}

	for (const [key, value] of fixedAccountTotals) {
		fixedAccountTotals.set(key, convertAmountToMoneyFormat(value));
	}

	const remaining = incomeTotal - fixedAccountTotal;

	document.getElementById("remaining-label").textContent = `${convertAmountToMoneyFormat(incomeTotal)} - ${convertAmountToMoneyFormat(fixedAccountTotal)} = ${convertAmountToMoneyFormat(remaining)}`;

	const fixedAccountSummary = document.getElementById("fixed-account-summary");
	fixedAccountSummary.replaceChildren();

	const fixedAccountTotalLabel = document.getElementById("fixed-account-total");
	fixedAccountTotalLabel.textContent = 
		convertAmountToMoneyFormat(fixedAccountTotal);

	if (fixedAccountTotals.size > 0) {
		createSummaryTable(fixedAccountSummary, ["Fixed Account", "Amount"], fixedAccountTotals);
	}

	const bucketsSummary = document.getElementById("buckets-summary");
	bucketsSummary.replaceChildren();

	let allocated = 0;
	let bucketRows = [];

	for (const bucket of budget.buckets) {
		const amount = remaining * bucket.percentage / 100;
		allocated += amount;

		bucketRows.push([
			bucket.name,
			`${bucket.percentage}`,
			`${convertAmountToMoneyFormat(amount)}`
		]);
	}

	createSummaryTable(bucketsSummary, ["Bucket", "Percentage", "Amount"], bucketRows);

	document.getElementById("income-label").textContent = convertAmountToMoneyFormat(incomeTotal);
	document.getElementById("unallocated-label").textContent = convertAmountToMoneyFormat(remaining - allocated);

	checkIfBudgetCheckInCanBeCreated(budget)
}

function hasValidBudget(budget) {
	if (budget &&
		budget.incomes.length > 0 &&
		budget.expenses.length > 0 &&
		budget.fixedAccounts.length > 0 &&
		budget.buckets.length > 0) 
	{
		return true
	}

	return false;
}

function checkIfBudgetCheckInCanBeCreated(budget = null) {
	const canCreateBudgetCheckIn = hasValidBudget(budget);
	const addCheckInButton = document.getElementById("add-budget-check-in");

	if (canCreateBudgetCheckIn) {
		addCheckInButton.disabled = false;
	} else {
		addCheckInButton.disabled = true;
	}

	return canCreateBudgetCheckIn;
}

function addBudgetCheckIns(budget) {
	budgetCheckInList.replaceChildren();

	if (!hasValidBudget(budget)) {
		const p = document.createElement("p");
		p.textContent = 
			"Fill in the budget form before adding a budget check-in.";
		budgetCheckInList.append(p);
	}

	for (const checkIn of budgetCheckIns) {
		addBudgetCheckInRow(budget, checkIn);
	}
}

function clearAllData() {
	incomeList.replaceChildren();
	fixedAccountsList.replaceChildren();
	bucketList.replaceChildren();
	expenseList.replaceChildren();
	budgetCheckInList.replaceChildren();

	refreshFixedAccountChoices();
	updateSummary();
}

// DOWNLOAD / LOAD BUDGET FILE ===============================
function downloadBudget(budget) {
	const blob = new Blob([JSON.stringify(budget, null, 2)], {
		type: "application/json" 
	});
	const objectURL = URL.createObjectURL(blob);
	const link = document.createElement("a");
	link.href = objectURL;
	link.download = "my-budget.json";
	link.click();
	URL.revokeObjectURL(objectURL);
}

function loadBudget(budget) {
	incomeList.replaceChildren();
	fixedAccountsList.replaceChildren();
	expenseList.replaceChildren();
	bucketList.replaceChildren();

	budgetFrequency.value = budget.budgetFrequency;
	budget.incomes.forEach(addIncomeRow);
	budget.fixedAccounts.forEach(addFixedAccountRow);
	budget.expenses.forEach(addExpenseRow);
	budget.buckets.forEach(addBucketRow);

	refreshFixedAccountChoices();

	const currentBudget = getBudget();
	let checkIns = [];

	if (budget.budgetCheckIns) {
		checkIns = budget.budgetCheckIns;
	}

	for (const checkIn of checkIns) {
		addBudgetCheckInRow(currentBudget, checkIn);
	}
	
	updateSummary();
}

// SITE THEME ===============================
const site = document.body;
const themeButton = document.getElementById("change-site-theme");
let buttons = site.getElementsByTagName("button");

function setAllButtonsTheme() {
	for (button of buttons) {
		if (button.classList.contains("button-light"))
		{
			button.classList.remove("button-light");
			button.classList.add("button-dark");
		}
		else if (button.classList.contains("button-dark")) {
			button.classList.remove("button-dark");
			button.classList.add("button-light");
		}
		else {
			button.classList.add("button-dark");
		}		
	}
}

function updateSiteTheme() {
	if (site.classList.contains("light")) {
		site.classList.remove("light", "adaptive");
		site.classList.add("dark");
	}
	else if (site.classList.contains("dark")) {
		site.classList.remove("dark", "adaptive");
		site.classList.add("light");
	}
	else {
		site.classList.add("dark");
	}

	setAllButtonsTheme();
}

updateSiteTheme();

// ===============================
document.getElementById("template-data").addEventListener("click", () => {
	addTestData();
});

document.getElementById("clear-data").addEventListener("click", () => {
	clearAllData();
});

document.getElementById("add-fixed-account").addEventListener("click", () => {
	addFixedAccountRow();
});

document.getElementById("add-income").addEventListener("click", () => {
	addIncomeRow();
});

document.getElementById("add-bucket").addEventListener("click", () => {
	addBucketRow();
});

document.getElementById("add-expense").addEventListener("click", () => {
	addExpenseRow();
});

document.getElementById("add-budget-check-in").addEventListener("click", () => {
	const budget = getBudget();

	if (!hasValidBudget(budget)) {
		return;
	}

	const checkIn = { date: "", fixedAccounts: {}, buckets: {} };

	addBudgetCheckInRow(budget, checkIn);
});

form.addEventListener("input", updateSummary);
form.addEventListener("change", updateSummary);
budgetFrequency.addEventListener("change", updateSummary);

form.addEventListener("submit", event => {
	event.preventDefault();
	try {
		downloadBudget(getBudget());
		status.textContent = "Budget JSON file generated.";
	} catch (error) {
		status.textContent = error.message;
	}
});

// Upload a file
uploadInput.addEventListener("change", async () => {
	let result = {error: false, messages: []};

	const file =  uploadInput.files?.[0];
	if (!file) return;

	console.log(file);
	let fileExtension = file.name.split('.').pop();
	console.log(fileExtension);
	if (fileExtension != "json") {
		result.error = true;
		result.messages.push("You did not choose a .json file.");
	}

	if (file.size > 100000) {
		result.error = true;
		result.messages.push("File size is too large.");
	}

	if (result.error == true) {
		alert(`Upload failed: ${result.messages}`);
		uploadInput.value = "";
		return;
	}

	console.log(await file.text());

	loadBudget(JSON.parse(await file.text()));


	status.textContent = "Uploaded file!";
});

themeButton.addEventListener("click", updateSiteTheme);