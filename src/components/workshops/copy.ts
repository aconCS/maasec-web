/**
 * Text for the free security awareness workshop pages: /workshops (English)
 * and /workshops/nl (Dutch), plus their thanks pages.
 *
 * Wording rules: the workshop is free and given by volunteer cybersecurity
 * specialists. Never promise a fixed duration, a certificate or a date; length
 * and content are agreed with the organisation beforehand.
 */

export const workshopLangs = ["en", "nl"] as const;
export type WorkshopLang = (typeof workshopLangs)[number];

export const workshopPaths = {
  landing: { en: "/workshops", nl: "/workshops/nl" },
  thanks: { en: "/workshops/thanks", nl: "/workshops/nl/bedankt" },
} as const;

/** Values sent to the Worker are the English labels; only the shown labels are translated. */
export const orgTypes = [
  { id: "small-business", value: "Small business" },
  { id: "non-profit", value: "Non-profit" },
  { id: "school", value: "School" },
  { id: "association", value: "Association" },
  { id: "other", value: "Other" },
] as const;
export type OrgTypeId = (typeof orgTypes)[number]["id"];

type Item = { title: string; body: string };

export type WorkshopCopy = {
  meta: { title: string; description: string };
  hero: { eyebrow: string; title: string; intro: string; points: string[] };
  formCard: { title: string; intro: string };
  form: {
    name: string;
    email: string;
    organisation: string;
    orgType: string;
    orgTypes: Record<OrgTypeId, string>;
    choose: string;
    groupSize: string;
    format: string;
    formatNone: string;
    formatInPerson: string;
    formatOnline: string;
    location: string;
    message: string;
    optional: string;
    submit: string;
    sending: string;
    sendError: string;
    networkError: string;
    privacyNote: string;
    privacyLink: string;
    doneTitle: string;
    doneBody: string;
    mailtoSubject: string;
    mailtoBefore: string;
    mailtoAfter: string;
  };
  topics: { title: string; intro: string; items: Item[]; outro: string };
  who: { title: string; paragraphs: string[] };
  cost: { title: string; body: string };
  steps: { title: string; items: Item[] };
  capacity: { title: string; body: string };
  faq: { title: string; items: { q: string; a: string }[] };
  cta: { title: string; body: string; button: string };
  thanks: {
    metaTitle: string;
    title: string;
    intro: string;
    steps: Item[];
    noReply: [string, string];
    aboutButton: string;
  };
};

