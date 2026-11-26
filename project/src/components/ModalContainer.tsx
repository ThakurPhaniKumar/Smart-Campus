import { X } from "lucide-react";
import { useModal } from "@/context/ModalContext";
import { useTheme } from "@/context/ThemeContext";

export function ModalContainer() {
  const { isModalOpen, modalTitle, modalContent, closeModal } = useModal();
  const { isNatureDark } = useTheme();

  if (!isModalOpen) return null;

  return (
    <div
      className={`fixed inset-0 z-[70] flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in ${
        isNatureDark ? "bg-[#030712]/80" : "bg-slate-900/40"
      }`}
      onClick={closeModal}
    >
      <div
        className="w-full max-w-xl glass-panel p-6 rounded-3xl shadow-2xl animate-slide-up"
        style={{ borderColor: "var(--theme-border)" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex items-center justify-between border-b pb-4 mb-4"
          style={{ borderColor: "var(--theme-border)" }}
        >
          <h3 className={`text-base font-bold ${isNatureDark ? "text-slate-100" : "text-[#172554]"}`}>
            {modalTitle}
          </h3>
          <button
            onClick={closeModal}
            className={`p-2 rounded-xl transition-colors ${
              isNatureDark
                ? "text-slate-400 hover:text-white hover:bg-slate-800"
                : "text-slate-500 hover:text-slate-800 hover:bg-slate-100"
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="space-y-4 text-xs">{modalContent}</div>
      </div>
    </div>
  );
}
