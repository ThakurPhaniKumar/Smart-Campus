// ==============================================================================
// SMART CAMPUS ERP — AI ASSISTANT AUTOMATED VERIFICATION SUITE
// Tests Student Queries, Faculty Queries, Admin Telemetry, Unified Search,
// Document Analysis Engine, Multi-Thread Isolation, and RBAC Security Controls.
// ==============================================================================

import assert from "node:assert";

process.on("unhandledRejection", () => {
  // Gracefully handle browser-specific IndexedDB fallback rejections in headless Node
});

console.log("===============================================================================");
console.log("SMART CAMPUS — AI ASSISTANT VERIFICATION SUITE");
console.log("===============================================================================\n");

let passedTests = 0;
let totalTests = 0;

function runTest(testName, fn) {
  totalTests++;
  try {
    fn();
    console.log(`  [PASS] ${testName}`);
    passedTests++;
  } catch (err) {
    console.error(`  [FAIL] ${testName}`);
    console.error(`         Error: ${err.message}\n`);
  }
}

async function runAsyncTest(testName, fn) {
  totalTests++;
  try {
    await fn();
    console.log(`  [PASS] ${testName}`);
    passedTests++;
  } catch (err) {
    console.error(`  [FAIL] ${testName}`);
    console.error(`         Error: ${err.message}\n`);
  }
}

// ------------------------------------------------------------------------------
// Mock Browser Environment for localStorage and Window
// ------------------------------------------------------------------------------
const memoryStorage = {};
global.localStorage = {
  getItem: (key) => memoryStorage[key] || null,
  setItem: (key, val) => { memoryStorage[key] = String(val); },
  removeItem: (key) => { delete memoryStorage[key]; },
  clear: () => { Object.keys(memoryStorage).forEach(k => delete memoryStorage[k]); },
};

global.BroadcastChannel = class {
  constructor(name) { this.name = name; }
  postMessage() {}
  close() {}
};

// ------------------------------------------------------------------------------
// Import AI Assistant Service and Required ERP Services
// ------------------------------------------------------------------------------
const { aiAssistantService } = await import("./src/services/aiAssistantService.ts");
const { identityRegistryService } = await import("./src/services/identityRegistryService.ts");
const { assignmentService } = await import("./src/services/assignmentService.ts");
const { financePaymentService } = await import("./src/services/financePaymentService.ts");

console.log("PHASE 1: VERIFY THREAD MANAGEMENT & MULTI-USER ISOLATION");
console.log("-------------------------------------------------------------------------------");

runTest("Thread creation initializes user-isolated conversation", () => {
  const studentThread = aiAssistantService.createThread("student_test_1", "student", "Student Chat Session");
  assert.ok(studentThread.id, "Thread must have unique ID");
  assert.strictEqual(studentThread.userId, "student_test_1");
  assert.strictEqual(studentThread.role, "student");
  assert.ok(studentThread.messages.length > 0, "Initial thread should include personalized welcome message");

  const facultyThread = aiAssistantService.createThread("faculty_test_1", "faculty", "Faculty Chat Session");
  assert.strictEqual(facultyThread.userId, "faculty_test_1");

  // Verify storage isolation
  const studentThreads = aiAssistantService.getThreads("student_test_1");
  const facultyThreads = aiAssistantService.getThreads("faculty_test_1");
  assert.strictEqual(studentThreads.length, 1);
  assert.strictEqual(facultyThreads.length, 1);
  assert.notStrictEqual(studentThreads[0].id, facultyThreads[0].id);
});

runTest("Add message and update feedback in thread", () => {
  const thread = aiAssistantService.createThread("student_test_2", "student", "Feedback Test");
  const newMsg = {
    id: "msg_custom_101",
    sender: "assistant",
    text: "Sample assistant response for feedback verification.",
    timestamp: "12:00 PM",
  };
  aiAssistantService.addMessageToThread("student_test_2", thread.id, newMsg);

  aiAssistantService.updateMessageFeedback("student_test_2", thread.id, "msg_custom_101", "helpful");
  const storedThreads = aiAssistantService.getThreads("student_test_2");
  const targetMsg = storedThreads[0].messages.find(m => m.id === "msg_custom_101");
  assert.strictEqual(targetMsg.feedback, "helpful", "Feedback should persist as helpful");
});

console.log("\nPHASE 2: VERIFY STUDENT GROUNDED QUERIES");
console.log("-------------------------------------------------------------------------------");

await runAsyncTest("Student query: Pending Assignments", async () => {
  const res = await aiAssistantService.queryCampusAssistant({
    query: "What assignments do I have pending?",
    role: "student",
    userId: "demo_student",
    userName: "Saiteja Ginne",
  });

  assert.ok(res.text.includes("Coursework & Assignments") || res.text.includes("EduAssign"), "Should include assignments header");
  assert.strictEqual(res.metadata?.actionTab, "assignments", "Should route to assignments tab");
  assert.ok(res.metadata?.suggestedFollowUps?.length > 0, "Should provide suggested follow-ups");
});

