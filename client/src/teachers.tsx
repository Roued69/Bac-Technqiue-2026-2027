import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "./api";
const FIELDS = { astraChat: { message: { maxLength: 4000 } } };
import { retrieveKnowledge, formatKnowledgeForTeachers, KNOWLEDGE_FICHE_COUNT, ALL_QUESTIONS_KB } from "./knowledge";
import { formatRadarForTeachers, PREDICTED_QUESTIONS } from "./radar";
import { prizerFull, prizieFull, prizerFace, prizieFace } from "./teacherAssets";

export type TeacherLang = "ar" | "fr" | "en";
export type TeacherChoice = "prizer" | "prizie" | "both";

export interface WeakChapter {
  subject: string; subjectLabel: string; chapter: string;
  total: number; correct: number;
}

export interface TeacherContext {
  studentName: string; total: number; correct: number;
  todayCount: number; dailyGoal: number; streak: number;
  mistakesCount: number; weakChapters: WeakChapter[];
}

interface Quiz {
  subject: "technologie-meca" | "technologie-elec" | "maths" | "physique" | "chimie"
    | "informatique" | "francais" | "anglais" | "arabe" | "philosophie";
  chapter: string; question: string; choices: string[];
  correctIndex: number; dailyExample: string; explanation: string;
}

interface Lesson {
  title: string; example: string; rule: string; steps: string[]; trap: string;
}

