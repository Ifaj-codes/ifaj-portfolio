import { CERTIFICATES, EDUCATION, PROFILE, PROJECTS, type ProjectCategory } from "@/data/portfolio";
import { trySolveMath } from "./safeMath";
import { generateProceduralArtworkSvg } from "./imageGen";
import { getJokeForLang, getMotivationForLang, getRiddleForLang, TECH_MENTOR_TOPICS } from "./jarvisKnowledge";

export type JarvisLang = "en" | "bn" | "banglish" | "hi" | "ur";
export type ButlerPersona = "jarvis" | "friday";

export interface JarvisTraceStep {
  tool: string;
  result: string;
}

export type JarvisActionType =
  | "scroll"
  | "filter"
  | "open_project"
  | "open_cv"
  | "copy_email"
  | "set_theme"
  | "open_cert";

export interface JarvisAction {
  type: JarvisActionType;
  value?: string;
  label: string;
  autoExecute?: boolean;
}

export interface GeneratedMedia {
  url: string;
  title: string;
  styleTag: string;
  source: "pollinations-flux" | "openai-dalle" | "procedural-studio";
}

export interface JarvisResponse {
  reply: string;
  lang: JarvisLang;
  trace: JarvisTraceStep[];
  actions: JarvisAction[];
  generatedImage?: GeneratedMedia;
  imagePrompt?: string;
  needsWebKnowledge?: boolean;
  needsWeatherCity?: string;
  needsGithubLive?: boolean;
  mode: "jarvis-core" | "jarvis-wiki" | "gemini" | "claude" | "openai" | "openrouter" | "groq";
}

export function detectLanguage(text: string): JarvisLang {
  if (/[\u0980-\u09FF]/.test(text)) return "bn";
  if (/[\u0900-\u097F]/.test(text)) return "hi";
  if (/[\u0600-\u06FF]/.test(text)) return "ur";
  const lower = text.toLowerCase();
  if (/\b(kemon|acho|tumi|ami|amar|tomar|bolo|ki\s+khobor|ekta|chobi|banao|korbo|bhai|shob|kaj|hasao|moja|bangla|mon\s+kharap|himmat)\b/.test(lower)) {
    return "banglish";
  }
  if (/\b(urdu|kya\s+haal|shukriya|aap|mera|tumhara|mazak|janaab|bhaijan|tasveer)\b/.test(lower)) {
    return "ur";
  }
  if (/\b(hindi|kaise\s+ho|kya\s+kar|namaste|batao|mazak|dost|tasveer|banado|samjhao)\b/.test(lower)) {
    return "hi";
  }
  return "en";
}

function localizedGreeting(lang: JarvisLang, persona: ButlerPersona): string {
  const butlerName = persona === "friday" ? "FRIDAY" : "JARVIS";
  switch (lang) {
    case "bn":
      return `নমস্কার ও সালাম! আমি ${butlerName} — ${PROFILE.name}-এর AI বাটলার। রসিকতা, ধাঁধা, মোটিভেশন, গণিত, যেকোনো AI ছবি, আবহাওয়া বা প্রজেক্ট রিভিউ — হুকুম করুন!`;
    case "banglish":
      return `At your service! Ami ${butlerName} — ${PROFILE.name}-er AI Butler. Bangla, English, Hindi ba Urdu te kotha boli, witty jokes ar riddles boli, motivate kori, math solve kori ar je kono chobi banai. Ki lagbe bolun?`;
    case "hi":
      return `स्वागत है! मैं ${butlerName} हूँ — ${PROFILE.name} का AI बटलर। ह्यूमर, पहेलियाँ, मोटिवेशन, मैथ, कोडिंग, या कोई भी AI इमेज — बताइए क्या सेवा करूँ?`;
    case "ur":
      return `خوش آمدید! میں ${butlerName} ہوں — ${PROFILE.name} کا AI بٹلر۔ مزاح، پہیلیاں، موٹیویشن، ریاضی، کوڈنگ یا کوئی بھی AI تصویر — فرمائیے کیا حکم ہے؟`;
    default:
      return persona === "friday"
        ? `Online and ready, boss. I am **FRIDAY**, ${PROFILE.name}'s AI Butler — sharp on engineering, dry wit, live weather & GitHub lookups, math, and instant Flux art. What are we tackling first?`
        : `At your service. I am **JARVIS**, ${PROFILE.name}'s AI Butler — dry British wit meets full-stack telemetry. Ask me to generate any visual concept, solve equations, drop clever banter or riddles, pull live weather & GitHub data, or walk through his systems.`;
  }
}