export const workshopCopy: Record<WorkshopLang, WorkshopCopy> = {
  en: {
    meta: {
      title: "Free security awareness workshop",
      description:
        "A free security awareness workshop for small organisations, non-profits, schools and associations. In person in Limburg or online in the Netherlands.",
    },
    hero: {
      eyebrow: "For organisations",
      title: "Free security awareness workshop",
      intro:
        "MaaSec offers a free security awareness session for small organisations, non-profits, schools and associations. Our volunteer cybersecurity specialists come to you in Limburg, or join you online anywhere in the Netherlands, and explain in plain language how everyday attacks work and what your team can do about them.",
      points: [
        "Free for your organisation",
        "In person in Limburg, or online in the Netherlands",
        "Given by volunteer cybersecurity specialists",
      ],
    },
    formCard: {
      title: "Request a workshop",
      intro: "Tell us a little about your organisation and what you would like covered.",
    },
    form: {
      name: "Your name",
      email: "Email",
      organisation: "Organisation",
      orgType: "Type of organisation",
      orgTypes: {
        "small-business": "Small business",
        "non-profit": "Non-profit",
        school: "School",
        association: "Association",
        other: "Other",
      },
      choose: "Choose…",
      groupSize: "Group size",
      format: "Preferred format",
      formatNone: "No preference",
      formatInPerson: "In person (Limburg)",
      formatOnline: "Online",
      location: "Location",
      message: "Anything we should know?",
      optional: "(optional)",
      submit: "Request a workshop",
      sending: "Sending…",
      sendError: "We couldn't send that. Try again in a moment.",
      networkError: "Network error. Try again?",
      privacyNote: "We use your details only to answer your request. See our",
      privacyLink: "privacy page",
      doneTitle: "Thanks.",
      doneBody: "We have your request and will reply by email.",
      mailtoSubject: "Security awareness workshop",
      mailtoBefore: "Email",
      mailtoAfter: "with a few lines about your organisation and we will get back to you.",
    },
    topics: {
      title: "What we cover",
      intro:
        "Most security incidents at small organisations start on an ordinary day: a message that looks real, a password used twice, a link clicked in a hurry. We focus on those.",
      items: [
        {
          title: "Phishing",
          body: "How fake emails, texts and calls try to trick people, and the signs that give them away.",
        },
        {
          title: "Passwords",
          body: "Why reusing a password is the real problem, what a password manager does, and how a second step at login helps.",
        },
        {
          title: "Safe links",
          body: "How to check where a link really goes before you click, and why a familiar-looking address is not proof.",
        },
        {
          title: "When something goes wrong",
          body: "Who to tell, what to do in the first minutes, and why reporting early matters more than being embarrassed.",
        },
      ],
      outro:
        "Length and content are agreed with your organisation beforehand, so the session fits your people and the tools you actually use.",
    },
    who: {
      title: "Who it is for",
      paragraphs: [
        "Small businesses, non-profits, schools and associations that have no security team and no budget for training. We come to you in person anywhere in Limburg, or give the session online to any organisation in the Netherlands.",
        "MaaSec is a non-profit association of volunteers from Maastricht. Small organisations face the same attacks as large ones, but they rarely have anyone to turn to.",
      ],
    },
    cost: {
      title: "What it costs",
      body: "Nothing. The workshop is free for your organisation. MaaSec is run by volunteers and does not charge for it.",
    },
    steps: {
      title: "How it works",
      items: [
        {
          title: "Send your request",
          body: "Fill in the form. A few lines about your organisation is enough.",
        },
        {
          title: "We agree the details",
          body: "A volunteer contacts you by email to agree the format, length and content.",
        },
        {
          title: "We schedule it",
          body: "In order of request, as our volunteers have time. We cannot promise a date.",
        },
      ],
    },
    capacity: {
      title: "A word on timing",
      body: "We are volunteers with limited time. We schedule in order of request and cannot promise a date. If you have a deadline, put it in your message and we will tell you honestly whether we can make it.",
    },
    faq: {
      title: "Questions",
      items: [
        {
          q: "Does it really cost nothing?",
          a: "Yes. The workshop is free for your organisation.",
        },
        {
          q: "Where does it take place?",
          a: "In person at your location in Limburg, or online. Online sessions are open to organisations anywhere in the Netherlands.",
        },
        {
          q: "How long does it take, and how many people can join?",
          a: "Length, content and group size are agreed with your organisation beforehand. Tell us roughly how many people you have in the form.",
        },
        {
          q: "Do we need to know anything about security?",
          a: "No. We use plain language and examples from everyday work.",
        },
        {
          q: "Can we choose the date?",
          a: "Tell us your preferred timing in the message. We schedule in order of request, so we cannot promise a date.",
        },
        {
          q: "What happens to the details I send?",
          a: "We use them to answer your request and plan the session. Our privacy page has the details.",
        },
      ],
    },
    cta: {
      title: "Want a workshop for your team?",
      body: "It is free, and a few lines are enough to start.",
      button: "Request a workshop",
    },
    thanks: {
      metaTitle: "Workshop request received",
      title: "Thanks. We have your request.",
      intro: "A MaaSec volunteer will read it and reply by email.",
      steps: [
        {
          title: "We read your request",
          body: "A volunteer looks at what you told us about your organisation.",
        },
        {
          title: "We get in touch",
          body: "We write to you to agree the format, length and content of the session.",
        },
        {
          title: "We schedule it",
          body: "We schedule workshops in order of request and cannot promise a date.",
        },
      ],
      noReply: ["Want to add something? Email", "."],
      aboutButton: "About MaaSec",
    },
  },

  nl: {
    meta: {
      title: "Gratis workshop security awareness",
      description:
        "Een gratis workshop security awareness voor kleine organisaties, non-profits, scholen en verenigingen. Op locatie in Limburg of online in Nederland.",
    },
    hero: {
      eyebrow: "Voor organisaties",
      title: "Gratis workshop security awareness",
      intro:
        "MaaSec geeft een gratis workshop security awareness voor kleine organisaties, non-profits, scholen en verenigingen. Onze vrijwillige cybersecurityspecialisten komen naar je toe in Limburg, of sluiten online aan waar je ook zit in Nederland. In gewone taal leggen ze uit hoe alledaagse aanvallen werken en wat jouw team ertegen kan doen.",
      points: [
        "Gratis voor jouw organisatie",
        "Op locatie in Limburg, of online in Nederland",
        "Gegeven door vrijwillige cybersecurityspecialisten",
      ],
    },
    formCard: {
      title: "Vraag een workshop aan",
      intro: "Vertel kort iets over je organisatie en wat je graag behandeld wilt zien.",
    },
    form: {
      name: "Je naam",
      email: "E-mailadres",
      organisation: "Organisatie",
      orgType: "Soort organisatie",
      orgTypes: {
        "small-business": "Klein bedrijf",
        "non-profit": "Non-profit",
        school: "School",
        association: "Vereniging",
        other: "Anders",
      },
      choose: "Kies…",
      groupSize: "Groepsgrootte",
      format: "Voorkeur voor vorm",
      formatNone: "Geen voorkeur",
      formatInPerson: "Op locatie (Limburg)",
      formatOnline: "Online",
      location: "Plaats",
      message: "Is er iets dat we moeten weten?",
      optional: "(optioneel)",
      submit: "Vraag een workshop aan",
      sending: "Versturen…",
      sendError: "Dat is niet gelukt. Probeer het zo nog eens.",
      networkError: "Netwerkfout. Probeer het nog eens?",
      privacyNote: "We gebruiken je gegevens alleen om je aanvraag te beantwoorden. Zie onze",
      privacyLink: "privacypagina",
      doneTitle: "Bedankt.",
      doneBody: "We hebben je aanvraag ontvangen en antwoorden per e-mail.",
      mailtoSubject: "Workshop security awareness",
      mailtoBefore: "Mail naar",
      mailtoAfter: "met een paar regels over je organisatie, dan nemen we contact met je op.",
    },
    topics: {
      title: "Wat we behandelen",
      intro:
        "De meeste beveiligingsincidenten bij kleine organisaties beginnen op een gewone dag: een bericht dat echt lijkt, een wachtwoord dat twee keer wordt gebruikt, een link waarop snel wordt geklikt. Daar richten we ons op.",
      items: [
        {
          title: "Phishing",
          body: "Hoe nepmails, sms'jes en telefoontjes mensen proberen te misleiden, en aan welke signalen je ze herkent.",
        },
        {
          title: "Wachtwoorden",
          body: "Waarom hergebruik het echte probleem is, wat een wachtwoordmanager doet en hoe een tweede stap bij het inloggen helpt.",
        },
        {
          title: "Veilige links",
          body: "Hoe je controleert waar een link echt naartoe gaat voordat je klikt, en waarom een bekend ogend adres geen bewijs is.",
        },
        {
          title: "Als er iets misgaat",
          body: "Wie je inlicht, wat je in de eerste minuten doet en waarom snel melden belangrijker is dan je schamen.",
        },
      ],
      outro:
        "Duur en inhoud stemmen we vooraf met je organisatie af, zodat de workshop past bij jouw mensen en de hulpmiddelen die jullie echt gebruiken.",
    },
    who: {
      title: "Voor wie",
      paragraphs: [
        "Voor kleine bedrijven, non-profits, scholen en verenigingen zonder beveiligingsteam en zonder budget voor training. We komen op locatie overal in Limburg, of geven de workshop online aan elke organisatie in Nederland.",
        "MaaSec is een non-profitvereniging van vrijwilligers uit Maastricht. Kleine organisaties krijgen met dezelfde aanvallen te maken als grote, maar hebben zelden iemand om op terug te vallen.",
      ],
    },
    cost: {
      title: "Wat het kost",
      body: "Niets. De workshop is gratis voor je organisatie. MaaSec draait op vrijwilligers en vraagt er geen geld voor.",
    },
    steps: {
      title: "Zo werkt het",
      items: [
        {
          title: "Stuur je aanvraag",
          body: "Vul het formulier in. Een paar regels over je organisatie is genoeg.",
        },
        {
          title: "We stemmen de details af",
          body: "Een vrijwilliger neemt per e-mail contact met je op om vorm, duur en inhoud af te spreken.",
        },
        {
          title: "We plannen de workshop",
          body: "In volgorde van aanvraag, zodra onze vrijwilligers tijd hebben. We kunnen geen datum beloven.",
        },
      ],
    },
    capacity: {
      title: "Een woord over de planning",
      body: "We zijn vrijwilligers met beperkte tijd. We plannen in volgorde van aanvraag en kunnen geen datum beloven. Heb je een deadline, zet die dan in je bericht. We zeggen eerlijk of het kan lukken.",
    },
    faq: {
      title: "Vragen",
      items: [
        {
          q: "Kost het echt niets?",
          a: "Ja. De workshop is gratis voor je organisatie.",
        },
        {
          q: "Waar vindt de workshop plaats?",
          a: "Op locatie bij jullie in Limburg, of online. Online kan elke organisatie in Nederland meedoen.",
        },
        {
          q: "Hoe lang duurt het en hoeveel mensen kunnen meedoen?",
          a: "Duur, inhoud en groepsgrootte stemmen we vooraf met je organisatie af. Geef in het formulier aan hoeveel mensen jullie ongeveer zijn.",
        },
        {
          q: "Moeten we iets van security weten?",
          a: "Nee. We gebruiken gewone taal en voorbeelden uit het dagelijks werk.",
        },
        {
          q: "Kunnen we de datum kiezen?",
          a: "Laat in je bericht weten wanneer het jullie uitkomt. We plannen in volgorde van aanvraag, dus we kunnen geen datum beloven.",
        },
        {
          q: "Wat gebeurt er met de gegevens die ik opstuur?",
          a: "We gebruiken ze om je aanvraag te beantwoorden en de workshop voor te bereiden. Op onze privacypagina staat meer.",
        },
      ],
    },
    cta: {
      title: "Een workshop voor jouw team?",
      body: "Het is gratis en een paar regels zijn genoeg om te beginnen.",
      button: "Vraag een workshop aan",
    },
    thanks: {
      metaTitle: "Workshopaanvraag ontvangen",
      title: "Bedankt. We hebben je aanvraag.",
      intro: "Een vrijwilliger van MaaSec leest hem en antwoordt per e-mail.",
      steps: [
        {
          title: "We lezen je aanvraag",
          body: "Een vrijwilliger bekijkt wat je ons over je organisatie hebt verteld.",
        },
        {
          title: "We nemen contact op",
          body: "We mailen je om vorm, duur en inhoud van de workshop af te spreken.",
        },
        {
          title: "We plannen de workshop",
          body: "We plannen workshops in volgorde van aanvraag en kunnen geen datum beloven.",
        },
      ],
      noReply: ["Wil je nog iets toevoegen? Mail naar", "."],
      aboutButton: "Over MaaSec",
    },
  },
};
