import Link from "next/link";

export default function NotFound() {
  return (
    <section className="not-found-page" aria-labelledby="not-found-heading">
      <p className="not-found-code">404</p>
      <h1 id="not-found-heading" className="not-found-title">
        Page not found
      </h1>
      <Link href="/" className="not-found-link">
        Back to home
      </Link>
    </section>
  );
}
