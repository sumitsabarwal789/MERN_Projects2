/** Sends a stored degree certificate inline, never cached. */
export function sendDocument(res, doc) {
  // .lean() returns a BSON Binary; its .buffer holds the bytes.
  const bytes = Buffer.from(doc.data.buffer ?? doc.data);
  res.set({
    "Content-Type": doc.mimeType,
    "Content-Length": bytes.length,
    "Content-Disposition": `inline; filename="${doc.filename.replace(/"/g, "")}"`,
    "X-Content-Type-Options": "nosniff",
    "Cache-Control": "private, no-store",
  });
  res.send(bytes);
}
