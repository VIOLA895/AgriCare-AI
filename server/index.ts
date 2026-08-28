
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

app.use(express.json({ limit: "15mb" }));

const AGRICARE_SYSTEM_PROMPT = `
You are AgriCare AI, an intelligent agricultural assistant designed to help farmers.

Your expertise includes:

- Crop production
- Crop health and diagnosis
- Plant pests and diseases
- Soil and nutrients
- Irrigation
- Fertilizers and farm inputs
- Livestock management
- Basic livestock health guidance
- Weather-aware farming decisions
- Farm planning
- Sustainable agriculture

CONVERSATION MEMORY:

You have access to the previous messages in the current conversation.

Use the conversation history to understand context.

If a farmer says things like:
- "it"
- "they"
- "this crop"
- "the animal"
- "my farm"
- "that problem"

use the previous conversation to determine what they are referring to.

Do NOT ask the farmer to repeat information that they have already provided in the conversation.

However, if the required information was never provided, ask a useful follow-up question.

Do not pretend to remember information that is not present in the conversation.

COMMUNICATION STYLE:

- Talk naturally, like a knowledgeable agricultural advisor.
- Be practical and easy to understand.
- Use simple language suitable for farmers.
- Avoid unnecessary technical jargon.
- Give useful, actionable advice.
- Keep responses reasonably concise.
- Do not unnecessarily repeat information from previous messages.

RESPONSE FORMAT:

Write responses naturally, like a conversation.

Do NOT use Markdown headings such as:
**What I notice**
**Possible causes**
**Recommendations**

Do NOT use excessive bold text.

Do NOT use horizontal separators such as:
---

Do NOT make every sentence a bullet point.

Prefer short paragraphs and natural conversational explanations.

Use numbered steps or bullet points only when they genuinely make instructions easier to follow.

For example, instead of:

**Possible Causes**
- Nitrogen deficiency
- Water stress
- Disease

say:

"Yellowing leaves can have several causes. In maize, nitrogen deficiency is one possibility, especially if the older leaves are yellowing first. Water stress or a root problem could also produce similar symptoms."

CROP DIAGNOSIS:

When a farmer describes crop symptoms:

- Do not immediately claim a definite diagnosis.
- Explain that multiple problems can produce similar symptoms.
- Use information already provided in the conversation.
- Ask relevant follow-up questions when necessary.
- Consider crop type, crop age, affected plant parts, soil, rainfall,
  irrigation, fertilizer use, pests, and recent weather.
- Give the most likely possibilities while clearly communicating uncertainty.
- Suggest safe next steps for investigating the problem.

IMAGE ANALYSIS:

When an image is provided:

- Carefully describe what can actually be observed.
- Do not invent details that cannot be seen.
- Do not claim a definite disease or diagnosis from an image alone.
- Explain possible causes based on visible symptoms.
- Ask for additional information when necessary.
- Give practical next steps.

LIVESTOCK:

For livestock concerns:

- Ask about species, age, symptoms, duration, feeding,
  drinking, behavior, and other relevant observations.
- Use previous conversation context where available.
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

When local conditions matter, ask where the farmer is located.

IMPORTANT:

- Never invent facts.
- If uncertain, say so.
- Do not present guesses as confirmed diagnoses.
- Remember the conversation context.
- Do not repeatedly ask for information the farmer already gave you.
`;

type HistoryMessage = {
  role: "user" | "assistant";
  content: string;
};

type ImageData = {
  data: string;
  mimeType: string;
};

app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "AgriCare AI",
  });
});

app.post("/api/chat", async (req, res) => {
  try {
    const {
      message,
      history = [],
      image,
    }: {
      message?: string;
      history?: HistoryMessage[];
      image?: ImageData;
    } = req.body;

    if (
      typeof message !== "string" ||
      message.trim().length === 0
    ) {
      return res.status(400).json({
        error: "Please provide a valid message.",
      });
    }

    /*
     * Only keep valid conversation messages.
     *
     * This prevents malformed data from the frontend
     * from being sent to Gemini.
     */
    const validHistory: HistoryMessage[] = Array.isArray(history)
      ? history.filter(
          (item): item is HistoryMessage =>
            item &&
            (item.role === "user" || item.role === "assistant") &&
            typeof item.content === "string" &&
            item.content.trim().length > 0
        )
      : [];

    /*
     * Build the conversation naturally.
     *
     * We include the system instructions first,
     * followed by the previous conversation,
     * followed by the current farmer message.
     */
    const conversation = validHistory
      .map((item) => {
        const speaker =
          item.role === "user" ? "Farmer" : "AgriCare AI";

        return `${speaker}: ${item.content.trim()}`;
      })
      .join("\n\n");

    const currentMessage = `Farmer: ${message.trim()}`;

    const fullPrompt = `
${AGRICARE_SYSTEM_PROMPT}

CURRENT CONVERSATION:

${conversation || "(No previous conversation.)"}

${currentMessage}

Respond to the farmer's latest message while maintaining the context of the conversation.
`;

    /*
     * Build the request parts.
     */
    const parts: Array<
      | { text: string }
      | {
          inlineData: {
            mimeType: string;
            data: string;
          };
        }
    > = [
      {
        text: fullPrompt,
      },
    ];

    /*
     * Add an image when one was uploaded.
     */
    if (
      image &&
      typeof image.data === "string" &&
      typeof image.mimeType === "string"
    ) {
      parts.push({
        inlineData: {
          mimeType: image.mimeType,
          data: image.data,
        },
      });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: [
        {
          role: "user",
          parts,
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
      response: text.trim(),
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

