// Luscious case study. Source: Iliya's presentation and screens in D:/Work/Luscious.
// A work assignment (confirmed 2026-11-17). The food drawings come from licensed stock packs (licence files
// sit beside them in D:/Work/Luscious/Illustrations), so the page credits them. Colours are sampled from the
// swatches: the hex labels printed on the slide don't match them. Client quotes and recipe counts are left out.

export const luscious = {
  slug: 'luscious',
  name: 'Luscious',
  title: 'Luscious',
  lede: 'A website for food and cocktail recipes, designed for desktop, tablet and phone. It helps you choose a dish, buy the right amounts and keep the ones you liked. I designed the interface and the logo.',
  hero: {
    image: 'lus-laptop',
    alt: 'The Luscious home page on a laptop on a glass shelf: a welcome message, a featured chicken dish and colourful food drawings on a green panel (mockup).',
    caption: 'The home page on a laptop (mockup).',
  },
  meta: [
    { term: 'Role', detail: 'UI/UX and logo design.' },
    { term: 'Platform', detail: 'Website for desktop, tablet and phone.' },
    { term: 'Scope', detail: 'Home, categories, recipe, saved recipes and sign-up, the logo, colour and type.' },
    { term: 'Published', detail: '2024, Behance' },
    { term: 'Status', detail: 'Work assignment', live: false, href: 'https://www.behance.net/gallery/196061981/Luscious-Food-and-cocktail-recipe-website-design', linkLabel: 'Behance' },
  ],

  sections: [
    {
      id: 'context',
      scene: 'luscious',
      nav: 'Context',
      type: 'text-media',
      heading: 'What should I cook tonight?',
      body: [
        'Recipe websites tend to answer that question with an endless list. Luscious starts with one featured dish, then small collections with a clear idea behind them, such as sushi for a party or every kind of soup.',
        'Photos do most of the work. The text stays short, and each page has one main thing to do.',
      ],
      media: [
        { image: 'lus-collections', alt: 'Hand-picked collections on the home page: sushi combos, everything bagel, cook like a chef, dinner ideas, donuts and soups, each with a photo.', caption: 'Collections on the desktop home page.' },
        { image: 'lus-ipad', alt: 'The Luscious home page on a tablet: a welcome, a card with food drawings and a Discover more button, and a newsletter sign-up on green.', caption: 'The home page on a tablet.' },
      ],
    },

    {
      id: 'phone',
      nav: 'On a phone',
      type: 'screens',
      heading: 'From first open to a saved recipe',
      intro: 'On a phone, the whole path takes five screens.',
      items: [
        { image: 'lus-s-open', alt: 'The first screen: a chef chopping vegetables, the Luscious name, a short introduction and a round button with an arrow.', title: 'Welcome', body: 'One photo, a short introduction and one button.' },
        { image: 'lus-s-account', alt: 'Create an account: first name, last name, email and password, or register with Facebook, Google or Apple.', title: 'Sign-up', body: 'Four fields, with the password rules written out, or an account you already have.' },
        { image: 'lus-s-categories', alt: 'Categories as photo tiles: breakfast, lunch, dinner, dessert, snack, holiday, salads, soups, drinks and meal prep.', title: 'Categories', body: 'Ten photos to tap, by meal and by occasion.' },
        { image: 'lus-s-dish', alt: 'A recipe on a phone: a large photo of an avocado and spinach salad, a heart button and pictures of the ingredients.', title: 'Recipe', body: 'The dish first, then its ingredients as pictures.' },
        { image: 'lus-s-saved', alt: 'Saved recipes as photo tiles, each with a cooking time from 30 minutes to an hour.', title: 'Saved', body: 'Your recipes, each with its cooking time in the corner.' },
      ],
    },

    {
      id: 'recipe',
      nav: 'Recipe',
      type: 'lens',
      heading: 'Decision lens: the recipe page',
      intro: 'Select a pin to read the decision behind that part of the screen.',
      image: 'lus-recipe', enlarge: 0.5,
      alt: 'The seafood paella page with four numbered pins: on the heart button, on the difficulty level, on the portion menu and on the plus button beside an ingredient.',
      caption: 'The recipe page on desktop. Pins mark the four decisions in the list.',
      hotspots: [
        { n: 1, x: 78, y: 47.9, title: 'Save it from the title', body: 'The heart sits right beside the name of the dish. You can keep a recipe before you’ve read a word of it.' },
        { n: 2, x: 29, y: 64.4, title: 'Can I make this tonight?', body: 'Difficulty and cooking time come before the ingredients. They’re what decides whether you keep reading.' },
        { n: 3, x: 66, y: 78.6, title: 'Amounts for your table', body: 'The portion menu is at the top of the ingredient list, so you set how many people are eating before you read the amounts.' },
        { n: 4, x: 75, y: 89.7, title: 'Pick what you need', body: 'Each ingredient has a photo, an amount and a plus button, so you add only what isn’t already in your kitchen.' },
      ],
    },

    {
      id: 'after',
      nav: 'After cooking',
      type: 'text-media',
      heading: 'The page doesn’t end with the recipe',
      body: ['People who have cooked a dish know things the recipe doesn’t. Comments sit under the ingredients, with replies kept together. Below them are dishes that go with it, for anyone planning a whole meal.'],
      media: [
        { image: 'lus-comments', enlarge: 0, alt: 'Comments on the paella recipe, with votes, replies in a thread and a box for adding your own.', caption: 'Comments, with replies grouped under the one they answer.' },
        { image: 'lus-pairings', alt: 'Pairings for the paella: tapas, gazpacho, green salad, grilled vegetables, breadsticks and flan, each with a difficulty level and a time.', caption: 'Pairings, with the same difficulty and time as every recipe.' },
      ],
    },

    {
      id: 'brand',
      nav: 'Brand',
      type: 'system',
      heading: 'Brand and system',
      intro: 'Kitchen greens, a warm sand colour and hand-drawn food give Luscious the look of a well-used cookbook. The food drawings come from stock packs. In the logo they form a wreath around the name.',
      specimen: { image: 'lus-type', alt: 'Type specimen: the Luscious name in tall hand-drawn Amatic SC Bold, and a sentence in Poppins Medium.' },
      typeface: { name: 'Amatic SC and Poppins', note: 'Amatic SC Bold for the name, Poppins for everything you need to read.' },
      colors: [{ hex: '#292929' }, { hex: '#2E8B57' }, { hex: '#9FC2AE' }, { hex: '#D9B793' }, { hex: '#F6F6EA' }, { hex: '#FFFFFF' }],
      media: [
        { image: 'lus-logo', alt: 'The Luscious logo: the name inside a wreath of tomatoes, herbs, pasta, garlic and mushrooms on pale green.', caption: 'The logo, with its wreath of ingredients.' },
        { image: 'lus-icon', alt: 'The Luscious app icon, a script letter L, in an iPhone dock beside Phone, Safari and Messages (mockup).', caption: 'The short version, a single L, as an app icon (mockup).' },
      ],
    },

    {
      id: 'learning',
      nav: 'Learning',
      type: 'learning',
      heading: 'Limits and what I took from it',
      limits: [
        'There’s no research or testing on record for this project, so this page makes no claims about how people used it.',
        'Recipes, comments and counts on the screens are placeholders.',
        'White text straight on food photos is hard to read on the lighter ones. I’d put a dark layer behind it today.',
      ],
      lessons: [
        { title: 'Answer the first question first', body: 'Time and difficulty decide whether someone cooks a dish. They belong at the top, not after the method.' },
        { title: 'Few choices, clearly named', body: 'Six collections with an idea behind them are easier to choose from than a hundred recipes in a row.' },
        { title: 'Design the small screen too', body: 'A recipe is usually read in the kitchen, on a phone, with messy hands.' },
      ],
      next: {
        heading: 'What I would design next',
        items: ['A cooking view with one step per screen and large text.', 'A shopping list built from the plus buttons.', 'Checking the text contrast on every photo tile.'],
      },
    },
  ],

  next: { label: 'Back to the live product: Plater', detail: 'A restaurant platform, its UX audit and redesign', href: '/work/plater/' },
};
