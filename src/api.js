export const BASE = "http://localhost:8080";

async function req(path, options = {}) {
  const r = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!r.ok && r.status !== 204) throw new Error(`${r.status}`);
  if (r.status === 204) return null;
  return r.json();
}

export const api = {
  // Batches
  getBatches:        ()           => req("/batches"),
  getBatch:          (id)         => req(`/batches/id/${id}`),
  createBatch:       (data)       => req("/batches",          { method:"POST", body:JSON.stringify(data) }),
  updateBatch:       (id, data)   => req(`/batches/id/${id}`, { method:"PUT",  body:JSON.stringify(data) }),
  deleteBatch:       (id)         => req(`/batches/id/${id}`, { method:"DELETE" }),

  // Students
  getStudentsByBatch:(batchId)    => req(`/students/batch/${batchId}`),
  createStudent:     (data)       => req("/students",          { method:"POST", body:JSON.stringify(data) }),
  updateStudent:     (id, data)   => req(`/students/id/${id}`, { method:"PUT",  body:JSON.stringify(data) }),
  deleteStudent:     (id)         => req(`/students/id/${id}`, { method:"DELETE" }),
};