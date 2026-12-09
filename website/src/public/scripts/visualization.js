const categoryInput = document.getElementById("categorySelect")
const attributeInput = document.getElementById("attributeSelect")
const timeBeginInput = document.getElementById("timeRangeBegin")
const timeEndInput = document.getElementById("timeRangeEnd")
const refreshButton = document.getElementById("refreshButton")
const foundGamesText = document.getElementById("foundGamesText")
const totalGamesText = document.getElementById("totalGamesText")
const percentFoundText = document.getElementById("percentFoundText")

const filters = Object.freeze({
    general: 0,
    genre: 1,
    platform: 2,
    esrb: 3
})

let currCategory = filters.general;
let initialized = false;
let totalGames = 0;

refreshButton.addEventListener('click', () => {UpdateStatus()});
categoryInput.addEventListener('change', () => {
    currCategory = Number(categoryInput.value);
    LoadAttributeOptions();
});

async function Initialize(){
    await UpdateTotalGames();
    initialized = true;
    UpdateStatus();
}

async function UpdateTotalGames(){
    try {
        const response = await fetch(`/api/charts/query/total`);
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        const data = await response.json();
        totalGames = Number(data[0].count);
        totalGamesText.textContent = totalGames;
    } catch (error) {
        console.error('Error fetching total games:', error);
    }
}

function UpdateStatus() {
    if (!initialized) return;

    if (currCategory === filters.genre){ GenreFilter() }
    else if (currCategory === filters.platform){ PlatformFilter() }
    else if (currCategory === filters.esrb){ EsrbFilter() }
    else { NoFilter() }
}

async function NoFilter() {
    const begin = timeBeginInput.value;
    const end = timeEndInput.value;

    const params = new URLSearchParams();
    if (begin) params.append('begin', begin);
    if (end) params.append('end', end);

    try {
        const response = await fetch(`/api/charts/query/general?${params.toString()}`);
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        const data = await response.json();
        console.log('General data:', data);
        VisualizeData(data);
    } catch (error) {
        console.error('Error fetching general data:', error);
    }
}

async function GenreFilter() {
    const begin = timeBeginInput.value;
    const end = timeEndInput.value;
    const attribute = attributeInput.value != "NULL" ? attributeInput.value : null;

    const params = new URLSearchParams();
    if (begin) params.append('begin', begin);
    if (end) params.append('end', end);
    if (attribute) params.append('attribute', attribute);

    try {
        const response = await fetch(`/api/charts/query/genre?${params.toString()}`);
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        const data = await response.json();
        console.log('Genre data:', data);
        VisualizeData(data);
    } catch (error) {
        console.error('Error fetching genre data:', error);
    }
}

async function PlatformFilter() {
    const begin = timeBeginInput.value;
    const end = timeEndInput.value;
    const attribute = attributeInput.value != "NULL" ? attributeInput.value : null;

    const params = new URLSearchParams();
    if (begin) params.append('begin', begin);
    if (end) params.append('end', end);
    if (attribute) params.append('attribute', attribute);

    try {
        const response = await fetch(`/api/charts/query/platform?${params.toString()}`);
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        const data = await response.json();
        console.log('Platform data:', data);
        VisualizeData(data);
    } catch (error) {
        console.error('Error fetching platform data:', error);
    }
}

async function EsrbFilter() {
    const begin = timeBeginInput.value;
    const end = timeEndInput.value;
    const attribute = attributeInput.value != "NULL" ? attributeInput.value : null;

    const params = new URLSearchParams();
    if (begin) params.append('begin', begin);
    if (end) params.append('end', end);
    if (attribute) params.append('attribute', attribute);

    try {
        const response = await fetch(`/api/charts/query/esrb?${params.toString()}`);
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        const data = await response.json();
        console.log('ESRB data:', data);
        VisualizeData(data);
    } catch (error) {
        console.error('Error fetching ESRB data:', error);
    }
}

async function LoadAttributeOptions() {
    let response;

    switch (currCategory) {
        case filters.general:
            break;
        case filters.genre:
            response = await fetch(`/api/charts/filter/genre`);
            break;
        case filters.platform:
            response = await fetch(`/api/charts/filter/platform`);
            break;
        case filters.esrb:
            response = await fetch(`/api/charts/filter/esrb`);
            break;
    }

    if (response && response.ok) {
        const data = await response.json();
        console.log('Attributes:', data);

        attributeInput.innerHTML = `<option value="NULL">-- Select Attribute --</option>
        ${data.map((row) => `<option>${row.attribute}</option>`).join('')}`
    }
}

function VisualizeData(data){
    foundGamesText.textContent = data[0].total_count;
    const ratio = data[0].total_count / totalGames;
    percentFoundText.textContent = Intl.NumberFormat('en-US', {
        style: 'percent',
        minimumFractionDigits: 1,
        maximumFractionDigits: 2
    }).format(ratio);
}

Initialize();