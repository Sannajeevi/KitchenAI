import express from "express";
import dotenv from "dotenv";
import multer from "multer";
import { GoogleGenAI } from "@google/genai";
import path from "node:path";
import { fileURLToPath } from "node:url";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype.startsWith("image/")) return cb(new Error("Please upload an image."));
    cb(null, true);
  }
});

app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, configured: Boolean(process.env.GEMINI_API_KEY) });
});

app.post("/api/recipe", upload.single("photo"), async (req, res) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return res.status(503).json({ error: "Gemini is not configured yet. Add GEMINI_API_KEY to your private environment variables." });
    }

    const ingredients = String(req.body.ingredients || "").trim();
    if (!ingredients && !req.file) {
      return res.status(400).json({ error: "Add ingredients or upload a food photo first." });
    }

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const prompt = `You are KitchenAI, a helpful cooking assistant. ${ingredients ? `The user entered these ingredients: ${ingredients}.` : ""}
Look at the attached image if present and identify only ingredients you can reasonably recognize. Treat image recognition as uncertain when needed. Suggest one practical recipe that uses the available ingredients, and mention a few optional pantry additions separately.
Return ONLY valid JSON with this exact shape:
{
 "identifiedIngredients": ["ingredient 1"],
 "title": "Recipe name",
 "description": "Short appetizing description",
 "prepTime": "10 min",
 "cookTime": "20 min",
 "difficulty": "Easy",
 "servings": "2",
 "ingredients": ["quantity + ingredient"],
 "steps": ["clear cooking step"],
 "tips": ["helpful tip"],
 "caveat": "Brief note if any ingredient identification is uncertain"
}
Do not invent ingredients as if they were visible. If no image is attached, identifiedIngredients may be an empty array. Keep steps safe, clear, and suitable for a home cook.`;

    const parts = [{ text: prompt }];
    if (req.file) {
      parts.push({
        inlineData: {
          mimeType: req.file.mimetype,
          data: req.file.buffer.toString("base64")
        }
      });
    }

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [{ role: "user", parts }],
      config: { responseMimeType: "application/json", temperature: 0.7 }
    });

    const raw = response.text || "";
    let recipe;
    try {
      recipe = JSON.parse(raw);
    } catch {
      return res.status(502).json({ error: "The AI returned an unreadable response. Please try again." });
    }
    res.json({ recipe });
  } catch (error) {
    console.error("Recipe generation error:", error?.message || error);
    const message = error?.message || "Something went wrong while generating your recipe.";
    res.status(500).json({ error: message.includes("API_KEY") ? "The Gemini API key could not be used. Check your private environment variable." : "KitchenAI couldn't reach Gemini just now. Please try again." });
  }
});

app.use((err, _req, res, _next) => {
  if (err instanceof multer.MulterError && err.code === "LIMIT_FILE_SIZE") {
    return res.status(400).json({ error: "Please choose an image smaller than 8 MB." });
  }
  res.status(400).json({ error: err.message || "Invalid request." });
});

app.listen(PORT, () => console.log(`KitchenAI is running on port ${PORT}`));
