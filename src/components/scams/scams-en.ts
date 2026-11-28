import type { Scam, Source } from "@/components/scams/types";

// Every page below was written from the official pages listed in `sources`
// (opened and read on 28 November 2026). Statistics are left out on purpose.
// Examples are invented: no real numbers, no working links.

const src = {
  ftcToll: {
    label: "FTC: Got a text about unpaid tolls? It's probably a scam",
    href: "https://consumer.ftc.gov/consumer-alerts/2025/01/got-text-about-unpaid-tolls-its-probably-scam",
  },
  ftcTollAds: {
    label: "FTC: Paid search ad impersonation",
    href: "https://consumer.ftc.gov/features/paid-search-ad-impersonation",
  },
  ftcTextSpotlight: {
    label: "FTC Data Spotlight: Top text scams of 2024",
    href: "https://www.ftc.gov/news-events/data-visualizations/data-spotlight/2025/04/top-text-scams-2024",
  },
  ftcWhatToDo: {
    label: "FTC: What To Do if You Were Scammed",
    href: "https://consumer.ftc.gov/articles/what-do-if-you-were-scammed",
  },
  ftcPhishing: {
    label: "FTC: How to recognize and avoid phishing scams",
    href: "https://consumer.ftc.gov/articles/how-recognize-and-avoid-phishing-scams",
  },
  ftcUnexpectedText: {
    label: "FTC: Is that unexpected text a scam?",
    href: "https://consumer.ftc.gov/consumer-alerts/2025/04/unexpected-text-scam",
  },
  ftcTechSupport: {
    label: "FTC: How to spot, avoid and report tech support scams",
    href: "https://consumer.ftc.gov/articles/how-spot-avoid-and-report-tech-support-scams",
  },
  ftcJob: {
    label: "FTC: That job offer text is probably a scam",
    href: "https://consumer.ftc.gov/consumer-alerts/2026/04/job-offer-text-probably-scam",
  },
  ftcAmazon: {
    label: "FTC: Did you get a call or text about a suspicious purchase on Amazon?",
    href: "https://consumer.ftc.gov/consumer-alerts/2024/03/did-you-get-call-or-text-about-suspicious-purchase-amazon-its-scam",
  },
  ftcGeekSquad: {
    label: "FTC: How to recognize a fake Geek Squad renewal scam",
    href: "https://consumer.ftc.gov/consumer-alerts/2022/10/how-recognize-fake-geek-squad-renewal-scam",
  },
  ftcBitcoin: {
    label: "FTC: Scam emails demand Bitcoin, threaten blackmail",
    href: "https://consumer.ftc.gov/consumer-alerts/2020/04/scam-emails-demand-bitcoin-threaten-blackmail",
  },
  uspis: {
    label: "U.S. Postal Inspection Service: Smishing and package tracking text scams",
    href: "https://www.uspis.gov/news/scam-article/smishing-package-tracking-text-scams",
  },
  evri: {
    label: "Evri: How to spot and report fraud",
    href: "https://www.evri.com/cyber-security",
  },
  ncscText: {
    label: "NCSC: Report a scam text message",
    href: "https://www.ncsc.gov.uk/collection/phishing-scams/report-scam-text-message",
  },
  ncscEmail: {
    label: "NCSC: Report a suspicious email",
    href: "https://www.ncsc.gov.uk/collection/phishing-scams/report-scam-email",
  },
  ncscSextortion: {
    label: "NCSC: Sextortion emails, how to protect yourself",
    href: "https://www.ncsc.gov.uk/guidance/sextortion-scams-how-to-protect-yourself",
  },
  ofcom: {
    label: "Ofcom: What to do about a scam call, text or message",
    href: "https://www.ofcom.org.uk/phones-and-broadband/scam-calls-and-messages/what-to-do-about-a-scam-call-text-or-message",
  },
  cafcEmergency: {
    label: "Canadian Anti-Fraud Centre: Emergency scams",
    href: "https://antifraudcentre-centreantifraude.ca/scams-fraudes/emergency-urgence-eng.htm",
  },
  googleStorage: {
    label: "Google One Help: Storage across Gmail, Drive and Photos",
    href: "https://support.google.com/googleone/answer/9312312",
  },
} satisfies Record<string, Source>;

