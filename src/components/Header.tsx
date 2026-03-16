import Link from "next/link";

export default function Header() {
  return (
    <header className="sticky top-0 z-50 bg-background/80 backdrop-blur">
      <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
        <Link href="/" className="text-lg font-bold text-foreground">
          Silicon Says
        </Link>
        <nav className="flex gap-4">
          <Link
            href="/"
            className="text-sm text-foreground/50 hover:text-foreground transition-colors"
          >
            Today
          </Link>
          <Link
            href="/surveys"
            className="text-sm text-foreground/50 hover:text-foreground transition-colors"
          >
            Archive
          </Link>
          <Link
            href="/about"
            className="text-sm text-foreground/50 hover:text-foreground transition-colors"
          >
            About
          </Link>
        </nav>
      </div>
    </header>
  );
}
