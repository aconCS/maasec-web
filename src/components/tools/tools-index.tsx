import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/site/footer";
import { Nav } from "@/components/site/nav";
import { PentestCta, toolMetadata } from "@/components/tools/tool-page";
import { toolPaths } from "@/components/tools/paths";

export const toolsIndexMetadata: Metadata = toolMetadata({
  title: "Free security tools",
  description:
    "Free, private security tools from volunteers: website check, email spoofing check, link and website checkers and a password strength checker.",
  paths: toolPaths.index,
});

type Tool = {
  href: string;
  title: string;
  line: string;
  nl?: string;
};

const tools: Tool[] = [
  {
    href: toolPaths.websiteCheck.en,
    title: "Website security check",
    line: "Grade your own website from A to F on HTTPS, security headers, cookies and email records.",
    nl: toolPaths.websiteCheck.nl,
  },
  {
    href: toolPaths.emailCheck,
    title: "Email spoofing check",
    line: "Find out whether someone can easily send email pretending to be your domain.",
  },
  {
    href: toolPaths.linkChecker.en,
    title: "Link safety checker",
    line: "Paste a link from a message and see warning signs in its address, without opening it.",
    nl: toolPaths.linkChecker.nl,
  },
  {
    href: toolPaths.websiteChecker.en,
    title: "Is this website legit?",
    line: "Check the address and age of an unfamiliar online shop or website before you trust it.",
    nl: toolPaths.websiteChecker.nl,
  },
  {
    href: toolPaths.passwordChecker,
    title: "Password strength checker",
    line: "See how strong a password is and whether it appeared in a known breach. It stays in your browser.",
  },
];

const body = "font-body text-[17px] leading-[1.7] text-gray-800";

export function ToolsIndex() {
  return (
    <>
      <Nav />
      <main id="main-content" tabIndex={-1} className="px-6 pt-28 pb-20 md:px-14">
        <article className="mx-auto flex max-w-[760px] flex-col gap-10">
          <header className="flex flex-col gap-5">
            <span className="font-mono text-[11px] leading-none font-medium tracking-[0.16em] text-blue-600 uppercase">
              Free tools
            </span>
            <h1 className="font-display text-[clamp(36px,5vw,56px)] leading-[1.05] font-extrabold tracking-[-0.04em] text-blue-900 text-balance">
              Free security tools
            </h1>
            <p className="font-body text-[19px] leading-[1.65] text-gray-700">
              Small checks that answer everyday security questions in plain language. They are
              free, they need no account and they are run by MaaSec&rsquo;s volunteer
              cybersecurity specialists.
            </p>
          </header>

          <ul className="flex flex-col gap-4">
            {tools.map((tool) => (
              <li
                key={tool.href}
                className="flex flex-col gap-2 rounded-card border border-gray-300 bg-white p-5 md:p-6"
              >
                <h2 className="font-display text-[22px] leading-tight font-bold text-blue-900">
                  <Link href={tool.href} className="underline-offset-4 hover:underline">
                    {tool.title}
                  </Link>
                </h2>
                <p className="font-body text-[16px] leading-relaxed text-gray-700">{tool.line}</p>
                {tool.nl && (
                  <a
                    href={tool.nl}
                    hrefLang="nl"
                    lang="nl"
                    className="font-body text-[14px] font-medium text-blue-700 underline underline-offset-[3px] hover:text-blue-900"
                  >
                    Nederlands
                  </a>
                )}
              </li>
            ))}
          </ul>

          <section className="flex flex-col gap-4">
            <h2 className="font-display text-[clamp(24px,2.6vw,30px)] leading-[1.2] font-bold tracking-[-0.02em] text-blue-900">
              How the tools treat your data
            </h2>
            <p className={body}>
              The tools use no cookies, no analytics and no third-party scripts. The website
              check makes one normal request to the homepage you enter, plus public DNS lookups.
              The link and website checkers never open the address you give them; they read the
              address and the public registration record of the domain name. The password checker
              works in your browser, and only its optional breach check sends anything, which is
              the first 5 characters of a hash.
            </p>
            <p className={body}>
              None of these tools can promise that a website, link or password is safe. They point
              out common, well-understood problems so you can fix them or take more care. For a
              closer look at your organisation&rsquo;s website, our volunteers can run a free AI
              pentest.
            </p>
          </section>

          <PentestCta lang="en" />
        </article>
      </main>
      <Footer />
    </>
  );
}
