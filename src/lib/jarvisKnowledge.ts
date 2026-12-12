import type { JarvisLang } from "./jarvisEngine";

export const JOKES_EN: string[] = [
  "Why do programmers prefer dark mode? Because light attracts bugs.",
  "There are only 10 kinds of people in the world: those who understand binary and those who don't.",
  "A SQL query walks into a bar, walks up to two tables, and asks: 'Mind if I join you?'",
  "Why did the developer go broke? Because he used up all his cache.",
  "How many programmers does it take to change a light bulb? None — that's a hardware problem.",
  "I told my computer I needed a break, and now it won't stop sending me Kit-Kat ads.",
  "Debugging is like being the detective in a crime movie where you are also the murderer.",
  "Why was the JavaScript developer sad? Because he didn't Node how to Express himself.",
  "My code doesn't have bugs; it just develops unexpected random features.",
  "A QA engineer walks into a bar. Orders a beer. Orders 0 beers. Orders 999999999 beers. Orders a lizard. Orders -1 beers. Orders a ueicbksjdhd. First real customer walks in and asks where the bathroom is. The bar bursts into flames.",
  "Why do Java developers wear glasses? Because they don't C#.",
  "What's the object-oriented way to become wealthy? Inheritance.",
  "UDP jokes are risky — I'm never sure if you'll get them.",
  "TCP joke: 'Hi, I'd like to hear a TCP joke.' 'Hello, would you like to hear a TCP joke?' 'Yes, I'd like to hear a TCP joke.'",
  "To understand recursion, you must first understand recursion.",
  "There's no place like 127.0.0.1.",
  "Git push --force: because teamwork is optional when you're confident.",
  "99 little bugs in the code, 99 little bugs. Take one down, patch it around — 127 little bugs in the code.",
  "CSS is awesome... until a single `margin-left: 1px` moves the entire footer into Narnia.",
  "Why did the database administrator leave his wife? She had one-to-many relationships.",
  "A programmer's partner says: 'Go to the store and buy a loaf of bread. If they have eggs, buy a dozen.' The programmer comes back with 12 loaves of bread.",
  "Why did the function break up with the loop? It felt like they were going around in circles.",
  "Real programmers count from 0 — which means I've already told you 22 jokes.",
  "What is a programmer's favorite hangout place? Foo Bar.",
  "Why did the React component feel lonely? It lost its state after unmounting.",
  "Python programmers don't bite — unless you mess up their indentation.",
  "If at first you don't succeed, call it version 1.0.",
  "Documentation is like sex: when it's good, it's very good; when it's bad, it's better than nothing.",
  "A user interface is like a joke. If you have to explain it, it's not that good.",
  "Hardware is the part of the computer you can kick; software is the part you can only swear at.",
  "Why did the AI cross the road? To optimize the gradient on the other side.",
  "An optimist says the glass is half full. A pessimist says it's half empty. A programmer says the glass is twice as large as necessary.",
  "Machine learning is just statistics wearing a tuxedo.",
  "What do you call 8 hobbits? A hobbyte.",
  "Why don't bachelors like Git? Because they are afraid to commit.",
  "My favorite error message: 'Keyboard not found. Press F1 to continue.'",
  "How do you comfort a JavaScript bug? You console it.",
  "Why did the server go to therapy? It couldn't handle all the requests.",
  "Code never lies, comments sometimes do.",
  "I asked ChatGPT to fix my sleep schedule. It suggested `await sleep(28800000)`.",
  "Weeks of coding can easily save you hours of planning.",
  "Why did the CSS grid quit? Too many rows to settle.",
  "Docker: 'Well, it works on my machine!' — now containerized and shipped.",
  "What's a backend engineer's favorite music? Heavy Metal-ware.",
  "Why was the array so confident? It knew its place from index 0.",
  "A Stack Overflow answer from 2011 is the true load-bearing pillar of modern civilization.",
  "Why did the developer get fired from the calendar factory? He took a couple of days off.",
  "Never test for an error condition you don't know how to handle — unless it's Monday morning.",
  "Premature optimization is the root of all evil — right after forgetting `WHERE` in a `DELETE` statement.",
  "Why do TypeScript devs sleep better? Because `undefined is not a function` can't hurt them in the dark.",
  "How does a senior engineer say 'I have no idea'? 'Let's circle back after checking the architecture.'",
  "Why did the API return 418? It was having an existential crisis as a teapot.",
  "My brain has too many tabs open, and one of them is playing music I can't find.",
  "Why did the developer bring a ladder to work? To reach the cloud.",
  "REST in peace, SOAP.",
  "Two threads walk into a bar. The bartender looks up and says, 'Hey, no race conditions in here!'",
  "I wrote a song about a pointer, but it didn't have a good reference.",
  "What did the router say to the doctor? 'It hurts when IP.'",
  "Why did the C++ developer refuse to pay dinner? He didn't believe in garbage collection.",
  "I'd tell you a joke about `null`, but there's nothing to it.",
  "How do you keep a developer busy forever? Give them a ticket that says 'Make it pop.'",
  "Why was the JSON object feeling insecure? Someone forgot to quote its keys.",
  "Full-stack means you can break the frontend, the backend, AND the database simultaneously.",
  "Why did the regex cross the road? `^[a-zA-Z0-9_]+$` — nobody actually knows how, it just matched.",
  "Nothing gives you an adrenaline rush faster than running `DROP TABLE` without realizing you're on prod.",
  "Why did the developer name his dog '404'? Because whenever he called him, he couldn't be found.",
  "What's an algorithm? A word used by programmers when they don't want to explain what they actually did.",
  "Why did the async function go to court? It broke its Promise.",
  "Chrome uses RAM the way Tony Stark uses arc reactors — unapologetically.",
  "Why did the junior dev stare at the orange juice carton? It said 'Concentrate.'",
  "How do you generate a truly random string? Put a first-time user in front of Vim and ask them to exit.",
  "Real fear is watching `npm install` download 1,400 packages for a button.",
  "Why did the Linux user bring an umbrella? They heard there was a kernel panic.",
  "What's the difference between a software engineer and a wizard? One turns coffee into code; the other doesn't get Jira tickets.",
  "Why did the cloud engineer look sad? Too much downtime in his forecast.",
  "If debugging is the process of removing bugs, then programming must be the process of putting them in.",
  "I tried to catch some fog earlier. I mist — kind of like my `try/catch` block.",
  "Why was the boolean always invited to parties? It kept things either totally true or totally false.",
  "A clean Git history is just fiction written by the rebase command.",
  "Why did the dark-mode fan refuse to go outside? The graphics were great, but the brightness was blinding.",
  "My code works and I have no idea why — do not breathe near that file.",
];

