import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase, supabaseConfigured } from "@/lib/supabase";
import type { Profile, Role, StudentData, FacultyData } from "@/types";

export interface DemoAccountInfo {
  role: Role;
  name: string;
  email: string;
  id: string;
  userId: string;
  title: string;
  badge: string;
}

// Deterministic seed UUIDs matching migrations 002, 003, and 007
export const DEMO_ACCOUNTS: DemoAccountInfo[] = [
  {
    role: "student",
    name: "Saiteja Ginne",
    email: "student@univ.edu",
    id: "2303A51526",
    userId: "a7ff26bd-b680-4b3e-9bc4-a9f7cf5fdead",
    title: "3rd Year (Sem VI) • B.Tech CSE (Section A)",
    badge: "Student Portal",
  },
  {
    role: "faculty",
    name: "Dr. Arvind Swaminathan",
    email: "faculty@univ.edu",
    id: "FAC-902",
    userId: "cca512c3-53a1-4187-9f51-5366599d591c",
    title: "Associate Professor & Head of CS",
    badge: "Faculty Portal",
  },
  {
    role: "admin",
    name: "Dr. K. S. Venkatesh",
    email: "admin@smartcampus.edu",
    id: "ADM-001",
    userId: "e0000000-0000-0000-0000-000000000001",
    title: "Registrar & Controller • ERP Admin",
    badge: "Administration Portal",
  },
];

const DEFAULT_STUDENT_DATA: StudentData = {
  program: "B.Tech CSE - Section A (CSE-6A)",
  batch: "2023 - 2027",
  semester: "6th Semester",
  section: "Section A",
  emergencyContact: "+91 98765 01526",
  bloodGroup: "B+",
  address: "Block 4 - Hostel Hall 201",
  cgpa: 9.18,
  totalCredits: "124 / 160",
  mentorId: "FAC-902",
  mentorName: "Dr. Arvind Swaminathan",
  mentorEmail: "faculty@univ.edu",
  mentorCabin: "Block 4 - Office 412",
  resumeUrl: "Saiteja_Ginne_Resume_Cloud_Systems.pdf",
  resumeAtsScore: 94,
  skills: ["Distributed Systems", "Cloud Computing", "React 18", "Python", "Kubernetes", "C++"],
  semesters: [
    { sem: "Sem 1", sgpa: 8.9, credits: 20 },
    { sem: "Sem 2", sgpa: 9.05, credits: 20 },
    { sem: "Sem 3", sgpa: 9.15, credits: 22 },
    { sem: "Sem 4", sgpa: 9.22, credits: 22 },
    { sem: "Sem 5", sgpa: 9.35, credits: 20 },
    { sem: "Sem 6", sgpa: 9.18, credits: 20 },
  ],
  subjectAttendance: [
    {
      code: "CS601",
      title: "Distributed & Cloud Computing",
      faculty: "Dr. Arvind Swaminathan",
      attended: 38,
      total: 40,
      mid1Marks: 25,
      mid2Marks: 25,
      quizMarks: 10,
      assignmentMarks: 10,
      internalTotal: 70,
      marks: { mid1: 25, mid2: 25, quiz: 10, assignment: 10, lab: 25, total: 70 },
      dateLogs: [
        { date: "2026-10-02", slot: "09:00 - 10:00 AM (Period 1)", status: "Present", venue: "LH-201" },
        { date: "2026-09-30", slot: "09:00 - 10:00 AM (Period 1)", status: "Present", venue: "LH-201" },
        { date: "2026-09-28", slot: "10:00 - 11:00 AM (Period 2)", status: "Present", venue: "LH-201" },
        { date: "2026-09-25", slot: "09:00 - 10:00 AM (Period 1)", status: "Present", venue: "LH-201" },
        { date: "2026-09-22", slot: "09:00 - 10:00 AM (Period 1)", status: "Late", venue: "LH-201" },
      ],
    },
    {
      code: "CS602",
      title: "Transformer Neural Networks",
      faculty: "Prof. Meenakshi Sundaram",
      attended: 34,
      total: 42,
      mid1Marks: 23,
      mid2Marks: 22,
      quizMarks: 9,
      assignmentMarks: 9,
      internalTotal: 63,
      marks: { mid1: 23, mid2: 22, quiz: 9, assignment: 9, total: 63 },
      dateLogs: [
        { date: "2026-10-02", slot: "10:00 - 11:00 AM (Period 2)", status: "Present", venue: "LH-201" },
        { date: "2026-09-29", slot: "11:15 - 12:15 PM (Period 3)", status: "Absent", venue: "LH-201" },
        { date: "2026-09-26", slot: "10:00 - 11:00 AM (Period 2)", status: "Present", venue: "LH-201" },
        { date: "2026-09-23", slot: "10:00 - 11:00 AM (Period 2)", status: "Present", venue: "LH-201" },
      ],
    },
    {
      code: "CS603",
      title: "High-Performance Computing (SIMD)",
      faculty: "Dr. Mahesh Natarajan",
      attended: 36,
      total: 38,
      mid1Marks: 24,
      mid2Marks: 24,
      quizMarks: 10,
      assignmentMarks: 10,
      internalTotal: 68,
      marks: { mid1: 24, mid2: 24, quiz: 10, assignment: 10, total: 68 },
      dateLogs: [
        { date: "2026-10-01", slot: "03:00 - 04:00 PM (Period 5)", status: "Present", venue: "LH-201" },
        { date: "2026-09-29", slot: "02:00 - 03:00 PM (Period 4)", status: "Present", venue: "LH-201" },
        { date: "2026-09-26", slot: "03:00 - 04:00 PM (Period 5)", status: "Present", venue: "LH-201" },
        { date: "2026-09-24", slot: "03:00 - 04:00 PM (Period 5)", status: "Late", venue: "LH-201" },
      ],
    },
    {
      code: "CS604",
      title: "Compiler Design & Vectorization",
      faculty: "Dr. Shailaja Kulkarni",
      attended: 27,
      total: 38,
      mid1Marks: 19,
      mid2Marks: 20,
      quizMarks: 8,
      assignmentMarks: 8,
      internalTotal: 55,
      marks: { mid1: 19, mid2: 20, quiz: 8, assignment: 8, total: 55 },
      dateLogs: [
        { date: "2026-10-01", slot: "02:00 - 03:00 PM (Period 4)", status: "Absent", venue: "LH-201" },
        { date: "2026-09-27", slot: "02:00 - 03:00 PM (Period 4)", status: "Present", venue: "LH-201" },
        { date: "2026-09-24", slot: "02:00 - 03:00 PM (Period 4)", status: "Absent", venue: "LH-201" },
      ],
    },
    {
      code: "CS605L",
      title: "DevOps & Cloud Clusters Lab",
      faculty: "Prof. Vikram Das",
      attended: 36,
      total: 36,
      mid1Marks: 25,
      mid2Marks: 25,
      quizMarks: 10,
      assignmentMarks: 10,
      internalTotal: 70,
      marks: { mid1: 25, mid2: 25, quiz: 10, assignment: 10, lab: 25, total: 70 },
      dateLogs: [
        { date: "2026-09-28", slot: "02:00 - 05:00 PM (Lab)", status: "Present", venue: "Computing Lab 3" },
        { date: "2026-09-21", slot: "02:00 - 05:00 PM (Lab)", status: "Present", venue: "Computing Lab 3" },
      ],
    },
  ],
};

