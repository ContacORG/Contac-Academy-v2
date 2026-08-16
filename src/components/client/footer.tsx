import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-border px-4 py-5 text-center text-xs text-faint lg:px-8">
      <p>
        © {new Date().getFullYear()} Contac Organização Contábil e Pericial ·{" "}
        <Link href="/ajuda" className="hover:text-foreground hover:underline">
          Ajuda
        </Link>
      </p>
    </footer>
  );
}
