// LINE CHART

const lineChart = new Chart(document.getElementById('lineChart'), {

    type: 'line',

    data: {

        labels: [],

        datasets: [

            {
                label: 'Failure Probability',
                data: [],
                borderColor: '#1e88e5',
                backgroundColor: 'rgba(30,136,229,0.2)',
                fill: true,
                tension: 0.4
            }

        ]
    }

});


// BAR CHART

const barChart = new Chart(document.getElementById('barChart'), {

    type: 'bar',

    data: {

        labels: ['Overheat', 'Torque', 'Wear'],

        datasets: [

            {
                label: 'Risk Level',
                data: [0,0,0],
                backgroundColor: [
                    '#ef5350',
                    '#ffb300',
                    '#66bb6a'
                ]
            }

        ]
    }

});


// PIE CHART

const pieChart = new Chart(document.getElementById('pieChart'), {

    type: 'doughnut',

    data: {

        labels: ['Healthy','Warning','Critical'],

        datasets: [

            {
                data:[1,0,0],

                backgroundColor:[
                    '#66bb6a',
                    '#ffb300',
                    '#ef5350'
                ]
            }

        ]
    }

});


// FETCH DATA

async function sendInput(){

    const res = await fetch("http://127.0.0.1:5000/predict", {

        method:"POST",

        headers:{
            "Content-Type":"application/json"
        },

        body:JSON.stringify({

            air_temp:document.getElementById("air_temp").value,

            process_temp:document.getElementById("process_temp").value,

            rpm:document.getElementById("rpm").value,

            torque:document.getElementById("torque").value,

            tool_wear:document.getElementById("wear").value

        })

    });

    const data = await res.json();

    // UPDATE TEXT

    document.getElementById("status").innerText = data.status;

    document.getElementById("prob").innerText = data.probability + "%";

    document.getElementById("temp").innerText = data.temperature + "°C";


    // TABLE UPDATE

    document.getElementById("tableTemp").innerText =
        data.temperature + "°C";

    document.getElementById("tableRPM").innerText =
        data.rpm;

    document.getElementById("tableTorque").innerText =
        data.torque;


    // ALERTS

    if(data.status === "Critical"){

        document.getElementById("alertText").innerHTML =
        "⚠ Immediate maintenance required!";
    }

    else if(data.status === "Warning"){

        document.getElementById("alertText").innerHTML =
        "⚠ Warning: Machine condition unstable.";
    }

    else{

        document.getElementById("alertText").innerHTML =
        "✅ Machine running normally.";
    }


    // LINE CHART

    lineChart.data.labels.push(data.date);

    lineChart.data.datasets[0].data.push(data.probability);

    lineChart.update();


    // BAR CHART

    barChart.data.datasets[0].data = data.risks;

    barChart.update();


    // PIE CHART

    if(data.status === "Healthy"){

        pieChart.data.datasets[0].data = [1,0,0];

    }

    else if(data.status === "Warning"){

        pieChart.data.datasets[0].data = [0,1,0];

    }

    else{

        pieChart.data.datasets[0].data = [0,0,1];
    }

    pieChart.update();

}