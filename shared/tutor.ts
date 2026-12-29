import { SUBJECTS, type Question } from "../client/src/data";
import { COURSES } from "../client/src/courses";
import { ALL_QUESTIONS_KB, KNOWLEDGE, normalizeText, retrieveKnowledge } from "../client/src/knowledge";
import {
  chatRequestSchema, chatResponseSchema, exerciseRequestSchema, explainRequestSchema,
  generatedExerciseSchema, quizSchema,
} from "./contracts";
import type { ChatRequest, ChatResponse, ExerciseRequest, GeneratedExercise, ParsedChatRequest, SimpleLesson } from "./contracts";

function textKey(text: string): string { return normalizeText(text).replace(/\s+/g, " ").trim(); }
function validQuestion(q: Question): boolean {
  return q.choices.length === 4 && new Set(q.choices.map(textKey)).size === 4
    && Number.isInteger(q.answer) && q.answer >= 0 && q.answer < 4 && q.q.length >= 5;
}
export function embeddedExercise(input: ExerciseRequest): {
  ok: boolean; exercise: GeneratedExercise | null; error: string | null; mode: "embedded";
} {
  const args = exerciseRequestSchema.parse(input);
  const difficulty = args.difficulty === "sahl" ? 1 : args.difficulty === "moyen" ? 2 : 3;
  const all = ALL_QUESTIONS_KB.filter((q) => q.subject === args.subject && q.chapter === args.chapter && validQuestion(q));
  const fresh = all.filter((q) => !args.avoid || !textKey(args.avoid).includes(textKey(q.q)));
  const pool = fresh.filter((q) => q.difficulty === difficulty);
  const choices = pool.length ? pool : fresh;
  if (!choices.length) {
    return { ok: false, exercise: null, mode: "embedded", error: all.length
      ? "Tous les exemples disponibles figurent déjà dans cette série. Reprends un exercice de la banque ou choisis un autre chapitre."
      : "Aucun QCM intégré vérifié pour ce chapitre. Le cours reste disponible ; choisis un autre chapitre pour le quiz." };
  }
  const q = choices[Math.floor(Math.random() * choices.length)]!;
  const fiche = KNOWLEDGE[`${q.subject}|${q.chapter}`];
  return { ok: true, mode: "embedded", error: null, exercise: generatedExerciseSchema.parse({
    question: q.q, choices: [...q.choices], correctIndex: q.answer,
    dailyExample: q.example || COURSES[`${q.subject}|${q.chapter}`]?.ex || "Tasawwer rouhek fel souk : repère les données avant de calculer.",
    explanation: q.explain,
    hint: fiche?.methods[0] ?? "Repère les données, leur unité et ce que la question demande, sans choisir tout de suite.",
  }) };
}
export function embeddedExplanation(input: { subjectLabel: string; chapter: string }): {
  ok: boolean; lesson: SimpleLesson | null; error: string | null; mode: "embedded";
} {
  const args = explainRequestSchema.parse(input);
  const subject = SUBJECTS.find((s) => [s.label, s.short, s.id].some((x) => textKey(x) === textKey(args.subjectLabel)));
  const candidates = SUBJECTS.filter((s) => s.chapters.includes(args.chapter));
  const selected = subject ?? (candidates.length === 1 ? candidates[0] : undefined);
  if (!selected || !selected.chapters.includes(args.chapter)) return {
    ok: false, lesson: null, error: "Précise une matière et un chapitre de la bibliothèque pour une explication fiable.", mode: "embedded",
  };
  const key = `${selected.id}|${args.chapter}`;
  const course = COURSES[key]; const fiche = KNOWLEDGE[key];
  if (!course && !fiche) return { ok: false, lesson: null, error: "Ce cours n’est pas encore intégré. La banque d’exercices reste accessible.", mode: "embedded" };
  return { ok: true, mode: "embedded", error: null, lesson: {
    dailyExample: course?.ex ?? selected.derja,
    idea: fiche?.definitions[0] ?? "Beshwaya : identifie d’abord ce que tu connais et ce que tu cherches.",
    rule: course?.rule ?? fiche?.formulas.join(" ; ") ?? selected.fiche.join(" ; "),
    trap: course?.trap ?? fiche?.traps[0] ?? "Vérifie les unités et relis la consigne avant de conclure.",
    miniCheck: `Avec tes mots, quelle donnée te permet de commencer « ${args.chapter} » ? Essaie avant de consulter la correction d’un exercice.`,
  } };
}
function questionQuiz(q: Question) {
  return quizSchema.parse({ subject: q.subject, chapter: q.chapter, question: q.q, choices: [...q.choices],
    correctIndex: q.answer, dailyExample: q.example, explanation: q.explain });
}
function pendingQuestion(args: ParsedChatRequest): Question | undefined {
  const pending = args.context.pendingQuiz;
  return pending ? ALL_QUESTIONS_KB.find((q) => validQuestion(q) && textKey(q.q) === textKey(pending.question)) : undefined;
}
export function isPendingAnswer(args: ParsedChatRequest): boolean {
  const pending = args.context.pendingQuiz;
  if (!pending) return false;
  const text = textKey(args.message);
  const q = pendingQuestion(args);
  if (text === textKey(pending.correctAnswer) || q?.choices.some((c) => text === textKey(c))) return true;
  if (/(indice|hint|aide|help|je ne sais|je sais pas|don.?t know|ما نعرف|فسر|فسّر|اشرح)/i.test(text)) return false;
  if (/^(?:[abcd][.)]?|[+-]?\d+(?:[.,]\d+)?\s*(?:[a-z%°·/²³]+)?)[.!]?$/i.test(text)) return true;
  if (/^(?:je (?:choisis|pense|reponds)|ma reponse|reponse|i (?:choose|think)|my answer|answer|جوابي|نختار)\b/i.test(text)) return true;
  return false;
}
function explicitCorrection(text: string): boolean {
  return /(donne.{0,12}(correction|solution|reponse)|show.{0,12}(solution|answer)|corrige.{0,12}(moi|reponse)|اعطيني.{0,12}(الحل|الجواب))/i.test(textKey(text));
}
export function embeddedChat(input: ChatRequest): ChatResponse {
  const args = chatRequestSchema.parse(input);
  const weak = args.context.weakChapters.map((w) => ({ subject: SUBJECTS.find((s) => textKey(s.label) === textKey(w.subjectLabel))?.id ?? "", chapter: w.chapter }));
  const hit = retrieveKnowledge(args.message, weak, 1)[0]
    ?? retrieveKnowledge(weak[0]?.chapter ?? "Suites numériques", weak, 1)[0];
  const focus = hit ? `${hit.subjectLabel} · ${hit.chapter}` : "Choisir un chapitre";
  const ar = args.language === "ar"; const en = args.language === "en";
  const plan = ar
    ? ["نختارو فكرة وحدة ونفهموها بشوية.", "جرّب سؤال واحد، وبعد نراجعو التصحيح.", "راجع غلطة وحدة وخذ راحة قصيرة."]
    : en ? ["Choose one idea and identify its data.", "Try one question before checking its correction.", "Review one mistake, then take a short break."]
      : ["Choisis une idée et repère les données.", "Essaie un QCM avant de lire sa correction.", "Reprends une erreur puis fais une petite pause."];
  const result: ChatResponse = {
    ok: true, reply: "", secondReply: args.teacher === "both" ? (ar ? "بشوية بشوية. الغلطة تعاوننا نتعلّمو، والراحة مهمّة زادة."
      : en ? "Step by step. Mistakes help us learn; rest matters too." : "Beshwaya beshwaya. Une erreur nous aide à apprendre ; le repos compte aussi.") : null,
    focus, plan, lesson: null, quiz: null, error: null, mode: "embedded", pendingQuizStatus: "none",
  };
  const pending = args.context.pendingQuiz;
  if (pending) {
    const q = pendingQuestion(args);
    const attempt = isPendingAnswer(args);
    if (!attempt && !explicitCorrection(args.message)) {
      result.pendingQuizStatus = "awaiting";
      result.reply = ar ? "ما باش نعطيك الجواب قبل ما تجرّب. شنوّة المعطيات، وشنوّة المطلوب؟ ابعث اختيارك ولا أوّل خطوة في الحل."
        : en ? "I will keep the answer for after your attempt. What are the given data and what must you find? Send a choice or your first step."
          : "Je garde la réponse pour après ton essai. Quelles sont les données et que cherches-tu ? Propose un choix ou une première étape, sans pression.";
      if (q) result.quiz = questionQuiz(q);
      else if (pending.choices && pending.correctIndex !== undefined && pending.subject && pending.chapter) {
        const parsed = quizSchema.safeParse({ ...pending, dailyExample: "Repère les données puis propose une première étape." });
        if (parsed.success) result.quiz = parsed.data;
      }
      return chatResponseSchema.parse(result);
    }
    const answerText = textKey(args.message).replace(/^(je choisis|je pense|je reponds|ma reponse|reponse|i choose|i think|my answer|answer|جوابي|نختار)\s*:?\s*/, "");
    const letter = answerText.match(/^([a-d])[.)]?$/i)?.[1]?.toUpperCase();
    const correct = answerText === textKey(pending.correctAnswer)
      || Boolean(letter && q && letter.charCodeAt(0) - 65 === q.answer);
    // Do not pretend to grade free reasoning semantically. State uncertainty when it is not a simple choice.
    const recognizable = Boolean(letter && q) || Boolean(q?.choices.some((c) => textKey(c) === answerText))
      || answerText === textKey(pending.correctAnswer);
    const intro = recognizable ? (correct ? (ar ? "صحيح، باهي!" : en ? "Correct, well done." : "Oui, c’est juste, bien joué.")
      : (ar ? "شكرا على المحاولة، نراجعوها بشوية." : en ? "Thanks for trying. Let us check it gently." : "Merci pour ton essai, vérifions doucement."))
      : (ar ? "ما نجمش نقيّم تفسيرك آليّا بدقّة، أما نقارنو بالتصحيح." : en ? "I cannot reliably grade free reasoning automatically; let us compare with the correction." : "Je ne peux pas noter ton raisonnement libre avec certitude ; comparons avec la correction.");
    result.reply = `${intro} ${ar ? "الجواب المرجعي" : en ? "Reference answer" : "Réponse de référence"} : ${pending.correctAnswer}. ${pending.explanation} ${ar ? "تنجم تفسّر أوّل خطوة بكلامك؟" : en ? "Can you explain the first step in your own words?" : "Peux-tu expliquer la première étape avec tes mots ?"}`.slice(0, 4000);
    result.pendingQuizStatus = "corrected";
    if (q) result.focus = `${SUBJECTS.find((s) => s.id === q.subject)?.label ?? q.subject} · ${q.chapter}`;
    return chatResponseSchema.parse(result);
  }
  if (!hit) {
    result.reply = ar ? "شنوّة المادة والفصل اللي تحب تراجعو؟" : en ? "Which subject and chapter would you like to revise?" : "Quelle matière et quel chapitre veux-tu revoir ?";
    return chatResponseSchema.parse(result);
  }
  const example = hit.course?.ex ?? hit.fiche.definitions[0] ?? "Repère les données de la situation.";
  const question = hit.examples.find(validQuestion) ?? ALL_QUESTIONS_KB.find((q) => q.subject === hit.subject && q.chapter === hit.chapter && validQuestion(q));
  const wantsQuiz = /(exercice|question|quiz|train|entrain|defi|challenge|تمرين|سؤال|درّب|درب|تحد)/i.test(textKey(args.message));
  const wantsPlan = /(plan|journee|today|خطة|خطتي)/i.test(textKey(args.message));
  const oldPaper = /(?:20[0-2]\d|ancien|old exam|امتحان قديم)/i.test(args.message);
  const note = oldPaper ? (ar ? "ما عنديش نصّ موضوع رسمي محدّد هنا؛ التمرين أصلي للتدرّب، موش نقل من امتحان. "
    : en ? "No specific official paper is provided here; this is original practice, not a copied exam. "
      : "Aucun sujet officiel précis n’est fourni ici : il s’agit d’un entraînement original, pas d’un extrait d’examen. ") : "";
  result.reply = note + (wantsPlan ? (ar ? "نبدأو بفصل واحد، وبعد سؤال واحد. موش لازم تكمل كل شي اليوم. شنوّة أول خطوة تحب تبدأ بيها؟"
    : en ? "Start with one chapter and one question. You do not need to do everything today. Which first step will you try?"
      : "On commence par un chapitre et une question. Pas besoin de tout faire aujourd’hui. Quelle première étape veux-tu essayer ?")
    : `${example} ${ar ? "قبل القاعدة: شنوّة نعرفو وشنوّة نحبّو نلقاو؟ جرّب بكلامك." : en ? "Before the rule: what do we know, and what must we find? Try in your own words." : "Avant la règle : que sait-on et que cherche-t-on ? Essaie de le dire avec tes mots."}`);
  if (wantsQuiz && question) {
    result.quiz = questionQuiz(question);
    // Some course analogies explicitly name the right conceptual choice.
    // Use an answer-neutral daily-life guide while waiting for an attempt.
    result.reply = note + (ar ? "في السوق تقرى المعطيات قبل ما تقارن. هنا زادة، قبل القاعدة: شنوّة نعرفو وشنوّة نحبّو نلقاو؟ جرّب اختيار واحد، وبعد نراجعو مع بعضنا."
      : en ? "At the souk, read the information before comparing. Here too, before the rule: what do we know and what must we find? Try one choice, then we will check together."
        : "Au souk, lis les données avant de comparer. Ici aussi, avant la règle : que sait-on et que cherche-t-on ? Essaie un choix, puis on vérifie ensemble, beshwaya.");
  }
  // A guide card contains a method, not the pending exercise's worked answer.
  // A formula can itself reveal a conceptual QCM answer: withhold the whole
  // lesson card until the quiz is answered, not only its worked correction.
  if (!wantsPlan && !result.quiz) result.lesson = {
    title: hit.chapter, example, rule: hit.course?.rule ?? hit.fiche.formulas[0] ?? hit.fiche.definitions[0] ?? "Repérer les données.",
    steps: (hit.fiche.methods.length ? hit.fiche.methods : ["Repérer les données et la demande.", "Proposer une première étape avant le corrigé."]).slice(0, 5),
    trap: hit.course?.trap ?? hit.fiche.traps[0] ?? "Relire la consigne et vérifier les unités.",
  };
  return chatResponseSchema.parse(result);
}
