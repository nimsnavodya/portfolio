import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <span>© {new Date().getFullYear()} Nimsara Weerasinghe</span>
        <Link href="/contact">Get in touch <span aria-hidden="true">↗</span></Link>
      </div>
    </footer>
  );
}