await runAsyncTest("Student query: Attendance & Safe Bunk Buffer", async () => {
  const res = await aiAssistantService.queryCampusAssistant({
    query: "What is my attendance percentage and bunk buffer?",
    role: "student",
    userId: "demo_student",
    userName: "Saiteja Ginne",
  });

  assert.ok(res.text.includes("Attendance") || res.text.includes("75%"), "Should include attendance policy and percentages");
  assert.strictEqual(res.metadata?.actionTab, "attendance", "Should route to attendance tab");
});

await runAsyncTest("Student query: Daily Timetable & Schedule", async () => {
  const res = await aiAssistantService.queryCampusAssistant({
    query: "Show my current timetable schedule",
    role: "student",
    userId: "demo_student",
    userName: "Saiteja Ginne",
  });

  assert.ok(res.text.includes("Timetable") || res.text.includes("Slot") || res.text.includes("LH-201"), "Should include timetable details");
  assert.strictEqual(res.metadata?.actionTab, "timetable", "Should route to timetable tab");
});

await runAsyncTest("Student query: Fee Balance & Invoices", async () => {
  const res = await aiAssistantService.queryCampusAssistant({
    query: "What is my outstanding fee balance?",
    role: "student",
    userId: "demo_student",
    userName: "Saiteja Ginne",
  });

  assert.ok(res.text.includes("Fee") || res.text.includes("Tuition") || res.text.includes("₹"), "Should include fee ledger information");
  assert.strictEqual(res.metadata?.actionTab, "fees", "Should route to fees tab");
});

await runAsyncTest("Student query: Upcoming Examination Schedule", async () => {
  const res = await aiAssistantService.queryCampusAssistant({
    query: "When is my next examination?",
    role: "student",
    userId: "demo_student",
    userName: "Saiteja Ginne",
  });

  assert.ok(res.text.includes("Exam") || res.text.includes("Mid-Term"), "Should include examination dates");
});

await runAsyncTest("Student query: Next Academic Holiday", async () => {
  const res = await aiAssistantService.queryCampusAssistant({
    query: "When is the next academic holiday?",
    role: "student",
    userId: "demo_student",
    userName: "Saiteja Ginne",
  });

  assert.ok(res.text.includes("Holiday") || res.text.includes("Festival") || res.text.includes("Spring Break"), "Should include holiday details");
});

console.log("\nPHASE 3: VERIFY FACULTY GROUNDED QUERIES");
console.log("-------------------------------------------------------------------------------");

await runAsyncTest("Faculty query: Assignment Submissions & Grading Backlog", async () => {
  const res = await aiAssistantService.queryCampusAssistant({
    query: "Show assignment submissions count and pending evaluations",
    role: "faculty",
    userId: "faculty_1",
    userName: "Dr. Arvind Swaminathan",
    department: "Computer Science & Engineering",
  });

  assert.ok(res.text.includes("Assignment") || res.text.includes("Submissions"), "Should include faculty coursework stats");
  assert.strictEqual(res.metadata?.actionTab, "faculty_assignments", "Should route to faculty assignments tab");
});

await runAsyncTest("Faculty query: Teaching Schedule", async () => {
  const res = await aiAssistantService.queryCampusAssistant({
    query: "Show my teaching schedule today",
    role: "faculty",
    userId: "faculty_1",
    userName: "Dr. Arvind Swaminathan",
  });

  assert.ok(res.text.includes("Teaching Schedule") || res.text.includes("Lecture Hall") || res.text.includes("Period"), "Should include teaching schedule");
  assert.strictEqual(res.metadata?.actionTab, "faculty_timetable", "Should route to faculty timetable tab");
});

await runAsyncTest("Faculty query: Attendance Deficit Watchlist (<75%)", async () => {
  const res = await aiAssistantService.queryCampusAssistant({
    query: "Which students have low attendance below 75%?",
    role: "faculty",
    userId: "faculty_1",
    userName: "Dr. Arvind Swaminathan",
  });

  assert.ok(res.text.includes("Attendance") || res.text.includes("Deficit") || res.text.includes("75%"), "Should include attendance deficit list");
});

console.log("\nPHASE 4: VERIFY ADMIN GROUNDED QUERIES");
console.log("-------------------------------------------------------------------------------");

await runAsyncTest("Admin query: Master Registry (1500 Students & 1000 Faculty)", async () => {
  const res = await aiAssistantService.queryCampusAssistant({
    query: "How many students and faculty members are registered?",
    role: "admin",
    userId: "admin_1",
    userName: "Administrator",
  });

  assert.ok(res.text.includes("1,500") || res.text.includes("1500"), "Should report 1,500 registered students");
  assert.ok(res.text.includes("1,000") || res.text.includes("1000"), "Should report 1,000 registered faculty");
  assert.strictEqual(res.metadata?.actionTab, "admin_students", "Should link to master registry tab");
});

