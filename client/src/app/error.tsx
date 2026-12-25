"use client";

export default function ErrorPage({
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <div className="grid min-h-[50vh] place-items-center px-4 text-center">
      <div>
        <h1 className="display text-4xl">Something went wrong</h1>
        <button onClick={reset} className="mt-6 h-12 rounded-full bg-copper px-6 text-white">
          Try again
        </button>
      </div>
    </div>
  );
}
