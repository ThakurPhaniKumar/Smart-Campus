// ==============================================================================
// SMART CAMPUS ERP — SMART ASSIGNMENT & ASSESSMENT SERVICE
// ==============================================================================

import { fileStorageService } from './fileStorageService.ts';
import type {
  AssignmentItem,
  SubmissionItem,
  SubmissionFile,
  AssignmentEvaluation,
  AssignmentAttachment,
  StudentAssignmentKPIs,
  FacultyAssignmentKPIs,
  AssignmentCalendarEvent,
  CourseSubjectInfo,
  StudentAssignmentStatus,
  LetterGrade,
  AssignmentType,
  AssignmentPublishStatus,
} from '@/types/assignment.types';

const STORAGE_KEYS = {
  ASSIGNMENTS: 'smart_campus_assignments_v2',
  SUBMISSIONS: 'smart_campus_submissions_v2',
  AUDIT: 'smart_campus_assignment_audit_v2',
};

// Master Subjects Directory for Allocation & Filtering
export const MASTER_SUBJECTS: CourseSubjectInfo[] = [
  {
    code: 'CS601',
    name: 'Distributed & Cloud Computing Architecture',
    department: 'Computer Science & Engineering',
    semester: 6,
    academicYear: '2026-2027',
    credits: 4,
    facultyName: 'Dr. K. Srinivas Rao',
    sections: ['A', 'B', 'C'],
  },
  {
    code: 'CS602',
    name: 'Transformers, LLMs & Foundation Models',
    department: 'Computer Science & Engineering',
    semester: 6,
    academicYear: '2026-2027',
    credits: 4,
    facultyName: 'Prof. Ananya Sen',
    sections: ['A', 'B'],
  },
  {
    code: 'CS603',
    name: 'High Performance Parallel Computing (HPC)',
    department: 'Computer Science & Engineering',
    semester: 6,
    academicYear: '2026-2027',
    credits: 3,
    facultyName: 'Dr. Arvind Swaminathan',
    sections: ['A', 'B', 'C'],
  },
  {
    code: 'CS604',
    name: 'Advanced Compiler Design & Optimization',
    department: 'Computer Science & Engineering',
    semester: 6,
    academicYear: '2026-2027',
    credits: 3,
    facultyName: 'Prof. Meenakshi Sundaram',
    sections: ['A', 'B'],
  },
  {
    code: 'CS605L',
    name: 'Cloud Infrastructure & DevOps Practicum',
    department: 'Computer Science & Engineering',
    semester: 6,
    academicYear: '2026-2027',
    credits: 2,
    facultyName: 'Dr. K. Srinivas Rao',
    sections: ['A', 'B', 'C'],
  },
  {
    code: 'CS501',
    name: 'Operating Systems & Virtualization Architecture',
    department: 'Computer Science & Engineering',
    semester: 5,
    academicYear: '2026-2027',
    credits: 4,
    facultyName: 'Dr. Arvind Swaminathan',
    sections: ['A', 'B', 'C'],
  },
];

// Master Demo Student Roster for Class Allocations
export const DEMO_STUDENT_ROSTER = [
  { id: 'SC20260042', name: 'Alex Rivera', roll: '2023CS042', email: 'alex.rivera@smartcampus.edu', section: 'A', department: 'Computer Science & Engineering', semester: 6 },
  { id: 'SC20260001', name: 'Priya Sharma', roll: '2023CS001', email: 'priya.sharma@smartcampus.edu', section: 'A', department: 'Computer Science & Engineering', semester: 6 },
  { id: 'SC20260012', name: 'Rahul Verma', roll: '2023CS012', email: 'rahul.verma@smartcampus.edu', section: 'A', department: 'Computer Science & Engineering', semester: 6 },
  { id: 'SC20260023', name: 'Ananya Iyer', roll: '2023CS023', email: 'ananya.iyer@smartcampus.edu', section: 'B', department: 'Computer Science & Engineering', semester: 6 },
  { id: 'SC20260034', name: 'Vikram Patel', roll: '2023CS034', email: 'vikram.patel@smartcampus.edu', section: 'B', department: 'Computer Science & Engineering', semester: 6 },
  { id: 'SC20260055', name: 'Sneha Kulkarni', roll: '2023CS055', email: 'sneha.kulkarni@smartcampus.edu', section: 'C', department: 'Computer Science & Engineering', semester: 6 },
  { id: 'SC20260067', name: 'Rohan Gupta', roll: '2023CS067', email: 'rohan.gupta@smartcampus.edu', section: 'A', department: 'Computer Science & Engineering', semester: 6 },
  { id: 'SC20260078', name: 'Kavita Nair', roll: '2023CS078', email: 'kavita.nair@smartcampus.edu', section: 'B', department: 'Computer Science & Engineering', semester: 6 },
];

function calculateLetterGrade(percent: number): LetterGrade {
  if (percent >= 90) return 'A+';
  if (percent >= 80) return 'A';
  if (percent >= 70) return 'B+';
  if (percent >= 60) return 'B';
  if (percent >= 50) return 'C';
  if (percent >= 40) return 'D';
  return 'F';
}

function formatRemainingTime(dueDateStr: string): { formatted: string; isOverdue: boolean } {
  const now = new Date().getTime();
  const due = new Date(dueDateStr).getTime();
  const diffMs = due - now;

  if (diffMs < 0) {
    const overdueMs = Math.abs(diffMs);
    const hours = Math.floor(overdueMs / (1000 * 60 * 60));
    const days = Math.floor(hours / 24);
    if (days > 0) return { formatted: `Overdue by ${days}d ${hours % 24}h`, isOverdue: true };
    return { formatted: `Overdue by ${hours} hours`, isOverdue: true };
  }

  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  const days = Math.floor(hours / 24);
  const remainingHours = hours % 24;

  if (days > 0) {
    return { formatted: `${days}d ${remainingHours}h remaining`, isOverdue: false };
  }
  if (hours > 0) {
    return { formatted: `${hours} hours remaining`, isOverdue: false };
  }
  const minutes = Math.floor(diffMs / (1000 * 60));
  return { formatted: `${Math.max(1, minutes)} mins remaining`, isOverdue: false };
}