const T = {
  ar: {
    open: "احكي مع Prizer و Prizie",
    title: "Prizer & Prizie — Astra 7.5",
    sub: "أساتذتك في Prize2Pride · عربي · Français · English",
    close: "سكّر وخليهم في الصندوق الصغير",
    both: "الزوز مع بعضهم", prizer: "Prizer", prizie: "Prizie",
    placeholder: "اكتب سؤالك… أي مادة، أي درس، أي امتحان قديم",
    send: "ابعث", mic: "احكي بالمايك", listening: "نسمع فيك… احكي",
    voiceOn: "الصوت يخدم", voiceOff: "الصوت مسكّر", stop: "وقّف الصوت",
    thinking: "Prizer و Prizie يخمّموا…",
    empty: "أهلا بيك! احنا Prizer و Prizie، أساتذتك. اسألنا على أي حاجة في الباك: درس، تمرين، امتحان قديم من 2000 لـ2026، وإلا خلّينا ندرّبوك بسؤال توا.",
    chips: [
      "علّمني درس صعيب بمثال من الحياة",
      "درّبني بسؤال من أضعف فصل عندي",
      "علّمني من امتحان قديم خطوة بخطوة",
      "شنوّة خطتي اليوم؟",
      "شنوّة يحبّوا الأساتذة يقترحوا؟ (Radar)",
      "تحدّي ممتع: لعبة أسئلة سريعة 🎮",
    ],
    chipPrompts: [
      "علّمني درس صعيب من أضعف فصل عندي، بمثال من الحياة اليومية أولا، وبعد القاعدة الرسمية، وبعد اسألني سؤال باش تتأكد إني فهمت.",
      "درّبني توا بسؤال واحد من أضعف فصل عندي، واستنى جوابي وبعد صحّحلي بلطف.",
      "علّمني من امتحان باك قديم (من 2000 لـ2026): اختار سؤال في أسلوب الامتحانات القديمة في مادة مهمة، امش معايا خطوة بخطوة، فسّر التصحيح بمثال من الحياة، وبعد أعطيني سؤال مشابه نتمرّن عليه.",
      "شنوّة خطتي اليوم بالضبط؟ رتّبلي النهار حسب أغلاطي وأضعف فصولي وهدفي اليومي، وشجّعني.",
      "استعمل Exam Radar: شنوّة الفصول الأكثر احتمالاً والفخاخ اللي يحبّوها الأساتذة؟ رتّب أولوياتي بين أضعف فصولي والفصول المحتملة، وذكّرني إنها تقديرات موش ضمانات، وبعد درّبني بسؤال prédiction prof.",
      "اعملّي تحدّي ممتع: لعبة أسئلة سريعة بنقاط ونكتة صغيرة، سؤال بسؤال، شجّعني واحسب نقاطي، وابدأ بسؤال ساهل وبعد صعّب بشوية.",
    ],
    quizTitle: "سؤال التمرين", correct: "صحيح! برافو عليك 🎉", wrong: "قريب! شوف التصحيح بشوية 🌱",
    another: "سؤال آخر", explainMore: "فسّرلي أكثر",
    focus: "تركيز اليوم", plan: "خطة اليوم",
    example: "مثال من الحياة", rule: "القاعدة الرسمية", steps: "خطوة بخطوة", trap: "الفخ في الباك",
    micNo: "المايك ما يخدمش في المتصفح هذا، اكتب سؤالك هنا.",
    clear: "امسح المحادثة",
    greeting: (name: string, today: number, goal: number, mistakes: number) =>
      `أهلا ${name || "بطلتي"}، أنا Prizer ومعايا Prizie. اليوم عملت ${today} من ${goal} تمرين${mistakes ? `، وعندك ${mistakes} غلطة تستنى نعاودوها مع بعضنا` : ""}. بشوية بشوية، احنا معاك خطوة بخطوة. شنوّة تحب نخدموا توا؟`,
  },
  fr: {
    open: "Parler à Prizer & Prizie",
    title: "Prizer & Prizie — Astra 7.5",
    sub: "Tes professeurs Prize2Pride · عربي · Français · English",
    close: "Fermer et garder la petite boîte",
    both: "Les deux ensemble", prizer: "Prizer", prizie: "Prizie",
    placeholder: "Écris ta question… toute matière, tout cours, tout ancien examen",
    send: "Envoyer", mic: "Parler au micro", listening: "On t'écoute… parle",
    voiceOn: "Voix activée", voiceOff: "Voix coupée", stop: "Stopper la voix",
    thinking: "Prizer et Prizie réfléchissent…",
    empty: "Bienvenue ! Nous sommes Prizer et Prizie, tes professeurs. Demande-nous tout sur le bac : un cours, un exercice, un ancien examen de 2000 à 2026, ou laisse-nous t'entraîner avec une question.",
    chips: [
      "Explique-moi un cours difficile",
      "Entraîne-moi sur mon chapitre faible",
      "Apprends-moi un ancien examen",
      "Quel est mon plan aujourd'hui ?",
      "Que proposent les professeurs ? (Radar)",
      "Défi fun : jeu de questions rapides 🎮",
    ],
    chipPrompts: [
      "Explique-moi un cours difficile de mon chapitre le plus faible, d'abord avec un exemple de la vie quotidienne, puis la règle officielle, puis pose-moi une question pour vérifier.",
      "Entraîne-moi maintenant avec une question de mon chapitre le plus faible, attends ma réponse puis corrige-moi doucement.",
      "Apprends-moi depuis un ancien examen du bac (2000 à 2026) : choisis une question dans le style des anciens sujets, guide-moi pas à pas, explique la correction avec un exemple de la vie, puis donne-moi une question similaire.",
      "Quel est exactement mon plan aujourd'hui ? Organise ma journée selon mes erreurs, mes chapitres faibles et mon objectif, et encourage-moi.",
      "Utilise l'Exam Radar : quels chapitres sont très probables et quels pièges les professeurs adorent-ils ? Classe mes priorités entre chapitres faibles et probables, rappelle que ce sont des estimations, puis entraîne-moi avec une question prédiction prof.",
      "Lance un défi fun : jeu de questions rapides avec points et une petite blague, question par question, encourage-moi, compte mes points, commence facile puis monte la difficulté.",
    ],
    quizTitle: "Question d'entraînement", correct: "Correct ! Bravo 🎉", wrong: "Presque ! Regarde la correction 🌱",
    another: "Autre question", explainMore: "Explique davantage",
    focus: "Focus du jour", plan: "Plan du jour",
    example: "Exemple de la vie", rule: "Règle officielle", steps: "Pas à pas", trap: "Le piège du bac",
    micNo: "Le micro ne marche pas dans ce navigateur, écris ta question ici.",
    clear: "Effacer la conversation",
    greeting: (name: string, today: number, goal: number, mistakes: number) =>
      `Bonjour ${name || "championne"}, je suis Prizer, avec Prizie. Aujourd'hui tu as fait ${today} exercices sur ${goal}${mistakes ? `, et ${mistakes} erreurs t'attendent pour les refaire ensemble` : ""}. Doucement, on est avec toi pas à pas. On travaille quoi maintenant ?`,
  },
  en: {
    open: "Talk to Prizer & Prizie",
    title: "Prizer & Prizie — Astra 7.5",
    sub: "Your Prize2Pride teachers · عربي · Français · English",
    close: "Close and keep the little box",
    both: "Both together", prizer: "Prizer", prizie: "Prizie",
    placeholder: "Ask anything… any subject, lesson, or old exam",
    send: "Send", mic: "Speak with the mic", listening: "Listening… speak now",
    voiceOn: "Voice on", voiceOff: "Voice off", stop: "Stop voice",
    thinking: "Prizer and Prizie are thinking…",
    empty: "Welcome! We are Prizer and Prizie, your teachers. Ask us anything about the bac: a lesson, an exercise, an old exam from 2000 to 2026, or let us train you with a question right now.",
    chips: [
      "Teach me a hard lesson",
      "Train me on my weakest chapter",
      "Teach me from an old exam",
      "What is my plan today?",
      "What do teachers love to propose? (Radar)",
      "Fun challenge: quick question game 🎮",
    ],
    chipPrompts: [
      "Teach me a hard lesson from my weakest chapter, first with an everyday-life example, then the official rule, then ask me a question to check I understood.",
      "Train me now with one question from my weakest chapter, wait for my answer, then correct me gently.",
      "Teach me from an old bac exam (2000 to 2026): pick a question in the style of old exam papers, walk me through it step by step, explain the correction with a life example, then give me a similar question to practice.",
      "What exactly is my plan today? Organize my day around my mistakes, weak chapters and daily goal, and encourage me.",
      "Use the Exam Radar: which chapters are very likely and which traps do teachers love? Rank my priorities between weak and likely chapters, remind me these are estimates, then train me with a teacher-prediction question.",
      "Start a fun challenge: quick question game with points and a small joke, one question at a time, encourage me, keep my score, start easy then raise the difficulty.",
    ],
    quizTitle: "Practice question", correct: "Correct! Well done 🎉", wrong: "Close! Look at the correction 🌱",
    another: "Another question", explainMore: "Explain more",
    focus: "Today's focus", plan: "Today's plan",
    example: "Everyday example", rule: "Official rule", steps: "Step by step", trap: "The bac trap",
    micNo: "The mic does not work in this browser, type your question here.",
    clear: "Clear conversation",
    greeting: (name: string, today: number, goal: number, mistakes: number) =>
      `Hello ${name || "champion"}, I am Prizer, here with Prizie. Today you did ${today} of ${goal} exercises${mistakes ? `, and ${mistakes} mistakes are waiting for us to redo together` : ""}. Step by step, we are with you. What shall we work on now?`,
  },
} as const;

