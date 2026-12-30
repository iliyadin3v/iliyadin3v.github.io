// TripTryst case study. Source: Iliya's presentation and screens in D:/Work/TripTryst.
// A work assignment (confirmed 2026-11-17). Prices, dates, names and the client quotes on the screens are
// placeholders: the quotes are left out, as are features that exist only as claims on the slides
// (AI recommendations, live support, restaurant booking).

export const triptryst = {
  slug: 'triptryst',
  name: 'TripTryst',
  title: 'TripTryst',
  lede: 'A travel booking website that keeps flights and hotels in one place, from the first search to the confirmation. I designed the interface and the logo.',
  hero: {
    image: 'trip-cover',
    alt: 'The TripTryst cover: the blue and violet wordmark and the line “Book Smarter, Travel Further” over an aerial photo of green islands in a blue sea.',
    caption: 'The TripTryst cover.',
  },
  meta: [
    { term: 'Role', detail: 'UI/UX and logo design.' },
    { term: 'Platform', detail: 'Desktop website.' },
    { term: 'Scope', detail: 'Competitor review, search, flights, hotels, booking and confirmation, brand and type.' },
    { term: 'Published', detail: '2024, Behance' },
    { term: 'Status', detail: 'Work assignment', live: false, href: 'https://www.behance.net/gallery/201405955/TripTryst-Booking-Trips-Website-UIUX-Design', linkLabel: 'Behance' },
  ],

  sections: [
    {
      id: 'context',
      scene: 'triptryst',
      nav: 'Context',
      type: 'text-media',
      heading: 'One website for the whole trip',
      body: [
        'Planning a trip usually means several websites: one for the flight, another for the hotel, a third to compare prices. TripTryst puts those steps in one place.',
        'The home page starts with the only thing a traveller has to decide first: where from, where to, when and how many people. Ideas for places to go come further down.',
      ],
      media: [{ image: 'trip-home', start: 0.32, alt: 'The TripTryst home page: the headline “Book Smarter, Travel Further” over a pale world map, and one search bar with From where, Where to, Depart and return, and 1 adult.', caption: 'The home page: one headline, one search bar.' }],
    },

    {
      id: 'problem',
      nav: 'Problem',
      type: 'problem',
      heading: 'Too many tabs, too many surprises',
      body: ['I started with how people book trips today, and with one traveller who does it all alone.'],
      users: {
        heading: 'Who it is for',
        body: 'The persona is Anna, who travels alone. She looks for flights on one website, a hotel on another and things to do on a third. After hours of research she still isn’t sure she got a good price.',
      },
      goals: {
        heading: 'What goes wrong today',
        items: ['Flights, hotels and activities are booked on separate websites.', 'Low prices at the start, extra fees at the end.', 'Crowded pages with too much text.', 'No easy way to tell whether a price is good.'],
      },
      constraints: {
        heading: 'What TripTryst had to do',
        items: ['Start every trip from one search.', 'Help people judge a price, not just see it.', 'Show the full cost, item by item.', 'Stay calm and easy to scan.'],
      },
    },

    {
      id: 'competitors',
      nav: 'Competitors',
      type: 'pairs',
      heading: 'What the others do well, and don’t',
      intro: 'I reviewed three kinds of travel website before drawing anything.',
      caption: 'Three kinds of travel website, what each does well and what each lacks',
      columns: ['Website', 'Does well', 'Falls short'],
      rows: [
        { problem: 'Expedia, Booking.com, Agoda', answer: 'A huge choice of flights, hotels and rentals, from names people know.', where: 'So many options that it’s hard to find your way.' },
        { problem: 'Airbnb', answer: 'Unusual places to stay and local experiences.', where: 'No flights, and fees that show up late.' },
        { problem: 'Google Travel, Skyscanner', answer: 'Strong price comparison across companies.', where: 'You leave for another website to book.' },
      ],
    },

    {
      id: 'search',
      nav: 'Search',
      type: 'gallery',
      heading: 'One bar, four answers',
      intro: 'Each part of the search opens right where you clicked, so the page never changes until you press Search.',
      items: [
        { image: 'trip-from', alt: 'The From where field open, with a list of airport codes and SFO highlighted.', title: 'Where', body: 'A short list of airports opens under the field. The field you’re in gets a darker outline.' },
        { image: 'trip-dates', alt: 'The date picker open: round trip selected, two months side by side, 25 February and 21 March marked.', title: 'When', body: 'Two months side by side, with round trip or one way at the top. Both dates are picked in the same panel.' },
        { image: 'trip-people', alt: 'The travellers field open, with plus and minus buttons for adults and minors.', title: 'Who', body: 'Adults and minors, with a plus and a minus. Nothing to type.' },
      ],
    },

    {
      id: 'flights',
      nav: 'Flights',
      type: 'lens',
      heading: 'Decision lens: choosing a flight',
      intro: 'Select a pin to read the decision behind that part of the screen.',
      image: 'trip-flights', enlarge: 0.8,
      alt: 'The flight results page with four numbered pins: on the filters, on the list of flights, on the price grid and on the price rating.',
      caption: 'Flight results. Pins mark the four decisions in the list.',
      hotspots: [
        { n: 1, x: 80, y: 11.7, title: 'Filters stay in one row', body: 'Price, stops, times, airlines and seat class sit under the search bar. They’re always in sight and take up a single line.' },
        { n: 2, x: 54.5, y: 26.8, title: 'One line per flight', body: 'Every flight shows the same four things in the same order: how long, when, how many stops and how much. You can compare by reading down a column.' },
        { n: 3, x: 90, y: 19.5, title: 'Other dates at a glance', body: 'The grid shows the price for nearby dates, so someone who can move their trip sees at once whether it’s worth it.' },
        { n: 4, x: 86, y: 80.6, title: 'Is this a good price?', body: 'The price history and a plain label, “Buy soon”, answer the question Anna is left with on other websites.' },
      ],
    },

    {
      id: 'booking',
      nav: 'Booking',
      type: 'gallery',
      heading: 'From passenger details to “Bon voyage”',
      intro: 'The flight and its price stay on screen while you fill in the form. After you pay, everything about the trip is on one page.',
      items: [
        { image: 'trip-passenger', enlarge: 0, alt: 'Passenger information: name, date of birth and contact fields, an emergency contact and checked bags, with the two flights and the total beside the form.', title: 'Passenger details', body: 'One form in three parts: the passenger, an emergency contact and bags. A drawing shows the size limits for cabin luggage.' },
        { image: 'trip-booked', enlarge: 0, alt: 'The confirmation page: “Bon voyage, Anna!”, a flight summary, a price breakdown that adds up to the amount paid, the payment card, and hotels on the right.', title: 'Confirmation', body: 'The price is broken down line by line, including the seat upgrade and taxes. Hotels at the destination come next to it, now that the flight is settled.' },
      ],
    },

    {
      id: 'hotels',
      nav: 'Hotels',
      type: 'figure',
      heading: 'Hotels work the same way',
      body: ['The hotel page keeps the layout of the home page: a headline, one search bar and then places to look at. Someone who has booked a flight here already knows how to book a room.'],
      image: 'trip-hotels',
      start: 0.32,
      alt: 'The TripTryst hotels page: “Where every moment feels like home”, a search bar with Where to, dates and 1 adult, then hotel deals with a photo, name, city and price.',
      figCaption: 'The hotels page. Prices are placeholders.',
    },

    {
      id: 'brand',
      nav: 'Brand',
      type: 'system',
      heading: 'Brand and system',
      intro: 'Blues and violets on white, with photos of real places for the rest of the colour. The wordmark runs from deep blue to violet.',
      specimen: { image: 'trip-type', alt: 'Type sample: the font names, Nunito Sans ExtraBold and Inter SemiBold, with a sentence about TripTryst set in Inter.' },
      typeface: { name: 'Nunito Sans and Inter', note: 'Nunito Sans ExtraBold for headlines, Inter SemiBold for text.' },
      colors: [{ hex: '#003F8F' }, { hex: '#3F51B5' }, { hex: '#2196F3' }, { hex: '#757DE8' }, { hex: '#292929' }, { hex: '#5C5C5C' }],
      media: [
        { image: 'trip-billboard', alt: 'The TripTryst cover on a large billboard against a blue sky (mockup).', caption: 'The cover on a billboard (mockup).' },
        { image: 'trip-phone', alt: 'A phone showing the TripTryst name and the words “Choosing a destination” over a photo of cliffs and green water (mockup).', caption: 'The brand on a phone (mockup).' },
      ],
    },

    {
      id: 'learning',
      nav: 'Learning',
      type: 'learning',
      heading: 'Limits and what I took from it',
      limits: [
        'There’s no research or testing on record for this project, so this page makes no claims about how people used it.',
        'Prices, dates, airlines and names on the screens are placeholders.',
        'The airport list shows only codes. I’d add city names, because few people know that NRT is Tokyo.',
      ],
      lessons: [
        { title: 'Context makes a price', body: 'A number on its own says little. The history and nearby dates help people decide.' },
        { title: 'Repeat what works', body: 'Flights and hotels share a layout, so the second booking is easier than the first.' },
        { title: 'Sell the next step later', body: 'Hotels appear after the flight is paid for, when they help instead of getting in the way.' },
      ],
      next: {
        heading: 'What I would design next',
        items: ['The search and flight results on a phone.', 'Choosing a seat, the step between passenger details and payment.', 'What happens when there are no flights or a price changes.'],
      },
    },
  ],

  next: { label: 'Next project: Luscious', detail: 'A recipe website for people who cook at home', href: '/work/luscious/' },
};
