// Fixed answers for common questions. These never go to the AI model, so they
// cannot be wrong as long as they match knowledge.js. Update both together.
const normalize = (s) =>
  s.toLowerCase()
    .replace(/[\u064B-\u0652\u0640]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/[?؟!.,،]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const link = (target) => ({ name: "open_link", input: { target } });
const project = (project_id) => ({ name: "open_project", input: { project_id } });
const contact = [link("email"), link("whatsapp")];

// Each pattern must match the WHOLE message, so longer or different questions
// still go to the model.
const FAQ = [
  {
    match: [
      /^(وريني |ايه (هي )?|اعرض )?(كل )?(مشاريعه|المشاريع)( كلها)?$/,
      /^(what are |show me |list )?(all )?(of )?(his|the) projects$/,
      /^(عايز اشوف|ممكن اشوف|هات|فرجني علي) (كل )?(مشاريعه|المشاريع|شغله)$/,
      /^(عمل|عنده) (ايه )?مشاريع( ايه)?$/,
      /^(projects|his projects|show projects|show me his work|what has he built)$/,
    ],
    ar: "عند يوسف صباحي 4 مشاريع شخصية:\n- RaceCore: متجر full-stack بـ React و TypeScript و Express و PostgreSQL للسوبر بايكس ومعدات السباق.\n- Kemet Protocol: أرشيف تفاعلي لـ 375 موقع من تاريخ مصر بـ React و TypeScript.\n- Essence: متجر عطور بـ React و TypeScript و Node.js و PostgreSQL.\n- Royal Checkers: لعبة داما 3D ضد AI بـ React و Three.js.",
    en: "Youssef has 4 personal projects:\n- RaceCore: a full-stack React, TypeScript, Express and PostgreSQL store for superbikes and racing gear.\n- Kemet Protocol: an interactive archive of 375 Egyptian sites in React and TypeScript.\n- Essence: a full-stack fragrance store in React, TypeScript, Node.js and PostgreSQL.\n- Royal Checkers: a 3D checkers game with an AI opponent, in React and Three.js.",
    actions: ["racecore", "kemet-protocol", "essence", "royal-checkers"].map(project),
  },
  {
    match: [
      /^(مين (هو )?يوسف|مين يوسف صباحي)$/, /^who is (youssef|he)( sabbahy)?$/,
      /^(عرفني علي|كلمني عن|احكيلي عن) يوسف( صباحي)?$/,
      /^(tell me about (youssef|him)|introduce youssef)$/,
    ],
    ar: "يوسف صباحي مطوّر front-end وطالب علوم حاسب في جامعة الفيوم، ومتاح لشغل الفريلانس والوظايف الدائمة.",
    en: "Youssef Sabbahy is a front-end developer and Computer Science student at Fayoum University, open to freelance and full-time roles.",
    actions: [link("resume_page")],
  },
  {
    match: [
      /^(بيعرف (يستخدم )?ايه|ايه (هي )?مهاراته)$/, /^what are his skills$/,
      /^(مهاراته|skills|his skills)( ايه)?$/,
      /^(ايه التقنيات (اللي )?(بيستخدمها|بيعرفها)|بيشتغل بايه)$/,
      /^what (technologies|tech stack) does he (use|know)$/,
    ],
    ar: "مهاراته: HTML و CSS و JavaScript و TypeScript و React و Tailwind، ومعاهم Vite و React Router و Git. وفي البرمجة: C++ و OOP و Data Structures و Algorithms.",
    en: "His skills: HTML, CSS, JavaScript, TypeScript, React and Tailwind, with Vite, React Router and Git. Programming: C++, OOP, data structures and algorithms.",
    actions: [{ name: "navigate_to_section", input: { section: "skills" } }],
  },
  {
    match: [
      /^(عنده )?كام سنه خبره( عنده)?$/, /^how many years of experience does he have$/,
      /^(خبرته (ايه|قد ايه)|عنده خبره( قد ايه)?)$/,
      /^(what is his experience|does he have experience)$/,
    ],
    ar: "الموقع ما بيذكرش سنين خبرة أو وظايف سابقة. يوسف طالب، ومشاريعه المعروضة شخصية.",
    en: "The portfolio lists no years of experience or past jobs. Youssef is a student and the projects shown are personal builds.",
    actions: [link("resume_page")],
  },
  {
    match: [
      /^(بكام|بياخد كام|سعره كام|الموقع بكام)( في الموقع)?$/, /^(how much does he charge|what is his rate)$/,
      /^(اسعاره( ايه| كام)?|التكلفه كام|هيكلفني كام)$/,
      /^(price|pricing|how much)$/,
    ],
    ar: "الأسعار والمواعيد بتتحدد معاه مباشرة حسب المطلوب. ابعتله التفاصيل.",
    en: "Pricing and timelines are agreed with him directly. Send him your project details.",
    actions: contact,
  },
  {
    match: [
      /^(ازاي )?(اتواصل معاه|اكلمه|اوظفه)$/, /^how (can|do) i (hire|contact) (him|youssef)$/,
      /^(رقمه|ايميله|رقم الواتساب|عايز (اكلمه|اتواصل معاه|اوظفه))( ايه)?$/,
      /^(contact|hire him|i want to hire him)$/,
    ],
    ar: "تقدر تكلمه على الإيميل أو الواتساب من الأزرار تحت.",
    en: "You can reach him by email or WhatsApp using the buttons below.",
    actions: contact,
  },
  {
    match: [/^(يقدر |بيعرف )?(يعمل )?(backend|back end|باك اند)$/, /^(does|can) he (do |build )?(backend|back-end)$/],
    ar: "تركيزه front-end، وعنده شغل back-end كمان: APIs لمشروعي RaceCore و Essence بـ Node.js و Express و PostgreSQL، والـ Cloudflare Worker. مفيش دفع حقيقي في مشاريعه.",
    en: "His focus is front-end. His back-end work includes Node.js, Express and PostgreSQL APIs for both RaceCore and Essence, plus a Cloudflare Worker. No project takes real payments.",
    actions: contact,
  },
  {
    match: [/^(وريني |هات |عايز |افتحلي )?(ال)? ?(cv|resume|سي في|سيرته الذاتيه)( بتاعه)?$/, /^(show me |download )?(his )?(cv|resume)$/],
    ar: "تقدر تفتح الـ CV أو تنزله من الأزرار تحت.",
    en: "You can view or download his resume below.",
    actions: [link("resume_pdf"), link("resume_page")],
  },
  {
    match: [/^(بيدرس (ايه|فين)|خريج ايه|في كليه ايه|هيتخرج امتي)$/, /^(what|where) (does|is) he study(ing)?$/, /^when does he graduate$/],
    ar: "بيدرس بكالوريوس علوم حاسب في جامعة الفيوم، والتخرج المتوقع سنة 2028.",
    en: "He is studying for a B.Sc. in Computer Science at Fayoum University, expected to graduate in 2028.",
    actions: [link("resume_page")],
  },
  {
    match: [/^(ازيك|اهلا|هاي|السلام عليكم|مرحبا|hi|hello|hey)$/],
    ar: "أهلًا! أنا مساعد يوسف صباحي. اسألني عن مشاريعه أو مهاراته أو إزاي تتواصل معاه.",
    en: "Hi! I'm Youssef's assistant. Ask me about his projects, skills or how to reach him.",
    actions: [],
  },
];

export function fixedAnswer(text) {
  const q = normalize(text);
  const item = FAQ.find((f) => f.match.some((r) => r.test(q)));
  if (!item) return null;
  return { reply: /[\u0600-\u06FF]/.test(text) ? item.ar : item.en, actions: item.actions };
}
