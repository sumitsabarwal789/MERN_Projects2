export const formatDuration = (ms) => {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = String(Math.floor((total % 3600) / 60)).padStart(2, "0");
  const s = String(total % 60).padStart(2, "0");
  return h ? `${h}:${m}:${s}` : `${m}:${s}`;
};

// A short two-note chime for "someone joined" and new messages. No audio file needed.
export function playChime() {
  if (typeof AudioContext === "undefined") return;
  try {
    const ctx = new AudioContext();
    const gain = ctx.createGain();
    gain.connect(ctx.destination);
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.08, ctx.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.5);
    [660, 880].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.frequency.value = freq;
      osc.connect(gain);
      osc.start(ctx.currentTime + i * 0.12);
      osc.stop(ctx.currentTime + 0.5);
    });
    setTimeout(() => ctx.close(), 800);
  } catch {
    // Audio isn't available; the visual cue is enough.
  }
}

// Plain-text record of the consultation the user can keep.
export function buildSummary({ code, role, duration, messages, notes }) {
  const lines = [
    "DocBook live consultation",
    `Date: ${new Date().toLocaleString("en-IN")}`,
    `Consultation code: ${code}`,
    `You joined as: ${role}`,
    `Connected for: ${duration ? formatDuration(duration) : "not connected"}`,
    "",
  ];
  const shared = messages.filter((m) => m.kind === "note");
  if (shared.length) {
    lines.push("Doctor's notes", "--------------");
    shared.forEach((m) => lines.push(`[${new Date(m.at).toLocaleTimeString("en-IN")}]`, m.text, ""));
  }
  if (notes?.trim() && role === "doctor") {
    lines.push("My private notes", "----------------", notes.trim(), "");
  }
  const chat = messages.filter((m) => m.kind !== "note");
  if (chat.length) {
    lines.push("Chat", "----");
    chat.forEach((m) => lines.push(`[${new Date(m.at).toLocaleTimeString("en-IN")}] ${m.role === role ? "You" : m.role}: ${m.text}`));
  }
  return lines.join("\n");
}

export function downloadText(filename, text) {
  const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
