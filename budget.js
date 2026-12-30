const uploadInput = document.getElementById("budget-file");
const status = document.getElementById("status");
const form = document.getElementById("budget-form")

const incomeList = document.getElementById("income-list");
const bucketList = document.getElementById("bucket-list");
const expenseList = document.getElementById("expense-list");
const budgetFrequency = document.getElementById("budget-frequency");

const periodsPerYear = {
	weekly: 52,
	fortnightly: 26,
	monthly: 12,
	annually: 1
}

uploadInput.addEventListener("change", () => {
	const file =  uploadInput.files?.[0];
	if (!file) return;

	status.textContent = "Uploaded file!";
});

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

function createLabel(text, control) {
	const label = document.createElement("label");
	const span = document.createElement("span");
	span.textContent = text;
	label.append(span, control);
	return label;
}

function createRemoveButton() {
	const button = document.createElement("button");
	button.type = "button";
	button.textContent = "Remove";
	button.addEventListener("click", () => {
		button.closest(".row").remove();
	});
	return button;
}

function addIncomeRow(data = {}) {
	const row = document.createElement("div");
	row.className = "row income-row";

	row.append(
		createLabel("Income name", createTextInput("Salary", data.name)),
		createLabel("Amount", createAmountInput("Income amount", data.amount)),
		createLabel(
			"Received",
			createFrequencySelector(data.frequency || "fortnightly")
			),
		createRemoveButton()
	);

	incomeList.append(row);
}

function addBucketRow(data = {}) {
	const row = document.createElement("div");
	row.className = "row bucket-row";

	const name = createTextInput("Utilities", data.name);

	const percentage = createAmountInput(
		"Bucket percentage",
		data.percentage ?? 0
	);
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

	row.append(
		createLabel(
			"Expense name", createTextInput("Rent", data.name)
		),
		createLabel("Amount", createAmountInput("Expense amount", data.amount)),
		createLabel(
			"Frequency",
			createFrequencySelector(data.frequency || "fortnightly")
			),
		createRemoveButton()
	);

	expenseList.append(row);
}


// FORM ADDERS ===============================
document.getElementById("add-income").addEventListener("click", () => {
	addIncomeRow();
});

document.getElementById("add-bucket").addEventListener("click", () => {
	addBucketRow();
});

document.getElementById("add-expense").addEventListener("click", () => {
	addExpenseRow();
});