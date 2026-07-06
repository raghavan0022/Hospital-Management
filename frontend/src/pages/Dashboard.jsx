import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import Spinner from '../components/Spinner';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import {
  MdPeople,
  MdHealing,
  MdDateRange,
  MdAttachMoney,
  MdReceipt,
  MdAssignment,
} from 'react-icons/md';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const Dashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [statsData, setStatsData] = useState(null);
  const [recentAppointments, setRecentAppointments] = useState([]);
  const [recentBills, setRecentBills] = useState([]);
  const [recentPrescriptions, setRecentPrescriptions] = useState([]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        if (user.role === 'Admin' || user.role === 'Receptionist') {
          const res = await api.get('/dashboard/stats');
          if (res.data.success) {
            setStatsData(res.data.data);
          }
        }
        
        // Fetch context appointments
        const apptRes = await api.get('/appointments');
        if (apptRes.data.success) {
          setRecentAppointments(apptRes.data.data.slice(0, 5));
        }

        if (user.role === 'Patient') {
          const billRes = await api.get('/bills');
          if (billRes.data.success) {
            setRecentBills(billRes.data.data.slice(0, 5));
          }
          const prescRes = await api.get('/prescriptions');
          if (prescRes.data.success) {
            setRecentPrescriptions(prescRes.data.data.slice(0, 5));
          }
        }
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [user]);

  if (loading) return <Spinner />;

  // Render Admin / Receptionist dashboard views
  if (user.role === 'Admin' || user.role === 'Receptionist') {
    const totals = statsData?.totals || { patients: 0, doctors: 0, appointments: 0, revenue: 0 };
    
    // Revenue Line Chart Data
    const revenueChartData = {
      labels: statsData?.revenueChart?.map((r) => r.month) || [],
      datasets: [
        {
          label: 'Monthly Revenue ($)',
          data: statsData?.revenueChart?.map((r) => r.revenue) || [],
          borderColor: 'rgb(20, 184, 166)',
          backgroundColor: 'rgba(20, 184, 166, 0.1)',
          fill: true,
          tension: 0.3,
        },
      ],
    };

    // Appointments Bar Chart Data
    const appointmentsChartData = {
      labels: statsData?.appointmentsChart?.map((a) => a.month) || [],
      datasets: [
        {
          label: 'Appointments',
          data: statsData?.appointmentsChart?.map((a) => a.appointments) || [],
          backgroundColor: 'rgba(99, 102, 241, 0.8)',
          borderRadius: 6,
        },
      ],
    };

    // Specializations Pie/Doughnut Chart Data
    const specLabels = statsData?.specializations?.map((s) => s._id || 'General') || [];
    const specData = statsData?.specializations?.map((s) => s.count) || [];
    const specsChartData = {
      labels: specLabels,
      datasets: [
        {
          data: specData,
          backgroundColor: [
            '#0d9488',
            '#0284c7',
            '#4f46e5',
            '#7c3aed',
            '#db2777',
            '#ea580c',
          ],
          borderWidth: 1,
        },
      ],
    };

    return (
      <div className="space-y-8 animate-pulse-subtle">
        {/* Page title */}
        <div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Hospital Administration</h2>
          <p className="text-slate-500 text-sm">Key statistics, analytical reports, and system operations logs.</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Card 1 */}
          <div className="glass-card p-6 rounded-xl flex items-center gap-4">
            <div className="p-3 bg-teal-100 text-teal-700 dark:bg-teal-950/50 dark:text-teal-400 rounded-lg">
              <MdPeople size={28} />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase text-slate-400 tracking-wider">Total Patients</p>
              <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mt-1">{totals.patients}</h3>
            </div>
          </div>
          
          {/* Card 2 */}
          <div className="glass-card p-6 rounded-xl flex items-center gap-4">
            <div className="p-3 bg-sky-100 text-sky-700 dark:bg-sky-950/50 dark:text-sky-400 rounded-lg">
              <MdHealing size={28} />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase text-slate-400 tracking-wider">Total Doctors</p>
              <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mt-1">{totals.doctors}</h3>
            </div>
          </div>

          {/* Card 3 */}
          <div className="glass-card p-6 rounded-xl flex items-center gap-4">
            <div className="p-3 bg-indigo-100 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-400 rounded-lg">
              <MdDateRange size={28} />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase text-slate-400 tracking-wider">Appointments</p>
              <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mt-1">{totals.appointments}</h3>
            </div>
          </div>

          {/* Card 4 */}
          <div className="glass-card p-6 rounded-xl flex items-center gap-4">
            <div className="p-3 bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400 rounded-lg">
              <MdAttachMoney size={28} />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase text-slate-400 tracking-wider">Total Revenue</p>
              <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mt-1">${totals.revenue.toFixed(2)}</h3>
            </div>
          </div>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="glass-card p-6 rounded-xl lg:col-span-2">
            <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-4 uppercase tracking-wider">Monthly Financial Revenue</h4>
            <div className="h-64">
              <Line data={revenueChartData} options={{ responsive: true, maintainAspectRatio: false }} />
            </div>
          </div>

          <div className="glass-card p-6 rounded-xl">
            <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-4 uppercase tracking-wider">Doctor Specializations</h4>
            <div className="h-64 flex justify-center">
              {specLabels.length > 0 ? (
                <Doughnut data={specsChartData} options={{ responsive: true, maintainAspectRatio: false }} />
              ) : (
                <p className="text-slate-400 text-sm flex items-center justify-center">No Doctor Records Found</p>
              )}
            </div>
          </div>

          <div className="glass-card p-6 rounded-xl lg:col-span-2">
            <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-4 uppercase tracking-wider">Monthly Appointments Count</h4>
            <div className="h-64">
              <Bar data={appointmentsChartData} options={{ responsive: true, maintainAspectRatio: false }} />
            </div>
          </div>

          {/* Recent System Activity Log */}
          <div className="glass-card p-6 rounded-xl max-h-[350px] overflow-y-auto">
            <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-4 uppercase tracking-wider">System Audit Logs</h4>
            <div className="space-y-3">
              {statsData?.recentActivity?.map((log) => (
                <div key={log._id} className="text-xs border-b border-slate-100 dark:border-slate-800 pb-2">
                  <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
                    <span>{log.action}</span>
                    <span className="text-[10px] text-slate-400">{new Date(log.timestamp).toLocaleDateString()}</span>
                  </div>
                  <p className="text-slate-500 mt-0.5">{log.details}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Render Doctor dashboard view
  if (user.role === 'Doctor') {
    return (
      <div className="space-y-8 animate-pulse-subtle">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Medical Practitioner Workspace</h2>
          <p className="text-slate-500 text-sm">Manage scheduled consultations, view medical rosters, and write prescriptions.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Roster agenda list */}
          <div className="glass-card p-6 rounded-xl lg:col-span-2 space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-md font-bold text-slate-800 dark:text-slate-200">Scheduled Roster Agenda</h3>
              <span className="text-xs text-slate-400">{new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
            </div>
            
            <div className="space-y-4">
              {recentAppointments.length > 0 ? (
                recentAppointments.map((appt) => (
                  <div key={appt._id} className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    <div>
                      <h4 className="font-semibold text-slate-800 dark:text-slate-100">{appt.patient?.user?.name}</h4>
                      <p className="text-xs text-slate-400 mt-0.5">Time: <span className="font-medium text-slate-500 dark:text-slate-300">{appt.timeSlot}</span> | Date: {new Date(appt.date).toLocaleDateString()}</p>
                      <p className="text-xs text-slate-500 mt-1 italic">Reason: {appt.reason}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                        appt.status === 'Completed' ? 'bg-teal-50 text-teal-600 dark:bg-teal-950/20 dark:text-teal-400' : 'bg-amber-50 text-amber-600 dark:bg-amber-950/20 dark:text-amber-400'
                      }`}>
                        {appt.status}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-slate-400 text-sm italic">No consultation bookings registered.</p>
              )}
            </div>
          </div>

          {/* Quick Doctor special info card */}
          <div className="glass-card p-6 rounded-xl space-y-6">
            <h3 className="text-md font-bold text-slate-800 dark:text-slate-200">Roster Summary</h3>
            <div className="p-4 bg-teal-50 dark:bg-teal-950/20 border-l-4 border-teal-500 rounded-lg">
              <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold">Specialization</p>
              <p className="text-lg font-bold text-teal-700 dark:text-teal-400 mt-0.5">{user.profile?.specialization}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold mt-4">Roster Department</p>
              <p className="text-lg font-bold text-teal-700 dark:text-teal-400 mt-0.5">{user.profile?.department}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold mt-4">Consultation Fee</p>
              <p className="text-lg font-bold text-teal-700 dark:text-teal-400 mt-0.5">${user.profile?.consultationFee}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Render Patient dashboard view
  if (user.role === 'Patient') {
    return (
      <div className="space-y-8 animate-pulse-subtle">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Patient Health Portal</h2>
          <p className="text-slate-500 text-sm">Schedule appointments, view active prescriptions, check bills, and read diagnostic details.</p>
        </div>

        {/* Patient Profile Snapshot */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="glass-card p-6 rounded-xl border-l-4 border-teal-500">
            <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Registered Age</p>
            <p className="text-lg font-bold text-slate-800 dark:text-slate-200 mt-0.5">{user.profile?.age} Years</p>
          </div>
          <div className="glass-card p-6 rounded-xl border-l-4 border-teal-500">
            <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Blood Group Type</p>
            <p className="text-lg font-bold text-slate-800 dark:text-slate-200 mt-0.5">{user.profile?.bloodGroup || 'Unknown'}</p>
          </div>
          <div className="glass-card p-6 rounded-xl border-l-4 border-teal-500">
            <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Contact Phone</p>
            <p className="text-lg font-bold text-slate-800 dark:text-slate-200 mt-0.5">{user.profile?.phone}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Appointments Column */}
          <div className="glass-card p-6 rounded-xl space-y-4">
            <div className="flex items-center gap-2 text-teal-600 dark:text-teal-400 border-b border-slate-100 dark:border-slate-800 pb-3">
              <MdDateRange size={20} />
              <h3 className="font-bold text-slate-800 dark:text-slate-200">Appointments</h3>
            </div>
            <div className="space-y-3">
              {recentAppointments.length > 0 ? (
                recentAppointments.map((appt) => (
                  <div key={appt._id} className="text-xs border-b border-slate-50 dark:border-slate-800 pb-2">
                    <p className="font-semibold text-slate-700 dark:text-slate-300">Dr. {appt.doctor?.user?.name}</p>
                    <p className="text-slate-400 mt-0.5">{new Date(appt.date).toLocaleDateString()} | {appt.timeSlot}</p>
                    <span className={`inline-block text-[9px] px-1.5 py-0.5 rounded-full mt-1.5 ${
                      appt.status === 'Confirmed' ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20' : 'bg-amber-50 text-amber-600 dark:bg-amber-950/20'
                    }`}>{appt.status}</span>
                  </div>
                ))
              ) : (
                <p className="text-slate-400 text-xs italic">No scheduled appointments.</p>
              )}
            </div>
          </div>

          {/* Prescriptions Column */}
          <div className="glass-card p-6 rounded-xl space-y-4">
            <div className="flex items-center gap-2 text-teal-600 dark:text-teal-400 border-b border-slate-100 dark:border-slate-800 pb-3">
              <MdAssignment size={20} />
              <h3 className="font-bold text-slate-800 dark:text-slate-200">Recent Prescriptions</h3>
            </div>
            <div className="space-y-3">
              {recentPrescriptions.length > 0 ? (
                recentPrescriptions.map((presc) => (
                  <div key={presc._id} className="text-xs border-b border-slate-50 dark:border-slate-800 pb-2">
                    <p className="font-semibold text-slate-700 dark:text-slate-300">Diagnosis: {presc.diagnosis}</p>
                    <p className="text-slate-400 mt-0.5">By Dr. {presc.doctor?.user?.name} | {new Date(presc.date).toLocaleDateString()}</p>
                  </div>
                ))
              ) : (
                <p className="text-slate-400 text-xs italic">No prescriptions issued.</p>
              )}
            </div>
          </div>

          {/* Billing Column */}
          <div className="glass-card p-6 rounded-xl space-y-4">
            <div className="flex items-center gap-2 text-teal-600 dark:text-teal-400 border-b border-slate-100 dark:border-slate-800 pb-3">
              <MdReceipt size={20} />
              <h3 className="font-bold text-slate-800 dark:text-slate-200">Outstanding Invoices</h3>
            </div>
            <div className="space-y-3">
              {recentBills.length > 0 ? (
                recentBills.map((bill) => (
                  <div key={bill._id} className="text-xs border-b border-slate-50 dark:border-slate-800 pb-2 flex justify-between items-center">
                    <div>
                      <p className="font-semibold text-slate-700 dark:text-slate-300">Total: ${bill.totalAmount.toFixed(2)}</p>
                      <p className="text-slate-400 mt-0.5">{new Date(bill.createdAt).toLocaleDateString()}</p>
                    </div>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                      bill.paymentStatus === 'Paid' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
                    }`}>
                      {bill.paymentStatus}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-slate-400 text-xs italic">No billing statements available.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return null;
};

export default Dashboard;
