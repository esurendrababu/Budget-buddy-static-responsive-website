let categoryChart;

function updateCategoryChart() {
  const totals = {};

  transactions.forEach(t => {
    if (t.type === "expense") {
      totals[t.category] = (totals[t.category] || 0) + t.amount;
    }
  });

  const labels = Object.keys(totals);
  const data = Object.values(totals);

  if (categoryChart) categoryChart.destroy();

  categoryChart = new Chart(
    document.getElementById("categoryChart"),
    {
      type: "pie",
      data: {
        labels,
        datasets: [{ data }]
      }
    }
  );
}

updateCategoryChart();