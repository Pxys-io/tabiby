import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  UserIcon,
  PlusIcon,
  EditIcon,
  TrashIcon,
  MailIcon,
  PhoneIcon
} from 'lucide-react';
import {
  getDoctors,
  addDoctor,
  updateDoctor,
  deleteDoctor,
  getClinics
} from '@/utils/dataService';
import type { Doctor } from '@/types';

const DoctorManagement: React.FC = () => {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [clinics, setClinics] = useState<any[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState<boolean>(false);
  const [editingDoctor, setEditingDoctor] = useState<Doctor | null>(null);
  const [selectedClinics, setSelectedClinics] = useState<string[]>([]);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    specialty: ''
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Load doctors and clinics on component mount
  useEffect(() => {
    setDoctors(getDoctors());
    setClinics(getClinics());
  }, []);

  // Handle form input changes
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  // Handle clinic selection changes
  const handleClinicChange = (clinicId: string) => {
    setSelectedClinics(prev => 
      prev.includes(clinicId) 
        ? prev.filter(id => id !== clinicId) 
        : [...prev, clinicId]
    );
  };

  // Validate form
  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    if (!formData.phone.trim()) newErrors.phone = 'Phone is required';
    if (!formData.specialty.trim()) newErrors.specialty = 'Specialty is required';
    
    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (formData.email && !emailRegex.test(formData.email)) {
      newErrors.email = 'Invalid email format';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      phone: '',
      specialty: ''
    });
    setSelectedClinics([]);
    setErrors({});
    setEditingDoctor(null);
  };

  // Handle form submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    const doctorData: Doctor = {
      id: editingDoctor?.id || `doc-${Date.now()}`,
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      specialty: formData.specialty,
      clinics: selectedClinics
    };
    
    if (editingDoctor) {
      // Update existing doctor
      updateDoctor(doctorData);
      setDoctors(prev => prev.map(d => d.id === doctorData.id ? doctorData : d));
    } else {
      // Add new doctor
      addDoctor(doctorData);
      setDoctors(prev => [...prev, doctorData]);
    }
    
    setIsDialogOpen(false);
    resetForm();
  };

  // Handle edit doctor
  const handleEdit = (doctor: Doctor) => {
    setEditingDoctor(doctor);
    setFormData({
      name: doctor.name,
      email: doctor.email,
      phone: doctor.phone,
      specialty: doctor.specialty
    });
    setSelectedClinics(doctor.clinics);
    setIsDialogOpen(true);
  };

  // Handle delete doctor
  const handleDelete = (doctorId: string) => {
    if (window.confirm('Are you sure you want to delete this doctor? This will also remove all associated shifts and visits.')) {
      deleteDoctor(doctorId);
      setDoctors(prev => prev.filter(d => d.id !== doctorId));
    }
  };

  // Get clinic names for display
  const getClinicNames = (clinicIds: string[]) => {
    return clinicIds
      .map(id => clinics.find(c => c.id === id)?.name)
      .filter(name => name) // Remove undefined values
      .join(', ') || 'None assigned';
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Doctor Management</h1>
        <p className="text-muted-foreground">
          Manage doctor profiles and clinic assignments
        </p>
      </div>

      {/* Controls */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-semibold">Doctors</h2>
          <p className="text-sm text-muted-foreground">
            {doctors.length} total doctors
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button 
              onClick={() => {
                resetForm();
                setIsDialogOpen(true);
              }}
            >
              <PlusIcon className="mr-2 h-4 w-4" />
              Add Doctor
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>{editingDoctor ? 'Edit Doctor' : 'Add New Doctor'}</DialogTitle>
              <DialogDescription>
                {editingDoctor 
                  ? 'Update the doctor information' 
                  : 'Enter the details for the new doctor'}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} id="doctor-form">
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="name" className="text-right">
                    Name
                  </Label>
                  <Input
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="col-span-3"
                  />
                  {errors.name && <p className="col-span-4 text-sm text-red-500 ml-2">{errors.name}</p>}
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="email" className="text-right">
                    Email
                  </Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="col-span-3"
                  />
                  {errors.email && <p className="col-span-4 text-sm text-red-500 ml-2">{errors.email}</p>}
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="phone" className="text-right">
                    Phone
                  </Label>
                  <Input
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="col-span-3"
                  />
                  {errors.phone && <p className="col-span-4 text-sm text-red-500 ml-2">{errors.phone}</p>}
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="specialty" className="text-right">
                    Specialty
                  </Label>
                  <Input
                    id="specialty"
                    name="specialty"
                    value={formData.specialty}
                    onChange={handleInputChange}
                    className="col-span-3"
                  />
                  {errors.specialty && <p className="col-span-4 text-sm text-red-500 ml-2">{errors.specialty}</p>}
                </div>
                
                {/* Clinic Assignment */}
                <div className="grid grid-cols-4 items-start gap-4 pt-2">
                  <Label className="text-right">
                    Clinics
                  </Label>
                  <div className="col-span-3 space-y-2 max-h-40 overflow-y-auto p-2 border rounded">
                    {clinics.map(clinic => (
                      <div key={clinic.id} className="flex items-center">
                        <input
                          type="checkbox"
                          id={`clinic-${clinic.id}`}
                          checked={selectedClinics.includes(clinic.id)}
                          onChange={() => handleClinicChange(clinic.id)}
                          className="mr-2"
                        />
                        <Label htmlFor={`clinic-${clinic.id}`} className="text-sm">
                          {clinic.name}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button type="submit">Save Doctor</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Doctors List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <UserIcon className="mr-2 h-5 w-5" />
            Doctor List
          </CardTitle>
          <CardDescription>
            All doctors in the Tabiby system
          </CardDescription>
        </CardHeader>
        <CardContent>
          {doctors.length > 0 ? (
            <div className="space-y-4">
              {doctors.map(doctor => (
                <div 
                  key={doctor.id} 
                  className="flex flex-col sm:flex-row sm:items-center justify-between p-4 border rounded-lg"
                >
                  <div>
                    <h3 className="font-medium text-lg">{doctor.name}</h3>
                    <p className="text-sm text-muted-foreground flex items-center mt-1">
                      <MailIcon className="mr-1 h-4 w-4" />
                      {doctor.email}
                    </p>
                    <p className="text-sm text-muted-foreground flex items-center mt-1">
                      <PhoneIcon className="mr-1 h-4 w-4" />
                      {doctor.phone}
                    </p>
                    
                    <div className="mt-2">
                      <p className="text-sm">
                        <span className="font-medium">Specialty:</span> {doctor.specialty}
                      </p>
                      <p className="text-sm">
                        <span className="font-medium">Assigned Clinics:</span> {getClinicNames(doctor.clinics)}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex flex-col sm:flex-row gap-2 mt-2 sm:mt-0">
                    <Button 
                      size="sm" 
                      variant="outline" 
                      onClick={() => handleEdit(doctor)}
                    >
                      <EditIcon className="h-4 w-4 mr-2" />
                      Edit
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      onClick={() => handleDelete(doctor.id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <TrashIcon className="h-4 w-4 mr-2" />
                      Delete
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground text-center py-8">
              No doctors added yet. Click "Add Doctor" to create your first doctor.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Doctor Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Doctor Summary</CardTitle>
          <CardDescription>
            Overview of doctor assignments
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-blue-50 p-4 rounded-lg">
              <h3 className="font-semibold text-blue-800">Total Doctors</h3>
              <p className="text-3xl font-bold text-blue-600">{doctors.length}</p>
            </div>
            <div className="bg-purple-50 p-4 rounded-lg">
              <h3 className="font-semibold text-purple-800">Specialties</h3>
              <p className="text-3xl font-bold text-purple-600">
                {[...new Set(doctors.map(d => d.specialty))].length}
              </p>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <h3 className="font-semibold text-green-800">Avg. Clinics/Doctor</h3>
              <p className="text-3xl font-bold text-green-600">
                {doctors.length ? (doctors.reduce((sum, doc) => sum + doc.clinics.length, 0) / doctors.length).toFixed(1) : 0}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default DoctorManagement;