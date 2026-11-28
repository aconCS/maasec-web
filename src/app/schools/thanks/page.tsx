import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/site/footer";
import { Nav } from "@/components/site/nav";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Teacher guide requested",
  robots: { index: false, follow: false },
  alternates: { canonical: "/schools/thanks" },
};

const steps = [
  {
    title: "Check your inbox",
    body: "You get a confirmation with the link to open CyberDesk with your class. A MaaSec volunteer then sends the teacher guide and answer key to your school address by hand, so the answers stay with teachers. That can take a few days.",
  },
  {
    title: "Try it yourself first",
    body: "Play the first challenge before the lesson. It takes a few minutes, and you will know what your class will see.",
  },
  {
    title: "Run the lesson",
    body: "One browser for every pair of students is enough. Nothing to install.",
  },
];

/** Conversion page after a successful teacher-guide request. Not indexed. */
export default function SchoolsThanksPage() {
  return (
    <>
      <Nav />
      <main id="main-content" tabIndex={-1}>
        <section className="bg-blue-50 px-6 pt-28 pb-24 md:px-14">
          <div className="mx-auto flex max-w-[720px] flex-col gap-10">
            <div className="flex flex-col gap-5">
              <span
                aria-hidden
                className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-600 text-[26px] text-white"
              >
                ✓
              </span>
              <h1 className="font-display text-[clamp(36px,5vw,56px)] leading-[1.05] font-extrabold tracking-[-0.04em] text-blue-900 text-balance">
                Thanks. We have your request.
              </h1>
              <p className="font-body text-[18px] leading-relaxed text-gray-700">
                A volunteer will email you the teacher guide and answer key.
              </p>
            </div>
            <ol className="flex flex-col gap-7">
              {steps.map((step, i) => (
                <li key={step.title} className="flex items-start gap-5">
                  <span className="pt-1 font-mono text-base leading-none font-medium text-blue-600">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div className="flex flex-col gap-1.5">
                    <h2 className="font-display text-[21px] leading-[1.3] font-semibold text-blue-900">
                      {step.title}
                    </h2>
                    <p className="font-body text-[16px] leading-relaxed text-gray-700">{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="font-body text-[15px] leading-relaxed text-gray-700">
              Nothing arrived? Email{" "}
              <a
                href={`mailto:${site.email}`}
                className="font-semibold text-blue-700 underline underline-offset-4 hover:text-blue-900"
              >
                {site.email}
              </a>
              .
            </p>
            <div className="flex flex-wrap gap-4">
              {/* Plain link: CyberDesk is a static file, not a Next.js route. */}
              <a
                href="/schools/cyberdesk/"
                className="inline-flex h-12 items-center rounded-md bg-blue-600 px-7 font-display text-[15px] font-semibold text-white hover:bg-blue-700"
              >
                Try CyberDesk
              </a>
              <Link
                href="/about"
                className="inline-flex h-12 items-center rounded-md border border-black px-7 font-display text-[15px] font-semibold text-blue-900 hover:border-blue-600 hover:bg-blue-600 hover:text-white"
              >
                About MaaSec
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
