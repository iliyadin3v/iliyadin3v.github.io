// Image pipeline: crops and optimizes source imagery into responsive WebP files.
// Sources: assets-src/ (Behance slides, live plater.bg captures) and D:\Work (local project files).
// Output: public/img/<key>-<width>.webp, src/content/images.json (dimensions only, bundled into the site)
// and scripts/image-sources.json (where each image came from; kept out of the shipped bundle).
import sharp from 'sharp';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { edgeTone } from './edge-tone.mjs';

const WORK = 'D:/Work/';
const SLIDES = 'assets-src/plater-audit/';
const LIVE = 'assets-src/plater-live/';
const LIVE_EN = 'assets-src/plater-live-en/';
const BEHANCE = 'assets-src/behance/'; // slides from Iliya's own Behance pages
const OUT = 'public/img';

// crop: [left, top, width, height] in source pixels. pad: [width, height, colour] to centre it on; add 'bottom' to sit it on the lower edge. trim: remove flat white margins after cropping.
const jobs = [
  // Live plater.bg redesign (English version, captured 2026-12-30, 1440px @2x; labels the site still
  // shows in Bulgarian inside its phone screens and map are set in English by scripts/english-screens.mjs)
  { key: 'plater-live-hero', src: LIVE_EN + 'd-hero-2.png', crop: [0, 0, 2880, 1706], source: 'plater.bg/en live capture, hero' },
  { key: 'plater-live-hero-m', src: LIVE_EN + 'm-hero.png', source: 'plater.bg/en live capture, mobile hero 390px @3x' },
  { key: 'plater-live-what', src: LIVE_EN + 'd-01-what-0.png', crop: [0, 144, 2880, 1776], source: 'plater.bg/en live capture, what is Plater' },
  { key: 'plater-live-steps', src: LIVE_EN + 'd-02-s2-0.png', crop: [0, 144, 2880, 420], source: 'plater.bg/en live capture, how to start' },
  { key: 'plater-live-guest', src: LIVE_EN + 'd-03-features-0.png', crop: [0, 144, 2880, 1776], source: 'plater.bg/en live capture, guest ordering' },
  { key: 'plater-live-zones', src: LIVE_EN + 'd-03-features-1.png', crop: [0, 640, 2880, 1280], source: 'plater.bg/en live capture, delivery zones' },
  { key: 'plater-live-staff', src: LIVE_EN + 'd-04-s4-0.png', crop: [0, 144, 2880, 1776], source: 'plater.bg/en live capture, staff phones' },
  { key: 'plater-live-pricing', src: LIVE_EN + 'd-08-pricing-0.png', crop: [0, 144, 2880, 1776], source: 'plater.bg/en live capture, pricing table' },
  { key: 'plater-live-scenarios', src: LIVE_EN + 'd-08-pricing-1.png', crop: [0, 144, 2880, 1776], source: 'plater.bg/en live capture, plan scenarios' },
  { key: 'plater-live-faq', src: LIVE_EN + 'd-09-faq-0.png', crop: [0, 144, 2880, 1776], source: 'plater.bg/en live capture, FAQ' },
  { key: 'plater-live-contact', src: LIVE_EN + 'd-10-contact-0.png', crop: [0, 144, 2880, 1776], source: 'plater.bg/en live capture, contact' },

  { key: 'plater-live-contact-en', src: LIVE + 'd-en-contact.png', crop: [0, 144, 2880, 1776], source: 'plater.bg/en live capture, contact (2026-12-23)' },

  // Plater screens in photographed devices, for "How I work on Plater" (composed 2026-12-30)
  { key: 'plater-photo-audit', src: 'assets-src/plater-photos/studio-laptop.png', source: 'Composed: Behance audit slide 9 (before) in MacBook Pro 1; mockups-design.com template from D:/Work/Mockups (free for portfolio use), on an AI-generated empty studio backdrop (Higgsfield, 2026-12-30)' },
  { key: 'plater-photo-staff', src: 'assets-src/plater-photos/studio-waiter.png', source: 'Composed: plater.bg/en waiter screens (tables, bill request; table names set in English) in iPhone 16 no. 5, empty rows shortened to fit the phone; mockups-design.com template from D:/Work/Mockups (free for portfolio use), on an AI-generated empty studio backdrop (Higgsfield, 2026-12-30)' },
  { key: 'plater-photo-guest', src: 'assets-src/plater-photos/studio-guest.png', source: 'Composed: plater.bg/en guest menu and dish screens (currency set in English) in iPhone 16 no. 3, options list shortened to fit the phone; mockups-design.com template from D:/Work/Mockups (free for portfolio use), on an AI-generated empty studio backdrop (Higgsfield, 2026-12-30)' },

  // Iliya's Plater UX audit slides (Behance, published 2026-06-26), crops of before / proposal panels
  { key: 'plater-before-hero', src: SLIDES + 'slide-09.png', crop: [40, 580, 1920, 1560], trim: true, source: 'Behance audit slide 9, before' },
  { key: 'plater-proposal-hero', src: SLIDES + 'slide-09.png', crop: [2230, 580, 2300, 1560], trim: true, source: 'Behance audit slide 9, proposal' },
  { key: 'plater-before-pricing', src: SLIDES + 'slide-10.png', crop: [50, 580, 1890, 1560], trim: true, source: 'Behance audit slide 10, before' },
  { key: 'plater-proposal-pricing', src: SLIDES + 'slide-10.png', crop: [2060, 580, 2290, 1560], trim: true, source: 'Behance audit slide 10, proposal' },
  { key: 'plater-before-changelog', src: SLIDES + 'slide-11.png', crop: [30, 580, 1900, 1560], trim: true, source: 'Behance audit slide 11, before' },
  { key: 'plater-proposal-changelog', src: SLIDES + 'slide-11.png', crop: [2030, 580, 2310, 1220], trim: true, source: 'Behance audit slide 11, proposal' },
  { key: 'plater-before-journey', src: SLIDES + 'slide-12.png', crop: [50, 580, 1890, 1560], trim: true, source: 'Behance audit slide 12, before' },
  { key: 'plater-proposal-journey', src: SLIDES + 'slide-12.png', crop: [2060, 580, 2290, 1560], trim: true, source: 'Behance audit slide 12, proposal' },
  { key: 'plater-before-faq', src: SLIDES + 'slide-13.png', crop: [50, 580, 1890, 1560], trim: true, source: 'Behance audit slide 13, before' },
  { key: 'plater-proposal-faq', src: SLIDES + 'slide-13.png', crop: [2060, 580, 2290, 1560], trim: true, source: 'Behance audit slide 13, proposal' },
  { key: 'plater-before-contact', src: SLIDES + 'slide-14.png', crop: [80, 570, 2640, 1580], trim: true, source: 'Behance audit slide 14, before' },
  { key: 'plater-proposal-contact', src: SLIDES + 'slide-14.png', crop: [3330, 570, 2300, 2160], trim: true, source: 'Behance audit slide 14, proposal' },
  { key: 'plater-audit-cover', src: SLIDES + 'slide-01.png', source: 'Behance audit slide 1, cover' },

  // Hero artifact-stack fragments (tight crops of the real work)
  { key: 'frag-kds', src: LIVE_EN + 'd-hero-2.png', crop: [1600, 168, 800, 650], source: 'plater.bg/en live capture, kitchen board in hero' },
  { key: 'frag-bill', src: LIVE_EN + 'd-04-s4-0.png', crop: [1858, 728, 612, 752], source: 'plater.bg/en live capture, waiter bill request' },
  { key: 'frag-audit', src: SLIDES + 'slide-05.png', crop: [240, 280, 2160, 860], source: 'Behance audit slide 5, problems found' },
  { key: 'frag-vault', src: WORK + 'Vault/Figma Pages/Homepage.png', crop: [0, 0, 786, 1080], source: 'D:/Work/Vault/Figma Pages/Homepage.png (top)' },
  { key: 'frag-valora', src: WORK + 'Valora/Wallpapers/Desktop/Valora-Logo-Desktop-Black-01.png', crop: [2700, 900, 2600, 2600], source: 'D:/Work/Valora/Wallpapers/Desktop/Valora-Logo-Desktop-Black-01.png (crop)' },

  // "The Pass" redesign: order-scene screen and working drawings beside finished screens
  { key: 'scene-guest', src: LIVE_EN + 'd-03-features-0.png', crop: [400, 600, 1000, 1320], source: 'plater.bg/en live capture, guest ordering phones' },
  { key: 'scene-kds', src: LIVE_EN + 'd-hero-2.png', crop: [1606, 334, 776, 442], source: 'plater.bg/en live capture, kitchen board panel only' },
  { key: 'scene-owner', src: LIVE_EN + 'd-03-features-1.png', crop: [352, 948, 2176, 972], source: 'plater.bg/en live capture, owner admin panel: delivery zones' },
  { key: 'vault-flow', src: WORK + 'Vault/Pages/User Flow.png', source: 'D:/Work/Vault/Pages/User Flow.png' },
  { key: 'aura-ia', src: WORK + 'Aura/Presentation/Information Architecture.png', source: 'D:/Work/Aura/Presentation/Information Architecture.png' },

  // Vault (self-initiated)
  { key: 'vault-home', src: WORK + 'Vault/Figma Pages/Homepage.png', source: 'D:/Work/Vault/Figma Pages/Homepage.png' },
  { key: 'vault-screens', src: WORK + 'Vault/Pages/Mockups.png', source: 'D:/Work/Vault/Pages/Mockups.png' },
  { key: 'vault-cards', src: WORK + 'Vault/Pages/Card.png', source: 'D:/Work/Vault/Pages/Card.png' },
  { key: 'vault-spending', src: WORK + 'Vault/Pages/Mockup-Track-Spending.png', source: 'D:/Work/Vault/Pages/Mockup-Track-Spending.png' },
  { key: 'vault-invest', src: WORK + 'Vault/Mockups/Mockup-Investments@2x.png', source: 'D:/Work/Vault/Mockups/Mockup-Investments@2x.png' },
  { key: 'vault-values', src: WORK + 'Vault/Brand Values.png', source: 'D:/Work/Vault/Brand Values.png' },

  // Aura
  { key: 'aura-home', src: WORK + 'Aura/Presentation/Homepage.png', source: 'D:/Work/Aura/Presentation/Homepage.png' },
  { key: 'aura-welcome', src: WORK + 'Aura/Free_iPhone_16_Mockup_2.png', source: 'D:/Work/Aura/Free_iPhone_16_Mockup_2.png' },
  { key: 'aura-mood', src: WORK + 'Aura/iPhone_Mockup_5@2x.png', source: 'D:/Work/Aura/iPhone_Mockup_5@2x.png' },

  // Vault case study: phones cropped out of Iliya's presentation slides (titles left out), plus mockups
  { key: 'vault-reg', src: WORK + 'Vault/Pages/Registration.png', crop: [330, 700, 7020, 3500], source: 'D:/Work/Vault/Pages/Registration.png (four phones, title cropped)' },
  { key: 'vault-crypto', src: WORK + 'Vault/Pages/Trading Crypto.png', crop: [330, 700, 7020, 3500], source: 'D:/Work/Vault/Pages/Trading Crypto.png (four phones, title cropped)' },
  { key: 'vault-brain', src: WORK + 'Vault/Pages/Settings.png', crop: [5730, 762, 1535, 3368], source: 'D:/Work/Vault/Pages/Settings.png (Brain screen, inside the phone outline)' },
  { key: 'vault-notify', src: WORK + 'Vault/Pages/Notifications.png', crop: [5640, 1218, 1690, 3102], source: 'D:/Work/Vault/Pages/Notifications.png (Notifications screen, inside the bezel)' },
  { key: 'vault-cardpick', src: WORK + 'Vault/Pages/Card.png', crop: [2170, 700, 5510, 3500], source: 'D:/Work/Vault/Pages/Card.png (colour picker phone and card finishes)' },
  { key: 'vault-type', src: WORK + 'Vault/Pages/Typography & Colors.png', crop: [340, 423, 7340, 1937], cover: [280, 0, 2350, 215, '#121212'], source: 'D:/Work/Vault/Pages/Typography & Colors.png (Lufga specimen, title and swatches cropped)' },
  { key: 'vault-track', src: WORK + 'Vault/Figma Pages/Track Spending.png', source: 'D:/Work/Vault/Figma Pages/Track Spending.png' },
  { key: 'vault-hero', src: WORK + 'Vault/Mockups/Free_iPhone_Mockup_2@2x.png', crop: [0, 820, 8000, 4500], source: 'D:/Work/Vault/Mockups/Free_iPhone_Mockup_2@2x.png (Track Spending on concrete, no slide copy; 16:9 crop)' },
  { key: 'vault-welcome', src: WORK + 'Vault/Mockups/Phone Mockup.png', source: 'D:/Work/Vault/Mockups/Phone Mockup.png' },
  { key: 'vault-sign', src: WORK + 'Vault/Mockups/Outdoor_Sign_Mockup_1.png', source: 'D:/Work/Vault/Mockups/Outdoor_Sign_Mockup_1.png' },
  { key: 'vault-icon', src: WORK + 'Vault/Mockups/Phone Icon Mockup.png', source: 'D:/Work/Vault/Mockups/Phone Icon Mockup.png' },

  // Aura case study: single app screens, the type specimen and the app icon
  { key: 'aura-s-start', src: WORK + 'Aura/Screens/Start Screen.png', source: 'D:/Work/Aura/Screens/Start Screen.png' },
  { key: 'aura-s-goal', src: WORK + 'Aura/Screens/Onboarding - 1.png', source: 'D:/Work/Aura/Screens/Onboarding - 1.png' },
  { key: 'aura-s-eat', src: WORK + 'Aura/Screens/Onboarding - 3.png', source: 'D:/Work/Aura/Screens/Onboarding - 3.png' },
  { key: 'aura-s-password', src: WORK + 'Aura/Screens/Password Setup-1.png', source: 'D:/Work/Aura/Screens/Password Setup-1.png' },
  { key: 'aura-s-profile', src: WORK + 'Aura/Screens/Register Page - 2.png', source: 'D:/Work/Aura/Screens/Register Page - 2.png' },
  { key: 'aura-s-home', src: WORK + 'Aura/Screens/Homepage 2.png', source: 'D:/Work/Aura/Screens/Homepage 2.png' },
  { key: 'aura-s-dial', src: WORK + 'Aura/Screens/Mental Health-1.png', source: 'D:/Work/Aura/Screens/Mental Health-1.png' },
  { key: 'aura-s-sleeprate', src: WORK + 'Aura/Screens/Mental Health.png', source: 'D:/Work/Aura/Screens/Mental Health.png' },
  { key: 'aura-s-tracker', src: WORK + 'Aura/Screens/Mood Tracker.png', source: 'D:/Work/Aura/Screens/Mood Tracker.png' },
  { key: 'aura-s-sleep', src: WORK + 'Aura/Screens/Sleep Quality.png', source: 'D:/Work/Aura/Screens/Sleep Quality.png' },
  { key: 'aura-s-insights', src: WORK + 'Aura/Screens/Sleep Insights.png', source: 'D:/Work/Aura/Screens/Sleep Insights.png' },
  { key: 'aura-s-slept', src: WORK + 'Aura/Screens/You Slept For.png', source: 'D:/Work/Aura/Screens/You Slept For.png' },
  { key: 'aura-s-schedule', src: WORK + 'Aura/Screens/New Sleep Schedule.png', source: 'D:/Work/Aura/Screens/New Sleep Schedule.png' },
  { key: 'aura-life', src: WORK + 'Aura/mockuuups-man-holding-iphone-11-mockup.jpeg', crop: [0, 3200, 6144, 3456], source: 'D:/Work/Aura/mockuuups-man-holding-iphone-11-mockup.jpeg (Mockuuups template with the Aura welcome screen; 16:9 crop)' },
  { key: 'aura-what', src: WORK + 'Aura/Presentation/What is Aura.png', crop: [560, 790, 2720, 1290], source: 'D:/Work/Aura/Presentation/What is Aura.png (three phones, paragraph cropped)' },
  { key: 'aura-pair', src: 'assets-src/aura/mood-log-and-hub.png', source: 'Composed from D:/Work/Aura/Presentation/What is Aura.png: the My Mood and logging-hub phones side by side on white (home phone left out)' },
  { key: 'aura-s-details', src: WORK + 'Aura/Screens/Details.png', source: 'D:/Work/Aura/Screens/Details.png' },
  { key: 'aura-type', src: WORK + 'Aura/Presentation/Typography & Colors.png', crop: [2180, 140, 1500, 660], source: 'D:/Work/Aura/Presentation/Typography & Colors.png (Work Sans specimen, title and swatches cropped)' },
  { key: 'aura-icon', src: WORK + 'Aura/App_Icon_iPhone_3000px.png', source: 'D:/Work/Aura/App_Icon_iPhone_3000px.png' },
  { key: 'aura-logo', src: WORK + 'Aura/App Icon.png', source: 'D:/Work/Aura/App Icon.png' },

  // TripTryst
  { key: 'trip-cover', src: WORK + 'TripTryst/TripTryst.png', source: 'D:/Work/TripTryst/TripTryst.png' },
  { key: 'trip-phone', src: WORK + 'TripTryst/iPhone_16_Mockup@0.75x.png', source: 'D:/Work/TripTryst/iPhone_16_Mockup@0.75x.png' },
  { key: 'trip-page', src: WORK + 'TripTryst/TripTryst-2.png', source: 'D:/Work/TripTryst/TripTryst-2.png' },
  // The four pages behind "More work": Nike, Amazon, TripTryst, Luscious
  { key: 'nike-bag', src: BEHANCE + 'nike-bag.webp', crop: [964, 72, 2804, 1700], source: 'Iliya Dinev, Nike Checkout Redesign on Behance (nike-bag slide)' },
  { key: 'nike-choice', src: BEHANCE + 'nike-bag.webp', crop: [2640, 290, 1000, 680], source: 'Iliya Dinev, Nike Checkout Redesign on Behance (nike-bag slide)' },
  { key: 'nike-summary', src: BEHANCE + 'nike-guest.webp', crop: [2540, 360, 900, 1440], source: 'Iliya Dinev, Nike Checkout Redesign on Behance (nike-guest slide)' },
  { key: 'nike-guest', src: BEHANCE + 'nike-guest.webp', crop: [1400, 200, 2060, 3550], source: 'Iliya Dinev, Nike Checkout Redesign on Behance (nike-guest slide)' },
  { key: 'nike-map', src: BEHANCE + 'nike-map.webp', crop: [1400, 310, 1720, 1530], pad: [2700, 1700, '#111111'], source: 'Iliya Dinev, Nike Checkout Redesign on Behance (nike-map slide)' },
  { key: 'more-nike', src: BEHANCE + 'nike-bag.webp', crop: [1065, 1175, 300, 200], source: 'Iliya Dinev, Nike Checkout Redesign on Behance (nike-bag slide)' },
  { key: 'amazon-support', src: BEHANCE + 'amazon-support.webp', crop: [480, 420, 2880, 1740], source: 'Iliya Dinev, Amazon Customer Support Access on Behance (amazon-support slide)' },
  { key: 'amazon-header', src: BEHANCE + 'amazon-header.webp', crop: [0, 1180, 2828, 980], source: 'Iliya Dinev, Amazon Customer Support Access on Behance (amazon-header slide)' },
  { key: 'amazon-phone', src: BEHANCE + 'amazon-header.webp', crop: [2926, 1180, 804, 980], pad: [1600, 1070, '#111111', 'bottom'], source: 'Iliya Dinev, Amazon Customer Support Access on Behance (amazon-header slide)' },
  { key: 'amazon-topics', src: BEHANCE + 'amazon-support.webp', crop: [860, 760, 2120, 800], source: 'Iliya Dinev, Amazon Customer Support Access on Behance (amazon-support slide)' },
  { key: 'amazon-map', src: BEHANCE + 'amazon-map.webp', crop: [2130, 150, 1450, 1860], cover: [0, 700, 70, 700, '#111111'], pad: [2800, 2050, '#111111'], source: 'Iliya Dinev, Amazon Customer Support Access on Behance (amazon-map slide)' },
  { key: 'more-amazon', src: BEHANCE + 'amazon-header.webp', crop: [2926, 1410, 804, 536], source: 'Iliya Dinev, Amazon Customer Support Access on Behance (amazon-header slide)' },
  { key: 'trip-home', src: WORK + 'TripTryst/Homepage.png', source: 'D:/Work/TripTryst/Homepage.png' },
  { key: 'trip-from', src: WORK + 'TripTryst/Home Page-6.png', crop: [340, 655, 900, 430], source: 'D:/Work/TripTryst/Home Page-6.png' },
  { key: 'trip-dates', src: WORK + 'TripTryst/Home Page-4.png', crop: [620, 655, 900, 430], source: 'D:/Work/TripTryst/Home Page-4.png' },
  { key: 'trip-people', src: WORK + 'TripTryst/Home Page-5.png', crop: [700, 655, 900, 300], source: 'D:/Work/TripTryst/Home Page-5.png' },
  { key: 'trip-flights', src: WORK + 'TripTryst/TripTryst Flights.png', crop: [280, 110, 1340, 990], source: 'D:/Work/TripTryst/TripTryst Flights.png' },
  { key: 'trip-passenger', src: WORK + 'TripTryst/TripTryst-1.png', crop: [40, 100, 1840, 1220], source: 'D:/Work/TripTryst/TripTryst-1.png' },
  { key: 'trip-booked', src: WORK + 'TripTryst/TripTryst-2.png', crop: [180, 130, 1560, 1560], source: 'D:/Work/TripTryst/TripTryst-2.png' },
  { key: 'trip-hotels', src: WORK + 'TripTryst/TripTryst Hotels.png', crop: [0, 0, 1920, 1720], source: 'D:/Work/TripTryst/TripTryst Hotels.png' },
  { key: 'trip-type', src: WORK + 'TripTryst/Typography.png', crop: [470, 480, 1180, 420], source: 'D:/Work/TripTryst/Typography.png' },
  { key: 'trip-billboard', src: WORK + 'TripTryst/Billboard_Mockup@0.33x.png', source: 'D:/Work/TripTryst/Billboard_Mockup@0.33x.png' },
  { key: 'more-trip', src: WORK + 'TripTryst/TripTryst.png', crop: [150, 0, 1620, 1080], source: 'D:/Work/TripTryst/TripTryst.png' },
  { key: 'lus-laptop', src: WORK + 'Luscious/Mockup/Luscious_Homepage_Macbook_Air_M2_Mockup_3.png', crop: [0, 500, 4000, 2250], source: 'D:/Work/Luscious/Mockup/Luscious_Homepage_Macbook_Air_M2_Mockup_3.png' },
  { key: 'lus-ipad', src: WORK + 'Luscious/Sections/Luscious for Ipad.png', source: 'D:/Work/Luscious/Sections/Luscious for Ipad.png' },
  { key: 'lus-collections', src: WORK + 'Luscious/Sections/Homepage.png', crop: [0, 860, 1920, 1800], source: 'D:/Work/Luscious/Sections/Homepage.png' },
  { key: 'lus-s-open', src: WORK + 'Luscious/Sections/First open app.png', source: 'D:/Work/Luscious/Sections/First open app.png' },
  { key: 'lus-s-account', src: WORK + 'Luscious/Sections/Create an acc.png', source: 'D:/Work/Luscious/Sections/Create an acc.png' },
  { key: 'lus-s-categories', src: WORK + 'Luscious/Sections/Categories.png', source: 'D:/Work/Luscious/Sections/Categories.png' },
  { key: 'lus-s-dish', src: WORK + 'Luscious/Sections/Recipe 2.png', source: 'D:/Work/Luscious/Sections/Recipe 2.png' },
  { key: 'lus-s-saved', src: WORK + 'Luscious/Sections/Saved Recipes.png', source: 'D:/Work/Luscious/Sections/Saved Recipes.png' },
  { key: 'lus-recipe', src: WORK + 'Luscious/Sections/Recipe.png', crop: [0, 0, 1920, 1700], source: 'D:/Work/Luscious/Sections/Recipe.png' },
  { key: 'lus-comments', src: WORK + 'Luscious/Sections/Recipe.png', crop: [290, 2700, 1340, 1640], source: 'D:/Work/Luscious/Sections/Recipe.png' },
  { key: 'lus-pairings', src: WORK + 'Luscious/Sections/Recipe.png', crop: [260, 4470, 1400, 1040], source: 'D:/Work/Luscious/Sections/Recipe.png' },
  { key: 'lus-type', src: WORK + 'Luscious/Sections/Typography.png', crop: [2600, 200, 5080, 3700], source: 'D:/Work/Luscious/Sections/Typography.png' },
  { key: 'lus-logo', src: WORK + 'Luscious/Luscious Logo-01.png', source: 'D:/Work/Luscious/Luscious Logo-01.png' },
  { key: 'lus-icon', src: WORK + 'Luscious/Mockup/App_Icon_iPhone_3000px.png', source: 'D:/Work/Luscious/Mockup/App_Icon_iPhone_3000px.png' },
  { key: 'more-luscious', src: WORK + 'Luscious/Luscious Logo-01.png', crop: [250, 700, 3667, 2445], source: 'D:/Work/Luscious/Luscious Logo-01.png' },

  // Valora brand
  { key: 'valora-mark', src: WORK + 'Valora/Wallpapers/Desktop/Valora-Logo-Desktop-Black-01.png', source: 'D:/Work/Valora/Wallpapers/Desktop/Valora-Logo-Desktop-Black-01.png' },
  { key: 'valora-sign', src: WORK + 'Valora/Free_Sign_Mockup.png', source: 'D:/Work/Valora/Free_Sign_Mockup.png' },
  { key: 'valora-shirt', src: WORK + 'Valora/Valora t-shirts/Free_T-Shirt_Mockup_1@2x.png', source: 'D:/Work/Valora/Valora t-shirts/Free_T-Shirt_Mockup_1@2x.png' },
];

