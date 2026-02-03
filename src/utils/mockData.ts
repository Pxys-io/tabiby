import type { Clinic, Doctor, Patient, Visit, Referral, Shift, PayrollRecord } from '@/types';

// Mock data for clinics
export const mockClinics: Clinic[] = [
  {
    id: 'clinic-1',
    name: 'Sports Club Alpha Clinic',
    address: '123 Main St, Downtown',
    openTime: '07:00',
    closeTime: '22:00',
    isActive: true
  },
  {
    id: 'clinic-2',
    name: 'Sports Club Beta Clinic',
    address: '456 Oak Ave, Uptown',
    openTime: '09:00',
    closeTime: '20:00',
    isActive: true
  },
  {
    id: 'clinic-3',
    name: 'Sports Club Gamma Clinic',
    address: '789 Pine Rd, Midtown',
    openTime: '15:00',
    closeTime: '23:00',
    isActive: false
  },
  {
    id: 'clinic-4',
    name: 'Sports Club Delta Clinic',
    address: '321 Elm Blvd, Westside',
    openTime: '06:00',
    closeTime: '18:00',
    isActive: true
  }
];

// Mock data for doctors
export const mockDoctors: Doctor[] = [
  {
    id: 'doc-1',
    name: 'Dr. John Smith',
    email: 'john.smith@tabiby.com',
    phone: '+1-555-0101',
    specialty: 'General Medicine',
    clinics: ['clinic-1', 'clinic-2']
  },
  {
    id: 'doc-2',
    name: 'Dr. Sarah Johnson',
    email: 'sarah.johnson@tabiby.com',
    phone: '+1-555-0102',
    specialty: 'Orthopedics',
    clinics: ['clinic-1', 'clinic-3']
  },
  {
    id: 'doc-3',
    name: 'Dr. Michael Chen',
    email: 'michael.chen@tabiby.com',
    phone: '+1-555-0103',
    specialty: 'Physiotherapy',
    clinics: ['clinic-2', 'clinic-4']
  },
  {
    id: 'doc-4',
    name: 'Dr. Emily Davis',
    email: 'emily.davis@tabiby.com',
    phone: '+1-555-0104',
    specialty: 'Sports Medicine',
    clinics: ['clinic-3', 'clinic-4']
  },
  {
    id: 'doc-5',
    name: 'Dr. Robert Wilson',
    email: 'robert.wilson@tabiby.com',
    phone: '+1-555-0105',
    specialty: 'Cardiology',
    clinics: ['clinic-1', 'clinic-4']
  }
];

// Mock data for patients
export const mockPatients: Patient[] = [
  {
    id: 'pat-1',
    name: 'James Wilson',
    email: 'james.wilson@example.com',
    phone: '+1-555-0201',
    age: 32,
    gender: 'male',
    address: '101 First St, Anytown'
  },
  {
    id: 'pat-2',
    name: 'Mary Johnson',
    email: 'mary.johnson@example.com',
    phone: '+1-555-0202',
    age: 28,
    gender: 'female',
    address: '202 Second Ave, Somewhere'
  },
  {
    id: 'pat-3',
    name: 'Robert Brown',
    email: 'robert.brown@example.com',
    phone: '+1-555-0203',
    age: 45,
    gender: 'male',
    address: '303 Third Blvd, Elsewhere'
  },
  {
    id: 'pat-4',
    name: 'Patricia Garcia',
    email: 'patricia.garcia@example.com',
    phone: '+1-555-0204',
    age: 38,
    gender: 'female',
    address: '404 Fourth Ln, Nowhere'
  },
  {
    id: 'pat-5',
    name: 'Thomas Miller',
    email: 'thomas.miller@example.com',
    phone: '+1-555-0205',
    age: 52,
    gender: 'male',
    address: '505 Fifth St, Anywhere'
  },
  {
    id: 'pat-6',
    name: 'Jennifer Davis',
    email: 'jennifer.davis@example.com',
    phone: '+1-555-0206',
    age: 29,
    gender: 'female',
    address: '606 Sixth Rd, Somewhere'
  }
];

// Mock data for shifts
export const mockShifts: Shift[] = [
  {
    id: 'shift-1',
    doctorId: 'doc-1',
    clinicId: 'clinic-1',
    date: '2026-02-05',
    startTime: '07:00',
    endTime: '15:00',
    isLocked: false
  },
  {
    id: 'shift-2',
    doctorId: 'doc-2',
    clinicId: 'clinic-1',
    date: '2026-02-05',
    startTime: '15:00',
    endTime: '22:00',
    isLocked: true
  },
  {
    id: 'shift-3',
    doctorId: 'doc-3',
    clinicId: 'clinic-2',
    date: '2026-02-05',
    startTime: '09:00',
    endTime: '17:00',
    isLocked: false
  },
  {
    id: 'shift-4',
    doctorId: 'doc-4',
    clinicId: 'clinic-3',
    date: '2026-02-05',
    startTime: '15:00',
    endTime: '23:00',
    isLocked: true,
    signedInAt: '2026-02-05 14:55:00',
    signedOutAt: '2026-02-05 23:05:00',
    signInLocation: '3rd Street & Oak Ave',
    signOutLocation: '3rd Street & Oak Ave'
  },
  {
    id: 'shift-5',
    doctorId: 'doc-1',
    clinicId: 'clinic-2',
    date: '2026-02-06',
    startTime: '07:00',
    endTime: '15:00',
    isLocked: false
  },
  {
    id: 'shift-6',
    doctorId: 'doc-5',
    clinicId: 'clinic-4',
    date: '2026-02-06',
    startTime: '06:00',
    endTime: '14:00',
    isLocked: true
  }
];

