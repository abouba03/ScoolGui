"use client";

interface TrueFalseOptionsProps {
  selectedOption: string | undefined;
  onSelect: (option: string) => void;
  disabled: boolean;
}

export function TrueFalseOptions({ selectedOption, onSelect, disabled }: TrueFalseOptionsProps) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {["Vrai", "Faux"].map((opt) => (
        <label
          key={opt}
          className={`flex items-center justify-center gap-2 px-3 py-2 rounded-lg border cursor-pointer text-sm font-medium ${
            selectedOption === opt
              ? "border-gray-800 bg-gray-50 text-gray-900"
              : "border-gray-200 hover:border-gray-300 bg-white text-gray-700"
          } ${disabled ? "opacity-60 cursor-not-allowed" : ""}`}
        >
          <input
            type="radio"
            name="true-false"
            value={opt}
            checked={selectedOption === opt}
            onChange={() => !disabled && onSelect(opt)}
            disabled={disabled}
            className="hidden"
          />
          {opt}
        </label>
      ))}
    </div>
  );
}
