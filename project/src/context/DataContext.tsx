import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  type ReactNode,
} from "react";
import { supabase, supabaseConfigured } from "@/lib/supabase";
import { useAuth } from "@/context/AuthContext";
import { useRealtimeSubscriptions } from "@/hooks/useRealtimeSubscriptions";
import {
  autoGradeSubmission,
  scoreResumeATS,
  getMentorSuggestions,
  getPlacementTips,
  summarizeStudyMaterial,
  computeAttendanceRisk,
  analyzeAcademicTrend,
  computeMenteeHealthScore,
  checkPlacementEligibility,
  type AutoGradeResult,
  type ATSResult,
  type MentorSuggestion,
  type PlacementTips,
  type AttendanceRiskReport,
  type TrendAnalysis,
  type HealthScore,
  type EligibilityResult,
} from "@/lib/ai";
import type {
  Subject,
  StudyMaterial,
  Assignment,
  Submission,
  PlacementDrive,
  Application,
  MentorshipLog,
  SemesterRecord,
  Profile,
  ClassSection,
  TimetableSlot,
  CIEMarks,
  DateAttendanceLog,
} from "@/types";

// ---------------------------------------------------------------------------
// Extracted from UniPulse HTML: Multi-class dataset with attendance & CIE
// ---------------------------------------------------------------------------
export const INITIAL_MULTI_CLASSES: ClassSection[] = [
  {
    id: "CLASS_CSE_A",
    code: "CSE-6A",
    name: "B.Tech CSE - Section A",
    dept: "Computer Science & Engineering",
    academicYear: "3rd Year (Sem VI)",
    venue: "Block 4 - Lecture Hall 201",
    coordinator: "Dr. Arvind Swaminathan",
    primaryCourse: "CS601: Distributed & Cloud Computing",
    totalCredits: 22,
    students: [
      { id: "A1", roll: "2303A51526", name: "Saiteja Ginne", email: "student@univ.edu", phone: "+91 98765 01526", attended: 38, total: 40, status: "P", marks: { mid1: 25, mid2: 25, quiz: 10, assignment: 10, lab: 25, total: 70 } },
      { id: "A2", roll: "2303A51501", name: "Aarav Sharma", email: "aarav.s@univ.edu", phone: "+91 98765 01001", attended: 35, total: 40, status: "P", marks: { mid1: 23, mid2: 24, quiz: 9, assignment: 10, lab: 24, total: 66 } },
      { id: "A3", roll: "2303A51502", name: "Ananya Iyer", email: "ananya.i@univ.edu", phone: "+91 98765 01002", attended: 39, total: 40, status: "P", marks: { mid1: 25, mid2: 24, quiz: 10, assignment: 10, lab: 25, total: 69 } },
      { id: "A4", roll: "2303A51503", name: "Devansh Patel", email: "devansh.p@univ.edu", phone: "+91 98765 01003", attended: 26, total: 40, status: "A", marks: { mid1: 17, mid2: 18, quiz: 7, assignment: 8, lab: 20, total: 50 } },
      { id: "A5", roll: "2303A51504", name: "Isha Malhotra", email: "isha.m@univ.edu", phone: "+91 98765 01004", attended: 37, total: 40, status: "P", marks: { mid1: 22, mid2: 23, quiz: 8, assignment: 9, lab: 23, total: 62 } },
      { id: "A6", roll: "2303A51505", name: "Mohit Verma", email: "mohit.v@univ.edu", phone: "+91 98765 01005", attended: 22, total: 40, status: "A", marks: { mid1: 14, mid2: 15, quiz: 6, assignment: 7, lab: 18, total: 44 } },
    ],
    courses: [
      {
        code: "CS601",
        title: "Distributed & Cloud Computing",
        faculty: "Dr. Arvind Swaminathan",
        attended: 38,
        total: 40,
        credits: 4,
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
        credits: 4,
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
        credits: 3,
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
        credits: 3,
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
        credits: 2,
        marks: { mid1: 25, mid2: 25, quiz: 10, assignment: 10, total: 70 },
        dateLogs: [
          { date: "2026-10-01", slot: "11:15 - 01:15 PM (Block Lab)", status: "Present", venue: "Systems Lab 3" },
          { date: "2026-09-24", slot: "11:15 - 01:15 PM (Block Lab)", status: "Present", venue: "Systems Lab 3" },
        ],
      },
    ],
    timetable: {
      Monday: [
        { time: "09:00 - 10:00 AM (Period 1)", code: "CS601", name: "Distributed Systems", venue: "LH-201", type: "Lecture", faculty: "Dr. Swaminathan" },
        { time: "10:00 - 11:00 AM (Period 2)", code: "CS602", name: "Transformer Models", venue: "LH-201", type: "Lecture", faculty: "Prof. Sundaram" },
        { time: "11:15 - 01:15 PM (Block Lab)", code: "CS605L", name: "DevOps & Cloud Lab", venue: "Systems Lab 3", type: "Practical", faculty: "Prof. Das" },
        { time: "02:00 - 03:00 PM (Period 4)", code: "CS604", name: "Compiler Design", venue: "LH-201", type: "Lecture", faculty: "Dr. Kulkarni" },
        { time: "03:00 - 04:00 PM (Period 5)", code: "CS603", name: "High-Performance Computing", venue: "LH-201", type: "Lecture", faculty: "Dr. Natarajan" },
      ],
      Tuesday: [
        { time: "09:00 - 10:00 AM (Period 1)", code: "CS604", name: "Compiler Design", venue: "LH-201", type: "Lecture", faculty: "Dr. Kulkarni" },
        { time: "10:00 - 11:00 AM (Period 2)", code: "CS601", name: "Distributed Systems", venue: "LH-201", type: "Lecture", faculty: "Dr. Swaminathan" },
        { time: "11:15 - 12:15 PM (Period 3)", code: "CS602", name: "Transformer Models", venue: "LH-201", type: "Lecture", faculty: "Prof. Sundaram" },
        { time: "02:00 - 03:00 PM (Period 4)", code: "CS603", name: "High-Performance Computing", venue: "LH-201", type: "Lecture", faculty: "Dr. Natarajan" },
        { time: "03:00 - 04:00 PM (Period 5)", code: "PROJ", name: "Capstone Major Review", venue: "Seminar Hall 1", type: "Review", faculty: "Committee" },
      ],
      Wednesday: [
        { time: "09:00 - 11:00 AM (Block Lab)", code: "CS601L", name: "Cloud Cluster Hardware Lab", venue: "Data Center 2", type: "Practical", faculty: "Dr. Swaminathan" },
        { time: "11:15 - 12:15 PM (Period 3)", code: "CS603", name: "High-Performance Computing", venue: "LH-201", type: "Lecture", faculty: "Dr. Natarajan" },
        { time: "02:00 - 03:00 PM (Period 4)", code: "CS601", name: "Distributed Systems", venue: "LH-201", type: "Lecture", faculty: "Dr. Swaminathan" },
        { time: "03:00 - 04:00 PM (Period 5)", code: "CS604", name: "Compiler Design", venue: "LH-201", type: "Lecture", faculty: "Dr. Kulkarni" },
      ],
      Thursday: [
        { time: "09:00 - 10:00 AM (Period 1)", code: "CS603", name: "High-Performance Computing", venue: "LH-201", type: "Lecture", faculty: "Dr. Natarajan" },
        { time: "10:00 - 11:00 AM (Period 2)", code: "CS604", name: "Compiler Design", venue: "LH-201", type: "Lecture", faculty: "Dr. Kulkarni" },
        { time: "11:15 - 12:15 PM (Period 3)", code: "CS602", name: "Transformer Models", venue: "LH-201", type: "Lecture", faculty: "Prof. Sundaram" },
        { time: "02:00 - 03:00 PM (Period 4)", code: "TUT", name: "Distributed Algorithms Tutorial", venue: "LH-201", type: "Lecture", faculty: "Dr. Swaminathan" },
        { time: "03:00 - 04:00 PM (Period 5)", code: "CS601", name: "Distributed Systems", venue: "LH-201", type: "Lecture", faculty: "Dr. Swaminathan" },
      ],
      Friday: [
        { time: "09:00 - 10:00 AM (Period 1)", code: "CS601", name: "Distributed Systems", venue: "LH-201", type: "Lecture", faculty: "Dr. Swaminathan" },
        { time: "10:00 - 11:00 AM (Period 2)", code: "CS603", name: "High-Performance Computing", venue: "LH-201", type: "Lecture", faculty: "Dr. Natarajan" },
        { time: "11:15 - 01:15 PM (Block Lab)", code: "SEM", name: "Colloquium on Edge AI", venue: "Auditorium 2", type: "Review", faculty: "Dr. Swaminathan" },
        { time: "02:00 - 03:00 PM (Period 4)", code: "CS602", name: "Transformer Models", venue: "LH-201", type: "Lecture", faculty: "Prof. Sundaram" },
        { time: "03:00 - 04:00 PM (Period 5)", code: "CS604", name: "Compiler Design", venue: "LH-201", type: "Lecture", faculty: "Dr. Kulkarni" },
      ],
    },
  },
  {
    id: "CLASS_CSE_B",
    code: "CSE-6B",
    name: "B.Tech CSE - Section B",
    dept: "Computer Science & Engineering",
    academicYear: "3rd Year (Sem VI)",
    venue: "Block 4 - Lecture Hall 202",
    coordinator: "Dr. Robert Zhang",
    primaryCourse: "CS603: High-Performance Computing",
    totalCredits: 22,
    students: [
      { id: "B1", roll: "2303A51601", name: "Karthik Varma", email: "karthik.v@univ.edu", phone: "+91 98765 02001", attended: 34, total: 38, status: "P", marks: { mid1: 22, mid2: 23, quiz: 9, assignment: 9, lab: 23, total: 63 } },
      { id: "B2", roll: "2303A51602", name: "Sneha Nambiar", email: "sneha.n@univ.edu", phone: "+91 98765 02002", attended: 37, total: 38, status: "P", marks: { mid1: 24, mid2: 25, quiz: 10, assignment: 10, lab: 25, total: 69 } },
    ],
    courses: [
      {
        code: "CS603",
        title: "High-Performance Computing",
        faculty: "Dr. Robert Zhang",
        attended: 34,
        total: 38,
        credits: 4,
        marks: { mid1: 22, mid2: 23, quiz: 9, assignment: 9, total: 63 },
        dateLogs: [{ date: "2026-10-01", slot: "09:00 - 10:00 AM (Period 1)", status: "Present", venue: "LH-202" }],
      },
    ],
    timetable: {
      Monday: [{ time: "09:00 - 10:00 AM (Period 1)", code: "CS603", name: "HPC", venue: "LH-202", type: "Lecture", faculty: "Dr. Zhang" }],
    },
  },
  {
    id: "CLASS_AIDS",
    code: "AIDS-6A",
    name: "B.Tech AI & Data Science",
    dept: "Artificial Intelligence & Data Science",
    academicYear: "3rd Year (Sem VI)",
    venue: "AI Research Block - Lab 3",
    coordinator: "Prof. Nambiar",
    primaryCourse: "AI602: Deep Reinforcement Learning",
    totalCredits: 22,
    students: [
      { id: "C1", roll: "2303D61701", name: "Rohan Deshmukh", email: "rohan.d@univ.edu", phone: "+91 98765 03001", attended: 30, total: 32, status: "P", marks: { mid1: 23, mid2: 24, quiz: 10, assignment: 9, lab: 23, total: 66 } },
      { id: "C2", roll: "2303D61702", name: "Tanvi Kulkarni", email: "tanvi.k@univ.edu", phone: "+91 98765 03002", attended: 31, total: 32, status: "P", marks: { mid1: 24, mid2: 25, quiz: 10, assignment: 10, lab: 25, total: 69 } },
    ],
    courses: [
      {
        code: "AI602",
        title: "Deep Reinforcement Learning",
        faculty: "Prof. Nambiar",
        attended: 30,
        total: 32,
        credits: 4,
        marks: { mid1: 23, mid2: 24, quiz: 10, assignment: 9, total: 66 },
        dateLogs: [{ date: "2026-10-01", slot: "09:00 - 10:00 AM (Period 1)", status: "Present", venue: "AI Lab 3" }],
      },
    ],
    timetable: {
      Monday: [{ time: "09:00 - 10:00 AM (Period 1)", code: "AI602", name: "Deep RL", venue: "AI Lab 3", type: "Lecture", faculty: "Prof. Nambiar" }],
    },
  },
  {
    id: "CLASS_ECE",
    code: "ECE-6A",
    name: "B.Tech ECE (Embedded & IoT)",
    dept: "Electronics & Communication",
    academicYear: "3rd Year (Sem VI)",
    venue: "Embedded Systems Lab 1",
    coordinator: "Dr. Rao",
    primaryCourse: "EC604: Microcontrollers & ARM Architecture",
    totalCredits: 22,
    students: [
      { id: "D1", roll: "2303E71801", name: "Vignesh Sundaram", email: "vignesh.s@univ.edu", phone: "+91 98765 04001", attended: 33, total: 35, status: "P", marks: { mid1: 23, mid2: 24, quiz: 9, assignment: 9, lab: 24, total: 65 } },
    ],
    courses: [
      {
        code: "EC604",
        title: "ARM Architecture",
        faculty: "Dr. Rao",
        attended: 33,
        total: 35,
        credits: 4,
        marks: { mid1: 23, mid2: 24, quiz: 9, assignment: 9, total: 65 },
        dateLogs: [{ date: "2026-10-01", slot: "09:00 - 10:00 AM (Period 1)", status: "Present", venue: "Embedded Lab" }],
      },
    ],
    timetable: {
      Monday: [{ time: "09:00 - 10:00 AM (Period 1)", code: "EC604", name: "ARM Architecture", venue: "Embedded Lab", type: "Lecture", faculty: "Dr. Rao" }],
    },
  },
];

