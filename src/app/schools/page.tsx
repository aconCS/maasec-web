import type { Metadata } from "next";
import Link from "next/link";
import { TeacherForm } from "@/components/schools/teacher-form";
import { Footer } from "@/components/site/footer";
import { Nav } from "@/components/site/nav";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Free cybersecurity lesson for your class",
  description:
    "CyberDesk is a free, browser-based cybersecurity lesson with four beginner challenges. Nothing to install. Teacher guide and answer key included.",
  alternates: { canonical: "/schools" },
};

const sectionHeading =
  "font-display text-[clamp(30px,3.6vw,46px)] leading-[1.08] font-bold tracking-[-0.03em] text-blue-900 text-balance";

const points = [
  "Free for every school",
  "Runs in a browser, nothing to install",
  "Teacher guide and answer key included",
];

const challenges = [
  {
    title: "instaDog",
    concept: "Broken access control",
    body: "A social app for dogs. Changing a number in the address bar opens another account's private messages.",
  },
  {
    title: "Exposed camera",
    concept: "Port scanning and default passwords",
    body: "A camera that looks offline. A port scan finds it, and its factory login is one web search away.",
  },
  {
    title: "School grading platform",
    concept: "Hidden pages and missing checks",
    body: "A directory scanner finds an admin page that nobody linked to and nobody protected.",
  },
  {
    title: "Game hacking",
    concept: "Never trust the client",
    body: "A memory scanner edits a coin counter in a simple game, and shows why servers must check everything.",
  },
];

const outline = [
  { time: "0 to 8 min", title: "Set up and demo", body: "Everyone opens CyberDesk. You walk through the first challenge on the projector." },
  { time: "8 to 20 min", title: "instaDog and camera", body: "Two quick wins. The camera challenge introduces the terminal." },
  { time: "20 to 38 min", title: "Grading platform", body: "A step up: students combine a terminal tool with the browser." },
  { time: "38 to 55 min", title: "Game hacking", body: "The most hands-on challenge, so it gets the most time." },
  { time: "55 to 60 min", title: "Wrap-up", body: "Ask each team which defence would have stopped each attack. That discussion is the real lesson." },
];

