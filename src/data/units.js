export const INR_PER_USD = 84;

export const QUICK_CHIPS = [
  { id: 'sneakers', emoji: '👟', label: 'Sneakers', priceInr: 4500 },
  { id: 'coffee', emoji: '☕', label: 'Fancy Coffee', priceInr: 450 },
  { id: 'phone', emoji: '📱', label: 'Phone', priceInr: 80000 },
  { id: 'headphones', emoji: '🎧', label: 'Headphones', priceInr: 15000 },
  { id: 'concert', emoji: '🎫', label: 'Concert Ticket', priceInr: 6500 },
  { id: 'console', emoji: '🎮', label: 'Gaming Console', priceInr: 50000 },
  { id: 'goa', emoji: '✈️', label: 'Goa Trip', priceInr: 25000 },
  { id: 'keyboard', emoji: '⌨️', label: 'Mech Keyboard', priceInr: 8500 },
  { id: 'zomato', emoji: '🍕', label: 'Midnight Zomato', priceInr: 1200 },
  { id: 'watch', emoji: '⌚', label: 'Smartwatch', priceInr: 22000 },
];

export const SECRET_MODE = {
  id: 'billionaire',
  label: 'Billionaire',
  emoji: '💎',
  accent: '#A855F7',
  accentText: '#FFFFFF',
  badgeBg: '#E9D5FF',
  subtitle: 'SECRET MODE UNLOCKED — Absurd oligarch units',
  units: [
    {
      id: 'jet_fuel',
      title: 'Minutes of Private Jet Fuel',
      emoji: '🛩️',
      priceInr: 3200,
      roast: (count) =>
        `${count} minutes of burning aviation fuel just to skip traffic.`,
    },
    {
      id: 'ambani_invite',
      title: 'Ambani Wedding Invites',
      emoji: '💌',
      priceInr: 15000,
      roast: () =>
        `Gold-embossed invitation boxes heavier than your actual laptop.`,
    },
    {
      id: 'gold_panipuri',
      title: '24K Gold-Plated Pani Puris',
      emoji: '🪙',
      priceInr: 1800,
      roast: (count) =>
        `${count} crunchy bites of pure edible capitalism.`,
    },
    {
      id: 'yacht_anchor',
      title: 'VIP Yacht Harbor Fees',
      emoji: '🛥️',
      priceInr: 12000,
      roast: () =>
        `Literally paying rent for water your boat sits on.`,
    },
    {
      id: 'ceiling_stare',
      title: 'Hours of 2AM Ceiling Staring',
      emoji: '🌙',
      priceInr: 500,
      roast: (count) =>
        `${count} hours of overthinking your financial decisions in HD.`,
    },
    {
      id: 'caviar_spoon',
      title: 'Tiny Mother-of-Pearl Caviar Spoons',
      emoji: '🥄',
      priceInr: 4200,
      roast: () =>
        `Because regular steel spoons ruin the taste of rich-people fish eggs.`,
    },
  ],
};

export const SURPRISE_PRESETS = [
  { item: 'Mechanical RGB Keyboard', priceInr: 6800 },
  { item: 'Overpriced Matcha Latte Subscription', priceInr: 3200 },
  { item: 'Impulse 2AM Skincare Haul', priceInr: 5400 },
  { item: 'Limited Edition Crocs with Jibbitz', priceInr: 4999 },
  { item: 'Gaming Chair That Still Hurts Your Back', priceInr: 18500 },
  { item: 'Concert Tickets in the Nosebleeds', priceInr: 9500 },
  { item: 'Smartwatch You Will Forget to Charge', priceInr: 24999 },
  { item: 'Aesthetic Desk Lamp', priceInr: 2750 },
  { item: 'Air Fryer You Will Use Twice', priceInr: 7200 },
];

