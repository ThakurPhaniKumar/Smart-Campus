import assert from "node:assert";

// Mock localStorage for node environment
const storage = new Map();
global.localStorage = {
  getItem: (key) => storage.get(key) || null,
  setItem: (key, val) => storage.set(key, String(val)),
  removeItem: (key) => storage.delete(key),
  clear: () => storage.clear(),
};

async function runAdvancedTests() {
  console.log("=== STARTING ADVANCED FACULTY MANAGEMENT SYSTEM VERIFICATION ===\n");

  const { identityRegistryService } = await import("./src/services/identityRegistryService.ts");

  console.log("Suite 1: Faculty Dashboard & Department-wise Statistics...");
  const dashStats = identityRegistryService.getFacultyDashboardStats();
  assert.ok(dashStats.totalFaculty >= 1000, `Total faculty should be >= 1000, got ${dashStats.totalFaculty}`);
  assert.ok(dashStats.activeFaculty > 0, "Active faculty must be > 0");
  assert.ok(dashStats.onLeaveFaculty >= 0, "On leave faculty must be non-negative");
  assert.ok(dashStats.avgWorkloadHours > 0, `Average workload should be positive, got ${dashStats.avgWorkloadHours}`);
  assert.strictEqual(dashStats.departmentStats.length, 12, "Must contain all 12 institutional departments");

  // Verify first department has SFR and workload
  const cseDept = dashStats.departmentStats.find((d) => d.code === "CSE");
  assert.ok(cseDept, "CSE Department must exist");
  assert.ok(cseDept.totalFaculty > 0, "CSE must have registered faculty");
  assert.ok(cseDept.sfr !== "N/A", "CSE must calculate student-faculty ratio");
  console.log(`✓ Suite 1 Passed: Dashboard stats verified across 12 departments (CSE: ${cseDept.totalFaculty} faculty, SFR: ${cseDept.sfr}:1, Avg Workload: ${cseDept.avgWorkload}h).`);

  console.log("\nSuite 2: Academic Workload Management & Capacity Allocation...");
  const firstFaculty = identityRegistryService.getFaculty({ pageSize: 1 }).records[0];
  const originalWorkload = firstFaculty.weeklyWorkloadHours;
  const updatedWorkload = identityRegistryService.updateFacultyWorkload(firstFaculty.id, {
    weeklyWorkloadHours: 19,
    maxWorkloadHours: 22,
    assignedSubjects: [
      { code: "CS501", name: "Advanced Distributed Architecture", hoursPerWeek: 4 },
      { code: "CS502", name: "High Performance Cloud Computing", hoursPerWeek: 4 },
    ],
    assignedCourses: ["M.Tech CSE", "Ph.D Computing"],
    assignedClasses: ["MTech-1A", "MTech-2B"],
  });

  assert.ok(updatedWorkload, "Workload update must return updated faculty record");
  assert.strictEqual(updatedWorkload.weeklyWorkloadHours, 19);
  assert.strictEqual(updatedWorkload.maxWorkloadHours, 22);
  assert.strictEqual(updatedWorkload.assignedSubjects.length, 2);
  assert.strictEqual(updatedWorkload.assignedCourses.length, 2);

  // Verify audit log has the workload update activity
  const latestActivity = updatedWorkload.activityHistory[0];
  assert.ok(latestActivity, "Activity history must record workload modification");
  assert.strictEqual(latestActivity.adminAction, "WORKLOAD_UPDATED");
  console.log(`✓ Suite 2 Passed: Workload allocated to 19 hrs/week with audit trail logging.`);

  console.log("\nSuite 3: Document Management (Credentials, Verification, Deletion)...");
  // Check that mock faculty has seeded documents
  assert.ok(firstFaculty.documents && firstFaculty.documents.length > 0, "Faculty should have seeded qualification documents");

  // Add new credential document
  const newDoc = identityRegistryService.addFacultyDocument(firstFaculty.id, {
    name: "Doctoral Dissertation Defense Certificate",
    type: "Ph.D Defense Order",
    category: "Degree",
    verified: false,
    uploadedDate: "2026-03-01",
    fileUrl: "/docs/phd_defense.pdf",
    sizeFormatted: "3.2 MB",
  });
  assert.ok(newDoc, "New document should be created");
  assert.strictEqual(newDoc.verified, false);

  // Admin verifies document
  const verifiedDoc = identityRegistryService.updateFacultyDocument(firstFaculty.id, newDoc.id, {
    verified: true,
  });
  assert.ok(verifiedDoc, "Document verification should succeed");
  assert.strictEqual(verifiedDoc.verified, true);

  // Admin deletes document
  const deleteDocSuccess = identityRegistryService.deleteFacultyDocument(firstFaculty.id, newDoc.id);
  assert.strictEqual(deleteDocSuccess, true, "Document deletion should succeed");
  console.log(`✓ Suite 3 Passed: Document archiving, verification toggle, and deletion verified.`);

  console.log("\nSuite 4: Workload Filter Querying (Optimal, Overloaded, Underloaded)...");
  const normalQuery = identityRegistryService.getFaculty({ workloadStatus: "NORMAL" });
  assert.ok(normalQuery.total > 0, "Should find faculty with normal workload");
  for (const f of normalQuery.records) {
    assert.ok(
      f.weeklyWorkloadHours >= 12 && f.weeklyWorkloadHours <= f.maxWorkloadHours,
      "Normal workload should be within 12 - maxWorkloadHours"
    );
  }
  console.log(`✓ Suite 4 Passed: Workload filtering returned ${normalQuery.total} faculty within optimal capacity.`);

  console.log("\nSuite 5: Activity History and Admin Audit Actions...");
  const addAuditSuccess = identityRegistryService.addFacultyActivity(firstFaculty.id, {
    event: "Promoted to Senior Research Chair by Board of Governors",
    role: "Administrative Action",
    adminAction: "CHAIR_APPOINTMENT",
    adminActor: "Dean of Faculty",
  });
  assert.strictEqual(addAuditSuccess, true);
  const facultyAfterAudit = identityRegistryService.getFacultyById(firstFaculty.id);
  assert.ok(facultyAfterAudit);
  assert.strictEqual(facultyAfterAudit.activityHistory[0].adminAction, "CHAIR_APPOINTMENT");
  console.log("✓ Suite 5 Passed: Administrative audit history logged and verified.");

  console.log("\n==================================================================");
  console.log("ALL ADVANCED FACULTY MANAGEMENT TEST SUITES PASSED (100%)");
  console.log("==================================================================");
}

runAdvancedTests().catch((err) => {
  console.error("Test failed with error:", err);
  process.exit(1);
});
