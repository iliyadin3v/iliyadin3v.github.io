// Nike checkout case study. Source: Iliya's own slides on Behance (published 2025-08-01).
// The slides quote conversion, abandonment and support-ticket results. Iliya confirmed on 2026-12-30 that
// they are targets, not measurements: only the 30% goal appears here, and it is called a goal.
// Changes named on the slides but not visible on the screens (loading states, autofill) are marked as proposals.

export const nike = {
  slug: 'nike',
  name: 'Nike checkout',
  title: 'Nike checkout',
  lede: 'A redesign of the desktop checkout on nike.com. You can buy as a guest straight from the bag, fill in fewer fields and see which steps are left. A two-week project I set myself.',
  hero: {
    image: 'nike-bag', enlarge: 0.8,
    alt: 'The redesigned Nike bag page: a running top and a pair of Air Max 97 on the left, and an order summary on the right with two buttons side by side, Member Checkout and Guest Checkout.',
    caption: 'The bag, with both ways to check out next to the total.',
  },
  meta: [
    { term: 'Role', detail: 'UI/UX designer, solo.' },
    { term: 'Platform', detail: 'Desktop website.' },
    { term: 'Scope', detail: 'Problem framing, personas, site map, the bag and guest checkout screens.' },
    { term: 'Duration', detail: 'Two weeks, published in 2025.' },
    { term: 'Status', detail: 'Self-initiated concept', live: false, href: 'https://www.behance.net/gallery/231621155/Nike-Checkout-Redesign-Project-UX-Project', linkLabel: 'Behance' },
  ],

  sections: [
    {
      id: 'problem',
      nav: 'Problem',
      type: 'problem',
      heading: 'Ready to pay, asked to sign up',
      body: ['Someone at the checkout has already decided to buy. The complaints I collected about Nike’s desktop checkout were about everything that came after that decision.'],
      users: {
        heading: 'Who it is for',
        body: 'Two personas. Ava, 35, teaches at a high school, shops now and then and wants an easy purchase. Mark, 25, is a track runner who buys the same things again and wants it over quickly.',
      },
      goals: {
        heading: 'What goes wrong today',
        items: [
          'An account is required before you can pay.',
          'Member checkout sometimes opens a blank page.',
          'Nothing shows how many steps are left.',
          'Long forms, slow pages and pop-ups that interrupt.',
        ],
      },
      constraints: {
        heading: 'What the redesign had to do',
        items: [
          'Let people buy without an account.',
          'Ask only for what the delivery needs.',
          'Show the steps and the total the whole way.',
          'Aim for 30% more completed checkouts within three months. This was the goal I designed towards, not a result.',
        ],
      },
    },

    {
      id: 'changes',
      nav: 'Changes',
      type: 'pairs',
      heading: 'Four problems, four changes',
      intro: 'Each change answers one complaint. The last one is a proposal for the developers and isn’t drawn on the screens.',
      caption: 'Checkout problems, the change for each one and where it appears',
      columns: ['Problem', 'Change', 'Where'],
      rows: [
        { n: 1, problem: 'You have to sign up first', answer: 'Guest checkout sits beside member checkout, at the same size.', where: 'Bag' },
        { n: 2, problem: 'Too much to fill in', answer: 'One field for the full name and one address line. A second line is optional.', where: 'Guest checkout' },
        { n: 3, problem: 'No idea what comes next', answer: 'Delivery, shipping, billing and payment are listed by name on one page.', where: 'Guest checkout' },
        { n: 4, problem: 'Slow or blank pages', answer: 'A visible loading state on every step, and errors shown next to the field they belong to.', where: 'Proposed' },
      ],
    },

    {
      id: 'path',
      scene: 'nike',
      nav: 'Path',
      type: 'figure',
      heading: 'One path to a paid order',
      body: ['The site map follows a single purchase from the home page to the confirmation. Guest or member is one choice on the way, and both lead to the same steps.'],
      image: 'nike-map',
      start: 0.36,
      alt: 'Site map: Home, Men or Women, Category listing, then Product detail, Cart, Checkout with a guest or member option, Shipping, Payment, Review order and Confirmation.',
      figCaption: 'Site map from the Nike checkout presentation.',
    },

    {
      id: 'choice',
      nav: 'The choice',
      type: 'text-media',
      heading: 'Guest checkout, in plain sight',
      body: [
        'The bag is where people meet the sign-up wall, so that is where the choice belongs. Member checkout keeps the solid button because members get more out of it. Guest checkout is right next to it, not hidden in a link underneath.',
        'The order stays visible after that. The total, the arrival dates and both products move with you into the form, so there’s no need to go back to the bag to check.',
      ],
      media: [
        { image: 'nike-choice', alt: 'Order summary in the bag: subtotal $230, free delivery, total $230, then a black Member Checkout button beside an outlined Guest Checkout button.', caption: 'Two ways to pay, beside the total.' },
        { image: 'nike-summary', alt: 'Order summary during checkout: total $230, arrival dates, and both products with size, quantity and price.', caption: 'The same order, still there during checkout.' },
      ],
    },

    {
      id: 'form',
      nav: 'The form',
      type: 'lens',
      heading: 'Decision lens: guest checkout',
      intro: 'Select a pin to read the decision behind that part of the screen.',
      image: 'nike-guest', enlarge: 0,
      portrait: 'page',
      alt: 'The guest checkout form with four numbered pins: on the order total, on the name field, on the country field and on the list of steps at the bottom.',
      caption: 'Guest checkout. Pins mark the four decisions in the list.',
      hotspots: [
        { n: 1, x: 91, y: 13.4, title: 'The total never leaves', body: 'The summary sits beside the form with the total, delivery cost and arrival dates, so there are no surprises at the last step.' },
        { n: 2, x: 45.6, y: 31.6, title: 'One field for the name', body: 'First and last name share a field. It’s one thing fewer to click through, and it works for names that don’t split neatly in two.' },
        { n: 3, x: 45.6, y: 48.1, title: 'A short address', body: 'One address line, postal code, locality, state and country. Everything on the form is there because a courier needs it.' },
        { n: 4, x: 43.5, y: 89.4, title: 'Every step has a name', body: 'Delivery, shipping, billing and payment are listed on the same page. The current step is black and the rest are grey.' },
      ],
    },

    {
      id: 'learning',
      nav: 'Learning',
      type: 'learning',
      heading: 'Limits and what I took from it',
      limits: [
        'This is a concept. Nike didn’t commission it, it was never built, and nothing was measured.',
        'The 30% is a target I set at the start. I have no data showing the redesign reaches it.',
        'The customs note above the form is long and pushes the first field down. I’d shorten it and move it below the address.',
      ],
      lessons: [
        { title: 'Ask for the account last', body: 'A guest who has just paid has a reason to save their details. Before paying, sign-up is only in the way.' },
        { title: 'Every field needs a reason', body: 'If I couldn’t say who uses a field, it came off the form.' },
        { title: 'Show the whole route', body: 'Four named steps are easier to face than one long form with no end in sight.' },
      ],
      next: {
        heading: 'What I would test next',
        items: [
          'Guest checkout against the current flow, with people who have never bought from Nike.',
          'The list of steps above the form instead of under it.',
          'The same flow on a phone.',
        ],
      },
    },
  ],

  next: { label: 'Next project: Amazon support', detail: 'Moving customer support to where people look for it', href: '/work/amazon/' },
};
