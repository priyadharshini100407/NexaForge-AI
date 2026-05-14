let history = [];


// LINE CHART

const lineChart = new Chart(

    document.getElementById("lineChart"),

    {

        type:'line',

        data:{

            labels:[],

            datasets:[{

                label:'Defect Detection',

                data:[],

                borderColor:'#38bdf8',

                backgroundColor:'rgba(56,189,248,0.2)',

                fill:true,

                tension:0.4
            }]
        },

        options:{

            responsive:true,

            maintainAspectRatio:false
        }
    }
);


// PIE CHART

const pieChart = new Chart(

    document.getElementById("pieChart"),

    {

        type:'doughnut',

        data:{

            labels:[
                'Defect',
                'No Defect'
            ],

            datasets:[{

                data:[0,1],

                backgroundColor:[
                    '#ef4444',
                    '#10b981'
                ]
            }]
        },

        options:{

            responsive:true,

            maintainAspectRatio:false
        }
    }
);


// ANALYZE IMAGE

async function analyze(){

    const file =
    document.getElementById("fileInput").files[0];

    if(!file){

        alert("Please upload image");

        return;
    }

    // IMAGE PREVIEW

    document.getElementById("preview").src =
    URL.createObjectURL(file);

    // SEND TO BACKEND

    const formData = new FormData();

    formData.append("file", file);

    const res = await fetch(

        "http://127.0.0.1:8000/predict",

        {
            method:"POST",

            body:formData
        }
    );

    const data = await res.json();

    // UPDATE TEXT

    document.getElementById("defect").innerText =
    data.defect;

    document.getElementById("type").innerText =
    data.type;

    document.getElementById("tableStatus").innerText =
    data.defect;

    document.getElementById("tableType").innerText =
    data.type;

    // ALERTS

    if(data.defect === "YES"){

        document.getElementById("alertBox").innerHTML =
        "⚠ Defect detected in product surface.<br>" +
        "Immediate quality inspection recommended.";

        document.getElementById("defect").style.color =
        "#ef4444";
    }

    else{

        document.getElementById("alertBox").innerHTML =
        "✅ Product passed inspection successfully.";

        document.getElementById("defect").style.color =
        "#10b981";
    }

    // CHART VALUES

    const value =
    data.defect === "YES" ? 1 : 0;

    history.push(value);

    lineChart.data.labels.push(
        history.length
    );

    lineChart.data.datasets[0].data =
    history;

    lineChart.update();

    pieChart.data.datasets[0].data =
    [value,1-value];

    pieChart.update();
}