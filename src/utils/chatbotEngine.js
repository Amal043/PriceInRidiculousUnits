/**
 * Client-side ML-style Intent Classifier (TF-IDF + Cosine Similarity + Context Injection)
 * Knows every feature of WorthIt? (Phases 1–13) and can also chat naturally.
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
      `1. **Enter Your Impulse:** Type what you're about to buy (or paste an **Amazon / Flipkart / Myntra link**!) and its price.\n` +
      `2. **Switch Modes:** Compare in **🎓 College Student**, **💪 Gym Bro**, **🩴 Indian Parent**, **💻 Bengaluru Tech Bro**, **🚆 Mumbai Hustler**, or unlock **💎 Billionaire Mode**!\n` +
      `3. **Check Your Damage:** Watch the **Impulse Guilt Meter**, **💍 Shaadi.com Bio**, **🫘 Kidney Exchange Rate**, **⏳ Life Hours**, **💎 Ambani Earn Time**, and **🕰️ 1995 Inflation**.\n` +
      `4. **Play Mini-Games & Fun Tools:**\n` +
      `   • Click **Play & Save 🎮** on any card for the 15s Fruit-Ninja arcade game.\n` +
      `   • Try **Battle ⚔️**, **Reality Check 📞**, or the glowing **⚡ FUN TOOLS & CHAOS TRAPS** bar (🏠 Hostel Squad, 🎡 Friend Roulette, 📸 Crime Mugshot, 📅 Broke Date, 🚚 Free Delivery Trap, 🪐 Kundali, ⚖️ Seesaw, 🧮 Math Lock, 💻 Buy Anyway, 📊 Regret Wrapped).\n` +
      `5. **Build Your Streak:** Earn **🔥 Daily No-Spend Streak** badges, challenge friends with **⚔️ Challenge Links**, and beat the **10-Stage Runaway "Surprise Me 🎲"** boss!`,
  },
  {
    id: 'surprise_boss',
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
      `• **Stages 1–3:** It leaps to corners, dodges before your cursor touches it (110px radar), shrinks & flips upside down!\n` +
      `• **Stage 4 (Decoy Swarm):** Spawns **4 fake clones**. Clicking a fake adds a **+0.50s penalty**!\n` +
      `• **Stages 5–8:** Fake "Loading 99%" disguise, Ghost invisibility, bottom slip, and 3x orbital teleport.\n` +
      `• **Stage 9 (Boss Shield):** Tap/click it **3 times** to crack its 3 HP shield!\n` +
      `• **Stage 10:** It surrenders! Click it to trigger a **Jackpot Reel, Mystery Crate, or Matrix Decrypt** reveal + unlock **Hacker Terminal** skin & submit your time to the **MongoDB Speedrun Leaderboard**!`,
  },
  {
    id: 'skins',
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
      `• *Tip:* Click the **🎨 Palette** icon in the top header to switch skins (or use *"Skip & Unlock All"* inside it).`,
  },
  {
    id: 'easter_eggs',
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
    samples: [
      'play and save arcade game',
      'fruit ninja slash emojis',
      'emi bomb credit card trap',
      'combo multiplier',
    ],
    reply: () =>
      `🎮 **"Cancel the Impulse!" Arcade Mini-Game:**\n\n` +
      `Click **Play & Save 🎮** on any conversion card! You have **15 seconds** to swipe/tap flying unit emojis to build up to a **x5 Combo** and add real savings to your **🛡️ Total Saved** counter. Avoid **💣 EMI Bombs** and **💳 Credit Card Traps** (they cost -2s and reset your combo)!`,
  },
  {
    id: 'fun_tools',
    samples: [
      'fun tools roulette mugshot broke date',
      'free delivery trap kundali seesaw math lock',
      'buy anyway update fake bsod',
      'which fun tool is the funniest',
      'what do the fun tools do',
    ],
    reply: () =>
      `🧰 **All Fun Tools & Chaos Traps (look for the glowing RGB bar!):**\n\n` +
      `• **🏠 Hostel Squad:** Private 4-letter room codes to compete with roommates!\n` +
      `• **🎡 Friend Roulette:** Spin a wheel with 2–8 friends to decide who pays the bill.\n` +
      `• **📸 Crime Mugshot:** Generate & download a police lineup PNG of your impulse crime.\n` +
      `• **📅 Broke Date:** Simulate your 30-day month to see which day you go broke.\n` +
      `• **🚚 Free Delivery Trap:** See how "saving ₹40 on delivery" costs ₹1,700+ in junk & hidden fees.\n` +
      `• **🪐 Impulse Kundali:** 36-Guna astrology matchmaker for your cart.\n` +
      `• **⚖️ Need-It Seesaw:** Physics-cursed slider where gravity fights you (funniest chaos trap!).\n` +
      `• **🧮 Math Lock:** 3-question speed test (with an impossible Q3 troll).\n` +
      `• **💻 Buy Anyway (Update):** Fake Windows Update that deletes your impulse!\n` +
      `• **🫀 Lie Detector:** Hold the ECG scanner for 3s to test if you actually need it.\n` +
      `• **💔 Breakup Letter:** Downloadable breakup letter from your Savings Account.\n` +
      `• **🤝 24h Vault:** Lock an impulse for 24h and earn a 2× bonus if you cancel!\n` +
      `• **🎯 Payday Sniper:** Enter your real bank balance to see your daily survival budget until payday.\n` +
      `• **🆚 Group Poll:** Create a live MongoDB poll link for WhatsApp friends to vote Buy It vs Save Your Money!\n` +
      `• **🌙 2 AM Danger Zone & 📉 Economy Ticker:** Auto-activates 11 PM–4 AM with 2× Guilt + live Personal Economy ticker.`,
  },
  {
    id: 'india_feed',
    samples: [
      'india impulse feed live feed post confession',
      'respect clown upvote roast feed',
      'how does the live feed work',
    ],
    reply: () =>
      `🇮🇳 **Live India Impulse Feed:**\n\n` +
      `Scroll below the Conversion Grid! You can post what you **🫡 Resisted** or **🤡 Bought** right from your Hero cart, and vote **🫡 Respect** or **🤡 Clown** on other people's confessions across India!`,
  },
  {
    id: 'broke_o_meter',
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
        )}% of 1 Kidney**! Try **Battle ⚔️** or **Reality Check 📞** before you regret it. (Total saved so far: **${savedFormatted}**)`;
      }
      return `👀 **${formatted}** for **${item}** in **${ctx.modeLabel}** mode! That's **${Math.round(
        ctx.priceInInr / 50
      )} plates of momos** you're trading away. (Total saved so far: **${savedFormatted}**)`;
    },
  },
  {
    id: 'greeting',
    samples: [
      'hi hello hey yo sup',
      'good morning evening',
      'how are you doing',
      'who are you',
    ],
    reply: () =>
      `Hey there! 👋 I'm **WorthIt AI**, your sarcastic financial wingman. Ask me **"How to play?"**, **"How to beat the Surprise Me boss?"**, **"Secret Easter eggs"**, or **"Roast my cart!"**`,
  },
  {
    id: 'thanks_bye',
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

export function getChatbotReply(userMessage, context) {
  const clean = String(userMessage || '').trim();
  if (!clean) {
    return 'Type a question—like **"How to play?"** or **"Roast my cart!"**';
  }

  const queryTokens = tokenize(clean);
  const queryVec = toTfIdfVector(queryTokens);

  let bestIdx = -1;
  let bestScore = 0;

  INTENT_VECTORS.forEach((intentVec, idx) => {
    const score = cosineSim(queryVec, intentVec);
    if (score > bestScore) {
      bestScore = score;
      bestIdx = idx;
    }
  });

  if (bestIdx >= 0 && bestScore >= 0.08) {
    return INTENTS[bestIdx].reply(context);
  }

  // Conversational fallback when no strong intent matched
  const lower = clean.toLowerCase();
  if (lower.includes('?')) {
    return `Good question! 🤔 While I specialize in **WorthIt?** (how to play, the 10-Stage Boss Fight, Fun Tools, Secret Easter Eggs, and roasting your cart), you can ask me about any button on screen—or try **"How to play?"** for the full tour!`;
  }

  return `Haha, I hear you! 😄 If you want to explore the game, ask me **"How to play?"**, **"Secret Easter Eggs"**, **"How to unlock skins?"**, or **"Roast my cart!"**.`;
}
