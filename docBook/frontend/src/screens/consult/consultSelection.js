// The hospital and doctor a patient picked for a video consultation.
// It always comes from a paid online booking.
// Shape: { bookingId, hospitalId, hospitalName, doctorId, doctorName, specialization?, date, time }

const SELECTION_KEY = "consult-selection";
const roomKey = (code) => `consult-doctor:${code}`;

const read = (key) => {
  try {
    const value = JSON.parse(sessionStorage.getItem(key));
    return value?.bookingId ? value : null;
  } catch {
    return null;
  }
};

/** The booking picked in My bookings, waiting for a room to be opened. */
export const loadSelection = () => read(SELECTION_KEY);
export const saveSelection = (consult) => sessionStorage.setItem(SELECTION_KEY, JSON.stringify(consult));

/** The doctor a room was opened for, so a reload or reconnect keeps it. */
export const loadRoomConsult = (code) => read(roomKey(code));
export const saveRoomConsult = (code, consult) => sessionStorage.setItem(roomKey(code), JSON.stringify(consult));

// Readable codes like "k7f-q2m-x9p" (no 0/o/1/l/i to avoid mix-ups).
const ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789";
export const generateCode = () => {
  const chars = Array.from(crypto.getRandomValues(new Uint8Array(9)), (b) => ALPHABET[b % ALPHABET.length]).join("");
  return `${chars.slice(0, 3)}-${chars.slice(3, 6)}-${chars.slice(6)}`;
};
