"use client";

import { forwardRef, type InputHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type InputSize = "sm" | "md" | "lg";

interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size"> {
  label?: string;
  error?: string;
  helper?: string;
  icon?: React.ReactNode;
  iconRight?: React.ReactNode;
  size?: InputSize;
}

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helper?: string;
  size?: InputSize;
}

const sizeClasses: Record<InputSize, string> = {
  sm: "h-8 px-2.5 text-sm rounded-lg",
  md: "h-9 px-3 text-sm rounded-xl",
  lg: "h-10 px-3.5 text-base rounded-xl",
};

const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, helper, size = "md", className, id, ...props }, ref) => {
    const textareaId = id || label?.toLowerCase().replace(/\s+/g, "-");

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={textareaId}
            className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1.5"
          >
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={textareaId}
          className={cn(
            "block w-full border bg-white/50 dark:bg-neutral-900/50 px-3 py-2 text-sm text-neutral-900 dark:text-neutral-100",
            "placeholder-neutral-400 dark:placeholder-neutral-500",
            "transition-all duration-200",
            "disabled:cursor-not-allowed disabled:opacity-50",
            "focus:outline-none focus:ring-2 focus:ring-offset-0 focus:shadow-glow/10",
            error
              ? "border-danger-500/60 focus:border-danger-500 focus:ring-danger-500/20"
              : "border-neutral-200/60 dark:border-neutral-700/40 focus:border-primary-500 focus:ring-primary-500/20 focus:border-primary-500/50",
            "backdrop-blur-sm",
            sizeClasses[size],
            className
          )}
          {...props}
        />
        {(error || helper) && (
          <p
            className={cn(
              "mt-1.5 text-xs",
              error ? "text-danger-600 dark:text-danger-400" : "text-neutral-500 dark:text-neutral-400"
            )}
          >
            {error || helper}
          </p>
        )}
      </div>
    );
  }
);

Textarea.displayName = "Textarea";

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, helper, icon, iconRight, size = "md", className, id, ...props }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, "-");

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1.5"
          >
            {label}
          </label>
        )}
        <div className="relative group">
          {icon && (
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-neutral-400 dark:text-neutral-500 group-focus-within:text-primary-500 transition-colors duration-200">
              {icon}
            </div>
          )}
          <input
            ref={ref}
            id={inputId}
            className={cn(
              "block w-full border bg-white/50 dark:bg-neutral-900/50 text-neutral-900 dark:text-neutral-100",
              "placeholder-neutral-400 dark:placeholder-neutral-500",
              "transition-all duration-200",
              "focus:outline-none focus:ring-2 focus:ring-offset-0 focus:shadow-glow/10",
              "disabled:cursor-not-allowed disabled:opacity-50",
              error
                ? "border-danger-500/60 focus:border-danger-500 focus:ring-danger-500/20"
                : "border-neutral-200/60 dark:border-neutral-700/40 focus:border-primary-500 focus:ring-primary-500/20 focus:border-primary-500/50",
              "backdrop-blur-sm",
              icon && (size === "sm" ? "pl-8" : size === "lg" ? "pl-10" : "pl-9"),
              iconRight && "pr-9",
              sizeClasses[size],
              className
            )}
            {...props}
          />
          {iconRight && (
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-neutral-400 dark:text-neutral-500 group-focus-within:text-primary-500 transition-colors duration-200">
              {iconRight}
            </div>
          )}
        </div>
        {(error || helper) && (
          <p
            className={cn(
              "mt-1.5 text-xs",
              error ? "text-danger-600 dark:text-danger-400" : "text-neutral-500 dark:text-neutral-400"
            )}
          >
            {error || helper}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";

export { Input, Textarea, type InputProps, type TextareaProps, type InputSize };
