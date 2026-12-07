import { site } from "@/lib/site";
import Socials from "./Socials";

export default function Footer() {
  return (
    <footer className="border-t border-white/5 bg-ink-950">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-6 py-10 sm:flex-row">
        <p className="text-sm text-gray-500">
          © {new Date().getFullYear()} {site.name}. Built with Next.js &amp; Tailwind CSS.
        </p>
        <Socials />
      </div>
    </footer>
  );
}
