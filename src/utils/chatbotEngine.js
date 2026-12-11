/**
 * Client-side ML-style Intent Classifier (TF-IDF + Cosine Similarity + Keyword Boost + Context Injection)
 * Knows every feature of WorthIt? (Phases 1–15) and can also chat naturally.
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
      `1. **Enter Your Impulse:** Type what you're about to buy (or paste an **Amazon / Flipkart / Myntra / Blinkit link**!) and its price.\n` +
      `2. **Switch Modes:** Compare in **🎓 College Student**, **💪 Gym Bro**, **🩴 Indian Parent**, **💻 Bengaluru Tech Bro**, **🚆 Mumbai Hustler**, or unlock **💎 Billionaire Mode**!\n` +
      `3. **Check Your Damage:** Watch the **Impulse Guilt Meter**, **💍 Shaadi.com Bio**, **🫘 Kidney Exchange Rate**, **⏳ Life Hours**, **💎 Ambani Earn Time**, and **🕰️ 1995 Inflation**.\n` +
      `4. **Play Mini-Games & Fun Tools:**\n` +
      `   • Click **Play & Save 🎮** on any card for the 15s Fruit-Ninja arcade game.\n` +
      `   • Try **Battle ⚔️**, **Reality Check 📞**, **Print Impulse Receipt 🧾**, or the glowing **⚡ FUN TOOLS & CHAOS TRAPS** bar!\n` +
      `5. **Build Your Streak:** Earn **🔥 Daily No-Spend Streak** badges, lock impulses in the **🤝 24h Vault**, and beat the **10-Stage Runaway "Surprise Me 🎲"** boss!`,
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
      `• **How to use it:**\n` +
      `  1. Enter your item & price in the Hero Card, then click **🤝 24h Vault** in the **⚡ FUN TOOLS & CHAOS TRAPS** bar.\n` +
      `  2. Click **"Lock in 24h Vault"** to start a real 24-hour countdown saved in your browser.\n` +
      `  3. Come back later: if you cancel the impulse (**"I Survived! Cancel & Claim 2×"**), you earn **2× the item's price** in **🛡️ Total Saved**!`,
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
      `🫀 **Polygraph Lie Detector — What It Is & How to Use It:**\n\n` +
      `• **What it is:** A fake biometric ECG scanner that tests if you *actually* need that expensive item (it auto-pops on ₹10,000+ purchases, or open it anytime!).\n` +
      `• **How to use it:**\n` +
      `  1. Click **🫀 Lie Detector** in the **⚡ FUN TOOLS & CHAOS TRAPS** bar.\n` +
      `  2. **Press and HOLD** the scanner button for **3 full seconds** while the live ECG line spikes and beeps.\n` +
      `  3. Watch the verdict—if your heart rate spikes, it exposes the lie and lets you **Save the Money**!`,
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
      `💔 **Bank Account Breakup Letter — What It Is & How to Use It:**\n\n` +
      `• **What it is:** A dramatic, emotional breakup letter written *by* your Savings Account when you try to buy something way too expensive (auto-triggers on ₹15,000+ items!).\n` +
      `• **How to use it:**\n` +
      `  1. Click **💔 Breakup Letter** in the Fun Tools bar (or enter ₹15,000+).\n` +
      `  2. Read your Savings Account's heartbreak about your entered item.\n` +
      `  3. Click **Download PNG** to share it or **Forgive & Save Money** to patch things up!`,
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
      `🎯 **Payday Sniper — What It Is & How to Use It:**\n\n` +
      `• **What it is:** A reality check that compares your impulse price against your **real current bank balance** and days left until payday.\n` +
      `• **How to use it:**\n` +
      `  1. Click **🎯 Payday Sniper** in the **⚡ FUN TOOLS & CHAOS TRAPS** bar.\n` +
      `  2. Enter your **Current Bank Balance** and **Days Until Next Salary / Pocket Money**.\n` +
      `  3. See your **Daily Survival Budget BEFORE vs. AFTER** buying this item (e.g., dropping from ₹600/day to ₹85/day!).`,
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
      `🆚 **Live Group Poll — What It Is & How to Use It:**\n\n` +
      `• **What it is:** A real MongoDB-backed live poll where friends vote **"Buy It 🛍️"** vs **"Save Your Money 🫡"**.\n` +
      `• **How to use it:**\n` +
      `  1. Click **🆚 Group Poll** in the Fun Tools bar.\n` +
      `  2. Click **"Create Live Poll"** to generate a unique shareable URL (\`?poll=...\`).\n` +
      `  3. Send it on WhatsApp—anyone who opens the link sees the live vote bar update in real time!`,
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
      `• **2 AM Danger Zone:** Automatically activates between **11 PM and 4 AM** (or preview it anytime!) with a **2× Late-Night Impulse Guilt** warning.\n` +
      `• **Personal Economy Ticker:** The scrolling stock-market strip below the header tracks your live **Cart Index**, **Net Worth Saved**, and **Streak Momentum** in real time!`,
  },
  {
    id: 'surprise_boss',
    keywords: ['surprise me', 'boss fight', 'chaos mode', 'runaway', 'shield', 'decoy', 'speedrun'],
    samples: [
      'how to beat surprise me button',
      'surprise me boss fight stages',
      'chaos mode how does it work',
      'why is the button running away',
      'shield hp stage 9 stage 10',
      'speedrun timer leaderboard',
    ],
    reply: () =>
      `😈 **The 10-Stage "Surprise Me" Boss Fight Guide:**\n\n` +
      `• **Start:** Click **Surprise Me 🎲** (bottom-right) to start the speedrun timer!\n` +
      `• **Stages 1–3:** It leaps to corners, dodges before your cursor touches it (110px radar), shrinks & flips upside down!\n` +
      `• **Stage 4 (Decoy Swarm):** Spawns **4 fake clones**. Clicking a fake adds a **+0.50s penalty**!\n` +
      `• **Stages 5–8:** Fake "Loading 99%" disguise, Ghost invisibility, bottom slip, and 3× orbital teleport.\n` +
      `• **Stage 9 (Boss Shield):** Tap/click it **3 times** to crack its 3 HP shield!\n` +
      `• **Stage 10:** It surrenders! Click it to trigger a **Jackpot Reel, Mystery Crate, or Matrix Decrypt** reveal + unlock **Hacker Terminal** skin & submit your time to the **MongoDB Speedrun Leaderboard**!`,
  },
  {
    id: 'skins',
    keywords: ['skin', 'skins', 'theme', 'themes', 'win95', 'windows 95', 'hacker', 'palette'],
    samples: [
      'how to unlock skins themes',
      'windows 95 win95 retro skin',
      'hacker terminal green theme',
      'change theme palette',
    ],
    reply: (ctx) =>
      `🎨 **Unlockable Retro UI Skins** (Unlocked: ${ctx.unlockedSkins.length}/3):\n\n` +
      `• **🎨 Neo-Brutalist:** Unlocked by default.\n` +
      `• **💾 Windows 95 Retro:** Win a round of **Play & Save 🎮** (Arcade) OR click **"You Convinced Me 🫡"** in **Battle Mode ⚔️**.\n` +
      `• **👾 Hacker Terminal:** Catch the **10-Stage Runaway "Surprise Me"** Boss!\n` +
      `• *How to switch:* Click the **🎨 Palette** icon in the top header (or click *"Skip & Unlock All"* inside it to preview!).`,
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
      `🥚 **Secret Keyword Easter Eggs** (Type these in *"What are you about to buy?"*):\n\n` +
      `• **\`iphone\` / \`macbook\`:** Triggers Kidney Protection Mode 🚨\n` +
      `• **\`crypto\` / \`bitcoin\`:** Live ±15% price volatility every 1.2s 📉\n` +
      `• **\`chai\` / \`momos\` / \`samosa\`:** 0% Guilt — Supreme Court Approved ✅\n` +
      `• **\`gym\` / \`protein\`:** Auto-switches to Gym Bro Mode 💪\n` +
      `• **\`gift\` / \`mom\` / \`dad\`:** Drops Guilt to 10% Wholesome ❤️\n` +
      `• *Bonus:* Catching the Surprise Me Boss can also unlock **💎 Billionaire Mode**!`,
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
      `🎮 **"Cancel the Impulse!" Arcade Mini-Game — How to Play:**\n\n` +
      `1. Click **Play & Save 🎮** on any conversion card.\n` +
      `2. You have **15 seconds** to swipe/tap flying unit emojis to build up to a **x5 Combo**.\n` +
      `3. Avoid **💣 EMI Bombs** and **💳 Credit Card Traps** (they cost -2s and reset your combo!).\n` +
      `4. Your score adds directly to **🛡️ Total Saved** and unlocks the **💾 Windows 95** skin!`,
  },
  {
    id: 'battle_mode',
    keywords: ['battle', 'vs', 'this vs that', 'challenger', 'convinced me'],
    samples: [
      'battle mode this vs that',
      'how does battle work',
      'you convinced me still buying it',
    ],
    reply: () =>
      `⚔️ **Battle Mode ("This vs. That") — How to Use:**\n\n` +
      `1. Click **Battle ⚔️** in the Hero Card.\n` +
      `2. Your impulse item faces off against a hilarious real-world alternative for the exact same price.\n` +
      `3. Click **Next Challenger 🔄** to cycle options, or **You Convinced Me 🫡** to add the price to **🛡️ Total Saved** & unlock the **Windows 95** skin!`,
  },
  {
    id: 'receipt_wrapped',
    keywords: ['receipt', 'story', 'wrapped', 'regret wrapped', 'png', 'download', 'share'],
    samples: [
      'print impulse receipt',
      'instagram story card',
      'regret wrapped stats',
      'download png share',
    ],
    reply: () =>
      `🧾 **Impulse Receipt, Story Card & 📊 Regret Wrapped:**\n\n` +
      `• **Print Impulse Receipt 🧾** (Hero Card): Generates a thermal paper store receipt OR 9:16 Instagram Story Card PNG you can download & share on WhatsApp/X.\n` +
      `• **📊 Regret Wrapped** (Fun Tools): Shows your personal Spotify-Wrapped-style stats—total saved, resists, favorite mode, and shareable summary card!`,
  },
  {
    id: 'kundali',
    keywords: ['kundali', 'guna', 'astrology', 'horoscope', 'zodiac', 'rashi', 'mangal'],
    samples: [
      'impulse kundali',
      '36 guna matchmaker',
      'astrology zodiac rashi',
    ],
    reply: () =>
      `🪐 **Impulse Kundali (36-Guna Matchmaker):**\n\n` +
      `Open **🪐 Impulse Kundali** in the Fun Tools bar, pick your Zodiac / Rashi sign, and click **Match Our Kundali**. Pandit-ji checks if your cart has *Mangal Dosh* and lets you **Listen to the Stars & Save Money**!`,
  },
  {
    id: 'seesaw',
    keywords: ['seesaw', 'gravity seesaw', 'slider', 'need it slider'],
    samples: [
      'gravity seesaw',
      'need it seesaw slider',
      'why does slider fall back down',
    ],
    reply: () =>
      `⚖️ **Gravity Seesaw ("Need-It Slider"):**\n\n` +
      `Open **⚖️ Need-It Seesaw** in Fun Tools and try dragging the slider to 100% if you genuinely need the item—gravity tilts the bar and pulls it right back to 0%!`,
  },
  {
    id: 'math_lock',
    keywords: ['math lock', 'alarmy', 'math test', 'equation'],
    samples: [
      'math lock',
      'alarmy math speed test',
      'impossible question 3',
    ],
    reply: () =>
      `🧮 **Alarmy-Style Math Lock:**\n\n` +
      `Open **🧮 Math Lock** in Fun Tools! Beat 2 timed math questions in 5s each to reach Question 3—an impossible boss equation designed to make you surrender and save your money!`,
  },
  {
    id: 'delivery_captcha',
    keywords: ['free delivery', 'delivery trap', 'captcha', 'prove you need it', 'mugshot', 'roulette', 'broke date', 'buy anyway', 'fake update', 'bsod'],
    samples: [
      'free delivery trap',
      'fake captcha prove you need it',
      'crime mugshot friend roulette broke date',
      'buy anyway windows update',
    ],
    reply: () =>
      `🧰 **More Fun Tools & Chaos Traps:**\n\n` +
      `• **🚚 Free Delivery Trap:** Watch how adding "₹300 junk to save ₹40 delivery" snowballs into absurd platform & rain-surge fees.\n` +
      `• **🤖 Prove You Need It:** Rigged 3×3 reCAPTCHA that always catches impulsive humans.\n` +
      `• **🎡 Friend Roulette:** Spin a wheel (2–8 friends) to pick who pays the bill!\n` +
      `• **📸 Crime Mugshot:** Generate & download a police lineup PNG of your impulse felony.\n` +
      `• **📅 Broke Date:** Simulate 30 days of chai/Zomato/auto habits to see the exact date your balance hits ₹0.\n` +
      `• **💻 Buy Anyway (Update):** Triggers a fake Windows Update that deletes your impulse!`,
  },
  {
    id: 'life_ambani_1995',
    keywords: ['hours of your life', 'life cost', 'ambani', 'elon', 'kohli', '1995', 'inflation', 'time travel', 'shaadi', 'kidney', 'link', 'amazon', 'flipkart', 'myntra'],
    samples: [
      'hours of your life converter',
      'how fast does ambani earn this',
      '1995 time travel inflation',
      'shaadi bio kidney exchange rate',
      'paste amazon flipkart link',
    ],
    reply: () =>
      `📊 **Live Reality Metrics on the Home Page:**\n\n` +
      `• **🔗 Link Paster:** Paste any Amazon/Flipkart/Myntra/Blinkit URL right into the item box to auto-extract the product name!\n` +
      `• **⏳ Hours of Your Life:** Expand below the Hero Card, enter your monthly salary/pocket money, and see how many hours of work/lectures this costs.\n` +
      `• **💎 Billionaire Flex Bar:** See how many milliseconds it takes **Ambani, Elon Musk, or Virat Kohli** to earn your cart.\n` +
      `• **💍 Shaadi Bio & 🫘 Kidney Rate:** Live updates on your marriage market value and % of 1 Kidney.\n` +
      `• **🕰️ 1995 Time-Travel:** Scroll below the grid to see how much 24K Gold, Petrol, or Cinema Tickets your money bought in 1995!`,
  },
  {
    id: 'custom_unit_streak',
    keywords: ['custom unit', 'add unit', 'streak', 'badges', 'badge', 'no spend', 'guilt meter', 'devil', 'angel'],
    samples: [
      'add custom unit',
      'daily no spend streak badges',
      'guilt meter devil angel advice',
    ],
    reply: () =>
      `🔥 **Streaks, Guilt Meter & Custom Units:**\n\n` +
      `• **🔥 No-Spend Streak:** Click **Claim Today's No-Spend** in the Streak widget to build your daily streak & unlock collector badges.\n` +
      `• **😈 Devil vs. 😇 Angel:** Inside the Guilt Meter card, toggle either button for funny tailored excuses or reality checks.\n` +
      `• **+ Add Custom Unit:** At the end of the conversion grid, create your own unit (emoji + name + price) saved in your browser!`,
  },
  {
    id: 'india_feed',
    keywords: ['india feed', 'live feed', 'confession', 'respect', 'clown'],
    samples: [
      'india impulse feed live feed post confession',
      'respect clown upvote roast feed',
      'how does the live feed work',
    ],
    reply: () =>
      `🇮🇳 **Live India Impulse Feed:**\n\n` +
      `Scroll below the Conversion Grid! You can post what you **🫡 Resisted** or **🤡 Bought** right from your Hero cart, and vote **🫡 Respect** or **🤡 Clown** on real entries across India!`,
  },
  {
    id: 'broke_o_meter',
    keywords: ['city vs city', 'college vs college', 'broke o meter', 'my city', 'my college'],
    samples: [
      'city vs city college vs college broke o meter',
      'roast my city spending',
      'set my city college location',
    ],
    reply: () =>
      `🏙️ **City vs. City & 🎓 College vs. College Broke-O-Meter:**\n\n` +
      `Set your City & College using the **📍 Set My City / College** pill right inside the Broke-O-Meter widget. Every time you post a **Resisted** impulse to the Live Feed, your city and college climb the Top 10 rankings!`,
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
      `🏠 **How Hostel Squads Work:**\n\n` +
      `1. Click **🏠 Hostel Squad** in the glowing RGB Fun Tools bar.\n` +
      `2. **Create Squad** to get a unique 4-letter code (like \`CHAI\` or \`MOMO\`) or **Join** an existing one.\n` +
      `3. Log your resisted impulses—#1 gets crowned **👑 Squad Saver**, while last place gets tagged **🤡 Certified Impulse Spender**!`,
  },
  {
    id: 'panic_serial',
    keywords: ['panic', 'shift p', 'excel', 'spreadsheet', 'serial mode', 'dhoom tana'],
    samples: [
      'panic mode boss coming excel spreadsheet',
      'shift p shortcut hide screen',
      'serial mode dhoom tana nana',
      'indian daily soap zoom',
    ],
    reply: () =>
      `🕶️ **Panic Mode & 🎬 Serial Mode:**\n\n` +
      `• **Panic Camouflage:** Click **🕶️ Panic** in the header or press **\`Shift + P\`** anytime to instantly disguise the screen as a boring Excel spreadsheet (\`Q4_Financial_Forecast_Final_v3.xlsx\`). Press \`Shift + P\` or click \`Sheet4 (Exit)\` to return!\n` +
      `• **Serial Mode:** Toggle **🎬 Serial Mode** in the header—crossing ₹2k, ₹10k, or ₹50k triggers a 3× Indian TV soap zoom + lightning flash + dramatic synth stabs!`,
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
      `🏆 **Speedrun Leaderboard:**\n\n` +
      `Click **Leaderboard** in the header (or after beating the 10-Stage Surprise Me Boss) to **Register/Login** with a username and avatar. Only **real registered players** are ranked on the MongoDB Atlas leaderboard by fastest catch time!`,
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
      `• **Wallet Pet:** Sits in the bottom-left with cursor-tracking eyes! It goes from happy (<₹500) to worried, panicked (💧), and fainted (👻) at ₹50,000+. Click it for a squeak & roast!\n` +
      `• **Reality Check 📞:** Simulates an incoming phone call from **Mom 🩴** or **Future You (2035) 👴** with a real ringtone and live roast transcript.`,
  },
  {
    id: 'meltdown',
    keywords: ['do not press', 'meltdown', 'financial collapse', 'crash economy'],
    samples: [
      'do not press button footer',
      'financial collapse gravity meltdown',
      'crash economy',
    ],
    reply: () =>
      `🚨 **DO NOT PRESS (Financial Collapse):**\n\n` +
      `At the bottom in the footer, there's a big red button. If you press it, the entire website's cards tilt and collapse under gravity! Don't worry—a **"Fine, Fix It 🔧"** button appears at the top to snap everything back.`,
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
        return `🧘‍♂️ Your cart is at **${sym}0**! You have achieved peak financial enlightenment. So far you've saved **${savedFormatted}**!`;
      }
      if (ctx.priceInInr >= 10000) {
        return `🚨 **Real talk:** ${formatted} for **${item}**?! That's **${(
          ctx.priceInInr / 15
        ).toFixed(0)} Tapri Chais** and **${((ctx.priceInInr / 1000000) * 100).toFixed(
          2
        )}% of 1 Kidney**! Try **Battle ⚔️**, **🫀 Lie Detector**, or **🤝 24h Vault** before you regret it. (Total saved so far: **${savedFormatted}**)`;
      }
      return `👀 **${formatted}** for **${item}** in **${ctx.modeLabel}** mode! That's **${Math.round(
        ctx.priceInInr / 50
      )} plates of momos** you're trading away. (Total saved so far: **${savedFormatted}**)`;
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
      `Hey there! 👋 I'm **WorthIt AI**, your sarcastic financial wingman. Ask me **"How to play?"**, **"What is 24 h?"**, **"How to beat Surprise Me?"**, **"Secret Easter eggs"**, or **"Roast my cart!"**`,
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
      `Anytime! 😎 Remember: every rupee you don't spend on 2 AM impulses is another plate of momos saved. Tap **Play & Save 🎮** or **Battle ⚔️** whenever you need backup!`,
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
    return 'Type a question—like **"How to play?"**, **"What is 24 h?"**, or **"Roast my cart!"**';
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

  // Conversational fallback when no strong intent matched
  if (lower.includes('?')) {
    return `Good question! 🤔 Ask me about any feature by name—like **"24 h"**, **"Lie Detector"**, **"Payday Sniper"**, **"Group Poll"**, **"Kundali"**, **"Seesaw"**, or **"How to play?"**!`;
  }

  return `Haha, I hear you! 😄 Ask me about any feature—like **"24 h"**, **"How to play?"**, **"Secret Easter Eggs"**, **"How to unlock skins?"**, or **"Roast my cart!"**.`;
}
