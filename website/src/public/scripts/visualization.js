const categoryInput = document.getElementById("categorySelect")
const attributeInput = document.getElementById("attributeSelect")
const timeBeginInput = document.getElementById("timeRangeBegin")
const timeEndInput = document.getElementById("timeRangeEnd")
const refreshButton = document.getElementById("refreshButton")

const filters = Object.freeze({
    general: 0,
    genre: 1,
    platform: 2,
    esrb: 3
})

currCategory = filters.general;

refreshButton.addEventListener('click', () => {UpdateStatus()});
categoryInput.addEventListener('change', () => {
    currCategory = Number(categoryInput.value);
    LoadAttributeOptions();
});

function UpdateStatus() {
    if (currCategory === filters.genre){ GenreFilter() }
    else if (currCategory === filters.platform){ PlatformFilter() }
    else if (currCategory === filters.esrb){ EsrbFilter() }
    else { NoFilter() }
}

async function NoFilter() {
    const begin = timeBeginInput.value
    const end = timeEndInput.value

    try {
        const response = await fetch(`/api/charts/query/general?begin=${begin}&end=${end}`);
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        const data = await response.json();
        console.log('General data:', data);
    } catch (error) {
        console.error('Error fetching general data:', error);
    }
}

async function GenreFilter() {
    

}

async function PlatformFilter() {
    
}

async function EsrbFilter() {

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

UpdateStatus();