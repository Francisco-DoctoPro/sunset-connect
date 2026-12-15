"use client";

import { startTransition, useActionState, useState } from "react";
import { saveReview, type ReviewState } from "../../actions";

type Props = {
  id: string;
  status: string;
  statuses: { value: string; label: string }[];
  rubric: { column: string; label: string; max: number; value: number | null }[];
  maxScore: number;
  internalNotes: string;
  decisionReason: string;
  reviewedAt: string | null;
};

const inputClass =
  "w-full rounded-xl border border-brand-midnight/15 bg-white px-3 py-2 text-sm outline-none focus:border-brand-cobalt focus:ring-2 focus:ring-brand-cobalt/20";

export function ReviewForm(props: Props) {
  const [state, action, pending] = useActionState<ReviewState, FormData>(saveReview, {});
  // Submitted through onSubmit rather than the form's action prop: React resets a
  // form after an action, which would put the fields back to their first values.
  const [status, setStatus] = useState(props.status);
  const [notes, setNotes] = useState(props.internalNotes);
  const [reason, setReason] = useState(props.decisionReason);
  const [scores, setScores] = useState<Record<string, string>>(() =>
    Object.fromEntries(props.rubric.map((r) => [r.column, r.value === null ? "" : String(r.value)])),
  );
  const total = props.rubric.reduce((sum, r) => {
    const n = Number(scores[r.column]);
    return sum + (Number.isFinite(n) ? Math.min(Math.max(n, 0), r.max) : 0);
  }, 0);

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        startTransition(() => action(data));
      }}
      className="rounded-2xl border border-brand-midnight/10 bg-white p-5">
      <input type="hidden" name="id" value={props.id} />
      <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-midnight/50">Evaluación</h2>

      <label className="mt-4 block">
        <span className="text-sm font-medium">Estado</span>
        <select
          name="status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className={`mt-1 ${inputClass}`}>
          {props.statuses.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </label>

      <fieldset className="mt-5">
        <legend className="flex w-full items-baseline justify-between text-sm font-medium">
          <span>Puntaje</span>
          <span className="tabular-nums">
            <span className="text-xl font-semibold">{total}</span>
            <span className="text-brand-midnight/40">/{props.maxScore}</span>
          </span>
        </legend>
        <div className="mt-2 space-y-2">
          {props.rubric.map((r) => (
            <label key={r.column} className="flex items-center justify-between gap-3 text-sm">
              <span className="text-brand-midnight/75">{r.label}</span>
              <span className="flex shrink-0 items-center gap-1">
                <input
                  type="number"
                  inputMode="numeric"
                  name={r.column}
                  min={0}
                  max={r.max}
                  step={1}
                  value={scores[r.column]}
                  onChange={(e) => setScores((prev) => ({ ...prev, [r.column]: e.target.value }))}
                  className={`${inputClass} w-16 text-right tabular-nums`}
                />
                <span className="w-7 text-xs text-brand-midnight/45">/{r.max}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <label className="mt-5 block">
        <span className="text-sm font-medium">Notas internas</span>
        <textarea
          name="internal_notes"
          rows={4}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className={`mt-1 ${inputClass}`} />
      </label>

      <label className="mt-4 block">
        <span className="text-sm font-medium">Motivo de la decisión</span>
        <textarea
          name="decision_reason"
          rows={2}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          className={`mt-1 ${inputClass}`} />
      </label>

      <button
        type="submit"
        disabled={pending}
        className="mt-5 w-full rounded-full bg-brand-midnight px-6 py-3 font-semibold text-white transition hover:bg-brand-cobalt disabled:opacity-60"
      >
        {pending ? "Guardando…" : "Guardar evaluación"}
      </button>
      <p aria-live="polite" className="mt-2 min-h-5 text-center text-sm">
        {state.error ? (
          <span className="text-brand-coral">{state.error}</span>
        ) : state.ok ? (
          <span className="text-brand-green">Guardado ✓</span>
        ) : props.reviewedAt ? (
          <span className="text-brand-midnight/45">Última revisión: {props.reviewedAt}</span>
        ) : null}
      </p>
    </form>
  );
}
