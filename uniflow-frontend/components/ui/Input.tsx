"use client";

import * as React from "react";
import { cn } from "./cn";

type BaseProps = {
  label?: string;
  hint?: string;
  error?: string;
  required?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  wrapperClassName?: string;
};

const fieldBase =
  "w-full rounded-xl border bg-white text-slate-900 text-sm font-medium transition-all " +
  "placeholder:text-slate-400 placeholder:font-normal " +
  "focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 " +
  "disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500";

const normal = "border-slate-300 hover:border-slate-400";
const invalid = "border-red-400 focus:border-red-500 focus:ring-red-500/20";

type InputProps = BaseProps & Omit<React.InputHTMLAttributes<HTMLInputElement>, "size">;

export const Input = React.forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, hint, error, required, leftIcon, rightIcon, className, wrapperClassName, id, ...rest },
  ref
) {
  const generatedId = React.useId();
  const inputId = id ?? generatedId;
  const describedBy = [error && `${inputId}-error`, hint && !error && `${inputId}-hint`]
    .filter(Boolean)
    .join(" ") || undefined;

  return (
    <div className={cn("flex flex-col gap-1.5", wrapperClassName)}>
      {label && (
        <label htmlFor={inputId} className="text-sm font-bold text-slate-800">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      <div className="relative">
        {leftIcon && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
            {leftIcon}
          </span>
        )}
        <input
          ref={ref}
          id={inputId}
          aria-invalid={!!error || undefined}
          aria-describedby={describedBy}
          required={required}
          className={cn(
            fieldBase,
            "h-11 px-4",
            leftIcon && "pl-10",
            rightIcon && "pr-10",
            error ? invalid : normal,
            className
          )}
          {...rest}
        />
        {rightIcon && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
            {rightIcon}
          </span>
        )}
      </div>
      {error ? (
        <p id={`${inputId}-error`} role="alert" className="text-xs font-semibold text-red-600">
          {error}
        </p>
      ) : hint ? (
        <p id={`${inputId}-hint`} className="text-xs text-slate-500">
          {hint}
        </p>
      ) : null}
    </div>
  );
});

type TextareaProps = BaseProps & React.TextareaHTMLAttributes<HTMLTextAreaElement>;

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { label, hint, error, required, className, wrapperClassName, id, rows = 4, ...rest },
  ref
) {
  const generatedId = React.useId();
  const inputId = id ?? generatedId;
  const describedBy = [error && `${inputId}-error`, hint && !error && `${inputId}-hint`]
    .filter(Boolean)
    .join(" ") || undefined;

  return (
    <div className={cn("flex flex-col gap-1.5", wrapperClassName)}>
      {label && (
        <label htmlFor={inputId} className="text-sm font-bold text-slate-800">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      <textarea
        ref={ref}
        id={inputId}
        rows={rows}
        aria-invalid={!!error || undefined}
        aria-describedby={describedBy}
        required={required}
        className={cn(fieldBase, "px-4 py-3 resize-y", error ? invalid : normal, className)}
        {...rest}
      />
      {error ? (
        <p id={`${inputId}-error`} role="alert" className="text-xs font-semibold text-red-600">
          {error}
        </p>
      ) : hint ? (
        <p id={`${inputId}-hint`} className="text-xs text-slate-500">
          {hint}
        </p>
      ) : null}
    </div>
  );
});

type SelectProps = BaseProps & React.SelectHTMLAttributes<HTMLSelectElement>;

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { label, hint, error, required, className, wrapperClassName, id, children, ...rest },
  ref
) {
  const generatedId = React.useId();
  const inputId = id ?? generatedId;
  const describedBy = [error && `${inputId}-error`, hint && !error && `${inputId}-hint`]
    .filter(Boolean)
    .join(" ") || undefined;

  return (
    <div className={cn("flex flex-col gap-1.5", wrapperClassName)}>
      {label && (
        <label htmlFor={inputId} className="text-sm font-bold text-slate-800">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      <select
        ref={ref}
        id={inputId}
        aria-invalid={!!error || undefined}
        aria-describedby={describedBy}
        required={required}
        className={cn(fieldBase, "h-11 px-4 pr-10 appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2220%22 height=%2220%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%2364748b%22 stroke-width=%222%22 stroke-linecap=%22round%22 stroke-linejoin=%22round%22><polyline points=%226 9 12 15 18 9%22/></svg>')] bg-[length:18px_18px] bg-[right_0.75rem_center] bg-no-repeat", error ? invalid : normal, className)}
        {...rest}
      >
        {children}
      </select>
      {error ? (
        <p id={`${inputId}-error`} role="alert" className="text-xs font-semibold text-red-600">
          {error}
        </p>
      ) : hint ? (
        <p id={`${inputId}-hint`} className="text-xs text-slate-500">
          {hint}
        </p>
      ) : null}
    </div>
  );
});
