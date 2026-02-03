import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  CalendarIcon,
  MapPinIcon,
  ClipboardIcon,
  ClockIcon,
  UserIcon
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  getShifts,
  getVisits,
  getReferrals,
  getClinics,
  getDoctorById,
  getPatients
} from '@/utils/dataService';
import { useAppContext } from '@/contexts/AppContext';

const DoctorDashboard: React.FC = () => {
  const { currentUser } = useAppContext();
  const [todaysShifts, setTodaysShifts] = useState<any[]>([]);
  const [upcomingVisits, setUpcomingVisits] = useState<any[]>([]);
  const [pendingReferrals, setPendingReferrals] = useState<any[]>([]);

  useEffect(() => {
    if (currentUser) {
      // Get today's date in YYYY-MM-DD format
      const today = new Date().toISOString().split('T')[0];

      // Get doctor's shifts for today
      const shifts = getShifts().filter(shift =>
        shift.doctorId === currentUser.id && shift.date === today
      );
      setTodaysShifts(shifts);

      // Get upcoming visits for this doctor
      const visits = getVisits()
        .filter(visit =>
          visit.doctorId === currentUser.id &&
          visit.status === 'scheduled' &&
          visit.date >= today
        )
        .sort((a, b) => {
          if (a.date === b.date) {
            return a.time.localeCompare(b.time);
          }
          return a.date.localeCompare(b.date);
        })
        .slice(0, 5);
      setUpcomingVisits(visits);

      // Get pending referrals from this doctor
      const referrals = getReferrals()
        .filter(referral =>
          referral.fromDoctorId === currentUser.id &&
          referral.status === 'pending'
        )
        .slice(0, 5);
      setPendingReferrals(referrals);
    }
  }, [currentUser]);

  // Get doctor info
  const doctor = currentUser ? getDoctorById(currentUser.id) : null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Doctor Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome back, Dr. {doctor?.name?.split(' ')[1] || 'User'}! Here's what's happening today.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Shifts</CardTitle>
            <ClockIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{todaysShifts.length}</div>
            <p className="text-xs text-muted-foreground">
              {todaysShifts.filter(s => s.signedInAt).length} signed in
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Upcoming Visits</CardTitle>
            <CalendarIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{upcomingVisits.length}</div>
            <p className="text-xs text-muted-foreground">
              Today: {upcomingVisits.filter(v => v.date === new Date().toISOString().split('T')[0]).length}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Referrals</CardTitle>
            <ClipboardIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingReferrals.length}</div>
            <p className="text-xs text-muted-foreground">
              Awaiting response
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Clinics</CardTitle>
            <MapPinIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{doctor?.clinics.length || 0}</div>
            <p className="text-xs text-muted-foreground">
              Assigned locations
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Today's Schedule and Upcoming Visits */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <ClockIcon className="mr-2 h-5 w-5" />
              Today's Shifts
            </CardTitle>
            <CardDescription>Your scheduled shifts for today</CardDescription>
          </CardHeader>
          <CardContent>
            {todaysShifts.length > 0 ? (
              <div className="space-y-4">
                {todaysShifts.map(shift => {
                  const clinic = getClinics().find(c => c.id === shift.clinicId);
                  return (
                    <div key={shift.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <p className="font-medium">{clinic?.name || 'Unknown Clinic'}</p>
                        <p className="text-sm text-muted-foreground">
                          {shift.startTime} - {shift.endTime}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className={`text-sm font-medium ${shift.signedInAt ? 'text-green-600' : 'text-yellow-600'}`}>
                          {shift.signedInAt ? 'Signed In' : 'Not Signed In'}
                        </p>
                        <Button
                          size="sm"
                          variant={shift.signedInAt ? "outline" : "default"}
                          asChild
                        >
                          <Link to="/doctor/attendance">
                            {shift.signedInAt ? 'Sign Out' : 'Sign In'}
                          </Link>
                        </Button>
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

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <CalendarIcon className="mr-2 h-5 w-5" />
              Upcoming Visits
            </CardTitle>
            <CardDescription>Your scheduled patient visits</CardDescription>
          </CardHeader>
          <CardContent>
            {upcomingVisits.length > 0 ? (
              <div className="space-y-4">
                {upcomingVisits.map(visit => {
                  const patient = getPatients().find(p => p.id === visit.patientId);
                  const clinic = getClinics().find(c => c.id === visit.clinicId);

                  return (
                    <div key={visit.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <p className="font-medium">{patient?.name || 'Unknown Patient'}</p>
                        <p className="text-sm text-muted-foreground">
                          {clinic?.name || 'Unknown Clinic'}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">{visit.date} at {visit.time}</p>
                        <p className="text-sm text-muted-foreground capitalize">{visit.status}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-muted-foreground">No upcoming visits</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid gap-4 md:grid-cols-3">
        <Link to="/doctor/attendance">
          <Card className="hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center">
                <MapPinIcon className="mr-2 h-5 w-5" />
                Attendance
              </CardTitle>
              <CardDescription>Sign in/out of shifts</CardDescription>
            </CardHeader>
            <CardContent>
              <p>Track your location-based attendance</p>
            </CardContent>
          </Card>
        </Link>

        <Link to="/doctor/schedule">
          <Card className="hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center">
                <CalendarIcon className="mr-2 h-5 w-5" />
                My Schedule
              </CardTitle>
              <CardDescription>Manage your shifts</CardDescription>
            </CardHeader>
            <CardContent>
              <p>View and update your schedule</p>
            </CardContent>
          </Card>
        </Link>

        <Link to="/doctor/visits">
          <Card className="hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center">
                <UserIcon className="mr-2 h-5 w-5" />
                Patient Visits
              </CardTitle>
              <CardDescription>Log patient visits</CardDescription>
            </CardHeader>
            <CardContent>
              <p>Record and manage patient consultations</p>
            </CardContent>
          </Card>
        </Link>
      </div>
    </div>
  );
};

export default DoctorDashboard;