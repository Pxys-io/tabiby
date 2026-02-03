import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { 
  CalendarIcon, 
  UserIcon, 
  StethoscopeIcon,
  SearchIcon
} from 'lucide-react';
import { 
  getVisits, 
  getPatients,
  getDoctors,
  getClinics
} from '@/utils/dataService';
import type { Visit } from '@/types';

const VisitTracking: React.FC = () => {
  const [visits, setVisits] = useState<Visit[]>([]);
  const [patients, setPatients] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [clinics, setClinics] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredVisits, setFilteredVisits] = useState<Visit[]>([]);

  // Load data on component mount
  useEffect(() => {
    setVisits(getVisits());
    setPatients(getPatients());
    setDoctors(getDoctors());
    setClinics(getClinics());
  }, []);

  // Apply search filter
  useEffect(() => {
    let result = visits;
    
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(visit => {
        const patient = patients.find(p => p.id === visit.patientId);
        const doctor = doctors.find(d => d.id === visit.doctorId);
        const clinic = clinics.find(c => c.id === visit.clinicId);
        
        return (
          (patient && patient.name.toLowerCase().includes(term)) ||
          (doctor && doctor.name.toLowerCase().includes(term)) ||
          (clinic && clinic.name.toLowerCase().includes(term)) ||
          visit.complaint.toLowerCase().includes(term) ||
          visit.date.includes(searchTerm)
        );
      });
    }
    
    setFilteredVisits(result);
  }, [searchTerm, visits, patients, doctors, clinics]);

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
        <h1 className="text-3xl font-bold tracking-tight">Visit Tracking</h1>
        <p className="text-muted-foreground">
          Monitor all patient visits across all clinics
        </p>
      </div>

      {/* Search Bar */}
      <Card>
        <CardContent className="pt-6">
          <div className="relative">
            <SearchIcon className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search visits by patient, doctor, clinic, or complaint..."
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
            <CardTitle className="text-sm font-medium">Total Visits</CardTitle>
            <StethoscopeIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{visits.length}</div>
            <p className="text-xs text-muted-foreground">
              All time visits
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Visits</CardTitle>
            <CalendarIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {visits.filter(v => v.date === new Date().toISOString().split('T')[0]).length}
            </div>
            <p className="text-xs text-muted-foreground">
              Visits scheduled for today
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <UserIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{visits.filter(v => v.status === 'completed').length}</div>
            <p className="text-xs text-muted-foreground">
              Visits that are completed
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Scheduled</CardTitle>
            <CalendarIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{visits.filter(v => v.status === 'scheduled').length}</div>
            <p className="text-xs text-muted-foreground">
              Upcoming appointments
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Visits List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <StethoscopeIcon className="mr-2 h-5 w-5" />
            All Patient Visits
          </CardTitle>
          <CardDescription>
            {filteredVisits.length} visits found
          </CardDescription>
        </CardHeader>
        <CardContent>
          {filteredVisits.length > 0 ? (
            <div className="space-y-4">
              {filteredVisits
                .sort((a, b) => {
                  // Sort by date first, then by time
                  if (a.date !== b.date) {
                    return new Date(b.date).getTime() - new Date(a.date).getTime();
                  }
                  return b.time.localeCompare(a.time);
                })
                .map(visit => {
                  const patient = patients.find(p => p.id === visit.patientId);
                  const doctor = doctors.find(d => d.id === visit.doctorId);
                  const clinic = clinics.find(c => c.id === visit.clinicId);
                  
                  return (
                    <div 
                      key={visit.id} 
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
                            className="ml-2 capitalize"
                          >
                            {visit.status}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {doctor?.name || 'Unknown Doctor'} at {clinic?.name || 'Unknown Clinic'} • {formatDate(visit.date)} at {visit.time}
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
                    </div>
                  );
                })}
            </div>
          ) : (
            <p className="text-muted-foreground text-center py-8">
              {searchTerm ? 'No visits match your search' : 'No visits recorded yet'}
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default VisitTracking;