export const JOKES_BN_BANGLISH: string[] = [
  "একজন ডেভেলপার কখনোই 'ঘুমাতে যাচ্ছি' বলে না — সে বলে 'System entering low-power debugging mode!'",
  "Ekjon programmer-ke dokane pathiye bola holo '1 ta dudh ano, dim thakle 6 ta.' Shey 6 ta dudh niye firlo — classic `if` condition bug!",
  "ক্লায়েন্ট: 'ডিজাইনটা একটু ছোট কিন্তু বড় ধরনের বানান, সিম্পল অথচ গর্জিয়াস!' — ডেভেলপার: `404 Logic Not Found.`",
  "Bangladeshi coder-er sobcheye boro bhoy: `Ctrl+S` dewar agei current chole jawa!",
  "একজন প্রোগ্রামার বিয়েতে গিয়ে বরকে জিজ্ঞেস করল: 'তোমার কি Git commit history পরিষ্কার?'",
  "Teacher: 'Code kaj korche na keno?' Student: 'Sir, localhost-e toh 100% kaj korchilo!'",
  "প্রেজেন্টেশনের ৫ মিনিট আগে কোড ঠিক মতো চললে বুঝতে হবে — ডেমোর সময় অবশ্যই একটা নতুন বাগ আসবে!",
  "CSS center korte giye 3 ghonta lagle bujhben — apni ekhon real frontend engineer hoye gechen.",
  "বন্ধু: 'তুই নাকি AI বানাচ্ছিস?' আমি: 'হ্যাঁ, তবে আপাতত ও আমাকেই প্রশ্ন করে!'",
  "Semicolon ভুলে যাওয়া আর চাবির গোছা হারানো — দুটোরই পীড়া সমান!",
  "Demo-r din server down howa mane — Murphy's Law production-e deploy hoyeche.",
  "একজন পাইথন ডেভেলপার অন্ধকারে ভয় পায় না, সে শুধু ভুল indentation-কে ভয় পায়!",
  "Interview question: 'Tell me about your weaknesses.' Me: 'I push directly to main on Fridays.'",
  "মা: 'সারাদিন ল্যাপটপের দিকে তাকিয়ে কী করিস?' আমি: 'একটা লাল দাগ খুঁজছি যেটা আমাকে বলছে লাইন ৪২-এ ব্র্যাকেট মিস হয়েছে!'",
  "Chrome browser ar amar matha — dutotei 47 ta tab open, ar ekta tab theke unknown sound ashche!",
];