const MALE_HINTS = ["male", "homme", "david", "thomas", "george", "daniel", "alex", "fred", "aaron", "henri", "paul", "naayf", "shakir", "hamed", "guy", "christopher", "ryan", "brian"];
const FEMALE_HINTS = ["female", "femme", "zira", "aria", "jenny", "amira", "salma", "leila", "nour", "samantha", "victoria", "amelie", "audrey", "marie", "sara", "hana", "emma", "joanna", "salli"];

function pickVoice(lang: TeacherLang, gender: "male" | "female"): SpeechSynthesisVoice | null {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
  const prefix = lang === "ar" ? "ar" : lang === "fr" ? "fr" : "en";
  const candidates = window.speechSynthesis.getVoices()
    .filter((v) => v.lang.toLowerCase().startsWith(prefix));
  if (!candidates.length) return null;
  const want = gender === "male" ? MALE_HINTS : FEMALE_HINTS;
  const avoid = gender === "male" ? FEMALE_HINTS : MALE_HINTS;
  let best: SpeechSynthesisVoice | null = null;
  let bestScore = -Infinity;
  for (const v of candidates) {
    const name = v.name.toLowerCase();
    let score = v.lang.toLowerCase().includes(lang === "ar" ? "sa" : lang === "fr" ? "fr" : "us") ? 2 : 0;
    if (want.some((h) => name.includes(h))) score += 5;
    if (avoid.some((h) => name.includes(h))) score -= 5;
    if (score > bestScore) { bestScore = score; best = v; }
  }
  return best;
}

interface RecognitionLike {
  lang: string; interimResults: boolean; continuous: boolean;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start: () => void; stop: () => void;
}

type ChatSize = 'compact' | 'threeQuarter' | 'full';

