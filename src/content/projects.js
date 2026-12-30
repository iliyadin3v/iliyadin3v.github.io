// Selected work. On the pass each project is an order ticket on the rail; front of house it is
// an entry on the menu, shown as a working drawing beside the finished screen.
// Status must stay honest: 'Live product', 'Self-initiated concept', 'Concept'.

export const selected = [
  {
    id: 'plater',
    ticket: '002',
    key: '1',
    name: 'Plater',
    summary:
      'A restaurant platform for QR menus, table ordering, kitchen screens and owner reporting, in daily use at pilot venues.',
    role: 'Design Lead & Marketing Specialist, Valora',
    status: 'Live product',
    live: true,
    years: '2024 to now',
    challenge:
      'One system for three users: a guest ordering in under a minute, a waiter reading table state while walking, and an owner checking sales from a laptop.',
    decision:
      'The audit found a hero making five promises at once. The redesign names the category, then shows one order travelling from table to kitchen to waiter.',
    thumb: 'scene-guest',
    drawing: {
      image: 'plater-before-hero',
      label: 'Before',
      alt: 'The old plater.app hero from the UX audit: "Digitize your restaurant." with a food photo, a sample order card and four stats competing for attention.',
    },
    image: 'plater-live-hero',
    // The shipped site is Bulgarian; the caption gives the headline the decision below refers to.
    imageLabel: 'Shipped: plater.bg, in Bulgarian. The headline reads “Restaurant management system”.',
    alt: 'The live plater.bg homepage: the Bulgarian headline "Restaurant management system" next to a kitchen board and two phones showing an order moving from table to kitchen to waiter.',
    viewTransition: 'plater-shot',
    inside: 'Six audit findings, five parts of the page shown before, as proposed and as shipped, and an interactive demo of the order flow.',
    link: { href: '/work/plater/', label: 'Read the case study: audit and redesign' },
  },
  {
    id: 'vault',
    ticket: '003',
    key: '2',
    name: 'Vault',
    summary: 'A personal-finance and crypto wallet designed to feel as calm as an ordinary banking app.',
    role: 'Product designer, solo',
    status: 'Self-initiated concept',
    years: '2025',
    challenge:
      'Make sending crypto safe for people who have never used a crypto app, without slowing down everything else.',
    decision:
      'Extra steps only before actions you can’t undo. Three of five first-time testers completed a send, so I redesigned the confirmation step until all five did.',
    thumb: 'frag-vault',
    drawing: {
      image: 'vault-flow',
      label: 'User flow',
      alt: 'Vault user flow: from sign up or log in to the home page, then branches for investment, spending, pocket, deposit, withdraw and profile settings.',
    },
    image: 'vault-hero',
    imageLabel: 'Track spending',
    alt: 'Vault on a phone lying on concrete: spent $142.57 since 1 July, a spend tracker splitting transfers and financial services, and Round Ups and Weekly Depositer tiles.',
    viewTransition: 'vault-shot',
    link: { href: '/work/vault/', label: 'Read the case study' },
  },
  {
    id: 'aura',
    ticket: '004',
    key: '3',
    name: 'Aura',
    summary: 'A wellbeing app that brings physical, mental and emotional tracking into one home screen.',
    role: 'UI/UX and logo design',
    status: 'Self-initiated concept',
    // Year not confirmed by Iliya; this is the Behance publication year.
    yearLabel: 'Published',
    years: '2024, Behance',
    challenge:
      'Keep mood, sleep and activity tracking in one place without the home screen turning into a dashboard of everything.',
    decision:
      'The home screen asks one question first, "How are you feeling today?", and puts the trackers below it as large tiles.',
    thumb: 'aura-welcome',
    drawing: {
      image: 'aura-ia',
      label: 'Information architecture',
      alt: 'Aura information architecture: log in, home, programs, notifications and profile, with branches for scanning a meal, logging a workout or mood, and workout programs.',
    },
    image: 'aura-life',
    imageLabel: 'Welcome screen',
    alt: 'Over the shoulder at a desk: two hands hold a phone showing the Aura welcome screen with the mint lotus (mockup).',
    viewTransition: 'aura-shot',
    link: { href: '/work/aura/', label: 'Read the case study' },
  },
];

