import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  ClipboardIcon,
  UserIcon,
  SearchIcon
} from 'lucide-react';
import { 
  getReferrals, 
  getPatients,
  getDoctors,
  getClinics
} from '@/utils/dataService';
import type { Referral } from '@/types';

const ReferralTracking: React.FC = () => {
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [patients, setPatients] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [clinics, setClinics] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredReferrals, setFilteredReferrals] = useState<Referral[]>([]);

  // Load data on component mount
  useEffect(() => {
    setReferrals(getReferrals());
    setPatients(getPatients());
    setDoctors(getDoctors());
    setClinics(getClinics());
  }, []);

  // Apply search filter
  useEffect(() => {
    let result = referrals;
    
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(referral => {
        const patient = patients.find(p => p.id === referral.patientId);
        const fromDoctor = doctors.find(d => d.id === referral.fromDoctorId);
        const clinic = clinics.find(c => c.id === referral.clinicId);
        
        return (
          (patient && patient.name.toLowerCase().includes(term)) ||
          (fromDoctor && fromDoctor.name.toLowerCase().includes(term)) ||
          (clinic && clinic.name.toLowerCase().includes(term)) ||
          referral.toSpecialist.toLowerCase().includes(term) ||
          referral.reason.toLowerCase().includes(term) ||
          referral.date.includes(searchTerm)
        );
      });
    }
    
    setFilteredReferrals(result);
  }, [searchTerm, referrals, patients, doctors, clinics]);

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
        <h1 className="text-3xl font-bold tracking-tight">Referral Tracking</h1>
        <p className="text-muted-foreground">
          Monitor all patient referrals across all clinics
        </p>
      </div>

      {/* Search Bar */}
      <Card>
        <CardContent className="pt-6">
          <div className="relative">
            <SearchIcon className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search referrals by patient, doctor, specialist, or reason..."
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
            <CardTitle className="text-sm font-medium">Total Referrals</CardTitle>
            <ClipboardIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{referrals.length}</div>
            <p className="text-xs text-muted-foreground">
              All time referrals
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <UserIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{referrals.filter(r => r.status === 'pending').length}</div>
            <p className="text-xs text-muted-foreground">
              Awaiting response
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <ClipboardIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{referrals.filter(r => r.status === 'completed').length}</div>
            <p className="text-xs text-muted-foreground">
              Successfully processed
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Rejected</CardTitle>
            <ClipboardIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{referrals.filter(r => r.status === 'rejected').length}</div>
            <p className="text-xs text-muted-foreground">
              Not accepted
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Referrals List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <ClipboardIcon className="mr-2 h-5 w-5" />
            All Patient Referrals
          </CardTitle>
          <CardDescription>
            {filteredReferrals.length} referrals found
          </CardDescription>
        </CardHeader>
        <CardContent>
          {filteredReferrals.length > 0 ? (
            <div className="space-y-4">
              {filteredReferrals
                .sort((a, b) => {
                  // Sort by date first, then by status
                  if (a.date !== b.date) {
                    return new Date(b.date).getTime() - new Date(a.date).getTime();
                  }
                  return a.status.localeCompare(b.status);
                })
                .map(referral => {
                  const patient = patients.find(p => p.id === referral.patientId);
                  const fromDoctor = doctors.find(d => d.id === referral.fromDoctorId);
                  const clinic = clinics.find(c => c.id === referral.clinicId);
                  
                  return (
                    <div 
                      key={referral.id} 
                      className="flex flex-col sm:flex-row sm:items-center justify-between p-4 border rounded-lg"
                    >
                      <div>
                        <div className="flex items-center">
                          <h3 className="font-medium flex items-center">
                            <UserIcon className="mr-2 h-4 w-4" />
                            {patient?.name || 'Unknown Patient'}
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
                          From: {fromDoctor?.name || 'Unknown Doctor'} at {clinic?.name || 'Unknown Clinic'} • {formatDate(referral.date)}
                        </p>
                        
                        <div className="mt-2">
                          <p className="text-sm">
                            <span className="font-medium">To Specialist:</span> {referral.toSpecialist}
                          </p>
                          <p className="text-sm">
                            <span className="font-medium">Reason:</span> {referral.reason}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>
          ) : (
            <p className="text-muted-foreground text-center py-8">
              {searchTerm ? 'No referrals match your search' : 'No referrals recorded yet'}
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default ReferralTracking;