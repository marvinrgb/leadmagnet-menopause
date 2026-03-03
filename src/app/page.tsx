"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import ReactMarkdown from "react-markdown";
import { 
  ChevronRight, 
  Check, 
  Loader2, 
  Sparkles, 
  Send, 
  Clock, 
  ShieldCheck, 
  Heart,
  Calendar,
  Thermometer,
  Moon,
  CloudLightning,
  Activity,
  Brain,
  Search,
  Users,
  Smile,
  Frown,
  Meh,
  LucideIcon
} from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { getShortAnalysis, getDetailedAnalysis, sendAnalysisEmail, QuizAnswers } from "./actions";

// Utility for Tailwind class merging
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Types
type QuestionType = "single" | "multi" | "scale";

interface Question {
  id: string;
  question: string;
  type: QuestionType;
  options?: { label: string; icon?: LucideIcon }[];
  min?: number;
  max?: number;
  labels?: string[];
}

type AnswerValue = string | string[] | number;

// Quiz Data Definition
const QUIZ_QUESTIONS: Question[] = [
  {
    id: "age",
    question: "Wie alt bist du?",
    type: "single",
    options: [
      { label: "Unter 40" },
      { label: "40-45" },
      { label: "46-50" },
      { label: "51-55" },
      { label: "Über 55" },
    ],
  },
  {
    id: "cycle",
    question: "Wie hat sich dein Zyklus im letzten halben Jahr verändert?",
    type: "single",
    options: [
      { label: "Regelmäßig", icon: Calendar },
      { label: "Unregelmäßiger", icon: Clock },
      { label: "Ausbleibend", icon: ShieldCheck },
      { label: "Weiß nicht", icon: Search },
    ],
  },
  {
    id: "symptoms",
    question: "Welche dieser Symptome spürst du am stärksten?",
    type: "multi",
    options: [
      { label: "Hitzewallungen", icon: Thermometer },
      { label: "Schlafstörungen", icon: Moon },
      { label: "Stimmungsschwankungen", icon: CloudLightning },
      { label: "Gelenkschmerzen", icon: Activity },
      { label: "Konzentrationsprobleme", icon: Brain },
    ],
  },
  {
    id: "impact",
    question: "Wie sehr beeinträchtigen dich diese Symptome im Alltag?",
    type: "scale",
    min: 1,
    max: 5,
    labels: ["Gar nicht", "Extrem"],
  },
  {
    id: "goal",
    question: "Was ist dein wichtigstes Ziel mit der App?",
    type: "single",
    options: [
      { label: "Symptom-Linderung", icon: Heart },
      { label: "Wissen & Aufklärung", icon: Brain },
      { label: "Zyklus-Tracking", icon: Calendar },
      { label: "Community-Austausch", icon: Users },
    ],
  },
];

// Steps
const STEPS = {
  HOME: -1,
  QUESTIONS: 0,
  NAME_CAPTURE: QUIZ_QUESTIONS.length,
  ANALYZING: QUIZ_QUESTIONS.length + 1,
  ANALYSIS_PREVIEW: QUIZ_QUESTIONS.length + 2,
  SUCCESS: QUIZ_QUESTIONS.length + 3,
};

