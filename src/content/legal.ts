/**
 * Legal documents (English, authoritative).
 * DRAFTS: have these reviewed by a qualified professional before launch,
 * and fill in the business's legal name, address and grievance officer.
 */
export type LegalDoc = { updated: string; sections: { heading: string; body: string[] }[] };

export const privacy: LegalDoc = {
  updated: "16 December 2026",
  sections: [
    {
      heading: "Who we are",
      body: [
        "Wediza is a design studio that creates wedding invitations on behalf of its customers. This policy explains what personal data we collect, why, and how we protect it, in line with India's Digital Personal Data Protection Act, 2023.",
      ],
    },
    {
      heading: "What we collect",
      body: [
        "Details you give us to make your invitation: names of the couple and family members, contact numbers, email, event dates, times and venues, photographs, music preferences and messages.",
        "Guest responses submitted through your invitation website (RSVP), such as name, phone number, number of guests and attendance.",
        "Payment information is processed by Razorpay. We receive confirmation of payment and a reference ID; we do not store card or bank details.",
        "Basic technical data needed to run the service securely, such as IP address and browser type, for rate-limiting and fraud prevention.",
      ],
    },
    {
      heading: "Analytics and cookies",
      body: [
        "On our marketing website (pages such as Home, Designs, Pricing and Contact) we use Google Analytics 4, a service of Google, to understand which pages are useful. It runs only after you choose \"Accept analytics\" in the cookie banner. Until then, and if you choose \"Decline\", no analytics cookies are set and no analytics data is sent.",
        "If you accept, Google Analytics collects: the page address without any query string, the page title, the referring site, approximate location (country/city, derived from your IP address, which Google does not store), device, browser and screen type, and clicks on buttons such as \"Chat on WhatsApp\", plan buttons and design demos. We never send names, phone numbers, email addresses or anything you type. Google signals and ad personalisation are turned off, and advertising cookies are always refused.",
        "Analytics never runs on customer pages: the details form, invitation previews, payment pages, print pages, the admin area, template demos or wedding websites that guests visit.",
        "Cookies: wz_consent (our own; remembers your choice for 1 year), and, only if you accept, _ga and _ga_<id> (Google Analytics; up to 2 years). Analytics data is kept by Google for 14 months, then deleted.",
        "To change your mind, use \"Cookie settings\" at the bottom of any page; choosing Decline removes the Google Analytics cookies. You can also block cookies in your browser or install Google's opt-out add-on (tools.google.com/dlpage/gaoptout).",
      ],
    },
    {
      heading: "How we use it",
      body: [
        "Only to design, deliver, host and support your invitation; to communicate with you about your order; to process payments; and to meet legal obligations. We do not sell personal data or use your photographs for marketing without your written permission.",
      ],
    },
    {
      heading: "Storage and security",
      body: [
        "Photographs and form submissions are stored in private, access-controlled storage. Only our studio can access them. Customer links use unguessable, expiring tokens. Data is encrypted in transit.",
      ],
    },
    {
      heading: "Retention",
      body: [
        "We keep your project data while your invitation is hosted and for up to 12 months afterwards for support, then delete it, unless the law requires us to keep payment records longer.",
      ],
    },
    {
      heading: "Your rights",
      body: [
        "You may ask to access, correct or delete your personal data, or withdraw consent, by contacting us. Your invitation website can be taken offline at your request.",
      ],
    },
    {
      heading: "Contact",
      body: ["For privacy questions or grievances, contact us using the details on our Contact page."],
    },
  ],
};

export const terms: LegalDoc = {
  updated: "2 December 2026",
  sections: [
    {
      heading: "The service",
      body: [
        "Wediza designs and builds digital wedding invitations — websites, PDF Kankotri and animated invitations — on your behalf. Deliverables, revision rounds and hosting duration are as stated in your package or quotation.",
      ],
    },
    {
      heading: "Your content",
      body: [
        "You confirm that you have the right to share the names, photographs, music choices and other content you provide, and that it is accurate. You remain the owner of your content and grant us a licence to use it solely to create and host your invitation.",
      ],
    },
    {
      heading: "Orders and payment",
      body: [
        "Work begins after the advance payment is received. The balance is due after you approve the final design and before final delivery. Prices are in Indian Rupees and include applicable taxes unless the quotation states otherwise.",
      ],
    },
    {
      heading: "Revisions and approval",
      body: [
        "Each package includes a set number of revision rounds. Additional rounds or changes outside the agreed scope may be quoted separately. Corrections of our own errors are always free. Your approval of the final preview confirms that names, dates and details are correct.",
      ],
    },
    {
      heading: "Hosting",
      body: [
        "Invitation websites are hosted for the period stated in your package. We will notify you before any expiry. We may suspend content that is unlawful or violates these terms.",
      ],
    },
    {
      heading: "Our designs",
      body: [
        "Templates, layouts, illustrations and code remain the property of Wediza. Your finished invitation is licensed to you for personal, non-commercial use.",
      ],
    },
    {
      heading: "Copyright and acceptable use",
      body: [
        "All designs, templates, sample invitations, illustrations, animations, text, graphics and source code on this website are the copyrighted work of Wediza and are protected under the Copyright Act, 1957 and applicable international law.",
        "You may not copy, reproduce, download, resell, redistribute, adapt or create derivative works from any part of this website or its designs, whether by hand, screenshot or automated means, without our prior written permission.",
        "Automated access is prohibited. This includes scraping, crawling, data mining, bots, and using our content to train machine-learning or AI models. We may block access and take legal action, including claims for damages, against any infringement.",
        "To report a copy of our work, or to request a licence, write to us using the contact details on this website.",
      ],
    },
    {
      heading: "Liability",
      body: [
        "We take great care with every invitation, but our total liability for any claim is limited to the amount you paid for the order concerned.",
      ],
    },
    {
      heading: "Governing law",
      body: ["These terms are governed by the laws of India."],
    },
  ],
};

export const refund: LegalDoc = {
  updated: "30 November 2026",
  sections: [
    {
      heading: "Before work starts",
      body: ["If you cancel before we begin designing, your advance is refunded in full."],
    },
    {
      heading: "After work starts",
      body: [
        "Because every invitation is custom-made, the advance is non-refundable once design work has begun. If you cancel after receiving a preview, no balance is due.",
      ],
    },
    {
      heading: "Failed or duplicate payments",
      body: [
        "Duplicate charges and failed transactions are refunded to the original payment method once confirmed by our payment provider, usually within 5–7 working days.",
      ],
    },
    {
      heading: "How to request",
      body: ["Contact us with your order details. We respond within two working days."],
    },
  ],
};