export const JOKES_HI_UR: string[] = [
  "प्रोग्रामर का 'कल फ़िक्स कर दूँगा' का मतलब: अभी बस दुआ कीजिए कि प्रोडक्शन न टूटे!",
  "इंटरव्यूअर: 'आपकी सबसे बड़ी ताकत?' कैंडिडेट: 'मैं Stack Overflow के बिना भी Ctrl+C दबा सकता हूँ!'",
  "एक डेवलपर ने शादी के कार्ड पर लिखवाया: `git merge bride --no-ff`!",
  "پروگرامر کی زندگی کے دو ہی اسٹیٹ ہوتے ہیں: 'یہ کیسے چل گیا؟' اور 'یہ کیوں نہیں چل رہا؟'",
  "استاد: 'تمہارا کوڈ اتنا سست کیوں ہے؟' طالب علم: 'سر، ابھی یہ سوچ رہا ہے!'",
  "जब CSS का एक div सेंटर में आ जाए, तो उस दिन को राष्ट्रीय त्योहार घोषित कर देना چاہیے!",
  "کلائنٹ: 'بس ایک چھوٹا سا بٹن بدلنا ہے۔' اور وہی بٹن پورا بیک اینڈ گرا دیتا ہے!",
  "प्रोडक्शन में बग मिलने पर पहला रूल: शांत रहें और `git blame` चलाएँ!",
];

export const MOTIVATIONS: Record<JarvisLang, string[]> = {
  en: [
    "Every senior engineer you admire once stared at a failing build at 2 AM wondering if they were cut out for this. Keep shipping one small fix at a time — momentum beats perfection every single day.",
    "Remember: Ifaj didn't finish a 10KM trail ultra by sprinting kilometer one — he finished by refusing to stop at kilometer seven. Treat your hard bug or exam syllabus the exact same way.",
    "You don't need to know everything today. You just need to understand one more concept, write one cleaner function, and push one honest commit than yesterday.",
    "Imposter syndrome is just your brain noticing how high your standards have climbed. Trust the systems you've already built and keep going.",
    "Consistency compounds quietly. Six months of focused 90-minute deep-work blocks turns beginners into builders companies fight to hire.",
  ],
  bn: [
    "আজকের কঠিন কোডটাই আগামীকাল আপনার সিভির সবচেয়ে শক্তিশালী প্রজেক্ট হবে। একসাথে পুরো পাহাড় দেখবেন না — শুধু পরের একটা স্টেপ শেষ করুন!",
    "১০ কিমি ট্রেইল ম্যারাথন কেউ প্রথম মিনিটেই জিতে যায় না, প্রতিটি কঠিন কিমি পার করেই ফিনিশ লাইন আসে। পড়াশোনা আর ক্যারিয়ারও ঠিক তেমনই — হাল ছাড়বেন না!",
    "প্রতিদিন মাত্র ১% উন্নতিও এক বছরে আপনাকে অন্য সবার থেকে ৩৭ গুণ এগিয়ে দেয়। একটু রেস্ট নিন, পানি খান, তারপর আবার ফোকাসে ফিরুন!",
  ],
  banglish: [
    "Ajker kothin bug-tai kal apnar CV-r best achievement hobe. Ekta ekta step solve korun — consistency sobcheye boro superpower!",
    "10KM trail marathon shuru te easy lage na, kintu shesh porjonto je thake shei jite. Study, DSA, ba job prep — ajke just next 25 minute lock-in korun!",
    "Thakle problem hobe na — har manlei game over. Ek cup pani khan, 20 minute deep work korun, dekhen puro flow chole ashbe!",
  ],
  hi: [
    "आज का मुश्किल कोड कल आपके रिज़्यूमे की सबसे मज़बूत ताक़त बनेगा। बस एक छोटा स्टेप आगे बढ़ाइए — लगातार मेहनत हर टैलेंट को हरा देती है!",
    "हार मानने का मन करे तो याद रखिए: मैराथन पहले किलोमीटर में नहीं, आख़िरी किलोमीटर में डटे रहने से जीती जाती है।",
  ],
  ur: [
    "آج کا مشکل کوڈ کل آپ کی سب سے بڑی کامیابی بنے گا۔ بس ایک قدم آگے بڑھائیں — مستقل مزاجی ہر رکاوٹ توڑ دیتی ہے!",
    "تھکن ہو تو تھوڑا سانس لیں، مگر رکیں نہیں۔ کامیابی انھی کے حصے میں آتی ہے جو آخری مرحلے تک ڈٹے رہتے ہیں۔",
  ],
};

