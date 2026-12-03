import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  KeyRound,
  Loader2,
  RefreshCw,
  Stethoscope,
  User,
  Video,
  X,
} from "lucide-react";
import { useSocket } from "../context/UserContext";
import { useHospitalDoctorStore } from "../components/store";

// Readable codes like "k7f-q2m-x9p" (no 0/o/1/l/i to avoid mix-ups).
const ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789";
const generateCode = () => {
  const chars = Array.from(crypto.getRandomValues(new Uint8Array(9)), (b) => ALPHABET[b % ALPHABET.length]).join("");
  return `${chars.slice(0, 3)}-${chars.slice(3, 6)}-${chars.slice(6)}`;
};

function RoleCard({ icon: Icon, title, description, onClick, accent }) {
  return (
    <button
      onClick={onClick}
      className={`group flex w-full items-start gap-4 rounded-2xl bg-white/[0.03] p-5 text-left ring-1 ring-white/10 transition hover:bg-white/[0.06] ${accent.ring}`}
    >
      <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${accent.icon}`}>
        <Icon size={24} />
      </span>
      <span className="flex-1">
        <span className="block font-semibold text-white">{title}</span>
        <span className="mt-1 block text-sm text-gray-400">{description}</span>
      </span>
      <ArrowRight size={20} className="mt-3 text-gray-600 transition group-hover:translate-x-1 group-hover:text-white" />
    </button>
  );
}

export default function Confirm() {
  const navigate = useNavigate();
  const socket = useSocket();
  const { joiningCode, setJoiningCode } = useHospitalDoctorStore();

  const [role, setRole] = useState("");
  const [doctorCode, setDoctorCode] = useState("");
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (role === "patient" && !joiningCode) setJoiningCode(generateCode());
  }, [role, joiningCode, setJoiningCode]);

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(joiningCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Couldn't access the clipboard. Copy the code manually.");
    }
  };

  const startAsPatient = () =>
    navigate(`/room/${joiningCode}`, { state: { role: "patient" } });

  const joinAsDoctor = (e) => {
    e.preventDefault();
    const code = doctorCode.trim().toLowerCase();
    if (!code) return setError("Enter the code the patient shared with you.");
    if (!socket?.connected) {
      return setError("Can't reach the server right now. Check your connection and try again.");
    }
    setChecking(true);
    setError("");
    socket.timeout(5000).emit("room:check", { joiningCode: code }, (err, res) => {
      setChecking(false);
      if (err) return setError("The server didn't respond. Please try again.");
      if (!res.exists)
        return setError("No active consultation for this code. Make sure the patient is waiting in their room.");
      if (res.full) return setError("This consultation already has a doctor.");
      navigate(`/room/${code}`, { state: { role: "doctor" } });
    });
  };

  const back = () => {
    setRole("");
    setError("");
  };

  return (
    <div className="min-h-screen bg-gray-950 px-4 pt-28 pb-12 text-white">
      <div className="relative mx-auto w-full max-w-lg rounded-3xl bg-gray-900 p-6 ring-1 ring-white/10 shadow-2xl sm:p-8">
        <button
          onClick={() => navigate("/search")}
          className="absolute right-4 top-4 rounded-full p-2 text-gray-500 transition hover:bg-white/5 hover:text-white"
          aria-label="Close"
        >
          <X size={20} />
        </button>

        <div className="mb-8 flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
            <Video size={22} />
          </span>
          <div>
            <h1 className="text-xl font-semibold">Live Consultation</h1>
            <p className="text-sm text-gray-400">Private one-on-one video call</p>
          </div>
        </div>

        {!role && (
          <div className="space-y-3">
            <p className="mb-4 text-sm text-gray-300">How are you joining today?</p>
            <RoleCard
              icon={User}
              title="I'm a patient"
              description="Open a consultation room and share its code with your doctor."
              onClick={() => setRole("patient")}
              accent={{ icon: "bg-emerald-500/15 text-emerald-400", ring: "hover:ring-emerald-500/40" }}
            />
            <RoleCard
              icon={Stethoscope}
              title="I'm a doctor"
              description="Join a patient's room using the code they shared."
              onClick={() => setRole("doctor")}
              accent={{ icon: "bg-sky-500/15 text-sky-400", ring: "hover:ring-sky-500/40" }}
            />
          </div>
        )}

        {role === "patient" && (
          <div>
            <h2 className="text-lg font-semibold">Your consultation code</h2>
            <p className="mt-1 text-sm text-gray-400">
              Send this code to your doctor, then open your room and wait for them to join.
            </p>

            <div className="mt-5 flex items-center gap-2 rounded-2xl bg-gray-950 p-2 ring-1 ring-white/10">
              <KeyRound size={18} className="ml-2 shrink-0 text-gray-500" />
              <code className="flex-1 truncate font-mono text-xl tracking-wider text-emerald-300">
                {joiningCode || "…"}
              </code>
              <button
                onClick={copyCode}
                disabled={!joiningCode}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3 py-2 text-sm font-medium transition hover:bg-white/15"
              >
                {copied ? <Check size={16} /> : <Copy size={16} />}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
            <button
              onClick={() => setJoiningCode(generateCode())}
              className="mt-3 inline-flex items-center gap-1.5 text-xs text-gray-500 transition hover:text-gray-300"
            >
              <RefreshCw size={12} /> Generate a new code
            </button>

            {error && <p className="mt-4 text-sm text-red-400">{error}</p>}

            <div className="mt-8 flex gap-3">
              <button
                onClick={back}
                className="inline-flex items-center gap-2 rounded-xl bg-white/5 px-4 py-2.5 text-sm font-medium transition hover:bg-white/10"
              >
                <ArrowLeft size={16} /> Back
              </button>
              <button
                onClick={startAsPatient}
                disabled={!joiningCode}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 font-medium transition hover:bg-emerald-500 disabled:opacity-50"
              >
                Open my room <ArrowRight size={18} />
              </button>
            </div>
          </div>
        )}

        {role === "doctor" && (
          <form onSubmit={joinAsDoctor}>
            <h2 className="text-lg font-semibold">Join a consultation</h2>
            <p className="mt-1 text-sm text-gray-400">
              Enter the code your patient shared with you.
            </p>

            <label htmlFor="joiningCode" className="sr-only">
              Joining code
            </label>
            <div className="mt-5 flex items-center gap-2 rounded-2xl bg-gray-950 px-3 ring-1 ring-white/10 focus-within:ring-sky-500/60">
              <KeyRound size={18} className="shrink-0 text-gray-500" />
              <input
                id="joiningCode"
                value={doctorCode}
                onChange={(e) => {
                  setDoctorCode(e.target.value);
                  setError("");
                }}
                placeholder="e.g. k7f-q2m-x9p"
                autoComplete="off"
                autoFocus
                className="w-full bg-transparent py-3.5 font-mono text-lg tracking-wider text-white placeholder:text-gray-600 focus:outline-none"
              />
            </div>

            {error && <p className="mt-4 text-sm text-red-400">{error}</p>}

            <div className="mt-8 flex gap-3">
              <button
                type="button"
                onClick={back}
                className="inline-flex items-center gap-2 rounded-xl bg-white/5 px-4 py-2.5 text-sm font-medium transition hover:bg-white/10"
              >
                <ArrowLeft size={16} /> Back
              </button>
              <button
                type="submit"
                disabled={!doctorCode.trim() || checking}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 font-medium transition hover:bg-sky-500 disabled:opacity-50"
              >
                {checking ? <Loader2 size={18} className="animate-spin" /> : null}
                {checking ? "Checking code…" : "Join consultation"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
