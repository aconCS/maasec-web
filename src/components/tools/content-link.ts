import type { PageContent } from "@/components/tools/tool-page";

/** Page text for the link checker and website checker pages (EN, NL). */

export const linkCheckerMeta = {
  en: {
    title: "Link safety checker: is this link a scam?",
    description:
      "Paste a link and see warning signs in its address and domain age. We never open the link. Free, from volunteers; no checker can promise safety.",
    h1: "Link safety checker",
    intro:
      "Got a link in a message and not sure about it? Paste it here. We look at the address itself and at when the domain name was registered, and list any warning signs in plain language. We never open the link.",
  },
  nl: {
    title: "Is deze link veilig? Gratis linkcheck",
    description:
      "Plak een link en zie waarschuwingssignalen in het adres en de leeftijd van de domeinnaam. We openen de link nooit. Gratis, door vrijwilligers.",
    h1: "Is deze link veilig?",
    intro:
      "Een link ontvangen in een bericht en je weet niet of je hem kunt vertrouwen? Plak hem hier. We kijken naar het adres zelf en naar wanneer de domeinnaam is geregistreerd, en noemen waarschuwingssignalen in gewone taal. We openen de link nooit.",
  },
} as const;

export const websiteCheckerMeta = {
  en: {
    title: "Is this website legit? Free website checker",
    description:
      "Not sure about an online shop or website? Check its address and how long ago the domain was registered. Free; we never open the site.",
    h1: "Is this website legit?",
    intro:
      "Before you order from an unknown online shop or log in somewhere new, check the website's address here. We show warning signs in the address and when the domain name was registered. We never open the site, and no checker can promise it is safe.",
  },
  nl: {
    title: "Is deze website betrouwbaar? Gratis check",
    description:
      "Twijfel je over een webwinkel of website? Check het adres en hoe lang de domeinnaam bestaat. Gratis; we openen de site nooit.",
    h1: "Is deze website betrouwbaar?",
    intro:
      "Voordat je bestelt bij een onbekende webwinkel of ergens nieuw inlogt, check je hier het adres van de website. We tonen waarschuwingssignalen in het adres en wanneer de domeinnaam is geregistreerd. We openen de site nooit, en geen enkele checker kan beloven dat een site veilig is.",
  },
} as const;

