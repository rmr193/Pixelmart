import fs from "node:fs";
import path from "node:path";
import { env } from "./config/env.js";
import { auth } from "./lib/auth.js";
import { connectDatabase, mongoDb } from "./lib/mongo.js";
import { Category } from "./models/Category.js";
import { Order } from "./models/Order.js";
import { Product } from "./models/Product.js";
import { Review } from "./models/Review.js";
import { SellerApplication } from "./models/SellerApplication.js";
import { createOrderNumber } from "./utils/http.js";
import { findUserById, updateUserById } from "./utils/users.js";

const publicDir = path.resolve("uploads/public");
const privateDir = path.resolve("uploads/private");

const categories = [
  ["Website Templates", "website-templates"],
  ["UI Kits", "ui-kits"],
  ["Source Code", "source-code"],
  ["Graphics", "graphics"],
  ["Illustrations", "illustrations"],
  ["E-books", "e-books"],
  ["Presentations", "presentations"],
];

const catalog = [
  {
    name: "Atelier Portfolio Template",
    category: "Website Templates",
    fileType: "HTML",
    software: "HTML CSS",
    price: 48,
    discountPrice: 36,
    tags: ["portfolio", "studio", "responsive"],
    thumbnail:
      "https://images.unsplash.com/photo-1467232004584-a241de8bcf5d?auto=format&fit=crop&w=1200&q=80",
  },
  {
    name: "Northline SaaS UI Kit",
    category: "UI Kits",
    fileType: "FIG",
    software: "Figma",
    price: 64,
    discountPrice: 49,
    tags: ["saas", "dashboard", "figma"],
    thumbnail:
      "https://images.unsplash.com/photo-1558655146-d09347e92766?auto=format&fit=crop&w=1200&q=80",
  },
  {
    name: "Harbor Commerce Starter",
    category: "Source Code",
    fileType: "ZIP",
    software: "Next.js",
    price: 89,
    discountPrice: null,
    tags: ["nextjs", "commerce", "source"],
    thumbnail:
      "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=1200&q=80",
  },
  {
    name: "Copper Grain Texture Pack",
    category: "Graphics",
    fileType: "ZIP",
    software: "Photoshop",
    price: 22,
    discountPrice: 16,
    tags: ["texture", "grain", "print"],
    thumbnail:
      "https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&w=1200&q=80",
  },
  {
    name: "Field Notes Illustration Set",
    category: "Illustrations",
    fileType: "SVG",
    software: "Illustrator",
    price: 34,
    discountPrice: null,
    tags: ["illustration", "editorial", "svg"],
    thumbnail:
      "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=1200&q=80",
  },
  {
    name: "Independent Maker Handbook",
    category: "E-books",
    fileType: "PDF",
    software: "PDF",
    price: 18,
    discountPrice: 12,
    tags: ["ebook", "business", "makers"],
    thumbnail:
      "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=1200&q=80",
  },
  {
    name: "Boardroom Pitch Deck",
    category: "Presentations",
    fileType: "PPTX",
    software: "PowerPoint",
    price: 29,
    discountPrice: null,
    tags: ["pitch", "slides", "startup"],
    thumbnail:
      "https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=1200&q=80",
  },
  {
    name: "Lumen Admin Dashboard",
    category: "UI Kits",
    fileType: "FIG",
    software: "Figma",
    price: 72,
    discountPrice: 58,
    tags: ["admin", "charts", "figma"],
    thumbnail:
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80",
  },
  {
    name: "Kiln Type Specimen",
    category: "Graphics",
    fileType: "OTF",
    software: "Fonts",
    price: 40,
    discountPrice: null,
    tags: ["type", "font", "specimen"],
    thumbnail:
      "https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1200&q=80",
  },
  {
    name: "Studio Booking Source",
    category: "Source Code",
    fileType: "ZIP",
    software: "React",
    price: 79,
    discountPrice: 65,
    tags: ["booking", "react", "source"],
    thumbnail:
      "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=80",
  },
  {
    name: "Market Day Landing Kit",
    category: "Website Templates",
    fileType: "HTML",
    software: "Webflow",
    price: 42,
    discountPrice: null,
    tags: ["landing", "market", "template"],
    thumbnail:
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80",
  },
  {
    name: "Quiet Forms UI Pack",
    category: "UI Kits",
    fileType: "FIG",
    software: "Figma",
    price: 27,
    discountPrice: 19,
    tags: ["forms", "inputs", "ui"],
    thumbnail:
      "https://images.unsplash.com/photo-1586717791821-3f44a563fa4c?auto=format&fit=crop&w=1200&q=80",
  },
];

async function ensureUser(input: {
  name: string;
  email: string;
  password: string;
  image: string;
  role: "admin" | "seller" | "buyer";
  storeName?: string;
  storeDescription?: string;
}) {
  const existing = await mongoDb.collection("user").findOne({ email: input.email });
  if (!existing) {
    await auth.api.signUpEmail({
      body: {
        name: input.name,
        email: input.email,
        password: input.password,
        image: input.image,
      },
    });
  }
  const user = await mongoDb.collection("user").findOne({ email: input.email });
  if (!user) throw new Error(`Failed to seed ${input.email}`);
  await updateUserById(String(user.id ?? user._id), {
    role: input.role,
    status: "active",
    image: input.image,
    storeName: input.storeName ?? "",
    storeDescription: input.storeDescription ?? "",
    sellerVerified: input.role === "seller",
    bio:
      input.role === "seller"
        ? "Independent creator publishing production-ready digital assets."
        : "PixelMart member.",
  });
  return findUserById(String(user.id ?? user._id));
}

