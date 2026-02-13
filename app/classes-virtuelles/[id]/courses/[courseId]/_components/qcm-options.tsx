"use client";

import QuillViewer from "@/components/QuillViewer";

interface QCMOptionsProps {
  options: string[];
  selectedOption: string | undefined;
  onSelect: (option: string) => void;
  disabled: boolean;
}

export function QCMOptions({ options, selectedOption, onSelect, disabled }: QCMOptionsProps) {
  return (
    <div className="space-y-3">
      {options.map((opt, idx) => (
        <label
          key={idx}
          className={`flex items-start gap-3 p-4 rounded-xl border transition-all ${
            selectedOption === opt
              ? "border-gray-900 bg-gray-50"
              : "border-gray-200 hover:border-gray-300 bg-white"
          } ${disabled ? "opacity-60 cursor-not-allowed" : ""}`}
        >
          <div className={`flex-shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center ${
            selectedOption === opt ? "bg-gray-900 border-gray-900" : "bg-white border-gray-300"
          }`}>
            {selectedOption === opt && (
              <div className="w-2.5 h-2.5 bg-white rounded-full" />
            )}
          </div>

          <input
            type="radio"
            value={opt}
            checked={selectedOption === opt}
            onChange={() => !disabled && onSelect(opt)}
            disabled={disabled}
            className="hidden"
          />

          <div className={`flex-1 text-sm font-medium ${selectedOption === opt ? "text-gray-900" : "text-gray-700"}`}>
            <div className="prose m-0 p-0 max-w-none text-sm">
              <QuillViewer html={opt} className="m-0 p-0 max-w-none" />
            </div>
          </div>
        </label>
      ))}
    </div>
  );
}
