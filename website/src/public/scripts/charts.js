// Charts for the home page.
let top10Chart = null;

async function showTop10() {
  const esrb = document.getElementById('top10-esrb').value;
  const rankSelect = document.getElementById('top10-rank');
  const rank = rankSelect.value;                                   // e.g. "playtime" (column name)
  const rankLabel = rankSelect.options[rankSelect.selectedIndex].text; // e.g. "Playtime"
  const message = document.getElementById('top10-message');
  message.textContent = '';

  try {
    const response = await fetch(
      `/api/charts/top10?esrb=${encodeURIComponent(esrb)}&rank=${rank}`
    );
    if (!response.ok) throw new Error(`HTTP error: ${response.status}`);
    const rows = await response.json();

    if (rows.length === 0) {
      message.textContent = 'No games found for this selection.';
    }

    if (top10Chart) top10Chart.destroy();
    top10Chart = new Chart(document.getElementById('top10-chart'), {
      type: 'bar',
      data: {
        labels: rows.map((row) => row.name),
        datasets: [{
          label: rankLabel,
          data: rows.map((row) => Number(row[rank])),
        }],
      },
      options: {
        indexAxis: 'y',
        plugins: {
          title: { display: true, text: `Top 10 ${esrb} games by ${rankLabel}` },
          legend: { display: false },
        },
      },
    });
  } catch (err) {
    console.error('Error loading Top 10 chart:', err);
    message.textContent = 'Failed to load the Top 10 chart.';
  }
}

document.getElementById('top10-button').onclick = showTop10;