export const FACULTY_MASTER_TIMETABLE: Record<string, TimetableSlot[]> = {
  Monday: [
    { time: "09:00 - 10:00 AM (Period 1)", code: "CS601", name: "Distributed & Cloud Computing (CSE-6A)", venue: "LH-201", type: "Lecture", role: "Instructor" },
    { time: "10:00 - 11:00 AM (Period 2)", code: "OFFICE", name: "Faculty Office Hours & Student Mentorship", venue: "Block 4 - Office 412", type: "Office Hours", role: "Consultation" },
    { time: "11:15 - 01:15 PM (Block Lab)", code: "CS601L", name: "Cloud Cluster Hardware Lab (CSE-6A)", venue: "Data Center 2", type: "Practical", role: "Lab Supervisor" },
    { time: "02:00 - 03:00 PM (Period 4)", code: "RES", name: "Distributed Systems Research Group Sync", venue: "AI Block - Conf Room B", type: "Research", role: "Lead" },
    { time: "03:00 - 04:00 PM (Period 5)", code: "CS603", name: "High-Performance Computing Guest Lecture", venue: "LH-202", type: "Guest Lecture", role: "Invited Speaker" },
  ],
  Tuesday: [
    { time: "09:00 - 10:00 AM (Period 1)", code: "PREP", name: "Lecture Preparation & Slides Design", venue: "Faculty Cabin 412", type: "Prep", role: "Individual" },
    { time: "10:00 - 11:00 AM (Period 2)", code: "CS601", name: "Distributed & Cloud Computing (CSE-6A)", venue: "LH-201", type: "Lecture", role: "Instructor" },
    { time: "11:15 - 12:15 PM (Period 3)", code: "OFFICE", name: "Open Office Hours for Project Doubts", venue: "Block 4 - Office 412", type: "Office Hours", role: "Consultation" },
    { time: "02:00 - 03:00 PM (Period 4)", code: "BOARD", name: "Department Academic Committee Review", venue: "Dean Boardroom", type: "Meeting", role: "Committee Member" },
    { time: "03:00 - 04:00 PM (Period 5)", code: "PROJ", name: "B.Tech Capstone Project Major Reviews", venue: "Seminar Hall 1", type: "Review", role: "Panel Chair" },
  ],
  Wednesday: [
    { time: "09:00 - 11:00 AM (Block Lab)", code: "CS601L", name: "Cloud Cluster Hardware Lab (CSE-6A)", venue: "Data Center 2", type: "Practical", role: "Lab Supervisor" },
    { time: "11:15 - 12:15 PM (Period 3)", code: "MENTOR", name: "Ph.D. Scholar Research Mentorship", venue: "Research Wing 3", type: "Mentorship", role: "Advisor" },
    { time: "02:00 - 03:00 PM (Period 4)", code: "CS601", name: "Distributed & Cloud Computing (CSE-6A)", venue: "LH-201", type: "Lecture", role: "Instructor" },
    { time: "03:00 - 04:00 PM (Period 5)", code: "EVAL", name: "Midterm Evaluation Script Grading", venue: "Faculty Cabin 412", type: "Grading", role: "Instructor" },
  ],
  Thursday: [
    { time: "09:00 - 10:00 AM (Period 1)", code: "CURR", name: "Curriculum Committee Meeting", venue: "Admin Block 2", type: "Meeting", role: "Member" },
    { time: "10:00 - 11:00 AM (Period 2)", code: "OFFICE", name: "Faculty Office Hours & Thesis Review", venue: "Block 4 - Office 412", type: "Office Hours", role: "Consultation" },
    { time: "11:15 - 12:15 PM (Period 3)", code: "PREP", name: "Advanced Cloud Architecture Lecture Prep", venue: "Faculty Cabin 412", type: "Prep", role: "Individual" },
    { time: "02:00 - 03:00 PM (Period 4)", code: "TUT", name: "Distributed Algorithms Tutorial (CSE-6A)", venue: "LH-201", type: "Lecture", role: "Instructor" },
    { time: "03:00 - 04:00 PM (Period 5)", code: "CS601", name: "Distributed & Cloud Computing (CSE-6A)", venue: "LH-201", type: "Lecture", role: "Instructor" },
  ],
  Friday: [
    { time: "09:00 - 10:00 AM (Period 1)", code: "CS601", name: "Distributed & Cloud Computing (CSE-6A)", venue: "LH-201", type: "Lecture", role: "Instructor" },
    { time: "10:00 - 11:00 AM (Period 2)", code: "OFFICE", name: "Final Office Hours of the Week", venue: "Block 4 - Office 412", type: "Office Hours", role: "Consultation" },
    { time: "11:15 - 01:15 PM (Block Lab)", code: "SEM", name: "Colloquium on Edge AI & Distributed Grids", venue: "Auditorium 2", type: "Review", role: "Session Chair" },
    { time: "02:00 - 03:00 PM (Period 4)", code: "DEPT", name: "Department Faculty Council", venue: "Conference Hall A", type: "Meeting", role: "Attendee" },
    { time: "03:00 - 04:00 PM (Period 5)", code: "ADMIN", name: "Weekly Administrative Submissions", venue: "Registrar Office", type: "Admin", role: "Head of CS" },
  ],
};

