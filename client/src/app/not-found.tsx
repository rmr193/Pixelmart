import Link from "next/link";

export default function NotFound() {
  return (
    <div className="grid min-h-screen place-items-center px-4 text-center">
      <div>
        <h1 className="display text-5xl">Page not found</h1>
        <p className="mt-4 text-muted">The route you requested is not part of PixelMart.</p>
        <Link href="/" className="mt-8 inline-flex h-12 items-center rounded-full bg-copper px-6 text-white">
          Back home
        </Link>
      </div>
    </div>
  );
}