export const BATTLE_CHALLENGERS = {
  under_1000: [
    { emoji: '🥟', title: '20 Plates of Steamed Momos + 10 Tapri Chais', subtitle: 'Pure hostel royalty for a week' },
    { emoji: '🎵', title: '3 Months of Spotify + 15 Hot Samosas', subtitle: 'Vibes AND crispy triangles' },
    { emoji: '🍜', title: '35 Packets of Maggi + Extra Butter', subtitle: 'Midnight exam survival kit' },
  ],
  '1000_5000': [
    { emoji: '🏔️', title: 'A Weekend Train Trip to Rishikesh + Hilltop Maggi', subtitle: 'Actual memories > cart dopamine' },
    { emoji: '💪', title: 'Full Month of Desi Gym + 2 Peanut Butter Jars', subtitle: 'Gains that stay forever' },
    { emoji: '🍕', title: '6 Guilt-Free Pizza Nights with Friends', subtitle: 'Garlic bread included' },
  ],
  '5000_20000': [
    { emoji: '🏖️', title: 'A 4-Day Goa Trip with Friends (Sleeper Class)', subtitle: 'Sunsets, scooters & terrible photos' },
    { emoji: '🛵', title: '100 Late-Night Zomato Orders', subtitle: 'Never cook again for 3 months' },
    { emoji: '🎸', title: 'An Acoustic Guitar + 6 Months of Lessons', subtitle: 'Become the hostel campfire legend' },
  ],
  '20000_60000': [
    { emoji: '💻', title: 'A Brand New Budget Laptop + 1 Year of Wi-Fi', subtitle: 'Actually levels up your life' },
    { emoji: '🥾', title: 'A Solo Backpacking Trip Across Himachal', subtitle: 'Main character energy for 10 days' },
    { emoji: '📈', title: 'A Solid Index Fund SIP Starter Pack', subtitle: '2035-you is sending a thank-you note' },
  ],
  '60000_plus': [
    { emoji: '🏍️', title: 'A Second-Hand Royal Enfield + Full Tank Petrol', subtitle: 'Instant street cred & road trips' },
    { emoji: '🎓', title: '2 Semesters of College Canteen Legend Status', subtitle: 'Treating the entire batch like royalty' },
    { emoji: '✈️', title: 'Round-Trip International Flight to Thailand/Vietnam', subtitle: 'Passport stamps > impulse clutter' },
  ],
};

export const BILLIONAIRE_FLEX = [
  { id: 'ambani', name: 'Mukesh Ambani', emoji: '💎', rateInrPerSec: 150000 },
  { id: 'musk', name: 'Elon Musk', emoji: '🚀', rateInrPerSec: 320000 },
  { id: 'kohli', name: 'Virat Kohli', emoji: '🏏', rateInrPerSec: 450 },
];

export const RETRO_1995_UNITS = [
  { id: 'gold_1995', emoji: '🪙', title: 'Grams of 24K Gold', priceInr: 468 },
  { id: 'petrol_1995', emoji: '⛽', title: 'Liters of Petrol', priceInr: 17 },
  { id: 'cinema_1995', emoji: '🎬', title: 'Cinema Tickets', priceInr: 15 },
  { id: 'chetak_1995', emoji: '🛵', title: 'Bajaj Chetak Down Payments', priceInr: 22000 },
  { id: 'milk_1995', emoji: '🥛', title: 'Liters of Milk', priceInr: 10 },
];

