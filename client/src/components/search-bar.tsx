"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";

export function SearchBar({
  initial = "",
  placeholder = "Search products, creators, software, or asset type",
}: {
  initial?: string;
  placeholder?: string;
}) {
  const router = useRouter();
  const [value, setValue] = useState(initial);

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (value.trim()) params.set("search", value.trim());
    router.push(`/products?${params.toString()}`);
  }

  return (
    <form
      onSubmit={onSubmit}
      className="flex w-full flex-col gap-3 rounded-[28px] border border-line bg-paper-strong p-3 shadow-[0_16px_40px_rgba(27,24,20,0.08)] sm:flex-row"
    >
      <label className="sr-only" htmlFor="marketplace-search">
        Search PixelMart
      </label>
      <div className="flex flex-1 items-center gap-3 px-3">
        <Search className="h-5 w-5 text-muted" />
        <input
          id="marketplace-search"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder={placeholder}
          className="h-12 w-full bg-transparent text-base outline-none"
        />
      </div>
      <button
        type="submit"
        className="h-12 rounded-full bg-copper px-6 text-sm font-semibold text-white transition hover:bg-copper-dark"
      >
        Search marketplace
      </button>
    </form>
  );
}
