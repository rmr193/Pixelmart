import { Router } from "express";
import { env } from "../config/env.js";
import { optionalAuth } from "../middleware/auth.js";
import { Product } from "../models/Product.js";
import { sendError, sendSuccess } from "../utils/http.js";

const router = Router();

type GeminiResponse = {
  candidates?: Array<{
    content?: {
      parts?: Array<{ text?: string }>;
    };
  }>;
};

function catalogFallback(catalog: Array<Record<string, unknown>>, query: string) {
  const needle = query.toLowerCase();
  const fallback = catalog
    .filter((product) =>
      `${product.name} ${product.shortDescription} ${product.category} ${
        Array.isArray(product.tags) ? product.tags.join(" ") : ""
      }`
        .toLowerCase()
        .includes(needle)
    )
    .slice(0, 4);
  return fallback.length ? fallback : catalog.slice(0, 4);
}

async function recommendWithGemini(query: string, catalog: unknown[]) {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${env.geminiModel}:generateContent`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": env.geminiApiKey,
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [
            {
              text: 'You recommend digital products from a marketplace catalog. Return JSON only: {"ids":["productId"],"reason":"short explanation"}. Pick up to 4 ids that exist in the catalog.',
            },
          ],
        },
        contents: [
          {
            role: "user",
            parts: [{ text: JSON.stringify({ query, catalog }) }],
          },
        ],
        generationConfig: {
          temperature: 0.4,
          responseMimeType: "application/json",
        },
      }),
    }
  );

  if (!response.ok) {
    throw new Error(`Gemini request failed with status ${response.status}.`);
  }

  const payload = (await response.json()) as GeminiResponse;
  const raw = payload.candidates?.[0]?.content?.parts
    ?.map((part) => part.text ?? "")
    .join("")
    .trim();
  if (!raw) {
    throw new Error("Gemini returned an empty recommendation.");
  }

  return JSON.parse(raw.replace(/```json|```/g, "").trim()) as {
    ids?: string[];
    reason?: string;
  };
}

router.post("/recommend", optionalAuth, async (req, res) => {
  const query = String(req.body.query ?? "").trim();
  if (!query) return sendError(res, 400, "Describe what you want to find.");

  const catalog = await Product.find({ status: "approved" })
    .select(
      "name shortDescription category tags price discountPrice rating sellerName fileType thumbnail"
    )
    .limit(40)
    .lean();

  if (!env.geminiApiKey) {
    return sendSuccess(res, {
      source: "catalog",
      message:
        "Gemini key is not configured, so PixelMart matched products from the live catalog.",
      recommendations: catalogFallback(catalog, query),
    });
  }

  try {
    const parsed = await recommendWithGemini(query, catalog);
    const ids = parsed.ids ?? [];
    const recommendations = catalog.filter((product) =>
      ids.includes(String(product._id))
    );

    return sendSuccess(res, {
      source: "ai",
      message: parsed.reason ?? "Here are products that match your request.",
      recommendations: recommendations.length
        ? recommendations
        : catalog.slice(0, 4),
    });
  } catch {
    return sendError(
      res,
      502,
      "The recommendation service is unavailable right now. Please try again."
    );
  }
});

export default router;
