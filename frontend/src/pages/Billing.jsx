import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import Spinner from '../components/Spinner';
import Modal from '../components/Modal';
import { MdAdd, MdReceipt, MdFileDownload, MdPayment } from 'react-icons/md';

const Billing = () => {
  const { user } = useAuth();
  
  const [bills, setBills] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Bill Generation Modal
  const [isGenOpen, setIsGenOpen] = useState(false);
  const [apptId, setApptId] = useState('');
  const [medCharges, setMedCharges] = useState('');
  const [otherCharges, setOtherCharges] = useState('');
  const [paymentStatus, setPaymentStatus] = useState('Unpaid');

  // Checkout Modal (Patient/Receptionist payment)
  const [isPayOpen, setIsPayOpen] = useState(false);
  const [activeBill, setActiveBill] = useState(null);
  const [payMethod, setPayMethod] = useState('Card');
  const [payLoading, setPayLoading] = useState(false);

  const fetchBills = async () => {
    try {
      setLoading(true);
      const res = await api.get('/bills');
      if (res.data.success) {
        setBills(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchAppointments = async () => {
    try {
      const res = await api.get('/appointments');
      if (res.data.success) {
        // Filter appointments that are completed/confirmed
        const validAppts = res.data.data.filter((a) => a.status === 'Completed' || a.status === 'Confirmed');
        setAppointments(validAppts);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchBills();
    if (user.role === 'Admin' || user.role === 'Receptionist') {
      fetchAppointments();
    }
  }, [user]);

  const handleGenSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/bills', {
        appointmentId: apptId,
        medicineCharges: Number(medCharges || 0),
        otherCharges: Number(otherCharges || 0),
        paymentStatus,
      });

      if (res.data.success) {
        setIsGenOpen(false);
        resetGenForm();
        fetchBills();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to generate invoice');
    }
  };

  const handlePayment = async (e) => {
    e.preventDefault();
    setPayLoading(true);
    try {
      const res = await api.put(`/bills/${activeBill._id}/pay`, {
        paymentMethod: payMethod,
      });
      if (res.data.success) {
        setIsPayOpen(false);
        setActiveBill(null);
        fetchBills();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to process payment');
    } finally {
      setPayLoading(false);
    }
  };

  const handleDownloadPDF = async (id, name) => {
    try {
      const response = await api.get(`/bills/${id}/pdf`, {
        responseType: 'blob',
      });
      const file = new Blob([response.data], { type: 'application/pdf' });
      const fileURL = URL.createObjectURL(file);
      
      const link = document.createElement('a');
      link.href = fileURL;
      link.setAttribute('download', `invoice-${name.replace(/\s+/g, '-').toLowerCase()}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      alert('Failed to download invoice PDF.');
    }
  };

  const resetGenForm = () => {
    setApptId('');
    setMedCharges('');
    setOtherCharges('');
    setPaymentStatus('Unpaid');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Financial Billing</h2>
          <p className="text-slate-500 text-sm">Review consultation fees, compile clinical invoices, and issue receipts.</p>
        </div>

        {(user.role === 'Admin' || user.role === 'Receptionist') && (
          <button onClick={() => setIsGenOpen(true)} className="btn-primary flex items-center gap-1.5">
            <MdAdd size={20} /> Compile Invoice
          </button>
        )}
      </div>

      {/* Bill List */}
      {loading ? (
        <Spinner />
      ) : (
        <div className="glass-card rounded-xl overflow-hidden animate-pulse-subtle">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 text-slate-400 text-xs font-semibold uppercase tracking-wider">
                <th className="p-4">Invoice #</th>
                <th className="p-4">Patient</th>
                <th className="p-4">Total Amount</th>
                <th className="p-4">Status</th>
                <th className="p-4">Method</th>
                <th className="p-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/50 dark:divide-slate-800/50 text-sm">
              {bills.map((bill) => (
                <tr key={bill._id} className="hover:bg-slate-50/40 dark:hover:bg-slate-900/20 text-slate-700 dark:text-slate-350">
                  <td className="p-4 font-mono font-semibold text-xs text-slate-800 dark:text-slate-200">
                    {bill._id.toString().toUpperCase().substring(0, 12)}
                  </td>
                  <td className="p-4 font-medium text-slate-800 dark:text-slate-200">{bill.patient?.user?.name}</td>
                  <td className="p-4 font-bold text-slate-900 dark:text-slate-100">${bill.totalAmount.toFixed(2)}</td>
                  <td className="p-4">
                    <span className={`inline-block text-[10px] px-2 py-0.5 rounded-full font-medium ${
                      bill.paymentStatus === 'Paid' ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20' : 'bg-rose-50 text-rose-600 dark:bg-rose-950/20'
                    }`}>
                      {bill.paymentStatus}
                    </span>
                  </td>
                  <td className="p-4">{bill.paymentMethod || 'Pending'}</td>
                  <td className="p-4 flex items-center gap-2">
                    <button
                      onClick={() => handleDownloadPDF(bill._id, bill.patient?.user?.name || 'bill')}
                      className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-750 px-2.5 py-1.5 rounded-lg flex items-center gap-1.5 border border-slate-200/40 dark:border-slate-700/60"
                      title="Download PDF Invoice"
                    >
                      <MdFileDownload /> PDF
                    </button>
                    {bill.paymentStatus === 'Unpaid' && (
                      <button
                        onClick={() => {
                          setActiveBill(bill);
                          setIsPayOpen(true);
                        }}
                        className="text-xs bg-teal-600 hover:bg-teal-700 text-white px-2.5 py-1.5 rounded-lg flex items-center gap-1"
                      >
                        <MdPayment /> Settle Pay
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {bills.length === 0 && (
                <tr>
                  <td colSpan="6" className="p-6 text-center text-slate-400 italic">No billing invoices found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* GENERATE BILL MODAL */}
      <Modal isOpen={isGenOpen} onClose={() => setIsGenOpen(false)} title="Generate Invoice Statement">
        <form onSubmit={handleGenSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Select Consultation Appointment</label>
            <select
              required
              value={apptId}
              onChange={(e) => setApptId(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg outline-none text-sm dark:bg-slate-800"
            >
              <option value="">-- Choose Appointment --</option>
              {appointments
                .filter((a) => !bills.some((b) => b.appointment?._id === a._id))
                .map((appt) => (
                  <option key={appt._id} value={appt._id}>
                    {appt.patient?.user?.name} with Dr. {appt.doctor?.user?.name} ({new Date(appt.date).toLocaleDateString()})
                  </option>
                ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Medicine Pharmacy Charges ($)</label>
              <input
                type="number"
                value={medCharges}
                onChange={(e) => setMedCharges(e.target.value)}
                placeholder="e.g. 45.00"
                className="w-full px-3 py-2 border rounded-lg outline-none text-sm dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Other Lab / Service Charges ($)</label>
              <input
                type="number"
                value={otherCharges}
                onChange={(e) => setOtherCharges(e.target.value)}
                placeholder="e.g. 15.00"
                className="w-full px-3 py-2 border rounded-lg outline-none text-sm dark:bg-slate-800"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Payment Status</label>
            <select
              value={paymentStatus}
              onChange={(e) => setPaymentStatus(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg outline-none text-sm dark:bg-slate-800"
            >
              <option value="Unpaid">Unpaid / Invoice Sent</option>
              <option value="Paid">Paid / Settled immediately</option>
            </select>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button type="button" onClick={() => setIsGenOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">Generate Invoice</button>
          </div>
        </form>
      </Modal>

      {/* CHECKOUT SETTLEMENT MODAL */}
      <Modal isOpen={isPayOpen} onClose={() => setIsPayOpen(false)} title="Checkout Bill Settlement">
        {activeBill && (
          <form onSubmit={handlePayment} className="space-y-4 text-sm text-slate-700 dark:text-slate-350">
            <div className="p-4 bg-teal-50 dark:bg-teal-950/20 border-l-4 border-teal-500 rounded-lg space-y-2">
              <div className="flex justify-between font-bold text-slate-800 dark:text-slate-200">
                <span>Total Amount Due</span>
                <span>${activeBill.totalAmount.toFixed(2)}</span>
              </div>
              <p className="text-xs text-slate-400">Consultation Fee: ${activeBill.consultationFee} | Med Charges: ${activeBill.medicineCharges} | Other: ${activeBill.otherCharges}</p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase mb-1.5">Payment Method</label>
              <select
                value={payMethod}
                onChange={(e) => setPayMethod(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg outline-none text-sm dark:bg-slate-800"
              >
                <option value="Card">Credit / Debit Card</option>
                <option value="Cash">Cash at Reception</option>
                <option value="Online">Online Banking Transfer</option>
                <option value="Insurance">Insurance Provider Claim</option>
              </select>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t mt-4">
              <button type="button" onClick={() => setIsPayOpen(false)} className="btn-secondary">Cancel</button>
              <button type="submit" disabled={payLoading} className="btn-primary flex items-center gap-1.5">
                {payLoading ? 'Processing...' : 'Complete Payment'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};

export default Billing;