export default function MenopauseQuiz() {
  const [step, setStep] = useState(STEPS.HOME);
  const [answers, setAnswers] = useState<QuizAnswers>({});
  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");
  const [aiAnalysisShort, setAiAnalysisShort] = useState<string | null>(null);
  const [isSubmittingFinal, setIsSubmittingFinal] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const totalQuizSteps = QUIZ_QUESTIONS.length;
  const progress = step < 0 ? 0 : (step / (totalQuizSteps + 1)) * 100;

  const handleStart = () => setStep(0);

  const handleNext = (answer?: AnswerValue) => {
    let updatedAnswers = answers;
    if (answer !== undefined) {
      const currentQuestion = QUIZ_QUESTIONS[step];
      // Convert answer to string for QuizAnswers if needed
      const answerString = Array.isArray(answer) ? answer.join(', ') : String(answer);
      updatedAnswers = { ...answers, [currentQuestion.id]: answerString };
      setAnswers(updatedAnswers);
    }

    if (step < totalQuizSteps - 1) {
      setStep(step + 1);
    } else {
      setStep(STEPS.NAME_CAPTURE);
    }
  };

  const handleNameSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName.trim()) return;

    setStep(STEPS.ANALYZING);
    
    try {
      // Get only the short analysis for the UI teaser (to keep it fast)
      const shortAnalysis = await getShortAnalysis(answers, firstName);
      setAiAnalysisShort(shortAnalysis);
    } catch (error) {
      console.error("Error during analysis:", error);
    }

    setTimeout(() => {
      setStep(STEPS.ANALYSIS_PREVIEW);
    }, 2500);
  };

  const handleFinalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setIsSubmittingFinal(true);
    setErrorMsg(null);
    
    try {
      // Step 1: Generate the detailed analysis ONLY when user requests the email
      // This saves cost and improves UI responsiveness
      const detailedAnalysis = await getDetailedAnalysis(answers, firstName);

      // Step 2: Send the email with both analyses
      const result = await sendAnalysisEmail({
        email,
        firstName,
        answers,
        shortAnalysis: aiAnalysisShort || "Deine Kurzanalyse ist bereit.",
        detailedAnalysis
      });

      if (result.success) {
        setStep(STEPS.SUCCESS);
      } else {
        setErrorMsg("E-Mail konnte nicht gesendet werden. Bitte versuche es noch einmal.");
      }
    } catch (error) {
      console.error("Final submit error:", error);
      setErrorMsg("Ein technischer Fehler ist aufgetreten.");
    } finally {
      setIsSubmittingFinal(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#FDFBF7] text-[#2D3436] font-sans overflow-x-hidden selection:bg-[#8BA888]/20">
      {/* Background Decor */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] bg-[#8BA888]/5 rounded-full blur-[120px]" />
        <div className="absolute top-[40%] -right-[10%] w-[30%] h-[50%] bg-[#8BA888]/3 rounded-full blur-[100px]" />
      </div>

      {/* Header */}
      {step >= 0 && step <= STEPS.ANALYZING && (
        <header className="fixed top-0 left-0 w-full h-12 flex items-center px-6 z-50 bg-[#FDFBF7]/60 backdrop-blur-md border-b border-[#DCD9D1]/30">
          <div className="w-full max-w-2xl mx-auto flex items-center gap-4">
            <div className="flex-1 h-1.5 bg-[#E5E1D8] rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                className="h-full bg-gradient-to-r from-[#8BA888] to-[#A3C1A0]"
                transition={{ duration: 0.5, ease: "easeInOut" }}
              />
            </div>
            <span className="text-[10px] font-bold tracking-wider text-[#8BA888] uppercase">
              {Math.min(step + 1, totalQuizSteps + 1)} / {totalQuizSteps + 1}
            </span>
          </div>
        </header>
      )}

      <main className="relative max-w-xl mx-auto px-6 pt-16 pb-8 flex flex-col justify-center min-h-screen z-10">
        <AnimatePresence mode="wait">
          
          {/* Landing Page */}
          {step === STEPS.HOME && (
            <motion.div key="landing" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.02 }} className="text-center space-y-10">
              <div className="space-y-6">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#DCD9D1]/50 shadow-sm text-[#8BA888] font-semibold text-xs uppercase tracking-widest">
                  <Sparkles className="w-3.5 h-3.5" />
                  KI-gestütztes Profiling
                </div>
                <h1 className="text-4xl md:text-5xl font-serif leading-[1.15] text-[#2D3436]">Deine Reise zu <br/><span className="text-[#8BA888] italic">mehr Balance.</span></h1>
                <p className="text-lg text-[#636E72] max-w-md mx-auto leading-relaxed font-light">Verstehe deine hormonelle Umstellung besser und erhalte eine fundierte Analyse deines aktuellen Status.</p>
              </div>
              <div className="flex justify-center items-center gap-8 py-4">
                {[{ icon: Clock, text: "3 Min" }, { icon: ShieldCheck, text: "Privat" }, { icon: Heart, text: "Ganzheitlich" }].map((item, i) => (
                  <div key={i} className="flex flex-col items-center gap-2">
                    <div className="w-12 h-12 rounded-2xl bg-white shadow-sm border border-[#DCD9D1]/30 flex items-center justify-center text-[#8BA888]"><item.icon className="w-5 h-5" /></div>
                    <span className="text-[11px] font-bold text-[#636E72] uppercase tracking-tighter opacity-70">{item.text}</span>
                  </div>
                ))}
              </div>
              <div className="space-y-4">
                <button onClick={handleStart} className="group relative w-full flex items-center justify-center gap-3 bg-[#8BA888] text-white py-5 rounded-[2rem] font-bold text-xl hover:bg-[#7A9777] active:scale-[0.98] transition-all">Analyse starten <ChevronRight className="w-6 h-6 transition-transform group-hover:translate-x-1" /></button>
                <p className="text-[10px] text-[#636E72]/60 font-medium uppercase tracking-[0.1em]">Keine Registrierung notwendig</p>
              </div>
            </motion.div>
          )}

          {/* Question Steps */}
          {step >= 0 && step < totalQuizSteps && (
            <motion.div key={`question-${step}`} initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -20, opacity: 0 }} className="space-y-8">
              <div className="text-center space-y-2">
                <span className="text-[10px] font-black text-[#8BA888]/40 uppercase tracking-[0.2em]">Frage {step + 1}</span>
                <h2 className="text-2xl md:text-3xl font-serif text-[#2D3436] leading-snug px-4">{QUIZ_QUESTIONS[step].question}</h2>
              </div>
              <div className="grid gap-3.5">
                {QUIZ_QUESTIONS[step].type === "single" && QUIZ_QUESTIONS[step].options?.map((option) => (
                  <button key={option.label} onClick={() => handleNext(option.label)} className="group flex items-center gap-5 w-full p-5 text-left bg-white border border-[#DCD9D1]/60 rounded-[1.5rem] hover:border-[#8BA888] transition-all active:scale-[0.99]">
                    {option.icon ? <div className="w-10 h-10 rounded-xl bg-[#8BA888]/5 flex items-center justify-center text-[#8BA888] group-hover:bg-[#8BA888] group-hover:text-white transition-all"><option.icon className="w-5 h-5" /></div> : <div className="w-2.5 h-2.5 rounded-full border-2 border-[#DCD9D1] group-hover:bg-[#8BA888] transition-all" />}
                    <span className="text-lg font-medium text-[#2D3436] flex-1">{option.label}</span>
                  </button>
                ))}
                {QUIZ_QUESTIONS[step].type === "multi" && <MultiSelectStep options={QUIZ_QUESTIONS[step].options || []} onNext={handleNext} />}
                {QUIZ_QUESTIONS[step].type === "scale" && <ScaleStep min={QUIZ_QUESTIONS[step].min || 1} max={QUIZ_QUESTIONS[step].max || 5} labels={QUIZ_QUESTIONS[step].labels || []} onNext={handleNext} />}
              </div>
            </motion.div>
          )}

          {/* Name Capture */}
          {step === STEPS.NAME_CAPTURE && (
            <motion.div key="name-capture" initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="space-y-8 text-center">
              <div className="w-20 h-20 bg-[#8BA888]/10 rounded-full flex items-center justify-center mx-auto mb-4"><Users className="w-10 h-10 text-[#8BA888]" /></div>
              <div className="space-y-3">
                <h2 className="text-3xl font-serif text-[#2D3436]">Fast geschafft...</h2>
                <p className="text-[#636E72] text-lg font-light">Wie dürfen wir dich ansprechen?</p>
              </div>
              <form onSubmit={handleNameSubmit} className="space-y-5 max-w-sm mx-auto">
                <input required autoFocus type="text" placeholder="Dein Vorname" value={firstName} onChange={(e) => setFirstName(e.target.value)} className="w-full px-6 py-5 bg-white border border-[#DCD9D1] rounded-[1.5rem] focus:outline-none focus:ring-2 focus:ring-[#8BA888] transition-all text-center text-xl font-medium shadow-sm" />
                <button type="submit" className="w-full bg-[#8BA888] text-white py-5 rounded-[2rem] font-bold text-lg hover:bg-[#7A9777] transition-all shadow-xl shadow-[#8BA888]/15">Analyse berechnen</button>
              </form>
            </motion.div>
          )}

          {/* Analyzing */}
          {step === STEPS.ANALYZING && (
            <motion.div key="analysis" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center space-y-8">
              <div className="relative w-24 h-24 mx-auto">
                <div className="absolute inset-0 rounded-full border-4 border-[#8BA888]/10" />
                <motion.div className="absolute inset-0 rounded-full border-4 border-[#8BA888] border-t-transparent" animate={{ rotate: 360 }} transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }} />
                <div className="absolute inset-0 flex items-center justify-center"><Activity className="w-10 h-10 text-[#8BA888]" /></div>
              </div>
              <h2 className="text-2xl font-serif text-[#2D3436]">Einen Moment noch, {firstName}...</h2>
            </motion.div>
          )}

          {/* AI Preview */}
          {step === STEPS.ANALYSIS_PREVIEW && (
            <motion.div key="preview" initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="space-y-8">
              <div className="bg-white border border-[#DCD9D1]/40 rounded-[2rem] p-8 shadow-2xl shadow-[#8BA888]/10 relative overflow-hidden">
                <h3 className="text-xl font-serif text-[#2D3436] mb-5 flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-[#8BA888]/10 flex items-center justify-center"><Brain className="w-4 h-4 text-[#8BA888]" /></div>
                  Deine Kurzanalyse
                </h3>
                <div className="prose prose-sm prose-stone max-w-none">
                  <ReactMarkdown 
                    components={{
                      p: ({children}) => <p className="text-[#2D3436] leading-relaxed mb-4 font-light italic">{children}</p>,
                      strong: ({children}) => <strong className="font-bold text-[#8BA888] not-italic">{children}</strong>,
                      ul: ({children}) => <ul className="list-disc pl-5 mb-4 space-y-2 text-[#2D3436]/80">{children}</ul>,
                      li: ({children}) => <li className="font-light">{children}</li>
                    }}
                  >
                    {aiAnalysisShort || ""}
                  </ReactMarkdown>
                </div>
              </div>

              <div className="text-center space-y-4 pt-4">
                <h2 className="text-2xl font-serif text-[#2D3436]">Dein vollständiges Dossier?</h2>
                <p className="text-[#636E72] font-light italic">Wir haben ein 12-seitiges Hormon-Profil für dich erstellt. Wohin sollen wir es senden?</p>
              </div>

              <form onSubmit={handleFinalSubmit} className="space-y-4 max-w-sm mx-auto">
                <input required type="email" placeholder="name@beispiel.de" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-6 py-5 bg-white border border-[#DCD9D1] rounded-[1.5rem] focus:outline-none focus:ring-2 focus:ring-[#8BA888] text-center text-lg shadow-sm" />
                {errorMsg && <p className="text-red-500 text-xs font-bold text-center uppercase tracking-widest">{errorMsg}</p>}
                <button disabled={isSubmittingFinal} type="submit" className="w-full flex items-center justify-center gap-3 bg-[#8BA888] text-white py-5 rounded-[2rem] font-bold text-lg hover:bg-[#7A9777] active:scale-[0.98] transition-all shadow-xl shadow-[#8BA888]/20 animate-pulse-gentle">
                  {isSubmittingFinal ? <Loader2 className="animate-spin w-5 h-5" /> : "Dossier per E-Mail anfordern"}
                  <Send className="w-5 h-5" />
                </button>
              </form>
            </motion.div>
          )}

          {/* Success */}
          {step === STEPS.SUCCESS && (
            <motion.div key="success" initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center space-y-8">
              <div className="w-24 h-24 bg-[#8BA888] rounded-full flex items-center justify-center mx-auto shadow-2xl shadow-[#8BA888]/30">
                <Check className="w-12 h-12 text-white" strokeWidth={3} />
              </div>
              <div className="space-y-4">
                <h2 className="text-4xl font-serif text-[#2D3436]">Danke, {firstName}!</h2>
                <p className="text-lg text-[#636E72] font-light">Dein ausführliches Dossier ist auf dem Weg zu <strong className="text-[#2D3436]">{email}</strong></p>
                <p className="text-sm text-[#8BA888] italic">Wir erstellen gerade die letzten Seiten deiner individuellen Analyse...</p>
              </div>
              <button onClick={() => window.location.reload()} className="inline-flex items-center gap-2 text-[#636E72] font-bold text-xs uppercase tracking-widest hover:text-[#8BA888] transition-colors pt-12">Startseite aufrufen <ChevronRight className="w-4 h-4" /></button>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

// Sub-components
function MultiSelectStep({ options, onNext }: { options: {label: string; icon?: LucideIcon}[], onNext: (ans: string[]) => void }) {
  const [selected, setSelected] = useState<string[]>([]);
  const toggle = (opt: string) => setSelected(prev => prev.includes(opt) ? prev.filter(o => o !== opt) : [...prev, opt]);
  return (
    <div className="space-y-8">
      <div className="grid gap-3.5">
        {options.map(option => (
          <button key={option.label} onClick={() => toggle(option.label)} className={cn("flex items-center gap-5 w-full p-5 text-left bg-white border rounded-[1.5rem] transition-all", selected.includes(option.label) ? "border-[#8BA888] ring-2 ring-[#8BA888]/10 shadow-md shadow-[#8BA888]/5" : "border-[#DCD9D1]/60")}>
            {option.icon && <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center transition-all", selected.includes(option.label) ? "bg-[#8BA888] text-white" : "bg-[#8BA888]/5 text-[#8BA888]")}><option.icon className="w-5 h-5" /></div>}
            <span className="text-lg font-medium text-[#2D3436] flex-1">{option.label}</span>
            <div className={cn("w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all", selected.includes(option.label) ? "bg-[#8BA888] border-[#8BA888]" : "border-[#DCD9D1]")}>{selected.includes(option.label) && <Check className="w-3 h-3 text-white" strokeWidth={4} />}</div>
          </button>
        ))}
      </div>
      <button disabled={selected.length === 0} onClick={() => onNext(selected)} className="w-full py-5 bg-[#8BA888] text-white rounded-[2rem] font-bold text-lg shadow-xl shadow-[#8BA888]/20 disabled:opacity-30 transition-all">Auswahl bestätigen</button>
    </div>
  );
}

function ScaleStep({ min, max, labels, onNext }: { min: number, max: number, labels: string[], onNext: (ans: number) => void }) {
  const [val, setVal] = useState(3);
  const steps = Array.from({ length: max - min + 1 }, (_, i) => i + min);
  const getIcon = (v: number) => { if (v <= 1) return <Smile className="w-6 h-6" />; if (v <= 3) return <Meh className="w-6 h-6" />; return <Frown className="w-6 h-6" />; };
  return (
    <div className="space-y-12 py-4 text-center">
      <div className="flex justify-center mb-10"><motion.div key={val} initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="w-20 h-20 rounded-full bg-[#8BA888]/10 flex items-center justify-center text-[#8BA888]">{getIcon(val)}</motion.div></div>
      <div className="flex justify-between items-center px-2 relative z-10">
        {steps.map(s => (
          <button key={s} onClick={() => setVal(s)} className={cn("w-12 h-12 rounded-2xl flex items-center justify-center text-lg font-black transition-all", val === s ? "bg-[#8BA888] text-white scale-125 shadow-xl shadow-[#8BA888]/30" : "bg-white border border-[#DCD9D1]/60 text-[#DCD9D1]")}>{s}</button>
        ))}
      </div>
      <div className="flex justify-between text-[10px] font-black text-[#636E72]/40 uppercase tracking-widest px-4 mt-8"><span>{labels[0]}</span><span>{labels[1]}</span></div>
      <button onClick={() => onNext(val)} className="w-full py-5 bg-[#8BA888] text-white rounded-[2rem] font-bold text-lg shadow-xl shadow-[#8BA888]/20 transition-all">Intensität bestätigen</button>
    </div>
  );
}
