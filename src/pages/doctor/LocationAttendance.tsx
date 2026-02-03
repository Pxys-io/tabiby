import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  MapPinIcon, 
  ClockIcon, 
  CheckCircleIcon, 
  XCircleIcon,
  CalendarIcon
} from 'lucide-react';
import {
  getShifts,
  getClinics
} from '@/utils/dataService';
import { useAppContext } from '@/contexts/AppContext';
import type { Shift } from '@/types';

const LocationAttendance: React.FC = () => {
  const { currentUser } = useAppContext();
  const [currentDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [todaysShifts, setTodaysShifts] = useState<Shift[]>([]);
  const [location, setLocation] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [successMessage, setSuccessMessage] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');

  // Get today's shifts for the current doctor
  useEffect(() => {
    if (currentUser) {
      const shifts = getShifts().filter(shift => 
        shift.doctorId === currentUser.id && shift.date === currentDate
      );
      setTodaysShifts(shifts);
    }
  }, [currentUser, currentDate]);

  // Function to get current location
  const getCurrentLocation = () => {
    setLoading(true);
    setErrorMessage('');
    setSuccessMessage('');
    
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setLocation(`${latitude.toFixed(6)}, ${longitude.toFixed(6)}`);
          setLoading(false);
        },
        (error) => {
          setErrorMessage(`Unable to retrieve your location: ${error.message}`);
          setLoading(false);
        }
      );
    } else {
      setErrorMessage('Geolocation is not supported by this browser.');
      setLoading(false);
    }
  };

  // Function to sign in to a shift
  const handleSignIn = (shiftId: string) => {
    setLoading(true);
    setErrorMessage('');
    setSuccessMessage('');
    
    if (!location) {
      setErrorMessage('Please get your location first.');
      setLoading(false);
      return;
    }

    try {
      const shifts = getShifts();
      const shiftIndex = shifts.findIndex(s => s.id === shiftId);
      
      if (shiftIndex !== -1) {
        // Check if shift is locked
        if (shifts[shiftIndex].isLocked) {
          setErrorMessage('This shift is locked and cannot be modified.');
          setLoading(false);
          return;
        }
        
        // Update the shift with sign-in information
        const updatedShift = {
          ...shifts[shiftIndex],
          signedInAt: new Date().toLocaleString(),
          signInLocation: location
        };
        
        shifts[shiftIndex] = updatedShift;
        localStorage.setItem('tabiby_shifts', JSON.stringify(shifts));
        
        // Update local state
        setTodaysShifts(shifts.filter(s => s.doctorId === currentUser?.id && s.date === currentDate));
        setSuccessMessage('Successfully signed in!');
        setLoading(false);
      } else {
        setErrorMessage('Shift not found.');
        setLoading(false);
      }
    } catch (error) {
      setErrorMessage('Error signing in: ' + (error as Error).message);
      setLoading(false);
    }
  };

  // Function to sign out of a shift
  const handleSignOut = (shiftId: string) => {
    setLoading(true);
    setErrorMessage('');
    setSuccessMessage('');
    
    if (!location) {
      setErrorMessage('Please get your location first.');
      setLoading(false);
      return;
    }

    try {
      const shifts = getShifts();
      const shiftIndex = shifts.findIndex(s => s.id === shiftId);
      
      if (shiftIndex !== -1) {
        // Check if shift is locked
        if (shifts[shiftIndex].isLocked) {
          setErrorMessage('This shift is locked and cannot be modified.');
          setLoading(false);
          return;
        }
        
        // Update the shift with sign-out information
        const updatedShift = {
          ...shifts[shiftIndex],
          signedOutAt: new Date().toLocaleString(),
          signOutLocation: location
        };
        
        shifts[shiftIndex] = updatedShift;
        localStorage.setItem('tabiby_shifts', JSON.stringify(shifts));
        
        // Update local state
        setTodaysShifts(shifts.filter(s => s.doctorId === currentUser?.id && s.date === currentDate));
        setSuccessMessage('Successfully signed out!');
        setLoading(false);
      } else {
        setErrorMessage('Shift not found.');
        setLoading(false);
      }
    } catch (error) {
      setErrorMessage('Error signing out: ' + (error as Error).message);
      setLoading(false);
    }
  };


  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Location Attendance</h1>
        <p className="text-muted-foreground">
          Sign in/out of your shifts using your current location
        </p>
      </div>

      {/* Location Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <MapPinIcon className="mr-2 h-5 w-5" />
            Current Location
          </CardTitle>
          <CardDescription>
            Your current GPS coordinates will be recorded when signing in/out
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
            <div className="flex-1">
              <p className="text-sm font-medium mb-1">Location Coordinates:</p>
              <p className="text-lg font-mono bg-gray-100 p-2 rounded">
                {location || 'Click "Get Location" to retrieve your coordinates'}
              </p>
            </div>
            <div className="flex-shrink-0">
              <Button 
                onClick={getCurrentLocation} 
                disabled={loading}
                className="w-full sm:w-auto"
              >
                <MapPinIcon className="mr-2 h-4 w-4" />
                Get Location
              </Button>
            </div>
          </div>
          
          {successMessage && (
            <div className="mt-4 p-3 bg-green-100 text-green-800 rounded-md flex items-center">
              <CheckCircleIcon className="mr-2 h-5 w-5" />
              {successMessage}
            </div>
          )}
          
          {errorMessage && (
            <div className="mt-4 p-3 bg-red-100 text-red-800 rounded-md flex items-center">
              <XCircleIcon className="mr-2 h-5 w-5" />
              {errorMessage}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Today's Shifts */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <CalendarIcon className="mr-2 h-5 w-5" />
            Today's Shifts - {currentDate}
          </CardTitle>
          <CardDescription>
            Manage your attendance for scheduled shifts
          </CardDescription>
        </CardHeader>
        <CardContent>
          {todaysShifts.length > 0 ? (
            <div className="space-y-4">
              {todaysShifts.map(shift => {
                const clinic = getClinics().find(c => c.id === shift.clinicId);
                
                return (
                  <div 
                    key={shift.id} 
                    className="flex flex-col sm:flex-row sm:items-center justify-between p-4 border rounded-lg"
                  >
                    <div className="mb-4 sm:mb-0">
                      <div className="flex items-center">
                        <h3 className="font-medium">{clinic?.name || 'Unknown Clinic'}</h3>
                        {shift.isLocked && (
                          <Badge variant="secondary" className="ml-2">Locked</Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {shift.startTime} - {shift.endTime}
                      </p>
                      
                      <div className="mt-2 text-sm">
                        <p className="flex items-center">
                          <ClockIcon className="mr-1 h-4 w-4" />
                          <span className="font-medium">Sign In:</span> 
                          <span className="ml-1">{shift.signedInAt || 'Not signed in'}</span>
                        </p>
                        <p className="flex items-center">
                          <ClockIcon className="mr-1 h-4 w-4" />
                          <span className="font-medium">Sign Out:</span> 
                          <span className="ml-1">{shift.signedOutAt || 'Not signed out'}</span>
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex flex-col sm:flex-row gap-2">
                      {!shift.signedInAt ? (
                        <Button 
                          onClick={() => handleSignIn(shift.id)} 
                          disabled={loading || shift.isLocked}
                          variant="default"
                        >
                          Sign In
                        </Button>
                      ) : !shift.signedOutAt ? (
                        <Button 
                          onClick={() => handleSignOut(shift.id)} 
                          disabled={loading || shift.isLocked}
                          variant="secondary"
                        >
                          Sign Out
                        </Button>
                      ) : (
                        <Button disabled variant="outline">
                          Completed
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-muted-foreground">No shifts scheduled for today</p>
          )}
        </CardContent>
      </Card>

      {/* Instructions */}
      <Card>
        <CardHeader>
          <CardTitle>How to Use</CardTitle>
        </CardHeader>
        <CardContent>
          <ol className="list-decimal pl-5 space-y-2">
            <li>Click "Get Location" to retrieve your current GPS coordinates</li>
            <li>For each shift, click "Sign In" when you arrive at the clinic</li>
            <li>Click "Sign Out" when you leave the clinic at the end of your shift</li>
            <li>Your location and timestamps will be recorded for attendance tracking</li>
            <li>Note: Shifts become locked 48 hours before the scheduled time</li>
          </ol>
        </CardContent>
      </Card>
    </div>
  );
};

export default LocationAttendance;