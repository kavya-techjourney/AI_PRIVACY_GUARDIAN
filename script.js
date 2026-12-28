let model;
let selectedImage = null;

// Load the trained Teachable Machine model
async function loadModel() {

    const modelURL = "./model/model.json";
    const metadataURL = "./model/metadata.json";

    try {
        model = await tmImage.load(modelURL, metadataURL);

        document.getElementById("status").innerText =
            "AI Model Loaded Successfully!";

        document.getElementById("predictBtn").disabled = false;

    } catch (error) {

        console.error(error);

        document.getElementById("status").innerText =
            "Unable to load model. Check your model files.";
    }
}

// Preview uploaded image
function previewImage(event) {

    const file = event.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
        alert("Please select a valid image.");
        return;
    }

    selectedImage = document.getElementById("preview");

    selectedImage.src = URL.createObjectURL(file);

    selectedImage.style.display = "block";

    document.getElementById("resultSection").style.display = "none";
}

// Predict image
async function predictImage() {

    if (!model || !selectedImage) {
        alert("Please upload an image first.");
        return;
    }

    const button = document.getElementById("predictBtn");

    button.disabled = true;

    document.getElementById("status").innerText =
        "Analyzing image...";

    try {

        const predictions = await model.predict(selectedImage);

        predictions.sort((a, b) =>
            b.probability - a.probability
        );

        displayResults(predictions);

    } catch (error) {

        console.error(error);

        document.getElementById("status").innerText =
            "Prediction failed. Please try again.";

    } finally {

        button.disabled = false;
    }
}

// Display prediction results
function displayResults(predictions) {

    const resultSection =
        document.getElementById("resultSection");

    const predictionResults =
        document.getElementById("predictionResults");

    predictionResults.innerHTML = "";

    predictions.forEach(prediction => {

        const percentage =
            (prediction.probability * 100).toFixed(2);

        const result = document.createElement("div");

        result.className = "result-item";

        result.innerHTML = `
            <div class="result-label">
                <span>${prediction.className}</span>
                <strong>${percentage}%</strong>
            </div>

            <div class="progress">
                <div class="progress-bar"
                     style="width: ${percentage}%">
                </div>
            </div>
        `;

        predictionResults.appendChild(result);
    });

    const highestPrediction = predictions[0];

    const finalResult = document.createElement("div");

    finalResult.id = "finalResult";

    finalResult.innerText =
        "Predicted Category: " +
        highestPrediction.className;

    predictionResults.appendChild(finalResult);

    resultSection.style.display = "block";

    document.getElementById("status").innerText =
        "Image analysis completed!";
}

// Start loading the model
loadModel();