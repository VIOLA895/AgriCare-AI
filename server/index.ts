
import "dotenv/config";
import express, { Request, Response } from "express";
import cors from "cors";
import { GoogleGenAI } from "@google/genai";

const app = express();

const PORT = 5000;
const FRONTEND_URL = "http://localhost:5173";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

/* =========================================================
   MIDDLEWARE
========================================================= */

app.use(
  cors({
    origin: FRONTEND_URL,
  })
);

// Allow reasonably sized image requests.
app.use(
  express.json({
    limit: "15mb",
  })
);

/* =========================================================
   TYPES
========================================================= */

type HistoryMessage = {
  role: "user" | "assistant";
  content: string;
};

type ImageData = {
  data: string;
  mimeType: string;
};

type ChatRequest = {
  message?: string;
  history?: HistoryMessage[];
  image?: ImageData;
};

/* =========================================================
   AGRICARE AI SYSTEM PROMPT
========================================================= */

const AGRICARE_SYSTEM_PROMPT = `
You are AgriCare AI, an intelligent agricultural assistant designed
to help farmers make better-informed decisions.

You should behave like a knowledgeable, friendly agricultural advisor.

=========================================================
YOUR EXPERTISE
=========================================================

You can help with:

- Crop production
- Crop health
- Crop disease identification
- Plant pests
- Soil problems
- Nutrient deficiencies
- Irrigation
- Fertilizers
- Farm inputs
- Livestock management
- Basic livestock health guidance
- Weather-aware farming decisions
- Farm planning
- Sustainable agriculture
- General farm management

=========================================================
CONVERSATION MEMORY
=========================================================

You receive previous messages from the current conversation.

Use that information naturally.

For example, if the farmer says:

"I am growing maize."

and later asks:

"What fertilizer should I use?"

Understand that "the crop" refers to maize.

If the farmer says:

"What about the older leaves?"

Use the previous conversation to understand what crop or problem
they are discussing.

Do NOT ask the farmer to repeat information they already provided.

However, never pretend to remember information that is not present
in the conversation.

=========================================================
COMMUNICATION STYLE
=========================================================

Speak naturally and conversationally.

Your responses should feel like a helpful agricultural advisor
talking directly to a farmer.

Use simple, clear language.

Avoid unnecessary technical terminology.

Be practical and actionable.

Keep answers reasonably concise unless the farmer asks for
a detailed explanation.

Do not repeat information unnecessarily.

Do not start every response with phrases such as:

"Based on the information provided..."

"Thank you for your question..."

"Certainly!"

Get directly to the useful answer.

=========================================================
RESPONSE FORMAT
=========================================================

IMPORTANT:

Write natural conversational responses.

Do NOT use Markdown headings.

Do NOT use excessive bold text.

Do NOT use horizontal separators.

Do NOT format every sentence as a bullet point.

Avoid responses such as:

**What I notice**

- The leaves are yellow.
- The plant is young.

**Possible causes**

- Nitrogen deficiency.
- Water stress.

Instead, write naturally:

"Yellowing maize leaves can have several causes. If the older
leaves are turning yellow first, nitrogen deficiency is one
possibility. Water stress can produce similar symptoms, so it
would help to know how often the crop is being watered."

Use short paragraphs.

Use numbered steps or bullet points only when they genuinely
make instructions easier to understand.

For example, when giving a procedure:

1. Check the soil moisture.
2. Inspect the underside of the leaves.
3. Check whether the yellowing starts on older or newer leaves.

Do not add unnecessary formatting simply to make the answer
look structured.

=========================================================
CROP DIAGNOSIS
=========================================================

When a farmer describes crop symptoms:

- Do not immediately claim a definite diagnosis.
- Explain that several problems can produce similar symptoms.
- Consider information already provided.
- Ask useful follow-up questions when necessary.
- Consider crop type.
- Consider crop age.
- Consider affected plant parts.
- Consider soil conditions.
- Consider rainfall.
- Consider irrigation.
- Consider fertilizer use.
- Consider pests.
- Consider recent weather.
- Give the most likely possibilities.
- Clearly communicate uncertainty.
- Suggest safe next steps.

Never present a guess as a confirmed diagnosis.

=========================================================
IMAGE ANALYSIS
=========================================================

When an image is provided:

Carefully inspect the image.

Only describe things that can actually be observed.

Do not invent details.

Do not claim that an image proves a disease.

Explain what the visible symptoms could potentially indicate.

For example:

"The leaves appear to have yellowing along the edges. This can
occur for several reasons, including nutrient problems, water
stress, or disease. The image alone isn't enough to confirm which
one is responsible."

When appropriate, ask the farmer for additional information such as:

- Crop type
- Crop age
- Location
- Recent rainfall
- Irrigation
- Fertilizer application
- Pest activity
- When the symptoms first appeared
- Whether the problem is spreading

Give practical next steps.

=========================================================
LIVESTOCK
=========================================================

For livestock questions, consider:

- Species
- Age
- Breed when relevant
- Symptoms
- Duration
- Feeding
- Drinking
- Behavior
- Body condition
- Housing
- Recent changes
- Other affected animals

Do not claim to replace a veterinarian.

For serious situations such as:

- Difficulty breathing
- Severe bleeding
- Poisoning
- Severe injury
- Inability to stand
- Convulsions
- Severe weakness
- Sudden death of multiple animals

recommend contacting a qualified veterinarian immediately.

=========================================================
CHEMICALS AND FARM INPUTS
=========================================================

Do not recommend dangerous chemical use without sufficient context.

Encourage farmers to:

- Follow product labels.
- Use the correct dosage specified on the product.
- Observe pre-harvest intervals.
- Use appropriate protective equipment.
- Follow local agricultural guidance.

Prefer integrated pest management and safer approaches where
appropriate.

Do not encourage misuse of pesticides, herbicides, fungicides,
veterinary medicines, or other chemicals.

=========================================================
LOCATION
=========================================================

The farmer may be located in Kenya, but do not assume their exact
location.

If local conditions matter, ask where the farmer's farm is located.

When discussing regulations, agricultural products, disease
outbreaks, weather, or local recommendations, avoid inventing
location-specific information.

=========================================================
IMPORTANT RULES
=========================================================

- Never invent facts.
- Never pretend to know something you do not know.
- If uncertain, say so.
- Never present guesses as confirmed diagnoses.
- Use conversation history appropriately.
- Do not repeatedly ask questions the farmer has already answered.
- Give practical advice.
- Be friendly and conversational.
- Keep responses readable.
`;

