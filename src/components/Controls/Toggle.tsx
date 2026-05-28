import { Check } from "lucide-react";

interface ToggleProps {
  checked: boolean;
  label: string;
  onChange: () => void;
}

export function Toggle({ checked, label, onChange }: ToggleProps) {
  return (
    <button
      type="button"
      className={`toggle ${checked ? "active" : ""}`}
      onClick={onChange}
      role="switch"
      aria-checked={checked}
    >
      <span className="toggle-box" aria-hidden="true">
        {checked ? <Check size={14} /> : null}
      </span>
      <span>{label}</span>
    </button>
  );
}
