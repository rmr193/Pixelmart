import { Router } from "express";
import { Product } from "../models/Product.js";
import { Review } from "../models/Review.js";
import { Category } from "../models/Category.js";
import { optionalAuth, verifySeller, verifyToken } from "../middleware/auth.js";
import { uploadProductAssets } from "../middleware/upload.js";
import { sendError, sendSuccess, slugify } from "../utils/http.js";
import { findUserById } from "../utils/users.js";

const router = Router();

const approved = { status: "approved" as const };

router.get("/categories", async (_req, res) => {
  const categories = await Category.find({ isActive: true }).sort({ name: 1 });
  return sendSuccess(res, categories);
});

router.get("/", async (req, res) => {
  const page = Math.max(Number(req.query.page ?? 1), 1);
  const limit = Math.min(Math.max(Number(req.query.limit ?? 12), 1), 48);
  const search = String(req.query.search ?? "").trim();
  const category = String(req.query.category ?? "").trim();
  const fileType = String(req.query.fileType ?? "").trim();
  const minPrice = req.query.minPrice ? Number(req.query.minPrice) : undefined;
  const maxPrice = req.query.maxPrice ? Number(req.query.maxPrice) : undefined;
  const rating = req.query.rating ? Number(req.query.rating) : undefined;
  const sort = String(req.query.sort ?? "recent");

  const filter: Record<string, unknown> = { ...approved };

  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: "i" } },
      { description: { $regex: search, $options: "i" } },
      { shortDescription: { $regex: search, $options: "i" } },
      { tags: { $regex: search, $options: "i" } },
      { sellerName: { $regex: search, $options: "i" } },
      { software: { $regex: search, $options: "i" } },
      { category: { $regex: search, $options: "i" } },
    ];
  }
  if (category) filter.category = category;
  if (fileType) filter.fileType = fileType;
  if (typeof rating === "number" && !Number.isNaN(rating)) {
    filter.rating = { $gte: rating };
  }
  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {
      ...(minPrice !== undefined ? { $gte: minPrice } : {}),
      ...(maxPrice !== undefined ? { $lte: maxPrice } : {}),
    };
  }

  const sortMap: Record<string, Record<string, 1 | -1>> = {
    "price-asc": { price: 1 },
    "price-desc": { price: -1 },
    recent: { createdAt: -1 },
    popular: { totalSales: -1, rating: -1 },
  };

  const [items, total] = await Promise.all([
    Product.find(filter)
      .sort(sortMap[sort] ?? sortMap.recent)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Product.countDocuments(filter),
  ]);

  return sendSuccess(res, {
    items,
    total,
    page,
    limit,
    totalPages: Math.max(Math.ceil(total / limit), 1),
  });
});

router.get("/featured", async (_req, res) => {
  const items = await Product.find(approved)
    .sort({ rating: -1, createdAt: -1 })
    .limit(6)
    .lean();
  return sendSuccess(res, items);
});

router.get("/trending", async (_req, res) => {
  const items = await Product.find(approved)
    .sort({ totalSales: -1, rating: -1 })
    .limit(6)
    .lean();
  return sendSuccess(res, items);
});

router.get("/recent", async (_req, res) => {
  const items = await Product.find(approved)
    .sort({ createdAt: -1 })
    .limit(6)
    .lean();
  return sendSuccess(res, items);
});

router.get("/bestsellers", async (_req, res) => {
  const items = await Product.find(approved)
    .sort({ totalSales: -1 })
    .limit(4)
    .lean();
  return sendSuccess(res, items);
});

router.get("/creators", async (_req, res) => {
  const creators = await Product.aggregate([
    { $match: { status: "approved" } },
    {
      $group: {
        _id: "$sellerId",
        sellerName: { $first: "$sellerName" },
        productCount: { $sum: 1 },
        totalSales: { $sum: "$totalSales" },
      },
    },
    { $sort: { totalSales: -1, productCount: -1 } },
    { $limit: 6 },
  ]);

  const withProfiles = await Promise.all(
    creators.map(async (creator) => {
      const user = await findUserById(creator._id);
      return {
        id: creator._id,
        name: user?.storeName || user?.name || creator.sellerName,
        image: user?.image ?? "",
        productCount: creator.productCount,
        verified: Boolean(user?.sellerVerified),
      };
    })
  );

  return sendSuccess(res, withProfiles);
});

router.get("/mine", verifyToken, verifySeller, async (req, res) => {
  const items = await Product.find({ sellerId: req.user!.id }).sort({
    createdAt: -1,
  });
  return sendSuccess(res, items);
});