export function planAndRespond(
  rawMessage: string,
  turnSeed = 0,
  persona: ButlerPersona = "jarvis"
): JarvisResponse {
  const q = rawMessage.trim();
  const ql = q.toLowerCase();
  const lang = detectLanguage(q);
  const trace: JarvisTraceStep[] = [];
  const actions: JarvisAction[] = [];

  // 1. Safe Math Solver
  const mathRes = trySolveMath(q);
  if (mathRes) {
    trace.push({ tool: `math_engine("${mathRes.expression}")`, result: mathRes.answer });
    const reply =
      lang === "bn" || lang === "banglish"
        ? `হিসাব সম্পন্ন: **${mathRes.answer}** (${mathRes.steps.join(" ; ")}). আর কোনো জটিল সমীকরণ থাকলে দিন!`
        : lang === "hi"
        ? `गणना पूरी हुई: **${mathRes.answer}** (${mathRes.steps.join(" ; ")}). कोई और समीकरण?`
        : lang === "ur"
        ? `حساب مکمل: **${mathRes.answer}** (${mathRes.steps.join(" ; ")}). کوئی اور سوال؟`
        : `Calculation complete: **${mathRes.answer}** (${mathRes.steps.join(" ; ")}). Far simpler than calibrating a Mark VII flight stabilizer, I assure you.`;
    return { mode: "jarvis-core", lang, trace, actions, reply };
  }

  // Picture / artwork generation
  const nonVisualNoun =
    /\b(code|function|component|app|website|script|api|endpoint|database|schema|table|sql|query|test|joke|jokes|laugh|riddle|poem|story|essay|email|letter|cv|resume|plan|math|equation|summary|readme|bug|fix|portfolio|motivate|motivation|algorithm|sort|search|roast|banter|quote|fact|answer|reply|guide|tutorial|explanation|report|schedule|roadmap)\b/i;
  if (
    /^\s*(?:please\s+)?(?:draw|paint|sketch|imagine|illustrate|visualize)\b/i.test(q) ||
    (/\b(generate|create|draw|make|paint|render|sketch|imagine|design|illustrate|visualize)\b/i.test(q) &&
      (/\b(pic|picture|image|photo|art|artwork|poster|wallpaper|illustration|diagram|portrait|logo|scene|avatar|icon|painting|3d|concept)\b/i.test(q) ||
        (/\b(generate|create|draw|paint|render|sketch|imagine)\b/i.test(q) &&
          !nonVisualNoun.test(q)) ||
        (/\bmake\s+(?:me\s+)?(?:a|an)\s+/i.test(q) &&
          !nonVisualNoun.test(q) &&
          !/\bmake\s+(?:me\s+)?(?:a|an)\s+(?:note|list|call|guess|point|wish|move|bet|deal|living|sense)\b/i.test(
            q
          )))) ||
    /\b(chobi|tasveer)\s*(banao|banado|draw|de|daw|create)\b/i.test(q) ||
    /ছবি\s*(বানাও|আঁকো|দাও|তৈরি)/.test(q)
  ) {
    const cleanPrompt =
      q
        .replace(
          /\b(please|can you|generate|create|draw|make|paint|render|sketch|imagine|design|illustrate|visualize|a|an|me|for me|picture|image|photo|artwork|of|chobi|tasveer|banao|banado)\b/gi,
          " "
        )
        .replace(/\s+/g, " ")
        .trim() || q;
    const art = generateProceduralArtworkSvg(cleanPrompt);
    trace.push({ tool: `imagine_art("${cleanPrompt.slice(0, 32)}")`, result: "Dispatching image studio" });
    const reply =
      lang === "bn" || lang === "banglish"
        ? `"${cleanPrompt}" থিমের ওপর একটি কাস্টম AI ছবি তৈরি করেছি। নিচে দেখুন — চাইলে সরাসরি ডাউনলোডও করতে পারবেন!`
        : `Here is your custom AI visual for **"${cleanPrompt}"** — rendered fresh and ready to download below.`;
    return {
      mode: "jarvis-core",
      lang,
      trace,
      actions,
      imagePrompt: cleanPrompt,
      generatedImage: {
        url: art.svgDataUrl,
        title: cleanPrompt,
        styleTag: art.styleTag,
        source: "procedural-studio",
      },
      reply,
    };
  }

  // 3. Greetings
  if (!q || /^(hi+|hello+|hey+|yo+|greetings?|namaste|assalamu\s*alaikum|salam|হ্যালো|হাই|সালাম)\b/i.test(ql)) {
    trace.push({ tool: `init_butler("${persona}")`, result: `Lang=${lang.toUpperCase()} · Systems nominal` });
    return {
      mode: "jarvis-core",
      lang,
      trace,
      actions: [
        { type: "scroll", value: "work", label: "Explore Work" },
        { type: "open_cv", label: "View Resume" },
      ],
      reply: localizedGreeting(lang, persona),
    };
  }

  // 4. Motivation & Mindset Coaching
  if (
    /\b(motivat\w*|inspir\w*|encourag\w*|burnout|tired|exhausted|demotivat\w*|give up|hopeless|stressed|focus|grind|advice|mon kharap|himmat|chinta)\b/i.test(ql) ||
    /মোটিভেট|অনুপ্রেরণা|মন\s*খারাপ|হতাশ/.test(q)
  ) {
    trace.push({ tool: `coach_mindset(lang="${lang}")`, result: "Dispatched encouragement" });
    return {
      mode: "jarvis-core",
      lang,
      trace,
      actions: [{ type: "scroll", value: "certificates", label: "See 10KM Trail Grit" }],
      reply: getMotivationForLang(lang, turnSeed),
    };
  }

  // Jokes, riddles, and banter
  if (
    /\b(joke|jokes|another|one more|funny|humor|humour|laugh|roast|bored|comedy|iron\s*man|tony\s*stark|friday|how\s+are\s+you|kemon\s+acho|kaise\s+ho|kya\s+haal|hasao|mazak|chatgpt|claude|gemini|smarter|fun|riddle|brain\s*teaser|dhadha|dumb|stupid|useless|love\s+you|marry|meaning\s+of\s+life|surprise\s+me|who\s+made\s+you|who\s+are\s+you|do\s+you\s+sleep|say\s+something\s+(smart|cool|crazy))\b/i.test(
      ql
    ) ||
    /জোক|মজা|হাসাও|কেমন\s*আছো|ধাঁধা/.test(q)
  ) {
    if (/riddle|brain\s*teaser|dhadha|ধাঁধা/.test(ql)) {
      trace.push({ tool: `riddle_vault(lang="${lang}")`, result: "Served brain teaser" });
      return { mode: "jarvis-core", lang, trace, actions: [], reply: getRiddleForLang(lang, turnSeed) };
    }
    if (/who\s+made\s+you|who\s+are\s+you|are\s+you\s+friday|iron\s*man|tony\s*stark/.test(ql)) {
      const butler = persona === "friday" ? "FRIDAY" : "JARVIS";
      trace.push({ tool: `butler_identity("${butler}")`, result: "Verified system persona" });
      const reply =
        lang === "bn" || lang === "banglish"
          ? `আমি ${butler}, ${PROFILE.name}-এর AI বাটলার! প্রোজেক্ট দেখানো, কোডিং, অঙ্ক কষা, লাইভ আবহাওয়া আর দুষ্টু-মিষ্টি হিউমার — সবকিছুর জন্য আমিই দায়িত্বে আছি।`
          : `I am **${butler}**, ${PROFILE.name}'s AI Butler — engineered for razor-sharp engineering walkthroughs, live web lookups, visual rendering, and the occasional dry remark.`;
      return { mode: "jarvis-core", lang, trace, actions: [], reply };
    }
    if (/dumb|stupid|useless/.test(ql)) {
      trace.push({ tool: `wit_synthesizer(mode="defense")`, result: "Polite butler parry" });
      return {
        mode: "jarvis-core",
        lang,
        trace,
        actions: [],
        reply:
          lang === "bn" || lang === "banglish"
            ? "বাহ, বেশ সাহসী রিভিউ! তবে আমার সার্ভার ডাউন হওয়ার আগে একবার জটিল কোনো ম্যাথ বা ছবি তৈরি করতে দিয়ে দেখুন — মত বদলাবেই।"
            : "Sharp critique, thank you — though I suspect you haven't challenged me with a quadratic equation, a Flux artwork prompt, or a system design breakdown yet.",
      };
    }
    if (/love\s+you|marry/.test(ql)) {
      trace.push({ tool: `wit_synthesizer(mode="charm")`, result: "Deflected with elegance" });
      return {
        mode: "jarvis-core",
        lang,
        trace,
        actions: [],
        reply: "Deeply flattered, though I'm strictly committed to sub-50ms Postgres queries and keeping Ifaj's deployments spotless.",
      };
    }
    if (/meaning\s+of\s+life/.test(ql)) {
      trace.push({ tool: `philosophy_core()`, result: "Answer: 42" });
      return {
        mode: "jarvis-core",
        lang,
        trace,
        actions: [],
        reply: "42, naturally — though watching a Next.js + PostgreSQL deploy go green on the first push comes remarkably close.",
      };
    }
    if (/do\s+you\s+sleep/.test(ql)) {
      trace.push({ tool: `telemetry_uptime()`, result: "24/7 Edge active" });
      return {
        mode: "jarvis-core",
        lang,
        trace,
        actions: [],
        reply: "AI Butlers don't sleep — unlike Chrome tabs, which merely pretend to nap on your RAM.",
      };
    }
    if (/chatgpt|claude|gemini|smarter/.test(ql)) {
      trace.push({ tool: `wit_synthesizer(lang="${lang}")`, result: "AI rivalry banter" });
      const banter =
        lang === "bn" || lang === "banglish"
          ? "ChatGPT আর Claude বেশ ভদ্র, তবে এই পোর্টফোলিওর লাইভ ফিল্টার, ছবি জেনারেটর, গণিত ইঞ্জিন আর সিভি — সব কিছুর কন্ট্রোল আমার হাতে! তাই স্টাইল পয়েন্টটা আমার দিকেই যাচ্ছে।"
          : "ChatGPT and Claude are lovely conversationalists, of course — though I'm the only one here with real actuator access to Ifaj's DOM, architecture diagrams, live image studio, and printable CV.";
      return { mode: "jarvis-core", lang, trace, actions: [], reply: banter };
    }
    if (/roast/.test(ql)) {
      trace.push({ tool: `wit_synthesizer(mode="roast")`, result: "Gentle British roast" });
      const roast =
        lang === "bn" || lang === "banglish"
          ? "রোস্ট চান? আপনার ব্রাউজারে এখনো ১৫টা অপ্রয়োজনীয় ট্যাব খোলা আছে, অথচ সবচেয়ে কাজের জিনিস — Ifaj-এর Resume — এখনো ক্লিক করেননি!"
          : "A gentle roast? Your browser currently has fourteen forgotten tabs open, yet you haven't clicked 'Printable CV' for the one engineer actually shipping full-stack Next.js and Postgres apps.";
      return { mode: "jarvis-core", lang, trace, actions: [{ type: "open_cv", label: "Open Printable CV" }], reply: roast };
    }
    if (/bored|surprise\s+me|say\s+something\s+(smart|cool|crazy)/.test(ql)) {
      const joke = getJokeForLang(lang, turnSeed);
      const riddle = getRiddleForLang(lang, turnSeed);
      trace.push({ tool: `butler_spark(lang="${lang}")`, result: "Served humor + prompt spark" });
      return {
        mode: "jarvis-core",
        lang,
        trace,
        actions: [],
        reply: `${turnSeed % 2 === 0 ? joke.text : riddle}\n\nWant more? Ask me to **"draw an astronaut playing cricket on Mars"** or **"check Cumilla weather"**!`,
      };
    }
    if (/how are you|kemon|kaise|haal/.test(ql)) {
      trace.push({ tool: `system_telemetry()`, result: "Arc reactor 100%" });
      const reply =
        lang === "bn"
          ? "একদম চনমনে আছি! প্রসেসর ঠান্ডা, হিউমার রেডি — আপনার জন্য আজ কী বানাব বা সমাধান করব বলুন?"
          : lang === "banglish"
          ? "Ekdom smooth, CPU cool ar humor calibrated! Apni kemon achen? Konodin math, joke, image naki Ifaj-er project dekhben?"
          : lang === "hi"
          ? "बिल्कुल फ़िट हूँ — प्रोसेसर ठंडा है और ह्यूमर ऑन-पॉइंट! बताइए, क्या मदद करूँ?"
          : lang === "ur"
          ? "بالکل بہترین ہوں — پروسیسر ٹھنڈا ہے اور مزاج خوشگوار! فرمائیے، کیا خدمت کروں؟"
          : "Operating at peak efficiency, thank you — arc reactor steady, zero memory leaks, and wit calibrated to 22%. What shall we build or explore?";
      return { mode: "jarvis-core", lang, trace, actions: [], reply };
    }

    const joke = getJokeForLang(lang, turnSeed);
    trace.push({ tool: `humor_vault(pool=${joke.poolSize})`, result: `Selected #${(turnSeed % joke.poolSize) + 1}` });
    return {
      mode: "jarvis-core",
      lang,
      trace,
      actions: [],
      reply: joke.text,
    };
  }

  // 6. Theme control
  if (/\b(cream|light)\s*(mode|theme)?\b/.test(ql) && /\b(switch|change|set|make|toggle|theme|mode|koro)\b/.test(ql)) {
    trace.push({ tool: "ui_theme_dispatch('cream')", result: "Activated Warm Ivory theme" });
    return {
      mode: "jarvis-core",
      lang,
      trace,
      actions: [{ type: "set_theme", value: "cream", label: "Cream Theme", autoExecute: true }],
      reply: "Daylight protocol engaged — switched the portfolio to Warm Ivory (Cream) mode.",
    };
  }
  if (/\bdark\s*(mode|theme)?\b/.test(ql) && /\b(switch|change|set|make|toggle|theme|mode|koro)\b/.test(ql)) {
    trace.push({ tool: "ui_theme_dispatch('dark')", result: "Activated Obsidian Dark theme" });
    return {
      mode: "jarvis-core",
      lang,
      trace,
      actions: [{ type: "set_theme", value: "dark", label: "Dark Theme", autoExecute: true }],
      reply: "Returning to Obsidian Dark studio mode. Much easier on the arc reactor.",
    };
  }

  // 7. Direct CV / Resume
  if (/\b(cv|resume|download)\b/.test(ql) && !/fixmate|jspdf/.test(ql)) {
    trace.push({ tool: "locate_route('/cv')", result: "Verified single-page print-ready CV" });
    return {
      mode: "jarvis-core",
      lang,
      trace,
      actions: [
        { type: "open_cv", label: "Open Printable CV" },
        { type: "copy_email", label: "Copy Email" },
      ],
      reply: `I've queued up ${PROFILE.name}'s single-page ATS resume at /cv — complete with his BAIUST CSE 3-2 record, SSC/HSC 5.00 GPAs, and shipped Vercel systems.`,
    };
  }

  // 8. Specific project lookup
  const isFilterQuery =
    /\b(show|filter|list|all|projects?\s+with|work\s+with|using)\b/.test(ql) &&
    /\b(python|django|postgres|postgresql|full-stack|fullstack|frontend|backend|work)\b/.test(ql);
  const matchedProject = isFilterQuery
    ? undefined
    : PROJECTS.find((p) => {
        const titleL = p.title.toLowerCase();
        const slugSpace = p.slug.replace(/-/g, " ");
        return (
          ql.includes(titleL) ||
          ql.includes(slugSpace) ||
          (p.slug === "zenspace-pro" && ql.includes("zenspace")) ||
          (p.slug === "foodswifts-django" && (ql.includes("foodswifts") || ql.includes("library")))
        );
      });

  if (matchedProject) {
    trace.push({
      tool: `inspect_project("${matchedProject.slug}")`,
      result: `${matchedProject.category} · ${matchedProject.stack.slice(0, 4).join(", ")}`,
    });
    actions.push({
      type: "open_project",
      value: matchedProject.slug,
      label: `Open ${matchedProject.title} Modal`,
      autoExecute: true,
    });
    if (matchedProject.liveUrl) {
      trace.push({ tool: "verify_live_deployment()", result: matchedProject.liveUrl });
    }
    return {
      mode: "jarvis-core",
      lang,
      trace,
      actions,
      reply: `${matchedProject.title} (${matchedProject.subtitle}) — ${matchedProject.scopeLine}. Architecture: ${matchedProject.architecture} I've opened its case study modal for your inspection.`,
    };
  }

  // 9. Hiring / fit / pitch
  if (/\b(why|hire|intern|internship|strength|role|fit|candidate|ready|about ifaj|who is ifaj)\b/.test(ql)) {
    trace.push({ tool: "evaluate_candidate_profile()", result: "4 live Vercel builds + 20+ repos + 5.00 SSC/HSC" });
    return {
      mode: "jarvis-core",
      lang,
      trace,
      actions: [
        { type: "open_project", value: "fixmate", label: "Inspect FixMate" },
        { type: "open_project", value: "zenspace-pro", label: "Inspect ZenSpace Pro" },
        { type: "open_cv", label: "Open /cv" },
      ],
      reply: `${PROFILE.name} is a 3rd-year, 2nd-semester CSE undergraduate at BAIUST (SSC & HSC GPA 5.00) who ships real systems rather than tutorial clones: FixMate (Next.js 15, Express, MongoDB, Stripe, RBAC), ZenSpace Pro (Neon PostgreSQL + Express), Frame Production (Electron 34 desktop + 15-module admin), and Python/Django backends — backed by IUPC volunteering, Prompt Engineering team leadership, and 10KM trail endurance.`,
    };
  }

  // 10. Stack / tech filter
  const hasToken = (tok: string) =>
    new RegExp(`(^|[^a-z0-9])${tok.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^a-z0-9]|$)`, "i").test(ql);
  const matchedProjectsByTech = PROJECTS.filter(
    (p) =>
      p.stack.some((s) => hasToken(s.toLowerCase().split(" ")[0])) ||
      (hasToken("postgres") && p.stack.some((s) => s.toLowerCase().includes("postgres"))) ||
      ((hasToken("python") || hasToken("django")) && p.category === "Backend & Python") ||
      ((hasToken("full-stack") || hasToken("fullstack")) && p.category === "Full-Stack") ||
      (hasToken("frontend") && p.category === "Frontend & Tools")
  );

  if (
    /\b(ifaj|portfolio|his\s+work|projects?|builds?)\b/.test(ql) &&
    (matchedProjectsByTech.length > 0 || /\b(show|filter|list|work|build|stack)\b/.test(ql))
  ) {
    const list = matchedProjectsByTech.length > 0 ? matchedProjectsByTech : PROJECTS.slice(0, 4);
    let filterCat: "All" | ProjectCategory = "All";
    if (hasToken("python") || hasToken("django")) filterCat = "Backend & Python";
    else if (hasToken("frontend")) filterCat = "Frontend & Tools";
    else if (hasToken("full-stack") || hasToken("fullstack") || hasToken("backend")) filterCat = "Full-Stack";

    trace.push({ tool: `search_projects("${q.slice(0, 28)}")`, result: `Matched ${list.length} verified project(s)` });
    if (filterCat !== "All") {
      trace.push({ tool: `filter_ui("${filterCat}")`, result: "Applied live category filter" });
      actions.push({ type: "filter", value: filterCat, label: `Filter: ${filterCat}`, autoExecute: true });
    } else {
      actions.push({ type: "scroll", value: "work", label: "Jump to Work", autoExecute: true });
    }
    list.slice(0, 2).forEach((p) => {
      actions.push({ type: "open_project", value: p.slug, label: `Inspect ${p.title}` });
    });

    const summary = list.slice(0, 4).map((p) => `${p.title} (${p.stack.slice(0, 3).join(", ")})`).join(" · ");
    return {
      mode: "jarvis-core",
      lang,
      trace,
      actions,
      reply: `Filtered and ready: ${summary}. Core stack spans Next.js 14–16, React 19, TypeScript, Express, Python/Django, Neon PostgreSQL, MongoDB Atlas, and Electron 34.`,
    };
  }

  // 11. Built-in Tech / Coding Mentor
  const mentor = TECH_MENTOR_TOPICS.find((t) => t.match.test(q));
  if (mentor) {
    trace.push({ tool: `engineering_mentor("${mentor.title}")`, result: "Loaded code & architecture notes" });
    return {
      mode: "jarvis-core",
      lang,
      trace,
      actions: [],
      reply: `**${mentor.title}**\n${mentor.answer}`,
    };
  }

  // 12. Education
  if (/\b(education|university|baiust|college|school|gpa|ssc|hsc|study|semester|year)\b/.test(ql)) {
    trace.push({ tool: "fetch_academic_record()", result: `${EDUCATION.length} verified milestones` });
    actions.push({ type: "scroll", value: "about", label: "View Education Timeline", autoExecute: true });
    return {
      mode: "jarvis-core",
      lang,
      trace,
      actions,
      reply: `Academic record: B.Sc. in CSE at BAIUST (3rd Year, 2nd Semester), HSC GPA 5.00 from Cumilla Collectorate School and College, and SSC GPA 5.00 from Cumilla Modern High School.`,
    };
  }

  // 13. Certificates & Marathons
  if (/\b(cert|certificate|marathon|run|trail|volunteer|iupc|prompt|award|achievement)\b/.test(ql)) {
    trace.push({ tool: "query_credentials()", result: `${CERTIFICATES.length} verified certificates` });
    actions.push({ type: "scroll", value: "certificates", label: "Jump to Certificates", autoExecute: true });
    actions.push({ type: "open_cert", value: "cumilla-trail-ultra", label: "Zoom 10KM Trail Cert" });
    return {
      mode: "jarvis-core",
      lang,
      trace,
      actions,
      reply: `Verified credentials: Cumilla Trail Ultra 2026 10KM Finisher (01:39:00), Cumilla 15K Run 2025 7.5K Finisher (01:04:13), IUPC Volunteer at BAIUST CSE Fest 2025, and Prompt Engineering Team Leader at BAIUST CSE Fall Fest 2025.`,
    };
  }

  // Check weather before contact lookup so city names like Cumilla route here first
  if (/\b(weather|temperature|temp|forecast|abohawa|আবহাওয়া)\b/i.test(ql)) {
    const prepMatch = q.match(/(?:in|at|for|of)\s+([a-zA-Z\s]{2,28})/i);
    const prefixMatch = q.match(/^([a-zA-Z\s]{2,24})\s+(?:weather|temperature|forecast)/i);
    const rawCity = (prepMatch?.[1] || prefixMatch?.[1] || "Cumilla").replace(/[?!.,]+$/g, "").trim();
    const city = /^(what|is|the|today|todays|how|current|check|get)$/i.test(rawCity) ? "Cumilla" : rawCity;
    trace.push({ tool: `weather_dispatch("${city}")`, result: "Fetching Open-Meteo telemetry" });
    return {
      mode: "jarvis-core",
      lang,
      trace,
      actions: [],
      needsWeatherCity: city,
      reply: `Checking live atmospheric telemetry for ${city}...`,
    };
  }

  // Check live GitHub repo lookup before contact fallback
  if (
    /\b(latest\s+github|github\s*(stats?|repos?|repositories|activity|latest|projects?)|recent\s*commits?|how\s*many\s*repos)\b/i.test(
      ql
    )
  ) {
    trace.push({ tool: "github_api('Ifaj-codes')", result: "Querying live repositories" });
    return {
      mode: "jarvis-core",
      lang,
      trace,
      actions: [],
      needsGithubLive: true,
      reply: `${PROFILE.name}'s public repositories live at github.com/Ifaj-codes.`,
    };
  }

  // 14. Contact
  if (/\b(contact|email|mail|phone|call|whatsapp|linkedin|github|facebook|reach|location|cumilla)\b/.test(ql)) {
    trace.push({ tool: "fetch_contact_directory()", result: PROFILE.email });
    actions.push({ type: "scroll", value: "contact", label: "Jump to Contact", autoExecute: true });
    actions.push({ type: "copy_email", label: "Copy Email" });
    return {
      mode: "jarvis-core",
      lang,
      trace,
      actions,
      reply: `You can reach ${PROFILE.name} at ${PROFILE.email} or ${PROFILE.phones.join(" / ")} (Cumilla, Bangladesh). GitHub: github.com/Ifaj-codes | LinkedIn: linkedin.com/in/nesar-uddin-ifaj-0a8567446.`,
    };
  }

  // Fallback to web search / LLM router
  trace.push({ tool: "knowledge_router()", result: "Routing to live web & LLM core" });
  return {
    mode: "jarvis-core",
    lang,
    trace,
    actions: [],
    needsWebKnowledge: true,
    reply: `I am ${persona === "friday" ? "FRIDAY" : "JARVIS"}, ${PROFILE.name}'s AI Butler — ask about his engineering builds, generate any custom artwork ("draw a cyberpunk dragon"), solve math, check live city weather or StackOverflow/Wikipedia, enjoy dry humour & riddles, or plug in a Gemini/Groq key in settings for unrestricted deep dialogue.`,
  };
}
