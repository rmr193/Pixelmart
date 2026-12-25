export type Role = "admin" | "seller" | "buyer";

export type Product = {
  _id: string;
  name: string;
  slug: string;
  shortDescription: string;
  description: string;
  category: string;
  thumbnail: string;
  previewImages: string[];
  fileType: string;
  fileSize: string;
  price: number;
  discountPrice?: number | null;
  tags: string[];
  sellerId: string;
  sellerName: string;
  status: string;
  rejectionReason?: string;
  rating: number;
  reviewCount: number;
  totalSales: number;
  software?: string;
  createdAt: string;
  updatedAt: string;
  reviews?: Review[];
  seller?: {
    id: string;
    name: string;
    image?: string;
    bio?: string;
    verified?: boolean;
  };
};

export type Review = {
  _id: string;
  productId: string;
  productName: string;
  buyerName: string;
  buyerImage?: string;
  rating: number;
  comment: string;
  createdAt: string;
};

export type Paginated<T> = {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role?: Role;
  status?: string;
};
