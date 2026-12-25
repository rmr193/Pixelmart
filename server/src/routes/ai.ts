import { Router } from "express";
import OpenAI from "openai";
import { env } from "../config/env.js";
import { optionalAuth } from "../middleware/auth.js";
import { Product } from "../models/Product.js";
import { sendError, sendSuccess } from "../utils/http.js";

const router = Router();

router.post("/recommend", optionalAuth, async (req, res) => {
  const query = String(req.body.query ?? "").trim();
  if (!query) return sendError(res, 400, "Describe what you want to find.");

  const catalog = await Product.find({ status: "approved" })
    .select("name shortDescription category tags price rating sellerName fileType")
    .limit(40)
    .lean();

  if (!env.openaiApiKey) {
    const fallback = catalog
      .filter((product) =>
        `${product.name} ${product.shortDescription} ${product.category} ${product.tags?.join(" ")}`
          .toLowerCase()
          .includes(query.toLowerCase())
      )
      .slice(0, 4);
    return sendSuccess(res, {
      source: "catalog",
      message:
        "AI key is not configured, so PixelMart matched products from the live catalog.",
      recommendations: fallback.length ? fallback : catalog.slice(0, 4),
    });
  }

  try {
    const client = new OpenAI({ apiKey: env.openaiApiKey });
    const completion = await client.chat.completions.create({
      model: env.openaiModel,
      temperature: 0.4,
      messages: [
        {
          role: "system",
          content:
            "You recommend digital products from a marketplace catalog. Return JSON only: {\"ids\":[\"productId\"],\"reason\":\"short explanation\"}. Pick up to 4 ids that exist in the catalog.",
        },
        {
          role: "user",
          content: JSON.stringify({ query, catalog }),
        },
      ],
    });

    const raw = completion.choices[0]?.message?.content ?? "{}";
    const parsed = JSON.parse(raw.replace(/```json|```/g, "").trim()) as {
      ids?: string[];
      reason?: string;
    };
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
