import { Router } from "express";
import { verifyToken } from "../middleware/auth.js";
import { SellerApplication } from "../models/SellerApplication.js";
import { sendError, sendSuccess } from "../utils/http.js";
import { updateUserById } from "../utils/users.js";

const router = Router();

router.get("/application", verifyToken, async (req, res) => {
  const application = await SellerApplication.findOne({ userId: req.user!.id });
  return sendSuccess(res, application);
});

router.post("/apply", verifyToken, async (req, res) => {
  if (req.user!.role !== "buyer") {
    return sendError(res, 400, "Only buyers can submit a seller application.");
  }
  const { storeName, storeDescription, portfolioUrl, experience } = req.body ?? {};
  if (!storeName || !storeDescription) {
    return sendError(res, 400, "Store name and description are required.");
  }

  const existing = await SellerApplication.findOne({ userId: req.user!.id });
  if (existing?.status === "pending") {
    return sendError(res, 409, "Your seller application is already pending.");
  }
  if (existing?.status === "approved") {
    return sendError(res, 409, "You are already an approved seller.");
  }

  const application = await SellerApplication.findOneAndUpdate(
    { userId: req.user!.id },
    {
      userId: req.user!.id,
      name: req.user!.name,
      email: req.user!.email,
      storeName,
      storeDescription,
      portfolioUrl: portfolioUrl ?? "",
      experience: experience ?? "",
      status: "pending",
      reviewNote: "",
    },
    { upsert: true, new: true }
  );

  await updateUserById(req.user!.id, { storeName, storeDescription });
  return sendSuccess(res, application, 201);
});

router.post("/verification", verifyToken, async (req, res) => {
  if (req.user!.role !== "seller") {
    return sendError(res, 403, "Only sellers can request verification.");
  }
  const application = await SellerApplication.findOne({ userId: req.user!.id });
  if (!application) return sendError(res, 404, "Seller application not found.");
  application.verificationStatus = "pending";
  application.verificationDocument = String(req.body.documentUrl ?? "");
  application.verificationNote = String(req.body.note ?? "");
  await application.save();
  return sendSuccess(res, application);
});

export default router;
