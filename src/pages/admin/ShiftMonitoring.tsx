import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { 
  CalendarIcon, 
  UserIcon, 
  MapPinIcon, 
  ClockIcon,
  SearchIcon
} from 'lucide-react';
import { 
  getShifts, 
  getDoctors,
  getClinics
} from '@/utils/dataService';
import type { Shift } from '@/types';

const ShiftMonitoring: React.FC = () => {
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [clinics, setClinics] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredShifts, setFilteredShifts] = useState<Shift[]>([]);

  // Load data on component mount
  useEffect(() => {
    setShifts(getShifts());
    setDoctors(getDoctors());
    setClinics(getClinics());
  }, []);

  // Apply search filter
  useEffect(() => {
    let result = shifts;
    
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(shift => {
        const doctor = doctors.find(d => d.id === shift.doctorId);
        const clinic = clinics.find(c => c.id === shift.clinicId);
        
        return (
          (doctor && doctor.name.toLowerCase().includes(term)) ||
          (clinic && clinic.name.toLowerCase().includes(term)) ||
          shift.date.includes(searchTerm) ||
          shift.startTime.includes(searchTerm.replace(':', '')) ||
          shift.endTime.includes(searchTerm.replace(':', ''))
        );
      });
    }
    
    setFilteredShifts(result);
  }, [searchTerm, shifts, doctors, clinics]);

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


  // Check if a shift is locked (48 hours before)
  const isShiftLocked = (date: string, startTime: string) => {
    const shiftDateTime = new Date(`${date}T${startTime}`);
    const now = new Date();
    const timeDiff = shiftDateTime.getTime() - now.getTime();
    const hoursDiff = timeDiff / (1000 * 60 * 60);
    return hoursDiff < 48;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Shift Monitoring</h1>
        <p className="text-muted-foreground">
          Monitor all doctor shifts across all clinics
        </p>
      </div>

      {/* Search Bar */}
      <Card>
        <CardContent className="pt-6">
          <div className="relative">
            <SearchIcon className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search shifts by doctor, clinic, or date..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8"
            />
          </div>
        </CardContent>
      </Card>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Shifts</CardTitle>
            <CalendarIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{shifts.length}</div>
            <p className="text-xs text-muted-foreground">
              All scheduled shifts
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Shifts</CardTitle>
            <ClockIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {shifts.filter(s => s.date === new Date().toISOString().split('T')[0]).length}
            </div>
            <p className="text-xs text-muted-foreground">
              Shifts scheduled for today
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Signed In</CardTitle>
            <UserIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{shifts.filter(s => s.signedInAt).length}</div>
            <p className="text-xs text-muted-foreground">
              Doctors currently on duty
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Locked Shifts</CardTitle>
            <ClockIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {shifts.filter(s => isShiftLocked(s.date, s.startTime)).length}
            </div>
            <p className="text-xs text-muted-foreground">
              Cannot be modified
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Shifts List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <CalendarIcon className="mr-2 h-5 w-5" />
            All Doctor Shifts
          </CardTitle>
          <CardDescription>
            {filteredShifts.length} shifts found
          </CardDescription>
        </CardHeader>
        <CardContent>
          {filteredShifts.length > 0 ? (
            <div className="space-y-4">
              {filteredShifts
                .sort((a, b) => {
                  // Sort by date first, then by start time
                  if (a.date !== b.date) {
                    return new Date(a.date).getTime() - new Date(b.date).getTime();
                  }
                  return a.startTime.localeCompare(b.startTime);
                })
                .map(shift => {
                  const doctor = doctors.find(d => d.id === shift.doctorId);
                  const clinic = clinics.find(c => c.id === shift.clinicId);
                  const isLocked = isShiftLocked(shift.date, shift.startTime);
                  
                  return (
                    <div 
                      key={shift.id} 
                      className="flex flex-col sm:flex-row sm:items-center justify-between p-4 border rounded-lg"
                    >
                      <div>
                        <div className="flex items-center">
                          <h3 className="font-medium flex items-center">
                            <UserIcon className="mr-2 h-4 w-4" />
                            {doctor?.name || 'Unknown Doctor'}
                          </h3>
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
                        <p className="text-sm text-muted-foreground flex items-center mt-1">
                          <MapPinIcon className="mr-1 h-4 w-4" />
                          {clinic?.name || 'Unknown Clinic'} • {formatDate(shift.date)}
                        </p>
                        
                        <div className="mt-2 flex flex-wrap gap-4">
                          <p className="flex items-center text-sm">
                            <ClockIcon className="mr-1 h-4 w-4" />
                            <span className="font-medium">Time:</span> 
                            <span className="ml-1">{shift.startTime} - {shift.endTime}</span>
                          </p>
                          
                          {shift.signInLocation && (
                            <p className="flex items-center text-sm">
                              <MapPinIcon className="mr-1 h-4 w-4" />
                              <span className="font-medium">Sign-in:</span> 
                              <span className="ml-1">{shift.signInLocation}</span>
                            </p>
                          )}
                          
                          {shift.signOutLocation && (
                            <p className="flex items-center text-sm">
                              <MapPinIcon className="mr-1 h-4 w-4" />
                              <span className="font-medium">Sign-out:</span> 
                              <span className="ml-1">{shift.signOutLocation}</span>
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>
          ) : (
            <p className="text-muted-foreground text-center py-8">
              {searchTerm ? 'No shifts match your search' : 'No shifts scheduled yet'}
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default ShiftMonitoring;