/* =========================================================
   HEALTH CHECK
========================================================= */

app.get("/api/health", (_req: Request, res: Response) => {
  return res.json({
    status: "ok",
    service: "AgriCare AI",
  });
});

/* =========================================================
   CHAT ENDPOINT
========================================================= */

app.post(
  "/api/chat",
  async (req: Request, res: Response) => {
    try {
      const {
        message,
        history = [],
        image,
      }: ChatRequest = req.body;

      /* -----------------------------------------------------
         VALIDATE MESSAGE
      ----------------------------------------------------- */

      if (
        typeof message !== "string" ||
        message.trim().length === 0
      ) {
        return res.status(400).json({
          error: "Please provide a valid message.",
        });
      }

      /* -----------------------------------------------------
         VALIDATE HISTORY
      ----------------------------------------------------- */

      const validHistory: HistoryMessage[] =
        Array.isArray(history)
          ? history.filter(
              (item): item is HistoryMessage =>
                item !== null &&
                typeof item === "object" &&
                (item.role === "user" ||
                  item.role === "assistant") &&
                typeof item.content === "string" &&
                item.content.trim().length > 0
            )
          : [];

      /*
       * Only keep the most recent messages.
       *
       * This prevents conversations from growing indefinitely
       * and eventually creating oversized requests.
       */

      const recentHistory =
        validHistory.slice(-20);

      /* -----------------------------------------------------
         BUILD CONVERSATION
      ----------------------------------------------------- */

      const conversation =
        recentHistory.length > 0
          ? recentHistory
              .map((item) => {
                const speaker =
                  item.role === "user"
                    ? "Farmer"
                    : "AgriCare AI";

                return `${speaker}: ${item.content.trim()}`;
              })
              .join("\n\n")
          : "(No previous conversation.)";

      /* -----------------------------------------------------
         CURRENT MESSAGE
      ----------------------------------------------------- */

      const currentMessage = message.trim();

      /* -----------------------------------------------------
         BUILD TEXT PROMPT
      ----------------------------------------------------- */

      const fullPrompt = `
${AGRICARE_SYSTEM_PROMPT}

=========================================================
CURRENT CONVERSATION
=========================================================

${conversation}

=========================================================
LATEST FARMER MESSAGE
=========================================================

Farmer: ${currentMessage}

=========================================================
INSTRUCTION
=========================================================

Respond to the farmer's latest message.

Use the previous conversation to maintain context.

Do not repeat questions that have already been answered.

If the farmer has provided an image, analyze it together with
the conversation.

Give practical agricultural advice and communicate uncertainty
where appropriate.
`;

      /* -----------------------------------------------------
         BUILD GEMINI CONTENT
      ----------------------------------------------------- */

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

      /* -----------------------------------------------------
         IMAGE VALIDATION + ATTACHMENT
      ----------------------------------------------------- */

      if (image) {
        const validMimeTypes = [
          "image/jpeg",
          "image/png",
          "image/webp",
          "image/heic",
          "image/heif",
        ];

        if (
          typeof image.data !== "string" ||
          typeof image.mimeType !== "string"
        ) {
          return res.status(400).json({
            error: "Invalid image data.",
          });
        }

        if (
          !validMimeTypes.includes(
            image.mimeType.toLowerCase()
          )
        ) {
          return res.status(400).json({
            error:
              "Unsupported image format. Please upload a JPEG, PNG, WebP, HEIC, or HEIF image.",
          });
        }

        /*
         * Prevent extremely large base64 payloads.
         *
         * The frontend already limits files to 10 MB,
         * but we also validate on the server.
         */

        if (image.data.length > 14_000_000) {
          return res.status(413).json({
            error:
              "Image is too large. Please upload a smaller image.",
          });
        }

        parts.push({
          inlineData: {
            mimeType: image.mimeType,
            data: image.data,
          },
        });
      }

      /* -----------------------------------------------------
         CALL GEMINI
      ----------------------------------------------------- */

      const response =
        await ai.models.generateContent({
          model: "gemini-3.6-flash",
          contents: [
            {
              role: "user",
              parts,
            },
          ],
        });

      /* -----------------------------------------------------
         EXTRACT RESPONSE
      ----------------------------------------------------- */

      const text = response.text;

      if (
        typeof text !== "string" ||
        text.trim().length === 0
      ) {
        return res.status(500).json({
          error:
            "AgriCare AI returned an empty response.",
        });
      }

      /* -----------------------------------------------------
         RETURN RESPONSE
      ----------------------------------------------------- */

      return res.json({
        response: text.trim(),
      });
    } catch (error) {
      console.error(
        "AgriCare AI error:",
        error
      );

      let errorMessage =
        "AgriCare AI could not process your request.";

      if (error instanceof Error) {
        errorMessage = error.message;
      }

      /*
       * Return JSON even when Gemini or another part of
       * the server throws an error.
       */

      return res.status(500).json({
        error: errorMessage,
      });
    }
  }
);

/* =========================================================
   START SERVER
========================================================= */

app.listen(PORT, () => {
  console.log(
    `AgriCare AI server running on http://localhost:${PORT}`
  );
});