const DEFAULT_SUBJECTS: Subject[] = [
  {
    id: "sub-1",
    code: "CS601",
    name: "Distributed & Cloud Computing",
    credits: 4,
    faculty_name: "Dr. Arvind Swaminathan",
    semester: 6,
    syllabus_units: [
      { unit: "Unit I", title: "Distributed Architectures & Cloud Virtualization", topics: "Hypervisors, KVM, Docker Containers, Kubernetes Cluster Orchestration, Bare-metal vs IaaS" },
      { unit: "Unit II", title: "Distributed Storage & Consistency Models", topics: "CAP Theorem, PACELC, DynamoDB Quorums, Distributed Key-Value stores, Raft Consensus" },
      { unit: "Unit III", title: "Microservices & Fault-Tolerant Networks", topics: "Service Mesh, Envoy Gateway, Circuit Breakers, gRPC Protocols, Event-driven Kafka Brokers" },
      { unit: "Unit IV", title: "Serverless & Edge Computing", topics: "Function-as-a-Service, Cold Starts, State Synchronization, Edge CDN Workloads" },
      { unit: "Unit V", title: "Cloud Security & Multi-Cloud Resiliency", topics: "IAM Zero Trust, Envelope Encryption, KMS, Disaster Recovery & Multi-Region Failover" },
    ],
  },
  {
    id: "sub-2",
    code: "CS602",
    name: "Transformer Neural Networks & LLMs",
    credits: 4,
    faculty_name: "Prof. Meenakshi Sundaram",
    semester: 6,
    syllabus_units: [
      { unit: "Unit I", title: "Attention Mechanisms & Multi-Head Self-Attention", topics: "Scaled Dot-Product, Positional Encodings, Transformer Encoder-Decoder Architecture" },
      { unit: "Unit II", title: "Pretraining Paradigms (BERT & GPT)", topics: "Masked Language Modeling, Autoregressive Prediction, Byte-Pair Encodings" },
      { unit: "Unit III", title: "Fine-Tuning & Parameter Efficient Tuning", topics: "LoRA, QLoRA, Prefix Tuning, Adapters, RLHF & Direct Preference Optimization" },
      { unit: "Unit IV", title: "Efficient Transformers & Quantization", topics: "FlashAttention, KV Cache optimization, INT8/INT4 weight quantization, Speculative Decoding" },
      { unit: "Unit V", title: "Multimodal Transformers & Vision-Language", topics: "CLIP, Vision Transformers (ViT), Cross-Attention, Multimodal generative architectures" },
    ],
  },
  {
    id: "sub-3",
    code: "CS603",
    name: "High-Performance Computing (SIMD & CUDA)",
    credits: 3,
    faculty_name: "Dr. Mahesh Natarajan",
    semester: 6,
    syllabus_units: [
      { unit: "Unit I", title: "Parallel Architectures & Memory Models", topics: "SIMD, MIMD, Cache Coherency, NUMA, Multi-core CPU vs GPU memory hierarchies" },
      { unit: "Unit II", title: "CUDA Programming & GPU Kernels", topics: "Thread blocks, Warps, Shared memory tiling, Bank conflicts, Warp divergence" },
      { unit: "Unit III", title: "MPI & Distributed Message Passing", topics: "Point-to-point communication, Collectives, Deadlock prevention, Non-blocking I/O" },
      { unit: "Unit IV", title: "OpenMP Shared Memory Concurrency", topics: "Pragma directives, Work-sharing loops, Reductions, Task parallelism" },
      { unit: "Unit V", title: "Performance Profiling & Benchmarking", topics: "Amdahl's & Gustafson's Laws, Nsight Compute profiling, Roofline performance models" },
    ],
  },
  {
    id: "sub-4",
    code: "CS604",
    name: "Compiler Design & Vectorization",
    credits: 3,
    faculty_name: "Dr. Shailaja Kulkarni",
    semester: 6,
    syllabus_units: [
      { unit: "Unit I", title: "Lexical & Syntax Analysis", topics: "Regular Expressions, Finite Automata, Context-Free Grammars, LL(k) & LR(k) Parsing" },
      { unit: "Unit II", title: "Intermediate Representations (IR)", topics: "Abstract Syntax Trees (AST), Three-Address Code, Static Single Assignment (SSA)" },
      { unit: "Unit III", title: "Dataflow Analysis & Optimization", topics: "Control Flow Graphs, Dominators, Common Subexpression Elimination, Dead Code Elimination" },
      { unit: "Unit IV", title: "Loop Vectorization & Instruction Scheduling", topics: "Loop unrolling, Loop invariant code motion, AVX/NEON vector intrinsics" },
      { unit: "Unit V", title: "Register Allocation & Code Generation", topics: "Graph coloring register allocation, Spill cost optimization, Machine code emission" },
    ],
  },
  {
    id: "sub-5",
    code: "CS605L",
    name: "DevOps & Cloud Clusters Lab",
    credits: 2,
    faculty_name: "Prof. Vikram Das",
    semester: 6,
    syllabus_units: [
      { unit: "Unit I", title: "Containerization & Multi-Stage Builds", topics: "Dockerfile optimization, Container networking, Image security scanning" },
      { unit: "Unit II", title: "Kubernetes Orchestration & StatefulSets", topics: "Pods, Deployments, Services, ConfigMaps, Persistent Volume Claims" },
      { unit: "Unit III", title: "CI/CD Pipelines & Automation", topics: "GitHub Actions, Automated Testing, Canary Deployments, Helm chart packaging" },
      { unit: "Unit IV", title: "Cluster Observability & Monitoring", topics: "Prometheus metrics scraping, Grafana dashboards, Distributed OpenTelemetry tracing" },
      { unit: "Unit V", title: "Infrastructure as Code (IaC)", topics: "Terraform provisioning, Cloud resource lifecycle, GitOps with ArgoCD" },
    ],
  },
];

