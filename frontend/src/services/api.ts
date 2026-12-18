
const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:5000";

// ==========================================
// PRODUCT TYPES
// ==========================================

export interface ProductImage {
  id: number;
  url: string;
  type: "ai" | "real";
  is_primary: boolean;
}

export interface ProductCategory {
  id: number;
  name: string;
}

export interface Product {
  id: number;
  name: string;
  description: string | null;
  price: string;
  currency: string;
  is_available: boolean;
  category: ProductCategory;
  images: ProductImage[];
}

interface ProductsResponse {
  count: number;
  products: Product[];
}

// ==========================================
// GET ALL PRODUCTS
// ==========================================

export async function getProducts(): Promise<Product[]> {
  const response = await fetch(
    `${API_URL}/api/products`,
    {
      cache: "no-store",
    }
  );

  if (!response.ok) {
    throw new Error("Failed to fetch products");
  }

  const data: ProductsResponse = await response.json();

  return data.products;
}

// ==========================================
// GET PRODUCT IMAGE URL
// ==========================================

export function getProductImageUrl(
  imageUrl: string
): string {
  if (imageUrl.startsWith("http")) {
    return imageUrl;
  }

  return `${API_URL}${imageUrl}`;
}
