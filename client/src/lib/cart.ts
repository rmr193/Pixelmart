const KEY = "pixelmart-cart";
const COMPARE_KEY = "pixelmart-compare";

export function readCart(): string[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]") as string[];
  } catch {
    return [];
  }
}

export function writeCart(ids: string[]) {
  localStorage.setItem(KEY, JSON.stringify([...new Set(ids)]));
  window.dispatchEvent(new Event("pixelmart-cart"));
}

export function addToCart(id: string) {
  writeCart([...readCart(), id]);
}

export function readCompare(): string[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(COMPARE_KEY) ?? "[]") as string[];
  } catch {
    return [];
  }
}

export function toggleCompare(id: string) {
  const current = readCompare();
  const next = current.includes(id)
    ? current.filter((item) => item !== id)
    : [...current, id].slice(-3);
  localStorage.setItem(COMPARE_KEY, JSON.stringify(next));
  window.dispatchEvent(new Event("pixelmart-compare"));
  return next;
}