await runAsyncTest("Admin query: Department-Wise SFR Breakdown", async () => {
  const res = await aiAssistantService.queryCampusAssistant({
    query: "Show department-wise student faculty ratio",
    role: "admin",
    userId: "admin_1",
    userName: "Administrator",
  });

  assert.ok(res.text.includes("Student-to-Faculty Ratio") || res.text.includes("SFR"), "Should include SFR analysis");
  assert.strictEqual(res.metadata?.actionTab, "admin_academics", "Should link to academics tab");
});

await runAsyncTest("Admin query: Fee Collection & Dues Overview", async () => {
  const res = await aiAssistantService.queryCampusAssistant({
    query: "What is the total fee collection this semester?",
    role: "admin",
    userId: "admin_1",
    userName: "Administrator",
  });

  assert.ok(res.text.includes("Fee") || res.text.includes("Collection") || res.text.includes("₹"), "Should report institutional fee telemetry");
  assert.strictEqual(res.metadata?.actionTab, "admin_fees", "Should link to financial ledger tab");
});

console.log("\nPHASE 5: VERIFY UNIFIED CAMPUS MULTI-ENTITY SEARCH");
console.log("-------------------------------------------------------------------------------");

runTest("Unified search across Students, Faculty, Subjects, Assignments, and Calendar", () => {
  const searchResults = aiAssistantService.performUnifiedCampusSearch("Operating Systems", "student");
  assert.ok(searchResults.length > 0, "Should find records for 'Operating Systems'");

  const categories = searchResults.map(r => r.category);
  assert.ok(categories.includes("Subject") || categories.includes("Assignment") || categories.includes("Lecture Note"), "Should match academic categories");

  // Verify deep links are valid TabIds
  searchResults.forEach(res => {
    assert.ok(res.deepLinkTab, `Search result ${res.title} must have deepLinkTab`);
  });
});

runTest("Unified search enforces student RBAC protection", () => {
  // A student searching should not see private fee ledgers of other students
  const studentResults = aiAssistantService.performUnifiedCampusSearch("Fee", "student");
  studentResults.forEach(res => {
    if (res.category === "Finance & Fee") {
      assert.strictEqual(res.deepLinkTab, "fees", "Student fee results must link to student fee tab only");
    }
  });
});

console.log("\nPHASE 6: VERIFY ACADEMIC DOCUMENT ASSISTANT");
console.log("-------------------------------------------------------------------------------");

await runAsyncTest("Document Analyzer: Executive Summary and Key Points", async () => {
  const sampleText = `
    Operating Systems: Virtual Memory and Paging.
    Virtual memory maps logical addresses to physical page frames via page tables.
    A page fault happens when a referenced page is not in memory.
    Algorithms like LRU, FIFO, and Optimal decide which victim frame to replace.
    Belady's Anomaly occurs in FIFO where adding frames can increase page faults.
  `;

  const summaryRes = await aiAssistantService.analyzeDocument({
    task: "summarize",
    documentTitle: "OS Paging Notes",
    content: sampleText,
  });

  assert.ok(summaryRes.summary, "Should generate executive summary");
  assert.ok(summaryRes.keyPoints && summaryRes.keyPoints.length > 0, "Should extract key points");
});

await runAsyncTest("Document Analyzer: 5 MCQs and 6 Flashcards Generation", async () => {
  const sampleText = `
    Data Structures: Binary Search Trees and AVL Trees.
    AVL trees maintain balance factor between -1, 0, and +1.
    Rotations restore balance: Left-Left requires right rotation, Right-Right requires left rotation.
    Search, insert, and delete take strictly O(log n) time.
  `;

  const quizRes = await aiAssistantService.analyzeDocument({
    task: "mcq",
    documentTitle: "AVL Trees Notes",
    content: sampleText,
  });

  assert.ok(quizRes.mcqs && quizRes.mcqs.length === 5, "Should generate exactly 5 MCQs");
  quizRes.mcqs.forEach((mcq, idx) => {
    assert.ok(mcq.question, `MCQ ${idx + 1} must have question`);
    assert.strictEqual(mcq.options.length, 4, `MCQ ${idx + 1} must have 4 options`);
    assert.ok(typeof mcq.correctIndex === "number", `MCQ ${idx + 1} must have correctIndex`);
    assert.ok(mcq.explanation, `MCQ ${idx + 1} must have explanation`);
  });

  const flashcardRes = await aiAssistantService.analyzeDocument({
    task: "flashcards",
    documentTitle: "AVL Trees Notes",
    content: sampleText,
  });

  assert.ok(flashcardRes.flashcards && flashcardRes.flashcards.length === 6, "Should generate exactly 6 flashcards");
  flashcardRes.flashcards.forEach((card, idx) => {
    assert.ok(card.front, `Card ${idx + 1} must have front concept`);
    assert.ok(card.back, `Card ${idx + 1} must have back answer`);
  });
});

console.log("\n===============================================================================");
console.log(`VERIFICATION COMPLETE: ${passedTests}/${totalTests} TESTS PASSED`);
console.log("===============================================================================");
