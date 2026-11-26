import { createContext, useContext, useState, type ReactNode } from "react";

export interface FeatureControls {
  attendanceEnabled: boolean;
  assignmentSubmissionEnabled: boolean;
  feedbackEnabled: boolean;
  materialsUploadEnabled: boolean;
  placementsEnabled: boolean;
}

interface FeatureControlsContextValue {
  controls: FeatureControls;
  toggleControl: (key: keyof FeatureControls) => void;
  isStudent: boolean;
  setIsStudent: (v: boolean) => void;
}

const STORAGE_KEY = "campus_erp_feature_controls";

const defaults: FeatureControls = {
  attendanceEnabled: true,
  assignmentSubmissionEnabled: true,
  feedbackEnabled: true,
  materialsUploadEnabled: true,
  placementsEnabled: true,
};

function load(): FeatureControls {
  try {
    const s = localStorage.getItem(STORAGE_KEY);
    if (s) return { ...defaults, ...JSON.parse(s) };
  } catch {
    // Ignore malformed persisted feature-control data.
  }
  return defaults;
}

const FeatureControlsContext = createContext<FeatureControlsContextValue | null>(null);

export function FeatureControlsProvider({ children }: { children: ReactNode }) {
  const [controls, setControls] = useState<FeatureControls>(load);
  const [isStudent, setIsStudent] = useState(false);

  const toggleControl = (key: keyof FeatureControls) => {
    setControls((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  };

  return (
    <FeatureControlsContext.Provider value={{ controls, toggleControl, isStudent, setIsStudent }}>
      {children}
    </FeatureControlsContext.Provider>
  );
}

export function useFeatureControls() {
  const ctx = useContext(FeatureControlsContext);
  if (!ctx) throw new Error("useFeatureControls must be inside FeatureControlsProvider");
  return ctx;
}
