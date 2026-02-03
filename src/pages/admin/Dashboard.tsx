import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  CalendarIcon,
  UsersIcon,
  BuildingIcon,
  ClipboardIcon,
  DollarSignIcon,
  MapPinIcon
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  getClinics,
  getDoctors,
  getVisits,
  getReferrals,
  getPatients
} from '@/utils/dataService';

const AdminDashboard: React.FC = () => {
  // Get counts for dashboard statistics
  const clinicCount = getClinics().length;
  const doctorCount = getDoctors().length;
  const visitCount = getVisits().length;
  const referralCount = getReferrals().length;

  // Get active clinics
  const activeClinics = getClinics().filter(clinic => clinic.isActive).length;

  // Get upcoming visits
  const upcomingVisits = getVisits().filter(visit => visit.status === 'scheduled').slice(0, 5);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
        <p className="text-muted-foreground">
          Overview of clinic operations and management
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Clinics</CardTitle>
            <BuildingIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{clinicCount}</div>
            <p className="text-xs text-muted-foreground">
              {activeClinics} active
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Doctors</CardTitle>
            <UsersIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{doctorCount}</div>
            <p className="text-xs text-muted-foreground">
              Across all clinics
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Scheduled Visits</CardTitle>
            <CalendarIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{visitCount}</div>
            <p className="text-xs text-muted-foreground">
              {upcomingVisits.length} upcoming
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Referrals</CardTitle>
            <ClipboardIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{referralCount}</div>
            <p className="text-xs text-muted-foreground">
              Pending: {getReferrals().filter(r => r.status === 'pending').length}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Manage your clinics and staff</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
            <Link to="/admin/clinics">
              <Button variant="outline" className="w-full">
                <BuildingIcon className="mr-2 h-4 w-4" />
                Manage Clinics
              </Button>
            </Link>
            <Link to="/admin/doctors">
              <Button variant="outline" className="w-full">
                <UsersIcon className="mr-2 h-4 w-4" />
                Manage Doctors
              </Button>
            </Link>
            <Link to="/admin/shifts">
              <Button variant="outline" className="w-full">
                <CalendarIcon className="mr-2 h-4 w-4" />
                View Shifts
              </Button>
            </Link>
            <Link to="/admin/visits">
              <Button variant="outline" className="w-full">
                <CalendarIcon className="mr-2 h-4 w-4" />
                Visit Tracking
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Your most recent scheduled visits</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {upcomingVisits.length > 0 ? (
                upcomingVisits.map(visit => {
                  const patient = getPatients().find(p => p.id === visit.patientId);
                  const doctor = getDoctors().find(d => d.id === visit.doctorId);
                  const clinic = getClinics().find(c => c.id === visit.clinicId);

                  return (
                    <div key={visit.id} className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">{patient?.name || 'Unknown Patient'}</p>
                        <p className="text-sm text-muted-foreground">
                          {doctor?.name || 'Unknown Doctor'} • {clinic?.name || 'Unknown Clinic'}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">{visit.date} at {visit.time}</p>
                        <p className="text-sm text-muted-foreground capitalize">{visit.status}</p>
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="text-muted-foreground">No upcoming visits</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* More Management Options */}
      <div className="grid gap-4 md:grid-cols-3">
        <Link to="/admin/referrals">
          <Card className="hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center">
                <ClipboardIcon className="mr-2 h-5 w-5" />
                Referral Tracking
              </CardTitle>
              <CardDescription>Manage patient referrals</CardDescription>
            </CardHeader>
            <CardContent>
              <p>{referralCount} total referrals</p>
            </CardContent>
          </Card>
        </Link>

        <Link to="/admin/payroll">
          <Card className="hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center">
                <DollarSignIcon className="mr-2 h-5 w-5" />
                Payroll Reports
              </CardTitle>
              <CardDescription>Generate payroll reports</CardDescription>
            </CardHeader>
            <CardContent>
              <p>Monthly compensation tracking</p>
            </CardContent>
          </Card>
        </Link>

        <Link to="/admin/status">
          <Card className="hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center">
                <MapPinIcon className="mr-2 h-5 w-5" />
                Clinic Status
              </CardTitle>
              <CardDescription>Monitor clinic operations</CardDescription>
            </CardHeader>
            <CardContent>
              <p>{activeClinics}/{clinicCount} clinics active</p>
            </CardContent>
          </Card>
        </Link>
      </div>
    </div>
  );
};

export default AdminDashboard;