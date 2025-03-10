import { create } from "zustand";

type HospitalDoctorStore = {
  doctorName: string;
  setDoctorName: (name: string) => void;
  hospitalName: string;
  setHospitalName: (name: string) => void;
};

export const useHospitalDoctorStore = create<HospitalDoctorStore>((set) => ({
  doctorName: "",
  setDoctorName: (name) => set({ doctorName: name }),
  
  hospitalName: "",
  setHospitalName: (name) => set({ hospitalName: name }),
}));