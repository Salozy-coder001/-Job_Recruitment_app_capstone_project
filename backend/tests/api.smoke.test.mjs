process.env.NODE_ENV = "test";
import assert from "node:assert/strict";

const { default: app } = await import("../src/server.js");

const server = app.listen(0);
const port = server.address().port;
const baseUrl = `http://127.0.0.1:${port}`;

async function jsonFetch(path, options = {}) {
  const res = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

try {
  // 1. Health & Public Catalog
  const health = await jsonFetch("/api/health");
  assert.equal(health.status, 200);
  assert.equal(health.data.status, "ok");

  const jobs = await jsonFetch("/api/jobs");
  assert.equal(jobs.status, 200);
  assert.ok(Array.isArray(jobs.data.jobs) && jobs.data.jobs.length > 0);

  // 2. Validation check (invalid register payload)
  const badReg = await jsonFetch("/api/auth/register", {
    method: "POST",
    body: JSON.stringify({ name: "A", email: "", password: "12" }),
  });
  assert.equal(badReg.status, 400);

  // 3. Unauthorized access check on protected route
  const unauth = await jsonFetch("/api/users/profile");
  assert.equal(unauth.status, 401);

  // 4. Register temporary employer, CRUD job lifecycle, and role enforcement
  const empEmail = `smoke-emp-${Date.now()}@example.com`;
  const empReg = await jsonFetch("/api/auth/register", {
    method: "POST",
    body: JSON.stringify({
      name: "Smoke Employer",
      email: empEmail,
      password: "TestPassword123!",
      role: "EMPLOYER",
      companyName: "Smoke Test Corp",
    }),
  });
  assert.equal(empReg.status, 201);
  const empToken = empReg.data.token;

  // Employer cannot access Admin analytics (RBAC 403)
  const forbiddenAdmin = await jsonFetch("/api/analytics/admin", {
    headers: { Authorization: `Bearer ${empToken}` },
  });
  assert.equal(forbiddenAdmin.status, 403);

  // Create Job -> Read Job -> Update Job -> Delete Job
  const createdJob = await jsonFetch("/api/jobs", {
    method: "POST",
    headers: { Authorization: `Bearer ${empToken}` },
    body: JSON.stringify({
      title: "Smoke QA Engineer",
      industry: "Software & Cloud AI",
      location: "Remote",
      description: "Automated smoke test role covering CRUD and validation.",
      requiredSkills: ["JavaScript", "SQL"],
    }),
  });
  assert.equal(createdJob.status, 201);
  const jobId = createdJob.data.job.id;

  const updatedJob = await jsonFetch(`/api/jobs/${jobId}`, {
    method: "PUT",
    headers: { Authorization: `Bearer ${empToken}` },
    body: JSON.stringify({ status: "CLOSED" }),
  });
  assert.equal(updatedJob.status, 200);
  assert.equal(updatedJob.data.job.status, "CLOSED");

  const deletedJob = await jsonFetch(`/api/jobs/${jobId}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${empToken}` },
  });
  assert.equal(deletedJob.status, 200);

  // 5. ATS Analysis endpoint
  const ats = await jsonFetch("/api/ats/analyze", {
    method: "POST",
    body: JSON.stringify({
      resumeText: "React TypeScript Node.js Express MySQL Docker REST API",
      targetRole: "Full Stack Developer",
    }),
  });
  assert.equal(ats.status, 200);
  assert.equal(typeof ats.data.analysis.score, "number");

  // 6. Serverless cold-start JWT re-hydration check
  const { signToken } = await import("../src/middleware/auth.js");
  const coldToken = signToken({
    id: `cold_${Date.now()}`,
    email: `cold-${Date.now()}@example.com`,
    role: "JOB_SEEKER",
    name: "Cold Start Seeker",
    isCustomer: true,
    isVendor: false,
    activeSegment: "CUSTOMER",
  });
  const coldProfile = await jsonFetch("/api/users/profile", {
    headers: { Authorization: `Bearer ${coldToken}` },
  });
  assert.equal(coldProfile.status, 200);
  assert.equal(coldProfile.data.user.name, "Cold Start Seeker");

  // Profile avatar update & persistence check
  const tinyPng = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=";
  const avatarSave = await jsonFetch("/api/users/profile", {
    method: "PUT",
    headers: { Authorization: `Bearer ${coldToken}` },
    body: JSON.stringify({ avatarUrl: tinyPng }),
  });
  assert.equal(avatarSave.status, 200);
  assert.equal(avatarSave.data.user.avatarUrl, tinyPng);

  // 7. FlateDecode compressed PDF text extraction & binary gibberish rejection
  const zlib = await import("node:zlib");
  const compressedStream = zlib.default.deflateSync(
    Buffer.from("BT /F1 12 Tf 72 720 Td (Salome Senior React TypeScript Node.js PostgreSQL Developer) Tj ET", "latin1")
  );
  const compressedPdf = Buffer.concat([
    Buffer.from("%PDF-1.4\n1 0 obj << /Length " + compressedStream.length + " >>\nstream\n", "latin1"),
    compressedStream,
    Buffer.from("\nendstream\nendobj\n%%EOF", "latin1"),
  ]);
  const pdfFd = new FormData();
  pdfFd.append("file", new Blob([compressedPdf], { type: "application/pdf" }), "Compressed_CV.pdf");
  pdfFd.append("targetRole", "Full Stack Developer");
  const pdfAnalyzeRes = await fetch(`${baseUrl}/api/ats/analyze`, { method: "POST", body: pdfFd });
  const pdfAnalyzeData = await pdfAnalyzeRes.json();
  assert.equal(pdfAnalyzeRes.status, 200);
  assert.ok(pdfAnalyzeData.extractedText.includes("React"));
  assert.ok(pdfAnalyzeData.analysis.extractedSkills.includes("React"));
  assert.equal(typeof pdfAnalyzeData.analysis.score, "number");

  const scannedFd = new FormData();
  scannedFd.append(
    "file",
    new Blob([Buffer.from("%PDF-1.4\nstream\nkqGM/ JP*%E_gc*=7JV<4.>N<QZZ43aUE3\nendstream", "latin1")], {
      type: "application/pdf",
    }),
    "Scanned_Binary.pdf"
  );
  const scannedRes = await fetch(`${baseUrl}/api/ats/analyze`, { method: "POST", body: scannedFd });
  assert.equal(scannedRes.status, 400);

  console.log("TALENTBRIDGE_SMOKE_TESTS_PASSED");
} finally {
  server.close();
}
