const categoryInput = document.getElementById("categorySelect")
const attributeInput = document.getElementById("attributeSelect")
const timeBeginInput = document.getElementById("timeRangeBegin")
const timeEndInput = document.getElementById("timeRangeEnd")

categoryInput.addEventListener("change", (event) =>
{ UpdateInfo() });

attributeInput.addEventListener("change", (event) =>
{ UpdateInfo() });

timeBeginInput.addEventListener("change", (event) =>
{ UpdateInfo() });

timeEndInput.addEventListener("change", (event) =>
{ UpdateInfo() });

async function UpdateInfo() {
    
}