export const scamsEn: Scam[] = [
  {
    slug: "unpaid-toll-text",
    name: "Unpaid toll text",
    metaTitle: "Unpaid toll text: is it real?",
    description:
      "A text says you owe an unpaid toll and must pay by link. How the scam works, how to tell, and what to do if you clicked or paid.",
    summary: "A text says you owe a small toll balance and sends you to a payment page.",
    answer:
      "**A surprise text about an unpaid toll is very likely a scam: the link leads to a fake payment page that collects your card details.**",
    example: [
      "Toll Services: Final notice. Your toll balance of $6.99 is unpaid.",
      "Pay today to avoid a $50 late fee:",
      "https://example-toll-payment[.]com/pay",
    ],
    howToTell: [
      "It arrives out of the blue and tells you to click a link to pay a balance.",
      "It rushes you with a deadline and a late fee, so you act before you think.",
      "The link goes to a lookalike site. The FTC says these pages ask for card or bank details and can also collect personal details such as your driver's licence number.",
      "The text may copy the look of a toll program such as E-ZPass, SunPass or FasTrak. Scammers send the same message to very many phones, so it can name a program you have never used.",
      "Scammers also buy search ads that imitate toll payment sites. Scroll past paid results and check you are on the right site.",
    ],
    steps: [
      "**Paid or typed in card or bank details?** Call your bank or card company now, using the number on the back of your card. Report the charge and ask for it to be reversed.",
      "**Gave a Social Security number?** In the US, go to IdentityTheft.gov and follow the steps it gives you.",
      "**Only clicked?** Enter nothing more and close the page. Update your security software and run a scan.",
      "**Typed a password anywhere?** Change it, and change it on any other account that uses the same one. Turn on two-factor authentication.",
      "To check whether you really owe a toll, contact your state's toll agency using a phone number or website you already know is real, not the details in the text.",
    ],
    brands: ["E-ZPass", "SunPass", "FasTrak"],
    sources: [src.ftcToll, src.ftcTollAds, src.ftcTextSpotlight, src.ftcWhatToDo, src.ftcPhishing],
  },
  {
    slug: "package-delivery-text",
    name: "Package delivery text",
    metaTitle: "Package delivery text: is it real?",
    description:
      "A text says a parcel is held and asks for a small fee or your address. How to tell a fake delivery message, and what to do if you clicked.",
    summary: "A text says your parcel is stuck and asks for a small redelivery fee.",
    answer:
      "**A text that says a parcel is held and asks you to click and pay a small fee is very likely a scam, even if you are waiting for a package.**",
    example: [
      "Your parcel could not be delivered because the address is incomplete.",
      "Confirm your address and pay a redelivery fee of 1.99 within 24 hours:",
      "https://example-parcel-redelivery[.]com/track",
    ],
    howToTell: [
      "You never asked for tracking, yet a text arrives about a package. The U.S. Postal Inspection Service says USPS sends tracking texts only after you request them for a specific package, and those texts contain no link.",
      "It asks for a small fee to release or redeliver a parcel. The FTC says fake delivery texts link to a lookalike site and use the small fee to get card details.",
      "Evri says it will never ask you to reschedule a delivery or pay to do so.",
      "The text may name a carrier such as USPS, Royal Mail, Evri or DHL. Scammers copy well-known names.",
    ],
    steps: [
      "**Paid, or typed in card details?** Call your bank or card company now, using the number on the back of your card. Report the payment and ask them to cancel the card.",
      "**Only clicked?** The Postal Inspection Service advises contacting your bank or card company even if you did not enter anything. Clicking can install malware, so update your security software and run a scan.",
      "**Gave a password?** Change it, and change it anywhere else you used it. Turn on two-factor authentication.",
      "To check a real parcel, open the carrier's own website or app by typing the address yourself, and enter your tracking number there.",
    ],
    reportExtra: [
      "**USPS-style texts (US):** email spam@uspis.gov with the text, your name and a screenshot showing the sender's number and the date.",
      "**Evri texts (UK):** send a screenshot to phishing@hermes-europe.co.uk.",
    ],
    brands: ["USPS", "Royal Mail", "Evri", "DHL"],
    sources: [src.uspis, src.ftcTextSpotlight, src.evri, src.ncscText, src.ftcWhatToDo],
  },
  {
    slug: "tech-support-pop-up",
    name: "Tech support pop-up",
    metaTitle: "Tech support pop-up: is it real?",
    description:
      "A pop-up says your computer has a virus and tells you to call a number. Why it is a scam, and what to do if you called, paid or gave access.",
    summary: "A loud pop-up says your computer is infected and tells you to call a number.",
    answer:
      "**A pop-up that says your device is infected and tells you to call a phone number is a scam: real security warnings never ask you to call.**",
    example: [
      "WARNING: VIRUS DETECTED. Your computer is locked.",
      "Do not shut down or restart. Your files and bank details are at risk.",
      "Call Support Now: (000) 000-0000",
    ],
    howToTell: [
      "It looks like a warning from a well-known company and tells you to call a number. The FTC says real security warnings never ask you to call a phone number.",
      "It fills the screen or makes noise to scare you into acting fast.",
      "A caller then says they need remote access to your computer, or asks you to pay for a fix.",
      "The FTC also says legitimate tech companies do not contact you by phone, email or text about a computer problem.",
    ],
    steps: [
      "**Do not call the number.** Close the browser window. If it will not close, restart the device.",
      "**Gave a scammer remote access?** Change your password right away, and change it on any other account that used the same one. Then update your security software, run a scan and delete what it flags.",
      "**Paid?** Check your card or bank account for charges. Report them to your card company or bank and ask for a reversal. If you paid with a gift card, contact the gift card company using the number on the card.",
      "**Gave personal information?** Follow the steps for that on the FTC page \"What To Do if You Were Scammed\" (US).",
      "If you need real help with a computer, contact a company you know and trust, using a number you already have, not one from a search result or a pop-up.",
    ],
    brands: [],
    sources: [src.ftcTechSupport, src.ftcWhatToDo],
  },
  {
    slug: "hi-mum-message",
    name: "\"Hi Mum\" message",
    metaTitle: "\"Hi Mum\" message: is it real?",
    description:
      "A message from a \"new number\" says your child lost their phone and needs money. How the scam works and how to check before you pay.",
    summary: "A message from an unknown number claims to be your child with a new phone.",
    answer:
      "**A message from an unknown number that says \"Hi Mum, I lost my phone\" and asks for money is very likely a scam: call your child on the number you already have before you send anything.**",
    example: [
      "Hi mum, my phone broke and this is my new number. You can delete the old one.",
      "Can you do me a quick favour? I need to pay a bill today but my banking app is locked.",
      "I will pay you back tonight. Please don't call, my phone is dead.",
    ],
    howToTell: [
      "The message comes from a number you do not recognise, and says the old number is gone. The Canadian Anti-Fraud Centre lists a new phone number as a red flag in this kind of emergency scam.",
      "It quickly turns to money and urgency, often with an excuse for why you cannot call.",
      "The CAFC also warns that scammers ask for cash, cryptocurrency or gift cards, and that a demand for secrecy is a warning sign.",
      "The FTC advises not replying to unexpected texts, because replying can lead to a scam.",
    ],
    steps: [
      "**Do not send money yet.** Call or message the person on the number you already have saved, and ask if they really wrote to you. If they do not answer, try another way to reach them or someone close to them.",
      "**Already paid?** Contact your bank straight away, use the number on your card, say it was a scam and ask whether the payment can be stopped.",
      "**Shared a card number or a code?** Ask your bank to block the card or secure the account. Change any password you shared.",
      "Keep screenshots of the chat and the sender's number, then report the number as spam in the app or to your mobile provider.",
      "Agree a family check: if someone asks for money by message, call them first.",
    ],
    brands: [],
    sources: [src.cafcEmergency, src.ftcUnexpectedText, src.ftcWhatToDo],
  },
  {
    slug: "i-have-your-password-email",
    name: "\"I have your password\" email",
    metaTitle: "\"I have your password\" email: is it real?",
    description:
      "An email shows one of your old passwords and threatens to leak a video unless you pay. Why it is a bluff, and what to do about the password.",
    summary: "An email quotes one of your passwords and threatens to share a video unless you pay.",
    answer:
      "**An email that quotes your password and threatens to leak a video unless you pay is a scam: do not pay, and change the password if you still use it.**",
    example: [
      "Subject: Your password is Summer2019!",
      "I know your password. I installed software on your device and recorded you through your camera.",
      "Pay the amount below in cryptocurrency within 48 hours or I will send the video to all your contacts.",
      "Wallet: example-wallet-address[.]invalid",
    ],
    howToTell: [
      "It shows a real password of yours. This usually comes from an old data breach, not from your device. The FTC says the hacking claims are \"all talk\", but the scammer may really have one of your passwords.",
      "It claims a video or a hack that you cannot check, and sets a short deadline.",
      "It demands payment in cryptocurrency. The FTC notes that no legitimate business or government agency demands cryptocurrency.",
      "The UK NCSC says the password is likely taken from an old data breach.",
    ],
    steps: [
      "**Do not pay and do not reply.** Paying will likely lead to more scams, since the sender then knows you respond.",
      "**Change the password** shown in the email, on every site where you used it. Turn on two-factor authentication. You can check whether your email address appears in known breaches at haveibeenpwned.com, which the NCSC recommends.",
      "**Delete the email**, after you report it.",
      "**Already paid?** Tell your bank if you paid by card or transfer. In the UK, report it to the police on 101, as the NCSC advises.",
      "If the message upsets you, talk to someone you trust. In the UK, Victim Support is on 0808 168 9111.",
    ],
    brands: [],
    sources: [src.ftcBitcoin, src.ncscSextortion, src.ncscEmail],
  },
  {
    slug: "bank-fraud-alert-text",
    name: "Bank fraud alert text",
    metaTitle: "Bank fraud alert text: is it real?",
    description:
      "A text says your bank card was used and asks you to reply or call. How the fake fraud department works, and what to do if you replied.",
    summary: "A text claims suspicious activity on your account and sends you to a \"fraud team\".",
    answer:
      "**A text about suspicious activity that asks you to reply, click or call is very likely a scam: contact your bank yourself, through the app or the number on your card.**",
    example: [
      "Fraud Alert: A payment of $912.40 was attempted on your card.",
      "If this was not you, reply NO or call our fraud team at once:",
      "https://example-bank-secure[.]com/verify",
    ],
    howToTell: [
      "It says there is suspicious activity or a large purchase and asks for a reply, a click or a call.",
      "The FTC says that replying to these texts leads to a fake fraud department, which pressures people to move their money to \"keep it safe\". That money goes to the scammers.",
      "Do not move money because a text or a caller says it is at risk. The FTC advises: don't move money to \"protect\" it.",
      "The text may look like it comes from a bank, or from a shop such as Amazon. A text can claim to be from anyone, so do not trust it because of its name.",
    ],
    steps: [
      "**Clicked or called, but gave nothing?** Hang up, close the page, and call your bank on the number on the back of your card.",
      "**Gave card details, a login or a code?** Call your bank now, say it was a scam, and ask them to block the card and secure the account.",
      "**Moved money?** Tell your bank immediately and ask whether the payment can be stopped or reversed.",
      "**Gave a password?** Change it, and change it on any other site where you used it. Turn on two-factor authentication.",
      "To check for a real problem, open your bank's app or type its address yourself, not the link in the text.",
    ],
    brands: ["Amazon"],
    sources: [src.ftcTextSpotlight, src.ftcUnexpectedText, src.ftcAmazon, src.ftcWhatToDo],
  },
  {
    slug: "amazon-suspicious-order-call",
    name: "Amazon suspicious order call",
    metaTitle: "Amazon suspicious order call: is it real?",
    description:
      "A call says there is a suspicious Amazon order on your account and then passes you on. How this scam works and what to do if you shared details.",
    summary: "A caller says a suspicious Amazon purchase needs fixing and passes you to a \"bank\" or \"police\".",
    answer:
      "**A call or text about a suspicious Amazon purchase is very likely a scam: hang up, then check your orders by logging in to the Amazon website or app yourself.**",
    example: [
      "Hello, this is the fraud department. An order of an expensive laptop was placed on your account.",
      "If you did not buy it, press 1 to speak to an agent.",
      "(Later) We are sending you to your bank's security team. Do not tell anyone, because staff may be involved.",
    ],
    howToTell: [
      "The call comes from a number that looks right. The FTC says scammers spoof phone numbers, so do not trust caller ID or what the caller tells you.",
      "The story gets bigger. The FTC says victims may be passed to a fake bank, the \"FTC\" or the police, and be asked for personal details or to move money.",
      "You are told to keep it secret. The FTC says no legitimate party will tell you to keep a problem secret.",
      "You are told to move your savings to a \"safe\" place. The FTC says: don't move money to \"protect\" it.",
    ],
    steps: [
      "**Hang up.** Do not call back the number that called you or any number in a voicemail or text.",
      "**Moved money or gave card details?** Call your bank now, using the number on your card, and ask them to stop the payment and block the card.",
      "**Gave remote access to your device?** Update your security software, run a scan, then change your passwords and turn on two-factor authentication.",
      "**Gave an ID number or document?** In the US, report identity theft at IdentityTheft.gov and consider an extended fraud alert on your credit report.",
      "Check your orders only by logging in to the Amazon website or app yourself.",
    ],
    brands: ["Amazon"],
    sources: [src.ftcAmazon, src.ftcWhatToDo, src.ftcTechSupport],
  },
  {
    slug: "job-offer-text",
    name: "Job offer text",
    metaTitle: "Job offer text: is it real?",
    description:
      "An unexpected text offers easy remote work for good pay. How the task and check scams work, and what to do if you replied or paid.",
    summary: "An unexpected text offers well-paid remote work, then asks you to pay or deposit money.",
    answer:
      "**An unexpected text that offers easy, well-paid remote work is very likely a scam: a real job never asks you to pay money first.**",
    example: [
      "Hello, we found your resume. Part-time online work, 100 to 300 per day, no experience needed.",
      "Reply YES for details. Our manager will contact you on a chat app.",
    ],
    howToTell: [
      "It comes from a stranger and mentions pay but not the work. The FTC says fake recruiters offer vague remote jobs.",
      "It asks you to reply YES or INTERESTED, or to move to a chat app such as WhatsApp or Telegram.",
      "The FTC describes \"task\" jobs, such as boosting ratings, where you are asked to deposit your own money to continue and you never get it back.",
      "You may be sent a check and asked to send money back.",
      "The FTC puts it simply: \"Never pay to get paid or get a job.\"",
    ],
    steps: [
      "**Do not reply**, even to decline. Delete the message and block the number.",
      "**Sent money, crypto or gift cards?** Contact your bank, payment app or the gift card company at once, and report it as a scam.",
      "**Deposited a check and sent money back?** Tell your bank what happened and ask what to do about the check and the money you sent.",
      "**Sent a copy of your ID or bank details?** Ask your bank to watch the account. In the US, see IdentityTheft.gov.",
      "**Gave a password?** Change it and turn on two-factor authentication.",
    ],
    brands: [],
    sources: [src.ftcJob, src.ftcTextSpotlight, src.ftcWhatToDo],
  },
  {
    slug: "storage-full-email",
    name: "Storage full email",
    metaTitle: "Storage full email: is it real?",
    description:
      "An email says your cloud storage is full and your photos will be deleted. How to check your real storage safely, and what to do if you paid.",
    summary: "An email says your photos will be deleted unless you pay to add storage.",
    answer:
      "**An email that says your cloud storage is full and asks you to pay through a link is very likely a scam: check your real storage inside your own account instead.**",
    example: [
      "Subject: Your storage is full: 3 photos will be deleted today",
      "Your cloud account is 100% full. Upgrade now for 0 for the first month:",
      "https://example-cloud-upgrade[.]com/renew",
    ],
    howToTell: [
      "It is unexpected and uses threats, such as photos disappearing today.",
      "It asks you to click a link and enter payment details.",
      "It does not use your name, or it comes from an address that does not match the company.",
      "The FTC advises that if a message might be real, you contact the company using a website or phone number you know is real, not the contact details in the message.",
    ],
    steps: [
      "**Do not click the link.** Type the address of your account yourself, or open the app, and check your storage there. For a Google account, Gmail, Drive and Photos share one storage allowance, which you can see on your Google account's storage page.",
      "**Entered card details?** Call your bank or card company using the number on your card, report it and ask them to block the card.",
      "**Typed your password?** Change it right away and anywhere else you used it. Turn on two-factor authentication.",
      "**Clicked, nothing entered?** Update your security software and run a scan.",
    ],
    brands: [],
    sources: [src.ftcPhishing, src.googleStorage, src.ftcWhatToDo],
  },
  {
    slug: "renewal-invoice-email",
    name: "Renewal invoice email",
    metaTitle: "Renewal invoice email: is it real?",
    description:
      "An email or text says you were charged for a Geek Squad, Norton, McAfee or PayPal renewal and must call to cancel. How the scam works.",
    summary: "A fake invoice says you have been charged for a renewal and tells you to call to cancel.",
    answer:
      "**An invoice for a renewal you never bought that tells you to call a number to cancel is very likely a scam: the number leads to a scammer, not to the company.**",
    example: [
      "Invoice #000000: Your annual protection plan has been renewed. Amount charged: $349.99.",
      "If you did not authorise this charge, call within 24 hours to cancel and get a refund:",
      "(000) 000-0000",
    ],
    howToTell: [
      "It uses the name of a well-known company, for example Geek Squad, Norton, McAfee or PayPal, but the invoice is for something you never ordered.",
      "The FTC describes a message that says you will be charged hundreds of dollars and that you must call within 24 hours to dispute it.",
      "The aim is to get you on the phone. The caller may ask for remote access to your computer, or say you were over-refunded and ask you to pay money back, for example with gift cards.",
      "If you check your card or bank statement, you will not find the charge.",
    ],
    steps: [
      "**Do not call the number** in the message or click anything in it. Check your card and bank statements. If there is no charge, nothing needs cancelling.",
      "**Called and gave remote access?** Update your security software, run a scan, then change your passwords, starting with email and banking, and turn on two-factor authentication.",
      "**Paid, or sent gift cards or money back?** Call your bank or card company now, report it, and ask for a reversal. For gift cards, contact the gift card issuer.",
      "**Gave card or bank details?** Ask your bank to block the card and watch the account.",
      "If you think the invoice might be real, contact the company using a number or website you already know is real.",
    ],
    brands: ["Geek Squad", "Norton", "McAfee", "PayPal"],
    sources: [src.ftcGeekSquad, src.ftcTechSupport, src.ftcWhatToDo],
  },
];

export function getScamEn(slug: string): Scam | undefined {
  return scamsEn.find((scam) => scam.slug === slug);
}
