// 📈 LINE CHART
const lineChart = new Chart(document.getElementById('lineChart'), {
    type: 'line',
    data: {
        labels: [],
        datasets: [{
            label: 'Failure Probability',
            data: [],
            fill: true,
            tension: 0.4
        }]
    }
});

// 📊 BAR CHART
const barChart = new Chart(document.getElementById('barChart'), {
    type: 'bar',
    data: {
        labels: ['Overheat', 'Torque', 'Wear'],
        datasets: [{
            label: 'Risk',
            data: [0, 0, 0],
            backgroundColor: ['red', 'orange', 'yellow']
        }]
    }
});

// 🥧 PIE CHART
const pieChart = new Chart(document.getElementById('pieChart'), {
    type: 'doughnut',
    data: {
        labels: ['Healthy', 'Warning', 'Critical'],
        datasets: [{
            data: [1, 0, 0]
        }]
    }
});

async function sendInput() {

    const res = await fetch("http://127.0.0.1:5000/predict", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
            air_temp: document.getElementById("air_temp").value,
            process_temp: document.getElementById("process_temp").value,
            rpm: document.getElementById("rpm").value,
            torque: document.getElementById("torque").value,
            tool_wear: document.getElementById("wear").value
        })
    });

    const data = await res.json();

    // TEXT UPDATE
    document.getElementById("status").innerText = data.status;
    document.getElementById("prob").innerText = data.probability + "%";
    document.getElementById("temp").innerText = data.temperature + "°C";

    // LINE
    lineChart.data.labels.push(data.date);
    lineChart.data.datasets[0].data.push(data.probability);
    lineChart.update();

    // BAR (REAL DATA)
    barChart.data.datasets[0].data = data.risks;
    barChart.update();

    // PIE
    if (data.status === "Healthy")
        pieChart.data.datasets[0].data = [1,0,0];
    else if (data.status === "Warning")
        pieChart.data.datasets[0].data = [0,1,0];
    else
        pieChart.data.datasets[0].data = [0,0,1];

    pieChart.update();
}