import type { Clinic, Doctor, Patient, Visit, Referral, Shift, PayrollRecord } from '@/types';

// Generic CRUD operations for localStorage
const getData = <T>(key: string): T[] => {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : [];
};

const setData = <T>(key: string, data: T[]): void => {
  localStorage.setItem(key, JSON.stringify(data));
};

// Clinic operations
export const getClinics = (): Clinic[] => getData<Clinic>('tabiby_clinics');
export const getClinicById = (id: string): Clinic | undefined => 
  getClinics().find(clinic => clinic.id === id);
export const addClinic = (clinic: Clinic): void => {
  const clinics = getClinics();
  clinics.push(clinic);
  setData('tabiby_clinics', clinics);
};
export const updateClinic = (updatedClinic: Clinic): void => {
  const clinics = getClinics();
  const index = clinics.findIndex(c => c.id === updatedClinic.id);
  if (index !== -1) {
    clinics[index] = updatedClinic;
    setData('tabiby_clinics', clinics);
  }
};
export const deleteClinic = (id: string): void => {
  let clinics = getClinics();
  clinics = clinics.filter(c => c.id !== id);
  setData('tabiby_clinics', clinics);
  
  // Also remove associated shifts and visits
  const shifts = getShifts();
  const filteredShifts = shifts.filter(s => s.clinicId !== id);
  setData('tabiby_shifts', filteredShifts);
  
  const visits = getVisits();
  const filteredVisits = visits.filter(v => v.clinicId !== id);
  setData('tabiby_visits', filteredVisits);
  
  const referrals = getReferrals();
  const filteredReferrals = referrals.filter(r => r.clinicId !== id);
  setData('tabiby_referrals', filteredReferrals);
};

// Doctor operations
export const getDoctors = (): Doctor[] => getData<Doctor>('tabiby_doctors');
export const getDoctorById = (id: string): Doctor | undefined => 
  getDoctors().find(doctor => doctor.id === id);
export const addDoctor = (doctor: Doctor): void => {
  const doctors = getDoctors();
  doctors.push(doctor);
  setData('tabiby_doctors', doctors);
};
export const updateDoctor = (updatedDoctor: Doctor): void => {
  const doctors = getDoctors();
  const index = doctors.findIndex(d => d.id === updatedDoctor.id);
  if (index !== -1) {
    doctors[index] = updatedDoctor;
    setData('tabiby_doctors', doctors);
  }
};
export const deleteDoctor = (id: string): void => {
  let doctors = getDoctors();
  doctors = doctors.filter(d => d.id !== id);
  setData('tabiby_doctors', doctors);
  
  // Also remove associated shifts and visits
  const shifts = getShifts();
  const filteredShifts = shifts.filter(s => s.doctorId !== id);
  setData('tabiby_shifts', filteredShifts);
  
  const visits = getVisits();
  const filteredVisits = visits.filter(v => v.doctorId !== id);
  setData('tabiby_visits', filteredVisits);
  
  const referrals = getReferrals();
  const filteredReferrals = referrals.filter(r => r.fromDoctorId !== id);
  setData('tabiby_referrals', filteredReferrals);
};

// Patient operations
export const getPatients = (): Patient[] => getData<Patient>('tabiby_patients');
export const getPatientById = (id: string): Patient | undefined => 
  getPatients().find(patient => patient.id === id);
export const addPatient = (patient: Patient): void => {
  const patients = getPatients();
  patients.push(patient);
  setData('tabiby_patients', patients);
};
export const updatePatient = (updatedPatient: Patient): void => {
  const patients = getPatients();
  const index = patients.findIndex(p => p.id === updatedPatient.id);
  if (index !== -1) {
    patients[index] = updatedPatient;
    setData('tabiby_patients', patients);
  }
};
export const deletePatient = (id: string): void => {
  let patients = getPatients();
  patients = patients.filter(p => p.id !== id);
  setData('tabiby_patients', patients);
  
  // Also remove associated visits and referrals
  const visits = getVisits();
  const filteredVisits = visits.filter(v => v.patientId !== id);
  setData('tabiby_visits', filteredVisits);
  
  const referrals = getReferrals();
  const filteredReferrals = referrals.filter(r => r.patientId !== id);
  setData('tabiby_referrals', filteredReferrals);
};

// Shift operations
export const getShifts = (): Shift[] => getData<Shift>('tabiby_shifts');
export const getShiftById = (id: string): Shift | undefined => 
  getShifts().find(shift => shift.id === id);
export const addShift = (shift: Shift): void => {
  const shifts = getShifts();
  shifts.push(shift);
  setData('tabiby_shifts', shifts);
};
export const updateShift = (updatedShift: Shift): void => {
  const shifts = getShifts();
  const index = shifts.findIndex(s => s.id === updatedShift.id);
  if (index !== -1) {
    shifts[index] = updatedShift;
    setData('tabiby_shifts', shifts);
  }
};
export const deleteShift = (id: string): void => {
  let shifts = getShifts();
  shifts = shifts.filter(s => s.id !== id);
  setData('tabiby_shifts', shifts);
};

// Visit operations
export const getVisits = (): Visit[] => getData<Visit>('tabiby_visits');
export const getVisitById = (id: string): Visit | undefined => 
  getVisits().find(visit => visit.id === id);
export const addVisit = (visit: Visit): void => {
  const visits = getVisits();
  visits.push(visit);
  setData('tabiby_visits', visits);
};
export const updateVisit = (updatedVisit: Visit): void => {
  const visits = getVisits();
  const index = visits.findIndex(v => v.id === updatedVisit.id);
  if (index !== -1) {
    visits[index] = updatedVisit;
    setData('tabiby_visits', visits);
  }
};
export const deleteVisit = (id: string): void => {
  let visits = getVisits();
  visits = visits.filter(v => v.id !== id);
  setData('tabiby_visits', visits);
};

// Referral operations
export const getReferrals = (): Referral[] => getData<Referral>('tabiby_referrals');
export const getReferralById = (id: string): Referral | undefined => 
  getReferrals().find(referral => referral.id === id);
export const addReferral = (referral: Referral): void => {
  const referrals = getReferrals();
  referrals.push(referral);
  setData('tabiby_referrals', referrals);
};
export const updateReferral = (updatedReferral: Referral): void => {
  const referrals = getReferrals();
  const index = referrals.findIndex(r => r.id === updatedReferral.id);
  if (index !== -1) {
    referrals[index] = updatedReferral;
    setData('tabiby_referrals', referrals);
  }
};
export const deleteReferral = (id: string): void => {
  let referrals = getReferrals();
  referrals = referrals.filter(r => r.id !== id);
  setData('tabiby_referrals', referrals);
};

// Payroll operations
export const getPayrollRecords = (): PayrollRecord[] => getData<PayrollRecord>('tabiby_payroll');
export const getPayrollRecordById = (id: string): PayrollRecord | undefined => 
  getPayrollRecords().find(record => record.id === id);
export const addPayrollRecord = (record: PayrollRecord): void => {
  const records = getPayrollRecords();
  records.push(record);
  setData('tabiby_payroll', records);
};
export const updatePayrollRecord = (updatedRecord: PayrollRecord): void => {
  const records = getPayrollRecords();
  const index = records.findIndex(r => r.id === updatedRecord.id);
  if (index !== -1) {
    records[index] = updatedRecord;
    setData('tabiby_payroll', records);
  }
};
export const deletePayrollRecord = (id: string): void => {
  let records = getPayrollRecords();
  records = records.filter(r => r.id !== id);
  setData('tabiby_payroll', records);
};