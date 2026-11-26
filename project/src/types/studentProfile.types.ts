// ==============================================================================
// EDUPORTAL ERP — STUDENT PROFILE & ENTRANCE EXAM TYPES
// ==============================================================================

export interface StudentProfileRecord {
  // Student Basic Information
  enrolment: string;
  name: string;
  fatherName: string;
  fatherOcc: string;
  fatherMobile: string;
  motherName: string;
  motherOcc: string;
  motherMobile: string;
  degree: string;
  branch: string;
  mobile: string;
  email: string;
  gender: string;
  dob: string;
  bloodGroup: string;

  // Admission Information
  admFormNo: string;
  admDate: string;
  admCategory: string;
  admQuota: string;
  admType: string;
  stayAt: string;
  idMark1: string;
  idMark2: string;
  aadhar: string;
  apaar: string;

  // Category, Caste & Income
  minority: string;
  religion: string;
  caste: string;
  casteName: string;
  casteCertNo: string;
  income: string;
  incomeCertNo: string;
  pwd: string;

  // Address
  house: string;
  street: string;
  village: string;
  mandal: string;
  district: string;
  state: string;
  pin: string;

  // SSC Details (10th)
  sscHt: string;
  sscBoard: string;
  sscSchool: string;
  sscAddress: string;
  sscYear: string;
  sscMaxMarks: string;
  sscObtainedMarks: string;
  sscPct: string;
  sscPassType: string;
  sscMedium: string;

  // 10+2 Details (Intermediate MPC)
  interHt: string;
  interType: string;
  interGroup: string;
  interBoard: string;
  interCollege: string;
  interAddress: string;
  interYear: string;
  interMaxMarks: string;
  interObtainedMarks: string;
  interPct: string;
  interPassType: string;
  interMedium: string;

  // CET / TS EAMCET 2023
  emcetType: string;
  emcetYear: string;
  emcetHt: string;
  emcetRank: number;
  emcetMarks: number;
  emcetCatRank: string;
  emcetMath: number;
  emcetPhys: number;
  emcetChem: number;
  emcetIpe: number;

  // JEE Main 2023 (NTA)
  jeeApp: string;
  jeePct: number;
  jeeAir: number;
  jeeCatRank: string;
  jeeMath: number;
  jeePhys: number;
  jeeChem: number;
  jeeSession: string;

  // JEE Advanced 2023 (IITs)
  jeeAdvRoll: string;
  jeeAdvAir: number;
  jeeAdvScore: number;
  jeeAdvP1: number;
  jeeAdvP2: number;
  jeeAdvMath: number;
  jeeAdvPhys: number;
  jeeAdvChem: number;
}