const DEFAULT_FACULTY_DATA: FacultyData = {
  designation: "Associate Professor & Head of CS",
  handledSubjects: ["CS601", "CS602", "CS603", "CS604", "CS605L"],
  cabin: "Block 4 - Office 412",
  officeHours: "Monday to Thursday: 02:00 - 04:00 PM",
  specialization: "Distributed Systems, Cloud Native Computing & High-Performance Kernels",
  qualification: "Ph.D. in Computer Science (MIT), M.Tech (IIT Bombay)",
  experience: "14 Years Teaching & Research",
  totalMentees: 24,
  monthlyRate: 95.8,
  casualLeave: 8,
  odDays: 5,
  facultyAttendance: [
    { date: "2026-10-02", inTime: "08:52 AM", outTime: "05:14 PM", status: "Present", mode: "Biometric Terminal 2" },
    { date: "2026-10-01", inTime: "08:48 AM", outTime: "05:05 PM", status: "Present", mode: "Biometric Terminal 2" },
    { date: "2026-09-30", inTime: "08:55 AM", outTime: "05:22 PM", status: "Present", mode: "Biometric Terminal 2" },
    { date: "2026-09-29", inTime: "08:50 AM", outTime: "05:10 PM", status: "Present", mode: "Biometric Terminal 2" },
    { date: "2026-09-28", inTime: "08:45 AM", outTime: "05:01 PM", status: "Present", mode: "Biometric Terminal 2" },
  ],
  mentees: [
    { roll: "2303A51526", name: "Saiteja Ginne", cgpa: 9.18, attendance: 95, status: "Excellent", remarks: "Consistent top performer" },
    { roll: "2303A51527", name: "Ananya Sharma", cgpa: 8.74, attendance: 88, status: "Good", remarks: "Active in hackathons" },
    { roll: "2303A51528", name: "Rahul Verma", cgpa: 7.2, attendance: 72, status: "Needs Attention", remarks: "Attendance below 75% threshold" },
  ],
};

