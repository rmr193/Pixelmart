import Link from "next/link";

export default function PaymentFailedPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <h1 className="display text-5xl">Payment Failed</h1>
      <p className="mt-4 text-muted">The payment could not be completed. You can return to checkout and try again.</p>
      <Link href="/checkout" className="mt-8 inline-flex h-12 items-center rounded-full bg-copper px-6 text-white">
        Back to checkout
      </Link>
    </div>
  );
}
