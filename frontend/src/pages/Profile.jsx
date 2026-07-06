import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { MdAccountCircle, MdSave } from 'react-icons/md';

const Profile = () => {
  const { user, setUser } = useAuth();
  
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.profile?.phone || '',
    address: user?.profile?.address || '',
    age: user?.profile?.age || '',
    gender: user?.profile?.gender || 'Male',
  });
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSuccessMsg('');

    try {
      let res;
      if (user.role === 'Patient') {
        res = await api.put(`/patients/${user.profile._id}`, {
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          address: formData.address,
          age: Number(formData.age),
          gender: formData.gender,
        });
      } else if (user.role === 'Doctor') {
        res = await api.put(`/doctors/${user.profile._id}`, {
          name: formData.name,
          email: formData.email,
        });
      } else {
        // Admins and Receptionists register changes locally (simple mock)
        setSuccessMsg('Profile details changes logged!');
        setLoading(false);
        return;
      }

      if (res.data.success) {
        setSuccessMsg('Profile details successfully updated!');
        // Refresh session
        const meRes = await api.get('/auth/me');
        setUser(meRes.data);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update profile details');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">User Profile</h2>
        <p className="text-slate-500 text-sm">Manage login credentials, details, and access tokens.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Card */}
        <div className="glass-card rounded-xl p-6 flex flex-col items-center justify-center text-center space-y-4">
          <div className="h-20 w-20 rounded-full bg-teal-600 text-white flex items-center justify-center font-bold text-3xl shadow-lg">
            {user?.name.substring(0, 2).toUpperCase()}
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">{user?.name}</h3>
            <p className="text-xs text-slate-400 font-medium">{user?.email}</p>
            <span className="inline-block text-[10px] bg-teal-50 border border-teal-200 text-teal-700 dark:bg-teal-950/20 dark:text-teal-400 dark:border-teal-900 rounded-full px-2.5 py-0.5 mt-2.5 font-bold uppercase tracking-wider">
              {user?.role}
            </span>
          </div>
        </div>

        {/* Right Form Card */}
        <div className="lg:col-span-2 glass-card rounded-xl p-6 space-y-6">
          <h3 className="text-sm font-bold text-slate-700 dark:text-slate-350 uppercase tracking-wider flex items-center gap-2">
            <MdAccountCircle size={22} className="text-teal-600 dark:text-teal-400" /> Account Personal Settings
          </h3>

          {successMsg && (
            <div className="bg-emerald-500/20 border border-emerald-500/40 text-emerald-200 p-3 rounded-lg text-sm">
              {successMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Full Name</label>
                <input
                  type="text"
                  name="name"
                  required
                  value={formData.name}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border rounded-lg outline-none text-sm dark:bg-slate-800 focus:border-teal-500"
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
                  className="w-full px-3 py-2 border rounded-lg outline-none text-sm dark:bg-slate-800 focus:border-teal-500"
                />
              </div>
            </div>

            {/* Profile fields for Patient */}
            {user?.role === 'Patient' && (
              <>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Age</label>
                    <input
                      type="number"
                      name="age"
                      value={formData.age}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border rounded-lg outline-none text-sm dark:bg-slate-800 focus:border-teal-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Gender</label>
                    <select
                      name="gender"
                      value={formData.gender}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border rounded-lg outline-none text-sm dark:bg-slate-800 focus:border-teal-500"
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Blood Group</label>
                    <input
                      type="text"
                      disabled
                      value={user.profile?.bloodGroup || 'O+'}
                      className="w-full px-3 py-2 border rounded-lg outline-none text-sm bg-slate-50 dark:bg-slate-800 dark:text-slate-400 cursor-not-allowed"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Contact Phone</label>
                    <input
                      type="text"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border rounded-lg outline-none text-sm dark:bg-slate-800 focus:border-teal-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Home Address</label>
                    <input
                      type="text"
                      name="address"
                      value={formData.address}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border rounded-lg outline-none text-sm dark:bg-slate-800 focus:border-teal-500"
                    />
                  </div>
                </div>
              </>
            )}

            {/* Profile fields for Doctor (Read-only on details page) */}
            {user?.role === 'Doctor' && (
              <div className="grid grid-cols-2 gap-4 text-xs bg-slate-50 dark:bg-slate-900/60 p-4 rounded-lg border border-slate-100 dark:border-slate-800">
                <div>
                  <span className="text-slate-400 block mb-0.5">Specialization Field</span>
                  <span className="font-bold text-slate-700 dark:text-slate-300">{user.profile?.specialization}</span>
                </div>
                <div>
                  <span className="text-slate-400 block mb-0.5">Clinical Experience</span>
                  <span className="font-bold text-slate-700 dark:text-slate-300">{user.profile?.experience} Years</span>
                </div>
                <div className="mt-3">
                  <span className="text-slate-400 block mb-0.5">Roster Department</span>
                  <span className="font-bold text-slate-700 dark:text-slate-300">{user.profile?.department}</span>
                </div>
                <div className="mt-3">
                  <span className="text-slate-400 block mb-0.5">Roster Consultation Fee</span>
                  <span className="font-bold text-slate-700 dark:text-slate-300">${user.profile?.consultationFee}</span>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary flex items-center gap-1.5 text-xs py-2 disabled:opacity-50"
            >
              <MdSave size={16} /> {loading ? 'Saving Changes...' : 'Save Settings'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Profile;