function buildMockProfile(role: Role): Profile {
  const def = DEMO_ACCOUNTS.find((d) => d.role === role) ?? DEMO_ACCOUNTS[0];
  const isStudent = role === "student";
  const isAdmin = role === "admin";

  return {
    id: def.userId,
    role,
    full_name: def.name,
    institution_id: def.id,
    email: def.email,
    department: isAdmin ? "Campus Administration" : "Computer Science & Engineering",
    phone: isStudent ? "+91 98480 12345" : isAdmin ? "+91 94400 11111" : "+91 94401 99999",
    avatar_url: null,
    student_data: isStudent ? DEFAULT_STUDENT_DATA : null,
    faculty_data: role === "faculty" ? DEFAULT_FACULTY_DATA : null,
    created_at: "2026-01-01T00:00:00.000Z",
  };
}

function buildMockSession(profile: Profile): Session {
  return {
    access_token: `demo-jwt-${profile.id}`,
    token_type: "bearer",
    expires_in: 86400,
    refresh_token: `demo-refresh-${profile.id}`,
    user: {
      id: profile.id,
      email: profile.email,
      app_metadata: { provider: "email" },
      user_metadata: {
        role: profile.role,
        full_name: profile.full_name,
        institution_id: profile.institution_id,
      },
      aud: "authenticated",
      created_at: profile.created_at,
    },
  } as unknown as Session;
}

const STORAGE_SESSION_KEY = "smart_campus_erp_session";
const STORAGE_PROFILE_KEY = "smart_campus_erp_profile";
const STORAGE_DEMO_KEY = "smart_campus_erp_is_demo";

interface AuthContextValue {
  session: Session | null;
  profile: Profile | null;
  loading: boolean;
  isDemoMode: boolean;
  signIn: (email: string, password: string, preferredRole?: Role) => Promise<{ error: string | null }>;
  signInAsDemo: (role: Role) => void;
  signUp: (
    email: string,
    password: string,
    role: Role,
    fullName: string,
    institutionId: string,
    department: string,
    extraData: Record<string, unknown>
  ) => Promise<{ error: string | null }>;
  resetPassword: (email: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isDemoMode, setIsDemoMode] = useState<boolean>(false);
  const [loading, setLoading] = useState(true);

