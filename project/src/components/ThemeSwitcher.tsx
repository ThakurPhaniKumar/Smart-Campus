import React from "react";
import { Moon, SunMedium, Leaf } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";

interface ThemeSwitcherProps {
  compact?: boolean;
  className?: string;
}

export function ThemeSwitcher({ compact = false, className = "" }: ThemeSwitcherProps) {
  const { theme, setTheme, isDarkMode } = useTheme();

  return (
    <div
      role="radiogroup"
      aria-label="Theme Switcher"
      className={`inline-flex items-center p-1 rounded-2xl border transition-all duration-300 shadow-sm ${
        isDarkMode
          ? "bg-[#101A2B]/90 border-[#29394F] shadow-black/40"
          : "bg-white/95 border-slate-200 shadow-slate-900/5"
      } ${className}`}
    >
      {/* Option 1: Midnight Slate + Emerald (Primary ERP System Mode) */}
      <button
        type="button"
        role="radio"
        aria-checked={theme === "cyber-dark"}
        onClick={() => setTheme("cyber-dark")}
        className={`group relative flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all duration-300 select-none ${
          theme === "cyber-dark"
            ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm shadow-emerald-500/20"
            : "text-[#8291A5] hover:text-[#F1F5F9] hover:bg-[#1C2B40]/60 border border-transparent"
        }`}
        title="Midnight Slate + Emerald Green (Primary ERP Dashboard)"
      >
        <span className="relative flex items-center justify-center">
          <Moon
            className={`w-3.5 h-3.5 transition-transform duration-300 group-hover:scale-110 ${
              theme === "cyber-dark" ? "text-emerald-400 fill-emerald-400/20" : "text-[#8291A5]"
            }`}
          />
        </span>
        <span className={compact ? "hidden lg:inline" : "inline"}>Midnight Slate</span>
        <span className="text-[9px] px-1 py-0.2 rounded font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
          Emerald
        </span>
      </button>

      {/* Option 2: Nature Campus (Dark Mode with Natural Forest Accents) */}
      <button
        type="button"
        role="radio"
        aria-checked={theme === "nature-dark"}
        onClick={() => setTheme("nature-dark")}
        className={`group relative flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all duration-300 select-none ${
          theme === "nature-dark"
            ? "bg-teal-500/20 text-teal-300 border border-teal-500/40 shadow-sm shadow-teal-500/20"
            : "text-[#8291A5] hover:text-[#F1F5F9] hover:bg-[#1C2B40]/60 border border-transparent"
        }`}
        title="Nature Campus (Forest Slate Mode)"
      >
        <span className="relative flex items-center justify-center">
          <Leaf
            className={`w-3.5 h-3.5 transition-transform duration-300 group-hover:scale-110 ${
              theme === "nature-dark" ? "text-teal-400 fill-teal-400/20" : "text-[#8291A5]"
            }`}
          />
        </span>
        <span className={compact ? "hidden lg:inline" : "inline"}>Nature Forest</span>
      </button>

      {/* Option 3: Tech Daylight (White Mode) */}
      <button
        type="button"
        role="radio"
        aria-checked={theme === "tech-light"}
        onClick={() => setTheme("tech-light")}
        className={`group relative flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all duration-300 select-none ${
          theme === "tech-light"
            ? "bg-blue-600/15 text-blue-600 border border-blue-500/35 shadow-sm shadow-blue-500/10"
            : "text-[#8291A5] hover:text-[#F1F5F9] hover:bg-[#1C2B40]/60 border border-transparent"
        }`}
        title="Daylight Mode"
      >
        <span className="relative flex items-center justify-center">
          <SunMedium
            className={`w-3.5 h-3.5 transition-transform duration-300 group-hover:scale-110 ${
              theme === "tech-light" ? "text-blue-600" : "text-[#8291A5]"
            }`}
          />
        </span>
        <span className={compact ? "hidden lg:inline" : "inline"}>Daylight</span>
      </button>
    </div>
  );
}