export const MODES = [
  {
    id: 'college',
    label: 'College Student',
    emoji: '🎓',
    accent: '#FACC15',
    accentText: '#18181B',
    badgeBg: '#FEF08A',
    subtitle: 'Measured in hostel survival currency',
    units: [
      {
        id: 'chai',
        title: 'Tapri Chais',
        emoji: '☕',
        priceInr: 15,
        roast: (count, item) =>
          count >= 100
            ? `Enough caffeine to survive two engineering semesters instead of ${item || 'this'}.`
            : `That's ${count} gossip sessions at the nukkad tapri you just traded away.`,
      },
      {
        id: 'momos',
        title: 'Plates of Steamed Momos',
        emoji: '🥟',
        priceInr: 50,
        roast: (count) =>
          count >= 50
            ? `You could literally feed your entire hostel wing with red chutney.`
            : `Red chutney not included in your bad financial decisions.`,
      },
      {
        id: 'maggi',
        title: 'Maggi Packets',
        emoji: '🍜',
        priceInr: 14,
        roast: (count) =>
          `That is ${count} midnight 2-minute meals (actual cooking time: 9 minutes).`,
      },
      {
        id: 'auto',
        title: 'Shared Auto Rides',
        emoji: '🛺',
        priceInr: 30,
        roast: () =>
          `You could sit awkwardly on the edge of the seat all semester long.`,
      },
      {
        id: 'samosa',
        title: 'Hot Samosas',
        emoji: '🔺',
        priceInr: 15,
        roast: (count) =>
          `${count} crispy triangles of pure serotonin. Way better ROI than your cart.`,
      },
      {
        id: 'zomato',
        title: 'Late-Night Zomato Fees',
        emoji: '🛵',
        priceInr: 65,
        roast: () =>
          `Just the rain surge & platform fees you swore you'd stop paying.`,
      },
    ],
  },
  {
    id: 'gym',
    label: 'Gym Bro',
    emoji: '💪',
    accent: '#34D399',
    accentText: '#18181B',
    badgeBg: '#A7F3D0',
    subtitle: 'Measured in pure protein & gains',
    units: [
      {
        id: 'whey',
        title: 'Scoops of Whey Protein',
        emoji: '🥤',
        priceInr: 85,
        roast: (count) =>
          `${count} post-workout shakes within the 30-minute anabolic window, bro.`,
      },
      {
        id: 'eggs',
        title: 'Boiled Eggs',
        emoji: '🥚',
        priceInr: 8,
        roast: (count) =>
          `Roughly ${Math.round(count * 6)}g of pure bioavailable protein you just skipped.`,
      },
      {
        id: 'chicken',
        title: 'Kg of Chicken Breast',
        emoji: '🍗',
        priceInr: 280,
        roast: () =>
          `Meal prep for the whole cut. Zero seasoning, maximum discipline.`,
      },
      {
        id: 'creatine',
        title: 'Creatine Tubs',
        emoji: '⚡',
        priceInr: 600,
        roast: () =>
          `Enough water retention to make your sleeves beg for mercy.`,
      },
      {
        id: 'gym_month',
        title: 'Months of Desi Gym',
        emoji: '🏋️',
        priceInr: 800,
        roast: () =>
          `Iron plates, loud Punjabi beats, and zero AC. Pure character development.`,
      },
      {
        id: 'peanut_butter',
        title: 'Peanut Butter Jars',
        emoji: '🥜',
        priceInr: 350,
        roast: () =>
          `Dirty bulking fuel you could eat straight off a spoon at midnight.`,
      },
    ],
  },
  {
    id: 'parent',
    label: 'Indian Parent',
    emoji: '🩴',
    accent: '#FB7185',
    accentText: '#18181B',
    badgeBg: '#FECDD3',
    subtitle: 'Measured in disappointment & sabzi',
    units: [
      {
        id: 'tomatoes',
        title: 'Kg of Tomatoes',
        emoji: '🍅',
        priceInr: 60,
        roast: () =>
          `"Itne mein toh poore mohalle ki sabzi aa jaati!" — Mom, probably.`,
      },
      {
        id: 'train',
        title: 'Sleeper Train Tickets',
        emoji: '🚆',
        priceInr: 450,
        roast: () =>
          `Side Lower berths with homemade poori-sabzi in foil paper.`,
      },
      {
        id: 'wifi',
        title: 'Months of Home Wi-Fi',
        emoji: '📶',
        priceInr: 600,
        roast: () =>
          `Unlimited WhatsApp forwards and YouTube bhajans for months.`,
      },
      {
        id: 'petrol',
        title: 'Liters of Petrol',
        emoji: '⛽',
        priceInr: 100,
        roast: () =>
          `"Isse achha gaadi mein tel bharwa lete, kahin kaam toh aata."`,
      },
      {
        id: 'lecture',
        title: 'Years of "Ghar Pe Bana Lete" Lectures',
        emoji: '🗣️',
        priceInr: 250,
        roast: () =>
          `Every single rupee triggers a 15-minute TED Talk at the dining table.`,
      },
      {
        id: 'parleg',
        title: 'Packets of Parle-G',
        emoji: '🍪',
        priceInr: 10,
        roast: (count) =>
          `${count} packets of G for Genius. Clearly you didn't eat enough before clicking Buy.`,
      },
    ],
  },
  {
    id: 'bengaluru',
    label: 'Bengaluru Tech Bro',
    emoji: '💻',
    accent: '#22D3EE',
    accentText: '#18181B',
    badgeBg: '#CFFAFE',
    subtitle: 'Measured in Third Wave & ORR traffic',
    units: [
      {
        id: 'coldbrew',
        title: 'Craft Cold Brews',
        emoji: '🧊',
        priceInr: 320,
        roast: (count) =>
          `${count} overpriced iced coffees while pretending to build an AI wrapper.`,
      },
      {
        id: 'kora_auto',
        title: 'Koramangala Auto Rides',
        emoji: '🛺',
        priceInr: 180,
        roast: () =>
          `"Won't go by meter, sir. 1.5x minimum because it drizzled 4km away."`,
      },
      {
        id: 'uber_surge',
        title: 'ORR Peak-Hour Uber Surges',
        emoji: '🚕',
        priceInr: 450,
        roast: () =>
          `Stuck at Silk Board junction for 90 minutes listening to a founder podcast.`,
      },
      {
        id: 'sourdough',
        title: 'Artisanal Sourdough Toasts',
        emoji: '🥑',
        priceInr: 380,
        roast: () =>
          `Just bread and mashed avocado, bro. Why does it cost more than lunch?`,
      },
      {
        id: 'indiranagar_beer',
        title: 'Indiranagar Craft Pints',
        emoji: '🍺',
        priceInr: 550,
        roast: () =>
          `Friday night networking where everyone pitches their SaaS idea.`,
      },
      {
        id: 'cowork',
        title: 'Co-Working Day Passes',
        emoji: '🪑',
        priceInr: 600,
        roast: () =>
          `Paying rent to sit on an ergonomic chair and reply to Slack messages.`,
      },
    ],
  },
  {
    id: 'mumbai',
    label: 'Mumbai Hustler',
    emoji: '🚆',
    accent: '#FB923C',
    accentText: '#18181B',
    badgeBg: '#FFEDD5',
    subtitle: 'Measured in Vada Pavs & Virar Fast locals',
    units: [
      {
        id: 'vadapav',
        title: 'Hot Vada Pavs',
        emoji: '🍔',
        priceInr: 20,
        roast: (count) =>
          `${count} spicy vada pavs with dry garlic chutney. Peak Mumbai fuel.`,
      },
      {
        id: 'local_pass',
        title: 'First-Class Local Passes',
        emoji: '🚆',
        priceInr: 350,
        roast: () =>
          `Slightly less elbowing at Dadar station during 9 AM rush hour.`,
      },
      {
        id: 'sealink',
        title: 'Bandra-Worli Sea-Link Tolls',
        emoji: '🌉',
        priceInr: 100,
        roast: () =>
          `Paying ₹100 just to feel like a Bollywood protagonist for 4 minutes.`,
      },
      {
        id: 'marine_chai',
        title: 'Marine Drive Cutting Chais',
        emoji: '☕',
        priceInr: 25,
        roast: () =>
          `Sea breeze, midnight therapy, and zero regrets.`,
      },
      {
        id: 'sobo_brunch',
        title: 'SoBo Cafe Pancakes',
        emoji: '🥞',
        priceInr: 480,
        roast: () =>
          `Aesthetic plate, tiny portion, and a ₹500 service charge.`,
      },
      {
        id: 'meter_auto',
        title: 'Honest Meter-Down Autos',
        emoji: '🚕',
        priceInr: 90,
        roast: () =>
          `Unlike other cities, Mumbai rickshaws actually go by the meter!`,
      },
    ],
  },
];
