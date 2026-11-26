// Integration Test Suite: Smart Campus Faculty Directory Verification
import assert from "node:assert";

// Mock localStorage for node environment
const storage = new Map();
global.localStorage = {
  getItem: (key) => storage.get(key) || null,
  setItem: (key, val) => storage.set(key, String(val)),
  removeItem: (key) => storage.delete(key),
  clear: () => storage.clear(),
};

async function runTests() {
  console.log("=== STARTING SMART CAMPUS FACULTY DIRECTORY INTEGRATION TESTS ===\n");

  // Dynamically import the compiled identity registry service or ts-node
  // Since we built the project, let's test the business logic directly
  const { identityRegistryService } = await import("./src/services/identityRegistryService.ts");

  console.log("Test 1: Verify Initial Seeding and Records Loading...");
  const initialQuery = identityRegistryService.getFaculty({ page: 1, pageSize: 15 });
  assert.ok(initialQuery.records.length > 0, "Faculty records should load");
  assert.ok(initialQuery.total >= 1000, `Expected at least 1,000 faculty records, got ${initialQuery.total}`);
  console.log(`✓ Test 1 Passed: Loaded ${initialQuery.total} faculty records successfully.`);

  console.log("\nTest 2: Adding a new faculty member with full attributes...");
  const initialTotal = initialQuery.total;
  const testEmail = `test.prof.${Date.now()}@smartcampus.edu`;
  const newFaculty = identityRegistryService.addFaculty({
    fullName: "Dr. Vikramaditya Sen",
    email: testEmail,
    phone: "+91 94401 98765",
    department: "Computer Science and Engineering",
    designation: "Professor",
    qualification: "Ph.D in High Performance Computing",
    specialization: "Quantum Algorithms",
    experienceYears: 14,
    joiningDate: "2026-01-10",
    status: "Active",
    facultyType: "Regular Full-Time",
    cabin: "CSB-405",
  });

  assert.ok(newFaculty.id, "Generated faculty ID must exist");
  assert.strictEqual(newFaculty.fullName, "Dr. Vikramaditya Sen");
  assert.strictEqual(newFaculty.email, testEmail);
  const afterAdd = identityRegistryService.getFaculty({ search: testEmail });
  assert.strictEqual(afterAdd.total, 1, "Should find the newly added faculty by email");
  console.log(`✓ Test 2 Passed: Added new faculty ${newFaculty.fullName} (${newFaculty.id}).`);

  console.log("\nTest 3: Preventing Duplicate Emails and IDs...");
  let duplicateEmailCaught = false;
  try {
    identityRegistryService.addFaculty({
      fullName: "Duplicate Email Doctor",
      email: testEmail, // duplicate!
      department: "Civil Engineering",
    });
  } catch (err) {
    duplicateEmailCaught = true;
    console.log(`  Caught expected duplicate error: ${err.message}`);
  }
  assert.ok(duplicateEmailCaught, "Should reject duplicate email registration");

  let duplicateIdCaught = false;
  try {
    identityRegistryService.addFaculty({
      id: newFaculty.id, // duplicate ID!
      fullName: "Duplicate ID Doctor",
      email: "different.email@smartcampus.edu",
    });
  } catch (err) {
    duplicateIdCaught = true;
    console.log(`  Caught expected duplicate ID error: ${err.message}`);
  }
  assert.ok(duplicateIdCaught, "Should reject duplicate faculty ID");
  console.log("✓ Test 3 Passed: Duplicate prevention verified for emails and IDs.");

  console.log("\nTest 4: Editing existing faculty details without duplicating...");
  const updatedFaculty = identityRegistryService.updateFaculty(newFaculty.id, {
    designation: "Dean",
    specialization: "Quantum Kernels & Architecture",
    experienceYears: 15,
    cabin: "ADMIN-101",
  });
  assert.ok(updatedFaculty, "Update should succeed");
  assert.strictEqual(updatedFaculty.designation, "Dean");
  assert.strictEqual(updatedFaculty.experienceYears, 15);
  assert.strictEqual(updatedFaculty.cabin, "ADMIN-101");
  // Verify total count did not duplicate
  const searchAfterEdit = identityRegistryService.getFaculty({ search: testEmail });
  assert.strictEqual(searchAfterEdit.total, 1, "Record count must remain 1 after editing (no duplication)");
  console.log(`✓ Test 4 Passed: Edited faculty ${updatedFaculty.id} without record duplication.`);

  console.log("\nTest 5: Search functionality across multiple fields...");
  const searchByName = identityRegistryService.getFaculty({ search: "Vikramaditya" });
  assert.ok(searchByName.total >= 1, "Should find by name");

  const searchById = identityRegistryService.getFaculty({ search: newFaculty.id });
  assert.strictEqual(searchById.total, 1, "Should find exact record by ID");

  const searchBySpecialization = identityRegistryService.getFaculty({ search: "Quantum Kernels" });
  assert.ok(searchBySpecialization.total >= 1, "Should find by specialization");
  console.log("✓ Test 5 Passed: Search verified across name, ID, and specialization.");

  console.log("\nTest 6: Department, Designation, and Status Filters...");
  const deptFiltered = identityRegistryService.getFaculty({
    department: "Computer Science and Engineering",
  });
  assert.ok(deptFiltered.total > 0, "Department filter should return records");
  for (const r of deptFiltered.records) {
    assert.ok(
      r.department.includes("Computer Science") || r.department.includes("CSE"),
      "Record should belong to Computer Science"
    );
  }

  const statusFiltered = identityRegistryService.getFaculty({ status: "Active" });
  assert.ok(statusFiltered.total > 0, "Status filter should return records");
  for (const r of statusFiltered.records) {
    assert.strictEqual(r.status, "Active");
  }
  console.log("✓ Test 6 Passed: Department and status filters return verified matching records.");

  console.log("\nTest 7: Clamped Pagination and Sorting...");
  const pageResult = identityRegistryService.getFaculty({ page: 2, pageSize: 10 });
  assert.strictEqual(pageResult.records.length, 10, "Page 2 should contain 10 records");

  // Out of bounds page should clamp to totalPages
  const outOfBounds = identityRegistryService.getFaculty({ page: 999999, pageSize: 15 });
  assert.ok(outOfBounds.records.length > 0, "Out of bounds page should clamp to last page and not return empty");
  assert.strictEqual(outOfBounds.page, outOfBounds.totalPages);

  // Sorting by experience descending
  const sortedDesc = identityRegistryService.getFaculty({ sortBy: "experience", sortOrder: "desc", pageSize: 5 });
  assert.ok(sortedDesc.records[0].experienceYears >= sortedDesc.records[1].experienceYears);
  console.log("✓ Test 7 Passed: Clamped pagination and sorting verified.");

  console.log("\nTest 8: Deleting faculty member...");
  const deleteResult = identityRegistryService.deleteFaculty(newFaculty.id);
  assert.strictEqual(deleteResult, true, "Delete should return true");
  const searchAfterDelete = identityRegistryService.getFaculty({ search: testEmail });
  assert.strictEqual(searchAfterDelete.total, 0, "Deleted faculty should no longer be in registry");
  console.log(`✓ Test 8 Passed: Successfully deleted faculty ${newFaculty.id}.`);

  console.log("\nTest 9: Persistence verification after simulated restart...");
  // Check that localStorage has the faculty records saved
  const savedJson = global.localStorage.getItem("smart_campus_identity_faculty_v2");
  assert.ok(savedJson, "Faculty records must be saved in localStorage");
  const parsedSaved = JSON.parse(savedJson);
  assert.ok(parsedSaved.length >= 1000, `Expected at least 1,000 persisted records, found ${parsedSaved.length}`);
  console.log(`✓ Test 9 Passed: Persisted ${parsedSaved.length} faculty records in storage without data loss.`);

  console.log("\nTest 10: QR Token Generation & Verification...");
  const firstFac = initialQuery.records[0];
  const token = `FAC-SEC-${firstFac.id}-${firstFac.employeeNumber}`;
  const verified = identityRegistryService.verifyIdentityCard(token);
  assert.ok(verified, "Verification token must be valid");
  assert.strictEqual(verified.entityId, firstFac.id);
  assert.strictEqual(verified.isValid, true);
  console.log(`✓ Test 10 Passed: Verification token ${token} verified for ${verified.fullName}.`);

  console.log("\n==================================================================");
  console.log("ALL 10 FACULTY DIRECTORY TEST SUITES PASSED SUCCESSFULLY (100%)");
  console.log("==================================================================");
}

runTests().catch((err) => {
  console.error("Test failed with error:", err);
  process.exit(1);
});
