const DB_URL = (process.env.FIREBASE_DB_URL || "").replace(/\/+$/, "");
const API_KEY = process.env.FIREBASE_API_KEY || "";
const EMAIL = process.env.FIREBASE_ADMIN_EMAIL || "";
const PASSWORD = process.env.FIREBASE_ADMIN_PASSWORD || "";

if (!DB_URL || !API_KEY || !EMAIL || !PASSWORD) {
  console.error("Missing required Firebase secrets.");
  process.exit(1);
}

const authRes = await fetch(
  `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${encodeURIComponent(API_KEY)}`,
  {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: EMAIL,
      password: PASSWORD,
      returnSecureToken: true
    })
  }
);

if (!authRes.ok) {
  const errText = await authRes.text();
  console.error(`Firebase auth failed (${authRes.status}): ${errText}`);
  process.exit(1);
}

const { idToken } = await authRes.json();

const now = new Date();
const dateKey = now.toISOString().slice(0, 10);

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
    body: "روح التعاون في الأحياء تحوّل اللحظات الصعبة إلى مساحة دفء ومشاركة، سواء بوجبة تصل في وقتها أو بكلمة تطمئن القلب.",
    imageUrl: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1000&q=75"
  }
];

const dayIndex = Math.floor(now.getTime() / 86400000) % TOPICS.length;
const selected = TOPICS[dayIndex];

const article = {
  topic: selected.topic,
  title: selected.title,
  body: selected.body,
  imageUrl: selected.imageUrl,
  dateKey,
  updatedAt: now.toISOString()
};

const targetUrl = `${DB_URL}/articles/${dateKey}.json?auth=${encodeURIComponent(idToken)}`;
const res = await fetch(targetUrl, {
  method: "PUT",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(article)
});

if (!res.ok) {
  const errText = await res.text();
  console.error(`Firebase write failed (${res.status}): ${errText}`);
  process.exit(1);
}

console.log(`Published article for ${dateKey}: ${article.title}`);