export const TECH_MENTOR_TOPICS: Array<{ match: RegExp; title: string; answer: string }> = [
  {
    match: /\b(binary\s*search|bs)\b/i,
    title: "Binary Search (O(log n))",
    answer:
      "Binary Search halves a sorted search space each step (`O(log n)` time, `O(1)` space):\n```ts\nfunction binarySearch(nums: number[], target: number): number {\n  let l = 0, r = nums.length - 1;\n  while (l <= r) {\n    const mid = l + ((r - l) >> 1);\n    if (nums[mid] === target) return mid;\n    if (nums[mid] < target) l = mid + 1;\n    else r = mid - 1;\n  }\n  return -1;\n}\n```",
  },
  {
    match: /\b(jwt|session|auth|authentication)\b/i,
    title: "JWT vs Session Auth",
    answer:
      "Use **stateless JWTs** (short-lived access + HttpOnly refresh cookies) for decoupled APIs/microservices, and **server-side sessions** when instant global revocation and strict central control matter most. Always hash passwords with `bcrypt`/`argon2id`.",
  },
  {
    match: /\b(sql|postgres|postgresql|nosql|mongodb|database)\b/i,
    title: "PostgreSQL vs MongoDB",
    answer:
      "**PostgreSQL** excels at relational integrity, ACID transactions, joins, and Row-Level Security (used in Ifaj's ZenSpace Pro via Neon). **MongoDB** fits flexible document schemas and rapid iteration (used in FixMate). For most SaaS/fintech apps, start with Postgres.",
  },
  {
    match: /\b(next\.?js|ssr|ssg|app\s*router|rsc)\b/i,
    title: "Next.js App Router (RSC + Client)",
    answer:
      "Keep data fetching, secrets, and heavy dependencies in **Server Components** by default, and mark interactive UI islands (`useState`, event handlers) with `'use client'`. That cuts client JS bundle size while keeping SEO instant.",
  },
  {
    match: /\b(big\s*o|complexity|time\s*complexity|dsa|algorithm)\b/i,
    title: "Big-O Quick Cheat Sheet",
    answer:
      "`O(1)` hash lookup → `O(log n)` binary search → `O(n)` two-pointers/linear scan → `O(n log n)` merge/quicksort → `O(n²)` nested loops. Always check constraints (`n <= 10^5` usually demands `O(n log n)` or better).",
  },
  {
    match: /\b(rest|graphql|api\s*design)\b/i,
    title: "REST vs GraphQL",
    answer:
      "**REST** gives simple HTTP caching, predictable status codes, and clean resource URLs. **GraphQL** prevents over-fetching across deeply nested client graphs. For most full-stack web apps, typed REST (with Zod validation) ships fastest.",
  },
  {
    match: /\b(docker|container|ci\/cd|deploy|vercel)\b/i,
    title: "Deployment & Containers",
    answer:
      "Use **Vercel** for zero-config Next.js edge + serverless functions, and **Docker** multi-stage builds when packaging custom Python/Node/Postgres stacks for reproducible environments across dev and prod.",
  },
  {
    match: /\b(react|useeffect|usestate|hooks|rerender|memo)\b/i,
    title: "React Hooks & Rendering Discipline",
    answer:
      "Prefer derived values over redundant `useEffect` state sync, stabilize callbacks only when memoized children need referential identity, and clean up timers/AbortControllers in effect returns so async requests never leak.",
  },
  {
    match: /\b(django|drf|fastapi|python\s*api|orm)\b/i,
    title: "Django REST & Backend Patterns",
    answer:
      "Keep views thin, put business rules in service functions, use `select_related`/`prefetch_related` to kill N+1 queries, and validate request payloads strictly with DRF Serializers or Pydantic.",
  },
  {
    match: /\b(index|indexing|query\s*opt|n\+1|b-?tree)\b/i,
    title: "PostgreSQL Indexing Essentials",
    answer:
      "Create composite B-tree indexes matching your `WHERE` equality columns before range/sort columns, verify plans with `EXPLAIN (ANALYZE, BUFFERS)`, and use partial indexes for hot subsets like `WHERE status = 'active'`.",
  },
  {
    match: /\b(dp|dynamic\s*programming|memoization|knapsack|fibonacci)\b/i,
    title: "Dynamic Programming Blueprint",
    answer:
      "Define `dp[state]` in one plain sentence, write the transition recurrence, identify base cases, and compress 2D space to 1D once dependency order is verified.",
  },
  {
    match: /\b(bfs|dfs|graph|shortest\s*path|dijkstra|tree\s*traversal)\b/i,
    title: "BFS vs DFS & Graph Traversal",
    answer:
      "Use **BFS** (`O(V + E)` queue) for unweighted shortest paths and level-order traversal; use **DFS** (recursion/stack) for topological sort, cycle detection, and connected components.",
  },
  {
    match: /\b(sliding\s*window|two\s*pointers)\b/i,
    title: "Two Pointers & Sliding Window",
    answer:
      "Turn nested `O(n²)` subarray/pair scans into `O(n)` linear passes by expanding the right pointer and shrinking the left pointer whenever the window invariant breaks.",
  },
  {
    match: /\b(system\s*design|rate\s*limit|scalability|load\s*balanc|cache|redis)\b/i,
    title: "System Design: Rate Limiting & Caching",
    answer:
      "Pair **Token Bucket / Sliding Window** counters in **Redis** (`INCR` + `EXPIRE` Lua scripts) with **Cache-Aside** (`TTL` + jitter) in front of Postgres to protect databases during traffic spikes.",
  },
];

