"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronRight,
  CircleHelp,
  Clock3,
  FlaskConical,
  GraduationCap,
  MessageCircle,
  Mic,
  Play,
  Smartphone,
  Sparkles,
  Target,
  Trophy,
  Wifi,
  Users,
  X,
} from "lucide-react";

const tabs = ["Cours", "Quiz", "Classement", "Mentor"] as const;
type Tab = (typeof tabs)[number];

const features = [
  { icon: BookOpen, tone: "blue", title: "Aligné sur ton programme", text: "Des cours structurés du collège au lycée, pensés pour le programme guinéen." },
  { icon: Target, tone: "green", title: "Tu sais quoi revoir", text: "Chaque quiz transforme tes erreurs en une prochaine action claire." },
  { icon: Trophy, tone: "orange", title: "Apprendre devient un défi", text: "Des challenges et une classe qui te motivent sans ajouter de pression." },
  { icon: Wifi, tone: "violet", title: "Même avec peu de connexion", text: "Télécharge tes cours et continue à apprendre quand internet est limité." },
  { icon: Smartphone, tone: "yellow", title: "Pensé pour ton téléphone", text: "Une expérience rapide, lisible et utile sur l’appareil que tu as déjà." },
  { icon: Users, tone: "blue", title: "Tout le monde voit les progrès", text: "Élève, parent et enseignant partagent enfin la même vision." },
];

const subjects = [
  { icon: "∑", name: "Mathématiques", value: 72, color: "bg-[#0c4a7e]", trend: "+6%" },
  { icon: "◈", name: "Sciences de la vie", value: 58, color: "bg-[#14a06f]", trend: "+11%" },
  { icon: "◌", name: "Physique - Chimie", value: 41, color: "bg-[#e0693f]", trend: "-3%" },
  { icon: "A", name: "Français", value: 85, color: "bg-[#8068c9]", trend: "+4%" },
];

