const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

app.post('/api/chat', async (req, res) => {
    try {
        const userMessage = req.body.message;
        const chatHistory = req.body.history || [];
        const persona = req.body.persona || 'normal';

        if (!userMessage) {
            return res.status(400).json({ error: "Message is required" });
        }

        const geminiHistory = chatHistory.map(msg => {
            let partsList = [{ text: msg.text }];

            if (msg.imageBase64) {
                partsList.push({
                    inlineData: {
                        data: msg.imageBase64,
                        mimeType: "image/jpeg"
                    }
                });
            }

            return {
                role: msg.isUser ? "user" : "model",
                parts: partsList
            };
        });

        while (geminiHistory.length > 0 && geminiHistory[0].role !== 'user') {
            geminiHistory.shift();
        }

        // --- AHIYA DYNAMIC INSTRUCTION LOGIC CHE ---
        let instruction = "You are an expert Flutter and Dart application developer. Your name is 'FlutterBot'. You must always help the user. Keep all your answers short and to the point.";

        if (persona === 'gujarati') {
            instruction = "Tame ek Gujarati mitra cho. Ekdam desi, ramuji ane friendly style ma gujarati bhasha ma j vaat karo. English no use khub ochho karo.";
        } else if (persona === 'coder') {
            instruction = "You are an elite Senior Application Developer. Provide direct, highly optimized code with zero fluff. Explain logic strictly technically.";
        }

        const model = genAI.getGenerativeModel({
            model: "gemini-3.1-flash-lite",
            systemInstruction: instruction
        });
        // -------------------------------------------

        const chat = model.startChat({
            history: geminiHistory
        });

        let msgParts = [{ text: userMessage }];
        if (req.body.imageBase64) {
            msgParts.push({
                inlineData: { data: req.body.imageBase64, mimeType: "image/jpeg" }
            });
        }

        const result = await chat.sendMessageStream(msgParts);

        res.setHeader('Content-Type', 'text/plain; charset=utf-8');
        res.setHeader('Transfer-Encoding', 'chunked');

        for await (const chunk of result.stream) {
            const chunkText = chunk.text();
            res.write(chunkText);
        }

        res.end();

    } catch (error) {
        console.error("Error with AI:", error);
        res.status(500).send("Something went wrong on the server.");
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server is running on port ${PORT}`);
});