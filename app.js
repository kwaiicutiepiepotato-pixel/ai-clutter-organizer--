let model;
let selectedImage = null;

// Organising recommendations
const recommendations = {
    "Books": "Place your books on a bookshelf.",
    "Clothes": "Put your clothes in a wardrobe.",
    "Stationery": "Organise your stationery in a desk organiser.",
    "Toys": "Keep your toys in a storage box.",
    "Dishes": "Put your dishes in a kitchen cupboard.",
    "Trash": "Put rubbish in the appropriate waste bin.",
    "Electronics": "Organise your electronic devices neatly on your desk or in a desk organiser."
};

// Load AI model
async function loadModel() {

    const modelURL = "./model.json";
    const metadataURL = "./metadata.json";

    try {
        model = await tmImage.load(modelURL, metadataURL);

        document.getElementById("status").innerText =
            "AI model is ready!";

        updateButton();

    } catch (error) {

        document.getElementById("status").innerText =
            "Could not load AI model. Check your model files.";

        console.error(error);
    }
}

// Enable button when image and model are ready
function updateButton() {

    document.getElementById("analyzeButton").disabled =
        !(selectedImage && model);
}

// Select an image
document.getElementById("imageUpload").addEventListener(
    "change", function(event) {

        const file = event.target.files[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            document.getElementById("status").innerText =
                "Please select an image file.";
            return;
        }

        selectedImage = new Image();

        selectedImage.onload = function() {

            const preview = document.getElementById("preview");

            preview.src = selectedImage.src;
            preview.hidden = false;

            document.getElementById("status").innerText =
                "Picture uploaded! You can now analyse it.";

            updateButton();
        };

        selectedImage.onerror = function() {

            document.getElementById("status").innerText =
                "Could not display this picture.";
        };

        selectedImage.src = URL.createObjectURL(file);
    }
);

// Analyse object and show second page
document.getElementById("analyzeButton").addEventListener(
    "click", async function() {

        const button = document.getElementById("analyzeButton");

        button.disabled = true;
        button.innerText = "Analysing...";

        try {

            const predictions = await model.predict(selectedImage);

            predictions.sort((a, b) =>
                b.probability - a.probability
            );

            const bestPrediction = predictions[0];

            const category = bestPrediction.className;

            // Show prediction
            document.getElementById("prediction").innerText =
                category;

            // Show confidence
            document.getElementById("confidence").innerText =
                "AI confidence: " +
                (bestPrediction.probability * 100).toFixed(1) + "%";

            // Show recommendation
            document.getElementById("recommendation").innerText =
                recommendations[category] ||
                "No organising recommendation available.";

            // Show uploaded picture on results page
            document.getElementById("resultImage").src =
                selectedImage.src;

            // Hide upload page
            document.getElementById("uploadPage").hidden = true;

            // Show results page
            document.getElementById("resultPage").hidden = false;

        } catch (error) {

            document.getElementById("status").innerText =
                "Something went wrong. Please try again.";

            console.error(error);

        } finally {

            button.disabled = false;
            button.innerText = "Analyse my object";
        }
    }
);

// Return to upload page
document.getElementById("backButton").addEventListener(
    "click", function() {

        document.getElementById("resultPage").hidden = true;

        document.getElementById("uploadPage").hidden = false;

        document.getElementById("imageUpload").value = "";

        document.getElementById("preview").hidden = true;

        selectedImage = null;

        document.getElementById("status").innerText =
            "Choose a new picture.";

        updateButton();
    }
);

// Start loading model
loadModel();
