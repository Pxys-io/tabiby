import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import {
  ClipboardIcon,
  PlusIcon,
  EditIcon,
  TrashIcon,
  UserIcon
} from 'lucide-react';
import {
  getReferrals,
  addReferral,
  updateReferral,
  deleteReferral,
  getPatients,
  getClinics
} from '@/utils/dataService';
import { useAppContext } from '@/contexts/AppContext';
import type { Referral } from '@/types';

const ReferralCreation: React.FC = () => {
  const { currentUser } = useAppContext();
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [patients, setPatients] = useState<any[]>([]);
  const [clinics, setClinics] = useState<any[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState<boolean>(false);
  const [editingReferral, setEditingReferral] = useState<Referral | null>(null);
  const [formData, setFormData] = useState({
    patientId: '',
    toSpecialist: '',
    clinicId: '',
    date: new Date().toISOString().split('T')[0],
    reason: ''
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Load data on component mount
  useEffect(() => {
    if (currentUser) {
      // Get referrals from current doctor
      const doctorReferrals = getReferrals().filter(referral =>
        referral.fromDoctorId === currentUser.id
      );
      setReferrals(doctorReferrals);

      // Get all related data
      setPatients(getPatients());
      setClinics(getClinics());
    }
  }, [currentUser]);

  // Handle form input changes
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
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

  // Handle select changes
  const handleSelectChange = (name: string, value: string) => {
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

  // Validate form
  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.patientId) newErrors.patientId = 'Patient is required';
    if (!formData.toSpecialist.trim()) newErrors.toSpecialist = 'Specialist is required';
    if (!formData.clinicId) newErrors.clinicId = 'Clinic is required';
    if (!formData.date) newErrors.date = 'Date is required';
    if (!formData.reason.trim()) newErrors.reason = 'Reason is required';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      patientId: '',
      toSpecialist: '',
      clinicId: '',
      date: new Date().toISOString().split('T')[0],
      reason: ''
    });
    setErrors({});
    setEditingReferral(null);
  };

  // Handle form submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    const referralData: Referral = {
      id: editingReferral?.id || `ref-${Date.now()}`,
      patientId: formData.patientId,
      fromDoctorId: currentUser!.id,
      toSpecialist: formData.toSpecialist,
      clinicId: formData.clinicId,
      date: formData.date,
      reason: formData.reason,
      status: 'pending' // Default to pending
    };
    
    if (editingReferral) {
      // Update existing referral
      updateReferral(referralData);
      setReferrals(prev => prev.map(r => r.id === referralData.id ? referralData : r));
    } else {
      // Add new referral
      addReferral(referralData);
      setReferrals(prev => [...prev, referralData]);
    }
    
    setIsDialogOpen(false);
    resetForm();
  };

  // Handle edit referral
  const handleEdit = (referral: Referral) => {
    setEditingReferral(referral);
    setFormData({
      patientId: referral.patientId,
      toSpecialist: referral.toSpecialist,
      clinicId: referral.clinicId,
      date: referral.date,
      reason: referral.reason
    });
    setIsDialogOpen(true);
  };

  // Handle delete referral
  const handleDelete = (referralId: string) => {
    if (window.confirm('Are you sure you want to delete this referral?')) {
      deleteReferral(referralId);
      setReferrals(prev => prev.filter(r => r.id !== referralId));
    }
  };

  // Format date for display
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  // Get patient name by ID
  const getPatientName = (patientId: string) => {
    const patient = patients.find(p => p.id === patientId);
    return patient ? patient.name : 'Unknown Patient';
  };

  // Get clinic name by ID
  const getClinicName = (clinicId: string) => {
    const clinic = clinics.find(c => c.id === clinicId);
    return clinic ? clinic.name : 'Unknown Clinic';
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Referral Creation</h1>
        <p className="text-muted-foreground">
          Create and manage patient referrals to specialists
        </p>
      </div>

      {/* Controls */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-semibold">Patient Referrals</h2>
          <p className="text-sm text-muted-foreground">
            {referrals.length} total referrals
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
              Create Referral
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>{editingReferral ? 'Edit Referral' : 'Create New Referral'}</DialogTitle>
              <DialogDescription>
                {editingReferral 
                  ? 'Update the referral information' 
                  : 'Enter the details for the patient referral'}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} id="referral-form">
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="patientId" className="text-right">
                    Patient
                  </Label>
                  <Select 
                    value={formData.patientId} 
                    onValueChange={(value) => handleSelectChange('patientId', value)}
                  >
                    <SelectTrigger className="col-span-3">
                      <SelectValue placeholder="Select a patient" />
                    </SelectTrigger>
                    <SelectContent>
                      {patients.map(patient => (
                        <SelectItem key={patient.id} value={patient.id}>
                          {patient.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.patientId && <p className="col-span-4 text-sm text-red-500 ml-2">{errors.patientId}</p>}
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="toSpecialist" className="text-right">
                    To Specialist
                  </Label>
                  <Input
                    id="toSpecialist"
                    name="toSpecialist"
                    value={formData.toSpecialist}
                    onChange={handleInputChange}
                    className="col-span-3"
                  />
                  {errors.toSpecialist && <p className="col-span-4 text-sm text-red-500 ml-2">{errors.toSpecialist}</p>}
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="clinicId" className="text-right">
                    Clinic
                  </Label>
                  <Select 
                    value={formData.clinicId} 
                    onValueChange={(value) => handleSelectChange('clinicId', value)}
                  >
                    <SelectTrigger className="col-span-3">
                      <SelectValue placeholder="Select a clinic" />
                    </SelectTrigger>
                    <SelectContent>
                      {clinics.map(clinic => (
                        <SelectItem key={clinic.id} value={clinic.id}>
                          {clinic.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.clinicId && <p className="col-span-4 text-sm text-red-500 ml-2">{errors.clinicId}</p>}
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="date" className="text-right">
                    Date
                  </Label>
                  <Input
                    id="date"
                    name="date"
                    type="date"
                    value={formData.date}
                    onChange={handleInputChange}
                    className="col-span-3"
                  />
                  {errors.date && <p className="col-span-4 text-sm text-red-500 ml-2">{errors.date}</p>}
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="reason" className="text-right">
                    Reason
                  </Label>
                  <Textarea
                    id="reason"
                    name="reason"
                    value={formData.reason}
                    onChange={handleInputChange}
                    className="col-span-3"
                  />
                  {errors.reason && <p className="col-span-4 text-sm text-red-500 ml-2">{errors.reason}</p>}
                </div>
              </div>
              <DialogFooter>
                <Button type="submit">Save Referral</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Referrals List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <ClipboardIcon className="mr-2 h-5 w-5" />
            Patient Referrals
          </CardTitle>
          <CardDescription>
            All referrals created by you
          </CardDescription>
        </CardHeader>
        <CardContent>
          {referrals.length > 0 ? (
            <div className="space-y-4">
              {referrals
                .sort((a, b) => {
                  // Sort by date first, then by status
                  if (a.date !== b.date) {
                    return new Date(b.date).getTime() - new Date(a.date).getTime();
                  }
                  return a.status.localeCompare(b.status);
                })
                .map(referral => (
                  <div 
                    key={referral.id} 
                    className="flex flex-col sm:flex-row sm:items-center justify-between p-4 border rounded-lg"
                  >
                    <div>
                      <div className="flex items-center">
                        <h3 className="font-medium flex items-center">
                          <UserIcon className="mr-2 h-4 w-4" />
                          {getPatientName(referral.patientId)}
                        </h3>
                        <Badge 
                          variant="outline" 
                          className={`ml-2 capitalize ${
                            referral.status === 'pending' ? 'text-yellow-700 border-yellow-500' :
                            referral.status === 'completed' ? 'text-green-700 border-green-500' :
                            'text-red-700 border-red-500'
                          }`}
                        >
                          {referral.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        To: {referral.toSpecialist} • {getClinicName(referral.clinicId)} • {formatDate(referral.date)}
                      </p>
                      
                      <div className="mt-2">
                        <p className="text-sm">
                          <span className="font-medium">Reason:</span> {referral.reason}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex flex-col sm:flex-row gap-2 mt-2 sm:mt-0">
                      <Button 
                        size="sm" 
                        variant="outline" 
                        onClick={() => handleEdit(referral)}
                      >
                        <EditIcon className="h-4 w-4 mr-2" />
                        Edit
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline" 
                        onClick={() => handleDelete(referral.id)}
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
              No referrals created yet. Click "Create Referral" to refer a patient to a specialist.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Referral Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Referral Summary</CardTitle>
          <CardDescription>
            Overview of your patient referrals
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-blue-50 p-4 rounded-lg">
              <h3 className="font-semibold text-blue-800">Total Referrals</h3>
              <p className="text-3xl font-bold text-blue-600">{referrals.length}</p>
            </div>
            <div className="bg-yellow-50 p-4 rounded-lg">
              <h3 className="font-semibold text-yellow-800">Pending</h3>
              <p className="text-3xl font-bold text-yellow-600">
                {referrals.filter(r => r.status === 'pending').length}
              </p>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <h3 className="font-semibold text-green-800">Completed</h3>
              <p className="text-3xl font-bold text-green-600">
                {referrals.filter(r => r.status === 'completed').length}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ReferralCreation;