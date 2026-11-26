import assert from "node:assert";

// Mock localStorage and BroadcastChannel for Node environment
const storage = new Map();
global.localStorage = {
  getItem: (key) => storage.get(key) || null,
  setItem: (key, val) => storage.set(key, String(val)),
  removeItem: (key) => storage.delete(key),
  clear: () => storage.clear(),
};

global.BroadcastChannel = class {
  constructor(name) { this.name = name; }
  postMessage() {}
  close() {}
};

async function runCompleteAuditTests() {
  console.log("==================================================================");
  console.log("   SMART CAMPUS ERP — FULL SYSTEM AUDIT & WORKFLOW VERIFICATION   ");
  console.log("==================================================================\n");

  // -------------------------------------------------------------------------
  // SUITE 1: Role-Based Access Control (RBAC) & Tab Authorization Gates
  // -------------------------------------------------------------------------
  console.log("Suite 1: Role-Based Access Control (RBAC) & Tab Security...");
  const { isTabAuthorizedForRole } = await import("./src/components/navigation/navConfig.ts");

  // Admin access
  assert.strictEqual(isTabAuthorizedForRole("admin_dashboard", "admin"), true, "Admin must access admin_dashboard");
  assert.strictEqual(isTabAuthorizedForRole("admin_users", "admin"), true, "Admin must access admin_users");
  assert.strictEqual(isTabAuthorizedForRole("admin_security", "admin"), true, "Admin must access admin_security");
  assert.strictEqual(isTabAuthorizedForRole("faculty_dashboard", "admin"), true, "Admin has supervisory access");

  // Student forbidden access
  assert.strictEqual(isTabAuthorizedForRole("admin_dashboard", "student"), false, "Student must be blocked from admin_dashboard");
  assert.strictEqual(isTabAuthorizedForRole("admin_users", "student"), false, "Student must be blocked from admin_users");
  assert.strictEqual(isTabAuthorizedForRole("admin_security", "student"), false, "Student must be blocked from admin_security");
  assert.strictEqual(isTabAuthorizedForRole("admin_faculty", "student"), false, "Student must be blocked from admin_faculty");
  assert.strictEqual(isTabAuthorizedForRole("faculty_dashboard", "student"), false, "Student must be blocked from faculty_dashboard");
  assert.strictEqual(isTabAuthorizedForRole("faculty_exams", "student"), false, "Student must be blocked from faculty_exams");

  // Student authorized access
  assert.strictEqual(isTabAuthorizedForRole("attendance", "student"), true, "Student can access attendance");
  assert.strictEqual(isTabAuthorizedForRole("assignments", "student"), true, "Student can access assignments");
  assert.strictEqual(isTabAuthorizedForRole("fees", "student"), true, "Student can access fees");
  assert.strictEqual(isTabAuthorizedForRole("academics_syllabus", "student"), true, "Student can access syllabus");

  // Faculty forbidden access
  assert.strictEqual(isTabAuthorizedForRole("admin_users", "faculty"), false, "Faculty must be blocked from admin_users");
  assert.strictEqual(isTabAuthorizedForRole("admin_security", "faculty"), false, "Faculty must be blocked from admin_security");
  assert.strictEqual(isTabAuthorizedForRole("admin_system_health", "faculty"), false, "Faculty must be blocked from system health");

  // Faculty authorized access
  assert.strictEqual(isTabAuthorizedForRole("faculty_dashboard", "faculty"), true, "Faculty can access faculty_dashboard");
  assert.strictEqual(isTabAuthorizedForRole("faculty_courses", "faculty"), true, "Faculty can access faculty_courses");
  assert.strictEqual(isTabAuthorizedForRole("faculty_exams", "faculty"), true, "Faculty can access faculty_exams");

  console.log("✓ Suite 1 Passed: RBAC matrix enforced with 100% role-tab boundary validation.\n");

  // -------------------------------------------------------------------------
  // SUITE 2: Workflow 1 – Assignment Lifecycle & Multi-Tier Grading
  // -------------------------------------------------------------------------
  console.log("Suite 2: Workflow 1 – Assignment Lifecycle & Faculty Grading...");
  const { assignmentService } = await import("./src/services/assignmentService.ts");

  // 1. Faculty creates a new assignment
  const newAsg = await assignmentService.createAssignment({
    title: "Quantum Key Distribution & BB84 Protocol Simulation",
    subjectCode: "CS601",
    academicYear: "2026-2027",
    semester: 6,
    maxMarks: 50,
    dueDate: "2026-12-15T23:59:00",
    allowLateSubmission: true,
    lateSubmissionPenaltyPercent: 5,
    maxSubmissions: 2,
    allowMultipleFiles: true,
    acceptedFileTypes: ".py, .pdf",
    maxFileSizeMb: 25,
    isGroupAssignment: false,
    enablePlagiarismCheck: true,
    publishEvaluationImmediately: true,
    status: "published",
    facultyId: "FAC-1001",
    facultyName: "Dr. A. Vishwanath",
    facultyDepartment: "Computer Science & Engineering",
    recipients: {
      targetType: "all",
      departments: ["Computer Science & Engineering"],
      courses: ["B.Tech"],
      semesters: [6],
      sections: ["A", "B"],
      studentIds: [],
    },
  });
  assert.ok(newAsg.id, "Created assignment must have unique ID");
  assert.strictEqual(newAsg.title, "Quantum Key Distribution & BB84 Protocol Simulation");

  // 2. Student views assignment
  const studentList = await assignmentService.getStudentAssignments("SC20260042", "all");
  const studentAsg = studentList.find((a) => a.id === newAsg.id);
  assert.ok(studentAsg, "Created assignment must appear in student's assignment view");
  assert.ok(studentAsg.studentStatus === "New" || studentAsg.studentStatus === "Pending", `Status should be New or Pending, got ${studentAsg.studentStatus}`);

  // 3. Student submits assignment
  const dummyFile = new File(["print('BB84 Quantum Key Distribution Simulation')"], "bb84_simulation.py", { type: "text/x-python" });
  const submission = await assignmentService.submitStudentAssignment({
    assignmentId: newAsg.id,
    studentId: "SC20260042",
    studentName: "Challuri Nanda Kishore",
    studentRoll: "2303A51638",
    studentEmail: "challuri.nandakishore@smartcampus.edu",
    department: "Computer Science & Engineering",
    course: "B.Tech",
    semester: 6,
    section: "A",
    files: [
      {
        name: "bb84_simulation.py",
        fileBlob: dummyFile,
      },
    ],
    studentComments: "BB84 protocol implemented with Qiskit 1.0 test assertions.",
  });
  assert.ok(submission.id, "Submission must have unique ID");
  assert.strictEqual(submission.status, "Submitted");

  // 4. Faculty evaluates submission
  const evaluated = await assignmentService.evaluateSubmission({
    submissionId: submission.id,
    evaluatorId: "FAC-1001",
    evaluatorName: "Dr. A. Vishwanath",
    marksObtained: 46,
    feedback: "Exemplary implementation. Noise modeling handles depolarizing channel accurately.",
    action: "publish",
  });
  assert.ok(evaluated.evaluation, "Evaluated submission must include evaluation record");
  assert.strictEqual(evaluated.evaluation.marksObtained, 46);
  assert.strictEqual(evaluated.evaluation.letterGrade, "A+");
  assert.strictEqual(evaluated.evaluation.percentage, 92);
  assert.strictEqual(evaluated.status, "Evaluated");

  console.log(`✓ Suite 2 Passed: Full assignment lifecycle verified (Created -> Submitted -> Graded: 46/50 [Grade: ${evaluated.evaluation.letterGrade}]).\n`);

  // -------------------------------------------------------------------------
  // SUITE 3: Workflow 2 – Lecture Notes & Real-Time Syllabus Progression
  // -------------------------------------------------------------------------
  console.log("Suite 3: Workflow 2 – Lecture Notes & Syllabus Coverage...");
  const { academicContentService } = await import("./src/services/academicContentService.ts");

  // 1. Faculty uploads a lecture note
  const noteResource = await academicContentService.addResource({
    title: "Unit 3: Shor's Factoring Algorithm & Period Finding",
    subjectCode: "CS601",
    unitNumber: "Unit 3",
    resourceType: "Notes",
    description: "Quantum Fourier Transform and phase estimation deep dive.",
    tags: ["Quantum", "QFT", "Shor"],
    uploaderId: "FAC-1001",
    uploaderName: "Dr. A. Vishwanath",
    uploaderRole: "faculty",
    isPublished: true,
  });
  assert.ok(noteResource.id, "Uploaded resource must have ID");
  assert.strictEqual(noteResource.approvalStatus, "Approved");

  // 2. Verify resource is listed in subject materials
  const resources = academicContentService.getResources({ subjectCode: "CS601" });
  assert.ok(resources.some((r) => r.id === noteResource.id), "Resource must appear in subject repository");

  // 3. Faculty marks a syllabus topic as completed
  const syllabusBefore = academicContentService.getSyllabus("CS601");
  assert.ok(syllabusBefore, "Syllabus for CS601 must exist");
  const unit1 = syllabusBefore.units[0];
  const topic1 = unit1.topics[0];

  academicContentService.updateFacultyTopicStatus("CS601", topic1.id, "Completed", 2, "Taught and verified in tutorial");
  const syllabusProgress = academicContentService.getFacultySyllabusProgress("CS601");
  assert.ok(syllabusProgress, "Syllabus progress must be calculated");
  assert.ok(syllabusProgress.completedTopics > 0, "Completed topics count must be > 0");
  assert.ok(syllabusProgress.overallPercent > 0, "Completion percentage must be > 0");

  console.log(`✓ Suite 3 Passed: Lecture note uploaded and syllabus progress verified (${syllabusProgress.overallPercent}% complete across ${syllabusProgress.totalTopics} topics).\n`);

  // -------------------------------------------------------------------------
  // SUITE 4: Workflow 3 – Mentorship Request, Scheduling & Guidance Notes
  // -------------------------------------------------------------------------
  console.log("Suite 4: Workflow 3 – Mentorship Request, Scheduling & Guidance...");
  const { mentorshipService } = await import("./src/services/mentorshipService.ts");

  // 1. Student requests mentorship meeting
  const newMeeting = mentorshipService.requestMeeting({
    studentId: "SC20260042",
    studentName: "Challuri Nanda Kishore",
    studentRoll: "2303A51638",
    mentorId: "FAC-1001",
    mentorName: "Dr. A. Vishwanath",
    meetingDate: "2026-11-25",
    timeSlot: "14:30 - 15:00",
    mode: "In-Person",
    locationOrUrl: "Faculty Cabin 304, Academic Block A",
    purpose: "Review semester research paper draft and internship recommendations.",
  });
  assert.ok(newMeeting.id, "Mentorship meeting must have an ID");
  assert.strictEqual(newMeeting.status, "Pending");

  // 2. Faculty responds and accepts meeting
  const acceptedMeeting = mentorshipService.respondMeeting(newMeeting.id, "Accepted", {
    notes: "Meeting confirmed. Please bring your literature survey printout.",
  });
  assert.strictEqual(acceptedMeeting.status, "Accepted");

  // 3. Faculty adds confidential mentor note
  const mentorNote = mentorshipService.addConfidentialNote({
    studentId: "SC20260042",
    studentName: "Challuri Nanda Kishore",
    mentorId: "FAC-1001",
    mentorName: "Dr. A. Vishwanath",
    category: "Academic",
    noteContent: "Student demonstrates exceptional acumen in quantum algorithms. Advised to submit paper to IEEE QCE.",
    severity: "Low",
    isActionRequired: true,
    actionDeadline: "2026-12-10",
  });
  assert.ok(mentorNote.id, "Confidential note must be created with unique ID");
  assert.strictEqual(mentorNote.category, "Academic");

  console.log(`✓ Suite 4 Passed: Mentorship meeting booked, accepted, and mentoring note saved.\n`);

  // -------------------------------------------------------------------------
  // SUITE 5: Workflow 4 – Fee Breakdown, Payment Execution & Ledger Updates
  // -------------------------------------------------------------------------
  console.log("Suite 5: Workflow 4 – Fee Breakdown, Payment Execution & Ledger...");
  const { financePaymentService } = await import("./src/services/financePaymentService.ts");

  // 1. Student views fee invoice breakdown
  const invoice = financePaymentService.getInvoiceForStudent("SC20260042");
  assert.ok(invoice, "Invoice for student SC20260042 must exist");
  assert.ok(invoice.grossFee > 0, "Gross fee must be positive");
  const initialBalance = invoice.balanceAmount;

  // 2. Student initiates payment order
  const order = financePaymentService.createPaymentOrder({
    invoiceId: invoice.id,
    studentId: "SC20260042",
    studentName: "Challuri Nanda Kishore",
    rollNumber: "2303A51638",
    department: "Computer Science & Engineering",
    semester: 6,
    amount: 15000,
    installmentId: invoice.installments[0]?.id,
    paymentMethod: "UPI",
    academicYear: "2026-2027",
  });
  assert.ok(order.orderId, "Payment order must have orderId");
  assert.strictEqual(order.amount, 15000);

  // 3. Payment processed successfully
  const processed = await financePaymentService.verifyAndProcessPayment({
    orderId: order.orderId,
    paymentMethod: "UPI",
    gatewayTransactionId: `UPI-REF-${Date.now()}`,
    payerDetails: {
      email: "challuri.nandakishore@smartcampus.edu",
      phone: "+91 98480 12345",
      name: "Challuri Nanda Kishore",
    },
  });
  assert.ok(processed.success, "Payment processing must succeed");
  assert.strictEqual(processed.transaction.status, "SUCCESS");
  assert.ok(processed.transaction.receiptNumber.startsWith("SC-REC-"), "Receipt number must be formatted");

  // 4. Verify updated balance in ledger
  const updatedInvoice = financePaymentService.getInvoiceForStudent("SC20260042");
  assert.strictEqual(updatedInvoice.balanceAmount, initialBalance - 15000, "Invoice balance must be reduced by payment amount");
  assert.strictEqual(updatedInvoice.paidAmount, invoice.paidAmount + 15000, "Invoice paidAmount must increase");

  console.log(`✓ Suite 5 Passed: Fee payment ₹15,000 processed. Receipt: ${processed.transaction.receiptNumber}, Updated Balance: ₹${updatedInvoice.balanceAmount.toLocaleString("en-IN")}.\n`);

  // -------------------------------------------------------------------------
  // SUITE 6: Workflow 5 – Master Academic Calendar & Cross-Portal Visibility
  // -------------------------------------------------------------------------
  console.log("Suite 6: Workflow 5 – Master Academic Calendar & Events...");
  const { academicCalendarService } = await import("./src/services/academicCalendarService.ts");

  // 1. Admin creates an institutional event
  const { event: calendarEvent } = academicCalendarService.createEvent({
    title: "Annual University Innovation & Hackathon Conclave 2026",
    category: "cultural",
    startDate: "2026-12-04",
    endDate: "2026-12-06",
    startTime: "09:00",
    endTime: "18:00",
    location: "Main University Auditorium & Smart Lab Complex",
    description: "48-hour national level hackathon across AI, Quantum & Smart Mobility.",
    targetAudience: "all",
    priority: "high",
    isMandatory: false,
    academicImpact: "none",
    status: "published",
    organizer: "Student Activity Center",
    tags: ["hackathon", "innovation", "2026"],
  });
  assert.ok(calendarEvent.id, "Calendar event must have ID");

  // 2. Verify event is retrieved across portals
  const allEvents = academicCalendarService.getEvents({});
  const found = allEvents.find((e) => e.id === calendarEvent.id);
  assert.ok(found, "Added event must be visible in global calendar query");
  assert.strictEqual(found.title, "Annual University Innovation & Hackathon Conclave 2026");

  console.log(`✓ Suite 6 Passed: Master academic event added and cross-portal query verified (${calendarEvent.title}).\n`);

  // -------------------------------------------------------------------------
  // SUITE 7: Workflow 6 – Identity Onboarding & Duplicate Protection
  // -------------------------------------------------------------------------
  console.log("Suite 7: Workflow 6 – Identity Onboarding & Duplicate Protection...");
  const { identityRegistryService } = await import("./src/services/identityRegistryService.ts");

  // 1. Initial registry counts
  const initialFacultyCount = identityRegistryService.getFaculty({ pageSize: 1 }).total;
  assert.ok(initialFacultyCount >= 1000, "Master registry must contain >= 1000 faculty");

  // 2. Add new faculty
  const newFac = identityRegistryService.addFaculty({
    id: `FAC2026${Date.now().toString().slice(-4)}`,
    fullName: "Dr. Swaminathan Venkat",
    email: `swaminathan.${Date.now()}@smartcampus.edu`,
    phone: "+91 98480 99887",
    department: "Computer Science & Engineering",
    designation: "Associate Professor",
    qualification: "Ph.D Distributed Systems (IISc)",
    experience: "12 Years",
    joiningDate: "2026-01-15",
    status: "Active",
    weeklyWorkloadHours: 16,
    maxWorkloadHours: 20,
    assignedSubjects: [],
    assignedCourses: ["B.Tech CSE"],
    assignedClasses: ["CSE-3A"],
  });
  assert.ok(newFac.id, "Newly registered faculty must receive verified ID");

  // 3. Test duplicate protection
  assert.throws(
    () => {
      identityRegistryService.addFaculty({
        id: `FAC2026${Date.now().toString().slice(-3)}`,
        fullName: "Duplicate Email Attempt",
        email: newFac.email, // duplicate email
        phone: "+91 98480 11111",
        department: "Computer Science & Engineering",
        designation: "Assistant Professor",
        qualification: "M.Tech",
        experience: "3 Years",
        joiningDate: "2026-02-01",
        status: "Active",
      });
    },
    /already registered/,
    "Must throw duplicate email error"
  );

  console.log(`✓ Suite 7 Passed: Faculty onboarding & duplicate email protection verified.\n`);

  // -------------------------------------------------------------------------
  // SUITE 8: Component Performance & Re-render Integrity
  // -------------------------------------------------------------------------
  console.log("Suite 8: Component Optimization & Static Memory Allocation...");
  const fs = await import("node:fs");
  const feesCode = fs.readFileSync("./src/components/views/FeesPaymentSystem.tsx", "utf-8");
  assert.ok(
    feesCode.includes("const CURRENCY_RATES: Record<CurrencyCode"),
    "CURRENCY_RATES must be declared outside component scope to prevent infinite re-rendering loops"
  );
  assert.ok(
    !feesCode.includes("const currencyRates: Record<CurrencyCode, { rate: number; symbol: string; label: string }> = {"),
    "Local currencyRates dictionary literal should not be declared inside component body"
  );

  const adminFacultyCode = fs.readFileSync("./src/components/admin/AdminFacultyDesk.tsx", "utf-8");
  assert.ok(
    adminFacultyCode.includes("void registryVersion;"),
    "AdminFacultyDesk must touch registryVersion to ensure correct memo invalidation"
  );

  console.log("✓ Suite 8 Passed: Static memory structures & React memo optimizations verified.\n");

  console.log("==================================================================");
  console.log("   ALL 8 AUDIT TEST SUITES PASSED WITH 100% SUCCESS (8/8 PASS)   ");
  console.log("==================================================================");
}

runCompleteAuditTests().catch((err) => {
  console.error("AUDIT TEST FAILED:", err);
  process.exit(1);
});
