const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

const API_KEY = process.env.GEMINI_API_KEY;
const MODEL = "gemini-2.5-flash";

app.get("/", (req, res) => {
  res.send("AI TALKING Backend is running!");
});

app.post("/api/chat", async (req, res) => {
  try {
    if (!API_KEY) {
      return res.status(500).json({
        error: "API key is not configured"
      });
    }

    const messages = req.body.messages;

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({
        error: "Please send a message"
      });
    }

    const contents = messages.slice(-12).map(m => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: String(m.text || "").slice(0, 4000) }]
    }));

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": API_KEY
        },
        body: JSON.stringify({
          contents,
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 1200
          }
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(502).json({
        error: "AI service error"
      });
    }

    const reply =
      data.candidates?.[0]?.content?.parts
        ?.map(p => p.text || "").join("") || "No answer received.";

    res.json({ reply });

  } catch (error) {
    res.status(500).json({
      error: "Something went wrong"
    });
  }
});

app.listen(process.env.PORT || 3000, () => {
  console.log("AI TALKING server is running");
});
