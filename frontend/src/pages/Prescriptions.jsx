import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import Spinner from '../components/Spinner';
import { MdLocalPharmacy, MdFileDownload } from 'react-icons/md';

const Prescriptions = () => {
  const { user } = useAuth();
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchPrescriptions = async () => {
    try {
      setLoading(true);
      const res = await api.get('/prescriptions');
      if (res.data.success) {
        setPrescriptions(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPrescriptions();
  }, []);

  const handleDownloadPDF = async (id, diagnosis) => {
    try {
      const response = await api.get(`/prescriptions/${id}/pdf`, {
        responseType: 'blob',
      });
      const file = new Blob([response.data], { type: 'application/pdf' });
      const fileURL = URL.createObjectURL(file);
      
      const link = document.createElement('a');
      link.href = fileURL;
      link.setAttribute('download', `prescription-${diagnosis.replace(/\s+/g, '-').toLowerCase()}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      alert('Failed to compile or download PDF file.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Prescription Archives</h2>
        <p className="text-slate-500 text-sm">Review issued diagnoses, medications directions, and download printable PDFs.</p>
      </div>

      {loading ? (
        <Spinner />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {prescriptions.map((presc) => (
            <div key={presc._id} className="glass-card rounded-xl p-6 border-t-4 border-teal-600 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex justify-between items-start border-b border-slate-100 dark:border-slate-800 pb-3">
                  <div>
                    <h3 className="text-sm font-bold text-slate-700 dark:text-slate-350 uppercase tracking-wider">Rx Prescription Record</h3>
                    <p className="text-xs text-slate-400 mt-1">Date: {new Date(presc.date).toLocaleDateString()}</p>
                  </div>
                  <button
                    onClick={() => handleDownloadPDF(presc._id, presc.diagnosis)}
                    className="p-2 bg-teal-50 hover:bg-teal-100 text-teal-700 dark:bg-teal-950/20 dark:text-teal-400 rounded-lg flex items-center gap-1.5 text-xs font-semibold"
                  >
                    <MdFileDownload size={16} /> PDF
                  </button>
                </div>

                {/* Profiles details */}
                <div className="grid grid-cols-2 gap-4 text-xs text-slate-600 dark:text-slate-400">
                  <div>
                    <span className="text-slate-450 block text-[10px] uppercase font-semibold">Patient Name</span>
                    <span className="font-semibold text-slate-700 dark:text-slate-300">{presc.patient?.user?.name}</span>
                  </div>
                  <div>
                    <span className="text-slate-450 block text-[10px] uppercase font-semibold">Issuing Practitioner</span>
                    <span className="font-semibold text-slate-700 dark:text-slate-300">Dr. {presc.doctor?.user?.name}</span>
                  </div>
                </div>

                {/* Diagnosis */}
                <div>
                  <span className="text-slate-450 block text-[10px] uppercase font-semibold">Diagnosed Condition</span>
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 mt-0.5">{presc.diagnosis}</p>
                </div>

                {/* Medicines */}
                <div className="space-y-1.5">
                  <span className="text-slate-455 block text-[10px] uppercase font-semibold flex items-center gap-1">
                    <MdLocalPharmacy /> Prescribed Medicines List
                  </span>
                  <div className="bg-slate-50/50 dark:bg-slate-900/40 p-3 rounded-lg border border-slate-100 dark:border-slate-800 space-y-2">
                    {presc.medicines?.map((med, idx) => (
                      <div key={idx} className="text-xs flex justify-between border-b border-slate-100 dark:border-slate-800 pb-1.5 last:border-b-0 last:pb-0">
                        <span className="font-semibold text-slate-700 dark:text-slate-300">{med.name} ({med.dosage})</span>
                        <span className="text-slate-500">{med.frequency} | {med.duration}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Advice */}
                {presc.advice && (
                  <div>
                    <span className="text-slate-450 block text-[10px] uppercase font-semibold">Doctor Advice / Instruction</span>
                    <p className="text-xs text-slate-500 italic mt-1 bg-slate-50/20 dark:bg-slate-900/10 p-2 border-l-2 border-teal-500 rounded">{presc.advice}</p>
                  </div>
                )}
              </div>
            </div>
          ))}
          {prescriptions.length === 0 && (
            <p className="col-span-full text-center text-slate-400 italic py-8">No prescriptions issued.</p>
          )}
        </div>
      )}
    </div>
  );
};

export default Prescriptions;