const DEFAULT_ASSIGNMENTS: Assignment[] = [
  {
    id: "asg-1",
    subject_code: "CS601",
    title: "Fault-Tolerant Raft Consensus Implementation",
    description: "Implement leader election, log replication, and heartbeat mechanisms in Go or C++ adhering to the Raft distributed consensus specification. Measure cluster failover recovery times.",
    attachment_name: "CS601_Lab_Assignment_1_Raft.pdf",
    attachment_url: "https://example.com/prompt.pdf",
    due_date: "2026-10-28",
    max_marks: 50,
    created_by: "FAC-902",
    created_at: new Date().toISOString(),
  },
  {
    id: "asg-2",
    subject_code: "CS605L",
    title: "Kubernetes High-Availability Microservices Deployment",
    description: "Design and deploy a 3-tier microservice architecture with Ingress routing, horizontal pod autoscalers, and persistent volume claims on Minikube / Kind clusters.",
    attachment_name: "DevOps_Lab_Assignment_2_K8s.pdf",
    attachment_url: "https://example.com/prompt2.pdf",
    due_date: "2026-10-31",
    max_marks: 50,
    created_by: "FAC-902",
    created_at: new Date().toISOString(),
  },
];

const DEFAULT_DRIVES: PlacementDrive[] = [
  {
    id: "drive-1",
    company: "Google India R&D",
    role: "Software Engineer - Systems",
    ctc: "₹ 32,00,000 / annum",
    location: "Bangalore / Hyderabad",
    min_cgpa: 8.5,
    deadline: "2026-10-15",
    description: "Looking for top-tier CS graduates with strong command over distributed algorithms, OS internals, and network programming.",
    created_at: new Date().toISOString(),
  },
  {
    id: "drive-2",
    company: "Microsoft IDC",
    role: "Cloud Infrastructure Developer",
    ctc: "₹ 28,50,000 / annum",
    location: "Hyderabad",
    min_cgpa: 8.0,
    deadline: "2026-10-10",
    description: "Work on Azure hyper-scale cloud virtualization clusters, storage planes, and low-latency API infrastructure.",
    created_at: new Date().toISOString(),
  },
  {
    id: "drive-3",
    company: "Goldman Sachs",
    role: "Engineering Analyst - Core Trading",
    ctc: "₹ 24,00,000 / annum",
    location: "Bengaluru",
    min_cgpa: 7.5,
    deadline: "2026-09-30",
    description: "Build low-latency high-frequency trading platforms with C++ and event-driven microservices.",
    created_at: new Date().toISOString(),
  },
];

const DEFAULT_STUDY_MATERIALS: StudyMaterial[] = [
  {
    id: "mat-1",
    subject_code: "CS601",
    unit: "Unit I & II",
    title: "Distributed Systems Architecture & CAP PACELC Theorem Notes",
    uploader_id: "FAC-902",
    uploader_name: "Dr. Arvind Swaminathan",
    file_url: null,
    ref_link: "https://cloud.google.com/architecture",
    file_size: "4.8 MB",
    format: "PDF",
    created_at: new Date().toISOString(),
    archived: false,
  },
  {
    id: "mat-2",
    subject_code: "CS602",
    unit: "Unit I",
    title: "Multi-Head Attention & Transformer Mathematical Derivations",
    uploader_id: "FAC-902",
    uploader_name: "Prof. Meenakshi Sundaram",
    file_url: null,
    ref_link: null,
    file_size: "3.2 MB",
    format: "PDF",
    created_at: new Date().toISOString(),
    archived: false,
  },
  {
    id: "mat-3",
    subject_code: "CS603",
    unit: "Unit II",
    title: "CUDA Memory Hierarchy & Kernel Tiling Optimization Guide",
    uploader_id: "FAC-902",
    uploader_name: "Dr. Mahesh Natarajan",
    file_url: null,
    ref_link: "https://docs.nvidia.com/cuda",
    file_size: "4.1 MB",
    format: "PDF",
    created_at: new Date().toISOString(),
    archived: false,
  },
];

const DEFAULT_MENTORSHIP_LOGS: MentorshipLog[] = [
  {
    id: "log-1",
    mentor_id: "FAC-902",
    student_id: "2303A51526",
    meeting_date: "2026-10-02",
    topic: "Capstone Project Architecture & Google Systems Placement Drive Review",
    remarks: "Saiteja is excelling in Distributed Computing (95% attendance, 70/70 internal). Recommended optimizing his resume ATS keywords with Kubernetes and container security.",
    action_items: [
      "Prepare system design mock for distributed key-value store",
      "Deploy Capstone Raft cluster onto Minikube lab environment",
      "Complete Google R&D preliminary technical round preparation",
    ],
    created_at: new Date().toISOString(),
  },
];

const DEFAULT_SUBMISSIONS: Submission[] = [
  {
    id: "sub-101",
    assignment_id: "asg-1",
    student_id: "2303A51526",
    file_url: "Saiteja_Ginne_Raft_Consensus_Lab.pdf",
    submitted_at: "2026-10-01T14:30:00Z",
    marks_obtained: 50,
    feedback: "Flawless Raft leader election and RPC heartbeat handling. Excellent benchmark test cases.",
    ai_graded: true,
    ai_confidence: 96,
  },
];

const DEFAULT_APPLICATIONS: Application[] = [
  {
    id: "app-101",
    drive_id: "drive-1",
    student_id: "2303A51526",
    resume_url: "Saiteja_Ginne_Resume_Cloud_Systems.pdf",
    status: "Shortlisted",
    applied_at: "2026-10-01T10:15:00Z",
  },
];

// ---------------------------------------------------------------------------
// Context shape
// ---------------------------------------------------------------------------
interface DataContextValue {
  // Raw data
  subjects: Subject[];
  studyMaterials: StudyMaterial[];
  assignments: Assignment[];
  submissions: Submission[];
  drives: PlacementDrive[];
  applications: Application[];
  mentorshipLogs: MentorshipLog[];
  loading: boolean;

