import type { PageContent } from "@/components/tools/tool-page";

/** Page text for /tools/website-check (EN, NL) and /tools/email-spoofing-check. */

export const websiteCheckMeta = {
  en: {
    title: "Free website security check",
    description:
      "Check your own website for common security gaps: HTTPS, security headers, cookies and email records. Passive and free, from volunteers.",
    h1: "Free website security check",
    intro:
      "Type the address of your own website and get a grade from A to F plus the three things to look at first. It takes a few seconds, costs nothing and does not touch your site beyond what any visitor does.",
    thanksTitle: "Check your inbox",
  },
  nl: {
    title: "Gratis website veiligheidscheck",
    description:
      "Controleer je eigen website op beveiligingsgaten: HTTPS, beveiligingsheaders, cookies en e-mailrecords. Passief, gratis, door vrijwilligers.",
    h1: "Gratis website veiligheidscheck",
    intro:
      "Typ het adres van je eigen website en krijg een cijfer van A tot F, plus de drie dingen om als eerste te bekijken. Het duurt een paar seconden, kost niets en raakt je site niet meer aan dan elke bezoeker doet.",
    thanksTitle: "Check je inbox",
  },
} as const;

export const websiteCheckContent: Record<"en" | "nl", PageContent> = {
  en: {
    sections: [
      {
        heading: "Exactly what this check looks at",
        paragraphs: [
          "The check is passive. It makes one normal request to your homepage, follows up to three redirects, and does public DNS lookups for your domain. It does not scan ports, guess page names or passwords, try to log in, or send anything that looks like an attack. We ask you to check only a website you own or run.",
          "From that single visit and those DNS answers it looks at:",
        ],
        list: [
          "HTTPS: whether the site loads over an encrypted connection, and whether plain http redirects to it.",
          "Security headers: HSTS, Content-Security-Policy, X-Frame-Options, X-Content-Type-Options and Referrer-Policy. These are instructions your site gives to browsers.",
          "Cookies: whether cookies set on the homepage carry the Secure, HttpOnly and SameSite flags.",
          "Mixed content: whether an HTTPS page still loads parts of itself over plain http.",
          "Version information: whether the server or the page announces exactly which software and version it runs.",
          "Email records: SPF and DMARC, which decide whether others can easily send email in your name.",
        ],
      },
      {
        heading: "What the grade means",
        paragraphs: [
          "Each check adds to or takes from a score between 0 and 100, and the score becomes a grade from A (best) to F. A high grade means these basic settings are in place. It does not mean your website is secure, and a low grade does not mean you have been hacked. It shows where the easy wins are.",
          "The page shows the three findings that matter most. The emailed report lists every check, what it means in plain language and how to fix it, step by step.",
        ],
      },
      {
        heading: "What a free outside check cannot see",
        paragraphs: [
          "Looking at a homepage from outside cannot reveal outdated plugins behind a login, weak passwords, flaws in the way your site handles forms, or whether your backups work. Those need a closer look, which is what our free AI pentest is for. Nothing here is a guarantee that your site is free of problems.",
        ],
      },
    ],
    faq: [
      {
        q: "Is it allowed to check any website?",
        a: "Please only check a website you own or run. The check is passive and only does what a normal visitor does, but testing other people's sites is not what this tool is for.",
      },
      {
        q: "Will the check change or slow down my website?",
        a: "No. It loads your homepage once, the way a browser would, and asks public DNS servers about your domain. Nothing on your site is changed.",
      },
      {
        q: "Why does a site that works fine get a low grade?",
        a: "Most sites work whether or not these protections are on. Missing headers or email records do not break anything, which is why they are so often forgotten. They still make attacks easier.",
      },
      {
        q: "Do I need technical knowledge to use the report?",
        a: "No. Each finding in the report comes with a short explanation and a fix you can hand to whoever manages your website or hosting.",
      },
    ],
  },
  nl: {
    sections: [
      {
        heading: "Wat deze check precies bekijkt",
        paragraphs: [
          "De check is passief. Hij doet één gewoon verzoek naar je homepage, volgt maximaal drie doorverwijzingen en doet openbare DNS-opvragingen voor je domein. Hij scant geen poorten, raadt geen paginanamen of wachtwoorden, probeert niet in te loggen en stuurt niets wat op een aanval lijkt. We vragen je alleen een website te controleren die van jou is of die je beheert.",
          "Op basis van dat ene bezoek en die DNS-antwoorden kijken we naar:",
        ],
        list: [
          "HTTPS: of de site via een versleutelde verbinding laadt, en of gewoon http daarnaar doorverwijst.",
          "Beveiligingsheaders: HSTS, Content-Security-Policy, X-Frame-Options, X-Content-Type-Options en Referrer-Policy. Dat zijn instructies die je site aan browsers geeft.",
          "Cookies: of cookies die de homepage plaatst de vlaggen Secure, HttpOnly en SameSite hebben.",
          "Gemengde inhoud: of een HTTPS-pagina toch onderdelen via gewoon http laadt.",
          "Versie-informatie: of de server of de pagina precies aangeeft welke software en versie draait.",
          "E-mailrecords: SPF en DMARC, die bepalen of anderen eenvoudig e-mail in jouw naam kunnen versturen.",
        ],
      },
      {
        heading: "Wat het cijfer betekent",
        paragraphs: [
          "Elke check telt mee in een score tussen 0 en 100, en die score wordt een cijfer van A (best) tot F. Een hoog cijfer betekent dat deze basisinstellingen op orde zijn. Het betekent niet dat je website veilig is, en een laag cijfer betekent niet dat je gehackt bent. Het laat zien waar de makkelijke winst zit.",
          "De pagina toont de drie belangrijkste bevindingen. Het rapport dat je per e-mail krijgt, bevat elke check, wat die in gewone taal betekent en hoe je het stap voor stap oplost.",
        ],
      },
      {
        heading: "Wat een gratis check van buitenaf niet ziet",
        paragraphs: [
          "Een homepage van buitenaf bekijken laat niet zien of er verouderde plug-ins achter een login staan, of wachtwoorden zwak zijn, of formulieren fouten bevatten, of je back-ups werken. Daarvoor is een grondiger onderzoek nodig, en dat is waar onze gratis AI-pentest voor dient. Niets hier is een garantie dat je site vrij is van problemen.",
        ],
      },
    ],
    faq: [
      {
        q: "Mag ik elke website controleren?",
        a: "Controleer alleen een website die van jou is of die je beheert. De check is passief en doet alleen wat een gewone bezoeker doet, maar de sites van anderen testen is niet waar deze tool voor bedoeld is.",
      },
      {
        q: "Verandert of vertraagt de check mijn website?",
        a: "Nee. De check laadt je homepage één keer, zoals een browser dat doet, en vraagt openbare DNS-servers naar je domein. Er wordt niets op je site veranderd.",
      },
      {
        q: "Waarom krijgt een site die prima werkt toch een laag cijfer?",
        a: "De meeste sites werken ook zonder deze beveiligingen. Ontbrekende headers of e-mailrecords breken niets, en worden daarom vaak vergeten. Ze maken aanvallen wel makkelijker.",
      },
      {
        q: "Heb ik technische kennis nodig om het rapport te gebruiken?",
        a: "Nee. Bij elke bevinding in het rapport staat een korte uitleg en een oplossing die je kunt doorgeven aan degene die je website of hosting beheert.",
      },
    ],
  },
};

