import { ObjectId } from "mongodb";
import { mongoDb } from "../lib/mongo.js";

export async function findUserById(userId: string) {
  const collection = mongoDb.collection("user");
  const byId = await collection.findOne({ id: userId });
  if (byId) return byId;
  if (ObjectId.isValid(userId)) {
    return collection.findOne({ _id: new ObjectId(userId) });
  }
  return collection.findOne({ _id: userId as never });
}

export async function updateUserById(
  userId: string,
  update: Record<string, unknown>
) {
  const collection = mongoDb.collection("user");
  const existing = await findUserById(userId);
  if (!existing) return null;
  await collection.updateOne({ _id: existing._id }, { $set: update });
  return findUserById(userId);
}

export function publicUser(user: Record<string, unknown> | null) {
  if (!user) return null;
  return {
    id: String(user.id ?? user._id),
    name: user.name,
    email: user.email,
    image: user.image ?? null,
    role: user.role ?? "buyer",
    status: user.status ?? "active",
    phone: user.phone ?? "",
    bio: user.bio ?? "",
    storeName: user.storeName ?? "",
    storeDescription: user.storeDescription ?? "",
    sellerVerified: Boolean(user.sellerVerified),
    createdAt: user.createdAt,
  };
}
