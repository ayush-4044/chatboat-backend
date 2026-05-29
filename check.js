require('dotenv').config();

async function checkModels() {
    console.log("AIzaSyD0hshgTg-NRTti_-YkrIPptmU6ZxqjGzs\n");
    const url = "https://generativelanguage.googleapis.com/v1beta/models?key=" + process.env.GEMINI_API_KEY;

    try {
        const response = await fetch(url);
        const data = await response.json();

        if (data.error) {
            console.log("❌ API KEY ERROR:", data.error.message);
            return;
        }

        console.log("✅ This model on for your account:");
        data.models.forEach(model => {
            if (model.name.includes("gemini")) {
                console.log("->", model.name.replace("models/", ""));
            }
        });

    } catch (error) {
        console.log("Error:", error.message);
    }
}

checkModels();