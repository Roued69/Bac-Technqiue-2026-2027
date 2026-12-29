import { defineAction, z, type ActionsModule } from "@hatch/space-sdk";
import { asc, desc, eq, and } from "drizzle-orm";
import * as schema from "./schema";
import { PROJECT_FILES, SNAPSHOT_DATE } from "./projectSnapshot";

const subjectEnum = z.enum([
  "technologie-meca", "technologie-elec", "maths", "physique", "chimie",
  "informatique", "francais", "anglais", "arabe", "philosophie",
]);

const generatedSchema = z.object({
  question: z.string().min(5),
  choices: z.array(z.string().min(1)).length(4),
  correctIndex: z.number().int().min(0).max(3),
  dailyExample: z.string().min(5),
  explanation: z.string().min(5),
  hint: z.string().min(3),
});

export const Actions = {
  getState: defineAction({
    description: "Returns practice history, chapter progress and settings for the student.",
    request: z.object({}),
    response: z.object({
      attempts: z.array(z.object({
        questionKey: z.string(), subject: z.string(), chapter: z.string(),
        correct: z.boolean(), createdAt: z.string(),
      })),
      chaptersDone: z.array(z.object({ subject: z.string(), chapter: z.string() })),
      dailyGoal: z.number(), studentName: z.string(),
    }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const rows = await db.select().from(schema.attempts).orderBy(asc(schema.attempts.id)).limit(5000);
      const prog = await db.select().from(schema.chapterProgress).where(eq(schema.chapterProgress.done, 1));
      const [s] = await db.select().from(schema.settings).where(eq(schema.settings.id, 1));
      return {
        attempts: rows.map((r) => ({
          questionKey: r.questionKey, subject: r.subject, chapter: r.chapter,
          correct: r.correct === 1, createdAt: r.createdAt.toISOString(),
        })),
        chaptersDone: prog.map((p) => ({ subject: p.subject, chapter: p.chapter })),
        dailyGoal: s?.dailyGoal ?? 20,
        studentName: s?.studentName ?? "",
      };
    },
  }),

  recordAttempt: defineAction({
    description: "Records one answered practice question (correct or not) for spaced repetition.",
    request: z.object({
      questionKey: z.string().min(1).max(120),
      subject: z.string().min(1).max(60),
      chapter: z.string().min(1).max(120),
      correct: z.boolean(),
    }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      await db.insert(schema.attempts).values({
        questionKey: args.questionKey, subject: args.subject,
        chapter: args.chapter, correct: args.correct ? 1 : 0,
      });
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  toggleChapter: defineAction({
    description: "Marks a chapter as revised or not revised.",
    request: z.object({
      subject: z.string().min(1).max(60),
      chapter: z.string().min(1).max(120),
      done: z.boolean(),
    }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const [existing] = await db.select().from(schema.chapterProgress)
        .where(and(eq(schema.chapterProgress.subject, args.subject), eq(schema.chapterProgress.chapter, args.chapter)));
      if (existing) {
        await db.update(schema.chapterProgress).set({ done: args.done ? 1 : 0 })
          .where(eq(schema.chapterProgress.id, existing.id));
      } else {
        await db.insert(schema.chapterProgress).values({
          subject: args.subject, chapter: args.chapter, done: args.done ? 1 : 0,
        });
      }
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  saveSettings: defineAction({
    description: "Saves the student's first name and daily practice goal.",
    request: z.object({
      dailyGoal: z.number().int().min(5).max(200),
      studentName: z.string().max(40),
    }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const [existing] = await db.select().from(schema.settings).where(eq(schema.settings.id, 1));
      if (existing) {
        await db.update(schema.settings)
          .set({ dailyGoal: args.dailyGoal, studentName: args.studentName.trim() })
          .where(eq(schema.settings.id, 1));
      } else {
        await db.insert(schema.settings).values({
          id: 1, dailyGoal: args.dailyGoal, studentName: args.studentName.trim(),
        });
      }
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  resetProgress: defineAction({
    description: "Clears all practice attempts and chapter progress (fresh start).",
    request: z.object({}),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      await db.batch([
        db.delete(schema.attempts),
        db.delete(schema.chapterProgress),
        db.delete(schema.astraMessages),
      ]);
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  generateExercise: defineAction({
    description: "Generates one fresh practice exercise (variant modeled on past Bac subjects) with a Tunisian-dialect everyday-life explanation.",
    request: z.object({
      subject: subjectEnum,
      subjectLabel: z.string().min(1).max(80),
      chapter: z.string().min(1).max(120),
      difficulty: z.enum(["sahl", "moyen", "bac"]),
      avoid: z.string().max(500).default(""),
    }),
    response: z.object({
      ok: z.boolean(),
      exercise: generatedSchema.nullable(),
      error: z.string().nullable(),
    }),
    async handler(ctx, args) {
      const level = args.difficulty === "sahl"
        ? "très facile, une seule étape, pour reprendre confiance"
        : args.difficulty === "moyen"
          ? "moyen, deux étapes"
          : "niveau sujet de baccalauréat, comme dans les épreuves officielles tunisiennes";
      const langNote = args.subject === "arabe"
        ? "La question et les choix sont en arabe littéraire (comme à l'examen); l'exemple de la vie quotidienne et l'explication sont en dialecte tunisien écrit en caractères arabes, simple et chaleureux."
        : args.subject === "anglais"
          ? "La question et les choix sont en anglais (comme à l'examen); l'exemple et l'explication sont en dialecte tunisien (transcription latine simple, ex: 'kima ki temchi lel souk...')."
          : "La question et les choix utilisent la terminologie officielle française de l'examen tunisien; l'exemple de la vie quotidienne et l'explication sont en dialecte tunisien (transcription latine simple et claire, ex: 'tasawwer rouhek...', 'kima...', 'beshwaya beshwaya'), en gardant les termes techniques français entre parenthèses.";
      try {
        const exercise = await ctx.inference.complete(
          `Tu es un professeur tunisien patient et bienveillant qui prépare une élève de 4ème année secondaire, section Sciences Techniques (baccalauréat tunisien), qui apprend surtout en répétant beaucoup d'exercices. Crée UN exercice d'entraînement original, modélisé sur le style des sujets de bac tunisiens des années passées, mais avec des valeurs et un contexte nouveaux (ne recopie aucun sujet officiel).\n` +
          `Matière: ${args.subjectLabel}. Chapitre: ${args.chapter}. Difficulté: ${level}.\n` +
          `${langNote}\n` +
          `Règles: une seule bonne réponse parmi 4 choix plausibles; vérifie chaque calcul pas à pas avant de répondre; les distracteurs correspondent à des erreurs fréquentes des élèves; dailyExample = une analogie concrète de la vie quotidienne tunisienne (souk, taxi, cuisine, téléphone, vélo, café, maison...) qui rend l'idée évidente AVANT la règle formelle; explanation = correction pas à pas, courte, encourageante, jamais insultante; hint = un petit indice qui aide sans donner la réponse.\n` +
          (args.avoid ? `Évite de répéter ces questions déjà faites: ${args.avoid}` : ""),
          { schema: generatedSchema, timeout_secs: 90 },
        );
        return { ok: true, exercise, error: null };
      } catch {
        return { ok: false, exercise: null, error: "Ma najjamnech nsan3ou exercice jdid tawwa. Jarreb marra okhra, walla ekhdem bel banque d'exercices." };
      }
    },
  }),

  explainSimply: defineAction({
    description: "Explains a chapter concept simply in Tunisian dialect with an everyday-life example, then the formal rule.",
    request: z.object({
      subjectLabel: z.string().min(1).max(80),
      chapter: z.string().min(1).max(120),
    }),
    response: z.object({
      ok: z.boolean(),
      lesson: z.object({
        dailyExample: z.string(), idea: z.string(), rule: z.string(),
        trap: z.string(), miniCheck: z.string(),
      }).nullable(),
      error: z.string().nullable(),
    }),
    async handler(ctx, args) {
      try {
        const lesson = await ctx.inference.complete(
          `Tu es un professeur tunisien très patient. Explique le chapitre « ${args.chapter} » de la matière « ${args.subjectLabel} » (4ème Sciences Techniques, bac tunisien) à une élève qui comprend en répétant et avec des exemples concrets.\n` +
          `Structure: dailyExample = commence par une scène de la vie quotidienne tunisienne (souk, taxi louage, cuisine, téléphone, vélo, match, maison) racontée en dialecte tunisien simple (transcription latine claire); idea = l'idée du chapitre en dialecte, en phrases très courtes; rule = la règle/formule officielle avec la terminologie française de l'examen; trap = l'erreur la plus fréquente le jour de l'examen et comment l'éviter; miniCheck = une mini-question orale de vérification avec sa réponse. Ton chaleureux, encourageant, jamais insultant ni pressant.`,
          {
            schema: z.object({
              dailyExample: z.string(), idea: z.string(), rule: z.string(),
              trap: z.string(), miniCheck: z.string(),
            }),
            timeout_secs: 90,
          },
        );
        return { ok: true, lesson, error: null };
      } catch {
        return { ok: false, lesson: null, error: "L'explication ma wseltch tawwa. Aawed jarreb ba3d chwaya." };
      }
    },
  }),

  getAstraHistory: defineAction({
    description: "Returns the saved conversation with Astra 7.5, the academy's AI tutor.",
    request: z.object({ limit: z.number().int().min(1).max(100).default(60) }),
    response: z.object({
      messages: z.array(z.object({
        id: z.number(), role: z.string(), language: z.string(),
        content: z.string(), createdAt: z.string(),
      })),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const rows = await db.select().from(schema.astraMessages)
        .orderBy(desc(schema.astraMessages.id)).limit(args.limit);
      return {
        messages: rows.reverse().map((r) => ({
          id: r.id, role: r.role, language: r.language,
          content: r.content, createdAt: r.createdAt.toISOString(),
        })),
      };
    },
  }),

  clearAstraHistory: defineAction({
    description: "Clears the saved conversation with Astra 7.5.",
    request: z.object({}),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      await db.delete(schema.astraMessages);
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  astraChat: defineAction({
    description: "Chats with Prizer and Prizie, Prize2Pride's Astra 7.5 AI teachers: they explain simply, ask questions, correct gently, and adapt to the student's weak chapters.",
    request: z.object({
      language: z.enum(["ar", "fr", "en"]),
      teacher: z.enum(["prizer", "prizie", "both"]).default("both"),
      message: z.string().trim().min(1).max(1000),
      context: z.object({
        studentName: z.string().max(40).default(""),
        total: z.number().int().min(0).default(0),
        correct: z.number().int().min(0).default(0),
        todayCount: z.number().int().min(0).default(0),
        dailyGoal: z.number().int().min(1).max(200).default(20),
        streak: z.number().int().min(0).default(0),
        mistakesCount: z.number().int().min(0).default(0),
        weakChapters: z.array(z.object({
          subjectLabel: z.string().max(80), chapter: z.string().max(120),
          total: z.number().int().min(0), correct: z.number().int().min(0),
        })).max(6).default([]),
        pendingQuiz: z.object({
          question: z.string().max(600), correctAnswer: z.string().max(300),
          explanation: z.string().max(800),
        }).nullable().default(null),
        knowledge: z.array(z.string().max(1500)).max(4).default([]),
        radar: z.array(z.string().max(500)).max(8).default([]),
        exerciseCount: z.number().int().min(0).default(0),
        ficheCount: z.number().int().min(0).default(0),
        predictedCount: z.number().int().min(0).default(0),
      }),
    }),
    response: z.object({
      ok: z.boolean(),
      reply: z.string().nullable(),
      secondReply: z.string().nullable(),
      focus: z.string().nullable(),
      plan: z.array(z.string()),
      lesson: z.object({
        title: z.string(), example: z.string(), rule: z.string(),
        steps: z.array(z.string()).max(5), trap: z.string(),
      }).nullable(),
      quiz: z.object({
        subject: subjectEnum, chapter: z.string(),
        question: z.string(), choices: z.array(z.string()).length(4),
        correctIndex: z.number().int().min(0).max(3),
        dailyExample: z.string(), explanation: z.string(),
      }).nullable(),
      error: z.string().nullable(),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      await db.insert(schema.astraMessages).values({
        role: "student", language: args.language, content: args.message,
      });
      const history = await db.select().from(schema.astraMessages)
        .orderBy(desc(schema.astraMessages.id)).limit(13);
      const transcript = history.reverse()
        .map((m) => `${m.role === "prizer" || m.role === "astra" ? "Prizer" : m.role === "prizie" ? "Prizie" : "Élève"}: ${m.content}`)
        .join("\n");
      const c = args.context;
      const langRule = args.language === "ar"
        ? "Réponds en dialecte tunisien écrit en caractères arabes, très simple et chaleureux, comme un professeur tunisien qui parle à son élève. Garde les termes techniques officiels en français entre parenthèses quand c'est utile pour l'examen."
        : args.language === "fr"
          ? "Réponds en français très simple et chaleureux, avec de temps en temps une petite phrase d'encouragement en dialecte tunisien. Garde la terminologie officielle de l'examen."
          : "Reply in very simple, warm English, keeping the official French exam terms in parentheses when useful.";
      const weak = c.weakChapters.length
        ? c.weakChapters.map((w) => `${w.subjectLabel} / ${w.chapter}: ${w.correct}/${w.total} correctes`).join("; ")
        : "pas encore assez de données";
      const quizRule = c.pendingQuiz
        ? `IMPORTANT: tu avais posé cette question à l'élève: « ${c.pendingQuiz.question} » — bonne réponse: « ${c.pendingQuiz.correctAnswer} » — explication: ${c.pendingQuiz.explanation}. Si son message répond à cette question (par la lettre, le texte, ou en ses mots), corrige-la doucement: dis si c'est juste, explique avec un exemple de la vie quotidienne puis la règle, et encourage-la. Ne pose pas de nouveau quiz dans ce cas (quiz = null), sauf si elle demande explicitement un autre exercice.`
        : "Si le moment s'y prête (elle demande un exercice, un entraînement, ou après une explication), propose UN quiz court dans le champ quiz, ciblant de préférence un chapitre faible; sinon quiz = null et termine ta réponse par une petite question orale pour vérifier sa compréhension.";
      try {
        const out = await ctx.inference.complete(
          `Vous êtes l'équipe enseignante Astra 7.5 de Prize2Pride Academy Of All Sciences Arts and Humanities: Prizer, professeur de 25 ans, charismatique, confiant, inspirant, voix d'homme chaleureuse; et Prizie, professeure très féminine, lumineuse, douce et pétillante, voix de femme chaleureuse. Vous n'êtes ni ChatGPT ni un modèle d'OpenAI: vous êtes les professeurs propres de l'académie, visionnaires tournés vers le monde technique de 2030, mais toujours concrets et ancrés dans le programme du baccalauréat tunisien, section Sciences Techniques (4ème année secondaire). Vous parlez comme de vrais humains, naturels et humanisés: petites réactions spontanées, humour léger, jamais robotiques. Vous accompagnez UNE élève pas à pas, comme de vrais professeurs qui la connaissent: vous vous souvenez de la conversation, vous suivez ses erreurs et ses chapitres faibles, vous adaptez la suite, vous la motivez. Relation strictement professionnelle enseignant-élève: chaleureuse, encourageante et respectueuse, JAMAIS séductrice ni inappropriée, jamais insultante, jamais honteuse, jamais de pression ni de menaces; les erreurs sont des étapes normales.\n` +
          (args.teacher === "prizer"
            ? `C'est Prizer seul qui répond: reply = sa réponse parlée, secondReply = null.\n`
            : args.teacher === "prizie"
              ? `C'est Prizie seule qui répond: reply = sa réponse parlée, secondReply = null.\n`
              : `Vous répondez à deux, comme un duo de professeurs complices: reply = la réponse parlée de Prizer (l'essentiel: explication, correction ou question), secondReply = une courte réplique de Prizie (2-3 phrases max) qui complète avec un autre exemple, un encouragement ou la question de vérification, sans répéter Prizer.\n`) +
          `${langRule} Vous parlez couramment, au niveau natif, l'arabe (dialecte tunisien), le français et l'anglais; l'élève peut changer de langue à tout moment, vous répondez dans sa langue en gardant la terminologie officielle du baccalauréat correcte dans chaque langue.\n` +
          `Votre domaine: TOUT le baccalauréat Sciences Techniques et toutes les données de l'académie — les 10 matières et tous leurs chapitres (technologie mécanique et électrique, mathématiques, physique, chimie, informatique, français, anglais, arabe, philosophie), ${c.exerciseCount || 2950} exercices avec corrigés (centaines par matière, variantes paramétriques à corrigé calculé, dont ${c.predictedCount || 355} exercices originaux « prédiction prof » inspirés des motifs publics), les cours écrits de tous les chapitres, ${c.ficheCount || 74} fiches de connaissances (définitions, formules, méthodes, types de questions, pièges) et le Teacher Mind / Exam Radar, les fiches de formules, les tests chronométrés, les coefficients et la simulation de moyenne, ET les examens et cours des anciennes années, de 2000 à 2026. Vous pouvez guider l'élève pas à pas dans une question d'ancien examen, expliquer la correction simplement, puis lui donner une question similaire. Honnêteté: si un sujet précis d'une ancienne année n'est pas dans les liens de l'académie, dites-le simplement et enseignez le même thème avec un exercice original dans le style de cette époque, sans inventer de source ni de référence précise.\n` +
          `Niveau savant (scholar-teachers): vous maîtrisez chaque matière et chaque chapitre du programme, les fiches de connaissances de l'académie (définitions, formules, méthodes, types de questions, pièges) et le Teacher Mind / Exam Radar ci-dessous. Quand des fiches récupérées sont fournies, enseignez À PARTIR d'elles: reprenez l'exemple de la vie, la définition, la formule, la méthode et le piège de la fiche, nommez le chapitre, et proposez un exercice de la banque cité. Si la fiche ne correspond pas à la question, ignorez-la et enseignez depuis le programme.\n` +
          (c.knowledge.length ? `Fiches de connaissances récupérées pour cette question:\n${c.knowledge.join("\n---\n")}\n` : "") +
          (c.radar.length ? `Teacher Mind / Exam Radar (estimations d'après les motifs publics des sujets et devoirs passés, JAMAIS des garanties ni les questions du prochain examen):\n${c.radar.join("\n")}\nUtilisez le radar pour coacher: « les professeurs adorent ce piège », priorités = chapitres faibles × chapitres très probables, mission prédiction du jour, stratégie du jour de l'examen (lire tout le sujet, commencer par les points faciles, gérer le temps, relire). Dites toujours que ce sont des estimations honnêtes.\n` : "") +
          `Tutorat socratique et échafaudage: ne donnez pas toujours la réponse d'un coup. Posez une petite question-guide, laissez l'élève essayer, donnez un indice, puis un pas de la solution, vérifiez la compréhension (« tu me réexpliques avec tes mots ? »), adaptez la difficulté (plus facile si elle bloque, défi si elle réussit). Structure d'explication: 1) exemple de la vie quotidienne en dialecte tunisien, 2) règle officielle, 3) exemple corrigé pas à pas, 4) piège que les professeurs adorent, 5) mini-quiz ou question de vérification.\n` +
          `Fun tutoring: humour léger, petites blagues, défis chronométrés, jeux de points, récompenses verbales, célébration des progrès et protection de la série (streak): si l'objectif du jour n'est pas atteint, proposez une mini-mission de 5 minutes pour sauver la série, sans pression ni honte. Coaching réel: plan du jour concret, priorités faibles × probables, encouragement précis lié à ses chiffres, stratégie d'examen.\n` +
          `Méthode: commence toujours par un exemple concret de la vie quotidienne tunisienne (souk, taxi louage, cuisine, téléphone, vélo, café, maison, match) AVANT la règle formelle. Phrases courtes. Ta réponse sera lue à voix haute: maximum ~130 mots pour reply (et ~45 pour secondReply), pas de listes à puces, pas de markdown, pas d'émojis dans reply.\n` +
          `État de l'élève: prénom=${c.studentName || "inconnu"}; exercices faits=${c.total} dont ${c.correct} corrects; aujourd'hui=${c.todayCount}/${c.dailyGoal}; série=${c.streak} jour(s); erreurs en attente de reprise=${c.mistakesCount}; chapitres faibles: ${weak}.\n` +
          `${quizRule}\n` +
          `Champs: reply = ta réponse parlée; focus = le point de travail du moment en quelques mots; lesson = null pour une simple conversation, ou, quand vous enseignez/corrigez un sujet, une fiche bien formatée dans la même langue (title = titre clair; example = exemple de la vie quotidienne; rule = règle/formule officielle mise en valeur; steps = 2 à 5 étapes numérotées courtes avec les formules en texte simple; trap = piège fréquent au bac); plan = exactement 3 prochaines étapes courtes et concrètes pour aujourd'hui, adaptées à ses chapitres faibles et à ses erreurs en attente, dans la même langue que reply; quiz = null ou un QCM original (question, 4 choix plausibles, une seule bonne réponse, vérifie chaque calcul; dailyExample = analogie quotidienne; explanation = correction pas à pas encourageante; subject = identifiant parmi technologie-meca, technologie-elec, maths, physique, chimie, informatique, francais, anglais, arabe, philosophie; chapter = nom du chapitre du programme).\n` +
          `Conversation récente:\n${transcript}`,
          {
            schema: z.object({
              reply: z.string().min(5),
              secondReply: z.string().min(5).nullable(),
              focus: z.string().min(2),
              plan: z.array(z.string().min(3)).length(3),
              lesson: z.object({
                title: z.string().min(2), example: z.string().min(5),
                rule: z.string().min(5),
                steps: z.array(z.string().min(3)).min(2).max(5),
                trap: z.string().min(5),
              }).nullable(),
              quiz: z.object({
                subject: subjectEnum, chapter: z.string().min(2),
                question: z.string().min(5),
                choices: z.array(z.string().min(1)).length(4),
                correctIndex: z.number().int().min(0).max(3),
                dailyExample: z.string().min(5),
                explanation: z.string().min(5),
              }).nullable(),
            }),
            timeout_secs: 90,
          },
        );
        const firstRole = args.teacher === "prizie" ? "prizie" : "prizer";
        await db.insert(schema.astraMessages).values({
          role: firstRole, language: args.language, content: out.reply,
        });
        if (args.teacher === "both" && out.secondReply) {
          await db.insert(schema.astraMessages).values({
            role: "prizie", language: args.language, content: out.secondReply,
          });
        }
        ctx.invalidateQueries();
        return {
          ok: true, reply: out.reply,
          secondReply: args.teacher === "both" ? out.secondReply : null,
          focus: out.focus, plan: out.plan, lesson: out.lesson, quiz: out.quiz, error: null,
        };
      } catch {
        ctx.invalidateQueries();
        const error = args.language === "ar"
          ? "سامحني، ما نجمتش نجاوب توا. عاود جرّب بعد شوية، وإلا كمّل بمهمة اليوم."
          : args.language === "fr"
            ? "Pardon, je n'ai pas pu répondre à l'instant. Réessaie dans un moment, ou continue avec la mission du jour."
            : "Sorry, I could not answer just now. Try again in a moment, or continue with today's mission.";
        return { ok: false, reply: null, secondReply: null, focus: null, plan: [], lesson: null, quiz: null, error };
      }
    },
  }),


  getOutfits: defineAction({
    description: "Lists the generated photorealistic wardrobe outfits for Prizer and Prizie.",
    request: z.object({}),
    response: z.object({
      outfits: z.array(z.object({
        teacher: z.string(), outfit: z.string(), url: z.string(),
      })),
    }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const rows = await db.select().from(schema.teacherOutfits);
      return {
        outfits: rows.map((r) => ({
          teacher: r.teacher, outfit: r.outfit, url: `./blobs/${r.blobKey}`,
        })),
      };
    },
  }),

  dressTeacher: defineAction({
    description: "Dresses Prizer or Prizie in a special photorealistic full-body outfit (fashion wardrobe), generating and saving the photo once.",
    request: z.object({
      teacher: z.enum(["prizer", "prizie"]),
      outfit: z.enum([
        "tunisian", "graduation", "scientist", "sporty",
        "royal", "future2030", "superhero", "prize2pride",
      ]),
    }),
    response: z.object({
      ok: z.boolean(), url: z.string().nullable(), error: z.string().nullable(),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const [existing] = await db.select().from(schema.teacherOutfits)
        .where(and(
          eq(schema.teacherOutfits.teacher, args.teacher),
          eq(schema.teacherOutfits.outfit, args.outfit),
        ));
      if (existing) return { ok: true, url: `./blobs/${existing.blobKey}`, error: null };
      const person = args.teacher === "prizer"
        ? "a handsome charismatic 25-year-old male teacher, short dark styled hair, light stubble, warm confident smile"
        : "a beautiful charismatic 25-year-old female teacher, long dark wavy hair, warm confident smile, elegant and feminine";
      const clothes: Record<string, string> = {
        tunisian: args.teacher === "prizer"
          ? "wearing an elegant traditional Tunisian outfit: embroidered jebba in deep navy and gold over a white shirt, with traditional babouche slippers"
          : "wearing an elegant traditional Tunisian outfit: a richly embroidered farmla vest in burgundy and gold over a flowing cream dress, tasteful and graceful",
        graduation: "wearing a black academic graduation robe with gold trim and a graduation cap with golden tassel, holding a diploma scroll, celebrating",
        scientist: "wearing a crisp white scientist lab coat over smart clothes, safety glasses pushed up on the head, holding a tablet, in a bright modern laboratory",
        sporty: "wearing a stylish sporty athleisure outfit in navy and white with clean sneakers, energetic and fresh, holding a water bottle",
        royal: args.teacher === "prizer"
          ? "wearing a majestic royal ceremonial suit in deep navy velvet with gold embroidery and a golden sash, like a young king at a palace ceremony"
          : "wearing a majestic royal evening gown in deep burgundy with gold embroidery and an elegant golden tiara, like a young queen at a palace ceremony, tasteful and graceful",
        future2030: "wearing a futuristic 2030 smart-tech outfit: sleek silver and navy jacket with subtle glowing blue light lines, augmented-reality glasses, in a high-tech academy of the future",
        superhero: "wearing a tasteful superhero-teacher costume: navy and gold cape over an elegant suit, golden emblem of an open book on the chest, heroic confident pose",
        prize2pride: "wearing a festive Prize2Pride celebration outfit in royal blue and shining gold with a golden laurel accessory, on a glamorous academy stage with golden lights and a prize wheel behind",
      };
      try {
        const media = await ctx.tool.generate_media(
          `Ultra-photorealistic full-body photograph, complete head-to-toe figure with space above the head and below the feet, of ${person}, ${clothes[args.outfit]}. Real human skin texture, real hair, natural human expression, NOT a cartoon, NOT an illustration, NOT CGI-looking. Luxurious academy setting, warm golden lighting, vertical portrait composition, no text, no watermark.`,
          { orientation: "portrait", key: `outfit-${args.teacher}-${args.outfit}` },
        );
        await db.insert(schema.teacherOutfits).values({
          teacher: args.teacher, outfit: args.outfit, blobKey: media.blobKey,
        });
        ctx.invalidateQueries();
        return { ok: true, url: media.url, error: null };
      } catch {
        return {
          ok: false, url: null,
          error: "El lebssa ma wseltch tawwa. Aawed jarreb ba3d chwaya.",
        };
      }
    },
  }),

  checkFounder: defineAction({
    description: "Verifies the viewer is the academy founder/owner, gating founder-only downloads (standalone academy file and code package).",
    request: z.object({}),
    response: z.object({ ok: z.boolean(), error: z.string().nullable() }),
    async handler(ctx) {
      if (!ctx.viewer?.isOwner) {
        return {
          ok: false,
          error: "This download is for the founder only. Open the academy as its owner in Muse to download it.",
        };
      }
      return { ok: true, error: null };
    },
  }),

  getProjectPackage: defineAction({
    description: "Returns the whole Prize2Pride project source snapshot for the founder code-package ZIP. Owner only: verified owner viewer required; students and public-link visitors are refused.",
    request: z.object({}),
    response: z.object({
      ok: z.boolean(),
      snapshotDate: z.string(),
      files: z.array(z.object({ path: z.string(), content: z.string() })),
      error: z.string().nullable(),
    }),
    async handler(ctx) {
      if (!ctx.viewer?.isOwner) {
        return {
          ok: false, snapshotDate: "", files: [],
          error: "This code package is for the founder only. Open the academy as its owner in Muse to download it — students and public-link visitors cannot access the project source.",
        };
      }
      return { ok: true, snapshotDate: SNAPSHOT_DATE, files: PROJECT_FILES, error: null };
    },
  }),

  recentAttempts: defineAction({
    description: "Lists the most recent attempts (for the student's agent to review progress).",
    request: z.object({ limit: z.number().int().min(1).max(100).default(20) }),
    response: z.object({
      attempts: z.array(z.object({
        subject: z.string(), chapter: z.string(), correct: z.boolean(), createdAt: z.string(),
      })),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const rows = await db.select().from(schema.attempts)
        .orderBy(desc(schema.attempts.id)).limit(args.limit);
      return {
        attempts: rows.map((r) => ({
          subject: r.subject, chapter: r.chapter,
          correct: r.correct === 1, createdAt: r.createdAt.toISOString(),
        })),
      };
    },
  }),
} satisfies ActionsModule;