// Initial Seed Assignments
const SEED_ASSIGNMENTS: AssignmentItem[] = [
  {
    id: 'asg-cs601-01',
    assignmentCode: 'ASG-CS601-01',
    title: 'Raft Distributed Consensus & Leader Election Engine',
    description: 'Implement a resilient distributed leader election and log replication module using Raft protocol semantics with heartbeat mechanisms and network partition handling.',
    instructions: `1. Implement the Raft state machine (Leader, Candidate, Follower) with randomized election timers (150ms-300ms).
2. Implement RequestVote and AppendEntries RPC message handlers.
3. Simulate a 5-node cluster and inject at least two simulated network partitions.
4. Verify safety property: only one leader is elected per term, and committed log entries remain durable.
5. Provide a test suite demonstrating log consistency across all non-faulty nodes.`,
    type: 'Programming Assignment',
    subjectCode: 'CS601',
    subjectName: 'Distributed & Cloud Computing Architecture',
    department: 'Computer Science & Engineering',
    unitNumber: 'Unit II',
    topic: 'Distributed Consensus & Fault-Tolerant State Machines',
    academicYear: '2026-2027',
    semester: 6,
    maxMarks: 50,
    assignedDate: new Date(Date.now() - 6 * 86400000).toISOString(),
    dueDate: new Date(Date.now() + 3 * 86400000).toISOString(),
    allowLateSubmission: true,
    lateSubmissionPenaltyPercent: 5,
    maxSubmissions: 3,
    allowMultipleFiles: true,
    acceptedFileTypes: '.pdf,.zip,.py,.go,.java,.tar.gz',
    maxFileSizeMb: 35,
    isGroupAssignment: false,
    enablePlagiarismCheck: true,
    publishEvaluationImmediately: false,
    status: 'published',
    facultyId: 'FAC-01',
    facultyName: 'Dr. K. Srinivas Rao',
    facultyDepartment: 'Computer Science & Engineering',
    recipients: {
      targetType: 'all',
      departments: ['Computer Science & Engineering'],
      courses: ['B.Tech Computer Science'],
      academicYears: ['2026-2027'],
      semesters: [6],
      sections: ['A', 'B', 'C'],
      studentIds: DEMO_STUDENT_ROSTER.map((s) => s.id),
      totalAllocatedCount: DEMO_STUDENT_ROSTER.length,
    },
    attachments: [
      {
        id: 'att-101',
        name: 'Raft_Specification_Protocol_Checklist.pdf',
        sizeBytes: 1840000,
        sizeDisplay: '1.8 MB',
        fileType: 'application/pdf',
        extension: 'pdf',
        uploadedAt: new Date(Date.now() - 6 * 86400000).toISOString(),
      },
      {
        id: 'att-102',
        name: 'cluster_test_harness.py',
        sizeBytes: 42000,
        sizeDisplay: '42 KB',
        fileType: 'text/x-python',
        extension: 'py',
        uploadedAt: new Date(Date.now() - 6 * 86400000).toISOString(),
      },
    ],
    learningObjectives: [
      'Master distributed state machine replication principles',
      'Understand split-vote scenarios and term increment logic',
      'Demonstrate crash recovery and partition healing',
    ],
    announcements: [
      {
        id: 'ann-1',
        text: 'Reminder: Use Python 3.11+ or Go 1.22+. The evaluation harness will test with high-latency network simulation.',
        date: new Date(Date.now() - 2 * 86400000).toISOString(),
        facultyName: 'Dr. K. Srinivas Rao',
      },
    ],
    createdAt: new Date(Date.now() - 6 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 2 * 86400000).toISOString(),
  },
  {
    id: 'asg-cs602-01',
    assignmentCode: 'ASG-CS602-01',
    title: 'Multi-Head Scaled Dot-Product Attention Implementation',
    description: 'Construct a vectorized NumPy / PyTorch implementation of Multi-Head Self-Attention, Rotary Position Embeddings (RoPE), and KV-Cache decoding.',
    instructions: `1. Implement Scaled Dot-Product Attention: Attention(Q, K, V) = softmax(QK^T / sqrt(d_k)) * V.
2. Build MultiHeadAttention module supporting arbitrary number of heads and head dimension.
3. Incorporate causal autoregressive masking for decoder language modeling.
4. Implement KV-cache inference speedup and benchmark time-to-first-token vs full recalculation.
5. Submit clean code with typed docstrings and a 2-page experimental performance PDF.`,
    type: 'Lab Report',
    subjectCode: 'CS602',
    subjectName: 'Transformers, LLMs & Foundation Models',
    department: 'Computer Science & Engineering',
    unitNumber: 'Unit III',
    topic: 'Attention Mechanisms & Autoregressive Decoding',
    academicYear: '2026-2027',
    semester: 6,
    maxMarks: 40,
    assignedDate: new Date(Date.now() - 4 * 86400000).toISOString(),
    dueDate: new Date(Date.now() + 6 * 86400000).toISOString(),
    allowLateSubmission: true,
    lateSubmissionPenaltyPercent: 10,
    maxSubmissions: 2,
    allowMultipleFiles: true,
    acceptedFileTypes: '.pdf,.ipynb,.py,.zip',
    maxFileSizeMb: 30,
    isGroupAssignment: false,
    enablePlagiarismCheck: true,
    publishEvaluationImmediately: false,
    status: 'published',
    facultyId: 'FAC-02',
    facultyName: 'Prof. Ananya Sen',
    facultyDepartment: 'Computer Science & Engineering',
    recipients: {
      targetType: 'all',
      departments: ['Computer Science & Engineering'],
      courses: ['B.Tech Computer Science'],
      academicYears: ['2026-2027'],
      semesters: [6],
      sections: ['A', 'B'],
      studentIds: DEMO_STUDENT_ROSTER.filter((s) => s.section !== 'C').map((s) => s.id),
      totalAllocatedCount: 6,
    },
    attachments: [
      {
        id: 'att-201',
        name: 'Attention_Is_All_You_Need_Equations_Guide.pdf',
        sizeBytes: 2450000,
        sizeDisplay: '2.4 MB',
        fileType: 'application/pdf',
        extension: 'pdf',
        uploadedAt: new Date(Date.now() - 4 * 86400000).toISOString(),
      },
    ],
    learningObjectives: [
      'Deconstruct self-attention tensor operations along batch and head dimensions',
      'Profile inference memory complexity with and without KV-cache',
    ],
    createdAt: new Date(Date.now() - 4 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 4 * 86400000).toISOString(),
  },
  {
    id: 'asg-cs603-01',
    assignmentCode: 'ASG-CS603-01',
    title: 'MPI & OpenMP Matrix Multiplication Scaling Benchmarks',
    description: 'Benchmark hybrid distributed-memory (MPI) and shared-memory (OpenMP) matrix multiplication on cluster nodes. Plot Gustafson and Amdahl speedup curves.',
    instructions: `1. Implement Cannon or Fox matrix multiplication algorithm across MPI ranks.
2. Parallelize inner sub-block matrix multiplication using OpenMP multi-threading.
3. Benchmark strong and weak scaling from 1 to 16 compute cores.
4. Generate latency vs throughput heatmaps and submit technical report with source files.`,
    type: 'Practical Assignment',
    subjectCode: 'CS603',
    subjectName: 'High Performance Parallel Computing (HPC)',
    department: 'Computer Science & Engineering',
    unitNumber: 'Unit I',
    topic: 'MPI Rank Topologies & OpenMP Thread Binding',
    academicYear: '2026-2027',
    semester: 6,
    maxMarks: 50,
    assignedDate: new Date(Date.now() - 14 * 86400000).toISOString(),
    dueDate: new Date(Date.now() - 3 * 86400000).toISOString(), // Past deadline
    allowLateSubmission: false,
    lateSubmissionPenaltyPercent: 0,
    maxSubmissions: 1,
    allowMultipleFiles: true,
    acceptedFileTypes: '.pdf,.c,.cpp,.zip',
    maxFileSizeMb: 25,
    isGroupAssignment: false,
    enablePlagiarismCheck: false,
    publishEvaluationImmediately: true,
    status: 'published',
    facultyId: 'FAC-03',
    facultyName: 'Dr. Arvind Swaminathan',
    facultyDepartment: 'Computer Science & Engineering',
    recipients: {
      targetType: 'all',
      departments: ['Computer Science & Engineering'],
      courses: ['B.Tech Computer Science'],
      academicYears: ['2026-2027'],
      semesters: [6],
      sections: ['A', 'B', 'C'],
      studentIds: DEMO_STUDENT_ROSTER.map((s) => s.id),
      totalAllocatedCount: DEMO_STUDENT_ROSTER.length,
    },
    attachments: [
      {
        id: 'att-301',
        name: 'HPC_Slurm_Cluster_Job_Script_Template.sh',
        sizeBytes: 12000,
        sizeDisplay: '12 KB',
        fileType: 'text/plain',
        extension: 'sh',
        uploadedAt: new Date(Date.now() - 14 * 86400000).toISOString(),
      },
    ],
    learningObjectives: [
      'Quantify MPI point-to-point and collective communication overhead',
      'Derive theoretical vs observed cluster compute speedups',
    ],
    createdAt: new Date(Date.now() - 14 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 3 * 86400000).toISOString(),
  },
  {
    id: 'asg-cs604-01',
    assignmentCode: 'ASG-CS604-01',
    title: 'LALR(1) Parsing Table Construction & Shift-Reduce Engine',
    description: 'Design a bottom-up parsing engine with LR(0) items collection, lookahead computation via first/follow sets, and parse table conflict resolution.',
    instructions: `1. Input a context-free grammar definition in BNF format.
2. Compute Closure and Goto operations to build the canonical set of LR(0) items.
3. Merge identical core items into LALR(1) item sets.
4. Detect shift/reduce or reduce/reduce conflicts and generate parse action table.
5. Test with expressions containing operator precedence and parenthesization.`,
    type: 'Individual Assignment',
    subjectCode: 'CS604',
    subjectName: 'Advanced Compiler Design & Optimization',
    department: 'Computer Science & Engineering',
    unitNumber: 'Unit II',
    topic: 'Syntax Analysis & Bottom-Up Parsing',
    academicYear: '2026-2027',
    semester: 6,
    maxMarks: 30,
    assignedDate: new Date(Date.now() - 2 * 86400000).toISOString(),
    dueDate: new Date(Date.now() + 8 * 86400000).toISOString(),
    allowLateSubmission: true,
    lateSubmissionPenaltyPercent: 5,
    maxSubmissions: 2,
    allowMultipleFiles: false,
    acceptedFileTypes: '.pdf,.zip,.java,.py',
    maxFileSizeMb: 20,
    isGroupAssignment: false,
    enablePlagiarismCheck: true,
    publishEvaluationImmediately: false,
    status: 'published',
    facultyId: 'FAC-04',
    facultyName: 'Prof. Meenakshi Sundaram',
    facultyDepartment: 'Computer Science & Engineering',
    recipients: {
      targetType: 'all',
      departments: ['Computer Science & Engineering'],
      courses: ['B.Tech Computer Science'],
      academicYears: ['2026-2027'],
      semesters: [6],
      sections: ['A', 'B'],
      studentIds: DEMO_STUDENT_ROSTER.filter((s) => s.section !== 'C').map((s) => s.id),
      totalAllocatedCount: 6,
    },
    attachments: [
      {
        id: 'att-401',
        name: 'Grammar_Test_Cases_BNF.txt',
        sizeBytes: 18000,
        sizeDisplay: '18 KB',
        fileType: 'text/plain',
        extension: 'txt',
        uploadedAt: new Date(Date.now() - 2 * 86400000).toISOString(),
      },
    ],
    learningObjectives: [
      'Master item set closures and DFA generation for grammar tokens',
      'Debug parsing ambiguity and understand grammar left-factoring',
    ],
    createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 2 * 86400000).toISOString(),
  },
  {
    id: 'asg-cs605l-01',
    assignmentCode: 'ASG-CS605L-01',
    title: 'Terraform Multi-Tier AWS / GCP VPC & Kubernetes Cluster Provisioning',
    description: 'Author declarative Terraform configurations to provision an isolated VPC with public/private subnets, NAT gateways, security groups, and an autoscaling Kubernetes cluster.',
    instructions: `1. Define modular Terraform architecture: vpc, subnets, iam_roles, and k8s_cluster.
2. Implement remote state backend locking using S3/GCS with DynamoDB lock table.
3. Provision 3-node worker pool with taint/toleration and ingress controller.
4. Submit Git repository link, terraform plan output log, and architecture diagram.`,
    type: 'Project Work',
    subjectCode: 'CS605L',
    subjectName: 'Cloud Infrastructure & DevOps Practicum',
    department: 'Computer Science & Engineering',
    unitNumber: 'Unit IV',
    topic: 'Infrastructure as Code (IaC) & Cloud Networking',
    academicYear: '2026-2027',
    semester: 6,
    maxMarks: 50,
    assignedDate: new Date(Date.now() - 8 * 86400000).toISOString(),
    dueDate: new Date(Date.now() + 4 * 86400000).toISOString(),
    allowLateSubmission: true,
    lateSubmissionPenaltyPercent: 5,
    maxSubmissions: 3,
    allowMultipleFiles: true,
    acceptedFileTypes: '.pdf,.zip,.tf,.tar.gz',
    maxFileSizeMb: 40,
    isGroupAssignment: true,
    groupSizeLimit: 2,
    enablePlagiarismCheck: true,
    publishEvaluationImmediately: false,
    status: 'published',
    facultyId: 'FAC-01',
    facultyName: 'Dr. K. Srinivas Rao',
    facultyDepartment: 'Computer Science & Engineering',
    recipients: {
      targetType: 'all',
      departments: ['Computer Science & Engineering'],
      courses: ['B.Tech Computer Science'],
      academicYears: ['2026-2027'],
      semesters: [6],
      sections: ['A', 'B', 'C'],
      studentIds: DEMO_STUDENT_ROSTER.map((s) => s.id),
      totalAllocatedCount: DEMO_STUDENT_ROSTER.length,
    },
    attachments: [
      {
        id: 'att-501',
        name: 'Terraform_VPC_Topology_Specification.pdf',
        sizeBytes: 3100000,
        sizeDisplay: '3.1 MB',
        fileType: 'application/pdf',
        extension: 'pdf',
        uploadedAt: new Date(Date.now() - 8 * 86400000).toISOString(),
      },
    ],
    learningObjectives: [
      'Master Terraform state management and dependency graph execution',
      'Understand VPC CIDR subnetting and cloud routing tables',
    ],
    createdAt: new Date(Date.now() - 8 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 8 * 86400000).toISOString(),
  },
];