router.get("/:id", optionalAuth, async (req, res) => {
  const product = await Product.findById(req.params.id).lean();
  if (!product) return sendError(res, 404, "Product not found.");

  const isOwner = req.user?.id === product.sellerId;
  const isAdmin = req.user?.role === "admin";
  if (product.status !== "approved" && !isOwner && !isAdmin) {
    return sendError(res, 404, "Product not found.");
  }

  const reviews = await Review.find({
    productId: String(product._id),
    removed: false,
  })
    .sort({ createdAt: -1 })
    .lean();

  const seller = await findUserById(product.sellerId);

  return sendSuccess(res, {
    ...product,
    reviews,
    seller: seller
      ? {
          id: String(seller.id ?? seller._id),
          name: seller.storeName || seller.name,
          image: seller.image ?? "",
          bio: seller.bio ?? "",
          verified: Boolean(seller.sellerVerified),
        }
      : null,
  });
});

router.post(
  "/",
  verifyToken,
  verifySeller,
  uploadProductAssets,
  async (req, res) => {
    const files = req.files as
      | {
          thumbnail?: Express.Multer.File[];
          previewImages?: Express.Multer.File[];
          productFile?: Express.Multer.File[];
        }
      | undefined;

    const thumbnailFile = files?.thumbnail?.[0];
    const productFile = files?.productFile?.[0];
    const thumbnailUrl =
      (req.body.thumbnailUrl as string) ||
      (thumbnailFile ? `/uploads/public/${thumbnailFile.filename}` : "");

    if (!req.body.name || !req.body.category || !req.body.shortDescription) {
      return sendError(res, 400, "Please fill in all required product fields.");
    }
    if (!thumbnailUrl) {
      return sendError(res, 400, "A thumbnail image is required.");
    }
    if (!productFile && !req.body.fileKey) {
      return sendError(res, 400, "A digital product file is required.");
    }

    const previewFromFiles =
      files?.previewImages?.map((file) => `/uploads/public/${file.filename}`) ??
      [];
    const previewFromBody = String(req.body.previewImages ?? "")
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    const product = await Product.create({
      name: req.body.name,
      slug: `${slugify(req.body.name)}-${Date.now().toString(36)}`,
      shortDescription: req.body.shortDescription,
      description: req.body.description || req.body.shortDescription,
      category: req.body.category,
      thumbnail: thumbnailUrl,
      previewImages: [...previewFromFiles, ...previewFromBody],
      fileKey: productFile?.filename || req.body.fileKey,
      fileType: req.body.fileType,
      fileSize: req.body.fileSize || `${Math.round((productFile?.size ?? 0) / 1024)} KB`,
      price: Number(req.body.price),
      discountPrice: req.body.discountPrice
        ? Number(req.body.discountPrice)
        : null,
      tags: String(req.body.tags ?? "")
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean),
      sellerId: req.user!.id,
      sellerName: req.user!.storeName || req.user!.name,
      status: "pending",
      software: req.body.software ?? "",
    });

    return sendSuccess(res, product, 201);
  }
);

router.patch("/:id", verifyToken, verifySeller, async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return sendError(res, 404, "Product not found.");
  if (product.sellerId !== req.user!.id && req.user!.role !== "admin") {
    return sendError(res, 403, "You can only update your own products.");
  }

  const importantFields = [
    "name",
    "description",
    "price",
    "discountPrice",
    "category",
    "fileType",
  ];
  const shouldReapprove = importantFields.some(
    (field) => req.body[field] !== undefined
  );

  Object.assign(product, {
    name: req.body.name ?? product.name,
    shortDescription: req.body.shortDescription ?? product.shortDescription,
    description: req.body.description ?? product.description,
    category: req.body.category ?? product.category,
    price: req.body.price ?? product.price,
    discountPrice:
      req.body.discountPrice === undefined
        ? product.discountPrice
        : req.body.discountPrice,
    tags: req.body.tags ?? product.tags,
    fileType: req.body.fileType ?? product.fileType,
    fileSize: req.body.fileSize ?? product.fileSize,
    thumbnail: req.body.thumbnail ?? product.thumbnail,
    software: req.body.software ?? product.software,
  });

  if (shouldReapprove && req.user!.role !== "admin") {
    product.status = "pending";
    product.rejectionReason = "";
  }

  await product.save();
  return sendSuccess(res, product);
});

router.delete("/:id", verifyToken, verifySeller, async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return sendError(res, 404, "Product not found.");
  if (product.sellerId !== req.user!.id && req.user!.role !== "admin") {
    return sendError(res, 403, "You can only archive your own products.");
  }
  product.status = "archived";
  await product.save();
  return sendSuccess(res, product);
});

export default router;
