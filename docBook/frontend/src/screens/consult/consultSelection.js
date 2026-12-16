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