const WIDTHS = [640, 1080, 1600, 2400];
const only = process.argv.slice(2);

await mkdir(OUT, { recursive: true });
const { readFile } = await import('node:fs/promises');
let manifest = {};
let sources = {};
try { manifest = JSON.parse(await readFile('src/content/images.json', 'utf8')); } catch {}
try { sources = JSON.parse(await readFile('scripts/image-sources.json', 'utf8')); } catch {}

for (const job of jobs) {
  if (only.length && !only.includes(job.key)) continue;
  let img = sharp(job.src, { limitInputPixels: false });
  if (job.crop) {
    const [left, top, width, height] = job.crop;
    const meta = await sharp(job.src, { limitInputPixels: false }).metadata();
    img = img.extract({ left, top, width: Math.min(width, meta.width - left), height: Math.min(height, meta.height - top) });
  }
  let buf = await img.png().toBuffer();
  if (job.cover) {
    // paint over a scrap of slide text beside the drawing
    const [left, top, width, height, background] = job.cover;
    buf = await sharp(buf).composite([{ input: { create: { width, height, channels: 3, background } }, left, top }]).png().toBuffer();
  }
  if (job.pad) {
    // centre a small drawing on a wider ground of its own colour
    const [w, h, background, align] = job.pad;
    const m = await sharp(buf).metadata();
    const left = Math.floor((w - m.width) / 2);
    const top = align === 'bottom' ? h - m.height : Math.floor((h - m.height) / 2);
    buf = await sharp(buf).extend({ left, right: w - m.width - left, top, bottom: h - m.height - top, background }).png().toBuffer();
  }
  if (job.trim) buf = await sharp(buf).trim({ background: '#ffffff', threshold: 12 }).png().toBuffer();
  const { width, height } = await sharp(buf).metadata();
  const widths = WIDTHS.filter((w) => w < width).concat(width <= 2400 ? [width] : []);
  const files = [];
  for (const w of [...new Set(widths)]) {
    const file = `${job.key}-${w}.webp`;
    await sharp(buf).resize({ width: w }).webp({ quality: 80, effort: 5 }).toFile(path.join(OUT, file));
    await writeFile(path.join(OUT, file + '.json'), JSON.stringify({ prompt: `Sourced, not generated. Origin: ${job.source}. Optimized by scripts/images.mjs (key ${job.key}, ${w}px WebP) for the Iliya Dinev portfolio.`, createdAt: new Date().toISOString() }, null, 2));
    files.push({ w, file });
  }
  manifest[job.key] = { width, height, files, edge: await edgeTone(buf) };
  sources[job.key] = job.source;
  console.log(job.key, `${width}x${height}`, files.map((f) => f.w).join(','));
}

await writeFile('src/content/images.json', JSON.stringify(manifest, null, 2));
await writeFile('scripts/image-sources.json', JSON.stringify(sources, null, 2));
