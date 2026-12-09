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

const pieChartDefinitions = [
    {
        canvasId: 'esrbChart',
        labels: ['Everyone', 'Everyone 10+', 'Teen', 'Mature', 'Adults Only', 'Rating Pending'],
        keys: [
            'esrb_everyone',
            'esrb_everyone_10_plus',
            'esrb_teen',
            'esrb_mature',
            'esrb_adults_only',
            'esrb_rating_pending',
        ]
    },
    {
        canvasId: 'metacriticChart',
        labels: ['0-49', '50-69', '70-84', '85-100'],
        keys: ['metacritic_0_49', 'metacritic_50_69', 'metacritic_70_84', 'metacritic_85_100']
    },
    {
        canvasId: 'rawgChart',
        labels: ['Under 2', '2-3', '3-4', '4+'],
        keys: ['rawg_under_2', 'rawg_2_to_3', 'rawg_3_to_4', 'rawg_4_plus']
    },
    {
        canvasId: 'playtimeChart',
        labels: ['1-5 hours', '6-20 hours', '21-50 hours', '50+ hours'],
        keys: ['playtime_1_5h', 'playtime_6_20h', 'playtime_21_50h', 'playtime_50h_plus']
    },
    {
        canvasId: 'priceChart',
        labels: ['Free', 'Under $10', '$10-$30', '$30+'],
        keys: ['price_free', 'price_under_10', 'price_10_to_30', 'price_30_plus']
    },
    {
        canvasId: 'reviewChart',
        labels: ['1-99', '100-999', '1k-10k', '10k+'],
        keys: ['reviews_1_99', 'reviews_100_999', 'reviews_1k_10k', 'reviews_10k_plus']
    },
    {
        canvasId: 'globalSalesChart',
        labels: ['Under 0.1M', '0.1M-1M', '1M+'],
        keys: ['global_sales_under_0_1m', 'global_sales_0_1m_to_1m', 'global_sales_1m_plus']
    },
    {
        canvasId: 'naSalesChart',
        labels: ['Under 0.1M', '0.1M-1M', '1M+'],
        keys: ['na_sales_under_0_1m', 'na_sales_0_1m_to_1m', 'na_sales_1m_plus']
    },
    {
        canvasId: 'euSalesChart',
        labels: ['Under 0.1M', '0.1M-1M', '1M+'],
        keys: ['eu_sales_under_0_1m', 'eu_sales_0_1m_to_1m', 'eu_sales_1m_plus']
    },
    {
        canvasId: 'jpSalesChart',
        labels: ['Under 0.1M', '0.1M-1M', '1M+'],
        keys: ['jp_sales_under_0_1m', 'jp_sales_0_1m_to_1m', 'jp_sales_1m_plus']
    },
    {
        canvasId: 'otherSalesChart',
        labels: ['Under 0.1M', '0.1M-1M', '1M+'],
        keys: ['other_sales_under_0_1m', 'other_sales_0_1m_to_1m', 'other_sales_1m_plus']
    }
];

const pieChartColors = [
    '#4e79a7',
    '#f28e2b',
    '#e15759',
    '#76b7b2',
    '#59a14f',
    '#edc949',
    '#af7aa1'
];
const pieCharts = new Map();
let yearlyReleasesChart = null;

function VisualizeData(data){
    if (!Array.isArray(data) || data.length === 0) {
        console.error('Cannot visualize chart data: expected a non-empty array.');
        return;
    }

    const summary = data[0];
    foundGamesText.textContent = summary.total_count;
    const ratio = Number(summary.total_count) / totalGames;
    percentFoundText.textContent = Intl.NumberFormat('en-US', {
        style: 'percent',
        minimumFractionDigits: 1,
        maximumFractionDigits: 2
    }).format(ratio);

    pieChartDefinitions.forEach(({ canvasId, labels, keys }) => {
        const values = keys.map((key) => Number(summary[key]));
        if (values.some((value) => !Number.isFinite(value) || value < 0)) {
            console.error(`Cannot render ${canvasId}: expected non-negative numeric counts.`);
            return;
        }
        RenderPieChart(canvasId, labels, values);
    });

    const yearlyCounts = ParseYearlyCounts(summary.counts_per_year);
    if (yearlyCounts) {
        RenderYearlyReleasesChart(yearlyCounts.labels, yearlyCounts.values);
    }
}

function ParseYearlyCounts(countsPerYear) {
    if (countsPerYear == null || countsPerYear === '') {
        return { labels: [], values: [] };
    }
    if (typeof countsPerYear !== 'string') {
        console.error('Cannot render yearly releases: expected counts_per_year to be a string.');
        return null;
    }

    const labels = [];
    const values = [];
    for (const entry of countsPerYear.split(',')) {
        const match = entry.trim().match(/^(Unknown|\d{4}):\s*(\d+)$/);
        if (!match) {
            console.error(`Cannot parse yearly release count: "${entry.trim()}".`);
            return null;
        }
        labels.push(match[1]);
        values.push(Number(match[2]));
    }
    return { labels, values };
}

function RenderYearlyReleasesChart(labels, values) {
    const canvas = document.getElementById('yearlyReleasesChart');
    if (!canvas) {
        console.error('Cannot render yearly releases: chart canvas was not found.');
        return;
    }

    if (yearlyReleasesChart) {
        yearlyReleasesChart.data.labels = labels;
        yearlyReleasesChart.data.datasets[0].data = values;
        yearlyReleasesChart.update();
        return;
    }

    yearlyReleasesChart = new Chart(canvas, {
        type: 'bar',
        data: {
            labels,
            datasets: [{
                label: 'Games released',
                data: values,
                backgroundColor: '#4e79a7'
            }]
        },
        options: {
            maintainAspectRatio: false,
            responsive: true,
            scales: {
                x: {
                    title: {
                        display: true,
                        text: 'Year'
                    }
                },
                y: {
                    beginAtZero: true,
                    ticks: {
                        precision: 0
                    },
                    title: {
                        display: true,
                        text: 'Number of Games'
                    }
                }
            }
        }
    });
}

function RenderPieChart(canvasId, labels, values) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) {
        console.error(`Cannot render pie chart: canvas "${canvasId}" was not found.`);
        return;
    }

    const existingChart = pieCharts.get(canvasId);
    if (existingChart) {
        existingChart.data.labels = labels;
        existingChart.data.datasets[0].data = values;
        existingChart.update();
        return;
    }

    const chart = new Chart(canvas, {
        type: 'pie',
        data: {
            labels,
            datasets: [{
                data: values,
                backgroundColor: pieChartColors
            }]
        },
        options: {
            maintainAspectRatio: false,
            responsive: true,
            plugins: {
                legend: {
                    position: 'bottom'
                }
            }
        }
    });
    pieCharts.set(canvasId, chart);
}

Initialize();