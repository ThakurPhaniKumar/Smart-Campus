// ==============================================================================
// EDUPORTAL ERP — STUDENT PROFILE & ENTRANCE EXAM SERVICE
// ==============================================================================

import type { StudentProfileRecord } from "@/types/studentProfile.types";
import type { Profile } from "@/types";

export const STUDENT_PROFILE_STORAGE_KEY = "eduportal_single_student";

export const DEFAULT_STUDENT_PROFILE: StudentProfileRecord = {
  // Student Basic
  enrolment: "2303A51638",
  name: "CHALLURI NANDA KISHORE",
  fatherName: "CHALLURI PRABHAKAR",
  fatherOcc: "Private teacher",
  fatherMobile: "9912785646",
  motherName: "RADHIKA",
  motherOcc: "House wife",
  motherMobile: "0",
  degree: "UG",
  branch: "Computer Science and Engineering",
  mobile: "9704039181",
  email: "challurinandakishore1435@gmail.com",
  gender: "Male",
  dob: "2006-09-25",
  bloodGroup: "A+VE",

  // Admission
  admFormNo: "2303A51638",
  admDate: "2023-08-01",
  admCategory: "General",
  admQuota: "MGT",
  admType: "Direct",
  stayAt: "Home",
  idMark1: "Neck",
  idMark2: "Right hand",
  aadhar: "440762545624",
  apaar: "375410868345",

  // Category & Caste
  minority: "No",
  religion: "Hindu",
  caste: "BC_B",
  casteName: "Vadrangi",
  casteCertNo: "OBC02220253787",
  income: "145000",
  incomeCertNo: "IC022334966647",
  pwd: "No",

  // Address
  house: "3-36",
  street: "Vadrangi street",
  village: "GUDUR",
  mandal: "KAMALAPUR",
  district: "WARANGAL URBAN",
  state: "TELANGANA",
  pin: "505102",

  // SSC Details (10th)
  sscHt: "2112119976",
  sscBoard: "Telangana BSE",
  sscSchool: "Kerala model school",
  sscAddress: "Kamalapur,hanamkonda,telangana",
  sscYear: "2021",
  sscMaxMarks: "100",
  sscObtainedMarks: "100",
  sscPct: "100",
  sscPassType: "SSC Regular",
  sscMedium: "English",

  // 10+2 Details (Intermediate MPC)
  interHt: "2238116433",
  interType: "Inter",
  interGroup: "MPC",
  interBoard: "Telangana IPE",
  interCollege: "Shivani junior college",
  interAddress: "Hanamkonda,telangana",
  interYear: "2023",
  interMaxMarks: "1000",
  interObtainedMarks: "822",
  interPct: "82.2",
  interPassType: "Regular",
  interMedium: "English",

  // CET / TS EAMCET 2023
  emcetType: "TSEAMCET",
  emcetYear: "2023",
  emcetHt: "2324W08108",
  emcetRank: 102500,
  emcetMarks: 68.5,
  emcetCatRank: "BC_B Rank #14,200",
  emcetMath: 32.0,
  emcetPhys: 18.5,
  emcetChem: 18.0,
  emcetIpe: 20.55,

  // JEE Main 2023 (NTA)
  jeeApp: "2303104591",
  jeePct: 88.45021,
  jeeAir: 124500,
  jeeCatRank: "OBC-NCL #18,420",
  jeeMath: 84.20,
  jeePhys: 91.50,
  jeeChem: 86.10,
  jeeSession: "2023 Session 2",

  // JEE Advanced 2023 (IITs)
  jeeAdvRoll: "1083421",
  jeeAdvAir: 38450,
  jeeAdvScore: 98,
  jeeAdvP1: 52,
  jeeAdvP2: 46,
  jeeAdvMath: 30,
  jeeAdvPhys: 36,
  jeeAdvChem: 32,
};

export function loadSavedStudentProfile(profileFallback?: Profile | null): StudentProfileRecord {
  if (typeof window === "undefined") {
    return { ...DEFAULT_STUDENT_PROFILE };
  }

  try {
    const raw = localStorage.getItem(STUDENT_PROFILE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return { ...DEFAULT_STUDENT_PROFILE, ...parsed };
    }
  } catch (err) {
    console.error("Failed to parse saved student profile:", err);
  }

  // If no stored student profile, use default with auth overrides if available
  const result: StudentProfileRecord = { ...DEFAULT_STUDENT_PROFILE };
  if (profileFallback) {
    if (profileFallback.institution_id) {
      result.enrolment = profileFallback.institution_id;
      result.admFormNo = profileFallback.institution_id;
    }
    if (profileFallback.full_name) {
      result.name = profileFallback.full_name.toUpperCase();
    }
    if (profileFallback.email) {
      result.email = profileFallback.email;
    }
    if (profileFallback.phone) {
      result.mobile = profileFallback.phone;
    }
  }

  saveStudentProfile(result);
  return result;
}

export function saveStudentProfile(record: StudentProfileRecord): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STUDENT_PROFILE_STORAGE_KEY, JSON.stringify(record));
    window.dispatchEvent(new CustomEvent("student_profile_updated", { detail: record }));
  } catch (err) {
    console.error("Failed to save student profile:", err);
  }
}

export function resetStudentProfileToDefault(): StudentProfileRecord {
  const fresh = { ...DEFAULT_STUDENT_PROFILE };
  saveStudentProfile(fresh);
  return fresh;
}

export function exportProfileToJSON(student: StudentProfileRecord): void {
  const blob = new Blob([JSON.stringify(student, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `Student_Profile_${student.enrolment}_${student.name.replace(/\s+/g, "_")}.json`;
  a.click();
  URL.revokeObjectURL(url);
}
