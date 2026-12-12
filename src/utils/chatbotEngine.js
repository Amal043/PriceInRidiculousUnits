/**
 * Client-side ML-style Intent Classifier (TF-IDF + Cosine Similarity + Keyword Boost + Context Injection)
 * Knows every single feature of WorthIt? and answers short or conversational queries accurately.
 */

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'is', 'are', 'am', 'was', 'were', 'to', 'of', 'in', 'on',
  'for', 'with', 'this', 'that', 'it', 'do', 'does', 'can', 'i', 'you', 'me',
  'my', 'we', 'your', 'please', 'tell', 'about', 'what', 'how', 'why', 'where',
]);

function tokenize(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOP_WORDS.has(w));
}

const INTENTS = [
  {
    id: 'how_to_play',
    keywords: ['how to play', 'guide', 'rules', 'tutorial', 'instructions', 'start', 'help'],
    samples: [
      'how to play',
      'how do i play this game',
      'tutorial guide rules instructions',
      'what is this website what can i do here',
      'explain everything in the game',
      'help me explore all features',
    ],
    reply: () =>
      `🎮 **How to Play & Explore WorthIt?**\n\n` +
      `1. **Enter Your Impulse:** Type an item & price, click a **Quick-Fill Chip**, paste an **Amazon/Flipkart/Myntra link**, or stack items in **🛒 Harmless Cart**.\n` +
      `2. **Set Goals & Daily Habits:** Set a **🎯 Dream Goal**, answer today's **🗓️ Daily Dilemma**, and crack your **🎁 Loot** chest in the header!\n` +
      `3. **Check Your Damage:** Switch between 5 modes (**College, Gym, Parent, Bengaluru, Mumbai**) and inspect the **Multi-Factor Guilt Meter**, **🫘 Kidney Rate**, **⏳ Life Hours**, and **🕰️ 1995 Inflation**.\n` +
      `4. **Play & Resist:** Slash emojis in **Play & Save 🎮**, duel in **Battle ⚔️** (including **Custom A vs. B**!), take a **Reality Check 📞**, or spin any of the **15 Fun Tools**.\n` +
      `5. **Beat the Boss & Rank Up:** Catch the **10-Stage Surprise Me 🎲** Boss with today's **⚡ Daily Mutation** to claim **👑 Daily Champ** on the Leaderboard!`,
  },
  {
    id: 'arena_xp_hub',
    keywords: ['xp', 'level', 'levels', 'duel', 'duels', 'referral', 'referrals', 'ref', 'quest', 'quests', 'raid', 'boss raid', 'happy hour', 'rivalry', 'arena', 'clutch'],
    samples: [
      'how does xp level 1 to 100 work',
      '1v1 friend duel challenge',
      'referral link campus war',
      'daily 3 quests weekly boss raid',
      '2x xp happy hour',
    ],
    reply: () =>
      `🏆 **WorthIt? Arena & XP Hub (Click \`⚡ Lv.X\` in Header):**\n\n` +
      `• **📊 Levels 1–100:** Earn XP from resisting, Battles, Arcade (**1.5× Clutch Save** in final 3s!), Duels & Referrals (Lv 1 = 1,000 XP, Lv 2 = 2,500 XP, Lv 3 = 3,500 XP...). Leveling up unlocks **Milestone Titles** & a **🎰 Level-Up Bonus Spin**!\n` +
      `• **🔥 2× XP Happy Hour:** Every night **8–10 PM IST**!\n` +
      `• **⚡ Quests & Raid:** 3 Daily Quests (+250 XP each) + **Weekly Global Sale Monster Raid**.\n` +
      `• **⚔️ 1v1 Duels:** Play a 12s Blitz, pick a **Roast Sticker**, send \`?duel=...\` to a friend & track your **Win/Loss Rivalry**!\n` +
      `• **🔗 Referrals:** Share \`?ref=YOURNAME\` to earn **+500 XP** per friend & unlock Campus Tiers!`,
  },
  {
    id: 'daily_loot',
    keywords: ['loot', 'loot box', 'chest', 'hat', 'hats', 'shades', 'crown', 'halo', 'shield', 'streak shield', '2x boost', 'arcade boost'],
    samples: [
      'daily mystery loot box',
      'how to get wallet pet hats',
      'streak freeze shield',
      '2x arcade boost',
      '7 day ladder chest',
    ],
    reply: () =>
      `🎁 **Daily Mystery Loot Box (7-Day Ladder):**\n\n` +
      `• Click **🎁 Loot** in the top header once every day to crack a Mystery Chest!\n` +
      `• **Rewards:**\n` +
      `  1. **🎩 Wallet Pet Hats:** Unlock & equip \`🕶️ Cool Shades\`, \`👑 Saver Crown\`, \`😇 Angel Halo\`, or \`🎓 Hostel Legend\` on your Wallet Pet!\n` +
      `  2. **⚡ 2× Arcade Boost:** Doubles your next **Play & Save 🎮** Arcade round payout.\n` +
      `  3. **🛡️ Streak Shield:** Automatically saves your 7-day ladder if you miss a day!`,
  },
  {
    id: 'dream_goal_cart_dilemma',
    keywords: ['dream goal', 'goal bar', 'saving for', 'harmless cart', 'snowball', 'stack', 'daily dilemma', 'dilemma'],
    samples: [
      'dream goal savings bar',
      'harmless cart snowball mode',
      'stack multiple small buys',
      'daily dilemma willpower test',
    ],
    reply: () =>
      `🎯 **Dream Goal, 🛒 Harmless Cart & 🗓️ Daily Dilemma:**\n\n` +
      `• **🎯 Dream Goal Bar:** Set a real target (e.g., *Goa Trip ₹15,000*) right below the Hero Card—every rupee saved fills your bar to 100%!\n` +
      `• **🛒 Harmless Cart:** Expand it to stack multiple small "harmless" buys (Coffee + Case + Tee) and see their combined snowball cost.\n` +
      `• **🗓️ Daily Dilemma:** Answer 1 fresh impulse scenario each day for a real savings bonus!`,
  },
  {
    id: 'cooling_vault',
    keywords: ['24h', '24 h', '24 hour', '24 hours', 'cooling', 'vault', 'lock impulse', 'cooling off'],
    samples: [
      '24 h',
      '24h vault',
      'what is 24h cooling off vault',
      'how to use 24 hour vault',
      'lock impulse 2x bonus',
    ],
    reply: () =>
      `🤝 **24h Cooling-Off Vault — What It Is & How to Use It:**\n\n` +
      `• **What it is:** A 24-hour willpower lock that stops impulse buying by rewarding you for waiting!\n` +
      `• **How to use:** Open **🤝 24h Vault** in Fun Tools, lock your item for 24h, and when you cancel it (**"I Survived! Cancel & Claim 2×"**), you earn **2× the item's price** in **🛡️ Total Saved**!`,
  },
  {
    id: 'lie_detector',
    keywords: ['lie detector', 'polygraph', 'ecg', 'hold scanner', 'fingerprint'],
    samples: [
      'lie detector polygraph',
      'how does lie detector work',
      'ecg scanner heart rate',
      'hold button 3 seconds',
    ],
    reply: () =>
      `🫀 **Polygraph Lie Detector:**\n\n` +
      `Open **🫀 Lie Detector** in Fun Tools (or it auto-alerts on costly ₹10,000+ items!). **Press and HOLD** the scanner button for **3 seconds** while the ECG spikes—get busted and save the money!`,
  },
  {
    id: 'breakup_letter',
    keywords: ['breakup', 'breakup letter', 'savings account letter', 'love letter'],
    samples: [
      'breakup letter',
      'savings account breakup',
      'how to download breakup letter',
    ],
    reply: () =>
      `💔 **Bank Account Breakup Letter:**\n\n` +
      `Open **💔 Breakup Letter** in Fun Tools (auto-alerts on ₹15,000+ items!). Read a dramatic breakup letter from your Savings Account and download it as a PNG or forgive & save!`,
  },
  {
    id: 'payday_sniper',
    keywords: ['payday', 'sniper', 'bank balance', 'account balance', 'daily budget', 'allowance'],
    samples: [
      'payday sniper',
      'current account balance',
      'how many days until payday',
      'daily survival budget',
    ],
    reply: () =>
      `🎯 **Payday Sniper:**\n\n` +
      `Open **🎯 Payday Sniper** in Fun Tools, enter your **Current Bank Balance** and **Days Until Payday**, and see how badly this single impulse shrinks your daily survival budget!`,
  },
  {
    id: 'group_poll',
    keywords: ['poll', 'group poll', 'ask friends', 'vote', 'buy vs save'],
    samples: [
      'group poll',
      'ask friends to vote',
      'buy it vs save your money poll',
      'share poll link whatsapp',
    ],
    reply: () =>
      `🆚 **Live Group Poll:**\n\n` +
      `Open **🆚 Group Poll** in Fun Tools to generate a live MongoDB poll link (\`?poll=...\`). Drop it in WhatsApp so friends can vote **Buy It 🛍️** vs **Save Your Money 🫡** in real time!`,
  },
  {
    id: 'two_am_ticker',
    keywords: ['2am', '2 am', 'danger zone', 'economy ticker', 'late night', 'ticker'],
    samples: [
      '2 am danger zone',
      'late night guilt multiplier',
      'personal economy ticker',
      'green red stock ticker',
    ],
    reply: () =>
      `🌙 **2 AM Danger Zone & 📉 Personal Economy Ticker:**\n\n` +
      `• **2 AM Danger Zone:** Auto-activates between **11 PM and 4 AM** (or toggle **🌙 2 AM Mode** in the header) adding **+12 Guilt pts**!\n` +
      `• **Economy Ticker:** The scrolling stock strip below the header tracks your live Cart Index, Net Worth Saved, and Streak!`,
  },
  {
    id: 'surprise_boss',
    keywords: ['surprise me', 'boss fight', 'chaos mode', 'runaway', 'shield', 'decoy', 'speedrun', 'mutation', 'daily mutation', 'daily champ'],
    samples: [
      'how to beat surprise me button',
      'surprise me boss fight stages',
      'daily boss mutation',
      'chaos mode how does it work',
      'speedrun timer leaderboard',
    ],
    reply: () =>
      `😈 **10-Stage "Surprise Me" Boss + ⚡ Daily Mutations:**\n\n` +
      `• **Daily Mutations:** Every day has a fresh modifier (**🐜 Tiny Target**, **👯 6 Decoys**, **⚡ 155px Turbo Radar**, **🛡️ 5-HP Iron Boss**, or **🌪️ Dizzy Spin**)!\n` +
      `• **The Chase:** Click **Surprise Me 🎲** to start the timer. Dodge decoys (+0.50s penalty!), survive Ghost & Blur stages, crack the Boss Shield, and click Stage 10!\n` +
      `• **Reward:** Unlocks **Secret 💎 Billionaire Mode** and lets you claim **👑 Daily Champ** on Today's Mutation Leaderboard!`,
  },
  {
    id: 'skins',
    keywords: ['skin', 'skins', 'theme', 'themes', 'win95', 'windows 95', 'palette'],
    samples: [
      'how to unlock skins themes',
      'windows 95 win95 retro skin',
      'change theme palette',
    ],
    reply: (ctx) =>
      `🎨 **UI Skins** (Unlocked: ${ctx.unlockedSkins.length}/2):\n\n` +
      `• **🎨 Neo-Brutalist:** Default crisp white & bold shadows.\n` +
      `• **💾 Windows 95 Retro:** Win **Play & Save 🎮** OR click **"You Convinced Me 🫡"** in **Battle Mode ⚔️** (or use *"Skip & Unlock All"* in the **🎨 Palette** menu).`,
  },
  {
    id: 'easter_eggs',
    keywords: ['easter egg', 'easter eggs', 'secret', 'secrets', 'iphone', 'macbook', 'crypto', 'bitcoin', 'chai', 'momos', 'samosa', 'gift'],
    samples: [
      'secret easter eggs keywords',
      'hidden features tricks',
      'iphone crypto bitcoin chai gym gift',
      'secret billionaire mode',
    ],
    reply: () =>
      `🥚 **Secret Keyword Easter Eggs** (Type in *"What are you about to buy?"*):\n\n` +
      `• **\`iphone\` / \`macbook\`:** Kidney Protection Mode 🚨\n` +
      `• **\`crypto\` / \`bitcoin\`:** Live ±15% volatility every 1.2s 📉\n` +
      `• **\`chai\` / \`momos\` / \`samosa\`:** 0% Guilt — Supreme Court Approved ✅\n` +
      `• **\`gym\` / \`protein\`:** Auto-switches to Gym Bro Mode 💪\n` +
      `• **\`gift\` / \`mom\` / \`dad\`:** Drops Guilt to 10% Wholesome ❤️\n` +
      `• *Bonus:* Catching the Surprise Me Boss can unlock **💎 Billionaire Mode**!`,
  },
  {
    id: 'arcade',
    keywords: ['arcade', 'play and save', 'fruit ninja', 'slash', 'emi bomb', 'combo'],
    samples: [
      'play and save arcade game',
      'fruit ninja slash emojis',
      'emi bomb credit card trap',
      'combo multiplier',
    ],
    reply: () =>
      `🎮 **"Cancel the Impulse!" Arcade Mini-Game:**\n\n` +
      `Click **Play & Save 🎮** on any card! Swipe/tap flying unit emojis for 15s to build a **x5 Combo** (avoid **💣 EMI Bombs** & **💳 Credit Card Traps**). Tip: Crack **🎁 Loot** for a **2× Arcade Boost**!`,
  },
  {
    id: 'battle_mode',
    keywords: ['battle', 'vs', 'this vs that', 'challenger', 'convinced me', 'custom battle', 'a vs b'],
    samples: [
      'battle mode this vs that',
      'custom item a vs b showdown',
      'you convinced me still buying it',
    ],
    reply: () =>
      `⚔️ **Battle Mode (Smart Challenger & Custom A vs. B):**\n\n` +
      `Click **Battle ⚔️** in the Hero Card! Pit your impulse against a funny same-price alternative, OR switch to **⚖️ Custom A vs. B** to compare two real items you're torn between!`,
  },
  {
    id: 'receipt_wrapped_copy',
    keywords: ['receipt', 'story', 'wrapped', 'regret wrapped', 'png', 'download', 'share', 'copy roast'],
    samples: [
      'print impulse receipt',
      'instagram story card',
      'regret wrapped stats',
      'copy roast on card',
    ],
    reply: () =>
      `🧾 **Receipts, Story Cards, 📊 Regret Wrapped & 📋 Copy Roast:**\n\n` +
      `• **Print Impulse Receipt 🧾:** Export a thermal store receipt or 9:16 Story PNG.\n` +
      `• **📊 Regret Wrapped:** View your personal savings & mode stats.\n` +
      `• **📋 Copy icon on any Card:** Copies that unit's roast straight to clipboard in 1 tap!`,
  },
  {
    id: 'fun_tools',
    keywords: ['fun tools', 'spin random', 'kundali', 'seesaw', 'math lock', 'free delivery', 'captcha', 'mugshot', 'roulette', 'broke date', 'buy anyway', 'fake update'],
    samples: [
      'fun tools tabs spin random',
      'free delivery trap kundali seesaw math lock',
      'crime mugshot friend roulette broke date',
      'buy anyway windows update',
    ],
    reply: () =>
      `🧰 **15 Fun Tools & Chaos Traps (3 Tabs + 🎲 Spin Random):**\n\n` +
      `Filter by **🔥 All**, **🎮 Games & Reality**, or **🧪 Pranks & Social**—or hit **🎲 Spin Random**!\n` +
      `Includes: **🏠 Hostel Squad**, **🫀 Lie Detector**, **⚖️ Need-It Seesaw**, **🎡 Friend Roulette**, **📸 Crime Mugshot**, **📅 Broke Date**, **🚚 Free Delivery Trap**, **🪐 Impulse Kundali**, **🧮 Math Lock**, **💻 Buy Anyway (Update)**, **📊 Regret Wrapped**, **💔 Breakup Letter**, **🤝 24h Vault**, **🎯 Payday Sniper**, and **🆚 Group Poll**!`,
  },
  {
    id: 'guilt_life_1995',
    keywords: ['guilt', 'guilt meter', 'hours of your life', 'life cost', '1995', 'inflation', 'time travel', 'kidney', 'link', 'amazon', 'flipkart', 'myntra', 'devil', 'angel'],
    samples: [
      'how does guilt meter calculate score',
      'hours of your life converter',
      '1995 time travel inflation',
      'kidney exchange rate link paster',
      'devil angel advice toggle',
    ],
    reply: () =>
      `📊 **Multi-Factor Guilt Meter & Reality Strips:**\n\n` +
      `• **🔥 Impulse Guilt Meter:** Calculates a real 0–100% score using **Price Base**, **% of Your Monthly Income** (if set in Life Hours), **Item Category** (Essential vs. High-Impulse), and **🌙 2 AM Tax**—plus **😇 Angel / 😈 Devil** advice & **🤖 Need-It CAPTCHA**!\n` +
      `• **🔗 Link Paster:** Paste Amazon/Flipkart/Myntra/Blinkit URLs into the item box.\n` +
      `• **⏳ Life Hours, 🫘 Kidney Rate & 🕰️ 1995 Time-Travel:** Live cost breakdowns on the home page.`,
  },
  {
    id: 'india_feed_location',
    keywords: ['india feed', 'live feed', 'confession', 'respect', 'clown', 'city vs city', 'college vs college', 'broke o meter', 'unlock', 'location', 'state'],
    samples: [
      'how to unlock live feed and broke o meter',
      'india impulse feed city state college',
      'respect clown upvote roast feed',
    ],
    reply: () =>
      `🇮🇳 **Location-Locked Live India Feed & Broke-O-Meter:**\n\n` +
      `Scroll below the Conversion Grid and click **🔓 Unlock with My Location 📍**! Enter your **City, State & College** to view real entries from MongoDB, post resists/confessions, and climb the Top 10 City & College rankings!`,
  },
  {
    id: 'hostel_squad',
    keywords: ['hostel', 'squad', 'squads', 'room code', 'roommate'],
    samples: [
      'how do hostel squads work',
      'hostel squad room code 4 letter',
      'create join squad roommates',
    ],
    reply: () =>
      `🏠 **Hostel Squads:**\n\n` +
      `Open **🏠 Hostel Squad** in Fun Tools to create or join a 4-letter room code (like \`CHAI\`). Log resisted impulses—#1 becomes **👑 Squad Saver** and last place gets **🤡 Certified Impulse Spender**!`,
  },
  {
    id: 'serial_mode',
    keywords: ['serial mode', 'dhoom tana', 'daily soap', 'zoom'],
    samples: [
      'serial mode dhoom tana nana',
      'indian daily soap zoom',
    ],
    reply: () =>
      `🎬 **Serial Mode:**\n\n` +
      `Toggle **🎬 Serial Mode** in the top header—crossing ₹2k, ₹10k, or ₹50k triggers a 3× Indian TV daily-soap zoom + lightning flash + dramatic synth stabs!`,
  },
  {
    id: 'leaderboard_auth',
    keywords: ['leaderboard', 'login', 'register', 'signup', 'account', 'rank'],
    samples: [
      'leaderboard rank score account',
      'login register signup',
      'mongodb database save score',
    ],
    reply: () =>
      `🏆 **All-Time & Daily Mutation Leaderboards:**\n\n` +
      `Click **Leaderboard** in the header to Register/Login and compare real speedrun times against other players—both **🏆 All-Time** and **⚡ Today's Mutation**!`,
  },
  {
    id: 'wallet_pet',
    keywords: ['wallet pet', 'mascot', 'reality check', 'incoming call', 'mom call', 'future you'],
    samples: [
      'wallet pet mascot bottom left',
      'googly eyes fainted ghost',
      'reality check incoming call mom',
    ],
    reply: () =>
      `👛 **Wallet Pet & 📞 Reality Check:**\n\n` +
      `• **Wallet Pet:** Bottom-left buddy with cursor-tracking eyes, mood reactions, and unlockable hats from **🎁 Loot**!\n` +
      `• **Reality Check 📞:** Simulates a live phone call from **Mom 🩴** or **Future You (2035) 👴** roasting your cart.`,
  },
  {
    id: 'meltdown_custom_streak',
    keywords: ['do not press', 'meltdown', 'financial collapse', 'custom unit', 'streak', 'badges'],
    samples: [
      'do not press button footer',
      'financial collapse gravity meltdown',
      'add custom unit streak badges',
    ],
    reply: () =>
      `🧩 **More Hidden Gems:**\n\n` +
      `• **🚨 DO NOT PRESS (Footer):** Collapses every card on the page under gravity until you click *"Fine, Fix It 🔧"*!\n` +
      `• **🔥 Streak Pill (Header):** Tracks daily no-spend streaks & collector badges.\n` +
      `• **+ Add Custom Unit:** Create your own unit at the end of the grid!`,
  },
  {
    id: 'roast_cart',
    keywords: ['roast', 'worth it', 'should i buy', 'my cart', 'how much saved'],
    samples: [
      'roast my cart should i buy this',
      'is it worth it advice',
      'what am i buying right now',
      'how much have i saved',
    ],
    reply: (ctx) => {
      const sym = ctx.currency === 'INR' ? '₹' : '$';
      const formatted = `${sym}${Math.round(ctx.displayedPrice).toLocaleString('en-IN')}`;
      const savedFormatted = `${sym}${Math.round(
        ctx.currency === 'INR' ? ctx.totalSavedInr : ctx.totalSavedInr / ctx.inrPerUsd
      ).toLocaleString('en-IN')}`;
      const item = ctx.itemName || 'mystery impulse';

      if (ctx.priceInInr <= 0) {
        return `🧘‍♂️ Your cart is at **${sym}0**! Peak financial enlightenment. Total saved so far: **${savedFormatted}**!`;
      }
      if (ctx.priceInInr >= 10000) {
        return `🚨 **Real talk:** ${formatted} for **${item}**?! That's **${(
          ctx.priceInInr / 15
        ).toFixed(0)} Tapri Chais** and **${((ctx.priceInInr / 1000000) * 100).toFixed(
          2
        )}% of 1 Kidney**! Try **Battle ⚔️**, **🫀 Lie Detector**, or **🤝 24h Vault** before you cave. (Total saved: **${savedFormatted}**)`;
      }
      return `👀 **${formatted}** for **${item}** in **${ctx.modeLabel}** mode! That's **${Math.round(
        ctx.priceInInr / 50
      )} plates of momos** you're trading away. (Total saved: **${savedFormatted}**)`;
    },
  },
  {
    id: 'greeting',
    keywords: ['hi', 'hello', 'hey', 'yo', 'sup', 'who are you'],
    samples: [
      'hi hello hey yo sup',
      'good morning evening',
      'how are you doing',
      'who are you',
    ],
    reply: () =>
      `Hey there! 👋 I'm **WorthIt AI**, your sarcastic financial wingman. Ask me **"How to play?"**, **"What is 24 h?"**, **"Daily Loot"**, **"Daily Mutation"**, or **"Roast my cart!"**`,
  },
  {
    id: 'thanks_bye',
    keywords: ['thanks', 'thank you', 'awesome', 'cool', 'bye', 'goodbye'],
    samples: [
      'thanks thank you awesome cool nice',
      'haha lol funny',
      'bye goodbye see ya',
    ],
    reply: () =>
      `Anytime! 😎 Remember: every rupee you resist is another plate of momos saved. Crack your **🎁 Loot** chest and check **Battle ⚔️** whenever you need backup!`,
  },
];

