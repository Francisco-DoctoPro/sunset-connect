"use client";

import { useId, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { optionLabel } from "@/lib/pitch-night/application";

const inputBase =
  "w-full rounded-xl border bg-white px-4 py-3 font-sans text-base text-brand-midnight placeholder:text-brand-midnight/35 transition-colors focus:outline-none focus:ring-2 focus:ring-brand-cobalt/40 focus:border-brand-cobalt";

function FieldShell({
  id,
  label,
  hint,
  error,
  optional,
  children,
  counter,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  optional?: boolean;
  children: ReactNode;
  counter?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="font-sans font-semibold text-brand-midnight text-[15px] leading-snug">
        {label}
        {optional && <span className="ml-2 font-normal text-brand-midnight/50 text-sm">Opcional</span>}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="font-sans text-sm text-brand-midnight/60 -mt-1">
          {hint}
        </p>
      )}
      {children}
      <div className="flex justify-between gap-4 min-h-0">
        {error ? (
          <p id={`${id}-error`} className="font-sans text-sm text-[#C9343B]" role="alert">
            {error}
          </p>
        ) : (
          <span />
        )}
        {counter}
      </div>
    </div>
  );
}

function describedBy(id: string, hint?: string, error?: string) {
  return [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
}

type TextFieldProps = {
  name: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  hint?: string;
  optional?: boolean;
  type?: "text" | "email" | "tel" | "url";
  inputMode?: "text" | "email" | "tel" | "url" | "numeric";
  autoComplete?: string;
  placeholder?: string;
  maxLength?: number;
};

export function TextField({ name, label, value, onChange, error, hint, optional, type = "text", ...rest }: TextFieldProps) {
  const id = `field-${name}`;
  return (
    <FieldShell id={id} label={label} hint={hint} error={error} optional={optional}>
      <input
        id={id}
        name={name}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={!!error}
        aria-required={!optional}
        aria-describedby={describedBy(id, hint, error)}
        className={cn(inputBase, error ? "border-[#C9343B]" : "border-brand-midnight/15")}
        {...rest}
      />
    </FieldShell>
  );
}

export function TextArea({
  name,
  label,
  value,
  onChange,
  error,
  hint,
  optional,
  maxLength = 2000,
}: Omit<TextFieldProps, "type" | "inputMode" | "autoComplete">) {
  const id = `field-${name}`;
  const nearLimit = value.length > maxLength * 0.8;
  return (
    <FieldShell
      id={id}
      label={label}
      hint={hint}
      error={error}
      optional={optional}
      counter={
        nearLimit ? (
          <span className="font-sans text-xs text-brand-midnight/50 shrink-0">
            {value.length}/{maxLength}
          </span>
        ) : null
      }
    >
      <textarea
        id={id}
        name={name}
        value={value}
        rows={4}
        maxLength={maxLength}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={!!error}
        aria-required={!optional}
        aria-describedby={describedBy(id, hint, error)}
        className={cn(inputBase, "resize-y min-h-[112px] leading-relaxed", error ? "border-[#C9343B]" : "border-brand-midnight/15")}
      />
    </FieldShell>
  );
}

type ChoiceProps<T extends string> = {
  name: string;
  label: string;
  options: readonly T[];
  error?: string;
  hint?: string;
  optional?: boolean;
} & ({ multiple: true; value: string[]; onChange: (value: string[]) => void } | { multiple?: false; value: string; onChange: (value: string) => void });

export function ChoiceGroup<T extends string>(props: ChoiceProps<T>) {
  const { name, label, options, error, hint, optional } = props;
  const id = `field-${name}`;
  const isChecked = (option: string) => (props.multiple ? props.value.includes(option) : props.value === option);

  const toggle = (option: string) => {
    if (props.multiple) {
      props.onChange(isChecked(option) ? props.value.filter((v) => v !== option) : [...props.value, option]);
    } else {
      props.onChange(isChecked(option) && optional ? "" : option);
    }
  };

  return (
    <fieldset
      id={id}
      tabIndex={-1}
      aria-invalid={!!error}
      aria-describedby={describedBy(id, hint, error)}
      className="flex flex-col gap-3 focus:outline-none"
    >
      <legend className="font-sans font-semibold text-brand-midnight text-[15px] leading-snug mb-2">
        {label}
        {optional && <span className="ml-2 font-normal text-brand-midnight/50 text-sm">Opcional</span>}
        {props.multiple && <span className="ml-2 font-normal text-brand-midnight/50 text-sm">Selecciona todas las que apliquen</span>}
      </legend>
      {hint && (
        <p id={`${id}-hint`} className="font-sans text-sm text-brand-midnight/60 -mt-2">
          {hint}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const checked = isChecked(option);
          return (
            <label
              key={option}
              className={cn(
                "relative cursor-pointer select-none rounded-full border px-4 py-2.5 font-sans text-sm font-medium transition-colors",
                "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-cobalt/40",
                checked
                  ? "bg-brand-midnight border-brand-midnight text-brand-white"
                  : "bg-white border-brand-midnight/15 text-brand-midnight hover:border-brand-midnight/40",
              )}
            >
              <input
                type={props.multiple ? "checkbox" : "radio"}
                name={name}
                value={option}
                checked={checked}
                onChange={() => toggle(option)}
                onClick={(e) => {
                  // Let an optional single choice be cleared by clicking it again.
                  if (!props.multiple && optional && checked) {
                    e.preventDefault();
                    toggle(option);
                  }
                }}
                className="sr-only"
              />
              {optionLabel(option)}
            </label>
          );
        })}
      </div>
      {error && (
        <p id={`${id}-error`} className="font-sans text-sm text-[#C9343B]" role="alert">
          {error}
        </p>
      )}
    </fieldset>
  );
}