export default function SchoolsPage() {
  return (
    <>
      <Nav />
      <main id="main-content" tabIndex={-1}>
        {/* --- Hero + form ------------------------------------------------- */}
        <section className="bg-blue-50 px-6 pt-24 pb-20 md:px-14">
          <div className="mx-auto grid max-w-[1160px] items-start gap-12 lg:grid-cols-[1fr_minmax(0,500px)] lg:gap-16">
            <div className="flex flex-col gap-7 lg:pt-8">
              <span className="font-mono text-[11px] leading-snug font-medium tracking-[0.16em] text-blue-600 uppercase">
                For teachers
              </span>
              <h1 className="font-display text-[clamp(40px,5.4vw,66px)] leading-[1.03] font-extrabold tracking-[-0.04em] text-blue-900 text-balance">
                Free cybersecurity lesson for your class
              </h1>
              <p className="max-w-[56ch] font-body text-[18px] leading-relaxed text-gray-700">
                CyberDesk is a practice desktop that runs in a web browser, with four beginner
                capture-the-flag challenges. Your students explore how common security mistakes are
                found, then talk about how to prevent them. It was made by MaaSec volunteers and it
                costs nothing.
              </p>
              <ul className="flex flex-col gap-3">
                {points.map((point) => (
                  <li
                    key={point}
                    className="flex items-center gap-3 font-display text-[16px] font-semibold text-blue-900"
                  >
                    <span
                      aria-hidden
                      className="flex h-6 w-6 flex-none items-center justify-center rounded-full bg-blue-600 text-[13px] text-white"
                    >
                      ✓
                    </span>
                    {point}
                  </li>
                ))}
              </ul>
              <div>
                {/* Plain link: CyberDesk is a static file, not a Next.js route. */}
                <a
                  href="/schools/cyberdesk/"
                  className="inline-flex h-12 items-center rounded-md border border-black px-7 font-display text-[15px] font-semibold text-blue-900 hover:border-blue-600 hover:bg-blue-600 hover:text-white"
                >
                  Try it
                </a>
              </div>
            </div>

            <div
              id="guide"
              className="scroll-mt-28 rounded-card bg-white p-6 shadow-[0_12px_30px_rgba(13,36,56,.12)] md:p-8"
            >
              <h2 className="mb-1 font-display text-[24px] leading-tight font-bold text-blue-900">
                Send me the teacher guide and answer key
              </h2>
              <p className="mb-6 font-body text-[14px] leading-relaxed text-gray-600">
                The class link arrives right away. A volunteer sends the guide and answer key by hand.
              </p>
              <TeacherForm />
            </div>
          </div>
        </section>

        {/* --- What students do and learn ---------------------------------- */}
        <section aria-labelledby="challenges-heading" className="px-6 py-22 md:px-14">
          <div className="mx-auto flex max-w-[1160px] flex-col gap-10">
            <div className="flex max-w-[720px] flex-col gap-4">
              <h2 id="challenges-heading" className={sectionHeading}>
                What your students do and learn
              </h2>
              <p className="font-body text-[17px] leading-relaxed text-gray-700">
                Students work at a pretend desktop with a browser, a terminal and a few tools.
                Each of the four challenges ends with a flag, a secret code that shows it was
                solved. A tracker on the desktop keeps the flags. Every challenge teaches one
                real-world idea, and the teacher guide gives talking points and fixes for each.
              </p>
            </div>
            <ul className="grid gap-4 sm:grid-cols-2">
              {challenges.map((item) => (
                <li
                  key={item.title}
                  className="flex flex-col gap-2 rounded-card border border-blue-200 bg-white p-6"
                >
                  <span className="font-mono text-[11px] leading-snug font-medium tracking-[0.14em] text-blue-600 uppercase">
                    {item.concept}
                  </span>
                  <h3 className="font-display text-[19px] leading-tight font-bold text-blue-900">
                    {item.title}
                  </h3>
                  <p className="font-body text-[15px] leading-relaxed text-gray-700">{item.body}</p>
                </li>
              ))}
            </ul>
            <p className="max-w-[720px] font-body text-[16px] leading-relaxed text-gray-700">
              We built it with high-school classes in mind, roughly ages 14 to 18. You do not need a
              security background to run it.
            </p>
          </div>
        </section>

        {/* --- Lesson outline ---------------------------------------------- */}
        <section aria-labelledby="outline-heading" className="bg-blue-100 px-6 py-22 md:px-14">
          <div className="mx-auto flex max-w-[1160px] flex-col gap-10">
            <div className="flex max-w-[720px] flex-col gap-4">
              <h2 id="outline-heading" className={sectionHeading}>
                A lesson outline
              </h2>
              <p className="font-body text-[17px] leading-relaxed text-gray-700">
                The guide suggests one session of 45 to 60 minutes. Pairs work best: one student
                drives, one reads the clues, and they swap each challenge. Alone works too if
                everyone has a computer.
              </p>
            </div>
            <ol className="grid gap-6 md:grid-cols-2 lg:grid-cols-5">
              {outline.map((step) => (
                <li key={step.title} className="flex flex-col gap-2">
                  <span className="font-mono text-base leading-none font-medium text-blue-600">
                    {step.time}
                  </span>
                  <h3 className="font-display text-[19px] leading-tight font-semibold text-blue-900">
                    {step.title}
                  </h3>
                  <p className="font-body text-[15px] leading-relaxed text-gray-700">{step.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* --- Needs + safety ---------------------------------------------- */}
        <section className="px-6 py-22 md:px-14">
          <div className="mx-auto grid max-w-[1160px] items-start gap-12 md:grid-cols-2 md:gap-16">
            <div className="flex flex-col gap-5">
              <h2 className={sectionHeading}>What you need</h2>
              <p className="font-body text-[17px] leading-relaxed text-gray-700">
                A web browser on each computer, and nothing to install. A projector helps for the
                first demo. Students&rsquo; progress is saved in the browser on their own device, so
                it stays on that computer, and a reset button clears it for the next class.
              </p>
              <p className="font-body text-[17px] leading-relaxed text-gray-700">
                One task, the camera challenge, asks students to look up a device&rsquo;s default
                password with an ordinary web search, so the computers need internet access for
                that step.
              </p>
            </div>
            <div className="flex flex-col gap-5 rounded-card bg-blue-900 p-7 md:p-9">
              <h2 className="font-display text-[clamp(26px,2.8vw,34px)] leading-[1.1] font-bold tracking-[-0.02em] text-white">
                Everything is simulated
              </h2>
              <p className="font-body text-[17px] leading-relaxed text-blue-100">
                CyberDesk contacts no servers. No real system is contacted
                and nothing real is touched. The guide includes a short statement to read to the
                class: these techniques are only for systems you are authorised to test, and using
                them on anyone else&rsquo;s is illegal.
              </p>
            </div>
          </div>
        </section>

        {/* --- Who made it ------------------------------------------------- */}
        <section className="bg-blue-100 px-6 py-22 md:px-14">
          <div className="mx-auto grid max-w-[1160px] items-start gap-8 md:grid-cols-2 md:gap-16">
            <h2 className={sectionHeading}>Made by volunteers, free to use</h2>
            <div className="flex flex-col gap-4">
              <p className="font-body text-[17px] leading-relaxed text-gray-700">
                MaaSec is a non-profit association run by volunteer cybersecurity specialists in
                Maastricht. We made CyberDesk so that any teacher can run a hands-on security lesson
                without a budget or a security background. There is no cost, no licence and no
                account to create.
              </p>
            </div>
          </div>
        </section>

        {/* --- Final calls to action --------------------------------------- */}
        <section className="flex flex-col items-center gap-6 bg-blue-900 px-6 py-20 text-center md:px-14">
          <h2 className="max-w-[720px] font-display text-[clamp(30px,4vw,52px)] leading-[1.1] font-bold tracking-[-0.03em] text-white text-balance">
            Get the teacher guide and answer key
          </h2>
          <p className="max-w-[480px] font-body text-base leading-relaxed text-blue-100">
            Free, and it takes a minute.
          </p>
          <ButtonLink href="#guide" variant="outline" size="lg">
            Send me the teacher guide
          </ButtonLink>
          <p className="max-w-[520px] pt-4 font-body text-[15px] leading-relaxed text-blue-100">
            Teaching in Limburg?{" "}
            <Link
              href="/workshops"
              className="font-semibold text-white underline underline-offset-4 hover:text-blue-100"
            >
              Ask for a guest lesson
            </Link>
            . MaaSec volunteers also give free awareness workshops at schools.
          </p>
        </section>
      </main>
      <Footer />
    </>
  );
}