// Initial Seed Submissions & Evaluations
const SEED_SUBMISSIONS: SubmissionItem[] = [
  // Alex Rivera (default student: SC20260042)
  {
    id: 'sub-cs603-alex',
    assignmentId: 'asg-cs603-01',
    studentId: 'SC20260042',
    studentName: 'Alex Rivera',
    studentRoll: '2023CS042',
    studentEmail: 'alex.rivera@smartcampus.edu',
    department: 'Computer Science & Engineering',
    course: 'B.Tech Computer Science',
    semester: 6,
    section: 'A',
    files: [
      {
        id: 'file-sub-1',
        name: 'AlexRivera_MPI_MatrixMul_Report.pdf',
        sizeBytes: 2840000,
        sizeDisplay: '2.8 MB',
        fileType: 'application/pdf',
        extension: 'pdf',
      },
      {
        id: 'file-sub-2',
        name: 'mpi_openmp_cannon.c',
        sizeBytes: 34000,
        sizeDisplay: '34 KB',
        fileType: 'text/x-c',
        extension: 'c',
      },
    ],
    studentComments: 'Tested on cluster nodes with 1, 2, 4, 8 and 16 MPI ranks. Speedup plateaued at 12 ranks due to network bisection bandwidth.',
    repositoryUrl: 'https://github.com/alexrivera/mpi-cannon-matrix-benchmark',
    submittedAt: new Date(Date.now() - 5 * 86400000).toISOString(),
    version: 1,
    versionHistory: [
      {
        version: 1,
        submittedAt: new Date(Date.now() - 5 * 86400000).toISOString(),
        files: [
          { id: 'f1', name: 'AlexRivera_MPI_MatrixMul_Report.pdf', sizeBytes: 2840000, sizeDisplay: '2.8 MB', fileType: 'application/pdf', extension: 'pdf' },
        ],
        studentComments: 'Initial submission with speedup charts.',
        isLate: false,
      },
    ],
    isLate: false,
    status: 'Evaluated',
    evaluation: {
      id: 'eval-cs603-alex',
      assignmentId: 'asg-cs603-01',
      submissionId: 'sub-cs603-alex',
      studentId: 'SC20260042',
      evaluatorId: 'FAC-03',
      evaluatorName: 'Dr. Arvind Swaminathan',
      marksObtained: 47,
      maxMarks: 50,
      percentage: 94,
      letterGrade: 'A+',
      feedback: 'Outstanding technical rigor! The communication latency breakdown and Gustafson scaling derivation are publishable quality.',
      improvementSuggestions: 'Consider experimenting with non-blocking MPI_Isend and MPI_Irecv to overlap communication with computation.',
      status: 'published',
      evaluatedAt: new Date(Date.now() - 2 * 86400000).toISOString(),
      publishedAt: new Date(Date.now() - 2 * 86400000).toISOString(),
      plagiarismScorePercent: 3,
    },
  },
  {
    id: 'sub-cs605l-alex',
    assignmentId: 'asg-cs605l-01',
    studentId: 'SC20260042',
    studentName: 'Alex Rivera',
    studentRoll: '2023CS042',
    studentEmail: 'alex.rivera@smartcampus.edu',
    department: 'Computer Science & Engineering',
    course: 'B.Tech Computer Science',
    semester: 6,
    section: 'A',
    files: [
      {
        id: 'file-sub-3',
        name: 'Terraform_VPC_Manifest_Draft.zip',
        sizeBytes: 4200000,
        sizeDisplay: '4.2 MB',
        fileType: 'application/zip',
        extension: 'zip',
      },
    ],
    studentComments: 'Included terraform plan logs and AWS provider definitions.',
    repositoryUrl: 'https://github.com/alexrivera/terraform-k8s-infra',
    submittedAt: new Date(Date.now() - 3 * 86400000).toISOString(),
    version: 1,
    versionHistory: [],
    isLate: false,
    status: 'Returned for Correction',
    evaluation: {
      id: 'eval-cs605l-alex',
      assignmentId: 'asg-cs605l-01',
      submissionId: 'sub-cs605l-alex',
      studentId: 'SC20260042',
      evaluatorId: 'FAC-01',
      evaluatorName: 'Dr. K. Srinivas Rao',
      marksObtained: 0,
      maxMarks: 50,
      percentage: 0,
      letterGrade: 'F',
      feedback: 'The Terraform remote state locking configuration is missing DynamoDB table definition. Security group rules also permit 0.0.0.0/0 on SSH port 22.',
      improvementSuggestions: 'Restrict SSH port 22 to bastion jump-host CIDR. Add backend "s3" block with dynamodb_table attribute and resubmit.',
      status: 'returned',
      evaluatedAt: new Date(Date.now() - 1 * 86400000).toISOString(),
      publishedAt: new Date(Date.now() - 1 * 86400000).toISOString(),
    },
  },
  // Submissions from other students for CS601
  {
    id: 'sub-cs601-priya',
    assignmentId: 'asg-cs601-01',
    studentId: 'SC20260001',
    studentName: 'Priya Sharma',
    studentRoll: '2023CS001',
    studentEmail: 'priya.sharma@smartcampus.edu',
    department: 'Computer Science & Engineering',
    course: 'B.Tech Computer Science',
    semester: 6,
    section: 'A',
    files: [
      { id: 'f-p1', name: 'Priya_Raft_Consensus_Engine.py', sizeBytes: 52000, sizeDisplay: '52 KB', fileType: 'text/x-python', extension: 'py' },
      { id: 'f-p2', name: 'Raft_Partition_Analysis.pdf', sizeBytes: 1950000, sizeDisplay: '1.9 MB', fileType: 'application/pdf', extension: 'pdf' },
    ],
    studentComments: 'Implemented randomized election timers with 5 node cluster simulations.',
    submittedAt: new Date(Date.now() - 2 * 86400000).toISOString(),
    version: 1,
    versionHistory: [],
    isLate: false,
    status: 'Under Evaluation',
  },
  {
    id: 'sub-cs601-rahul',
    assignmentId: 'asg-cs601-01',
    studentId: 'SC20260012',
    studentName: 'Rahul Verma',
    studentRoll: '2023CS012',
    studentEmail: 'rahul.verma@smartcampus.edu',
    department: 'Computer Science & Engineering',
    course: 'B.Tech Computer Science',
    semester: 6,
    section: 'A',
    files: [
      { id: 'f-r1', name: 'Raft_Distributed_Engine_Go.zip', sizeBytes: 3100000, sizeDisplay: '3.1 MB', fileType: 'application/zip', extension: 'zip' },
    ],
    submittedAt: new Date(Date.now() - 1 * 86400000).toISOString(),
    version: 1,
    versionHistory: [],
    isLate: false,
    status: 'Submitted',
  },
  {
    id: 'sub-cs601-ananya',
    assignmentId: 'asg-cs601-01',
    studentId: 'SC20260023',
    studentName: 'Ananya Iyer',
    studentRoll: '2023CS023',
    studentEmail: 'ananya.iyer@smartcampus.edu',
    department: 'Computer Science & Engineering',
    course: 'B.Tech Computer Science',
    semester: 6,
    section: 'B',
    files: [
      { id: 'f-a1', name: 'Ananya_Raft_Consensus.py', sizeBytes: 48000, sizeDisplay: '48 KB', fileType: 'text/x-python', extension: 'py' },
    ],
    submittedAt: new Date(Date.now() - 12 * 3600000).toISOString(),
    version: 1,
    versionHistory: [],
    isLate: false,
    status: 'Submitted',
  },
];

