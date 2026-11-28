import type { PageContent } from "@/components/tools/tool-page";

export const passwordMeta = {
  title: "Password strength checker (in your browser)",
  description:
    "Test how strong a password is and whether it appeared in a known data breach. The password stays in your browser. Free, from volunteers.",
  h1: "Password strength checker",
  intro:
    "See how strong a password is, how long it might take to guess, and why. The password never leaves your browser.",
};

export const passwordContent: PageContent = {
  sections: [
    {
      heading: "What makes a password strong",
      paragraphs: [
        "Length and unpredictability matter far more than clever symbols. A password is strong when an attacker has no shortcut: it is not a common password, not built from a dictionary word with a few swaps like @ for a, not a keyboard pattern such as qwerty, and not based on your name, a birthday or anything else in your public profiles.",
        "A passphrase of four or five random, unrelated words is easy for a person to remember and very hard for a computer to guess. A password manager goes one step further: it creates and remembers a long random password for every account, so you only need to remember one strong master password.",
      ],
    },
    {
      heading: "How this checker works",
      paragraphs: [
        "The strength estimate uses zxcvbn, an open-source password strength estimator originally written at Dropbox, here in a TypeScript version. Instead of counting character types, it recognises the patterns people really use: common passwords, names, dates, repeated characters, keyboard walks and substitutions. It then estimates how many guesses an attacker would need. The code is bundled with this site and loaded the first time you click in the field. It runs in your browser, and nothing is sent anywhere as you type.",
        "The time estimates assume particular attack speeds, and real attackers differ, so treat them as a rough guide rather than a promise.",
      ],
    },
    {
      heading: "The breach check, and what leaves your browser",
      paragraphs: [
        "The separate breach button asks whether this exact password appears in the Pwned Passwords collection kept by the service Have I Been Pwned, which holds passwords exposed in earlier data breaches. Your browser computes a SHA-1 hash of the password, a scrambled fingerprint, and sends only its first 5 characters to our server, which asks that service for every hash starting with those 5 characters. The list that comes back is compared with the rest of your hash on your own device. Many unrelated passwords share the same first 5 characters, so neither we nor the service learns which password you checked.",
        "If a password is found, stop using it everywhere. If it is not found, that only means it is not in known breaches. A short, guessable password can still be weak.",
      ],
    },
  ],
  faq: [
    {
      q: "Is it safe to type my real password here?",
      a: "The estimate runs entirely in your browser and the breach check sends only 5 characters of a hash. Even so, a good habit is to test a similar password instead of one you are using right now, and never to type a password into a site you do not trust.",
    },
    {
      q: "My password has symbols and capitals but is rated weak. Why?",
      a: "Common patterns such as a capital first letter, a number or a ! at the end are among the first things attackers try. Length and randomness count for more than symbols.",
    },
    {
      q: "Do I need to change passwords regularly?",
      a: "Change a password when you have a reason to: it was found in a breach, you shared it, or you think someone saw it. Make sure every account has its own password and turn on two-factor authentication where you can.",
    },
    {
      q: "Can you recover or reset a password for me?",
      a: "No. We never help with logging in to anyone's accounts. Use the reset option of the service itself.",
    },
  ],
};

export const passwordTips = [
  "Use a long passphrase of four or five random words, or let a password manager create one for you.",
  "Use a different password for every account, so one leak cannot open the others.",
  "Turn on two-factor authentication for email, banking and anything important.",
];
