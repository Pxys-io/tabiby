import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  MapPinIcon, 
  ClockIcon, 
  UsersIcon, 
  CalendarIcon,
  CheckCircleIcon,
  AlertTriangleIcon
} from 'lucide-react';
import { 
  getClinics, 
  getShifts,
  getDoctors
} from '@/utils/dataService';

const ClinicStatus: React.FC = () => {
  const [clinics, setClinics] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [shifts, setShifts] = useState<any[]>([]);
  const [today] = useState<string>(new Date().toISOString().split('T')[0]);

  // Load data on component mount
  useEffect(() => {
    setClinics(getClinics());
    setDoctors(getDoctors());
    setShifts(getShifts());
  }, []);

  // Get shifts for today
  const getTodaysShifts = (clinicId: string) => {
    return shifts.filter(shift => 
      shift.clinicId === clinicId && shift.date === today
    );
  };

  // Get signed-in shifts for today
  const getSignedInShifts = (clinicId: string) => {
    return shifts.filter(shift => 
      shift.clinicId === clinicId && 
      shift.date === today && 
      shift.signedInAt
    );
  };

  // Check if clinic is currently open based on time
  const isClinicCurrentlyOpen = (clinic: any) => {
    const now = new Date();
    const currentTime = now.getHours() * 100 + now.getMinutes();
    
    const [openHour, openMin] = clinic.openTime.split(':').map(Number);
    const [closeHour, closeMin] = clinic.closeTime.split(':').map(Number);
    
    const openTime = openHour * 100 + openMin;
    const closeTime = closeHour * 100 + closeMin;
    
    return currentTime >= openTime && currentTime <= closeTime;
  };

  // Format time for display
  const formatTime = (timeString: string) => {
    const [hours, minutes] = timeString.split(':');
    const hour = parseInt(hours, 10);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const formattedHour = hour % 12 || 12;
    return `${formattedHour}:${minutes} ${ampm}`;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Clinic Status Monitoring</h1>
        <p className="text-muted-foreground">
          Real-time monitoring of clinic operations and doctor attendance
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Clinics</CardTitle>
            <MapPinIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{clinics.length}</div>
            <p className="text-xs text-muted-foreground">
              All locations
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Today</CardTitle>
            <CheckCircleIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {clinics.filter(clinic => isClinicCurrentlyOpen(clinic)).length}
            </div>
            <p className="text-xs text-muted-foreground">
              Currently operational
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Doctors Signed In</CardTitle>
            <UsersIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {shifts.filter(shift => shift.date === today && shift.signedInAt).length}
            </div>
            <p className="text-xs text-muted-foreground">
              Currently on duty
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Issues Detected</CardTitle>
            <AlertTriangleIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {clinics.filter(clinic => {
                const todaysShifts = getTodaysShifts(clinic.id);
                const signedInShifts = getSignedInShifts(clinic.id);
                return isClinicCurrentlyOpen(clinic) && todaysShifts.length > 0 && signedInShifts.length === 0;
              }).length}
            </div>
            <p className="text-xs text-muted-foreground">
              Potential problems
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Clinic Status List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <MapPinIcon className="mr-2 h-5 w-5" />
            Clinic Status Overview
          </CardTitle>
          <CardDescription>
            Current operational status of all clinics
          </CardDescription>
        </CardHeader>
        <CardContent>
          {clinics.length > 0 ? (
            <div className="space-y-4">
              {clinics.map(clinic => {
                const todaysShifts = getTodaysShifts(clinic.id);
                const signedInShifts = getSignedInShifts(clinic.id);
                const isCurrentlyOpen = isClinicCurrentlyOpen(clinic);
                
                // Determine status badge
                let statusVariant: "default" | "secondary" | "destructive" | "outline" = "default";
                let statusText = "Closed";

                if (isCurrentlyOpen) {
                  if (todaysShifts.length === 0) {
                    // Clinic is open but no shifts scheduled
                    statusVariant = "secondary";
                    statusText = "Open (No Shifts)";
                  } else if (signedInShifts.length === 0) {
                    // Clinic is open but no doctors signed in
                    statusVariant = "destructive";
                    statusText = "Open (No Staff)";
                  } else {
                    // Clinic is open and staffed
                    statusVariant = "default";
                    statusText = "Open & Staffed";
                  }
                } else if (todaysShifts.length > 0) {
                  // Clinic is closed but has shifts scheduled
                  statusVariant = "outline";
                  statusText = "Closed (Shifts)";
                }
                
                return (
                  <div 
                    key={clinic.id} 
                    className="flex flex-col sm:flex-row sm:items-center justify-between p-4 border rounded-lg"
                  >
                    <div>
                      <div className="flex items-center">
                        <h3 className="font-medium text-lg">{clinic.name}</h3>
                        <Badge 
                          variant={statusVariant} 
                          className="ml-2 capitalize"
                        >
                          {statusText}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground flex items-center mt-1">
                        <MapPinIcon className="mr-1 h-4 w-4" />
                        {clinic.address}
                      </p>
                      
                      <div className="mt-2 flex flex-wrap gap-4">
                        <p className="flex items-center text-sm">
                          <ClockIcon className="mr-1 h-4 w-4" />
                          <span className="font-medium">Hours:</span> 
                          <span className="ml-1">{formatTime(clinic.openTime)} - {formatTime(clinic.closeTime)}</span>
                        </p>
                        <p className="flex items-center text-sm">
                          <CalendarIcon className="mr-1 h-4 w-4" />
                          <span className="font-medium">Today's Shifts:</span> 
                          <span className="ml-1">{todaysShifts.length}</span>
                        </p>
                        <p className="flex items-center text-sm">
                          <UsersIcon className="mr-1 h-4 w-4" />
                          <span className="font-medium">Signed In:</span> 
                          <span className="ml-1">{signedInShifts.length}</span>
                        </p>
                      </div>
                    </div>
                    
                    <div className="mt-2 sm:mt-0">
                      <div className="text-sm">
                        <p className="font-medium">Staff Details:</p>
                        {todaysShifts.length > 0 ? (
                          <ul className="list-disc list-inside mt-1">
                            {todaysShifts.slice(0, 3).map(shift => {
                              const doctor = doctors.find(d => d.id === shift.doctorId);
                              return (
                                <li key={shift.id} className="text-sm">
                                  {doctor?.name || 'Unknown Doctor'} - {shift.startTime} to {shift.endTime}
                                  {shift.signedInAt ? ' ✓' : ' ⏳'}
                                </li>
                              );
                            })}
                            {todaysShifts.length > 3 && (
                              <li className="text-sm">+{todaysShifts.length - 3} more</li>
                            )}
                          </ul>
                        ) : (
                          <p className="text-sm text-muted-foreground">No shifts scheduled</p>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-muted-foreground text-center py-8">
              No clinics configured. Add clinics to monitor their status.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Issues Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Operational Issues</CardTitle>
          <CardDescription>
            Clinics with potential operational problems
          </CardDescription>
        </CardHeader>
        <CardContent>
          {clinics.filter(clinic => {
            const todaysShifts = getTodaysShifts(clinic.id);
            const signedInShifts = getSignedInShifts(clinic.id);
            return isClinicCurrentlyOpen(clinic) && todaysShifts.length > 0 && signedInShifts.length === 0;
          }).length > 0 ? (
            <div className="space-y-3">
              {clinics
                .filter(clinic => {
                  const todaysShifts = getTodaysShifts(clinic.id);
                  const signedInShifts = getSignedInShifts(clinic.id);
                  return isClinicCurrentlyOpen(clinic) && todaysShifts.length > 0 && signedInShifts.length === 0;
                })
                .map(clinic => {
                  const todaysShifts = getTodaysShifts(clinic.id);
                  
                  return (
                    <div key={clinic.id} className="flex items-start p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                      <AlertTriangleIcon className="h-5 w-5 text-yellow-600 mr-2 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="font-medium">{clinic.name} - No doctors signed in</p>
                        <p className="text-sm text-muted-foreground">
                          {todaysShifts.length} shift{todaysShifts.length !== 1 ? 's' : ''} scheduled but no staff present
                        </p>
                      </div>
                    </div>
                  );
                })}
            </div>
          ) : (
            <div className="flex items-center p-3 bg-green-50 border border-green-200 rounded-lg">
              <CheckCircleIcon className="h-5 w-5 text-green-600 mr-2" />
              <p className="text-green-800 font-medium">No operational issues detected</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default ClinicStatus;