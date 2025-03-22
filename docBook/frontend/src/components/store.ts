import { create } from "zustand";
import { persist, PersistStorage } from "zustand/middleware";

// Custom sessionStorage wrapper
const sessionStorageWrapper: PersistStorage<HospitalDoctorStore> = {
  getItem: (key) => {
    const storedValue = sessionStorage.getItem(key);
    return storedValue ? JSON.parse(storedValue) : null;
  },
  setItem: (key, value) => {
    sessionStorage.setItem(key, JSON.stringify(value));
  },
  removeItem: (key) => {
    sessionStorage.removeItem(key);
  },
};

type HospitalDoctorStore = {
  doctorName: string;
  setDoctorName: (name: string) => void;
  hospitalName: string;
  setHospitalName: (name: string) => void;
  passDate: string;
  setPassDate: (date: string) => void;
  selectedTime: Record<string, string>;
  setSelectedTime: (doctorId: string, time: string) => void;
  getSelectedTime: (doctorId: string) => string | null;
  doctorId: number;
  setDoctorId: (id: number) => void;
  joiningCode: string | null;
  setJoiningCode: (key: string) => void;
};

export const useHospitalDoctorStore = create<HospitalDoctorStore>()(
  persist(
    (set, get) => ({
      doctorName: "",
      setDoctorName: (name) => set({ doctorName: name }),

      hospitalName: "",
      setHospitalName: (name) => set({ hospitalName: name }),

      passDate: "",
      setPassDate: (date) => set({ passDate: date }),

      selectedTime: {},
      setSelectedTime: (doctorId, time) =>
        set((state) => ({
          selectedTime: {
            ...state.selectedTime,
            [doctorId]: time,
          },
        })),

      getSelectedTime: (doctorId) => get().selectedTime[doctorId] || null,

      doctorId: 0,
      setDoctorId: (id) => set({ doctorId: id }),

      joiningCode: sessionStorage.getItem("joiningCode") || null,
      setJoiningCode: (key) => {
        set(() => ({ joiningCode: key }));
        sessionStorage.setItem("joiningCode", key);
        console.log("✅ Secret Key Updated in Zustand & sessionStorage:", key);
      },

    }),
    {
      name: "hospital-doctor-store",
      storage: sessionStorageWrapper,
    }
  )
);