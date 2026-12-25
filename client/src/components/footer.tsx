import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-20 border-t border-line bg-forest text-paper-strong">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:grid-cols-4 lg:px-8">
        <div className="space-y-3">
          <p className="display text-3xl">PixelMart</p>
          <p className="text-sm leading-7 text-[#d7e3dc]">
            A curated marketplace for independent creators selling templates, kits,
            source code, and other downloadable studio assets.
          </p>
        </div>
        <div>
          <p className="mb-4 font-semibold">Quick links</p>
          <div className="space-y-2 text-sm text-[#d7e3dc]">
            <Link href="/products" className="block">Explore Products</Link>
            <Link href="/about" className="block">About</Link>
            <Link href="/contact" className="block">Contact</Link>
            <Link href="/become-a-seller" className="block">Become a Seller</Link>
          </div>
        </div>
        <div>
          <p className="mb-4 font-semibold">Contact</p>
          <div className="space-y-2 text-sm text-[#d7e3dc]">
            <p>hello@pixelmart.studio</p>
            <p>Dhaka Studio Desk</p>
            <div className="flex gap-3 pt-2">
              <a href="https://x.com" aria-label="X">X</a>
              <a href="https://instagram.com" aria-label="Instagram">Instagram</a>
              <a href="https://linkedin.com" aria-label="LinkedIn">LinkedIn</a>
            </div>
          </div>
        </div>
        <div>
          <p className="mb-4 font-semibold">Legal</p>
          <div className="space-y-2 text-sm text-[#d7e3dc]">
            <Link href="/privacy" className="block">Privacy Policy</Link>
            <Link href="/terms" className="block">Terms & Conditions</Link>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10 px-4 py-5 text-center text-sm text-[#d7e3dc]">
        © 2026 PixelMart. All rights reserved.
      </div>
    </footer>
  );
}
