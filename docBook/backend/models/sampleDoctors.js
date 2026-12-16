/**
 * Placeholder doctors shown for any hospital, so the booking flow can be demoed.
 * These are NOT real people. The API marks them `sample: true` and the UI labels them.
 */
const POOL = [
  { name: "Dr. Ananya Rao", specialization: "General Physician", qualification: "MBBS, MD (General Medicine)", fee: 500, onlineFee: 400 },
  { name: "Dr. Rohit Verma", specialization: "Pediatrician", qualification: "MBBS, MD (Pediatrics)", fee: 600, onlineFee: 450 },
  { name: "Dr. Meera Iyer", specialization: "Gynecologist", qualification: "MBBS, MS (OBG)", fee: 700, onlineFee: 550 },
  { name: "Dr. Arjun Mehta", specialization: "Orthopedic Surgeon", qualification: "MBBS, MS (Ortho)", fee: 800, onlineFee: 600 },
  { name: "Dr. Kavita Nair", specialization: "Dermatologist", qualification: "MBBS, MD (Dermatology)", fee: 650, onlineFee: 500 },
  { name: "Dr. Sameer Khan", specialization: "Cardiologist", qualification: "MBBS, MD, DM (Cardiology)", fee: 1200, onlineFee: 900 },
  { name: "Dr. Priya Das", specialization: "ENT Specialist", qualification: "MBBS, MS (ENT)", fee: 550, onlineFee: 400 },
  { name: "Dr. Vikram Singh", specialization: "General Surgeon", qualification: "MBBS, MS (General Surgery)", fee: 750, onlineFee: 550 },
];

const TIMINGS = [
  ["9AM-12PM", "4PM-7PM"],
  ["10AM-1PM", "5PM-8PM"],
  ["11AM-2PM", "6PM-9PM"],
];

const hash = (s) => [...String(s)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

/** Picks a stable set of 3 sample doctors for a hospital. */
export function sampleDoctorsFor(hospitalId) {
  const h = hash(hospitalId);
  return [0, 1, 2].map((i) => {
    const idx = (h + i * 3) % POOL.length;
    return {
      id: 100 + idx,
      ...POOL[idx],
      timings: TIMINGS[(h + i) % TIMINGS.length],
      sample: true,
    };
  });
}
