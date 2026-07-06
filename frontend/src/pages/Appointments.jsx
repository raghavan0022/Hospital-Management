import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import Spinner from '../components/Spinner';
import Modal from '../components/Modal';
import { MdAdd, MdCheck, MdClose, MdEdit, MdLocalPharmacy } from 'react-icons/md';

const Appointments = () => {
  const { user } = useAuth();
  
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);

  // Book Modal
  const [isBookOpen, setIsBookOpen] = useState(false);
  const [selectedDocId, setSelectedDocId] = useState('');
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('');
  const [reason, setReason] = useState('');
  const [availableSlots, setAvailableSlots] = useState([]);

  // Prescription Modal (Doctor only)
  const [isPrescOpen, setIsPrescOpen] = useState(false);
  const [activeApptId, setActiveApptId] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [advice, setAdvice] = useState('');
  const [medicines, setMedicines] = useState([{ name: '', dosage: '', frequency: '', duration: '' }]);

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      const res = await api.get('/appointments');
      if (res.data.success) {
        setAppointments(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchDependencies = async () => {
    try {
      const docRes = await api.get('/doctors');
      if (docRes.data.success) setDoctors(docRes.data.data);

      if (user.role === 'Admin' || user.role === 'Receptionist') {
        const patRes = await api.get('/patients?limit=100');
        if (patRes.data.success) setPatients(patRes.data.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchAppointments();
    fetchDependencies();
  }, []);

  // Update timeslots dropdown based on selected doctor and date
  useEffect(() => {
    if (!selectedDocId || !date) {
      setAvailableSlots([]);
      return;
    }

    const doc = doctors.find((d) => d._id === selectedDocId);
    if (!doc) return;

    // Resolve weekday of selected date
    const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const chosenDay = weekdays[new Date(date).getUTCDay()];

    const matchingDay = doc.availability.find(
      (a) => a.day.toLowerCase() === chosenDay.toLowerCase()
    );

    if (matchingDay) {
      setAvailableSlots(matchingDay.slots);
      setTimeSlot(matchingDay.slots[0] || '');
    } else {
      setAvailableSlots([]);
      setTimeSlot('');
    }
  }, [selectedDocId, date, doctors]);

  const handleBookSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        doctorId: selectedDocId,
        date,
        timeSlot,
        reason,
      };

      if (user.role === 'Admin' || user.role === 'Receptionist') {
        payload.patientId = selectedPatientId;
      }

      const res = await api.post('/appointments', payload);
      if (res.data.success) {
        setIsBookOpen(false);
        resetBookForm();
        fetchAppointments();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to book appointment');
    }
  };

  const handleStatusUpdate = async (id, status) => {
    try {
      const res = await api.put(`/appointments/${id}`, { status });
      if (res.data.success) {
        fetchAppointments();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update status');
    }
  };

  // Add prescription helpers
  const handleMedChange = (index, field, value) => {
    const list = [...medicines];
    list[index][field] = value;
    setMedicines(list);
  };

  const handleAddMedRow = () => {
    setMedicines([...medicines, { name: '', dosage: '', frequency: '', duration: '' }]);
  };

  const handleRemoveMedRow = (index) => {
    const list = [...medicines];
    list.splice(index, 1);
    setMedicines(list);
  };

  const handlePrescSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/prescriptions', {
        appointmentId: activeApptId,
        diagnosis,
        advice,
        medicines,
      });

      if (res.data.success) {
        setIsPrescOpen(false);
        resetPrescForm();
        fetchAppointments();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to issue prescription');
    }
  };

  const resetBookForm = () => {
    setSelectedDocId('');
    setSelectedPatientId('');
    setDate('');
    setTimeSlot('');
    setReason('');
  };

  const resetPrescForm = () => {
    setActiveApptId('');
    setDiagnosis('');
    setAdvice('');
    setMedicines([{ name: '', dosage: '', frequency: '', duration: '' }]);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Consultation Roster</h2>
          <p className="text-slate-500 text-sm">Roster calendar bookings, scheduling requests, and status logs.</p>
        </div>

        {user.role !== 'Doctor' && (
          <button onClick={() => setIsBookOpen(true)} className="btn-primary flex items-center gap-1.5">
            <MdAdd size={20} /> Schedule Appointment
          </button>
        )}
      </div>

      {/* Roster list */}
      {loading ? (
        <Spinner />
      ) : (
        <div className="glass-card rounded-xl overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 text-slate-400 text-xs font-semibold uppercase tracking-wider">
                <th className="p-4">Patient</th>
                <th className="p-4">Specialist Doctor</th>
                <th className="p-4">Schedule Date</th>
                <th className="p-4">Timeslot</th>
                <th className="p-4">Status</th>
                <th className="p-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/50 dark:divide-slate-800/50 text-sm">
              {appointments.map((appt) => (
                <tr key={appt._id} className="hover:bg-slate-50/40 dark:hover:bg-slate-900/20 text-slate-700 dark:text-slate-350">
                  <td className="p-4 font-medium text-slate-800 dark:text-slate-200">{appt.patient?.user?.name}</td>
                  <td className="p-4">Dr. {appt.doctor?.user?.name} ({appt.doctor?.specialization})</td>
                  <td className="p-4">{new Date(appt.date).toLocaleDateString()}</td>
                  <td className="p-4">{appt.timeSlot}</td>
                  <td className="p-4">
                    <span className={`inline-block text-[10px] px-2 py-0.5 rounded-full font-medium ${
                      appt.status === 'Confirmed' ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20' :
                      appt.status === 'Completed' ? 'bg-teal-50 text-teal-600 dark:bg-teal-950/20' :
                      appt.status === 'Cancelled' ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/20' :
                      'bg-amber-50 text-amber-600 dark:bg-amber-950/20'
                    }`}>
                      {appt.status}
                    </span>
                  </td>
                  <td className="p-4 flex items-center gap-2">
                    {/* Receptionist/Admin Confirmation buttons */}
                    {appt.status === 'Pending' && (user.role === 'Admin' || user.role === 'Receptionist') && (
                      <>
                        <button
                          onClick={() => handleStatusUpdate(appt._id, 'Confirmed')}
                          className="text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 p-1.5 border border-emerald-200 dark:border-emerald-900 rounded-lg"
                          title="Confirm"
                        >
                          <MdCheck size={18} />
                        </button>
                        <button
                          onClick={() => handleStatusUpdate(appt._id, 'Cancelled')}
                          className="text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 p-1.5 border border-rose-200 dark:border-rose-900 rounded-lg"
                          title="Cancel"
                        >
                          <MdClose size={18} />
                        </button>
                      </>
                    )}

                    {/* General cancellation */}
                    {appt.status === 'Confirmed' && (
                      <button
                        onClick={() => handleStatusUpdate(appt._id, 'Cancelled')}
                        className="text-xs text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 px-2.5 py-1.5 border border-rose-200 rounded-lg font-medium"
                      >
                        Cancel
                      </button>
                    )}

                    {/* Doctor Issue Prescription button */}
                    {appt.status === 'Confirmed' && user.role === 'Doctor' && (
                      <button
                        onClick={() => {
                          setActiveApptId(appt._id);
                          setIsPrescOpen(true);
                        }}
                        className="text-xs bg-teal-600 hover:bg-teal-700 text-white px-2.5 py-1.5 rounded-lg flex items-center gap-1"
                      >
                        <MdLocalPharmacy /> Rx Prescription
                      </button>
                    )}

                    {appt.status === 'Completed' && (
                      <span className="text-xs text-slate-400 italic">No further actions</span>
                    )}
                  </td>
                </tr>
              ))}
              {appointments.length === 0 && (
                <tr>
                  <td colSpan="6" className="p-6 text-center text-slate-400 italic">No appointments booked.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* SCHEDULE MODAL */}
      <Modal isOpen={isBookOpen} onClose={() => setIsBookOpen(false)} title="Book Consultation Roster">
        <form onSubmit={handleBookSubmit} className="space-y-4">
          {/* Patient Selection for Admins / Receptionists */}
          {(user.role === 'Admin' || user.role === 'Receptionist') && (
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Select Patient</label>
              <select
                required
                value={selectedPatientId}
                onChange={(e) => setSelectedPatientId(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg outline-none text-sm dark:bg-slate-800"
              >
                <option value="">-- Choose Patient --</option>
                {patients.map((pat) => (
                  <option key={pat._id} value={pat._id}>{pat.user?.name} ({pat.phone})</option>
                ))}
              </select>
            </div>
          )}

          {/* Doctor Selection */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Select Medical Specialist</label>
            <select
              required
              value={selectedDocId}
              onChange={(e) => setSelectedDocId(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg outline-none text-sm dark:bg-slate-800"
            >
              <option value="">-- Choose Specialist --</option>
              {doctors.map((doc) => (
                <option key={doc._id} value={doc._id}>Dr. {doc.user?.name} ({doc.specialization})</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Select Date</label>
              <input
                type="date"
                required
                min={new Date().toISOString().split('T')[0]}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg outline-none text-sm dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Select Timeslot</label>
              <select
                required
                disabled={availableSlots.length === 0}
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg outline-none text-sm dark:bg-slate-800 disabled:opacity-50"
              >
                {availableSlots.length > 0 ? (
                  availableSlots.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))
                ) : (
                  <option value="">Choose doctor & date first</option>
                )}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Reason for consultation</label>
            <input
              type="text"
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Regular health assessment, checkup"
              className="w-full px-3 py-2 border rounded-lg outline-none text-sm dark:bg-slate-800"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button type="button" onClick={() => setIsBookOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">Book Appointment</button>
          </div>
        </form>
      </Modal>

      {/* DOCTOR ISSUE PRESCRIPTION MODAL */}
      <Modal isOpen={isPrescOpen} onClose={() => setIsPrescOpen(false)} title="Issue Diagnosis & Prescription (Rx)">
        <form onSubmit={handlePrescSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Clinical Diagnosis Summary</label>
            <input
              type="text"
              required
              placeholder="e.g. Acute Pharyngitis"
              value={diagnosis}
              onChange={(e) => setDiagnosis(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg outline-none text-sm dark:bg-slate-800 focus:border-teal-500"
            />
          </div>

          {/* Medicines Dynamic Table */}
          <div className="space-y-3">
            <div className="flex justify-between items-center border-b pb-1">
              <label className="text-xs font-bold text-slate-500 uppercase">Prescribed Medicines</label>
              <button
                type="button"
                onClick={handleAddMedRow}
                className="text-xs text-teal-600 hover:underline font-semibold"
              >
                + Add row
              </button>
            </div>

            {medicines.map((med, index) => (
              <div key={index} className="grid grid-cols-1 md:grid-cols-4 gap-2 items-end bg-slate-50/50 dark:bg-slate-900/40 p-2.5 rounded-lg border border-slate-100 dark:border-slate-800">
                <div>
                  <label className="text-[10px] font-semibold text-slate-400">Med Name</label>
                  <input
                    type="text"
                    required
                    value={med.name}
                    placeholder="Amoxicillin"
                    onChange={(e) => handleMedChange(index, 'name', e.target.value)}
                    className="w-full text-xs px-2 py-1 border rounded bg-white dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-semibold text-slate-400">Dosage</label>
                  <input
                    type="text"
                    required
                    value={med.dosage}
                    placeholder="500mg"
                    onChange={(e) => handleMedChange(index, 'dosage', e.target.value)}
                    className="w-full text-xs px-2 py-1 border rounded bg-white dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-semibold text-slate-400">Frequency</label>
                  <input
                    type="text"
                    required
                    value={med.frequency}
                    placeholder="Twice daily"
                    onChange={(e) => handleMedChange(index, 'frequency', e.target.value)}
                    className="w-full text-xs px-2 py-1 border rounded bg-white dark:bg-slate-800"
                  />
                </div>
                <div className="flex gap-2 items-center">
                  <div className="flex-1">
                    <label className="text-[10px] font-semibold text-slate-400">Duration</label>
                    <input
                      type="text"
                      required
                      value={med.duration}
                      placeholder="5 days"
                      onChange={(e) => handleMedChange(index, 'duration', e.target.value)}
                      className="w-full text-xs px-2 py-1 border rounded bg-white dark:bg-slate-800"
                    />
                  </div>
                  {medicines.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveMedRow(index)}
                      className="text-xs text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 p-1.5 border border-rose-200 rounded mt-4"
                    >
                      X
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Additional Advice / Instructions</label>
            <textarea
              rows="3"
              placeholder="Take after meals, increase fluid intake..."
              value={advice}
              onChange={(e) => setAdvice(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg outline-none text-sm dark:bg-slate-800 focus:border-teal-500"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button type="button" onClick={() => setIsPrescOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">Compile & Complete Appointment</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Appointments;