export function LandingExperience() {
  const [activeTab, setActiveTab] = useState<Tab>("Cours");
  const [quizAnswer, setQuizAnswer] = useState<number | null>(null);
  const [mentorQuestion, setMentorQuestion] = useState<string | null>(null);

  return (
    <main className="overflow-hidden bg-[#fbfaf7] text-[#16232e]">
      <section id="home" className="relative isolate border-b border-[#0c4a7e]/10 px-4 pb-20 pt-28 sm:px-6 lg:px-8 lg:pb-28 lg:pt-36">
        <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute -right-40 -top-40 h-[32rem] w-[32rem] rounded-full bg-[#b8ded0]/45 blur-3xl" />
          <div className="absolute -bottom-44 -left-40 h-[28rem] w-[28rem] rounded-full bg-[#bfd9ec]/45 blur-3xl" />
          <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-white/70 to-transparent" />
        </div>
        <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-[0.92fr_1.08fr] lg:gap-20">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#14a06f]/20 bg-[#eaf2ef] px-3 py-2 text-xs font-extrabold uppercase tracking-[0.08em] text-[#0e7f58] sm:text-sm">
              <span className="h-2 w-2 rounded-full bg-[#14a06f] shadow-[0_0_0_4px_rgba(20,160,111,0.14)]" />
              Programme guinéen · 10ème à Terminale
            </div>
            <h1 className="mt-6 max-w-[12ch] font-sans text-5xl font-black leading-[1.02] tracking-[-0.055em] text-[#082f52] sm:text-6xl lg:text-7xl">
              Ta classe complète, <span className="text-[#14a06f]">toujours avec toi.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-8 text-[#5b6b74] sm:text-lg">
              Cours, exercices, corrections et Mentor IA pour avancer vraiment, même quand le professeur n&apos;est pas à côté.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/scoolgui" className="group inline-flex items-center gap-2 rounded-xl bg-[#14a06f] px-5 py-3.5 text-sm font-extrabold text-white shadow-[0_14px_28px_rgba(20,160,111,0.28)] transition duration-300 hover:-translate-y-1 hover:bg-[#0e7f58] hover:shadow-[0_18px_34px_rgba(20,160,111,0.36)]">
                Commencer gratuitement <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <a href="#fonctionnalites" className="inline-flex items-center gap-2 rounded-xl border border-[#0c4a7e]/15 bg-white px-5 py-3.5 text-sm font-extrabold text-[#0c4a7e] transition duration-300 hover:-translate-y-1 hover:border-[#0c4a7e]/35 hover:bg-[#f2f6f5]">
                Découvrir ScoolGui <ChevronRight className="h-4 w-4" />
              </a>
            </div>
            <div className="mt-8 flex flex-wrap gap-2.5 text-xs font-bold text-[#0c4a7e]">
              {[{ icon: Wifi, label: "Cours accessibles hors ligne" }, { icon: Smartphone, label: "Pensé mobile" }, { icon: MessageCircle, label: "Mentor IA disponible" }].map(({ icon: Icon, label }) => (
                <span key={label} className="inline-flex items-center gap-1.5 rounded-full border border-[#0c4a7e]/10 bg-white/80 px-3 py-2"><Icon className="h-3.5 w-3.5 text-[#14a06f]" />{label}</span>
              ))}
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 28, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ delay: 0.15, duration: 0.8 }} className="relative [perspective:1200px]">
            <div className="absolute -right-3 top-10 z-20 hidden rotate-3 rounded-2xl border border-[#0c4a7e]/10 bg-white px-4 py-3 shadow-[0_16px_40px_rgba(12,74,126,0.14)] sm:block">
              <p className="text-xs font-extrabold text-[#082f52]">+1 200 élèves actifs</p><p className="mt-1 text-[11px] text-[#5b6b74]">Progression suivie en temps réel</p>
            </div>
            <div className="absolute -bottom-5 -left-4 z-20 hidden -rotate-3 items-center gap-2 rounded-2xl border border-[#14a06f]/20 bg-white px-4 py-3 shadow-[0_16px_40px_rgba(12,74,126,0.14)] sm:flex">
              <span className="grid h-8 w-8 place-items-center rounded-xl bg-[#eaf2ef] text-[#14a06f]"><Sparkles className="h-4 w-4" /></span><div><p className="text-xs font-extrabold text-[#082f52]">Mentor IA intégré</p><p className="mt-1 text-[11px] text-[#5b6b74]">Disponible quand tu bloques</p></div>
            </div>
            <div className="overflow-hidden rounded-[1.75rem] border border-[#0c4a7e]/12 bg-white shadow-[0_28px_80px_rgba(12,74,126,0.16)] transition-transform duration-500 hover:[transform:rotateY(-2deg)_rotateX(1deg)]">
              <div className="flex items-center justify-between border-b border-[#0c4a7e]/10 bg-[#f2f6f5] px-4 py-3 sm:px-6">
                <div className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-[#e0693f]" /><span className="h-2.5 w-2.5 rounded-full bg-[#f2bb65]" /><span className="h-2.5 w-2.5 rounded-full bg-[#14a06f]" /></div><span className="text-xs font-extrabold text-[#0c4a7e]">ScoolGui / Espace élève</span><div className="h-6 w-6 rounded-full bg-[#bfd9ec]" />
              </div>
              <div className="flex border-b border-[#0c4a7e]/10 bg-white px-2 sm:px-4">{tabs.map((tab) => <button key={tab} onClick={() => { setActiveTab(tab); setQuizAnswer(null); setMentorQuestion(null); }} className={`flex-1 border-b-2 px-2 py-4 text-[11px] font-extrabold transition-colors sm:text-xs ${activeTab === tab ? "border-[#14a06f] text-[#0c4a7e]" : "border-transparent text-[#8b98a0] hover:text-[#0c4a7e]"}`}>{tab}</button>)}</div>
              <div className="min-h-[19rem] p-5 sm:p-7">
                {activeTab === "Cours" && <div className="space-y-3">{[["∑", "MATHÉMATIQUES · 10ème", "Racines carrées & rationalisation", "72%", "bg-[#eaf2fa] text-[#0c4a7e]"], ["◈", "SCIENCES DE LA VIE", "Le système circulatoire", "34%", "bg-[#effaf5] text-[#0e7f58]"], ["◌", "PHYSIQUE", "Réflexion de la lumière", "12%", "bg-[#fdf2ee] text-[#c15a34]"]].map(([icon, tag, title, value, tone]) => <div key={title} className="flex items-center gap-3 rounded-2xl border border-[#0c4a7e]/7 bg-[#f2f6f5] p-3.5 transition hover:-translate-y-0.5 hover:shadow-md"><span className={`grid h-10 w-10 place-items-center rounded-xl text-lg font-black ${tone}`}>{icon}</span><div className="min-w-0 flex-1"><p className="text-[10px] font-extrabold tracking-wide text-[#0e7f58]">{tag}</p><p className="mt-1 truncate text-sm font-extrabold text-[#082f52]">{title}</p></div><span className="text-xs font-extrabold text-[#5b6b74]">{value}</span></div>)}</div>}
                {activeTab === "Quiz" && <div><p className="mb-5 font-bold leading-6 text-[#082f52]">Développe et réduis : (2x − 3)(x + 5)</p>{["2x² − 7x − 15", "2x² + 7x − 15", "2x² + 2x − 15"].map((answer, index) => <button key={answer} onClick={() => setQuizAnswer(index)} className={`mb-2.5 flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left text-sm font-semibold transition ${quizAnswer === index ? index === 1 ? "border-[#14a06f] bg-[#effaf5] text-[#0e7f58]" : "border-[#e0693f] bg-[#fdf2ee] text-[#c15a34]" : "border-[#0c4a7e]/15 hover:border-[#0c4a7e]/40 hover:bg-[#f2f6f5]"}`}><span>{answer}</span><span className={`h-4 w-4 rounded-full border-2 ${quizAnswer === index ? index === 1 ? "border-[#14a06f] bg-[#14a06f]" : "border-[#e0693f] bg-[#e0693f]" : "border-[#0c4a7e]/20"}`} /></button>)}{quizAnswer !== null && <div className="mt-4 rounded-xl bg-[#f2f6f5] p-3 text-xs leading-5 text-[#5b6b74]"><strong className="text-[#082f52]">{quizAnswer === 1 ? "Exact !" : "Pas tout à fait."}</strong> {quizAnswer === 1 ? "Tu as bien développé terme à terme." : "Reprends chaque produit : 2x·x, 2x·5, -3·x et -3·5."}</div>}</div>}
                {activeTab === "Classement" && <div className="space-y-2">{["Mamadou D.", "Toi", "Fatoumata B.", "Ibrahima S."].map((name, index) => <div key={name} className={`flex items-center gap-3 rounded-xl px-3 py-3 ${name === "Toi" ? "border border-[#14a06f]/25 bg-[#effaf5]" : ""}`}><span className="w-5 font-black text-[#8b98a0]">{index + 1}</span><span className={`h-8 w-8 rounded-full ${["bg-[#ffd9a8]", "bg-[#b8ded0]", "bg-[#c9dbeb]", "bg-[#e4d4f5]"][index]}`} /><span className="flex-1 text-sm font-bold">{name}</span><span className="text-xs font-bold text-[#5b6b74]">{[1240, 1190, 1070, 980][index]} pts</span></div>)}</div>}
                {activeTab === "Mentor" && <div className="space-y-3"><div className="max-w-[86%] rounded-2xl rounded-bl-md bg-[#f2f6f5] px-4 py-3 text-sm leading-6">Bonsoir ! Sur quoi tu veux de l&apos;aide ce soir ?</div>{mentorQuestion && <><div className="ml-auto max-w-[86%] rounded-2xl rounded-br-md bg-[#0c4a7e] px-4 py-3 text-sm font-semibold leading-6 text-white">{mentorQuestion}</div><div className="max-w-[86%] rounded-2xl rounded-bl-md bg-[#f2f6f5] px-4 py-3 text-sm leading-6">Je te guide étape par étape. Commence par me montrer ce que tu as déjà essayé.</div></>}<div className="flex flex-wrap gap-2 pt-2">{["Rationaliser une racine", "Réviser la respiration", "Comprendre la réflexion"].map((question) => <button key={question} onClick={() => setMentorQuestion(question)} className="rounded-full border border-[#0c4a7e]/15 bg-white px-3 py-2 text-xs font-bold text-[#0c4a7e] transition hover:border-[#0c4a7e]/40 hover:bg-[#f2f6f5]">{question}</button>)}</div></div>}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <section id="fonctionnalites" className="px-4 py-20 sm:px-6 lg:px-8 lg:py-28"><div className="mx-auto max-w-7xl"><SectionIntro eyebrow="Pourquoi ScoolGui" title="Pas juste des vidéos à regarder. Une vraie boucle d’apprentissage." text="Tu apprends, tu es testé, tu corriges, puis la plateforme te propose la prochaine bonne étape." /><div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{features.map(({ icon: Icon, tone, title, text }, index) => <motion.div key={title} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ delay: index * 0.06 }} className="group rounded-2xl border border-[#0c4a7e]/10 bg-white p-6 transition duration-300 hover:-translate-y-1 hover:border-transparent hover:shadow-[0_18px_45px_rgba(12,74,126,0.12)]"><span className={`mb-5 grid h-12 w-12 place-items-center rounded-2xl ${tone === "blue" ? "bg-[#eaf2fa] text-[#0c4a7e]" : tone === "green" ? "bg-[#effaf5] text-[#0e7f58]" : tone === "orange" ? "bg-[#fdf2ee] text-[#c15a34]" : tone === "violet" ? "bg-[#f1eefb] text-[#6e56c9]" : "bg-[#fff7e0] text-[#b8860b]"}`}><Icon className="h-5 w-5 transition-transform duration-300 group-hover:rotate-[-5deg] group-hover:scale-110" /></span><h3 className="font-black text-[#082f52]">{title}</h3><p className="mt-2 text-sm leading-6 text-[#5b6b74]">{text}</p></motion.div>)}</div></div></section>

      <section id="suivi" className="bg-[#f2f6f5] px-4 py-20 sm:px-6 lg:px-8 lg:py-28"><div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20"><div><SectionIntro eyebrow="Suivi & progression" title="Tu vois exactement où tu en es, matière par matière." text="Pas de chiffre mystérieux : chaque barre te montre ce que tu maîtrises et le prochain chapitre à renforcer." align="left" /><ul className="mt-8 space-y-4">{["Progression détaillée par chapitre", "Détection des notions à revoir", "Historique des quiz et évolution", "Accès parent pour suivre à distance"].map((item) => <li key={item} className="flex items-center gap-3 text-sm font-bold text-[#16232e]"><span className="grid h-6 w-6 place-items-center rounded-full bg-[#effaf5] text-[#0e7f58]"><Check className="h-3.5 w-3.5" /></span>{item}</li>)}</ul></div><ProgressCard /></div></section>

      <section className="px-4 py-20 sm:px-6 lg:px-8 lg:py-28"><div className="mx-auto max-w-7xl"><SectionIntro eyebrow="Comment ça marche" title="Trois étapes, pas plus." /><div className="mt-12 grid gap-5 md:grid-cols-3">{[["01", "Choisis ta classe", "Tu reçois les cours et chapitres correspondant à ton niveau."], ["02", "Apprends, puis teste-toi", "Chaque chapitre se termine par un quiz et une correction immédiate."], ["03", "Passe à l’étape suivante", "Le suivi, les défis et le Mentor IA transforment la révision en réflexe."]].map(([number, title, text]) => <div key={number} className="rounded-2xl border border-[#0c4a7e]/10 bg-white p-6 shadow-sm"><span className="mb-5 grid h-9 w-9 place-items-center rounded-xl bg-[#0c4a7e] text-xs font-black text-white">{number}</span><h3 className="font-black text-[#082f52]">{title}</h3><p className="mt-2 text-sm leading-6 text-[#5b6b74]">{text}</p></div>)}</div></div></section>

      <section id="mentor" className="bg-[#0c4a7e] px-4 py-20 text-white sm:px-6 lg:px-8 lg:py-28"><div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2 lg:gap-20"><div><p className="text-xs font-black uppercase tracking-[0.12em] text-[#8de0bd]">Mentor IA</p><h2 className="mt-4 max-w-xl text-3xl font-black leading-tight sm:text-4xl">Quand tu bloques, tu n&apos;es plus seul face à ton écran.</h2><p className="mt-5 max-w-xl text-base leading-7 text-white/75">Pose ta question en français, demande un indice ou fais-toi corriger étape par étape. Le Mentor est là pour t&apos;aider à comprendre, pas seulement à copier une réponse.</p><Link href="/scoolgui" className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3.5 text-sm font-black text-[#0c4a7e] transition hover:-translate-y-1 hover:bg-[#effaf5]">Essayer le Mentor <ArrowRight className="h-4 w-4" /></Link></div><div className="rounded-[1.75rem] border border-white/15 bg-white/10 p-5 shadow-2xl backdrop-blur sm:p-7"><div className="space-y-3"><div className="max-w-[80%] rounded-2xl rounded-bl-md bg-white/10 px-4 py-3 text-sm leading-6">Je ne comprends pas pourquoi on rationalise le dénominateur.</div><div className="ml-auto max-w-[80%] rounded-2xl rounded-br-md bg-[#14a06f] px-4 py-3 text-sm font-semibold leading-6">On va le faire ensemble. Qu&apos;est-ce que tu as déjà essayé ?</div><div className="flex items-center gap-2 border-t border-white/10 pt-4 text-xs text-white/60"><Mic className="h-4 w-4" /> Tu peux aussi parler avec le Mentor</div></div></div></div></section>

      <section className="px-4 py-20 sm:px-6 lg:px-8 lg:py-28"><div className="mx-auto max-w-5xl rounded-[1.75rem] bg-[#0c4a7e] px-6 py-14 text-center text-white shadow-[0_24px_70px_rgba(12,74,126,0.2)] sm:px-12"><GraduationCap className="mx-auto h-8 w-8 text-[#8de0bd]" /><h2 className="mx-auto mt-5 max-w-lg text-3xl font-black leading-tight sm:text-4xl">Ton prochain exercice t&apos;attend.</h2><p className="mt-4 text-white/75">Rejoins ta classe et commence à progresser en moins de deux minutes.</p><Link href="/scoolgui" className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-4 text-sm font-black text-[#082f52] transition hover:-translate-y-1 hover:bg-[#effaf5]">Commencer gratuitement <ArrowRight className="h-4 w-4" /></Link><p className="mt-5 text-xs text-white/55">Aucune carte bancaire nécessaire · Paiement mobile money quand tu es prêt</p></div></section>
    </main>
  );
}

function SectionIntro({ eyebrow, title, text, align = "center" }: { eyebrow: string; title: string; text?: string; align?: "center" | "left" }) {
  return <div className={`${align === "center" ? "mx-auto text-center" : "text-left"} max-w-2xl`}><p className="text-xs font-black uppercase tracking-[0.12em] text-[#0e7f58]">{eyebrow}</p><h2 className="mt-3 text-3xl font-black leading-tight tracking-[-0.035em] text-[#082f52] sm:text-4xl">{title}</h2>{text && <p className="mt-4 text-base leading-7 text-[#5b6b74]">{text}</p>}</div>;
}

function ProgressCard() {
  return <div className="rounded-[1.75rem] border border-[#0c4a7e]/10 bg-white p-5 shadow-[0_18px_55px_rgba(12,74,126,0.12)] sm:p-8"><div className="flex items-center gap-5 border-b border-[#0c4a7e]/10 pb-6"><div className="relative grid h-24 w-24 place-items-center rounded-full" style={{ background: "conic-gradient(#14a06f 0 64%, #eaf2ef 64% 100%)" }}><div className="grid h-[4.25rem] w-[4.25rem] place-items-center rounded-full bg-white text-xl font-black text-[#082f52]">64%</div></div><div><p className="text-xs font-black uppercase tracking-wide text-[#5b6b74]">Ce trimestre</p><p className="mt-1 text-lg font-black text-[#082f52]">Programme complété</p></div></div><div className="mt-6 space-y-5">{subjects.map((subject) => <div key={subject.name}><div className="mb-2 flex items-center gap-2 text-sm font-black text-[#082f52]"><span className="w-5 text-[#0c4a7e]">{subject.icon}</span><span className="flex-1">{subject.name}</span><span className={`rounded-full px-2 py-0.5 text-[10px] ${subject.trend.startsWith("+") ? "bg-[#effaf5] text-[#0e7f58]" : "bg-[#fdf2ee] text-[#c15a34]"}`}>{subject.trend}</span><span className="w-9 text-right text-xs text-[#5b6b74]">{subject.value}%</span></div><div className="h-2 overflow-hidden rounded-full bg-[#eaf2ef]"><div className={`h-full rounded-full ${subject.color}`} style={{ width: `${subject.value}%` }} /></div></div>)}</div><div className="mt-6 flex items-start gap-3 rounded-2xl border border-[#fbe3c6] bg-[#fff7ed] p-4"><CircleHelp className="mt-0.5 h-4 w-4 shrink-0 text-[#c77a22]" /><div><p className="text-xs font-black text-[#8a5416]">À revoir : Racines carrées</p><p className="mt-1 text-xs leading-5 text-[#9c6a2e]">Dernier quiz : 45% · 5 exercices ciblés t&apos;attendent.</p></div></div></div>;
}
