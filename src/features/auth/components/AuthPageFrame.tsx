import type { ReactNode } from "react";
import type { InputHTMLAttributes } from "react";
import { Link } from "react-router-dom";

type AuthPageFrameProps = {
  title: string;
  description: string;
  children: ReactNode;
};

export function AuthPageFrame({
  title,
  description,
  children,
}: AuthPageFrameProps) {
  return (
    <main className="grid min-h-screen place-items-center bg-slate-50 px-4 py-10 sm:px-6">
      <div className="w-full max-w-md">
        <Link
          className="mb-8 flex items-center justify-center gap-3 text-lg font-semibold tracking-tight text-slate-950"
          to="/login"
        >
          <span
            aria-hidden="true"
            className="grid size-9 place-items-center rounded-xl bg-indigo-600 text-sm font-bold text-white"
          >
            S
          </span>
          Sentinela
        </Link>
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <h1 className="text-xl font-semibold tracking-tight text-slate-950">
            {title}
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
          <div className="mt-6">{children}</div>
        </section>
      </div>
    </main>
  );
}

export function AuthField({
  label,
  id,
  ...inputProps
}: InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className="block text-sm font-medium text-slate-700" htmlFor={id}>
      {label}
      <input
        className="mt-2 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
        id={id}
        {...inputProps}
      />
    </label>
  );
}

export function AuthError({ children }: { children: ReactNode }) {
  return (
    <p
      className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm text-rose-700"
      role="alert"
    >
      {children}
    </p>
  );
}

export function AuthSuccess({ children }: { children: ReactNode }) {
  return (
    <p
      className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-sm text-emerald-800"
      role="status"
    >
      {children}
    </p>
  );
}
