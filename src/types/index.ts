// User types
export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'doctor';
}

// Clinic types
export interface Clinic {
  id: string;
  name: string;
  address: string;
  openTime: string; // Format: "HH:MM"
  closeTime: string; // Format: "HH:MM"
  isActive: boolean;
}

// Doctor types
export interface Doctor {
  id: string;
  name: string;
  email: string;
  phone: string;
  specialty: string;
  clinics: string[]; // Array of clinic IDs
}

// Shift types
export interface Shift {
  id: string;
  doctorId: string;
  clinicId: string;
  date: string; // Format: "YYYY-MM-DD"
  startTime: string; // Format: "HH:MM"
  endTime: string; // Format: "HH:MM"
  isLocked: boolean;
  signedInAt?: string; // Format: "YYYY-MM-DD HH:MM:SS"
  signedOutAt?: string; // Format: "YYYY-MM-DD HH:MM:SS"
  signInLocation?: string;
  signOutLocation?: string;
}

// Patient types
export interface Patient {
  id: string;
  name: string;
  email: string;
  phone: string;
  age: number;
  gender: 'male' | 'female' | 'other';
  address: string;
}

// Visit types
export interface Visit {
  id: string;
  patientId: string;
  doctorId: string;
  clinicId: string;
  date: string; // Format: "YYYY-MM-DD"
  time: string; // Format: "HH:MM"
  complaint: string;
  status: 'scheduled' | 'completed' | 'cancelled';
  notes?: string;
}

// Referral types
export interface Referral {
  id: string;
  patientId: string;
  fromDoctorId: string;
  toSpecialist: string;
  clinicId: string;
  date: string; // Format: "YYYY-MM-DD"
  reason: string;
  status: 'pending' | 'completed' | 'rejected';
}

// Payroll types
export interface PayrollRecord {
  id: string;
  doctorId: string;
  month: string; // Format: "YYYY-MM"
  shiftsCount: number;
  clinicsWorked: string[];
  totalHours: number;
  amount: number;
}