export const linkCheckerContent: Record<"en" | "nl", PageContent> = {
  en: {
    sections: [
      {
        heading: "What we check, and what we never do",
        paragraphs: [
          "We never open the link. A checker that visits a suspicious page can itself be tracked or tricked, and we have no need to: a lot can be read from the address alone. We look at the text of the link, and we ask the public registration record of the domain name (a system called RDAP) when it was registered. Nothing is stored beyond a short cache, so a repeated check is quick.",
          "The signals we look for include:",
        ],
        list: [
          "A domain name registered only days or weeks ago. Many scam sites are short-lived.",
          "No HTTPS, which means the connection is not encrypted.",
          "Link shorteners, which hide where a link really leads.",
          "A raw number address (an IP address) instead of a name.",
          "An @ sign in the address, which can make the real destination look like something else.",
          "Very long chains of subdomains, or a well-known brand name placed in front of an unrelated domain.",
          "Letters that look alike or special encoded characters (addresses starting with xn--) that imitate a real name.",
          "Unusual endings that are heavily used for throwaway sites.",
        ],
      },
      {
        heading: "How to read the result",
        paragraphs: [
          "The result is one of three lines: a number of warning signs, a few things to be careful about, or no known problems found. We never say a link is safe. A brand-new scam may have no warning signs yet, and an old, legitimate website can be hacked and used to send visitors elsewhere. A domain being new is a reason for caution, not proof of a scam: honest businesses start somewhere too.",
          "If the result worries you, follow the three steps shown under it. In short: do not enter passwords or payment details, do not reply to the message, and reach the organisation through an address you type yourself.",
        ],
      },
      {
        heading: "What to do if you already clicked",
        paragraphs: [
          "Opening a link is usually harmless on an up-to-date phone or computer. The risk is in what you do next. If you typed a password, change it right away on the real website and anywhere else you used it. If you shared bank or card details, call your bank using the number on your card. Keep the message and report it as a scam using the button below.",
        ],
      },
    ],
    faq: [
      {
        q: "Does MaaSec open or store the link I check?",
        a: "No. We never open it. We only read its address and the public registration record of the domain name, and keep a short-lived cache so that repeated checks are fast.",
      },
      {
        q: "The result says no known problems. Can I trust the link?",
        a: "Not automatically. It means we found nothing wrong in what we can see from the address and registration record. If a message is urgent or asks for money or a password, check with the sender another way.",
      },
      {
        q: "Can I check a QR code?",
        a: "Yes. Scan it with your camera without opening the page, copy the address your phone shows, and paste it here.",
      },
      {
        q: "Where can I learn more?",
        a: "Our free guide explains how to check a link by hand, step by step.",
      },
    ],
  },
  nl: {
    sections: [
      {
        heading: "Wat we controleren, en wat we nooit doen",
        paragraphs: [
          "We openen de link nooit. Een checker die een verdachte pagina bezoekt, kan zelf gevolgd of misleid worden, en dat is ook niet nodig: uit het adres alleen is al veel af te lezen. We kijken naar de tekst van de link en vragen in het openbare registratiegegeven van de domeinnaam (een systeem dat RDAP heet) wanneer die is geregistreerd. Er wordt niets bewaard behalve een korte cache, zodat een herhaalde check snel gaat.",
          "Dit zijn signalen waarop we letten:",
        ],
        list: [
          "Een domeinnaam die pas dagen of weken geleden is geregistreerd. Veel oplichterssites bestaan maar kort.",
          "Geen HTTPS, wat betekent dat de verbinding niet versleuteld is.",
          "Linkverkorters, die verbergen waar een link echt heen leidt.",
          "Een kaal nummeradres (een IP-adres) in plaats van een naam.",
          "Een @-teken in het adres, waardoor de echte bestemming op iets anders kan lijken.",
          "Heel lange reeksen subdomeinen, of een bekende merknaam vóór een niet-gerelateerd domein.",
          "Letters die op elkaar lijken of speciale gecodeerde tekens (adressen die beginnen met xn--) die een echte naam nabootsen.",
          "Ongebruikelijke domeinextensies die veel voor wegwerpsites worden gebruikt.",
        ],
      },
      {
        heading: "Zo lees je het resultaat",
        paragraphs: [
          "Het resultaat is een van drie regels: een aantal waarschuwingssignalen, een paar dingen om voorzichtig mee te zijn, of geen bekende problemen gevonden. We zeggen nooit dat een link veilig is. Splinternieuwe oplichting heeft misschien nog geen waarschuwingssignalen, en een oude, echte website kan gehackt zijn en bezoekers naar elders sturen. Een nieuwe domeinnaam is een reden voor voorzichtigheid, geen bewijs van oplichting: ook eerlijke bedrijven beginnen ergens.",
          "Maakt het resultaat je ongerust, volg dan de drie stappen eronder. Kort gezegd: vul geen wachtwoorden of betaalgegevens in, reageer niet op het bericht en benader de organisatie via een adres dat je zelf typt.",
        ],
      },
      {
        heading: "Wat als je al hebt geklikt?",
        paragraphs: [
          "Een link openen is op een bijgewerkte telefoon of computer meestal onschuldig. Het risico zit in wat je daarna doet. Heb je een wachtwoord ingetypt, wijzig het dan meteen op de echte website en overal waar je het nog meer gebruikt. Heb je bank- of kaartgegevens gedeeld, bel dan je bank via het nummer op je pas. Bewaar het bericht en meld het als oplichting met de knop hieronder.",
        ],
      },
    ],
    faq: [
      {
        q: "Opent of bewaart MaaSec de link die ik controleer?",
        a: "Nee. We openen hem nooit. We lezen alleen het adres en het openbare registratiegegeven van de domeinnaam, en houden een kortstondige cache bij zodat herhaalde checks snel zijn.",
      },
      {
        q: "Er staat geen bekend probleem. Kan ik de link vertrouwen?",
        a: "Niet automatisch. Het betekent dat we niets verkeerds vonden in wat we kunnen zien aan het adres en het registratiegegeven. Is een bericht dringend of vraagt het om geld of een wachtwoord, check het dan via een ander kanaal bij de afzender.",
      },
      {
        q: "Kan ik een QR-code controleren?",
        a: "Ja. Scan hem met je camera zonder de pagina te openen, kopieer het adres dat je telefoon toont en plak het hier.",
      },
      {
        q: "Waar kan ik meer lezen?",
        a: "Onze gratis gids (in het Engels) legt stap voor stap uit hoe je een link met de hand controleert.",
      },
    ],
  },
};