// The rest of the work, newest first. Links go to Behance; `year` is the Behance publication year.
// Apple UX discovery (heuristic audit, self-initiated) is left out until it has a public write-up.
// `status: null` renders a visible "Status to confirm" placeholder until Iliya confirms it.
// Every entry needs an `href`: the list only shows work with a public write-up.
// TripTryst, EVOLVE and Luscious confirmed as work assignments by Iliya on 2026-11-17.
export const archive = [
  { name: 'Nike checkout redesign', type: 'UX project', status: 'Self-initiated', year: '2025', href: 'https://www.behance.net/gallery/231621155/Nike-Checkout-Redesign-Project-UX-Project' },
  { name: 'Amazon customer support access', type: 'UX project', status: 'Self-initiated', year: '2025', href: 'https://www.behance.net/gallery/229917273/Amazon-Customer-Support-Access-UX-Project' },
  { name: 'EVOLVE', type: 'E-bike company, product design', status: 'Work assignment', year: '2025', href: 'https://www.behance.net/gallery/224550275/EVOLVE-Electric-bike-company-Product-Design' },
  { name: 'TripTryst', type: 'Travel booking website', status: 'Work assignment', year: '2024', href: 'https://www.behance.net/gallery/201405955/TripTryst-Booking-Trips-Website-UIUX-Design' },
  { name: 'Luscious', type: 'Recipe website', status: 'Work assignment', year: '2024', href: 'https://www.behance.net/gallery/196061981/Luscious-Food-and-cocktail-recipe-website-design' },
];

// "How I work on Plater": the plan as four straight steps, then the same work as it really went,
// a stop per step with a screen from the work. Every fact is already told elsewhere on the site.
// `crop` is the image's width in its frame and its offset, for a close view of part of a page.
export const platerProcess = {
  ideal: { lead: 'How I work on Plater,', tail: 'in a perfect world' },
  real: { lead: 'How I work on Plater,', tail: 'in the real world' },
  steps: [
    {
      id: 'watch',
      title: 'Watch',
      body: 'See how the restaurant runs today: who takes the order, who cooks it, who carries the plate and who counts the money. Agree on what has to get better and how we’ll know it did.',
      real: {
        title: 'Six problems, one homepage',
        body: 'Two weeks of walking plater.bg turned up six problems, starting with a first screen that made five promises at once. The redesign started from that list.',
        shots: [
          { image: 'plater-photo-audit', alt: 'The old Plater homepage on a laptop: the headline “Digitize your restaurant”, a badge promising a 15-minute start and a free plan, two buttons, a sample order, a QR code and four statistics, all on one screen.', caption: 'The homepage I audited.' },
        ],
      },
    },
    {
      id: 'sketch',
      title: 'Sketch and test',
      body: 'Map the journey, sketch the flow and put rough prototypes in front of owners and waiting staff. Keep changing them until nobody gets stuck.',
      real: {
        title: 'Four screens became two',
        body: 'Eight sessions inside restaurants, with owners and waiting staff, sent the order flow back to the sketch. Taking an order went from four screens to two.',
        shots: [
          { image: 'plater-photo-staff', alt: 'The Plater waiter app on two phones: six tables with a “Take order” button on each free one, and a bill request for table 4 with its items, the total and a “Mark Paid” button.', caption: 'The waiter app: tables, and a table asking for the bill.' },
        ],
      },
    },
    {
      id: 'system',
      title: 'Design the system',
      body: 'Design every screen on one system: 40+ components with tokens, light and dark themes and a theme for each venue, so the developer builds straight from Figma.',
      real: {
        title: 'Not what I proposed',
        body: 'What shipped isn’t exactly what I designed. The live homepage went further than my proposal, and the contact form shipped simpler.',
        shots: [
          { image: 'plater-proposal-contact', fit: 'crop', crop: ['235.6%', '-50.1%', '-6.8%'], alt: 'Proposed contact form: two tabs, Getting started and Custom build, name, restaurant and email fields, dropdowns for venue type, locations and delivery, and a message.', caption: 'The contact form I proposed.' },
          { image: 'plater-live-contact-en', fit: 'crop', crop: ['230.4%', '-43.6%', '-1.5%'], alt: 'Shipped contact form: name, email, an optional venue name, a message and one send button.', caption: 'The one that shipped.' },
        ],
      },
    },
    {
      id: 'check',
      title: 'Check, then repeat',
      body: 'Review each build against the designs before it reaches a pilot venue. Watch how it’s used, fix what we got wrong, then start the next round.',
      real: {
        title: 'Every two weeks, again',
        body: 'Plater releases every two weeks, so the checking never really ends. I review each build before it reaches pilot venues, including a 100-table restaurant.',
        shots: [
          { image: 'plater-photo-guest', alt: 'The Plater guest menu on two phones: a list of three pizzas with photos and prices, then the Margherita opened, with its size and dough options and an “Add to Order” button.', caption: 'The guest menu, and a dish ready to order.' },
        ],
      },
    },
  ],
  start: 'June 2024',
  end: 'Live at pilot venues',
  story:
    'Plater rarely follows the plan above. With a team of three and a release every two weeks, steps get swapped, squeezed or done twice, and that’s fine. The one thing I never skip is putting something in front of the people who will use it. I understand a problem best when I can watch someone try it.',
  stance: {
    text: 'If you need the whole product designed, built with the developers and checked where people use it,',
    link: 'let’s talk.',
  },
};
