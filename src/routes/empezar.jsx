import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { QUESTIONS, computeRecap } from "@/lib/quiz";
import { saveRecap } from "@/lib/planStore";
import Wordmark from "@/components/landing/Wordmark";
import ThemeToggle from "@/components/ThemeToggle";
import ProgressBar from "@/components/onboarding/ProgressBar";
import QuestionStep from "@/components/onboarding/QuestionStep";
import RecapScreen from "@/components/onboarding/RecapScreen";
import SiteFooter from "@/components/SiteFooter";
import { metaFor } from "@/lib/site";
import { medir } from "@/lib/analytics";

export const Route = createFileRoute("/empezar")({
  head: () => ({
    meta: metaFor({
      title: "Tres preguntas — Cutly",
      description: "Tres preguntas para saber cuánto te cuesta montar tus vídeos cada mes.",
      path: "/empezar",
    }),
  }),
  component: Empezar,
});

function Empezar() {
  const total = QUESTIONS.length;
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [locked, setLocked] = useState(false);

  const handleSelect = (id, value) => {
    if (locked) return;
    setLocked(true);
    setAnswers((previous) => ({ ...previous, [id]: value }));
    window.setTimeout(() => {
      setStep((current) => current + 1);
      setLocked(false);
    }, 260);
  };

  const handleBack = () => setStep((current) => Math.max(0, current - 1));

  const handleRestart = () => {
    setAnswers({});
    setStep(0);
  };

  const onRecap = step >= total;
  const question = onRecap ? null : QUESTIONS[step];

  useEffect(() => {
    if (step < total) return;
    const recap = computeRecap(answers);
    saveRecap({ hoursToday: recap.hoursToday, hoursBack: recap.hoursBack, euros: recap.euros });
    medir("quiz_completado");
  }, [step]);

  return (
    <main className="min-h-[100dvh] bg-paper text-ink">
      <div className="mx-auto w-full max-w-[560px] px-5 pb-16 pt-6 sm:px-8 md:pt-10">
        <header className="flex items-center justify-between">
          <Wordmark />
          <div className="flex items-center gap-3">
            <span className="text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-ink-soft">
              {onRecap ? "Listo" : `Pregunta ${step + 1} de ${total}`}
            </span>
            <ThemeToggle />
          </div>
        </header>

        <div className="mt-6">
          <ProgressBar filled={Math.min(step + 1, total)} total={total} />
        </div>

        <div className="mt-9">
          {onRecap ? (
            <RecapScreen answers={answers} onRestart={handleRestart} />
          ) : (
            <QuestionStep
              question={question}
              selected={answers[question.id]}
              locked={locked}
              showBack={step > 0}
              onSelect={handleSelect}
              onBack={handleBack}
            />
          )}
        </div>

        <SiteFooter />
      </div>
    </main>
  );
}