export function TeachersWidget(props: {
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
  pendingPrompt: string | null;
  onPromptConsumed: () => void;
  context: TeacherContext;
  outfitUrls: Record<string, string>;
  onRecord: (subject: string, chapter: string, correct: boolean) => void;
}) {
  const queryClient = useQueryClient();
  const [lang, setLang] = useState<TeacherLang>("ar");
  const [teacher, setTeacher] = useState<TeacherChoice>("both");
  const [input, setInput] = useState("");
  const [chatSize, setChatSize] = useState<ChatSize>(() => {
    try {
      const saved = localStorage.getItem('prize2pride-tutor-size');
      return saved === 'threeQuarter' || saved === 'full' ? saved : 'compact';
    } catch { return 'compact'; }
  });
  const [pending, setPending] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [voiceOn, setVoiceOn] = useState(true);
  const [speaking, setSpeaking] = useState(false);
  const [listening, setListening] = useState(false);
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [quizId, setQuizId] = useState("");
  const [quizPick, setQuizPick] = useState<number | null>(null);
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [plan, setPlan] = useState<string[]>([]);
  const [focus, setFocus] = useState("");
  const sentWithQuiz = useRef(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<RecognitionLike | null>(null);
  const t = T[lang];

  function chooseChatSize(size: ChatSize) {
    setChatSize(size);
    try { localStorage.setItem('prize2pride-tutor-size', size); } catch { /* Resizing still works when storage is unavailable. */ }
  }

  const history = useQuery({
    queryKey: ["astra-history"],
    queryFn: () => api.getAstraHistory({ limit: 60 }),
  });
  const messages = history.data?.messages ?? [];

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages.length, pending, quiz, lesson, props.open, chatSize]);

  useEffect(() => () => {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    recognitionRef.current?.stop();
  }, []);

  function speakQueue(items: { text: string; gender: "male" | "female" }[]) {
    if (!voiceOn || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterances = items.filter((i) => i.text.trim()).map((i) => {
      const u = new SpeechSynthesisUtterance(i.text);
      u.lang = lang === "ar" ? "ar-SA" : lang === "fr" ? "fr-FR" : "en-US";
      const voice = pickVoice(lang, i.gender);
      if (voice) u.voice = voice;
      u.pitch = i.gender === "male" ? 0.82 : 1.08;
      u.rate = 0.96;
      return u;
    });
    if (!utterances.length) return;
    setSpeaking(true);
    utterances.forEach((u, idx) => {
      u.onend = () => { if (idx === utterances.length - 1) setSpeaking(false); };
      u.onerror = () => setSpeaking(false);
      window.speechSynthesis.speak(u);
    });
  }

  const chat = useMutation({
    mutationFn: (message: string) => api.astraChat({
      language: lang,
      teacher,
      message,
      context: {
        studentName: props.context.studentName,
        total: props.context.total,
        correct: props.context.correct,
        todayCount: props.context.todayCount,
        dailyGoal: props.context.dailyGoal,
        streak: props.context.streak,
        mistakesCount: props.context.mistakesCount,
        weakChapters: props.context.weakChapters.map((w) => ({
          subjectLabel: w.subjectLabel, chapter: w.chapter,
          total: w.total, correct: w.correct,
        })),
        knowledge: formatKnowledgeForTeachers(retrieveKnowledge(
          message,
          props.context.weakChapters.map((w) => ({ subject: w.subject, chapter: w.chapter })),
          3,
        )),
        radar: formatRadarForTeachers(
          props.context.weakChapters.map((w) => ({ subject: w.subject, chapter: w.chapter })),
        ),
        exerciseCount: ALL_QUESTIONS_KB.length,
        ficheCount: KNOWLEDGE_FICHE_COUNT,
        predictedCount: PREDICTED_QUESTIONS.length,
        pendingQuiz: quiz && quizPick === null ? {
          question: quiz.question,
          correctAnswer: quiz.choices[quiz.correctIndex] ?? "",
          explanation: quiz.explanation,
        } : null,
      },
    }),
    onSuccess: (r) => {
      if (r.ok && r.reply) {
        setError(r.warning ?? "");
        setFocus(r.focus ?? "");
        setPlan(r.plan);
        setLesson(r.lesson);
        if (r.quiz) {
          setQuiz(r.quiz);
          setQuizId(`astra-${Date.now()}`);
          setQuizPick(null);
        } else if (sentWithQuiz.current && r.pendingQuizStatus !== "awaiting") {
          setQuiz(null);
          setQuizPick(null);
        }
        const firstGender = teacher === "prizie" ? "female" : "male";
        speakQueue([
          { text: r.reply, gender: firstGender },
          ...(r.secondReply ? [{ text: r.secondReply, gender: "female" as const }] : []),
        ]);
      } else {
        setError(r.error ?? "");
      }
    },
    onError: () => setError(t.micNo),
    onSettled: () => {
      setPending(null);
      sentWithQuiz.current = false;
      queryClient.invalidateQueries({ queryKey: ["astra-history"] });
    },
  });

  function send(message: string) {
    const text = message.trim();
    if (!text || chat.isPending) return;
    sentWithQuiz.current = Boolean(quiz && quizPick === null);
    setPending(text);
    setInput("");
    setError("");
    chat.mutate(text);
  }

  useEffect(() => {
    if (props.pendingPrompt && props.open) {
      const prompt = props.pendingPrompt;
      props.onPromptConsumed();
      send(prompt);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.pendingPrompt, props.open]);

  const clear = useMutation({
    mutationFn: () => api.clearAstraHistory({}),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["astra-history"] }),
    onError: () => {},
  });

  function toggleMic() {
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }
    const w = window as unknown as {
      SpeechRecognition?: new () => RecognitionLike;
      webkitSpeechRecognition?: new () => RecognitionLike;
    };
    const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!Ctor) {
      setError(t.micNo);
      return;
    }
    const rec = new Ctor();
    rec.lang = lang === "ar" ? "ar-TN" : lang === "fr" ? "fr-FR" : "en-US";
    rec.interimResults = false;
    rec.continuous = false;
    rec.onresult = (e) => {
      const transcript = e.results[0]?.[0]?.transcript ?? "";
      if (transcript.trim()) send(transcript);
    };
    rec.onend = () => setListening(false);
    rec.onerror = () => { setListening(false); setError(t.micNo); };
    recognitionRef.current = rec;
    setListening(true);
    rec.start();
  }

  function pickQuiz(i: number) {
    if (!quiz || quizPick !== null) return;
    setQuizPick(i);
    const correct = i === quiz.correctIndex;
    props.onRecord(quiz.subject, quiz.chapter, correct);
    speakQueue([{
      text: `${correct ? t.correct : t.wrong} ${quiz.explanation}`,
      gender: teacher === "prizer" ? "male" : "female",
    }]);
  }

  const prizerImg = props.outfitUrls["prizer"] ?? prizerFull;
  const prizieImg = props.outfitUrls["prizie"] ?? prizieFull;
  const panelSize = chatSize === 'full'
    ? 'inset-0 h-[100dvh] w-full max-w-none rounded-none border-0'
    : chatSize === 'threeQuarter'
      ? 'inset-x-2 bottom-20 h-[78dvh] max-h-[calc(100dvh-6rem)] w-auto rounded-3xl sm:inset-x-[5vw] sm:w-[90vw] sm:max-w-[1100px]'
      : 'inset-x-2 bottom-20 h-[min(72dvh,620px)] max-h-[calc(100dvh-6rem)] w-auto rounded-3xl sm:inset-x-auto sm:end-4 sm:w-[30rem]';

  if (!props.open) {
    return (
      <button type="button" onClick={props.onOpen} aria-label={t.open}
        className="pop fixed bottom-32 end-3 z-20 flex items-center gap-2 rounded-2xl border-2 border-[#c9a227] bg-[#14213d] py-1.5 pe-3 ps-1.5 shadow-2xl">
        <span className="flex -space-x-3">
          <img src={prizerFace} alt="" className="h-9 w-9 rounded-full border-2 border-[#c9a227] object-contain object-top" />
          <img src={prizieFace} alt="" className="h-9 w-9 rounded-full border-2 border-[#c9a227] object-contain object-top" />
        </span>
        <span className="text-start leading-tight">
          <span className="block text-sm font-extrabold text-white">Prizer &amp; Prizie</span>
          <span className="block text-[11px] font-bold text-[#f2c14e]">Astra 7.5 🎙️</span>
        </span>
      </button>
    );
  }

  return (
    <div role="dialog" aria-label={t.title}
      className={`pop fixed ${panelSize} z-20 mx-auto flex flex-col overflow-hidden border-2 border-[#c9a227] bg-[var(--surface)] shadow-2xl`}>
      {/* Full-photo teachers header */}
      <div className="relative shrink-0 bg-[#14213d]">
        <div className="grid grid-cols-2">
          <figure className="relative">
            <img src={prizerImg} alt="Prizer, professeur Astra 7.5, en pied"
              className="h-40 w-full bg-[#0b1226] object-contain sm:h-48" />
            <figcaption className="absolute bottom-1 start-2 rounded-full bg-black/55 px-2 py-0.5 text-xs font-extrabold text-white">
              👨‍🏫 Prizer · 25
            </figcaption>
          </figure>
          <figure className="relative">
            <img src={prizieImg} alt="Prizie, professeure Astra 7.5, en pied"
              className="h-40 w-full bg-[#0b1226] object-contain sm:h-48" />
            <figcaption className="absolute bottom-1 start-2 rounded-full bg-black/55 px-2 py-0.5 text-xs font-extrabold text-white">
              👩‍🏫 Prizie
            </figcaption>
          </figure>
        </div>
        <button type="button" onClick={props.onClose} aria-label={t.close}
          className="absolute end-2 top-2 flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-xl font-extrabold text-white">
          ✕
        </button>
        <div className="px-4 py-2 text-center">
          <p className="font-extrabold leading-tight text-white">{t.title}</p>
          <p className="text-xs font-semibold text-[#f2c14e]">{t.sub}</p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-1.5 px-2 pb-2" role="group" aria-label={lang === 'ar' ? 'حجم نافذة الدردشة' : lang === 'fr' ? 'Taille de la fenêtre de chat' : 'Chat window size'}>
          {([['compact', lang === 'ar' ? 'مضغوط' : lang === 'fr' ? 'Compact' : 'Compact'], ['threeQuarter', lang === 'ar' ? 'ثلاثة أرباع الشاشة' : lang === 'fr' ? '¾ écran' : '¾ screen'], ['full', lang === 'ar' ? 'ملء الشاشة' : lang === 'fr' ? 'Plein écran' : 'Full screen']] as [ChatSize, string][]).map(([size, label]) => (
            <button key={size} type="button" aria-pressed={chatSize === size} onClick={() => chooseChatSize(size)}
              className={`min-h-9 rounded-full px-3 py-1 text-xs font-extrabold ${chatSize === size ? 'bg-[#f2c14e] text-[#14213d]' : 'border border-white/50 text-white'}`}>
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Language + teacher selectors */}
      <div className="flex shrink-0 flex-wrap items-center gap-1.5 border-b border-[var(--border)] px-3 py-2">
        {([["ar", "العربية"], ["fr", "Français"], ["en", "English"]] as [TeacherLang, string][]).map(([l, label]) => (
          <button key={l} type="button" aria-pressed={lang === l}
            onClick={() => { setLang(l); if ("speechSynthesis" in window) window.speechSynthesis.cancel(); setSpeaking(false); }}
            className={`rounded-full px-3 py-1 text-sm font-extrabold ${lang === l ? "bg-[#14213d] text-[#f2c14e]" : "border border-[var(--border)]"}`}>
            {label}
          </button>
        ))}
        <span className="mx-1 h-5 w-px bg-[var(--border)]" aria-hidden />
        {([["both", t.both], ["prizer", t.prizer], ["prizie", t.prizie]] as [TeacherChoice, string][]).map(([c, label]) => (
          <button key={c} type="button" aria-pressed={teacher === c} onClick={() => setTeacher(c)}
            className={`rounded-full px-3 py-1 text-sm font-extrabold ${teacher === c ? "bg-[var(--accent)] text-[var(--on-accent)]" : "border border-[var(--border)]"}`}>
            {label}
          </button>
        ))}
        <button type="button" aria-pressed={voiceOn}
          onClick={() => { setVoiceOn((v) => !v); if ("speechSynthesis" in window) window.speechSynthesis.cancel(); setSpeaking(false); }}
          className="ms-auto rounded-full border border-[var(--border)] px-3 py-1 text-sm font-extrabold">
          {voiceOn ? "🔊" : "🔇"} <span className="sr-only">{voiceOn ? t.voiceOn : t.voiceOff}</span>
        </button>
        {speaking && (
          <button type="button" aria-label={t.stop}
            onClick={() => { if ("speechSynthesis" in window) window.speechSynthesis.cancel(); setSpeaking(false); }}
            className="rounded-full border border-[var(--border)] px-3 py-1 text-sm font-extrabold">
            ⏹️
          </button>
        )}
      </div>

      {/* Chat */}
      <div ref={scrollRef} dir={lang === "ar" ? "rtl" : "ltr"}
        className="min-h-16 flex-1 space-y-3 overflow-y-auto bg-[var(--bg)] px-3 py-3 sm:min-h-24">
        {messages.length === 0 && !pending && (
          <div className="rounded-2xl border border-[#c9a227]/50 bg-[var(--surface)] p-3 text-sm leading-relaxed">
            <p>{t.empty}</p>
            <button type="button"
              onClick={() => speakQueue([
                { text: t.greeting(props.context.studentName, props.context.todayCount, props.context.dailyGoal, props.context.mistakesCount), gender: "male" },
              ])}
              className="mt-2 rounded-full bg-[#14213d] px-3 py-1.5 text-sm font-extrabold text-[#f2c14e]">
              🔊 {lang === "ar" ? "اسمع التحية" : lang === "fr" ? "Écouter le bonjour" : "Hear the greeting"}
            </button>
          </div>
        )}
        {messages.map((m) => {
          const isStudent = m.role === "student";
          const isPrizie = m.role === "prizie";
          return (
            <div key={m.id} className={`flex items-end gap-2 ${isStudent ? "flex-row-reverse" : ""}`}>
              {!isStudent && (
                <img src={isPrizie ? prizieFace : prizerFace} alt=""
                  className="h-9 w-9 shrink-0 rounded-full border-2 border-[#c9a227] object-contain object-top" />
              )}
              <div dir="auto"
                className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-[15px] leading-relaxed shadow-sm ${
                  isStudent
                    ? "rounded-br-md bg-[var(--accent)] font-semibold text-[var(--on-accent)]"
                    : isPrizie
                      ? "rounded-bl-md border border-[#c9a227]/60 bg-[#fdf3e3] text-[#14213d]"
                      : "rounded-bl-md bg-[#14213d] text-white"
                }`}>
                {!isStudent && (
                  <span className={`mb-0.5 block text-[11px] font-extrabold ${isPrizie ? "text-[#b8860b]" : "text-[#f2c14e]"}`}>
                    {isPrizie ? "Prizie 👩‍🏫" : "Prizer 👨‍🏫"}
                  </span>
                )}
                <span className="whitespace-pre-wrap break-words">{m.content}</span>
              </div>
            </div>
          );
        })}
        {pending && (
          <>
            <div className="flex flex-row-reverse">
              <div dir="auto" className="max-w-[82%] rounded-2xl rounded-br-md bg-[var(--accent)] px-3.5 py-2.5 text-[15px] font-semibold text-[var(--on-accent)] opacity-80">
                {pending}
              </div>
            </div>
            <p className="text-center text-sm font-bold text-[var(--dim)]" role="status">⏳ {t.thinking}</p>
          </>
        )}

        {focus && (
          <p className="rounded-xl bg-[#14213d] px-3 py-2 text-center text-sm font-extrabold text-[#f2c14e]">
            🎯 {t.focus}: {focus}
          </p>
        )}

        {lesson && (
          <article className="overflow-hidden rounded-2xl border-2 border-[#c9a227] bg-[var(--surface)] shadow">
            <h3 className="bg-[#14213d] px-4 py-2.5 font-extrabold text-white">📖 {lesson.title}</h3>
            <div className="space-y-3 px-4 py-3 text-[15px] leading-relaxed">
              <p><strong className="text-[var(--accent)]">🌍 {t.example}:</strong> {lesson.example}</p>
              <p className="rounded-xl border border-[#c9a227] bg-[#fdf3e3] px-3 py-2 font-bold text-[#14213d]">
                📏 {t.rule}: {lesson.rule}
              </p>
              <div>
                <p className="font-extrabold">🪜 {t.steps}</p>
                <ol className="mt-1 space-y-1.5">
                  {lesson.steps.map((step, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#14213d] text-xs font-extrabold text-[#f2c14e]">
                        {i + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
              <p><strong className="text-[var(--red)]">⚠️ {t.trap}:</strong> {lesson.trap}</p>
            </div>
          </article>
        )}

        {plan.length > 0 && (
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3">
            <p className="font-extrabold">🗓️ {t.plan}</p>
            <ol className="mt-1 space-y-1 text-sm">
              {plan.map((step, i) => (
                <li key={i} className="flex gap-2">
                  <span aria-hidden>{["1️⃣", "2️⃣", "3️⃣"][i] ?? "•"}</span><span>{step}</span>
                </li>
              ))}
            </ol>
          </div>
        )}

        {quiz && (
          <article className="overflow-hidden rounded-2xl border-2 border-[var(--accent)] bg-[var(--surface)] shadow">
            <h3 className="bg-[var(--accent)] px-4 py-2 font-extrabold text-[var(--on-accent)]">
              🧪 {t.quizTitle} · {quiz.chapter}
            </h3>
            <div className="px-4 py-3">
              <p dir="auto" className="font-bold leading-relaxed">{quiz.question}</p>
              <ul className="mt-2 space-y-2">
                {quiz.choices.map((choice, i) => {
                  const revealed = quizPick !== null;
                  const isAnswer = i === quiz.correctIndex;
                  const isPicked = i === quizPick;
                  let cls = "border-[var(--border)] bg-[var(--bg)]";
                  if (revealed && isAnswer) cls = "border-[var(--green)] bg-[var(--green)]/15";
                  else if (revealed && isPicked) cls = "border-[var(--red)] bg-[var(--red)]/10";
                  return (
                    <li key={`${quizId}-${i}`}>
                      <button type="button" disabled={revealed} onClick={() => pickQuiz(i)}
                        aria-label={`${String.fromCharCode(65 + i)}: ${choice}`}
                        className={`w-full rounded-xl border-2 px-3 py-2.5 text-start font-semibold ${cls}`}>
                        <span className="me-2 font-extrabold">{String.fromCharCode(65 + i)}.</span>
                        <span dir="auto">{choice}</span>
                        {revealed && isAnswer ? " ✅" : revealed && isPicked ? " ❌" : ""}
                      </button>
                    </li>
                  );
                })}
              </ul>
              {quizPick !== null && (
                <div className="pop mt-3 rounded-xl bg-[var(--bg)] p-3 text-sm leading-relaxed" role="status">
                  <p className="font-extrabold">{quizPick === quiz.correctIndex ? t.correct : t.wrong}</p>
                  <p className="mt-1">🌍 {quiz.dailyExample}</p>
                  <p className="mt-1">📏 {quiz.explanation}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button type="button" onClick={() => send(t.chipPrompts[1] ?? "")}
                      className="rounded-full bg-[#14213d] px-3 py-1.5 font-extrabold text-[#f2c14e]">
                      ➡️ {t.another}
                    </button>
                    <button type="button"
                      onClick={() => send(lang === "ar" ? "فسّرلي السؤال هذا أكثر بمثال آخر من الحياة." : lang === "fr" ? "Explique-moi encore cette question avec un autre exemple de la vie." : "Explain this question more with another everyday example.")}
                      className="rounded-full border border-[var(--border)] px-3 py-1.5 font-extrabold">
                      💡 {t.explainMore}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </article>
        )}
        {error && <p className="text-center text-sm font-bold text-[var(--red)]" role="alert">{error}</p>}
      </div>

      {/* Quick chips */}
      <div className="flex shrink-0 gap-1.5 overflow-x-auto border-t border-[var(--border)] px-3 py-2" dir={lang === "ar" ? "rtl" : "ltr"}>
        {t.chips.map((chip, i) => (
          <button key={chip} type="button" disabled={chat.isPending}
            onClick={() => send(t.chipPrompts[i] ?? chip)}
            className="shrink-0 rounded-full border border-[#c9a227] bg-[#fdf3e3] px-3 py-1.5 text-sm font-bold text-[#14213d] disabled:opacity-50">
            {chip}
          </button>
        ))}
        {messages.length > 0 && (
          <button type="button" onClick={() => clear.mutate()}
            className="shrink-0 rounded-full border border-[var(--border)] px-3 py-1.5 text-sm font-bold text-[var(--dim)]">
            🗑️ {t.clear}
          </button>
        )}
      </div>

      {/* Input */}
      <form
        className="flex shrink-0 items-end gap-2 border-t border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 pb-safe"
        onSubmit={(e) => { e.preventDefault(); send(input); }}>
        <button type="button" onClick={toggleMic} aria-label={t.mic} aria-pressed={listening}
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-xl ${listening ? "animate-pulse bg-[var(--red)] text-white" : "bg-[#14213d] text-[#f2c14e]"}`}>
          🎙️
        </button>
        <label className="sr-only" htmlFor="teachers-input">{t.placeholder}</label>
        <textarea id="teachers-input" rows={2} value={input} {...FIELDS.astraChat.message}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(input); } }}
          placeholder={listening ? t.listening : t.placeholder}
          dir="auto"
          className="min-h-12 max-h-32 min-w-0 flex-1 resize-y rounded-2xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 leading-relaxed" />
        <button type="submit" disabled={chat.isPending || !input.trim()} aria-label={t.send}
          className="h-12 shrink-0 rounded-full bg-[var(--accent)] px-4 font-extrabold text-[var(--on-accent)] disabled:opacity-50">
          {t.send}
        </button>
      </form>
    </div>
  );
}
