import Link from "next/link";
import type { Currency } from "@/lib/types";

export function CurrencyToggle({ current }: { current: Currency }) {
  const options: Currency[] = ["CHF", "USD"];
  return (
    <div className="inline-flex rounded-lg border border-line bg-surface p-1 text-sm">
      {options.map((cur) => (
        <Link
          key={cur}
          href={cur === "CHF" ? "/" : `/?currency=${cur}`}
          className={
            "rounded-md px-3 py-1 font-medium transition " +
            (cur === current ? "bg-brand-teal text-white" : "text-muted hover:text-white")
          }
        >
          {cur}
        </Link>
      ))}
    </div>
  );
}
