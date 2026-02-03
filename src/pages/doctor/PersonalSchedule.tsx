import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  CalendarIcon, 
  ClockIcon, 
  PlusIcon, 
  TrashIcon,
  EditIcon
} from 'lucide-react';
import { 
  getShifts, 
  getDoctors, 
  getClinics,
  addShift,
  updateShift,
  deleteShift
} from '@/utils/dataService';
import { useAppContext } from '@/contexts/AppContext';
import type { Shift } from '@/types';

const PersonalSchedule: React.FC = () => {
  const { currentUser } = useAppContext();
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [clinics, setClinics] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState<boolean>(false);
  const [editingShift, setEditingShift] = useState<Shift | null>(null);
  const [formData, setFormData] = useState({
    date: '',
    startTime: '',
    endTime: '',
    clinicId: ''
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Load data on component mount
  useEffect(() => {
    if (currentUser) {
      // Get shifts for current doctor
      const doctorShifts = getShifts().filter(shift => 
        shift.doctorId === currentUser.id
      );
      setShifts(doctorShifts);
      
      // Get clinics assigned to the doctor
      const allClinics = getClinics();
      const doctorClinics = allClinics.filter(clinic => 
        currentUser.role === 'admin' || 
        (doctors.find(d => d.id === currentUser.id)?.clinics.includes(clinic.id))
      );
      setClinics(doctorClinics);
      
      // Get all doctors for reference
      setDoctors(getDoctors());
    }
  }, [currentUser]);

  // Handle form input changes
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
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

  // Validate form
  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.date) newErrors.date = 'Date is required';
    if (!formData.startTime) newErrors.startTime = 'Start time is required';
    if (!formData.endTime) newErrors.endTime = 'End time is required';
    if (!formData.clinicId) newErrors.clinicId = 'Clinic is required';
    
    // Validate time range
    if (formData.startTime && formData.endTime) {
      if (formData.startTime >= formData.endTime) {
        newErrors.startTime = 'Start time must be before end time';
        newErrors.endTime = 'End time must be after start time';
      }
    }
    
    // Check for conflicts with existing shifts
    if (formData.date && formData.startTime && formData.endTime) {
      const hasConflict = shifts.some(shift => {
        if (shift.date !== formData.date) return false;
        if (editingShift && shift.id === editingShift.id) return false;
        
        const newStart = new Date(`2000-01-01T${formData.startTime}`);
        const newEnd = new Date(`2000-01-01T${formData.endTime}`);
        const existingStart = new Date(`2000-01-01T${shift.startTime}`);
        const existingEnd = new Date(`2000-01-01T${shift.endTime}`);
        
        return (newStart < existingEnd && newEnd > existingStart);
      });
      
      if (hasConflict) {
        newErrors.date = 'You have a conflicting shift on this date';
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      date: '',
      startTime: '',
      endTime: '',
      clinicId: ''
    });
    setErrors({});
    setEditingShift(null);
  };

  // Handle form submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    const newShift: Shift = {
      id: editingShift?.id || `shift-${Date.now()}`,
      doctorId: currentUser!.id,
      clinicId: formData.clinicId,
      date: formData.date,
      startTime: formData.startTime,
      endTime: formData.endTime,
      isLocked: editingShift?.isLocked || false // Preserve lock status if editing
    };
    
    if (editingShift) {
      // Update existing shift
      updateShift(newShift);
      setShifts(prev => prev.map(s => s.id === newShift.id ? newShift : s));
    } else {
      // Add new shift
      addShift(newShift);
      setShifts(prev => [...prev, newShift]);
    }
    
    setIsDialogOpen(false);
    resetForm();
  };

  // Handle edit shift
  const handleEdit = (shift: Shift) => {
    setEditingShift(shift);
    setFormData({
      date: shift.date,
      startTime: shift.startTime,
      endTime: shift.endTime,
      clinicId: shift.clinicId
    });
    setIsDialogOpen(true);
  };

  // Handle delete shift
  const handleDelete = (shiftId: string) => {
    if (window.confirm('Are you sure you want to delete this shift?')) {
      deleteShift(shiftId);
      setShifts(prev => prev.filter(s => s.id !== shiftId));
    }
  };

  // Check if a shift is locked (48 hours before)
  const isShiftLocked = (date: string, startTime: string) => {
    const shiftDateTime = new Date(`${date}T${startTime}`);
    const now = new Date();
    const timeDiff = shiftDateTime.getTime() - now.getTime();
    const hoursDiff = timeDiff / (1000 * 60 * 60);
    return hoursDiff < 48;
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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">My Schedule</h1>
        <p className="text-muted-foreground">
          Manage your shifts and working hours
        </p>
      </div>

      {/* Controls */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-semibold">Your Shifts</h2>
          <p className="text-sm text-muted-foreground">
            {shifts.length} total shifts scheduled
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
              Add Shift
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>{editingShift ? 'Edit Shift' : 'Add New Shift'}</DialogTitle>
              <DialogDescription>
                {editingShift 
                  ? 'Update your shift details' 
                  : 'Enter the details for your new shift'}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} id="shift-form">
              <div className="grid gap-4 py-4">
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
                  <Label htmlFor="startTime" className="text-right">
                    Start Time
                  </Label>
                  <Input
                    id="startTime"
                    name="startTime"
                    type="time"
                    value={formData.startTime}
                    onChange={handleInputChange}
                    className="col-span-3"
                  />
                  {errors.startTime && <p className="col-span-4 text-sm text-red-500 ml-2">{errors.startTime}</p>}
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="endTime" className="text-right">
                    End Time
                  </Label>
                  <Input
                    id="endTime"
                    name="endTime"
                    type="time"
                    value={formData.endTime}
                    onChange={handleInputChange}
                    className="col-span-3"
                  />
                  {errors.endTime && <p className="col-span-4 text-sm text-red-500 ml-2">{errors.endTime}</p>}
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="clinicId" className="text-right">
                    Clinic
                  </Label>
                  <Select 
                    name="clinicId" 
                    value={formData.clinicId} 
                    onValueChange={(value) => {
                      setFormData(prev => ({ ...prev, clinicId: value }));
                      if (errors.clinicId) {
                        setErrors(prev => {
                          const newErrors = { ...prev };
                          delete newErrors.clinicId;
                          return newErrors;
                        });
                      }
                    }}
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
              </div>
              <DialogFooter>
                <Button type="submit">Save Shift</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Shifts List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <CalendarIcon className="mr-2 h-5 w-5" />
            Scheduled Shifts
          </CardTitle>
          <CardDescription>
            Your upcoming and past shifts
          </CardDescription>
        </CardHeader>
        <CardContent>
          {shifts.length > 0 ? (
            <div className="space-y-4">
              {shifts
                .sort((a, b) => {
                  // Sort by date first, then by start time
                  if (a.date !== b.date) {
                    return new Date(a.date).getTime() - new Date(b.date).getTime();
                  }
                  return a.startTime.localeCompare(b.startTime);
                })
                .map(shift => {
                  const clinic = clinics.find(c => c.id === shift.clinicId);
                  const isLocked = isShiftLocked(shift.date, shift.startTime);
                  
                  return (
                    <div 
                      key={shift.id} 
                      className="flex flex-col sm:flex-row sm:items-center justify-between p-4 border rounded-lg"
                    >
                      <div>
                        <div className="flex items-center">
                          <h3 className="font-medium">{clinic?.name || 'Unknown Clinic'}</h3>
                          {isLocked && (
                            <Badge variant="secondary" className="ml-2">Locked</Badge>
                          )}
                          {shift.signedInAt && (
                            <Badge variant="default" className="ml-2 bg-green-500">Signed In</Badge>
                          )}
                          {shift.signedOutAt && (
                            <Badge variant="default" className="ml-2 bg-blue-500">Signed Out</Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {formatDate(shift.date)} • {shift.startTime} - {shift.endTime}
                        </p>
                        
                        <div className="mt-2 text-sm">
                          <p className="flex items-center">
                            <ClockIcon className="mr-1 h-4 w-4" />
                            <span className="font-medium">Status:</span> 
                            <span className="ml-1">
                              {shift.signedInAt && shift.signedOutAt 
                                ? 'Completed' 
                                : shift.signedInAt 
                                  ? 'In Progress' 
                                  : 'Scheduled'}
                            </span>
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex flex-col sm:flex-row gap-2 mt-2 sm:mt-0">
                        {!isLocked ? (
                          <>
                            <Button 
                              size="sm" 
                              variant="outline" 
                              onClick={() => handleEdit(shift)}
                              disabled={!!shift.signedInAt}
                            >
                              <EditIcon className="h-4 w-4 mr-2" />
                              Edit
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline" 
                              onClick={() => handleDelete(shift.id)}
                              disabled={!!shift.signedInAt}
                            >
                              <TrashIcon className="h-4 w-4 mr-2" />
                              Delete
                            </Button>
                          </>
                        ) : (
                          <Button size="sm" variant="outline" disabled>
                            Locked
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
            </div>
          ) : (
            <p className="text-muted-foreground text-center py-8">
              No shifts scheduled yet. Click "Add Shift" to create your first shift.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Instructions */}
      <Card>
        <CardHeader>
          <CardTitle>Shift Management Tips</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="list-disc pl-5 space-y-2">
            <li>Shifts become locked 48 hours before the scheduled time</li>
            <li>You can only edit/delete shifts that are not yet locked</li>
            <li>Once you sign in to a shift, it cannot be edited or deleted</li>
            <li>Make sure to sign in/out at the clinic location for accurate tracking</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
};

export default PersonalSchedule;