  // Multi-class & UniPulse ERP state
  classes: ClassSection[];
  activeClass: ClassSection;
  facultyTimetable: Record<string, TimetableSlot[]>;
  recordClassAttendance: (
    classId: string,
    date: string,
    slot: string,
    roster: Array<{ roll: string; status: string }>
  ) => Promise<void>;
  updateStudentMarks: (
    classId: string,
    roll: string,
    marks: CIEMarks
  ) => Promise<void>;

  // Core CRUD
  loadData: () => Promise<void>;
  addStudyMaterial: (material: Partial<StudyMaterial>) => Promise<void>;
  removeStudyMaterial: (id: string) => Promise<void>;
  addAssignment: (assignment: Partial<Assignment>) => Promise<void>;
  submitAssignment: (assignmentId: string, fileName: string) => Promise<void>;
  gradeSubmission: (submissionId: string, marks: number, feedback: string) => Promise<void>;
  applyToDrive: (driveId: string, resumeUrl: string) => Promise<void>;
  addMentorshipLog: (log: Partial<MentorshipLog>) => Promise<void>;
  updateProfilePhone: (phone: string) => Promise<void>;
  markStudentAttendance: (roll: string, subjectCode: string, present: boolean) => Promise<void>;

  // Feature #2 — AI Auto-Grading
  aiGradeSubmission: (
    submissionId: string,
    assignmentId: string,
    submissionContent: string
  ) => Promise<AutoGradeResult>;
  aiGrading: Record<string, boolean>;

  // Feature #3 — ATS Resume Scoring
  runATSScoring: (resumeText: string, role?: string) => Promise<ATSResult>;
  atsResult: ATSResult | null;
  atsLoading: boolean;

  // Feature #5 — Eligibility Engine
  checkEligibility: (driveId: string) => EligibilityResult;

  // Feature #6 — Mentorship Health Score
  getMenteeHealth: (menteeRoll: string) => HealthScore;

  // Feature #7 — AI Mentorship Suggestions
  getAIMentorSuggestions: (
    studentName: string,
    cgpa: number,
    attendance: number,
    previousRemarks: string
  ) => Promise<MentorSuggestion>;
  mentorSuggestion: MentorSuggestion | null;
  mentorSuggestionLoading: boolean;

  // Feature #8 — Academic Performance Trend
  getAcademicTrend: (semesters: SemesterRecord[]) => TrendAnalysis;

  // Feature #9 — File Versioning (study materials)
  studyMaterialsArchive: StudyMaterial[];
  restoreArchivedMaterial: (id: string) => Promise<void>;

  // Feature #10 — Attendance Risk
  getAttendanceRisk: (attended: number, total: number) => AttendanceRiskReport;

  // AI extras
  getPlacementAITips: (driveId: string) => Promise<PlacementTips>;
  placementTips: Record<string, PlacementTips>;
  summarizeMaterial: (materialId: string, content: string) => Promise<string>;
  materialSummaries: Record<string, string>;
}

const DataContext = createContext<DataContextValue | null>(null);

