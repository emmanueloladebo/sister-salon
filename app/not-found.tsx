import Link from "next/link";

export default function NotFound() {
  return (
    <section className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 py-20 text-center">
      <p className="text-xs font-semibold tracking-wider text-brand uppercase">
        404
      </p>
      <h1 className="mt-2 font-serif text-3xl font-bold text-ink sm:text-4xl">
        Page not found
      </h1>
      <p className="mt-3 text-sm text-ink-soft">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link
        href="/"
        className="mt-7 inline-flex items-center justify-center rounded-full bg-brand px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-hover"
      >
        Back to Home
      </Link>
    </section>
  );
}
