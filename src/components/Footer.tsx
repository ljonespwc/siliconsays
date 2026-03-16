import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-tile-border bg-background px-4 py-8">
      <div className="mx-auto max-w-4xl text-center">
        <p className="text-sm font-semibold text-foreground">
          Silicon Says
        </p>
        <p className="mt-1 text-sm text-foreground/50">
          We surveyed thousands of AI agents.
        </p>
        <nav className="mt-3 flex justify-center gap-1 text-sm text-foreground/40">
          <Link href="/" className="hover:text-foreground transition-colors">
            Today
          </Link>
          <span>·</span>
          <Link
            href="/surveys"
            className="hover:text-foreground transition-colors"
          >
            Archive
          </Link>
          <span>·</span>
          <Link
            href="/about"
            className="hover:text-foreground transition-colors"
          >
            About
          </Link>
        </nav>
        <p className="mt-4 text-xs text-foreground/30">
          © 2026 Silicon Says
        </p>
      </div>
    </footer>
  );
}
