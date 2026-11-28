import type { Scam, Source } from "@/components/scams/types";

// Elke pagina is geschreven op basis van de officiële pagina's in `sources`
// (geopend en gelezen op 28 november 2026). Cijfers zijn bewust weggelaten.
// De voorbeelden zijn verzonnen: geen echte nummers, geen werkende links.

const src = {
  politieBankTips: {
    label: "Politie: Tips om telefonische helpdeskfraude (bank) te voorkomen",
    href: "https://www.politie.nl/informatie/tips-om-telefonische-helpdeskfraude-bank-te-voorkomen.html",
  },
  politieBankWat: {
    label: "Politie: Wat is telefonische helpdeskfraude (bank)?",
    href: "https://www.politie.nl/informatie/wat-is-telefonische-helpdeskfraude-bank.html",
  },
  politieBankSlachtoffer: {
    label: "Politie: Ik ben slachtoffer van telefonische helpdeskfraude (bank)",
    href: "https://www.politie.nl/informatie/ik-ben-slachtoffer-van-telefonische-helpdeskfraude-bank.html",
  },
  politieBetaalverzoek: {
    label: "Politie en Marktplaats: betaalverzoekfraude",
    href: "https://www.politie.nl/nieuws/2023/februari/3/00-politie-en-marktplaats-bundelen-krachten-betaalverzoekfraude-met-ruim-75-afgenomen.html",
  },
  fhdHelpdesk: {
    label: "Fraudehelpdesk: Ik had contact met een helpdesk",
    href: "https://www.fraudehelpdesk.nl/fraude/ik-heb-contact-gehad-met-een-helpdesk/",
  },
  fhdHandelsplaats: {
    label: "Fraudehelpdesk: Voorkom oplichting via een handelsplaats",
    href: "https://www.fraudehelpdesk.nl/fraude/voorkom-oplichting-via-een-handelsplaats/",
  },
  fhdWhatsapp: {
    label: "Fraudehelpdesk: Ik kreeg een WhatsAppbericht van een bekende",
    href: "https://www.fraudehelpdesk.nl/fraude/ik-krijg-een-whatsapp-bericht-van-een-bekende/",
  },
  fhdValseEmail: {
    label: "Fraudehelpdesk: Valse e-mail melden",
    href: "https://www.fraudehelpdesk.nl/valse-e-mail-melden/",
  },
  fhdCjib: {
    label: "Fraudehelpdesk: Valse boete CJIB",
    href: "https://www.fraudehelpdesk.nl/alert/valse-boete-cjib/",
  },
  fhdCjibNamens: {
    label: "Fraudehelpdesk: Valse boete namens CJIB",
    href: "https://www.fraudehelpdesk.nl/alert/valse-boete-namens-cjib/",
  },
  veiligNepHelpdesks: {
    label: "Veilig Internetten: Wat is helpdeskfraude?",
    href: "https://veiliginternetten.nl/nephelpdesks/",
  },
  veiligHulpvraag: {
    label: "Veilig Internetten: Wat is hulpvraagfraude?",
    href: "https://veiliginternetten.nl/wat-whatsappfraude/",
  },
  veiligTikkie: {
    label: "Veilig Internetten: Wat is Tikkiefraude (betaalverzoekfraude)?",
    href: "https://veiliginternetten.nl/wat-is-tikkiefraude-betaalverzoekfraude/",
  },
  postnlHerkennen: {
    label: "PostNL: Phishing herkennen",
    href: "https://www.postnl.nl/phishing/phishing-herkennen/",
  },
  postnlMelden: {
    label: "PostNL: Phishing melden",
    href: "https://www.postnl.nl/phishing/phishing-melden/",
  },
} satisfies Record<string, Source>;