  const loadProfileFromSupabase = useCallback(async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .maybeSingle();

      if (error || !data) {
        return null;
      }

      setProfile(data as Profile);
      localStorage.setItem(STORAGE_PROFILE_KEY, JSON.stringify(data));
      return data as Profile;
    } catch {
      return null;
    }
  }, []);

  // Restore stored session or profile on mount
  useEffect(() => {
    const isStoredDemo = localStorage.getItem(STORAGE_DEMO_KEY) === "true";
    setIsDemoMode(isStoredDemo);

    try {
      const storedProfile = localStorage.getItem(STORAGE_PROFILE_KEY);
      const storedSession = localStorage.getItem(STORAGE_SESSION_KEY);
      if (storedProfile && isStoredDemo) {
        const parsedProfile = JSON.parse(storedProfile) as Profile;
        const parsedSession = storedSession ? (JSON.parse(storedSession) as Session) : buildMockSession(parsedProfile);
        setProfile(parsedProfile);
        setSession(parsedSession);
        setLoading(false);
        return;
      }
    } catch {
      // Ignore corrupted localStorage data
    }

    if (supabaseConfigured) {
      supabase.auth.getSession().then(({ data }) => {
        if (data.session) {
          setSession(data.session);
          setIsDemoMode(false);
          loadProfileFromSupabase(data.session.user.id).finally(() => setLoading(false));
        } else {
          setLoading(false);
        }
      }).catch(() => {
        setLoading(false);
      });

      const { data: authListener } = supabase.auth.onAuthStateChange((_event, newSession) => {
        if (newSession) {
          setSession(newSession);
          setIsDemoMode(false);
          loadProfileFromSupabase(newSession.user.id);
        }
      });

      return () => {
        authListener.subscription.unsubscribe();
      };
    } else {
      setLoading(false);
    }
  }, [loadProfileFromSupabase]);

  // Explicit Development-Only 1-click Demo Login
  const signInAsDemo = useCallback((role: Role) => {
    const demoProfile = buildMockProfile(role);
    const demoSession = buildMockSession(demoProfile);
    setProfile(demoProfile);
    setSession(demoSession);
    setIsDemoMode(true);
    try {
      localStorage.setItem(STORAGE_PROFILE_KEY, JSON.stringify(demoProfile));
      localStorage.setItem(STORAGE_SESSION_KEY, JSON.stringify(demoSession));
      localStorage.setItem(STORAGE_DEMO_KEY, "true");
    } catch {
      // ignore storage quota issues
    }
  }, []);

  // Normal Sign In — Uses Real Supabase Auth (no fake session fallbacks)
  const signIn = useCallback(
    async (email: string, password: string): Promise<{ error: string | null }> => {
      const trimmedEmail = email.trim().toLowerCase();

      if (!supabaseConfigured) {
        return {
          error: "Supabase authentication is not configured. Please supply VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY or use the Quick Demo login for development.",
        };
      }

      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: trimmedEmail,
          password,
        });

        if (error) {
          return { error: error.message };
        }

        if (data.session) {
          setSession(data.session);
          setIsDemoMode(false);
          localStorage.removeItem(STORAGE_DEMO_KEY);

          const loaded = await loadProfileFromSupabase(data.session.user.id);
          if (!loaded) {
            return {
              error: "Authenticated successfully, but no user profile record was found. Please contact campus admin.",
            };
          }
          return { error: null };
        }

        return { error: "Authentication failed. No active session returned." };
      } catch (err: any) {
        return { error: err.message || "An unexpected error occurred during authentication." };
      }
    },
    [loadProfileFromSupabase]
  );

  // Sign Up — Enforces no admin self-promotion and uses real Supabase user ID
  const signUp = useCallback(
    async (
      email: string,
      password: string,
      role: Role,
      fullName: string,
      institutionId: string,
      department: string,
      extraData: Record<string, unknown>
    ): Promise<{ error: string | null }> => {
      const trimmedEmail = email.trim().toLowerCase();

      // Security check: Public registration cannot create admin accounts
      if (role === "admin") {
        return { error: "Security restriction: Administrator accounts can only be provisioned by an existing admin." };
      }

      if (!supabaseConfigured) {
        return {
          error: "Supabase is not configured. Live registration requires a valid Supabase project connection.",
        };
      }

      try {
        const { data, error } = await supabase.auth.signUp({
          email: trimmedEmail,
          password,
          options: {
            data: { role, full_name: fullName, institution_id: institutionId },
          },
        });

        if (error) {
          return { error: error.message };
        }

        if (!data.user) {
          return { error: "Signup succeeded but no user was returned." };
        }

        const profilePayload: Partial<Profile> = {
          id: data.user.id,
          role,
          full_name: fullName,
          institution_id: institutionId,
          email: trimmedEmail,
          department,
          student_data: role === "student" ? (extraData as StudentData) : null,
          faculty_data: role === "faculty" ? (extraData as FacultyData) : null,
        };

        const { error: profileError } = await supabase.from("profiles").upsert(profilePayload);
        if (profileError) {
          return { error: `User created, but profile failed: ${profileError.message}` };
        }

        if (data.session) {
          setSession(data.session);
          setIsDemoMode(false);
          localStorage.removeItem(STORAGE_DEMO_KEY);
          await loadProfileFromSupabase(data.user.id);
        }

        return { error: null };
      } catch (err: any) {
        return { error: err.message || "Registration failed." };
      }
    },
    [loadProfileFromSupabase]
  );

  // Password reset via Supabase email flow
  const resetPassword = useCallback(async (email: string): Promise<{ error: string | null }> => {
    if (!supabaseConfigured) {
      return { error: "Supabase is not configured. Password reset requires active Supabase auth." };
    }
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) {
        return { error: error.message };
      }
      return { error: null };
    } catch (err: any) {
      return { error: err.message || "Failed to dispatch password reset email." };
    }
  }, []);

  // Sign Out
  const signOut = useCallback(async () => {
    try {
      localStorage.removeItem(STORAGE_PROFILE_KEY);
      localStorage.removeItem(STORAGE_SESSION_KEY);
      localStorage.removeItem(STORAGE_DEMO_KEY);
      if (supabaseConfigured) {
        await supabase.auth.signOut();
      }
    } catch {
      // ignore
    }
    setSession(null);
    setProfile(null);
    setIsDemoMode(false);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (session && supabaseConfigured && !isDemoMode) {
      await loadProfileFromSupabase(session.user.id);
    }
  }, [session, isDemoMode, loadProfileFromSupabase]);

  return (
    <AuthContext.Provider
      value={{
        session,
        profile,
        loading,
        isDemoMode,
        signIn,
        signInAsDemo,
        signUp,
        resetPassword,
        signOut,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
