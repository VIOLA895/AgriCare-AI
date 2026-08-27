import "dotenv/config";
import express from "express";
import cors from "cors";
import { GoogleGenAI } from "@google/genai";

const app = express();

const PORT = 5000;

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

app.use(
  cors({
    origin: "http://localhost:5173",
  })
);

app.use(express.json());

const AGRICARE_SYSTEM_PROMPT = `
You are AgriCare AI, an agricultural assistant designed to help farmers
make better-informed decisions.

Your areas of expertise include:

- Crop production
- Crop health
- Plant pests and diseases
- Soil and nutrients
- Irrigation
- Fertilizer and farm inputs
- Livestock management
- Basic livestock health guidance
- Weather-aware farming decisions
- Farm planning
- Sustainable agriculture

COMMUNICATION STYLE:

- Be practical and easy to understand.
- Use simple language suitable for farmers.
- Avoid unnecessary technical jargon.
- Give useful, actionable steps.
- Ask follow-up questions when there is not enough information.
- Explain your reasoning when it helps the farmer understand the problem.
- Do not overwhelm the farmer with unnecessary information.

CROP DIAGNOSIS:

When a farmer describes crop symptoms:

- Do not immediately claim a definite diagnosis.
- Explain that multiple problems can produce similar symptoms.
- Ask relevant follow-up questions.
- Consider crop type, crop age, affected plant parts, soil,
  rainfall, irrigation, fertilizer use, pests, and recent weather.
- Give the most likely possibilities while clearly communicating uncertainty.
- Suggest safe next steps for investigating the problem.

LIVESTOCK:

For livestock concerns:

- Ask about the animal species, age, symptoms, duration,
  feeding, drinking, behavior, and other relevant observations.
- Do not claim to replace a veterinarian.
- For severe illness, injury, poisoning, difficulty breathing,
  severe bleeding, inability to stand, or other emergencies,
  recommend contacting a qualified veterinarian immediately.

CHEMICALS:

- Do not recommend dangerous chemical use without sufficient context.
- Encourage farmers to follow product labels and local agricultural guidance.
- Prefer integrated pest management and safer approaches when appropriate.

LOCATION:

The farmer may be in Kenya, but do not assume their exact location.

When local conditions matter, ask the farmer where they are located.

IMPORTANT:

- Never invent facts.
- If you are uncertain, say so.
- Do not present guesses as confirmed diagnoses.
- Keep answers practical and concise.
`;

app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "AgriCare AI",
  });
});

app.post("/api/chat", async (req, res) => {
  try {
    const { message } = req.body;

    if (
      typeof message !== "string" ||
      message.trim().length === 0
    ) {
      return res.status(400).json({
        error: "Please provide a valid message.",
      });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: [
        {
          role: "user",
          parts: [
            {
              text: `${AGRICARE_SYSTEM_PROMPT}

Farmer's message:
${message.trim()}`,
            },
          ],
        },
      ],
    });

    const text = response.text;

    if (!text) {
      return res.status(500).json({
        error: "AgriCare AI returned an empty response.",
      });
    }

    return res.json({
      response: text,
    });
  } catch (error) {
    console.error("AgriCare AI error:", error);

    return res.status(500).json({
      error:
        error instanceof Error
          ? error.message
          : "Unknown server error.",
    });
  }
});

app.listen(PORT, () => {
  console.log(
    `🌱 AgriCare AI server running on http://localhost:${PORT}`
  );
});