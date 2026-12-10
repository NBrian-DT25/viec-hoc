"use client";

import { useState } from "react";
import { FieldIcon } from "./AuthShell";
import { Icon } from "./Icon";

export function PasswordField({
  id,
  label,
  icon = "lock",
  value,
  onChange,
  placeholder,
  autoComplete,
  labelExtra,
}: {
  id: string;
  label: string;
  icon?: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  autoComplete?: string;
  labelExtra?: React.ReactNode;
}) {
  const [show, setShow] = useState(false);
  return (
    <div className="flex flex-col gap-sm">
      <div className="flex items-center justify-between gap-sm">
        <label htmlFor={id} className="text-label-lg text-on-surface">
          {label}
        </label>
        {labelExtra}
      </div>
      <div className="relative flex items-center">
        <FieldIcon name={icon} />
        <input
          id={id}
          type={show ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          className="input pl-3xl pr-3xl"
        />
        <button
          type="button"
          aria-label={show ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
          onClick={() => setShow((s) => !s)}
          className="absolute right-xs inline-flex items-center justify-center min-h-11 min-w-11 rounded-md text-on-surface-muted hover:bg-surface-subtle hover:text-on-surface focus-visible:outline-2 focus-visible:outline-primary transition-colors duration-150"
        >
          <Icon name={show ? "visibility_off" : "visibility"} className="text-title-lg" />
        </button>
      </div>
    </div>
  );
}
