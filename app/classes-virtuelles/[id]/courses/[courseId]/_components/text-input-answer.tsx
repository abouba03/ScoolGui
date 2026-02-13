"use client";

interface TextInputAnswerProps {
  value: string;
  onChange: (value: string) => void;
  disabled: boolean;
}

export function TextInputAnswer({ value, onChange, disabled }: TextInputAnswerProps) {
  return (
    <textarea
      placeholder="Écris ta réponse..."
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
      rows={2}
      className={`w-full px-4 py-3 rounded-xl border border-gray-200 bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:border-gray-900 focus:ring-2 focus:ring-gray-900/8 text-sm leading-snug transition-all ${
        disabled ? "opacity-60 cursor-not-allowed" : ""
      }`}
    />
  );
}
