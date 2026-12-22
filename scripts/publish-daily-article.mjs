const DB_URL = (process.env.FIREBASE_DB_URL || "").replace(/\/+$/, "");
const AUTH_TOKEN = process.env.FIREBASE_AUTH_TOKEN || "";

if (!DB_URL) {
  console.error("Missing FIREBASE_DB_URL");
  process.exit(1);
}

const TOPICS = [
  {
    topic: "الأمومة",
    title: "السكينة في فترة الوحام: كيف تتعاملين مع تغيّرات الذوق والشهية؟",
    body: "تقلبات الشهية والوحام جزء طبيعي من رحلة الحمل. احرصي على تقسيم الوجبات إلى حصص صغيرة، والاهتمام بالترطيب الهادئ، وتقبّل الدعم من محيطك دون شعور بالذنب.",
    imageUrl: "https://images.unsplash.com/photo-1516585427167-971748779005?auto=format&fit=crop&w=1000&q=75"
  },
  {
    topic: "النفسية",
    title: "إرهاق ما بعد الولادة: متى يكون تعباً عابراً ومتى تحتاجين سنداً؟",
    body: "قلة النوم والمسؤوليات الجديدة تضغط على الجهاز العصبي. تخصيص 10 دقائق يومياً للتنفس أو الحديث مع شخص موثوق يخفف التوتر، وطلب المساعدة قوة لا ضعف.",
    imageUrl: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=1000&q=75"
  },
  {
    topic: "التربية",
    title: "الإنصات قبل التوجيه: مفتاح الهدوء في بيت الأطفال",
    body: "حين يشعر الطفل بأن مشاعره مفهومة يهدأ أسرع. ابدئي بتسمية شعوره قبل وضع الحدود، فالثبات الهادئ يبني ثقة تدوم أطول من الصراخ.",
    imageUrl: "https://images.unsplash.com/photo-1476703993599-0035a21b17a9?auto=format&fit=crop&w=1000&q=75"
  },
  {
    topic: "الصحة",
    title: "الحديد والفيتامينات في غذاء المرأة: توازن بسيط في المطبخ",
    body: "الجمع بين مصادر الحديد النباتية أو الحيوانية مع فيتامين C الطبيعي يعزز الامتصاص، كما يُفضّل المباعدة بين الوجبات الغنية بالحديد والشاي أو القهوة.",
    imageUrl: "https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=1000&q=75"
  },
  {
    topic: "ثقافة",
    title: "التكافل النسائي في الحي: من «الوحام» إلى «التويزة»",
    body: "في ثقافتنا المحلية لم يكن الطعام مجرد لقمة، بل رسالة مودة وتفقد. المنصات المجتمعية تحيي هذا المعنى بروح عصرية تحفظ الخصوصية والكرامة.",
    imageUrl: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1000&q=75"
  }
];

const now = new Date();
const dayKey = now.toISOString().slice(0, 10);
const dayIndex = Math.floor(Date.now() / 86400000) % TOPICS.length;
const chosen = TOPICS[dayIndex];

const payload = {
  ...chosen,
  dateKey,
  createdAt: Date.now()
};

const query = AUTH_TOKEN ? `?auth=${encodeURIComponent(AUTH_TOKEN)}` : "";
const url = `${DB_URL}/articles/${dayKey}.json${query}`;

const res = await fetch(url, {
  method: "PUT",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(payload)
});

if (!res.ok) {
  const errText = await res.text();
  console.error("Firebase write failed:", res.status, errText);
  process.exit(1);
}

console.log(`Published article for ${dayKey}: ${chosen.title}`);
