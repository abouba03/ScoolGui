"use client";

export function QuizLoadingScreen() {
  return (
    <div className="flex flex-col items-center justify-center gap-8 py-16">
      
      {/* Animated Spinner - Modern */}
      <div className="relative w-20 h-20">
        {/* Outer circle - gradient */}
        <svg 
          className="w-full h-full animate-spin" 
          style={{ animationDuration: "3s" }}
          viewBox="0 0 100 100"
        >
          <defs>
            <linearGradient id="spinnerGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#1f2937" />
              <stop offset="100%" stopColor="#6b7280" stopOpacity="0.2" />
            </linearGradient>
          </defs>
          <circle 
            cx="50" 
            cy="50" 
            r="45" 
            fill="none" 
            stroke="url(#spinnerGradient)" 
            strokeWidth="3"
          />
        </svg>

        {/* Center dot */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-3 h-3 rounded-full bg-gray-900 animate-pulse" />
        </div>
      </div>

      {/* Loading Text */}
      <div className="text-center space-y-2">
        <p className="text-base font-bold text-gray-900">
          Génération en cours
        </p>
        
        {/* Animated dots */}
        <div className="flex items-center justify-center gap-1">
          <p className="text-sm text-gray-600">
            Création de questions
          </p>
        </div>

        {/* Animated loading dots */}
        <div className="flex items-center justify-center gap-1.5 pt-1">
          <div className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: "0s" }} />
          <div className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: "0.2s" }} />
          <div className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: "0.4s" }} />
        </div>
      </div>

      {/* Progress bar subtle */}
      <div className="w-48 h-1 bg-gray-200 rounded-full overflow-hidden">
        <div 
          className="h-full bg-gradient-to-r from-gray-900 to-gray-600 rounded-full"
          style={{
            animation: "slideInfinite 2s ease-in-out infinite",
          }}
        />
      </div>

      <style>{`
        @keyframes slideInfinite {
          0% { width: 0%; }
          50% { width: 100%; }
          100% { width: 0%; }
        }
      `}</style>
    </div>
  );
}