export function DataProvider({ children }: { children: ReactNode }) {
  const { profile } = useAuth();

  // Load classes from localStorage or fallback to INITIAL_MULTI_CLASSES
  const [classes, setClasses] = useState<ClassSection[]>(() => {
    try {
      const stored = localStorage.getItem("unipulse_classes_data");
      if (stored) return JSON.parse(stored) as ClassSection[];
    } catch {
      // ignore
    }
    return INITIAL_MULTI_CLASSES;
  });

  const activeClass = classes[0] || INITIAL_MULTI_CLASSES[0];

  // Raw data state initialized with default seed data
  const [subjects, setSubjects] = useState<Subject[]>(DEFAULT_SUBJECTS);
  const [studyMaterials, setStudyMaterials] = useState<StudyMaterial[]>(DEFAULT_STUDY_MATERIALS);
  const [studyMaterialsArchive, setStudyMaterialsArchive] = useState<StudyMaterial[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>(() => {
    try {
      const stored = localStorage.getItem("unipulse_assignments");
      if (stored) return JSON.parse(stored) as Assignment[];
    } catch (e) { /* fallback on storage or parse error */ }
    return DEFAULT_ASSIGNMENTS;
  });
  const [submissions, setSubmissions] = useState<Submission[]>(() => {
    try {
      const stored = localStorage.getItem("unipulse_submissions");
      if (stored) {
        const parsed = JSON.parse(stored) as Submission[];
        if (parsed.length > 0) return parsed;
      }
    } catch (e) { /* fallback on storage or parse error */ }
    return DEFAULT_SUBMISSIONS;
  });
  const [drives, setDrives] = useState<PlacementDrive[]>(DEFAULT_DRIVES);
  const [applications, setApplications] = useState<Application[]>(DEFAULT_APPLICATIONS);
  const [mentorshipLogs, setMentorshipLogs] = useState<MentorshipLog[]>(DEFAULT_MENTORSHIP_LOGS);
  const [loading, setLoading] = useState(false);

  // AI state
  const [aiGrading, setAiGrading] = useState<Record<string, boolean>>({});
  const [atsResult, setAtsResult] = useState<ATSResult | null>(null);
  const [atsLoading, setAtsLoading] = useState(false);
  const [mentorSuggestion, setMentorSuggestion] = useState<MentorSuggestion | null>(null);
  const [mentorSuggestionLoading, setMentorSuggestionLoading] = useState(false);
  const [placementTips, setPlacementTips] = useState<Record<string, PlacementTips>>({});
  const [materialSummaries, setMaterialSummaries] = useState<Record<string, string>>({});

  // ---------------------------------------------------------------------------
  // Core data loading
  // ---------------------------------------------------------------------------
  const loadData = useCallback(async () => {
    if (!supabaseConfigured) {
      setLoading(false);
      return;
    }

    try {
      const [subjectsRes, materialsRes, assignmentsRes, drivesRes, archiveRes] = await Promise.all([
        supabase.from("subjects").select("*").order("code"),
        supabase.from("study_materials").select("*").eq("archived", false).order("created_at", { ascending: false }),
        supabase.from("assignments").select("*").order("created_at", { ascending: false }),
        supabase.from("placement_drives").select("*").order("created_at", { ascending: false }),
        supabase.from("study_materials").select("*").eq("archived", true).order("created_at", { ascending: false }),
      ]);

      if (subjectsRes.data && subjectsRes.data.length > 0) setSubjects(subjectsRes.data as Subject[]);
      if (materialsRes.data && materialsRes.data.length > 0) setStudyMaterials(materialsRes.data as StudyMaterial[]);
      if (archiveRes.data && archiveRes.data.length > 0) setStudyMaterialsArchive(archiveRes.data as StudyMaterial[]);
      if (assignmentsRes.data && assignmentsRes.data.length > 0) setAssignments(assignmentsRes.data as Assignment[]);
      if (drivesRes.data && drivesRes.data.length > 0) setDrives(drivesRes.data as PlacementDrive[]);

      const [submissionsRes, applicationsRes, mentorshipRes] = await Promise.all([
        supabase.from("submissions").select("*").order("submitted_at", { ascending: false }),
        supabase.from("applications").select("*").order("applied_at", { ascending: false }),
        supabase.from("mentorship_logs").select("*").order("created_at", { ascending: false }),
      ]);

      if (submissionsRes.data && submissionsRes.data.length > 0) setSubmissions(submissionsRes.data as Submission[]);
      if (applicationsRes.data && applicationsRes.data.length > 0) setApplications(applicationsRes.data as Application[]);
      if (mentorshipRes.data && mentorshipRes.data.length > 0) setMentorshipLogs(mentorshipRes.data as MentorshipLog[]);
    } catch (err) {
      console.warn("[DataContext] Supabase loadData fell back to pre-seeded dataset:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useRealtimeSubscriptions(loadData);

  // ---------------------------------------------------------------------------
  // Synchronized Class Attendance Marking (Faculty -> Student Portal sync)
  // ---------------------------------------------------------------------------
  const recordClassAttendance = useCallback(
    async (
      classId: string,
      date: string,
      slot: string,
      roster: Array<{ roll: string; status: string }>
    ) => {
      setClasses((prevClasses) => {
        const nextClasses = prevClasses.map((cls) => {
          if (cls.id !== classId) return cls;
          const updatedStudents = cls.students.map((st) => {
            const found = roster.find((r) => r.roll === st.roll);
            if (!found) return st;
            const wasPresent = found.status === "P" || found.status === "L";
            const newAttended = st.attended + (wasPresent ? 1 : 0);
            const newTotal = st.total + 1;
            return {
              ...st,
              status: found.status,
              attended: newAttended,
              total: newTotal,
            };
          });

          // Course matching
          const updatedCourses = cls.courses.map((crs) => {
            const saitejaStatus = roster.find((r) => r.roll === "2303A51526")?.status || "P";
            const isP = saitejaStatus === "P" || saitejaStatus === "L";
            const newLogs: DateAttendanceLog[] = [
              { date, slot, status: saitejaStatus === "P" ? "Present" : saitejaStatus === "A" ? "Absent" : "Late", venue: cls.venue },
              ...crs.dateLogs.filter((l) => !(l.date === date && l.slot === slot)),
            ];
            return {
              ...crs,
              attended: crs.attended + (isP ? 1 : 0),
              total: crs.total + 1,
              dateLogs: newLogs,
            };
          });

          return { ...cls, students: updatedStudents, courses: updatedCourses };
        });

        try {
          localStorage.setItem("unipulse_classes_data", JSON.stringify(nextClasses));
        } catch (e) { /* fallback on storage or parse error */ }
        return nextClasses;
      });

      // Synchronize Saiteja Ginne (2303A51526) in localStorage & profile
      const saitejaEntry = roster.find((r) => r.roll === "2303A51526");
      if (saitejaEntry) {
        const isPres = saitejaEntry.status === "P" || saitejaEntry.status === "L";
        try {
          localStorage.setItem("unipulse_student_today_status", saitejaEntry.status);
          const storedProfileStr = localStorage.getItem("smart_campus_erp_profile");
          if (storedProfileStr) {
            const parsedProfile = JSON.parse(storedProfileStr) as Profile;
            if (parsedProfile.student_data?.subjectAttendance) {
              const updatedAtt = parsedProfile.student_data.subjectAttendance.map((sub) => {
                if (sub.code === "CS601") {
                  return {
                    ...sub,
                    attended: sub.attended + (isPres ? 1 : 0),
                    total: sub.total + 1,
                    dateLogs: [
                      { date, slot, status: saitejaEntry.status === "P" ? "Present" : saitejaEntry.status === "A" ? "Absent" : "Late", venue: "LH-201" },
                      ...(sub.dateLogs || []).filter((l) => !(l.date === date && l.slot === slot)),
                    ],
                  };
                }
                return sub;
              });
              parsedProfile.student_data.subjectAttendance = updatedAtt;
              parsedProfile.student_data.lastSyncedAt = new Date().toISOString();
              localStorage.setItem("smart_campus_erp_profile", JSON.stringify(parsedProfile));
            }
          }
        } catch (e) { /* fallback on storage or parse error */ }
      }
    },
    []
  );

  // ---------------------------------------------------------------------------
  // Synchronized CIE Marks Update (Faculty -> Student Portal sync)
  // ---------------------------------------------------------------------------
  const updateStudentMarks = useCallback(
    async (classId: string, roll: string, marks: CIEMarks) => {
      setClasses((prevClasses) => {
        const next = prevClasses.map((cls) => {
          if (cls.id !== classId) return cls;
          const updatedStudents = cls.students.map((st) =>
            st.roll === roll ? { ...st, marks: { ...marks, total: marks.mid1 + marks.mid2 + marks.quiz + marks.assignment } } : st
          );
          return { ...cls, students: updatedStudents };
        });
        try {
          localStorage.setItem("unipulse_classes_data", JSON.stringify(next));
        } catch (e) { /* fallback on storage or parse error */ }
        return next;
      });

      // Synchronize in student profile
      if (roll === "2303A51526") {
        try {
          const storedProfileStr = localStorage.getItem("smart_campus_erp_profile");
          if (storedProfileStr) {
            const parsedProfile = JSON.parse(storedProfileStr) as Profile;
            if (parsedProfile.student_data?.subjectAttendance) {
              parsedProfile.student_data.subjectAttendance = parsedProfile.student_data.subjectAttendance.map((sub) => {
                if (sub.code === "CS601") {
                  return {
                    ...sub,
                    mid1Marks: marks.mid1,
                    mid2Marks: marks.mid2,
                    quizMarks: marks.quiz,
                    assignmentMarks: marks.assignment,
                    internalTotal: marks.mid1 + marks.mid2 + marks.quiz + marks.assignment,
                    marks: { ...marks, total: marks.mid1 + marks.mid2 + marks.quiz + marks.assignment },
                  };
                }
                return sub;
              });
              localStorage.setItem("smart_campus_erp_profile", JSON.stringify(parsedProfile));
            }
          }
        } catch (e) { /* fallback on storage or parse error */ }
      }
    },
    []
  );

  // ---------------------------------------------------------------------------
  // CRUD: Study Materials
  // ---------------------------------------------------------------------------
  const addStudyMaterial = useCallback(
    async (material: Partial<StudyMaterial>) => {
      if (supabaseConfigured) {
        try {
          if (material.subject_code && material.unit) {
            await supabase
              .from("study_materials")
              .update({ archived: true } as Record<string, unknown>)
              .eq("subject_code", material.subject_code)
              .eq("unit", material.unit)
              .eq("archived", false);
          }

          const { data, error } = await supabase
            .from("study_materials")
            .insert({ ...material, archived: false })
            .select()
            .single();
          if (!error && data) {
            setStudyMaterials((prev) => [data as StudyMaterial, ...prev]);
            return;
          }
        } catch (e) { /* fallback on storage or parse error */ }
      }

      const newMat: StudyMaterial = {
        id: `mat-${Date.now()}`,
        subject_code: material.subject_code || "CS601",
        unit: material.unit || "Unit I",
        title: material.title || "Lecture Notes",
        uploader_id: material.uploader_id || null,
        uploader_name: material.uploader_name || "Faculty",
        file_url: material.file_url || null,
        ref_link: material.ref_link || null,
        file_size: material.file_size || "3.5 MB",
        format: material.format || "PDF",
        created_at: new Date().toISOString(),
        archived: false,
      };
      setStudyMaterials((prev) => [newMat, ...prev]);
    },
    []
  );

  const removeStudyMaterial = useCallback(async (id: string) => {
    if (supabaseConfigured) {
      try {
        await supabase
          .from("study_materials")
          .update({ archived: true } as Record<string, unknown>)
          .eq("id", id);
      } catch (e) { /* fallback on storage or parse error */ }
    }
    setStudyMaterials((prev) => prev.filter((m) => m.id !== id));
  }, []);

  const restoreArchivedMaterial = useCallback(async (id: string) => {
    if (supabaseConfigured) {
      try {
        const { data } = await supabase
          .from("study_materials")
          .update({ archived: false } as Record<string, unknown>)
          .eq("id", id)
          .select()
          .single();
        if (data) {
          setStudyMaterialsArchive((prev) => prev.filter((m) => m.id !== id));
          setStudyMaterials((prev) => [data as StudyMaterial, ...prev]);
          return;
        }
      } catch (e) { /* fallback on storage or parse error */ }
    }
    setStudyMaterialsArchive((prev) => {
      const target = prev.find((m) => m.id !== id);
      if (target) setStudyMaterials((p) => [{ ...target, archived: false }, ...p]);
      return prev.filter((m) => m.id !== id);
    });
  }, []);

  // ---------------------------------------------------------------------------
  // CRUD: Assignments
  // ---------------------------------------------------------------------------
  const addAssignment = useCallback(async (assignment: Partial<Assignment>) => {
    if (supabaseConfigured) {
      try {
        const { data, error } = await supabase
          .from("assignments")
          .insert(assignment)
          .select()
          .single();
        if (!error && data) {
          setAssignments((prev) => {
            const next = [data as Assignment, ...prev];
            try { localStorage.setItem("unipulse_assignments", JSON.stringify(next)); } catch (e) { /* fallback on storage or parse error */ }
            return next;
          });
          return;
        }
      } catch (e) { /* fallback on storage or parse error */ }
    }

    const newAsg: Assignment = {
      id: `asg-${Date.now()}`,
      subject_code: assignment.subject_code || "CS601",
      title: assignment.title || "New Assignment",
      description: assignment.description || "",
      attachment_url: assignment.attachment_url || null,
      attachment_name: assignment.attachment_name || null,
      due_date: assignment.due_date || new Date().toISOString().split("T")[0],
      max_marks: assignment.max_marks || 50,
      created_by: assignment.created_by || null,
      created_at: new Date().toISOString(),
    };
    setAssignments((prev) => {
      const next = [newAsg, ...prev];
      try {
        localStorage.setItem("unipulse_assignments", JSON.stringify(next));
      } catch (e) { /* fallback on storage or parse error */ }
      return next;
    });
  }, []);

  const submitAssignment = useCallback(
    async (assignmentId: string, fileName: string) => {
      if (!profile) return;
      const studentRoll = profile.institution_id || "2303A51526";
      const studentName = profile.full_name || "Saiteja Ginne";
      const studentId = profile.id || studentRoll;

      setSubmissions((prev) => {
        const existingIndex = prev.findIndex(
          (s) =>
            s.assignment_id === assignmentId &&
            (s.student_id === profile.id ||
              s.student_id === studentRoll ||
              s.student_roll === studentRoll)
        );

        let next: Submission[];
        if (existingIndex >= 0) {
          next = [...prev];
          next[existingIndex] = {
            ...next[existingIndex],
            student_name: studentName,
            student_roll: studentRoll,
            file_url: fileName,
            submitted_at: new Date().toISOString(),
            marks_obtained: null,
            feedback: null,
            ai_graded: false,
          };
        } else {
          const newSub: Submission = {
            id: `sub-${Date.now()}`,
            assignment_id: assignmentId,
            student_id: studentId,
            student_name: studentName,
            student_roll: studentRoll,
            file_url: fileName,
            submitted_at: new Date().toISOString(),
            marks_obtained: null,
            feedback: null,
            ai_graded: false,
          };
          next = [newSub, ...prev];
        }

        try {
          localStorage.setItem("unipulse_submissions", JSON.stringify(next));
        } catch (e) { /* fallback on storage or parse error */ }
        return next;
      });

      if (supabaseConfigured) {
        try {
          await supabase.from("submissions").insert({
            assignment_id: assignmentId,
            student_id: profile.id,
            file_url: fileName,
          });
        } catch (e) { /* fallback on storage or parse error */ }
      }
    },
    [profile]
  );

  const gradeSubmission = useCallback(
    async (submissionId: string, marks: number, feedback: string) => {
      setSubmissions((prev) => {
        const next = prev.map((s) =>
          s.id === submissionId ? { ...s, marks_obtained: marks, feedback } : s
        );
        try {
          localStorage.setItem("unipulse_submissions", JSON.stringify(next));
        } catch (e) { /* fallback on storage or parse error */ }
        return next;
      });

      if (supabaseConfigured) {
        try {
          await supabase
            .from("submissions")
            .update({ marks_obtained: marks, feedback })
            .eq("id", submissionId);
        } catch (e) { /* fallback on storage or parse error */ }
      }
    },
    []
  );

  // ---------------------------------------------------------------------------
  // CRUD: Placement Applications
  // ---------------------------------------------------------------------------
  const applyToDrive = useCallback(
    async (driveId: string, resumeUrl: string) => {
      if (!profile) return;
      if (supabaseConfigured) {
        try {
          const { data, error } = await supabase
            .from("applications")
            .insert({
              drive_id: driveId,
              student_id: profile.id,
              resume_url: resumeUrl,
              status: "Applied",
            })
            .select()
            .single();
          if (!error && data) {
            setApplications((prev) => [data as Application, ...prev]);
            return;
          }
        } catch (e) { /* fallback on storage or parse error */ }
      }

      const newApp: Application = {
        id: `app-${Date.now()}`,
        drive_id: driveId,
        student_id: profile.id,
        resume_url: resumeUrl,
        status: "Applied",
        applied_at: new Date().toISOString(),
      };
      setApplications((prev) => [newApp, ...prev]);
    },
    [profile]
  );

  // ---------------------------------------------------------------------------
  // CRUD: Mentorship Logs
  // ---------------------------------------------------------------------------
  const addMentorshipLog = useCallback(async (log: Partial<MentorshipLog>) => {
    if (supabaseConfigured) {
      try {
        const { data, error } = await supabase
          .from("mentorship_logs")
          .insert(log)
          .select()
          .single();
        if (!error && data) {
          setMentorshipLogs((prev) => [data as MentorshipLog, ...prev]);
          return;
        }
      } catch (e) { /* fallback on storage or parse error */ }
    }

    const newLog: MentorshipLog = {
      id: `log-${Date.now()}`,
      mentor_id: log.mentor_id || "FAC-902",
      student_id: log.student_id || "2303A51526",
      meeting_date: log.meeting_date || new Date().toISOString().split("T")[0],
      topic: log.topic || "Counseling Session",
      remarks: log.remarks || "",
      action_items: log.action_items || [],
      created_at: new Date().toISOString(),
    };
    setMentorshipLogs((prev) => [newLog, ...prev]);
  }, []);

  // ---------------------------------------------------------------------------
  // CRUD: Profile Phone
  // ---------------------------------------------------------------------------
  const updateProfilePhone = useCallback(
    async (phone: string) => {
      if (!profile) return;
      if (supabaseConfigured) {
        try {
          await supabase.from("profiles").update({ phone }).eq("id", profile.id);
        } catch (e) { /* fallback on storage or parse error */ }
      }
    },
    [profile]
  );

  // ---------------------------------------------------------------------------
  // Mark Student Attendance
  // ---------------------------------------------------------------------------
  const markStudentAttendance = useCallback(
    async (roll: string, subjectCode: string, present: boolean) => {
      if (supabaseConfigured) {
        try {
          const { data: student } = await supabase
            .from("profiles")
            .select("*")
            .eq("institution_id", roll)
            .eq("role", "student")
            .maybeSingle();

          if (student) {
            const typedStudent = student as Profile;
            const currentAttendance = typedStudent.student_data?.subjectAttendance ?? [];
            const nextAttendance = currentAttendance.map((item) =>
              item.code === subjectCode
                ? { ...item, total: item.total + 1, attended: item.attended + (present ? 1 : 0) }
                : item
            );

            if (!nextAttendance.some((item) => item.code === subjectCode)) {
              nextAttendance.push({
                code: subjectCode,
                attended: present ? 1 : 0,
                total: 1,
                mid1Marks: 20,
                mid2Marks: 20,
                internalTotal: 50,
              });
            }

            const nextStudentData = {
              ...(typedStudent.student_data ?? {}),
              subjectAttendance: nextAttendance,
              lastSyncedAt: new Date().toISOString(),
            };

            await supabase
              .from("profiles")
              .update({ student_data: nextStudentData })
              .eq("id", typedStudent.id);
          }
        } catch (e) { /* fallback on storage or parse error */ }
      }
    },
    []
  );

  // ---------------------------------------------------------------------------
  // Feature #2 — AI Auto-Grading
  // ---------------------------------------------------------------------------
  const aiGradeSubmission = useCallback(
    async (
      submissionId: string,
      assignmentId: string,
      submissionContent: string
    ): Promise<AutoGradeResult> => {
      const assignment = assignments.find((a) => a.id === assignmentId);
      if (!assignment) throw new Error("Assignment not found");

      setAiGrading((prev) => ({ ...prev, [submissionId]: true }));
      try {
        const result = await autoGradeSubmission(
          assignment.title,
          assignment.description ?? "",
          assignment.max_marks,
          submissionContent
        );
        await gradeSubmission(
          submissionId,
          result.marks,
          `[AI Graded] ${result.feedback}\n\nStrengths: ${result.strengths.join(", ")}\nImprovements: ${result.improvements.join(", ")}`
        );
        return result;
      } finally {
        setAiGrading((prev) => ({ ...prev, [submissionId]: false }));
      }
    },
    [assignments, gradeSubmission]
  );

  // ---------------------------------------------------------------------------
  // Feature #3 — ATS Resume Scoring
  // ---------------------------------------------------------------------------
  const runATSScoring = useCallback(
    async (resumeText: string, role?: string): Promise<ATSResult> => {
      setAtsLoading(true);
      try {
        const result = await scoreResumeATS(
          resumeText,
          role ?? "Software Engineer",
          profile?.student_data?.skills ?? []
        );
        setAtsResult(result);
        if (profile && supabaseConfigured) {
          try {
            await supabase
              .from("profiles")
              .update({
                student_data: {
                  ...profile.student_data,
                  resumeAtsScore: result.score,
                },
              })
              .eq("id", profile.id);
          } catch (e) { /* fallback on storage or parse error */ }
        }
        return result;
      } finally {
        setAtsLoading(false);
      }
    },
    [profile]
  );

  // ---------------------------------------------------------------------------
  // Feature #5 — Eligibility Engine
  // ---------------------------------------------------------------------------
  const checkEligibility = useCallback(
    (driveId: string): EligibilityResult => {
      const drive = drives.find((d) => d.id === driveId);
      if (!drive)
        return { eligible: false, reason: "Drive not found", missingRequirements: [] };

      const cgpa = profile?.student_data?.cgpa ?? 9.18;
      const subjectAttendance = profile?.student_data?.subjectAttendance ?? [];
      const attendance =
        subjectAttendance.reduce(
          (sum, s) => sum + (s.total > 0 ? (s.attended / s.total) * 100 : 100),
          0
        ) / (subjectAttendance.length || 1) || 91.2;

      return checkPlacementEligibility(cgpa, attendance, drive.min_cgpa);
    },
    [drives, profile]
  );

  // ---------------------------------------------------------------------------
  // Feature #6 — Mentorship Health Score
  // ---------------------------------------------------------------------------
  const getMenteeHealth = useCallback(
    (menteeRoll: string): HealthScore => {
      const mentees = profile?.faculty_data?.mentees ?? [];
      const mentee = mentees.find((m) => m.roll === menteeRoll);
      if (!mentee)
        return computeMenteeHealthScore(95, 9.18, 3, 95);

      const logsForMentee = mentorshipLogs.filter(
        (l) => l.student_id === menteeRoll
      ).length;

      const dir = profile?.faculty_data?.studentDirectory ?? [];
      const dirEntry = dir.find((d) => d.roll === menteeRoll);
      const asgRate = dirEntry
        ? parseInt(dirEntry.asgSubmitted.split("/")[0]) /
          Math.max(parseInt(dirEntry.asgSubmitted.split("/")[1] || "1"), 1) * 100
        : 90;

      return computeMenteeHealthScore(
        mentee.attendance,
        mentee.cgpa,
        logsForMentee,
        asgRate
      );
    },
    [profile, mentorshipLogs]
  );

  // ---------------------------------------------------------------------------
  // Feature #7 — AI Mentorship Suggestions
  // ---------------------------------------------------------------------------
  const getAIMentorSuggestions = useCallback(
    async (
      studentName: string,
      cgpa: number,
      attendance: number,
      previousRemarks: string
    ): Promise<MentorSuggestion> => {
      setMentorSuggestionLoading(true);
      try {
        const result = await getMentorSuggestions(
          studentName,
          cgpa,
          attendance,
          previousRemarks
        );
        setMentorSuggestion(result);
        return result;
      } finally {
        setMentorSuggestionLoading(false);
      }
    },
    []
  );

  // ---------------------------------------------------------------------------
  // Feature #8 — Academic Performance Trend
  // ---------------------------------------------------------------------------
  const getAcademicTrend = useCallback(
    (semesters: SemesterRecord[]): TrendAnalysis => analyzeAcademicTrend(semesters),
    []
  );

  // ---------------------------------------------------------------------------
  // Feature #10 — Attendance Risk
  // ---------------------------------------------------------------------------
  const getAttendanceRisk = useCallback(
    (attended: number, total: number): AttendanceRiskReport =>
      computeAttendanceRisk(attended, total),
    []
  );

  // ---------------------------------------------------------------------------
  // AI Extra — Placement Tips
  // ---------------------------------------------------------------------------
  const getPlacementAITips = useCallback(
    async (driveId: string): Promise<PlacementTips> => {
      if (placementTips[driveId]) return placementTips[driveId];
      const drive = drives.find((d) => d.id === driveId);
      if (!drive) throw new Error("Drive not found");

      const tips = await getPlacementTips(
        drive.company,
        drive.role ?? "Software Engineer",
        profile?.student_data?.cgpa ?? 9.18,
        profile?.student_data?.skills ?? []
      );
      setPlacementTips((prev) => ({ ...prev, [driveId]: tips }));
      return tips;
    },
    [drives, placementTips, profile]
  );

  // ---------------------------------------------------------------------------
  // AI Extra — Study Material Summarizer
  // ---------------------------------------------------------------------------
  const summarizeMaterial = useCallback(
    async (materialId: string, content: string): Promise<string> => {
      if (materialSummaries[materialId]) return materialSummaries[materialId];
      const material = studyMaterials.find((m) => m.id === materialId);
      const summary = await summarizeStudyMaterial(material?.title ?? "Study Material", content);
      setMaterialSummaries((prev) => ({ ...prev, [materialId]: summary }));
      return summary;
    },
    [materialSummaries, studyMaterials]
  );

  // ---------------------------------------------------------------------------
  // Provider
  // ---------------------------------------------------------------------------
  return (
    <DataContext.Provider
      value={{
        subjects,
        studyMaterials,
        assignments,
        submissions,
        drives,
        applications,
        mentorshipLogs,
        loading,
        classes,
        activeClass,
        facultyTimetable: FACULTY_MASTER_TIMETABLE,
        recordClassAttendance,
        updateStudentMarks,
        loadData,
        addStudyMaterial,
        removeStudyMaterial,
        addAssignment,
        submitAssignment,
        gradeSubmission,
        applyToDrive,
        addMentorshipLog,
        updateProfilePhone,
        markStudentAttendance,
        aiGradeSubmission,
        aiGrading,
        runATSScoring,
        atsResult,
        atsLoading,
        checkEligibility,
        getMenteeHealth,
        getAIMentorSuggestions,
        mentorSuggestion,
        mentorSuggestionLoading,
        getAcademicTrend,
        studyMaterialsArchive,
        restoreArchivedMaterial,
        getAttendanceRisk,
        getPlacementAITips,
        placementTips,
        summarizeMaterial,
        materialSummaries,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error("useData must be used within DataProvider");
  return ctx;
}
