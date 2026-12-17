// Degree certificate uploads for registered doctors (UG and PG, both required).
import axios from "axios";

export const KINDS = [
  { kind: "ug", title: "Undergraduate degree (UG)", hint: "For example your MBBS or BDS certificate." },
  { kind: "pg", title: "Postgraduate degree (PG)", hint: "For example your MD, MS or DNB certificate." },
];
export const ACCEPT = ".pdf,.jpg,.jpeg,application/pdf,image/jpeg";
export const MAX_BYTES = 5 * 1024 * 1024;
const isAllowed = (file) => /\.(pdf|jpe?g)$/i.test(file.name) && ["application/pdf", "image/jpeg", ""].includes(file.type);

const authHeaders = () => ({ Authorization: `Bearer ${localStorage.getItem("jwtToken")}` });

/** Why a picked file can't be used, or "" when it's fine. */
export function fileProblem(file) {
  if (!file) return "Upload this certificate.";
  if (!isAllowed(file)) return "Upload a PDF or a JPG/JPEG image.";
  if (file.size > MAX_BYTES) return "The file is too large. Upload one under 5 MB.";
  return "";
}

/** Uploads one certificate; resolves to its saved details. */
export async function uploadDegree(url, kind, file) {
  const { data } = await axios.put(`${url}/api/doctor/documents/${kind}`, file, {
    headers: {
      ...authHeaders(),
      "Content-Type": file.type || "application/octet-stream",
      "X-File-Name": encodeURIComponent(file.name),
    },
  });
  return data.document;
}
