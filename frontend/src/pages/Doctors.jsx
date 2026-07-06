import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import Spinner from '../components/Spinner';
import Modal from '../components/Modal';
import { MdAdd, MdEdit, MdDelete, MdAccessTime } from 'react-icons/md';

const Doctors = () => {
  const { user } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modals toggle states
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState(null);

  // Form inputs
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    specialization: '',
    experience: '',
    department: 'General Medicine',
    consultationFee: '',
  });

  const fetchDoctors = async () => {
    try {
      setLoading(true);
      const res = await api.get('/doctors');
      if (res.data.success) {
        setDoctors(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, []);

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/doctors', {
        ...formData,
        experience: Number(formData.experience),
        consultationFee: Number(formData.consultationFee),
      });
      if (res.data.success) {
        setIsCreateOpen(false);
        resetForm();
        fetchDoctors();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add doctor');
    }
  };

  const handleEditOpen = (doc) => {
    setSelectedDoctor(doc);
    setFormData({
      name: doc.user.name,
      email: doc.user.email,
      specialization: doc.specialization,
      experience: doc.experience,
      department: doc.department,
      consultationFee: doc.consultationFee,
    });
    setIsEditOpen(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.put(`/doctors/${selectedDoctor._id}`, {
        ...formData,
        experience: Number(formData.experience),
        consultationFee: Number(formData.consultationFee),
      });
      if (res.data.success) {
        setIsEditOpen(false);
        resetForm();
        fetchDoctors();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update doctor profile');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete doctor profile and user account? This cannot be undone.')) {
      try {
        await api.delete(`/doctors/${id}`);
        fetchDoctors();
      } catch (err) {
        alert(err.response?.data?.message || 'Failed to delete doctor profile');
      }
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      password: '',
      specialization: '',
      experience: '',
      department: 'General Medicine',
      consultationFee: '',
    });
    setSelectedDoctor(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Medical Specialists</h2>
          <p className="text-slate-500 text-sm">Review credentials, consultation fees, and practice specialties.</p>
        </div>
        
        {user.role === 'Admin' && (
          <button
            onClick={() => {
              resetForm();
              setIsCreateOpen(true);
            }}
            className="btn-primary flex items-center gap-1.5"
          >
            <MdAdd size={20} /> Add Specialist
          </button>
        )}
      </div>

      {/* Grid of Doctor Cards */}
      {loading ? (
        <Spinner />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {doctors.map((doc) => (
            <div key={doc._id} className="glass-card rounded-xl p-6 relative overflow-hidden flex flex-col justify-between border-t-4 border-teal-600">
              <div className="space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-md font-bold text-slate-800 dark:text-slate-100">Dr. {doc.user?.name}</h3>
                    <p className="text-xs text-teal-600 dark:text-teal-400 font-semibold">{doc.specialization} ({doc.department})</p>
                  </div>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                    doc.status === 'Active' ? 'bg-teal-50 text-teal-600 dark:bg-teal-950/20' : 'bg-amber-50 text-amber-600 dark:bg-amber-950/20'
                  }`}>
                    {doc.status}
                  </span>
                </div>

                <div className="space-y-1.5 text-xs text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-3">
                  <div className="flex justify-between">
                    <span>Clinical Experience</span>
                    <span className="font-semibold text-slate-700 dark:text-slate-300">{doc.experience} Years</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Consultation Fee</span>
                    <span className="font-semibold text-slate-700 dark:text-slate-300">${doc.consultationFee}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Roster Status</span>
                    <span className="font-semibold text-slate-700 dark:text-slate-300">{doc.status}</span>
                  </div>
                </div>

                {/* Available Days */}
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider flex items-center gap-1">
                    <MdAccessTime /> Weekly Schedule Roster
                  </span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {doc.availability?.map((av, index) => (
                      <span key={index} className="text-[9px] bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300 px-2 py-0.5 rounded" title={av.slots.join(', ')}>
                        {av.day}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Actions */}
              {(user.role === 'Admin' || (user.role === 'Doctor' && user._id.toString() === doc.user?._id?.toString())) && (
                <div className="flex gap-2 justify-end border-t border-slate-100 dark:border-slate-800 mt-5 pt-3">
                  <button
                    onClick={() => handleEditOpen(doc)}
                    className="text-xs text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950/30 px-3 py-1.5 rounded-lg border border-indigo-200/50"
                  >
                    Edit Profile
                  </button>
                  {user.role === 'Admin' && (
                    <button
                      onClick={() => handleDelete(doc._id)}
                      className="text-xs text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 px-3 py-1.5 rounded-lg border border-rose-200/50"
                    >
                      Delete
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
          {doctors.length === 0 && (
            <p className="col-span-full text-center text-slate-400 italic py-8">No doctors registered.</p>
          )}
        </div>
      )}

      {/* CREATE SPECIALIST MODAL */}
      <Modal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Register Medical Specialist">
        <form onSubmit={handleCreateSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Full Name</label>
              <input
                type="text"
                name="name"
                required
                value={formData.name}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border rounded-lg outline-none text-sm dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Email Address</label>
              <input
                type="email"
                name="email"
                required
                value={formData.email}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border rounded-lg outline-none text-sm dark:bg-slate-800"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Temporary Password</label>
            <input
              type="password"
              name="password"
              required
              value={formData.password}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border rounded-lg outline-none text-sm dark:bg-slate-800"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Specialization</label>
              <input
                type="text"
                name="specialization"
                required
                value={formData.specialization}
                onChange={handleInputChange}
                placeholder="e.g. Cardiology"
                className="w-full px-3 py-2 border rounded-lg outline-none text-sm dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Years Experience</label>
              <input
                type="number"
                name="experience"
                required
                value={formData.experience}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border rounded-lg outline-none text-sm dark:bg-slate-800"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Department</label>
              <select
                name="department"
                value={formData.department}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border rounded-lg outline-none text-sm dark:bg-slate-800"
              >
                <option value="Cardiology">Cardiology</option>
                <option value="Pediatrics">Pediatrics</option>
                <option value="General Medicine">General Medicine</option>
                <option value="Orthopedics">Orthopedics</option>
                <option value="Neurology">Neurology</option>
                <option value="Dermatology">Dermatology</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Consultation Fee ($)</label>
              <input
                type="number"
                name="consultationFee"
                required
                value={formData.consultationFee}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border rounded-lg outline-none text-sm dark:bg-slate-800"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button type="button" onClick={() => setIsCreateOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">Register Specialist</button>
          </div>
        </form>
      </Modal>

      {/* EDIT SPECIALIST MODAL */}
      <Modal isOpen={isEditOpen} onClose={() => setIsEditOpen(false)} title="Edit Specialist Profile">
        <form onSubmit={handleEditSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Full Name</label>
              <input
                type="text"
                name="name"
                required
                value={formData.name}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border rounded-lg outline-none text-sm dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Email Address</label>
              <input
                type="email"
                name="email"
                required
                value={formData.email}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border rounded-lg outline-none text-sm dark:bg-slate-800"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Specialization</label>
              <input
                type="text"
                name="specialization"
                required
                value={formData.specialization}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border rounded-lg outline-none text-sm dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Years Experience</label>
              <input
                type="number"
                name="experience"
                required
                value={formData.experience}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border rounded-lg outline-none text-sm dark:bg-slate-800"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Department</label>
              <select
                name="department"
                value={formData.department}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border rounded-lg outline-none text-sm dark:bg-slate-800"
              >
                <option value="Cardiology">Cardiology</option>
                <option value="Pediatrics">Pediatrics</option>
                <option value="General Medicine">General Medicine</option>
                <option value="Orthopedics">Orthopedics</option>
                <option value="Neurology">Neurology</option>
                <option value="Dermatology">Dermatology</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Consultation Fee ($)</label>
              <input
                type="number"
                name="consultationFee"
                required
                value={formData.consultationFee}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border rounded-lg outline-none text-sm dark:bg-slate-800"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button type="button" onClick={() => setIsEditOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">Update Profile</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Doctors;
