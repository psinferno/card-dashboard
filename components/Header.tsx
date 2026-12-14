import Image from "next/image";
import Link from "next/link";

export function Header() {
  return (
    <header className="border-b border-line bg-bg/80 backdrop-blur sticky top-0 z-10">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3">
        <Link href="/" className="flex items-center gap-3">
          <Image src="/logo.png" alt="3072 Cards" width={44} height={44} className="rounded-lg" priority />
          <div className="leading-tight">
            <span className="block text-lg font-extrabold tracking-tight brand-gradient-text">3072 Cards</span>
            <span className="block text-xs text-muted">Sammlungs-Dashboard</span>
          </div>
        </Link>
      </div>
    </header>
  );
}
