"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  adminConfigured,
  createAdminSession,
  deleteAdminSession,
  passwordMatches,
  requireAdmin,
} from "@/lib/admin/session";
import { RUBRIC, STATUSES, updateApplicationReview, type ReviewUpdate } from "@/lib/admin/applications";

export type LoginState = { error?: string };

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  if (!adminConfigured()) {
    return { error: "El acceso privado aún no está configurado (falta ADMIN_PASSWORD)." };
  }
  const password = String(formData.get("password") ?? "");
  if (!passwordMatches(password)) {
    // Slow down guessing.
    await new Promise((resolve) => setTimeout(resolve, 1500));
    return { error: "Contraseña incorrecta." };
  }
  await createAdminSession();
  redirect("/admin/pitch-night");
}

export async function logout() {
  await deleteAdminSession();
  redirect("/admin/login");
}

export type ReviewState = { ok?: boolean; error?: string; savedAt?: number };

const optionalText = z
  .string()
  .trim()
  .max(4000)
  .transform((v) => (v === "" ? null : v));

const reviewSchema = z.object({
  id: z.uuid(),
  status: z.enum(STATUSES),
  internal_notes: optionalText,
  decision_reason: optionalText,
  ...Object.fromEntries(
    RUBRIC.map((r) => [
      r.column,
      z
        .string()
        .trim()
        .transform((v) => (v === "" ? null : Number(v)))
        .refine((v) => v === null || (Number.isInteger(v) && v >= 0 && v <= r.max), {
          message: `${r.label}: 0 a ${r.max}`,
        }),
    ]),
  ),
});

export async function saveReview(_prev: ReviewState, formData: FormData): Promise<ReviewState> {
  await requireAdmin();
  const parsed = reviewSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Revisa los datos." };
  }
  const { id, ...update } = parsed.data;
  try {
    await updateApplicationReview(id, update as ReviewUpdate);
  } catch {
    return { error: "No se pudo guardar. Inténtalo de nuevo." };
  }
  revalidatePath("/admin/pitch-night");
  revalidatePath(`/admin/pitch-night/${id}`);
  return { ok: true, savedAt: Date.now() };
}