// Precompute IDF across all intent sample documents
const ALL_DOCS = INTENTS.map((intent) => tokenize(intent.samples.join(' ')));
const DOC_COUNT = ALL_DOCS.length;
const DF = {};

ALL_DOCS.forEach((tokens) => {
  const unique = new Set(tokens);
  unique.forEach((t) => {
    DF[t] = (DF[t] || 0) + 1;
  });
});

function toTfIdfVector(tokens) {
  const tf = {};
  tokens.forEach((t) => {
    tf[t] = (tf[t] || 0) + 1;
  });
  const vec = {};
  const len = Math.max(1, tokens.length);
  Object.keys(tf).forEach((t) => {
    const idf = Math.log((DOC_COUNT + 1) / ((DF[t] || 0) + 1)) + 1;
    vec[t] = (tf[t] / len) * idf;
  });
  return vec;
}

const INTENT_VECTORS = ALL_DOCS.map((tokens) => toTfIdfVector(tokens));

function cosineSim(vecA, vecB) {
  let dot = 0;
  let magA = 0;
  let magB = 0;
  for (const k of Object.keys(vecA)) {
    magA += vecA[k] * vecA[k];
    if (vecB[k]) dot += vecA[k] * vecB[k];
  }
  for (const k of Object.keys(vecB)) {
    magB += vecB[k] * vecB[k];
  }
  if (magA === 0 || magB === 0) return 0;
  return dot / (Math.sqrt(magA) * Math.sqrt(magB));
}

