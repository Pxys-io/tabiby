import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  DollarSignIcon,
  DownloadIcon,
  CalendarIcon,
  UserIcon
} from 'lucide-react';
import {
  getPayrollRecords,
  getDoctors,
  addPayrollRecord,
  getShifts
} from '@/utils/dataService';
import type { PayrollRecord } from '@/types';

const PayrollReporting: React.FC = () => {
  const [payrollRecords, setPayrollRecords] = useState<PayrollRecord[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [selectedMonth, setSelectedMonth] = useState<string>(new Date().toISOString().slice(0, 7)); // YYYY-MM format
  const [filteredRecords, setFilteredRecords] = useState<PayrollRecord[]>([]);

  // Load data on component mount
  useEffect(() => {
    setPayrollRecords(getPayrollRecords());
    setDoctors(getDoctors());
  }, []);

  // Apply month filter
  useEffect(() => {
    const filtered = payrollRecords.filter(record => record.month === selectedMonth);
    setFilteredRecords(filtered);
  }, [selectedMonth, payrollRecords]);

  // Generate payroll report for a doctor
  const generatePayrollReport = (doctorId: string) => {
    // Calculate shifts for the selected month
    const shifts = getShiftsForDoctorInMonth(doctorId, selectedMonth);
    const shiftsCount = shifts.length;

    // Calculate total hours
    let totalHours = 0;
    shifts.forEach(shift => {
      const [startHour, startMin] = shift.startTime.split(':').map(Number);
      const [endHour, endMin] = shift.endTime.split(':').map(Number);
      const duration = (endHour - startHour) + (endMin - startMin) / 60;
      totalHours += duration;
    });

    // Calculate amount (assuming $25/hour rate)
    const amount = totalHours * 25;

    // Get unique clinics worked
    const clinicsWorked = [...new Set(shifts.map(shift => shift.clinicId))];

    // Create payroll record
    const newRecord: PayrollRecord = {
      id: `pay-${Date.now()}`,
      doctorId,
      month: selectedMonth,
      shiftsCount,
      clinicsWorked,
      totalHours: parseFloat(totalHours.toFixed(2)),
      amount: Math.round(amount)
    };

    // Add to records
    addPayrollRecord(newRecord);
    setPayrollRecords([...payrollRecords, newRecord]);

    // Refresh filtered records
    const updatedFiltered = [...payrollRecords, newRecord].filter(record => record.month === selectedMonth);
    setFilteredRecords(updatedFiltered);
  };

  // Helper function to get shifts for a doctor in a specific month
  const getShiftsForDoctorInMonth = (doctorId: string, month: string) => {
    const allShifts = getShifts();

    return allShifts.filter((shift: any) => {
      return shift.doctorId === doctorId && shift.date.startsWith(month);
    });
  };

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  // Get doctor name by ID
  const getDoctorName = (doctorId: string) => {
    const doctor = doctors.find(d => d.id === doctorId);
    return doctor ? doctor.name : 'Unknown Doctor';
  };

  // Get clinics worked count
  const getClinicsCount = (clinicIds: string[]) => {
    return clinicIds.length;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Payroll Reporting</h1>
        <p className="text-muted-foreground">
          Generate and manage payroll reports for doctors
        </p>
      </div>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-semibold">Payroll Records</h2>
          <p className="text-sm text-muted-foreground">
            {filteredRecords.length} records for {selectedMonth}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
          <div className="flex items-center gap-2">
            <CalendarIcon className="h-4 w-4" />
            <Select value={selectedMonth} onValueChange={setSelectedMonth}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Select month" />
              </SelectTrigger>
              <SelectContent>
                {/* Generate last 12 months */}
                {Array.from({ length: 12 }, (_, i) => {
                  const date = new Date();
                  date.setMonth(date.getMonth() - i);
                  const month = date.toISOString().slice(0, 7);
                  const monthName = date.toLocaleString('default', { month: 'long', year: 'numeric' });
                  return (
                    <SelectItem key={month} value={month}>
                      {monthName}
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          </div>

          <Button>
            <DownloadIcon className="mr-2 h-4 w-4" />
            Export Report
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Doctors Paid</CardTitle>
            <UserIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{filteredRecords.length}</div>
            <p className="text-xs text-muted-foreground">
              For {selectedMonth}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Amount</CardTitle>
            <DollarSignIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(filteredRecords.reduce((sum, record) => sum + record.amount, 0))}
            </div>
            <p className="text-xs text-muted-foreground">
              Total paid this month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg. Hours</CardTitle>
            <CalendarIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {filteredRecords.length
                ? (filteredRecords.reduce((sum, record) => sum + record.totalHours, 0) / filteredRecords.length).toFixed(1)
                : 0}
            </div>
            <p className="text-xs text-muted-foreground">
              Per doctor this month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg. Shifts</CardTitle>
            <CalendarIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {filteredRecords.length
                ? (filteredRecords.reduce((sum, record) => sum + record.shiftsCount, 0) / filteredRecords.length).toFixed(1)
                : 0}
            </div>
            <p className="text-xs text-muted-foreground">
              Per doctor this month
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Payroll Records Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <DollarSignIcon className="mr-2 h-5 w-5" />
            Payroll Records
          </CardTitle>
          <CardDescription>
            Compensation details for doctors in {selectedMonth}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {filteredRecords.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Doctor</TableHead>
                  <TableHead>Shifts</TableHead>
                  <TableHead>Clinics</TableHead>
                  <TableHead>Hours</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRecords.map(record => {
                  const doctor = doctors.find(d => d.id === record.doctorId);

                  return (
                    <TableRow key={record.id}>
                      <TableCell className="font-medium">
                        {doctor?.name || 'Unknown Doctor'}
                      </TableCell>
                      <TableCell>{record.shiftsCount}</TableCell>
                      <TableCell>{getClinicsCount(record.clinicsWorked)} clinics</TableCell>
                      <TableCell>{record.totalHours} hrs</TableCell>
                      <TableCell className="font-medium">
                        {formatCurrency(record.amount)}
                      </TableCell>
                      <TableCell>
                        <Button variant="outline" size="sm">
                          <DownloadIcon className="h-4 w-4 mr-2" />
                          Receipt
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-8">
              <p className="text-muted-foreground mb-4">
                No payroll records found for {selectedMonth}. Generate reports for doctors below.
              </p>

              <div className="space-y-4">
                <h3 className="font-medium">Generate Reports for Doctors</h3>
                {doctors.map(doctor => (
                  <div key={doctor.id} className="flex justify-between items-center p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">{doctor.name}</p>
                      <p className="text-sm text-muted-foreground">{doctor.specialty}</p>
                    </div>
                    <Button
                      onClick={() => generatePayrollReport(doctor.id)}
                      variant="outline"
                    >
                      Generate Report
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Payroll Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Payroll Summary</CardTitle>
          <CardDescription>
            Overview of compensation trends
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-blue-50 p-4 rounded-lg">
              <h3 className="font-semibold text-blue-800">Top Earner</h3>
              {filteredRecords.length > 0 ? (
                <>
                  <p className="text-lg font-bold text-blue-600">
                    {getDoctorName(filteredRecords.reduce((top, record) =>
                      record.amount > (top?.amount || 0) ? record : top, filteredRecords[0])?.doctorId || '')}
                  </p>
                  <p className="text-sm text-blue-600">
                    {formatCurrency(Math.max(...filteredRecords.map(r => r.amount)))}
                  </p>
                </>
              ) : (
                <p className="text-gray-500">No data</p>
              )}
            </div>

            <div className="bg-green-50 p-4 rounded-lg">
              <h3 className="font-semibold text-green-800">Most Active</h3>
              {filteredRecords.length > 0 ? (
                <>
                  <p className="text-lg font-bold text-green-600">
                    {getDoctorName(filteredRecords.reduce((top, record) =>
                      record.shiftsCount > (top?.shiftsCount || 0) ? record : top, filteredRecords[0])?.doctorId || '')}
                  </p>
                  <p className="text-sm text-green-600">
                    {Math.max(...filteredRecords.map(r => r.shiftsCount))} shifts
                  </p>
                </>
              ) : (
                <p className="text-gray-500">No data</p>
              )}
            </div>

            <div className="bg-purple-50 p-4 rounded-lg">
              <h3 className="font-semibold text-purple-800">Most Hours</h3>
              {filteredRecords.length > 0 ? (
                <>
                  <p className="text-lg font-bold text-purple-600">
                    {getDoctorName(filteredRecords.reduce((top, record) =>
                      record.totalHours > (top?.totalHours || 0) ? record : top, filteredRecords[0])?.doctorId || '')}
                  </p>
                  <p className="text-sm text-purple-600">
                    {Math.max(...filteredRecords.map(r => r.totalHours)).toFixed(1)} hrs
                  </p>
                </>
              ) : (
                <p className="text-gray-500">No data</p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PayrollReporting;