export const scamsNl: Scam[] = [
  {
    slug: "helpdeskfraude",
    name: "Helpdeskfraude",
    metaTitle: "Helpdeskfraude: is het echt?",
    description:
      "Iemand belt namens een helpdesk en wil op je computer meekijken. Zo werkt helpdeskfraude, zo herken je het en dit doe je als je al hebt meegewerkt.",
    summary: "Een nepmedewerker belt over een virus en wil dat je een programma installeert.",
    answer:
      "**Een helpdesk die jou ongevraagd belt over een virus of storing is oplichting: hang op en installeer niets.**",
    example: [
      "Goedemiddag, u spreekt met de technische dienst. Wij zien dat uw computer is besmet met een virus.",
      "Wilt u een programma downloaden, zodat wij op afstand kunnen meekijken en het voor u oplossen?",
      "Daarna moet u even inloggen op uw bankrekening om de beveiliging te controleren.",
    ],
    howToTell: [
      "Je wordt gebeld terwijl je niets hebt gevraagd. De Fraudehelpdesk zegt: helpdeskmedewerkers bellen niet uit zichzelf.",
      "De beller wil toegang tot je computer, of vraagt je geld over te maken of persoonlijke gegevens te geven.",
      "Je moet een programma downloaden of op een link klikken. Doe dat nooit omdat een onbekende het vraagt.",
      "Wil je contact met een bedrijf, gebruik dan gegevens die je al hebt en niet die van de beller. Let op: zoekresultaten kunnen ook een nephelpdesk laten zien.",
    ],
    steps: [
      "**Verbreek de verbinding.** Zet de computer uit of haal hem van het internet, en bel niet terug.",
      "**Heb je betaald of bankgegevens gegeven?** Bel direct je bank, via een nummer dat je zelf hebt opgezocht of via de bankapp. Daarna neem je contact op met de politie.",
      "**Wil de politie je computer onderzoeken?** Gebruik hem dan niet totdat ze langs zijn geweest.",
      "**Wijzig je wachtwoorden**, vooral die van bank en e-mail, vanaf een ander apparaat. Zet waar het kan tweestapsverificatie aan.",
      "Schrijf op wat je weet: telefoonnummers, namen en wat er gezegd is. Als je het gesprek hebt opgenomen, bewaar de opname.",
      "Scan de computer daarna met een goed virusprogramma. Je kunt ook een ICT-specialist om hulp vragen.",
    ],
    brands: [],
    sources: [src.fhdHelpdesk, src.veiligNepHelpdesks, src.politieBankSlachtoffer, src.fhdValseEmail],
  },
  {
    slug: "bankhelpdeskfraude",
    name: "Bankhelpdeskfraude",
    metaTitle: "Bankhelpdeskfraude: is het echt?",
    description:
      "Een nepmedewerker van je bank belt en zegt dat je geld in gevaar is. Zo werkt bankhelpdeskfraude, zo herken je het en dit doe je als je al hebt betaald.",
    summary: "Een nep-bankmedewerker belt en zegt dat je geld naar een veilige rekening moet.",
    answer:
      "**Een bankmedewerker die belt en zegt dat je geld naar een andere rekening moet, is altijd oplichting: je bank vraagt dat nooit.**",
    example: [
      "Goedemorgen, u spreekt met de afdeling fraudepreventie van uw bank. Er is verdacht geld van uw rekening gegaan.",
      "Uw rekening is gehackt. Maak uw geld nu snel over naar een veilige rekening, dan houden wij het voor u veilig.",
      "Het is dringend en vertrouwelijk, praat er dus met niemand over.",
    ],
    howToTell: [
      "Het nummer op je scherm lijkt van je bank. Volgens de politie kan dit nummer zijn gemanipuleerd. Bel dus niet terug op dat nummer.",
      "Je moet je geld verplaatsen. De politie zegt: je bank vraagt je nooit om je geld naar een andere rekening over te maken. Een zogenaamde veilige rekening bestaat niet.",
      "Het is dringend en je mag er met niemand over praten. Dat is typisch voor oplichters.",
      "Je moet een programma zoals TeamViewer of AnyDesk installeren, of je pincode of inlogcodes geven. Doe niets daarvan.",
      "Sommige banken laten je het gesprek controleren in de app, zoals ABN AMRO (Gesprek Check), ING (Check het gesprek!) en Rabobank (Controleer je gesprek).",
    ],
    steps: [
      "**Hang direct op**, ook als je maar een beetje twijfelt. Zoek zelf het nummer van je bank op en bel dat.",
      "**Heb je al geld overgemaakt of gegevens gegeven?** Bel direct je bank via het zelf opgezochte nummer en vertel wat er is gebeurd.",
      "**Staat de nepmedewerker aan je deur, of is er een afspraak met zo iemand?** Bel dan direct 112.",
      "**Heb je een programma geïnstalleerd?** Laat het pas verwijderen nadat je je inloggegevens veilig hebt gesteld, en wijzig daarna je wachtwoorden op een ander apparaat. De politie vraagt je de computer niet opnieuw te installeren voordat je aangifte hebt gedaan.",
      "**Doe aangifte** bij de politie, online met DigiD of via 0900-8844.",
    ],
    brands: ["ABN AMRO", "ING", "Rabobank"],
    sources: [src.politieBankWat, src.politieBankTips, src.politieBankSlachtoffer, src.veiligNepHelpdesks],
  },
  {
    slug: "betaalverzoek-marktplaats-vinted",
    name: "Nep-betaalverzoek bij Marktplaats of Vinted",
    metaTitle: "Nep-betaalverzoek verkoper: is het echt?",
    description:
      "Een koper stuurt een betaallink of vraagt om 1 cent. Zo werkt betaalverzoekfraude bij Marktplaats en Vinted, en dit doe je als je al hebt geklikt.",
    summary: "Een \"koper\" stuurt een betaallink of vraagt om 1 cent, en loopt zo je bankgegevens binnen.",
    answer:
      "**Een betaallink van een koper is oplichting: klik er niet op, want de link gaat niet naar je bank, Tikkie of iDEAL.**",
    example: [
      "Hoi, ik wil je fiets graag kopen. Ik betaal direct, maar app me even op WhatsApp.",
      "Je moet eerst 1 cent overmaken om te bewijzen dat je rekening klopt. Gebruik deze link:",
      "https://example-betaalverzoek[.]com/ontvang",
    ],
    howToTell: [
      "De koper wil het gesprek verplaatsen naar WhatsApp, e-mail of sms. De Fraudehelpdesk zegt: blijf in de chat van het platform. Daar kan het platform fraude zien.",
      "Je moet een paar cent overmaken om je betrouwbaarheid te \"testen\". Dat is een bekende truc.",
      "De link gaat naar een nepwebsite, vaak een bankomgeving die echt lijkt. Daar kan de oplichter meekijken als je inlogt en betalingen doen vanaf je rekening.",
      "Een echte Tikkie-link begint met tikkie.me. Let op varianten met een kleine verschrijving.",
      "De koper heeft haast, wil met een koerier betalen, of stuurt een screenshot van een overschrijving.",
    ],
    steps: [
      "**Heb je op de link geklikt maar niets ingevuld?** Sluit de pagina en klik niets meer aan.",
      "**Heb je bankgegevens ingevuld?** Neem direct contact op met de bank, en bij Tikkie ook met de helpdesk van Tikkie. De bank probeert dan het geld terug te halen.",
      "**Wijzig je wachtwoorden** als je er ergens een hebt ingevuld, en zet tweestapsverificatie aan.",
      "**Bewaar bewijs**: de chat, de advertentie, bankafschriften en een screenshot van de link.",
      "**Doe aangifte** bij de politie en meld het bij de Fraudehelpdesk.",
    ],
    reportExtra: [
      "**Het platform:** lees ook de hulppagina's van het platform waarop je verkoopt.",
    ],
    brands: ["Marktplaats", "Vinted", "Tikkie", "iDEAL"],
    sources: [src.fhdHandelsplaats, src.veiligTikkie, src.politieBetaalverzoek, src.fhdValseEmail],
  },
  {
    slug: "postnl-sms",
    name: "Nep-sms van PostNL",
    metaTitle: "Nep-sms van PostNL: is het echt?",
    description:
      "Een sms zegt dat je pakket vastzit en vraagt om een kleine betaling via een link. Zo herken je een nep-sms van PostNL en dit doe je als je hebt geklikt.",
    summary: "Een sms zegt dat je pakket wacht en vraagt je via een link iets te betalen.",
    answer:
      "**Een sms die je via een link om betaling vraagt voor een pakket is zeer waarschijnlijk oplichting: PostNL vraagt je nooit om via een betaallink te betalen.**",
    example: [
      "PostNL: uw pakket kon niet worden bezorgd. Betaal 1,95 aan verzendkosten om opnieuw te laten bezorgen.",
      "Doe dit binnen 24 uur: https://example-pakket-betaling[.]com/postnl",
    ],
    howToTell: [
      "Je krijgt een betaalverzoek per link. PostNL vraagt je nooit om via een betaallink te betalen. Open in plaats daarvan de app of de track-and-tracepagina van PostNL.",
      "De link eindigt niet op postnl.nl. Echte PostNL-sites eindigen daarop.",
      "De sms is onpersoonlijk (\"Geachte klant\"), heeft taalfouten of zet je onder druk met \"laatste kans\" of \"direct betalen\".",
      "PostNL vraagt via e-mail of sms niet naar persoonsgegevens en laat je niet via een link je account bijwerken.",
      "Een afzender die er echt uitziet, is geen garantie. Oplichters kunnen de afzender vervalsen.",
    ],
    steps: [
      "**Heb je alleen geklikt?** Controleer je telefoon met een virusscanner. Heb je een app gedownload die je niet kent, verwijder die dan.",
      "**Heb je een wachtwoord ingevuld?** Wijzig het direct, en overal waar je hetzelfde gebruikte.",
      "**Heb je bankgegevens ingevuld of betaald?** Bel direct je bank via de bankapp of het nummer op je pas.",
      "**Heb je schade?** Doe aangifte bij de politie via 0900-8844.",
      "Wil je weten of er echt een pakket onderweg is? Open zelf de app van PostNL of typ het webadres in.",
    ],
    reportExtra: [
      "**PostNL:** stuur het bericht door naar phishing@postnl.nl. Dat staat op de PostNL-pagina over phishing melden.",
    ],
    brands: ["PostNL"],
    sources: [src.postnlHerkennen, src.postnlMelden, src.fhdValseEmail],
  },
  {
    slug: "cjib-boete-sms",
    name: "Nep-boete van het CJIB",
    metaTitle: "Nep-boete CJIB per sms: is het echt?",
    description:
      "Een bericht zegt dat je een boete van het CJIB moet betalen via een link. Zo herken je een nepboete en dit doe je als je al hebt betaald.",
    summary: "Een bericht dreigt met extra kosten en stuurt je naar een betaalpagina voor een \"boete\".",
    answer:
      "**Een bericht dat zegt dat je een boete van het CJIB via een link moet betalen is zeer waarschijnlijk oplichting: betaal niets en klik niet.**",
    example: [
      "CJIB: U heeft een onbetaalde verkeersboete van 189,00. Betaal binnen 24 uur via de link om extra kosten te voorkomen.",
      "https://example-cjib-betalen[.]com/boete",
    ],
    howToTell: [
      "De Fraudehelpdesk beschrijft nepberichten namens het CJIB die zeggen dat je binnen 24 uur of twee dagen moet betalen, anders volgen extra kosten of incassomaatregelen.",
      "Een link vraagt eerst om persoonlijke gegevens en dan om je creditcard (kaartnummer, vervaldatum, CVV).",
      "Soms staat er een onpersoonlijke of vreemde aanhef, zoals je eigen e-mailadres.",
      "Soms wordt beloofd dat je de helft van de boete terugkrijgt als je betaalt. Dat is een waarschuwingsteken.",
      "Soms staat er alleen een bijlage in met betaalinstructies. Zo'n bijlage kan malware bevatten.",
    ],
    steps: [
      "**Klik niet en betaal niets.** Heb je het bericht ontvangen maar niets aangeklikt, ingevuld of betaald, dan loop je volgens de Fraudehelpdesk geen risico.",
      "**Heb je gegevens ingevuld of betaald?** Bel direct je bank. Neem daarna contact op met de Fraudehelpdesk voor advies (088 - 7867372).",
      "**Heb je een bijlage geopend?** Controleer je apparaat met een virusscanner en vraag de Fraudehelpdesk om advies.",
      "**Heb je een wachtwoord ingevuld?** Wijzig het, en overal waar je hetzelfde gebruikte.",
      "Wil je weten of je echt iets open hebt staan? Ga zelf naar de website van het CJIB door het webadres in te typen. Gebruik niet de link in het bericht.",
    ],
    brands: ["CJIB"],
    sources: [src.fhdCjib, src.fhdCjibNamens, src.fhdValseEmail],
  },
  {
    slug: "hoi-mam-whatsapp",
    name: "\"Hoi mam\"-appje",
    metaTitle: "\"Hoi mam\"-appje: is het echt?",
    description:
      "Een appje van een onbekend nummer zegt dat je kind een nieuw nummer heeft en geld nodig heeft. Zo werkt hulpvraagfraude en zo check je het veilig.",
    summary: "Een appje van een nieuw nummer: \"Hoi mam, ik heb een nieuwe telefoon\" met een vraag om geld.",
    answer:
      "**Een appje van een onbekend nummer dat zegt \"Hoi mam, mijn nummer is veranderd\" en om geld vraagt is zeer waarschijnlijk oplichting: bel eerst het oude nummer.**",
    example: [
      "Hoi mam, dit is mijn nieuwe nummer, je kunt het oude weggooien.",
      "Kun je mij even helpen? Ik moet een rekening betalen, maar mijn bankapp werkt niet. Ik betaal het vanavond terug.",
      "Bellen kan niet, mijn telefoon is kapot.",
    ],
    howToTell: [
      "Het bericht komt van een onbekend nummer, maar de profielfoto lijkt van iemand die je kent. Dat is geen bewijs.",
      "De persoon zegt dat het oude nummer niet meer werkt en dat je het mag weggooien.",
      "Na een kort gesprek volgt een vraag om geld, met haast of een probleem dat \"snel opgelost moet worden\".",
      "Het blijft bij tekst. Bellen lukt niet, of het gesprek wordt afgebroken.",
      "Het geld moet naar een andere rekening, of via een betaalverzoek zoals Tikkie.",
    ],
    steps: [
      "**Maak niets over.** Zoek het nummer in je contacten en bel de persoon op dat nummer. De regel is: niet gebeld is geen geld.",
      "**Kun je de persoon niet bereiken?** Maak dan ook geen geld over.",
      "**Heb je al geld overgemaakt?** Neem direct contact op met je bank.",
      "**Meld het nummer** van de afzender bij WhatsApp.",
      "Spreek met je familie af dat je elkaar altijd belt voordat je geld overmaakt na een appje.",
    ],
    brands: ["WhatsApp", "Tikkie"],
    sources: [src.fhdWhatsapp, src.veiligHulpvraag],
  },
];

export function getScamNl(slug: string): Scam | undefined {
  return scamsNl.find((scam) => scam.slug === slug);
}
