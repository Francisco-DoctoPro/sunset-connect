"use client";

import { useActionState } from "react";
import { login, type LoginState } from "../actions";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});

  return (
    <form action={action} className="mt-8 space-y-4">
      <label className="block">
        <span className="text-sm font-medium">Contraseña</span>
        <input
          type="password"
          name="password"
          required
          autoFocus
          autoComplete="current-password"
          className="mt-1 w-full rounded-xl border border-brand-midnight/15 bg-white px-4 py-3 outline-none focus:border-brand-cobalt focus:ring-2 focus:ring-brand-cobalt/20"
        />
      </label>
      {state.error && (
        <p role="alert" className="text-sm text-brand-coral">
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-full bg-brand-midnight px-6 py-3 font-semibold text-white transition hover:bg-brand-cobalt disabled:opacity-60"
      >
        {pending ? "Entrando…" : "Entrar"}
      </button>
    </form>
  );
}
