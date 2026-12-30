// Amazon customer support case study. Source: Iliya's own slides on Behance (published 2025-07-08).
// Iliya confirmed on 2026-12-30 that both test rounds were run. The slides also claim "+12% support tickets
// per page views": left out, since only Amazon could measure it. The same 12 people took part in both
// rounds and each did several tasks (confirmed by Iliya on 2026-12-30), so success is a share of tasks,
// not of people. Changes not visible on the screens are marked as proposals.

export const amazon = {
  slug: 'amazon',
  name: 'Amazon support',
  title: 'Amazon support',
  lede: 'Customer support on Amazon was buried in a menu. I moved it to the header, next to the search bar, and tested whether people found it faster. A four-week project I set myself.',
  hero: {
    image: 'amazon-support', enlarge: 0.74,
    alt: 'Amazon’s customer service page under the redesigned header. A headset icon sits beside the search bar, and nine help topics fill the page below.',
    caption: 'The customer service page, with the new headset icon beside the search bar.',
  },
  meta: [
    { term: 'Role', detail: 'UI/UX designer, solo.' },
    { term: 'Platform', detail: 'Desktop and mobile web.' },
    { term: 'Scope', detail: 'Desk research, usability testing, site map, header redesign and prototype.' },
    { term: 'Duration', detail: 'Four weeks, published in 2025.' },
    { term: 'Status', detail: 'Self-initiated concept', live: false, href: 'https://www.behance.net/gallery/229917273/Amazon-Customer-Support-Access-UX-Project', linkLabel: 'Behance' },
  ],

  sections: [
    {
      id: 'problem',
      nav: 'Problem',
      type: 'problem',
      heading: 'Help was there, but hidden',
      body: ['People look for support when something has already gone wrong. On Amazon the link sat in a dropdown among product categories, so finding it became one more problem.'],
      users: {
        heading: 'Who it is for',
        body: 'Two personas. Maria, 45, is a teacher who wants help quickly with a return or an order. Georgi, 32, is a graphic designer who would rather find the answer alone and calls only as a last resort.',
      },
      goals: {
        heading: 'What went wrong',
        items: [
          'The support link was in a menu, mixed in with shopping categories.',
          'Reviews kept repeating that support was hard to find.',
          'In testing, 70% of first attempts to find support were a struggle.',
        ],
      },
      constraints: {
        heading: 'What the redesign had to do',
        items: [
          'Put support where people already look.',
          'Keep it in the same place on desktop and mobile.',
          'Change as little of the page as possible.',
        ],
      },
    },

    {
      id: 'research',
      nav: 'Research',
      type: 'pairs',
      heading: 'Where people looked first',
      intro: 'I tested the current site with 12 people, who each did several tasks. 75% looked in the top navigation or the footer first, and only 8% scrolled far enough to find support. Three familiar principles explain why, and what to do about it.',
      caption: 'Three design principles, what each one explains and what it led to',
      columns: ['Principle', 'What it explains', 'What I did'],
      rows: [
        { n: 1, problem: 'Jakob’s law', answer: 'People expect support where other sites keep it: in the header or the footer.', where: 'Moved it to the header' },
        { n: 2, problem: 'Hick’s law', answer: 'Mixing support with product categories adds options to a choice that is already long.', where: 'Took it out of the menu' },
        { n: 3, problem: 'Fitts’s law', answer: 'A small link deep in a menu is slow to reach, most of all on a phone.', where: 'Gave it its own icon' },
      ],
    },

    {
      id: 'solution',
      scene: 'amazon',
      nav: 'Solution',
      type: 'gallery',
      heading: 'One icon, in the same place everywhere',
      intro: 'The change is small on purpose. Amazon’s header stays as people know it, with one addition. I also proposed support links on order, checkout and product pages, and a Support button in the app’s bottom bar.',
      items: [
        { image: 'amazon-header', enlarge: 0.74, alt: 'The Amazon home page on desktop. A headset icon sits between the search bar and the language menu.', title: 'On desktop', body: 'A headset beside the search bar, on every page. It’s the same symbol call centres use, so it needs no explaining.' },
        { image: 'amazon-phone', alt: 'The Amazon home page on a phone. The headset icon sits in the top bar beside the account name and the cart.', title: 'On a phone', body: 'The same headset, in the top bar beside the account and the cart. No menu to open first.' },
        { image: 'amazon-topics', enlarge: 0, alt: 'Nine help topics as cards, among them a delivery, order or return; payment, charges or gift cards; and something else.', title: 'Where it leads', body: 'Straight to the customer service page: nine topics to choose from, then a search through the help library.' },
      ],
    },

    {
      id: 'structure',
      nav: 'Structure',
      type: 'figure',
      heading: 'Support gets its own branch',
      body: ['In the new site map, customer support sits directly under Home. Under it are five ways to get help, so Georgi can solve it alone and Maria can reach a person.'],
      image: 'amazon-map',
      start: 0.225,
      alt: 'Site map: Home branches to Search and browse, Orders with order history and tracking, Returns and refunds, and Customer support. Support branches to the help center, chat, call, troubleshooting and feedback.',
      figCaption: 'Site map from the Amazon support presentation.',
    },

    {
      id: 'results',
      nav: 'Results',
      type: 'pairs',
      heading: 'Found in 13 seconds instead of 45',
      intro: 'The same 12 people then did several tasks on a high-fidelity Figma prototype of the redesign. I compared it with the current site, measuring how many tasks ended with support found, how long it took and how frustrating it was. They also rated the redesign 4.6 out of 5 for satisfaction.',
      caption: 'Test results for the current site and the redesigned prototype',
      columns: ['Measure', 'Current site', 'Redesign'],
      rows: [
        { problem: 'Tasks where support was found', answer: '56%', where: '92%' },
        { problem: 'Average time to find it', answer: '45 seconds', where: '13 seconds' },
        { problem: 'Frustration, from 1 to 5', answer: '4.1', where: '2.3' },
      ],
    },

    {
      id: 'learning',
      nav: 'Learning',
      type: 'learning',
      heading: 'Limits and what I took from it',
      limits: [
        'This is a concept. Amazon didn’t commission it and it was never built.',
        'The tests were small, and the same 12 people did both rounds. Some of the improvement may come from having done the task before.',
        'The order, checkout and app links are proposals. I didn’t draw them on these screens.',
      ],
      lessons: [
        { title: 'Look where people look', body: 'Watching where 12 people searched first decided where the icon went. I didn’t have to guess.' },
        { title: 'Place it before you redesign it', body: 'A better help page is no use to someone who can’t find it, so the way in came first.' },
        { title: 'Design for a bad moment', body: 'Someone who needs support is already annoyed. Every extra click costs more than it would while shopping.' },
      ],
      next: {
        heading: 'What I would test next',
        items: [
          'The headset with a text label against the icon alone.',
          'Support links on the order page, where many problems start.',
          'More people, including some who rarely shop online.',
        ],
      },
    },
  ],

  next: { label: 'Next project: TripTryst', detail: 'Flights, hotels and the whole trip on one website', href: '/work/triptryst/' },
};