export const emailCheckMeta = {
  title: "Can someone send email pretending to be you?",
  description:
    "Free SPF and DMARC check: see whether others can easily send email in your domain's name. Plain-language result from volunteers.",
  h1: "Can someone send email pretending to be you?",
  intro:
    "Type your domain name, the part after the @ in your email address, and see whether SPF and DMARC are set up to stop other people sending email in your name.",
};

export const emailCheckContent: PageContent = {
  sections: [
    {
      heading: "Why email can be faked so easily",
      paragraphs: [
        "Email was designed at a time when everyone on the network was trusted. The sender address you see in a message is just text that the sending server fills in, so a scammer can write your address in the From line without ever having access to your mailbox. Customers, suppliers and colleagues then receive what looks like a message from you, usually asking for a payment or a login.",
        "Two records in your domain's DNS settings let receiving mail servers tell the real thing from a forgery. This tool looks them up. It sends no email and does not touch your mail server.",
      ],
    },
    {
      heading: "SPF and DMARC in plain language",
      paragraphs: [
        "SPF is a public list of the servers that are allowed to send email for your domain, for example your mail provider and your newsletter tool. A receiving server compares the server that delivered a message with that list.",
        "DMARC builds on SPF and a second mechanism called DKIM. It tells receiving servers what to do with a message that claims to come from your domain but does not pass the checks:",
      ],
      list: [
        "none: only report. The forgeries are still delivered. This is a fine first step while you find out which services send mail for you, but it does not stop anyone.",
        "quarantine: treat suspicious messages with suspicion, usually by putting them in spam.",
        "reject: refuse them outright. This gives the strongest protection once you are sure all your legitimate mail passes.",
      ],
    },
    {
      heading: "What this check does and does not tell you",
      paragraphs: [
        "The check reads your SPF and DMARC records from public DNS and shows what it found. Good records make it much harder to forge your domain, but they do not protect you from someone using a lookalike domain such as a slightly different spelling, and they do not stop phishing sent from accounts that were really hacked. Setting them up carefully matters: a wrong SPF record can send your own legitimate email to spam.",
        "The emailed report explains the exact record to add for your situation, step by step.",
      ],
    },
  ],
  faq: [
    {
      q: "I do not know what my domain name is.",
      a: "It is the part of your email address after the @. For anna@example.org the domain is example.org.",
    },
    {
      q: "I use Gmail or Outlook with my own domain. Do I still need this?",
      a: "Yes. Your provider offers the tools, but the SPF and DMARC records live in your domain's DNS settings, and someone has to add them.",
    },
    {
      q: "Does the check send any email to my domain?",
      a: "No. It only reads public DNS records, which anyone can look up.",
    },
    {
      q: "Is a missing record an emergency?",
      a: "Not on its own, but it makes forged email from your domain easier to deliver. It is usually quick to fix, and the report tells you how.",
    },
  ],
};
