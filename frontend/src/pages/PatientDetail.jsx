import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import Spinner from '../components/Spinner';
import {
  MdArrowBack,
  MdAdd,
  MdAttachFile,
  MdOutlineHealing,
  MdFileDownload,
} from 'react-icons/md';

const PatientDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);

  // New Medical record form
  const [newCondition, setNewCondition] = useState('');
  const [newNotes, setNewNotes] = useState('');
  const [recordLoading, setRecordLoading] = useState(false);

  // Document upload state
  const [docName, setDocName] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadLoading, setUploadLoading] = useState(false);

  const fetchPatientDetails = async () => {
    try {
      const res = await api.get(`/patients/${id}`);
      if (res.data.success) {
        setPatient(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatientDetails();
  }, [id]);

  const handleAddRecord = async (e) => {
    e.preventDefault();
    setRecordLoading(true);
    try {
      const res = await api.put(`/patients/${id}`, {
        condition: newCondition,
        notes: newNotes,
      });
      if (res.data.success) {
        setPatient(res.data.data);
        setNewCondition('');
        setNewNotes('');
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to append record');
    } finally {
      setRecordLoading(false);
    }
  };

  const handleFileUpload = async (e) => {
    e.preventDefault();
    if (!selectedFile) return alert('Please select a file to upload');

    setUploadLoading(true);
    const formData = new FormData();
    formData.append('document', selectedFile);
    formData.append('name', docName || selectedFile.name);

    try {
      const res = await api.post(`/patients/${id}/documents`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      if (res.data.success) {
        setPatient(res.data.data);
        setDocName('');
        setSelectedFile(null);
        // Clear file input tag visually
        document.getElementById('file-input').value = '';
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to upload file attachment');
    } finally {
      setUploadLoading(false);
    }
  };

  if (loading) return <Spinner />;
  if (!patient) return <p className="p-8 text-center text-slate-400">Patient profile not found.</p>;

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate(-1)}
          className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition-colors"
        >
          <MdArrowBack size={20} />
        </button>
        <div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">{patient.user?.name}</h2>
          <p className="text-slate-500 text-sm">Review clinical records, document files, and medical timeline history.</p>
        </div>
      </div>

      {/* Grid details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left snapshot */}
        <div className="space-y-6">
          <div className="glass-card p-6 rounded-xl space-y-4">
            <h3 className="text-sm font-bold text-slate-700 dark:text-slate-350 uppercase tracking-wider">Patient Profile snapshot</h3>
            <div className="space-y-3 text-sm text-slate-600 dark:text-slate-400">
              <div>
                <span className="text-slate-400 block text-xs">Email Address</span>
                <span className="font-semibold text-slate-700 dark:text-slate-300">{patient.user?.email}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-xs">Age / Gender</span>
                <span className="font-semibold text-slate-700 dark:text-slate-300">{patient.age} Years / {patient.gender}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-xs">Blood Group</span>
                <span className="font-semibold text-slate-700 dark:text-slate-300">{patient.bloodGroup || 'Unknown'}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-xs">Contact Phone</span>
                <span className="font-semibold text-slate-700 dark:text-slate-300">{patient.phone}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-xs">Home Address</span>
                <span className="font-semibold text-slate-700 dark:text-slate-300">{patient.address || 'Not Provided'}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-xs">Allergies List</span>
                <div className="flex flex-wrap gap-1 mt-1">
                  {patient.allergies && patient.allergies.length > 0 ? (
                    patient.allergies.map((a, i) => (
                      <span key={i} className="text-[10px] bg-rose-50 text-rose-600 dark:bg-rose-950/20 dark:text-rose-450 px-2 py-0.5 rounded-full font-medium">
                        {a}
                      </span>
                    ))
                  ) : (
                    <span className="text-slate-400 text-xs italic">No allergies recorded</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Documents snapshot */}
          <div className="glass-card p-6 rounded-xl space-y-4">
            <h3 className="text-sm font-bold text-slate-700 dark:text-slate-350 uppercase tracking-wider">Clinical Documents</h3>
            
            {/* File list */}
            <div className="space-y-2 max-h-[200px] overflow-y-auto pr-2">
              {patient.documents && patient.documents.length > 0 ? (
                patient.documents.map((doc) => (
                  <div key={doc._id} className="flex justify-between items-center text-xs p-2.5 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40">
                    <span className="font-medium truncate max-w-[150px]" title={doc.name}>{doc.name}</span>
                    <a
                      href={doc.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-teal-600 hover:text-teal-700 p-1 bg-white dark:bg-slate-800 rounded shadow-sm border border-slate-200/50 dark:border-slate-700 flex items-center gap-1.5"
                    >
                      <MdFileDownload /> View
                    </a>
                  </div>
                ))
              ) : (
                <p className="text-slate-400 text-xs italic">No attached reports or papers.</p>
              )}
            </div>

            {/* Document attachment form */}
            {user.role !== 'Doctor' && (
              <form onSubmit={handleFileUpload} className="border-t border-slate-200/50 dark:border-slate-800/50 pt-4 space-y-3">
                <input
                  type="text"
                  required
                  placeholder="Document Name (e.g. Blood Rpt)"
                  value={docName}
                  onChange={(e) => setDocName(e.target.value)}
                  className="w-full text-xs px-3 py-2 border rounded-lg outline-none dark:bg-slate-800"
                />
                <div className="relative">
                  <input
                    type="file"
                    id="file-input"
                    required
                    onChange={(e) => setSelectedFile(e.target.files[0])}
                    className="w-full text-xs border rounded-lg file:mr-3 file:py-1.5 file:px-3 file:border-0 file:text-xs file:bg-slate-100 dark:file:bg-slate-800 dark:file:text-slate-200 dark:bg-slate-800"
                  />
                </div>
                <button
                  type="submit"
                  disabled={uploadLoading}
                  className="w-full btn-primary text-xs py-1.5 flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  <MdAttachFile /> {uploadLoading ? 'Uploading...' : 'Attach Document'}
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Right timeline details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Medical history form addition */}
          {user.role === 'Doctor' && (
            <div className="glass-card p-6 rounded-xl space-y-4">
              <h3 className="text-sm font-bold text-slate-700 dark:text-slate-350 uppercase tracking-wider">Append Medical Diagnosis</h3>
              <form onSubmit={handleAddRecord} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-1.5">Condition Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Chronic Asthma, Type II Diabetes"
                    value={newCondition}
                    onChange={(e) => setNewCondition(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg outline-none text-sm dark:bg-slate-800 focus:border-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-1.5">Clinical Diagnoses Notes</label>
                  <textarea
                    rows="3"
                    required
                    placeholder="Provide diagnostic insights, prescribed lifestyle advice, or triggers."
                    value={newNotes}
                    onChange={(e) => setNewNotes(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg outline-none text-sm dark:bg-slate-800 focus:border-teal-500"
                  />
                </div>
                <button
                  type="submit"
                  disabled={recordLoading}
                  className="btn-primary flex items-center gap-1.5 text-xs py-2 disabled:opacity-50"
                >
                  <MdAdd /> {recordLoading ? 'Appending...' : 'Add Diagnostic Entry'}
                </button>
              </form>
            </div>
          )}

          {/* Medical history timeline */}
          <div className="glass-card p-6 rounded-xl space-y-6">
            <h3 className="text-sm font-bold text-slate-700 dark:text-slate-350 uppercase tracking-wider flex items-center gap-2">
              <MdOutlineHealing size={20} className="text-teal-600 dark:text-teal-400" /> Medical Diagnoses Timeline
            </h3>

            <div className="relative border-l border-slate-200 dark:border-slate-800 ml-4 pl-6 space-y-6">
              {patient.medicalHistory && patient.medicalHistory.length > 0 ? (
                patient.medicalHistory.map((history) => (
                  <div key={history._id} className="relative">
                    {/* Ring dot identifier */}
                    <div className="absolute -left-[31px] top-1.5 h-4.5 w-4.5 rounded-full border border-teal-500 bg-white dark:bg-slate-900 flex items-center justify-center">
                      <div className="h-2 w-2 rounded-full bg-teal-500"></div>
                    </div>

                    <div>
                      <span className="text-[10px] text-slate-400 font-semibold uppercase">{new Date(history.diagnosedAt).toLocaleDateString()}</span>
                      <h4 className="font-semibold text-slate-800 dark:text-slate-200 text-sm mt-0.5">{history.condition}</h4>
                      <p className="text-xs text-slate-500 mt-1">{history.notes}</p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-slate-400 text-xs italic ml-2">No past diagnostic notes registered on this timeline.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientDetail;