function computeKeywordBoost(lower, compactLower, keywords = []) {
  let boost = 0;
  for (const kw of keywords) {
    const k = kw.toLowerCase();
    const kCompact = k.replace(/\s+/g, '');
    if (lower === k || compactLower === kCompact) {
      boost = Math.max(boost, 0.95);
    } else if (lower.includes(k) || (kCompact.length >= 2 && compactLower.includes(kCompact))) {
      boost = Math.max(boost, 0.55);
    }
  }
  return boost;
}

export function getChatbotReply(userMessage, context) {
  const clean = String(userMessage || '').trim();
  if (!clean) {
    return 'Type a question—like **"How to play?"**, **"What is 24 h?"**, **"Daily Loot"**, or **"Roast my cart!"**';
  }

  const lower = clean.toLowerCase();
  const compactLower = lower.replace(/\s+/g, '');
  const queryTokens = tokenize(clean);
  const queryVec = toTfIdfVector(queryTokens);

  let bestIdx = -1;
  let bestScore = 0;

  INTENT_VECTORS.forEach((intentVec, idx) => {
    const tfidfScore = cosineSim(queryVec, intentVec);
    const kwBoost = computeKeywordBoost(lower, compactLower, INTENTS[idx].keywords);
    const totalScore = tfidfScore + kwBoost;
    if (totalScore > bestScore) {
      bestScore = totalScore;
      bestIdx = idx;
    }
  });

  if (bestIdx >= 0 && bestScore >= 0.08) {
    return INTENTS[bestIdx].reply(context);
  }

  if (lower.includes('?')) {
    return `Good question! 🤔 Ask me about any feature by name—like **"24 h"**, **"Daily Loot"**, **"Daily Mutation"**, **"Dream Goal"**, **"Guilt Meter"**, **"Lie Detector"**, or **"How to play?"**!`;
  }

  return `Haha, I hear you! 😄 Ask me about any feature—like **"24 h"**, **"Daily Loot"**, **"How to play?"**, **"Secret Easter Eggs"**, or **"Roast my cart!"**.`;
}