async function seed() {
  await connectDatabase();
  fs.mkdirSync(publicDir, { recursive: true });
  fs.mkdirSync(privateDir, { recursive: true });

  await Promise.all([
    Category.deleteMany({}),
    Product.deleteMany({}),
    Order.deleteMany({}),
    Review.deleteMany({}),
    SellerApplication.deleteMany({}),
  ]);

  await Category.insertMany(
    categories.map(([name, slug]) => ({
      name,
      slug,
      description: `${name} curated for independent studios.`,
      isActive: true,
    }))
  );

  const admin = await ensureUser({
    name: "PixelMart Admin",
    email: env.adminEmail,
    password: env.adminPassword,
    image:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80",
    role: "admin",
  });

  const sellerA = await ensureUser({
    name: "Mira Chen",
    email: "mira@pixelmart.studio",
    password: "Seller123",
    image:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80",
    role: "seller",
    storeName: "Mira Studio",
    storeDescription: "Editorial templates and quiet interface systems.",
  });

  const sellerB = await ensureUser({
    name: "Jonas Adeyemi",
    email: "jonas@pixelmart.studio",
    password: "Seller123",
    image:
      "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=400&q=80",
    role: "seller",
    storeName: "Northline Goods",
    storeDescription: "Source code and product kits for shipping teams.",
  });

  const buyer = await ensureUser({
    name: "Amina Rahman",
    email: "buyer@pixelmart.studio",
    password: "Buyer123",
    image:
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80",
    role: "buyer",
  });

  await SellerApplication.create({
    userId: String(sellerA?.id ?? sellerA?._id),
    name: "Mira Chen",
    email: "mira@pixelmart.studio",
    storeName: "Mira Studio",
    storeDescription: "Editorial templates and quiet interface systems.",
    status: "approved",
    verificationStatus: "approved",
  });

  const sellers = [sellerA, sellerB];
  const products = [];

  for (const [index, item] of catalog.entries()) {
    const seller = sellers[index % sellers.length]!;
    const fileKey = `${item.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.txt`;
    fs.writeFileSync(
      path.join(privateDir, fileKey),
      `PixelMart licensed file for ${item.name}\n`
    );
    const product = await Product.create({
      ...item,
      slug: `${item.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${index}`,
      shortDescription: `${item.name} is a production-ready ${item.category.toLowerCase()} asset.`,
      description: `${item.name} includes organized source files, usage notes, and a commercial license for client work. Built for independent creators who want a polished starting point without generic marketplace filler.`,
      previewImages: [item.thumbnail],
      fileKey,
      fileSize: "4.8 MB",
      sellerId: String(seller.id ?? seller._id),
      sellerName: String(seller.storeName || seller.name),
      status: index === 11 ? "pending" : "approved",
      totalSales: 18 - index,
      rating: 4.4 + (index % 5) * 0.1,
      reviewCount: 0,
    });
    products.push(product);
  }

  const purchased = products.slice(0, 4);
  const order = await Order.create({
    orderNumber: createOrderNumber(),
    buyerId: String(buyer?.id ?? buyer?._id),
    buyerEmail: "buyer@pixelmart.studio",
    buyerName: "Amina Rahman",
    items: purchased.map((product) => {
      const price = product.discountPrice || product.price;
      return {
        productId: String(product._id),
        name: product.name,
        thumbnail: product.thumbnail,
        sellerId: product.sellerId,
        sellerName: product.sellerName,
        price,
        quantity: 1,
        commission: Number((price * 0.1).toFixed(2)),
        netEarnings: Number((price * 0.9).toFixed(2)),
      };
    }),
    subtotal: purchased.reduce((sum, product) => sum + product.price, 0),
    discount: 0,
    total: purchased.reduce(
      (sum, product) => sum + (product.discountPrice || product.price),
      0
    ),
    paymentStatus: "paid",
    orderStatus: "completed",
    paymentGateway: "stripe",
    transactionId: "seed_txn_pixelmart_001",
    paidAt: new Date(),
    validationDetails: { seeded: true, paymentStatus: "paid" },
  });

  const reviewCopy = [
    "The files were tidy and the license notes saved me a client revision.",
    "Clear structure, thoughtful spacing, and easy to restyle for a studio site.",
    "Downloaded immediately after checkout and shipped the first draft the same day.",
    "Exactly what the preview promised. The documentation is concise and useful.",
  ];

  for (const [index, product] of purchased.entries()) {
    await Review.create({
      productId: String(product._id),
      productName: product.name,
      sellerId: product.sellerId,
      buyerId: String(buyer?.id ?? buyer?._id),
      buyerName: "Amina Rahman",
      buyerImage: buyer?.image ?? "",
      rating: 5 - (index % 2),
      comment: reviewCopy[index],
    });
    product.reviewCount = 1;
    await product.save();
  }

  console.log("Seed complete.");
  console.log(`Admin: ${env.adminEmail} / ${env.adminPassword}`);
  console.log("Seller: mira@pixelmart.studio / Seller123");
  console.log("Buyer: buyer@pixelmart.studio / Buyer123");
  console.log(`Sample order: ${order.orderNumber}`);
  console.log(`Admin id: ${admin?.id ?? admin?._id}`);
  process.exit(0);
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
