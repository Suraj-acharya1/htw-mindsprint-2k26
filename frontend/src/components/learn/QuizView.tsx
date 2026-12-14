"use client";

import React, { useState } from "react";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import { EncouragementToast } from "@/components/EncouragementToast";
import { gradeLearnQuiz } from "@/lib/api";
import { quizFeedback, type Feedback } from "@/lib/encouragement";
import type { LearnQuizResult, LearnTopic } from "@/types/rag";

interface QuizViewProps {
  topic: LearnTopic;
  onGraded: (result: LearnQuizResult) => void;
  onClose: () => void;
}

/** Questions come without answers; grading happens on the server (POST /learn/quiz/grade). */
export function QuizView({ topic, onGraded, onClose }: QuizViewProps) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<LearnQuizResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  const allAnswered = topic.quiz.every((q) => answers[q.id] !== undefined);

  async function submit() {
    setBusy(true);
    setError(null);
    try {
      const graded = await gradeLearnQuiz(
        topic.id,
        topic.quiz.map((q) => ({ question_id: q.id, answer_index: answers[q.id] }))
      );
      setResult(graded);
      const percent = graded.total > 0 ? (100 * graded.score) / graded.total : 0;
      setFeedback(
        quizFeedback(percent, {
          previousPercent: graded.previous_percent,
          variant: graded.attempt_number ?? graded.score,
        })
      );
      onGraded(graded);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not grade the quiz.");
    } finally {
      setBusy(false);
    }
  }

  if (topic.quiz.length === 0) {
    return <p className="text-sm text-[var(--text-muted)]">This topic has no quiz yet.</p>;
  }

  return (
    <section aria-labelledby="quiz-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="quiz-heading" className="text-base font-semibold text-[var(--text-primary)]">
          Quiz: {topic.title}
        </h2>
        <button
          type="button"
          onClick={onClose}
          className="rounded-xl border border-[var(--border-subtle)] px-3 py-1.5 text-sm text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] cursor-pointer"
        >
          Back to the map
        </button>
      </div>

      {result && (
        <div role="status" className="rounded-2xl border border-[var(--badge-info-border)] bg-[var(--badge-info-bg)] p-4 text-sm text-[var(--text-primary)]">
          You scored <strong>{result.score}</strong> out of <strong>{result.total}</strong>. This attempt is saved to your progress.
        </div>
      )}

      <ol className="space-y-4">
        {topic.quiz.map((q, qi) => {
          const r = result?.results.find((x) => x.question_id === q.id);
          return (
            <li key={q.id} className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
              <fieldset disabled={!!result}>
                <legend className="text-sm font-medium text-[var(--text-primary)]">
                  {qi + 1}. {q.prompt}
                </legend>
                <div className="mt-2 space-y-1.5">
                  {q.options.map((opt, oi) => {
                    const isCorrect = r && oi === r.correct_index;
                    const isChosenWrong = r && oi === r.chosen_index && !r.correct;
                    return (
                      <label
                        key={oi}
                        className={`flex items-start gap-2 rounded-xl border px-3 py-2 text-sm cursor-pointer ${
                          isCorrect
                            ? "border-[var(--badge-success-border)] bg-[var(--badge-success-bg)]"
                            : isChosenWrong
                              ? "border-[var(--badge-error-border)] bg-[var(--badge-error-bg)]"
                              : "border-[var(--border-subtle)] hover:bg-[var(--bg-surface-hover)]"
                        } text-[var(--text-primary)]`}
                      >
                        <input
                          type="radio"
                          name={q.id}
                          checked={answers[q.id] === oi}
                          onChange={() => setAnswers((a) => ({ ...a, [q.id]: oi }))}
                          className="mt-1"
                        />
                        <span>
                          {opt}
                          {isCorrect && <span className="ml-2 font-medium">(correct answer)</span>}
                          {isChosenWrong && <span className="ml-2 font-medium">(your answer)</span>}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
              {r && (
                <p className="mt-2 flex items-start gap-2 text-sm text-[var(--text-primary)]">
                  {r.correct ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--badge-success-text)]" aria-label="Correct" />
                  ) : (
                    <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--badge-error-text)]" aria-label="Incorrect" />
                  )}
                  <span>{r.explanation}</span>
                </p>
              )}
            </li>
          );
        })}
      </ol>

      {error && (
        <p role="alert" className="rounded-xl border border-[var(--badge-error-border)] bg-[var(--badge-error-bg)] px-3 py-2 text-sm text-[var(--badge-error-text)]">
          {error}
        </p>
      )}

      {!result ? (
        <button
          type="button"
          disabled={!allAnswered || busy}
          onClick={() => void submit()}
          className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-blue)] px-4 py-2 text-sm font-medium text-white disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
        >
          {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          {allAnswered ? "Submit answers" : "Answer every question to submit"}
        </button>
      ) : (
        <button
          type="button"
          onClick={() => {
            setResult(null);
            setAnswers({});
            setFeedback(null);
          }}
          className="rounded-xl border border-[var(--border-subtle)] px-4 py-2 text-sm text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] cursor-pointer"
        >
          Try again
        </button>
      )}

      {feedback && (
        <EncouragementToast
          kind={feedback.tone}
          title={feedback.title}
          body={feedback.body}
          onDismiss={() => setFeedback(null)}
        />
      )}
    </section>
  );
}
