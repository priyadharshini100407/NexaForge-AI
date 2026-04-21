let history = [];

const lineChart = new Chart(document.getElementById("lineChart"), {
    type: 'line',
    data: {
        labels: [],
        datasets: [{
            label: 'Efficiency Trend',
            data: []
        }]
    },
    options: { responsive: true, maintainAspectRatio: false }
});

const barChart = new Chart(document.getElementById("barChart"), {
    type: 'bar',
    data: {
        labels: ['Temp', 'Torque', 'Wear'],
        datasets: [{
            label: 'Risk',
            data: [0, 0, 0]
        }]
    },
    options: { responsive: true, maintainAspectRatio: false }
});

function optimize() {

    let temp = parseFloat(document.getElementById("temp").value);
    let rpm = parseFloat(document.getElementById("rpm").value);
    let torque = parseFloat(document.getElementById("torque").value);
    let wear = parseFloat(document.getElementById("wear").value);

    let efficiency = 100;

    if (temp > 320) efficiency -= 20;
    if (torque > 65) efficiency -= 15;
    if (wear > 200) efficiency -= 10;

    let status = efficiency > 80 ? "Optimal" : efficiency > 60 ? "Moderate" : "Critical";

    let optimalRPM = rpm > 1600 ? rpm - 200 : rpm + 100;

    let output = Math.round(500 + efficiency * 2);

    let decision = "";

    if (status === "Critical")
        decision = "Reduce load & replace tool";
    else if (status === "Moderate")
        decision = "Adjust RPM slightly";
    else
        decision = "System running optimally";

    document.getElementById("status").innerText = status;
    document.getElementById("efficiency").innerText = efficiency + "%";
    document.getElementById("optRPM").innerText = optimalRPM;
    document.getElementById("output").innerText = output + " units/hr";
    document.getElementById("decision").innerText = decision;

    // Charts
    history.push(efficiency);

    lineChart.data.labels.push(history.length);
    lineChart.data.datasets[0].data = history;
    lineChart.update();

    barChart.data.datasets[0].data = [
        temp > 320 ? 1 : 0,
        torque > 65 ? 1 : 0,
        wear > 200 ? 1 : 0
    ];
    barChart.update();
}