function formatBytes(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function FileField({
  name,
  label,
  hint,
  accept,
  file,
  onChange,
  error,
  optional,
}: {
  name: string;
  label: string;
  hint: string;
  accept: string;
  file: File | null;
  onChange: (file: File | null) => void;
  error?: string;
  optional?: boolean;
}) {
  const id = `field-${name}`;
  const inputRef = useRef<HTMLInputElement>(null);
  const hintId = useId();

  return (
    <div className="flex flex-col gap-2">
      <span className="font-sans font-semibold text-brand-midnight text-[15px] leading-snug">
        {label}
        {optional && <span className="ml-2 font-normal text-brand-midnight/50 text-sm">Opcional</span>}
      </span>
      <div
        className={cn(
          "flex items-center gap-4 rounded-xl border border-dashed bg-white px-4 py-3 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-cobalt/40",
          error ? "border-[#C9343B]" : "border-brand-midnight/25",
        )}
      >
        <input
          ref={inputRef}
          id={id}
          name={name}
          type="file"
          accept={accept}
          aria-invalid={!!error}
          aria-describedby={[hintId, error && `${id}-error`].filter(Boolean).join(" ")}
          onChange={(e) => onChange(e.target.files?.[0] ?? null)}
          className="sr-only"
        />
        <label
          htmlFor={id}
          className="shrink-0 cursor-pointer rounded-full bg-brand-cream px-4 py-2 font-sans text-sm font-semibold text-brand-midnight hover:bg-brand-midnight hover:text-brand-white transition-colors"
        >
          {file ? "Cambiar" : "Elegir archivo"}
        </label>
        <div className="min-w-0 flex-1 font-sans text-sm">
          {file ? (
            <p className="truncate text-brand-midnight">
              {file.name} <span className="text-brand-midnight/50">· {formatBytes(file.size)}</span>
            </p>
          ) : (
            <p id={hintId} className="text-brand-midnight/55">
              {hint}
            </p>
          )}
          {file && (
            <p id={hintId} className="sr-only">
              {hint}
            </p>
          )}
        </div>
        {file && (
          <button
            type="button"
            onClick={() => {
              onChange(null);
              if (inputRef.current) inputRef.current.value = "";
            }}
            className="shrink-0 font-sans text-sm text-brand-midnight/60 underline underline-offset-4 hover:text-brand-midnight"
          >
            Quitar
          </button>
        )}
      </div>
      {error && (
        <p id={`${id}-error`} className="font-sans text-sm text-[#C9343B]" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export function ConsentCheckbox({
  name,
  label,
  checked,
  onChange,
  error,
  optional,
}: {
  name: string;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  error?: string;
  optional?: boolean;
}) {
  const id = `field-${name}`;
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="flex items-start gap-3 cursor-pointer font-sans text-[15px] text-brand-midnight leading-snug">
        <input
          id={id}
          name={name}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          className="mt-0.5 h-5 w-5 shrink-0 accent-brand-cobalt cursor-pointer"
        />
        <span>
          {label}
          {optional && <span className="ml-2 text-brand-midnight/50 text-sm">Opcional</span>}
        </span>
      </label>
      {error && (
        <p id={`${id}-error`} className="ml-8 font-sans text-sm text-[#C9343B]" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
