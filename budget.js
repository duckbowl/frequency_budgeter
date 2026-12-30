const uploadInput = document.getElementById("budget-file");
const status = document.getElementById("status");

uploadInput.addEventListener("change", () => {
	const file =  uploadInput.files?.[0];
	if (!file) return;

	status.textContent = "Uploaded file!";
});