class AssignmentService {
  private assignments: AssignmentItem[] = [];
  private submissions: SubmissionItem[] = [];
  private channel: BroadcastChannel | null = null;
  private isLoaded = false;

  constructor() {
    this.init();
  }

  private init() {
    if (typeof window === 'undefined') return;
    this.loadData();

    try {
      this.channel = new BroadcastChannel('smart_campus_assignments_channel');
      this.channel.onmessage = (event) => {
        if (event.data?.type === 'SYNC') {
          this.loadData(true);
        }
      };
    } catch {
      // Channel not supported fallback
    }
  }

  private broadcast() {
    if (typeof window === 'undefined') return;
    try {
      this.channel?.postMessage({ type: 'SYNC', timestamp: Date.now() });
      window.dispatchEvent(new CustomEvent('smart_campus_assignments_updated', { detail: { time: Date.now() } }));
    } catch {
      // Safe fallback when BroadcastChannel is unavailable in sandboxed iframes
    }
  }

  private loadData(force = false) {
    if (this.isLoaded && !force) return;

    try {
      const rawAsg = localStorage.getItem(STORAGE_KEYS.ASSIGNMENTS);
      if (rawAsg) {
        this.assignments = JSON.parse(rawAsg);
      } else {
        this.assignments = SEED_ASSIGNMENTS;
        this.saveAssignments();
      }
    } catch {
      this.assignments = SEED_ASSIGNMENTS;
    }

    try {
      const rawSubs = localStorage.getItem(STORAGE_KEYS.SUBMISSIONS);
      if (rawSubs) {
        this.submissions = JSON.parse(rawSubs);
      } else {
        this.submissions = SEED_SUBMISSIONS;
        this.saveSubmissions();
      }
    } catch {
      this.submissions = SEED_SUBMISSIONS;
    }

    this.isLoaded = true;
  }

