import { cn } from "@/lib/utils";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { FIELD_ERROR, FIELD_LABEL, TEXT_INPUT } from "./styles";

type InputProp = {
  type: string;
  label?: string;
  name: string;
  error?: { message: string };
  onChange: (value: any) => void;
  value: any;
  placeholder?: string;
  /** Short help shown under the field until there is an error. */
  hint?: string;
  required?: boolean;
  disabled?: boolean;
  autoComplete?: string;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
  className?: string;
  labelClassName?: string;
  inputClassName?: string;
};

export default function Input({
  type,
  label,
  name,
  error,
  onChange,
  value,
  required,
  placeholder,
  hint,
  disabled,
  autoComplete,
  inputMode,
  className,
  labelClassName,
  inputClassName,
}: InputProp) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";
  const messageId = `${name}-message`;

  const fieldProps = {
    id: name,
    name,
    value,
    placeholder,
    onChange,
    disabled,
    autoComplete,
    "aria-invalid": !!error,
    "aria-describedby": error || hint ? messageId : undefined,
  };
  const fieldClassName = cn(
    TEXT_INPUT,
    "w-full disabled:cursor-not-allowed disabled:opacity-60",
    error && "border-red-600 dark:border-red-400",
    isPassword && "pr-12"
  );

  return (
    <div className={cn("w-full", className)}>
      {label && (
        <label htmlFor={name} className={cn(FIELD_LABEL, labelClassName)}>
          {label}
          {required && (
            <span className="ml-1 text-red-700 dark:text-red-400">*</span>
          )}
        </label>
      )}
      <div className="relative">
        {type === "textarea" ? (
          <textarea
            {...fieldProps}
            className={cn(fieldClassName, "block h-32 py-2.5", inputClassName)}
          />
        ) : (
          <input
            {...fieldProps}
            type={isPassword && showPassword ? "text" : type}
            inputMode={inputMode}
            className={cn(fieldClassName, inputClassName)}
          />
        )}
        {isPassword && (
          <button
            type="button"
            aria-label={showPassword ? "ซ่อนรหัสผ่าน" : "แสดงรหัสผ่าน"}
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-0 top-0 grid h-11 w-11 place-items-center rounded-lg text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
          >
            {showPassword ? (
              <EyeOff aria-hidden="true" className="h-5 w-5" />
            ) : (
              <Eye aria-hidden="true" className="h-5 w-5" />
            )}
          </button>
        )}
      </div>

      {error ? (
        <p id={messageId} className={FIELD_ERROR}>
          {error.message}
        </p>
      ) : (
        hint && (
          <p
            id={messageId}
            className="mt-1 text-sm text-gray-600 dark:text-gray-400"
          >
            {hint}
          </p>
        )
      )}
    </div>
  );
}