// Mock data for visits
export const mockVisits: Visit[] = [
  {
    id: 'visit-1',
    patientId: 'pat-1',
    doctorId: 'doc-1',
    clinicId: 'clinic-1',
    date: '2026-02-01',
    time: '09:30',
    complaint: 'Minor ankle sprain from basketball',
    status: 'completed',
    notes: 'Applied RICE protocol, prescribed anti-inflammatory medication.'
  },
  {
    id: 'visit-2',
    patientId: 'pat-2',
    doctorId: 'doc-2',
    clinicId: 'clinic-1',
    date: '2026-02-02',
    time: '11:15',
    complaint: 'Knee pain after running',
    status: 'completed',
    notes: 'Recommended physiotherapy referral, prescribed rest and ice.'
  },
  {
    id: 'visit-3',
    patientId: 'pat-3',
    doctorId: 'doc-3',
    clinicId: 'clinic-2',
    date: '2026-02-03',
    time: '14:00',
    complaint: 'Lower back pain',
    status: 'completed',
    notes: 'Prescribed stretching exercises and physiotherapy.'
  },
  {
    id: 'visit-4',
    patientId: 'pat-4',
    doctorId: 'doc-4',
    clinicId: 'clinic-3',
    date: '2026-02-04',
    time: '16:30',
    complaint: 'Shoulder injury from tennis',
    status: 'scheduled',
    notes: 'Scheduled for next week for follow-up.'
  },
  {
    id: 'visit-5',
    patientId: 'pat-5',
    doctorId: 'doc-5',
    clinicId: 'clinic-4',
    date: '2026-02-05',
    time: '08:00',
    complaint: 'Chest discomfort during exercise',
    status: 'scheduled',
    notes: 'Cardiac evaluation needed.'
  },
  {
    id: 'visit-6',
    patientId: 'pat-6',
    doctorId: 'doc-1',
    clinicId: 'clinic-1',
    date: '2026-02-05',
    time: '10:45',
    complaint: 'Headache after workout',
    status: 'scheduled',
    notes: 'Monitor symptoms, follow up if persists.'
  }
];

// Mock data for referrals
export const mockReferrals: Referral[] = [
  {
    id: 'ref-1',
    patientId: 'pat-2',
    fromDoctorId: 'doc-2',
    toSpecialist: 'Dr. Orthopedic Specialist',
    clinicId: 'clinic-1',
    date: '2026-02-02',
    reason: 'MRI needed for persistent knee pain',
    status: 'completed'
  },
  {
    id: 'ref-2',
    patientId: 'pat-4',
    fromDoctorId: 'doc-4',
    toSpecialist: 'Dr. Shoulder Specialist',
    clinicId: 'clinic-3',
    date: '2026-02-04',
    reason: 'Possible rotator cuff tear',
    status: 'pending'
  },
  {
    id: 'ref-3',
    patientId: 'pat-5',
    fromDoctorId: 'doc-5',
    toSpecialist: 'Dr. Cardiologist',
    clinicId: 'clinic-4',
    date: '2026-02-05',
    reason: 'Further cardiac evaluation needed',
    status: 'pending'
  }
];

// Mock data for payroll records
export const mockPayrollRecords: PayrollRecord[] = [
  {
    id: 'pay-1',
    doctorId: 'doc-1',
    month: '2026-01',
    shiftsCount: 18,
    clinicsWorked: ['clinic-1', 'clinic-2'],
    totalHours: 144,
    amount: 4500
  },
  {
    id: 'pay-2',
    doctorId: 'doc-2',
    month: '2026-01',
    shiftsCount: 15,
    clinicsWorked: ['clinic-1', 'clinic-3'],
    totalHours: 120,
    amount: 3800
  },
  {
    id: 'pay-3',
    doctorId: 'doc-3',
    month: '2026-01',
    shiftsCount: 20,
    clinicsWorked: ['clinic-2', 'clinic-4'],
    totalHours: 160,
    amount: 5200
  },
  {
    id: 'pay-4',
    doctorId: 'doc-4',
    month: '2026-01',
    shiftsCount: 16,
    clinicsWorked: ['clinic-3', 'clinic-4'],
    totalHours: 128,
    amount: 4100
  }
];

// Initialize localStorage with mock data if not present
export const initializeMockData = () => {
  if (!localStorage.getItem('tabiby_clinics')) {
    localStorage.setItem('tabiby_clinics', JSON.stringify(mockClinics));
  }
  
  if (!localStorage.getItem('tabiby_doctors')) {
    localStorage.setItem('tabiby_doctors', JSON.stringify(mockDoctors));
  }
  
  if (!localStorage.getItem('tabiby_patients')) {
    localStorage.setItem('tabiby_patients', JSON.stringify(mockPatients));
  }
  
  if (!localStorage.getItem('tabiby_shifts')) {
    localStorage.setItem('tabiby_shifts', JSON.stringify(mockShifts));
  }
  
  if (!localStorage.getItem('tabiby_visits')) {
    localStorage.setItem('tabiby_visits', JSON.stringify(mockVisits));
  }
  
  if (!localStorage.getItem('tabiby_referrals')) {
    localStorage.setItem('tabiby_referrals', JSON.stringify(mockReferrals));
  }
  
  if (!localStorage.getItem('tabiby_payroll')) {
    localStorage.setItem('tabiby_payroll', JSON.stringify(mockPayrollRecords));
  }
};