  public getAllAssignmentsSync(): AssignmentItem[] {
    this.loadData();
    return [...this.assignments];
  }

  private saveAssignments() {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(STORAGE_KEYS.ASSIGNMENTS, JSON.stringify(this.assignments));
      this.broadcast();
    } catch (e) {
      console.error('Error saving assignments to storage:', e);
    }
  }

  private saveSubmissions() {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(STORAGE_KEYS.SUBMISSIONS, JSON.stringify(this.submissions));
      this.broadcast();
    } catch (e) {
      console.error('Error saving submissions to storage:', e);
    }
  }

  // Normalize student assignment status
  private determineStudentStatus(asg: AssignmentItem, sub?: SubmissionItem): StudentAssignmentStatus {
    if (!sub) {
      const isPast = new Date(asg.dueDate).getTime() < Date.now();
      if (isPast) return 'Overdue';
      // If assigned within last 48 hours, mark as New
      const hoursSinceAssigned = (Date.now() - new Date(asg.assignedDate).getTime()) / (1000 * 3600);
      return hoursSinceAssigned <= 48 ? 'New' : 'Pending';
    }

    if (sub.status === 'Returned for Correction') return 'Returned for Correction';

    if (sub.evaluation && sub.evaluation.status === 'published') {
      return 'Evaluated';
    }

    if (sub.evaluation && sub.evaluation.status === 'draft') {
      return 'Under Evaluation';
    }

    if (sub.isLate) return 'Late Submitted';

    return 'Submitted';
  }

  // ============================================================================
  // STUDENT PORTAL API
  // ============================================================================

  public async getStudentAssignments(studentId: string, filterTab: string = 'all', search: string = ''): Promise<AssignmentItem[]> {
    this.loadData();

    // Map through assignments published and allocated to this student
    const studentAssignments = this.assignments
      .filter((asg) => {
        if (asg.status !== 'published') return false;
        // Check recipient allocation
        const rec = asg.recipients;
        if (!rec) return true;
        if (rec.targetType === 'all') return true;
        if (rec.studentIds && rec.studentIds.includes(studentId)) return true;
        // Check section/department if available
        const student = DEMO_STUDENT_ROSTER.find((s) => s.id === studentId || s.id === 'SC20260042');
        if (student && rec.sections && rec.sections.includes(student.section)) return true;
        return true; // Default show for demo if not excluded
      })
      .map((asg) => {
        const sub = this.submissions.find(
          (s) => s.assignmentId === asg.id && (s.studentId === studentId || (studentId === 'default-student' && s.studentId === 'SC20260042'))
        );

        const studentStatus = this.determineStudentStatus(asg, sub);
        const { formatted, isOverdue } = formatRemainingTime(asg.dueDate);

        // Sanitize submission so draft evaluations are NEVER revealed to students
        let studentSubmission = sub ? { ...sub } : null;
        if (studentSubmission?.evaluation && studentSubmission.evaluation.status === 'draft') {
          studentSubmission = {
            ...studentSubmission,
            evaluation: null, // Hide draft marks/feedback
          };
        }

        return {
          ...asg,
          studentStatus,
          submission: studentSubmission,
          remainingTimeFormatted: formatted,
          isOverdue,
        };
      });

    // Tab Filtering
    let filtered = studentAssignments;
    if (filterTab === 'new') filtered = studentAssignments.filter((a) => a.studentStatus === 'New');
    else if (filterTab === 'pending') filtered = studentAssignments.filter((a) => a.studentStatus === 'Pending' || a.studentStatus === 'New');
    else if (filterTab === 'submitted') filtered = studentAssignments.filter((a) => a.studentStatus === 'Submitted' || a.studentStatus === 'Late Submitted' || a.studentStatus === 'Under Evaluation');
    else if (filterTab === 'overdue') filtered = studentAssignments.filter((a) => a.studentStatus === 'Overdue');
    else if (filterTab === 'evaluated') filtered = studentAssignments.filter((a) => a.studentStatus === 'Evaluated');
    else if (filterTab === 'returned') filtered = studentAssignments.filter((a) => a.studentStatus === 'Returned for Correction');

    // Search query filtering
    if (search.trim()) {
      const q = search.toLowerCase().trim();
      filtered = filtered.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.assignmentCode.toLowerCase().includes(q) ||
          a.subjectCode.toLowerCase().includes(q) ||
          a.subjectName.toLowerCase().includes(q) ||
          a.facultyName.toLowerCase().includes(q) ||
          (a.topic && a.topic.toLowerCase().includes(q))
      );
    }

    return filtered;
  }

  public async getStudentKPIs(studentId: string): Promise<StudentAssignmentKPIs> {
    const list = await this.getStudentAssignments(studentId, 'all');

    const total = list.length;
    let pending = 0;
    let submitted = 0;
    let overdue = 0;
    let evaluated = 0;
    let returned = 0;
    let scoreSum = 0;
    let scoreCount = 0;

    list.forEach((item) => {
      switch (item.studentStatus) {
        case 'New':
        case 'Pending':
          pending++;
          break;
        case 'Submitted':
        case 'Late Submitted':
        case 'Under Evaluation':
          submitted++;
          break;
        case 'Overdue':
          overdue++;
          break;
        case 'Evaluated':
          evaluated++;
          if (item.submission?.evaluation?.percentage !== undefined) {
            scoreSum += item.submission.evaluation.percentage;
            scoreCount++;
          }
          break;
        case 'Returned for Correction':
          returned++;
          break;
      }
    });

    const averageScorePercent = scoreCount > 0 ? Math.round(scoreSum / scoreCount) : 88;

    return {
      totalAssignments: total,
      pendingCount: pending,
      submittedCount: submitted,
      overdueCount: overdue,
      evaluatedCount: evaluated,
      returnedCount: returned,
      averageScorePercent,
    };
  }

  // SUBMIT ASSIGNMENT (Student Action)
  public async submitStudentAssignment(payload: {
    assignmentId: string;
    studentId: string;
    studentName: string;
    studentRoll: string;
    studentEmail: string;
    department: string;
    course: string;
    semester: number;
    section: string;
    files: Array<{ fileBlob: File; name: string }>;
    studentComments?: string;
    repositoryUrl?: string;
  }): Promise<SubmissionItem> {
    this.loadData();

    const asg = this.assignments.find((a) => a.id === payload.assignmentId);
    if (!asg) throw new Error('Assignment not found');

    const isPastDue = new Date(asg.dueDate).getTime() < Date.now();
    if (isPastDue && !asg.allowLateSubmission) {
      throw new Error('Late submissions are strictly prohibited for this assignment.');
    }

    // Process files into IndexedDB persistent storage
    const uploadedFiles: SubmissionFile[] = [];

    for (const item of payload.files) {
      let fileId: string | undefined = undefined;
      let fileUrl: string | undefined = undefined;

      try {
        const stored = await fileStorageService.uploadFile(item.fileBlob, {
          module: 'submissions',
          uploaderId: payload.studentId,
          uploaderName: payload.studentName,
          uploaderRole: 'student',
          recordId: payload.assignmentId,
          description: `Submission for ${asg.title}`,
          tags: [asg.subjectCode, 'Assignment Submission', payload.studentRoll],
        });
        fileId = stored.id;
        try {
          fileUrl = await fileStorageService.getFileUrl(stored.id);
        } catch {
          fileUrl = undefined;
        }
      } catch (err) {
        console.warn('Fallback file upload in IndexedDB:', err);
      }

      uploadedFiles.push({
        id: fileId || `subfile-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        name: item.name,
        sizeBytes: item.fileBlob.size,
        sizeDisplay: `${(item.fileBlob.size / (1024 * 1024)).toFixed(1)} MB`,
        fileType: item.fileBlob.type || 'application/octet-stream',
        extension: item.name.split('.').pop()?.toLowerCase() || 'dat',
        fileUrl,
        fileId,
      });
    }

    // Check if existing submission exists (Resubmission logic)
    const existingIndex = this.submissions.findIndex(
      (s) => s.assignmentId === payload.assignmentId && (s.studentId === payload.studentId || (payload.studentId === 'default-student' && s.studentId === 'SC20260042'))
    );

    const nowIso = new Date().toISOString();

    if (existingIndex !== -1) {
      const existing = this.submissions[existingIndex];
      const nextVersion = existing.version + 1;

      // Archive previous attempt into versionHistory
      const archiveVersion = {
        version: existing.version,
        submittedAt: existing.submittedAt,
        files: existing.files,
        studentComments: existing.studentComments,
        repositoryUrl: existing.repositoryUrl,
        isLate: existing.isLate,
      };

      const updatedSub: SubmissionItem = {
        ...existing,
        files: uploadedFiles,
        studentComments: payload.studentComments,
        repositoryUrl: payload.repositoryUrl,
        submittedAt: nowIso,
        version: nextVersion,
        versionHistory: [archiveVersion, ...(existing.versionHistory || [])],
        isLate: isPastDue,
        status: isPastDue ? 'Late Submitted' : 'Submitted',
        // Clear previous evaluation upon resubmission
        evaluation: null,
      };

      this.submissions[existingIndex] = updatedSub;
      this.saveSubmissions();
      return updatedSub;
    }

    // New Submission
    const newSubmission: SubmissionItem = {
      id: `sub-${Date.now()}`,
      assignmentId: payload.assignmentId,
      studentId: payload.studentId === 'default-student' ? 'SC20260042' : payload.studentId,
      studentName: payload.studentName,
      studentRoll: payload.studentRoll,
      studentEmail: payload.studentEmail,
      department: payload.department,
      course: payload.course,
      semester: payload.semester,
      section: payload.section,
      files: uploadedFiles,
      studentComments: payload.studentComments,
      repositoryUrl: payload.repositoryUrl,
      submittedAt: nowIso,
      version: 1,
      versionHistory: [],
      isLate: isPastDue,
      status: isPastDue ? 'Late Submitted' : 'Submitted',
      evaluation: null,
    };

    this.submissions.unshift(newSubmission);
    this.saveSubmissions();
    return newSubmission;
  }

  // ============================================================================
  // FACULTY PORTAL API
  // ============================================================================

  public async getFacultyAssignments(facultyId?: string): Promise<AssignmentItem[]> {
    this.loadData();
    if (facultyId) {
      return this.assignments.filter((a) => !a.facultyId || a.facultyId === facultyId);
    }
    return this.assignments;
  }

  public async getFacultyKPIs(facultyId?: string): Promise<FacultyAssignmentKPIs> {
    this.loadData();
    const list = facultyId
      ? this.assignments.filter((a) => !a.facultyId || a.facultyId === facultyId)
      : this.assignments;
    const totalCreated = list.length;
    const publishedCount = list.filter((a) => a.status === 'published').length;
    const draftCount = list.filter((a) => a.status === 'draft').length;
    const activeCount = list.filter((a) => a.status === 'published' && new Date(a.dueDate).getTime() >= Date.now()).length;

    const totalSubmissions = this.submissions.length;
    const evaluatedSubmissionsCount = this.submissions.filter((s) => s.evaluation && s.evaluation.status === 'published').length;
    const pendingEvaluationCount = this.submissions.filter((s) => s.status === 'Submitted' || s.status === 'Late Submitted' || s.status === 'Under Evaluation').length;
    const overdueSubmissionsCount = this.submissions.filter((s) => s.isLate).length;

    let evaluatedScoresSum = 0;
    let evaluatedScoresCount = 0;
    this.submissions.forEach((s) => {
      if (s.evaluation?.percentage) {
        evaluatedScoresSum += s.evaluation.percentage;
        evaluatedScoresCount++;
      }
    });

    const averageClassScorePercent = evaluatedScoresCount > 0 ? Math.round(evaluatedScoresSum / evaluatedScoresCount) : 84;
    const overallSubmissionRatePercent = totalCreated > 0 ? Math.round((totalSubmissions / (totalCreated * DEMO_STUDENT_ROSTER.length)) * 100) || 78 : 78;

    return {
      totalCreated,
      publishedCount,
      draftCount,
      activeCount,
      totalSubmissions,
      pendingEvaluationCount,
      evaluatedSubmissionsCount,
      overdueSubmissionsCount,
      averageClassScorePercent,
      overallSubmissionRatePercent,
    };
  }

  // CREATE ASSIGNMENT (Faculty Action)
  public async createAssignment(payload: {
    title: string;
    description: string;
    instructions: string;
    type: AssignmentType;
    subjectCode: string;
    unitNumber?: string;
    topic?: string;
    academicYear: string;
    semester: number;
    maxMarks: number;
    dueDate: string;
    startDate?: string;
    allowLateSubmission: boolean;
    lateSubmissionPenaltyPercent: number;
    maxSubmissions: number;
    allowMultipleFiles: boolean;
    acceptedFileTypes: string;
    maxFileSizeMb: number;
    isGroupAssignment: boolean;
    groupSizeLimit?: number;
    enablePlagiarismCheck: boolean;
    publishEvaluationImmediately: boolean;
    status: AssignmentPublishStatus;
    facultyId: string;
    facultyName: string;
    facultyDepartment: string;
    recipients: {
      targetType: 'all' | 'department' | 'course' | 'semester' | 'section' | 'custom_students';
      departments: string[];
      courses: string[];
      semesters: number[];
      sections: string[];
      studentIds: string[];
    };
    attachments?: Array<{ fileBlob: File; name: string }>;
  }): Promise<AssignmentItem> {
    this.loadData();

    const subject = MASTER_SUBJECTS.find((s) => s.code === payload.subjectCode) || MASTER_SUBJECTS[0];

    // Upload attachments to IndexedDB via fileStorageService
    const storedAttachments: AssignmentAttachment[] = [];
    if (payload.attachments && payload.attachments.length > 0) {
      for (const item of payload.attachments) {
        let fileId: string | undefined = undefined;
        let fileUrl: string | undefined = undefined;
        try {
          const stored = await fileStorageService.uploadFile(item.fileBlob, {
            module: 'study_materials',
            uploaderId: payload.facultyId,
            uploaderName: payload.facultyName,
            uploaderRole: 'faculty',
            recordId: payload.subjectCode,
            description: `Reference for ${payload.title}`,
            tags: [payload.subjectCode, 'Assignment Question Paper'],
          });
          fileId = stored.id;
          try {
            fileUrl = await fileStorageService.getFileUrl(stored.id);
          } catch {
            fileUrl = undefined;
          }
        } catch (e) {
          console.warn('Direct attachment upload fallback:', e);
        }

        storedAttachments.push({
          id: fileId || `att-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          name: item.name,
          sizeBytes: item.fileBlob.size,
          sizeDisplay: `${(item.fileBlob.size / (1024 * 1024)).toFixed(1)} MB`,
          fileType: item.fileBlob.type || 'application/octet-stream',
          extension: item.name.split('.').pop()?.toLowerCase() || 'pdf',
          fileUrl,
          fileId,
          uploadedAt: new Date().toISOString(),
        });
      }
    }

    const assignedCount = payload.recipients.targetType === 'all'
      ? DEMO_STUDENT_ROSTER.length
      : payload.recipients.studentIds?.length || DEMO_STUDENT_ROSTER.length;

    const assignmentCode = `ASG-${payload.subjectCode}-${(this.assignments.filter((a) => a.subjectCode === payload.subjectCode).length + 1).toString().padStart(2, '0')}`;

    const newAssignment: AssignmentItem = {
      id: `asg-${Date.now()}`,
      assignmentCode,
      title: payload.title,
      description: payload.description,
      instructions: payload.instructions,
      type: payload.type,
      subjectCode: payload.subjectCode,
      subjectName: subject.name,
      department: payload.facultyDepartment || subject.department,
      unitNumber: payload.unitNumber || 'Unit I',
      topic: payload.topic || 'General Coursework',
      academicYear: payload.academicYear || '2026-2027',
      semester: payload.semester || subject.semester,
      maxMarks: payload.maxMarks || 50,
      assignedDate: new Date().toISOString(),
      startDate: payload.startDate || new Date().toISOString(),
      dueDate: payload.dueDate,
      allowLateSubmission: payload.allowLateSubmission,
      lateSubmissionPenaltyPercent: payload.lateSubmissionPenaltyPercent || 0,
      maxSubmissions: payload.maxSubmissions || 1,
      allowMultipleFiles: payload.allowMultipleFiles,
      acceptedFileTypes: payload.acceptedFileTypes || '.pdf,.docx,.zip,.py',
      maxFileSizeMb: payload.maxFileSizeMb || 25,
      isGroupAssignment: payload.isGroupAssignment || false,
      groupSizeLimit: payload.groupSizeLimit,
      enablePlagiarismCheck: payload.enablePlagiarismCheck || false,
      publishEvaluationImmediately: payload.publishEvaluationImmediately || false,
      status: payload.status,
      facultyId: payload.facultyId,
      facultyName: payload.facultyName,
      facultyDepartment: payload.facultyDepartment,
      recipients: {
        ...payload.recipients,
        academicYears: [payload.academicYear || '2026-2027'],
        totalAllocatedCount: assignedCount,
      },
      attachments: storedAttachments,
      learningObjectives: [
        `Understand practical application of ${payload.topic || 'curriculum'}`,
        'Demonstrate adherence to university engineering standards',
      ],
      announcements: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.assignments.unshift(newAssignment);
    this.saveAssignments();
    return newAssignment;
  }

  // DELETE ASSIGNMENT
  public async deleteAssignment(assignmentId: string): Promise<boolean> {
    this.loadData();
    this.assignments = this.assignments.filter((a) => a.id !== assignmentId);
    this.submissions = this.submissions.filter((s) => s.assignmentId !== assignmentId);
    this.saveAssignments();
    this.saveSubmissions();
    return true;
  }

  // PUBLISH DRAFT ASSIGNMENT
  public async publishAssignment(assignmentId: string): Promise<AssignmentItem> {
    this.loadData();
    const asg = this.assignments.find((a) => a.id === assignmentId);
    if (!asg) throw new Error('Assignment not found');
    asg.status = 'published';
    asg.updatedAt = new Date().toISOString();
    this.saveAssignments();
    return asg;
  }

  // GET SUBMISSIONS FOR AN ASSIGNMENT (Faculty Roster)
  public async getSubmissionsForAssignment(assignmentId: string): Promise<Array<{
    student: typeof DEMO_STUDENT_ROSTER[0];
    submission: SubmissionItem | null;
    status: StudentAssignmentStatus;
  }>> {
    this.loadData();
    const asg = this.assignments.find((a) => a.id === assignmentId);
    if (!asg) return [];

    // Find all allocated students
    const roster = DEMO_STUDENT_ROSTER.filter((s) => {
      const rec = asg.recipients;
      if (!rec || rec.targetType === 'all') return true;
      if (rec.sections && rec.sections.length > 0 && !rec.sections.includes(s.section)) return false;
      if (rec.studentIds && rec.studentIds.length > 0 && !rec.studentIds.includes(s.id)) return false;
      return true;
    });

    return roster.map((student) => {
      const sub = this.submissions.find((s) => s.assignmentId === assignmentId && s.studentId === student.id);
      const status = sub ? sub.status : (new Date(asg.dueDate).getTime() < Date.now() ? 'Overdue' : 'Pending');
      return {
        student,
        submission: sub || null,
        status,
      };
    });
  }

  // EVALUATE SUBMISSION (Faculty Action)
  public async evaluateSubmission(payload: {
    submissionId: string;
    evaluatorId: string;
    evaluatorName: string;
    marksObtained: number;
    feedback: string;
    improvementSuggestions?: string;
    action: 'save_draft' | 'publish' | 'return_for_correction';
    correctedFiles?: File[];
  }): Promise<SubmissionItem> {
    this.loadData();
    const sub = this.submissions.find((s) => s.id === payload.submissionId);
    if (!sub) throw new Error('Submission record not found');

    const asg = this.assignments.find((a) => a.id === sub.assignmentId);
    if (!asg) throw new Error('Associated assignment not found');

    if (payload.marksObtained > asg.maxMarks) {
      throw new Error(`Marks obtained (${payload.marksObtained}) cannot exceed maximum marks (${asg.maxMarks}).`);
    }

    if (payload.marksObtained < 0) {
      throw new Error('Marks cannot be negative.');
    }

    const percent = Math.round((payload.marksObtained / asg.maxMarks) * 100);
    const letterGrade = calculateLetterGrade(percent);

    const nowIso = new Date().toISOString();

    const evaluationRecord: AssignmentEvaluation = {
      id: `eval-${Date.now()}`,
      assignmentId: asg.id,
      submissionId: sub.id,
      studentId: sub.studentId,
      evaluatorId: payload.evaluatorId,
      evaluatorName: payload.evaluatorName,
      marksObtained: payload.marksObtained,
      maxMarks: asg.maxMarks,
      percentage: percent,
      letterGrade,
      feedback: payload.feedback,
      improvementSuggestions: payload.improvementSuggestions,
      status: payload.action === 'save_draft' ? 'draft' : payload.action === 'return_for_correction' ? 'returned' : 'published',
      evaluatedAt: nowIso,
      publishedAt: payload.action === 'publish' ? nowIso : undefined,
    };

    sub.evaluation = evaluationRecord;

    if (payload.action === 'publish') {
      sub.status = 'Evaluated';
    } else if (payload.action === 'return_for_correction') {
      sub.status = 'Returned for Correction';
    } else {
      sub.status = 'Under Evaluation';
    }

    this.saveSubmissions();
    return sub;
  }

  // ============================================================================
  // CALENDAR & EXPORT UTILITIES
  // ============================================================================

  public async getCalendarEvents(role: 'student' | 'faculty' | 'admin', userId?: string): Promise<AssignmentCalendarEvent[]> {
    this.loadData();
    const events: AssignmentCalendarEvent[] = [];

    this.assignments.forEach((asg) => {
      // Due Date Event
      events.push({
        id: `cal-due-${asg.id}`,
        assignmentId: asg.id,
        title: `Deadline: ${asg.title}`,
        subjectCode: asg.subjectCode,
        subjectName: asg.subjectName,
        date: asg.dueDate,
        type: 'deadline',
        status: asg.status,
        maxMarks: asg.maxMarks,
        isOverdue: new Date(asg.dueDate).getTime() < Date.now(),
      });

      // Assigned Date Event
      events.push({
        id: `cal-asg-${asg.id}`,
        assignmentId: asg.id,
        title: `Assigned: ${asg.title}`,
        subjectCode: asg.subjectCode,
        subjectName: asg.subjectName,
        date: asg.assignedDate,
        type: 'assigned',
        status: asg.status,
        maxMarks: asg.maxMarks,
      });
    });

    // Student Submissions Events
    if (role === 'student' && userId) {
      this.submissions
        .filter((s) => s.studentId === userId || (userId === 'default-student' && s.studentId === 'SC20260042'))
        .forEach((sub) => {
          const asg = this.assignments.find((a) => a.id === sub.assignmentId);
          if (asg) {
            events.push({
              id: `cal-sub-${sub.id}`,
              assignmentId: asg.id,
              title: `Submitted: ${asg.title}`,
              subjectCode: asg.subjectCode,
              subjectName: asg.subjectName,
              date: sub.submittedAt,
              type: 'submitted',
              status: sub.status,
              maxMarks: asg.maxMarks,
            });

            if (sub.evaluation && sub.evaluation.status === 'published' && sub.evaluation.publishedAt) {
              events.push({
                id: `cal-eval-${sub.evaluation.id}`,
                assignmentId: asg.id,
                title: `Evaluated: ${asg.title} (${sub.evaluation.marksObtained}/${asg.maxMarks})`,
                subjectCode: asg.subjectCode,
                subjectName: asg.subjectName,
                date: sub.evaluation.publishedAt,
                type: 'evaluated',
                status: 'Evaluated',
                maxMarks: asg.maxMarks,
              });
            }
          }
        });
    }

    return events;
  }

  public exportSubmissionsCSV(assignmentId: string): string {
    this.loadData();
    const asg = this.assignments.find((a) => a.id === assignmentId);
    if (!asg) return '';

    const rows = [
      ['Student ID', 'Roll Number', 'Student Name', 'Section', 'Subject', 'Assignment Code', 'Submission Status', 'Submitted Date', 'Marks Obtained', 'Max Marks', 'Percentage', 'Letter Grade', 'Feedback'],
    ];

    DEMO_STUDENT_ROSTER.forEach((student) => {
      const sub = this.submissions.find((s) => s.assignmentId === assignmentId && s.studentId === student.id);
      const status = sub ? sub.status : (new Date(asg.dueDate).getTime() < Date.now() ? 'Overdue' : 'Not Submitted');
      const marks = sub?.evaluation?.status === 'published' ? sub.evaluation.marksObtained.toString() : 'Pending';
      const percent = sub?.evaluation?.status === 'published' ? `${sub.evaluation.percentage}%` : '-';
      const grade = sub?.evaluation?.status === 'published' ? sub.evaluation.letterGrade : '-';
      const feedback = sub?.evaluation?.feedback || '-';

      rows.push([
        student.id,
        student.roll,
        student.name,
        student.section,
        asg.subjectCode,
        asg.assignmentCode,
        status,
        sub ? new Date(sub.submittedAt).toLocaleDateString() : '-',
        marks,
        asg.maxMarks.toString(),
        percent,
        grade,
        `"${feedback.replace(/"/g, '""')}"`,
      ]);
    });

    return rows.map((r) => r.join(',')).join('\n');
  }
}

export const assignmentService = new AssignmentService();
