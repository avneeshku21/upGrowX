// utils/generateId.js — readable ID generators

// Student ID: GM2025001, GM2025002 …
async function generateStudentId(Student) {
  const year = new Date().getFullYear();
  const count = await Student.countDocuments();
  const seq = String(count + 1).padStart(3, "0");
  return `GM${year}${seq}`;
}

// Certificate ID: GM-CERT-WD-2025-001
async function generateCertId(Certificate) {
  const year = new Date().getFullYear();
  const count = await Certificate.countDocuments();
  const seq = String(count + 1).padStart(3, "0");
  return `GM-CERT-${year}-${seq}`;
}

// Generic short random ID
function shortId(prefix = "id") {
  return `${prefix}_${Math.random().toString(36).slice(2, 11)}`;
}

module.exports = { generateStudentId, generateCertId, shortId };