export const websiteCheckerContent: Record<"en" | "nl", PageContent> = {
  en: {
    sections: [
      {
        heading: "What this checker looks at",
        paragraphs: [
          "We look at two things, and we never open the website. First, the address itself: the way it is written, whether it uses HTTPS, whether it hides behind a shortener or a number, and whether it imitates a well-known name. Second, the public registration record of the domain name, which shows when it was registered. A shop whose name was registered nine days ago is a very different proposition from one that has existed for ten years.",
          "Nothing is stored beyond a short cache. We cannot see the content of the site, its prices, its reviews or whether it ever delivers what you pay for.",
        ],
      },
      {
        heading: "Signs an online shop may be fake",
        paragraphs: ["The checker covers the address. These other signs you can see yourself:"],
        list: [
          "Prices far below every other shop for the same product.",
          "No clear company name, address or chamber of commerce number, or details that do not match.",
          "Only unusual ways to pay, such as bank transfer to a private account, gift cards or cryptocurrency.",
          "Pressure to decide now: countdown timers, claims of last items in stock.",
          "Spelling mistakes, odd translations and product photos copied from elsewhere.",
          "Reviews that are all glowing and all alike. Reviews can be faked, and so can the badges and logos of trust marks.",
        ],
      },
      {
        heading: "Safer ways to shop and sign in",
        paragraphs: [
          "Pay by a method that lets you dispute the charge, such as a credit card or a trusted payment provider, rather than a direct bank transfer. For accounts that matter, type the address yourself instead of following a link from a message. If you cannot decide, search for the shop's name together with the word reviews or scam, and read what independent people write. If a result from this tool, or your own feeling, says be careful, trust that and walk away.",
        ],
      },
    ],
    faq: [
      {
        q: "A new website is not automatically a scam, is it?",
        a: "No. Every honest business starts new. A recent registration is a reason to look more carefully, not a verdict.",
      },
      {
        q: "The checker found nothing. Can I order?",
        a: "That is your decision. No known problems found does not mean safe; it only means nothing stood out in the address and registration record. Look at the other signs above as well.",
      },
      {
        q: "Do you open the website or store my search?",
        a: "No. We never open the site. We only read the address and the public registration record, and keep a short cache.",
      },
      {
        q: "I already paid a shop I now doubt.",
        a: "Contact your bank or card provider as soon as you can and ask what they can do. Keep screenshots of the order and the website.",
      },
    ],
  },
  nl: {
    sections: [
      {
        heading: "Waar deze checker naar kijkt",
        paragraphs: [
          "We kijken naar twee dingen en openen de website nooit. Ten eerste het adres zelf: hoe het is geschreven, of het HTTPS gebruikt, of het zich achter een verkorter of een nummer verschuilt en of het een bekende naam nabootst. Ten tweede het openbare registratiegegeven van de domeinnaam, dat laat zien wanneer die is geregistreerd. Een winkel waarvan de naam negen dagen geleden is geregistreerd, is heel iets anders dan een winkel die al tien jaar bestaat.",
          "Er wordt niets bewaard behalve een korte cache. We kunnen de inhoud van de site niet zien, ook niet de prijzen, de reviews of of er ooit geleverd wordt wat je betaalt.",
        ],
      },
      {
        heading: "Tekenen dat een webwinkel nep kan zijn",
        paragraphs: ["De checker kijkt naar het adres. Deze andere tekenen kun je zelf zien:"],
        list: [
          "Prijzen ver onder die van alle andere winkels voor hetzelfde product.",
          "Geen duidelijke bedrijfsnaam, adres of KvK-nummer, of gegevens die niet kloppen.",
          "Alleen ongebruikelijke betaalmethoden, zoals overboeken naar een privérekening, cadeaukaarten of cryptovaluta.",
          "Druk om nu te beslissen: aftellers en meldingen dat de laatste exemplaren op zijn.",
          "Spelfouten, vreemde vertalingen en productfoto's die ergens anders vandaan zijn gehaald.",
          "Reviews die allemaal lovend en allemaal hetzelfde zijn. Reviews kunnen vals zijn, net als keurmerken en logo's.",
        ],
      },
      {
        heading: "Veiliger winkelen en inloggen",
        paragraphs: [
          "Betaal met een methode waarmee je een afschrijving kunt betwisten, zoals een creditcard of een betrouwbare betaaldienst, in plaats van een directe bankoverschrijving. Typ voor belangrijke accounts het adres zelf in in plaats van een link uit een bericht te volgen. Kom je er niet uit? Zoek dan op de naam van de winkel samen met het woord reviews of oplichting en lees wat onafhankelijke mensen schrijven. Zegt een resultaat van deze tool of je eigen gevoel dat je op moet passen, vertrouw daar dan op en haak af.",
        ],
      },
    ],
    faq: [
      {
        q: "Een nieuwe website is toch niet meteen oplichting?",
        a: "Nee. Elk eerlijk bedrijf begint nieuw. Een recente registratie is een reden om beter te kijken, geen oordeel.",
      },
      {
        q: "De checker vond niets. Kan ik bestellen?",
        a: "Dat is aan jou. Geen bekende problemen gevonden betekent niet veilig; het betekent alleen dat er niets opviel aan het adres en het registratiegegeven. Kijk ook naar de andere tekenen hierboven.",
      },
      {
        q: "Openen jullie de website of bewaren jullie mijn zoekopdracht?",
        a: "Nee. We openen de site nooit. We lezen alleen het adres en het openbare registratiegegeven en houden een korte cache bij.",
      },
      {
        q: "Ik heb al betaald bij een winkel waar ik nu aan twijfel.",
        a: "Neem zo snel mogelijk contact op met je bank of kaartuitgever en vraag wat zij kunnen doen. Bewaar schermafbeeldingen van de bestelling en de website.",
      },
    ],
  },
};