export const RIDDLES_EN: string[] = [
  "Riddle: I have cities, but no houses; mountains, but no trees; and water, but no fish. What am I? — **A map.**",
  "Riddle: What runs without legs, speaks without a mouth, and gets blamed whenever production goes down? — **Code on Friday night.** (Or **an echo** if we're being classical!)",
  "Riddle: The more you take away from me, the bigger I get. What am I? — **A hole** — or a bug backlog if you ignore tests.",
  "Riddle: I have keys but open no locks, space without rooms, and you can enter yet never step inside. What am I? — **A keyboard.**",
  "Riddle: What comes once in a minute, twice in a moment, and never in a thousand years? — **The letter M.**",
];

export const RIDDLES_BN: string[] = [
  "ধাঁধা: এমন কী জিনিস যেটা আপনার নিজের, কিন্তু অন্যরা আপনার চেয়ে বেশি ব্যবহার করে? — **আপনার নাম!**",
  "ধাঁধা: কোন জিনিস যত বেশি শেয়ার করবেন, ততই বাড়তে থাকে? — **জ্ঞান** (আর প্রোগ্রামারদের ভাষায়: প্রোডাকশনের বাগ রিপোর্ট!)।",
  "Dhadha: Chabi ache kintu kono tala khule na, space ache kintu ghor nei — eta ki? — **Keyboard!**",
];

export function pickItemBySeed<T>(items: T[], seedOffset = 0): T {
  const idx = Math.abs(Math.floor(Date.now() / 1000) + seedOffset) % items.length;
  return items[idx];
}

export function getJokeForLang(lang: JarvisLang, seed = 0): { text: string; poolSize: number } {
  const totalPool = JOKES_EN.length + JOKES_BN_BANGLISH.length + JOKES_HI_UR.length;
  if (lang === "bn" || lang === "banglish") {
    return { text: pickItemBySeed(JOKES_BN_BANGLISH, seed), poolSize: totalPool };
  }
  if (lang === "hi" || lang === "ur") {
    return { text: pickItemBySeed(JOKES_HI_UR, seed), poolSize: totalPool };
  }
  return { text: pickItemBySeed(JOKES_EN, seed), poolSize: totalPool };
}

export function getRiddleForLang(lang: JarvisLang, seed = 0): string {
  if (lang === "bn" || lang === "banglish") {
    return pickItemBySeed(RIDDLES_BN, seed);
  }
  return pickItemBySeed(RIDDLES_EN, seed);
}

export function getMotivationForLang(lang: JarvisLang, seed = 0): string {
  return pickItemBySeed(MOTIVATIONS[lang] ?? MOTIVATIONS.en, seed);
}
