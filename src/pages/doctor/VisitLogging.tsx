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
  PlusIcon,
  EditIcon,
  TrashIcon,
  UserIcon,
  StethoscopeIcon
} from 'lucide-react';
import {
  getVisits,
  addVisit,
  updateVisit,
  deleteVisit,
  getPatients,
  getClinics
} from '@/utils/dataService';
import { useAppContext } from '@/contexts/AppContext';
import type { Visit } from '@/types';

const VisitLogging: React.FC = () => {
  const { currentUser } = useAppContext();
  const [visits, setVisits] = useState<Visit[]>([]);
  const [patients, setPatients] = useState<any[]>([]);
  const [clinics, setClinics] = useState<any[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState<boolean>(false);
  const [editingVisit, setEditingVisit] = useState<Visit | null>(null);
  const [formData, setFormData] = useState({
    patientId: '',
    clinicId: '',
    date: new Date().toISOString().split('T')[0],
    time: new Date().toTimeString().substring(0, 5),
    complaint: '',
    notes: ''
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Load data on component mount
  useEffect(() => {
    if (currentUser) {
      // Get visits for current doctor
      const doctorVisits = getVisits().filter(visit =>
        visit.doctorId === currentUser.id
      );
      setVisits(doctorVisits);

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
    if (!formData.clinicId) newErrors.clinicId = 'Clinic is required';
    if (!formData.date) newErrors.date = 'Date is required';
    if (!formData.time) newErrors.time = 'Time is required';
    if (!formData.complaint.trim()) newErrors.complaint = 'Complaint is required';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      patientId: '',
      clinicId: '',
      date: new Date().toISOString().split('T')[0],
      time: new Date().toTimeString().substring(0, 5),
      complaint: '',
      notes: ''
    });
    setErrors({});
    setEditingVisit(null);
  };

  // Handle form submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    const visitData: Visit = {
      id: editingVisit?.id || `visit-${Date.now()}`,
      patientId: formData.patientId,
      doctorId: currentUser!.id,
      clinicId: formData.clinicId,
      date: formData.date,
      time: formData.time,
      complaint: formData.complaint,
      status: 'completed', // Completed by default when logged by doctor
      notes: formData.notes
    };
    
    if (editingVisit) {
      // Update existing visit
      updateVisit(visitData);
      setVisits(prev => prev.map(v => v.id === visitData.id ? visitData : v));
    } else {
      // Add new visit
      addVisit(visitData);
      setVisits(prev => [...prev, visitData]);
    }
    
    setIsDialogOpen(false);
    resetForm();
  };

  // Handle edit visit
  const handleEdit = (visit: Visit) => {
    setEditingVisit(visit);
    setFormData({
      patientId: visit.patientId,
      clinicId: visit.clinicId,
      date: visit.date,
      time: visit.time,
      complaint: visit.complaint || '',
      notes: visit.notes || ''
    });
    setIsDialogOpen(true);
  };

  // Handle delete visit
  const handleDelete = (visitId: string) => {
    if (window.confirm('Are you sure you want to delete this visit?')) {
      deleteVisit(visitId);
      setVisits(prev => prev.filter(v => v.id !== visitId));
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
        <h1 className="text-3xl font-bold tracking-tight">Visit Logging</h1>
        <p className="text-muted-foreground">
          Log patient visits and consultations
        </p>
      </div>

      {/* Controls */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-semibold">Patient Visits</h2>
          <p className="text-sm text-muted-foreground">
            {visits.length} total visits logged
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
              Log Visit
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>{editingVisit ? 'Edit Visit' : 'Log New Visit'}</DialogTitle>
              <DialogDescription>
                {editingVisit 
                  ? 'Update the visit information' 
                  : 'Enter the details for the patient visit'}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} id="visit-form">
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
                  <Label htmlFor="time" className="text-right">
                    Time
                  </Label>
                  <Input
                    id="time"
                    name="time"
                    type="time"
                    value={formData.time}
                    onChange={handleInputChange}
                    className="col-span-3"
                  />
                  {errors.time && <p className="col-span-4 text-sm text-red-500 ml-2">{errors.time}</p>}
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="complaint" className="text-right">
                    Complaint
                  </Label>
                  <Textarea
                    id="complaint"
                    name="complaint"
                    value={formData.complaint}
                    onChange={handleInputChange}
                    className="col-span-3"
                  />
                  {errors.complaint && <p className="col-span-4 text-sm text-red-500 ml-2">{errors.complaint}</p>}
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="notes" className="text-right">
                    Notes
                  </Label>
                  <Textarea
                    id="notes"
                    name="notes"
                    value={formData.notes}
                    onChange={handleInputChange}
                    className="col-span-3"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button type="submit">Save Visit</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Visits List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <StethoscopeIcon className="mr-2 h-5 w-5" />
            Patient Visits
          </CardTitle>
          <CardDescription>
            All visits logged by you
          </CardDescription>
        </CardHeader>
        <CardContent>
          {visits.length > 0 ? (
            <div className="space-y-4">
              {visits
                .sort((a, b) => {
                  // Sort by date first, then by time
                  if (a.date !== b.date) {
                    return new Date(b.date).getTime() - new Date(a.date).getTime();
                  }
                  return b.time.localeCompare(a.time);
                })
                .map(visit => (
                  <div 
                    key={visit.id} 
                    className="flex flex-col sm:flex-row sm:items-center justify-between p-4 border rounded-lg"
                  >
                    <div>
                      <div className="flex items-center">
                        <h3 className="font-medium flex items-center">
                          <UserIcon className="mr-2 h-4 w-4" />
                          {getPatientName(visit.patientId)}
                        </h3>
                        <Badge 
                          variant="outline" 
                          className="ml-2 capitalize"
                        >
                          {visit.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {getClinicName(visit.clinicId)} • {formatDate(visit.date)} at {visit.time}
                      </p>
                      
                      <div className="mt-2">
                        <p className="text-sm">
                          <span className="font-medium">Complaint:</span> {visit.complaint}
                        </p>
                        {visit.notes && (
                          <p className="text-sm">
                            <span className="font-medium">Notes:</span> {visit.notes}
                          </p>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex flex-col sm:flex-row gap-2 mt-2 sm:mt-0">
                      <Button 
                        size="sm" 
                        variant="outline" 
                        onClick={() => handleEdit(visit)}
                      >
                        <EditIcon className="h-4 w-4 mr-2" />
                        Edit
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline" 
                        onClick={() => handleDelete(visit.id)}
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
              No visits logged yet. Click "Log Visit" to record your first patient consultation.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Visit Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Visit Summary</CardTitle>
          <CardDescription>
            Overview of your patient consultations
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-blue-50 p-4 rounded-lg">
              <h3 className="font-semibold text-blue-800">Total Visits</h3>
              <p className="text-3xl font-bold text-blue-600">{visits.length}</p>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <h3 className="font-semibold text-green-800">Completed</h3>
              <p className="text-3xl font-bold text-green-600">
                {visits.filter(v => v.status === 'completed').length}
              </p>
            </div>
            <div className="bg-purple-50 p-4 rounded-lg">
              <h3 className="font-semibold text-purple-800">Avg. Per Day</h3>
              <p className="text-3xl font-bold text-purple-600">
                {visits.length ? (visits.length / Math.max(1, new Date().getDate())).toFixed(1) : 0}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default VisitLogging;