import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  BuildingIcon, 
  PlusIcon, 
  EditIcon, 
  TrashIcon,
  MapPinIcon,
  ClockIcon
} from 'lucide-react';
import { 
  getClinics, 
  addClinic, 
  updateClinic, 
  deleteClinic
} from '@/utils/dataService';
import type { Clinic } from '@/types';

const ClinicManagement: React.FC = () => {
  const [clinics, setClinics] = useState<Clinic[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState<boolean>(false);
  const [editingClinic, setEditingClinic] = useState<Clinic | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    openTime: '',
    closeTime: '',
    isActive: true
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Load clinics on component mount
  useEffect(() => {
    setClinics(getClinics());
  }, []);

  // Handle form input changes
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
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
    
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.address.trim()) newErrors.address = 'Address is required';
    if (!formData.openTime) newErrors.openTime = 'Opening time is required';
    if (!formData.closeTime) newErrors.closeTime = 'Closing time is required';
    
    // Validate time range
    if (formData.openTime && formData.closeTime) {
      if (formData.openTime >= formData.closeTime) {
        newErrors.openTime = 'Opening time must be before closing time';
        newErrors.closeTime = 'Closing time must be after opening time';
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      name: '',
      address: '',
      openTime: '',
      closeTime: '',
      isActive: true
    });
    setErrors({});
    setEditingClinic(null);
  };

  // Handle form submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    const clinicData: Clinic = {
      id: editingClinic?.id || `clinic-${Date.now()}`,
      name: formData.name,
      address: formData.address,
      openTime: formData.openTime,
      closeTime: formData.closeTime,
      isActive: formData.isActive
    };
    
    if (editingClinic) {
      // Update existing clinic
      updateClinic(clinicData);
      setClinics(prev => prev.map(c => c.id === clinicData.id ? clinicData : c));
    } else {
      // Add new clinic
      addClinic(clinicData);
      setClinics(prev => [...prev, clinicData]);
    }
    
    setIsDialogOpen(false);
    resetForm();
  };

  // Handle edit clinic
  const handleEdit = (clinic: Clinic) => {
    setEditingClinic(clinic);
    setFormData({
      name: clinic.name,
      address: clinic.address,
      openTime: clinic.openTime,
      closeTime: clinic.closeTime,
      isActive: clinic.isActive
    });
    setIsDialogOpen(true);
  };

  // Handle delete clinic
  const handleDelete = (clinicId: string) => {
    if (window.confirm('Are you sure you want to delete this clinic? This will also remove all associated shifts and visits.')) {
      deleteClinic(clinicId);
      setClinics(prev => prev.filter(c => c.id !== clinicId));
    }
  };

  // Format time for display
  const formatTime = (timeString: string) => {
    // Convert HH:MM to 12-hour format
    const [hours, minutes] = timeString.split(':');
    const hour = parseInt(hours, 10);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const formattedHour = hour % 12 || 12;
    return `${formattedHour}:${minutes} ${ampm}`;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Clinic Management</h1>
        <p className="text-muted-foreground">
          Manage clinic information and operating hours
        </p>
      </div>

      {/* Controls */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-semibold">Clinics</h2>
          <p className="text-sm text-muted-foreground">
            {clinics.length} total clinics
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
              Add Clinic
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>{editingClinic ? 'Edit Clinic' : 'Add New Clinic'}</DialogTitle>
              <DialogDescription>
                {editingClinic 
                  ? 'Update the clinic information' 
                  : 'Enter the details for the new clinic'}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} id="clinic-form">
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
                  <Label htmlFor="address" className="text-right">
                    Address
                  </Label>
                  <Input
                    id="address"
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    className="col-span-3"
                  />
                  {errors.address && <p className="col-span-4 text-sm text-red-500 ml-2">{errors.address}</p>}
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="openTime" className="text-right">
                    Open Time
                  </Label>
                  <Input
                    id="openTime"
                    name="openTime"
                    type="time"
                    value={formData.openTime}
                    onChange={handleInputChange}
                    className="col-span-3"
                  />
                  {errors.openTime && <p className="col-span-4 text-sm text-red-500 ml-2">{errors.openTime}</p>}
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="closeTime" className="text-right">
                    Close Time
                  </Label>
                  <Input
                    id="closeTime"
                    name="closeTime"
                    type="time"
                    value={formData.closeTime}
                    onChange={handleInputChange}
                    className="col-span-3"
                  />
                  {errors.closeTime && <p className="col-span-4 text-sm text-red-500 ml-2">{errors.closeTime}</p>}
                </div>
                <div className="flex items-center justify-end space-x-2">
                  <Label htmlFor="isActive" className="text-right">
                    Active
                  </Label>
                  <input
                    id="isActive"
                    name="isActive"
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={handleInputChange}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button type="submit">Save Clinic</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Clinics List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <BuildingIcon className="mr-2 h-5 w-5" />
            Clinic List
          </CardTitle>
          <CardDescription>
            All clinics managed by Tabiby
          </CardDescription>
        </CardHeader>
        <CardContent>
          {clinics.length > 0 ? (
            <div className="space-y-4">
              {clinics.map(clinic => (
                <div 
                  key={clinic.id} 
                  className="flex flex-col sm:flex-row sm:items-center justify-between p-4 border rounded-lg"
                >
                  <div>
                    <div className="flex items-center">
                      <h3 className="font-medium text-lg">{clinic.name}</h3>
                      <Badge 
                        variant="outline" 
                        className={`ml-2 ${clinic.isActive ? 'border-green-500 text-green-700' : 'border-red-500 text-red-700'}`}
                      >
                        {clinic.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground flex items-center mt-1">
                      <MapPinIcon className="mr-1 h-4 w-4" />
                      {clinic.address}
                    </p>
                    
                    <div className="mt-2 flex flex-wrap gap-4">
                      <p className="flex items-center text-sm">
                        <ClockIcon className="mr-1 h-4 w-4" />
                        <span className="font-medium">Open:</span> 
                        <span className="ml-1">{formatTime(clinic.openTime)}</span>
                      </p>
                      <p className="flex items-center text-sm">
                        <ClockIcon className="mr-1 h-4 w-4" />
                        <span className="font-medium">Close:</span> 
                        <span className="ml-1">{formatTime(clinic.closeTime)}</span>
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex flex-col sm:flex-row gap-2 mt-2 sm:mt-0">
                    <Button 
                      size="sm" 
                      variant="outline" 
                      onClick={() => handleEdit(clinic)}
                    >
                      <EditIcon className="h-4 w-4 mr-2" />
                      Edit
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      onClick={() => handleDelete(clinic.id)}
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
              No clinics added yet. Click "Add Clinic" to create your first clinic.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Clinic Status Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Clinic Status Summary</CardTitle>
          <CardDescription>
            Overview of clinic operations
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-blue-50 p-4 rounded-lg">
              <h3 className="font-semibold text-blue-800">Total Clinics</h3>
              <p className="text-3xl font-bold text-blue-600">{clinics.length}</p>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <h3 className="font-semibold text-green-800">Active Clinics</h3>
              <p className="text-3xl font-bold text-green-600">
                {clinics.filter(c => c.isActive).length}
              </p>
            </div>
            <div className="bg-red-50 p-4 rounded-lg">
              <h3 className="font-semibold text-red-800">Inactive Clinics</h3>
              <p className="text-3xl font-bold text-red-600">
                {clinics.filter(c => !c.isActive).length}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ClinicManagement;