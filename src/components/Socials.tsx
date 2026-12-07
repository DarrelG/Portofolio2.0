import { site } from "@/lib/site";
import { GitHubIcon, InstagramIcon, LinkedInIcon } from "./Icons";

const items = [
  { label: "GitHub", href: site.socials.github, Icon: GitHubIcon },
  { label: "Instagram", href: site.socials.instagram, Icon: InstagramIcon },
  { label: "LinkedIn", href: site.socials.linkedin, Icon: LinkedInIcon },
];

export default function Socials({ className = "" }: { className?: string }) {
  return (
    <ul className={`flex items-center gap-3 ${className}`}>
      {items.map(({ label, href, Icon }) => (
        <li key={label} className="group relative">
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={label}
            className="grid size-11 place-items-center rounded-full border border-white/10 text-gray-300 transition-all duration-200 hover:-translate-y-0.5 hover:border-accent/60 hover:text-accent"
          >
            <Icon className="size-5" />
          </a>
          <span className="pointer-events-none absolute -top-10 left-1/2 -translate-x-1/2 scale-90 whitespace-nowrap rounded-md bg-white px-2.5 py-1 text-xs font-semibold text-ink-950 opacity-0 shadow-lg transition-all duration-200 group-hover:scale-100 group-hover:opacity-100">
            {label}
          </span>
        </li>
      ))}
    </ul>
  );
}
