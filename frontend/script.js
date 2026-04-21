let history = [];

const lineChart = new Chart(document.getElementById("lineChart"), {
    type: 'line',
    data: {
        labels: [],
        datasets: [{
            label: 'Defect Detection History',
            data: []
        }]
    },
    options: {
        responsive: true,
        maintainAspectRatio: false
    }
});

const pieChart = new Chart(document.getElementById("pieChart"), {
    type: 'doughnut',
    data: {
        labels: ['Defect', 'No Defect'],
        datasets: [{
            data: [0, 1]
        }]
    },
    options: {
        responsive: true,
        maintainAspectRatio: false
    }
});

async function analyze() {

    const file = document.getElementById("fileInput").files[0];

    if (!file) {
        alert("Upload image first");
        return;
    }

    document.getElementById("preview").src = URL.createObjectURL(file);

    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch("http://127.0.0.1:8000/predict", {
        method: "POST",
        body: formData
    });

    const data = await res.json();

    document.getElementById("defect").innerText = data.defect;
    document.getElementById("type").innerText = data.type;

    // Convert YES/NO to numeric
    const value = data.defect === "YES" ? 1 : 0;

    history.push(value);

    lineChart.data.labels.push(history.length);
    lineChart.data.datasets[0].data = history;
    lineChart.update();

    pieChart.data.datasets[0].data = [value, 1 - value];
    pieChart.update();
}