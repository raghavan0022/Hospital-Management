import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { MdErrorOutline } from 'react-icons/md';

const Register = () => {
  const [role, setRole] = useState('Patient'); // default self-register role
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    age: '',
    gender: 'Male',
    phone: '',
    address: '',
    specialization: '',
    experience: '',
    department: 'General Medicine',
    consultationFee: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Build payload
    const payload = {
      name: formData.name,
      email: formData.email,
      password: formData.password,
      role,
    };

    if (role === 'Patient') {
      payload.age = Number(formData.age);
      payload.gender = formData.gender;
      payload.phone = formData.phone;
      payload.address = formData.address;
    } else {
      payload.specialization = formData.specialization;
      payload.experience = Number(formData.experience);
      payload.department = formData.department;
      payload.consultationFee = Number(formData.consultationFee);
    }

    try {
      const data = await register(payload);
      if (data.success) {
        navigate('/dashboard');
      } else {
        setError(data.message || 'Registration failed.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong during registration.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-screen flex items-center justify-center bg-gradient-to-tr from-slate-900 via-slate-800 to-teal-950 p-4 py-8">
      <div className="w-full max-w-xl bg-white/10 backdrop-blur-lg border border-white/20 p-8 rounded-2xl shadow-2xl dark:bg-slate-900/60 dark:border-slate-800/60">
        <div className="text-center mb-6">
          <h2 className="text-3xl font-extrabold text-white tracking-tight">HMS CARE</h2>
          <p className="text-teal-300 font-medium text-sm mt-1">Portal Registration</p>
        </div>

        {/* Role Toggle Tabs */}
        <div className="flex bg-white/5 p-1 rounded-xl mb-6 border border-white/5">
          <button
            type="button"
            onClick={() => setRole('Patient')}
            className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all ${
              role === 'Patient' ? 'bg-teal-500 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            Register as Patient
          </button>
          <button
            type="button"
            onClick={() => setRole('Doctor')}
            className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all ${
              role === 'Doctor' ? 'bg-teal-500 text-white shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            Register as Doctor
          </button>
        </div>

        {error && (
          <div className="flex items-center gap-2 bg-rose-500/20 border border-rose-500/40 text-rose-200 p-3 rounded-lg text-sm mb-6 animate-pulse">
            <MdErrorOutline size={20} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase mb-1.5">Full Name</label>
              <input
                type="text"
                name="name"
                required
                value={formData.name}
                onChange={handleInputChange}
                placeholder="e.g. John Doe"
                className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl outline-none text-white text-sm focus:border-teal-400"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase mb-1.5">Email Address</label>
              <input
                type="email"
                name="email"
                required
                value={formData.email}
                onChange={handleInputChange}
                placeholder="e.g. john@example.com"
                className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl outline-none text-white text-sm focus:border-teal-400"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase mb-1.5">Password</label>
            <input
              type="password"
              name="password"
              required
              minLength={6}
              value={formData.password}
              onChange={handleInputChange}
              placeholder="Min 6 characters"
              className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl outline-none text-white text-sm focus:border-teal-400"
            />
          </div>

          {/* Role specific inputs */}
          {role === 'Patient' ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase mb-1.5">Age</label>
                  <input
                    type="number"
                    name="age"
                    required
                    value={formData.age}
                    onChange={handleInputChange}
                    placeholder="e.g. 25"
                    className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl outline-none text-white text-sm focus:border-teal-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase mb-1.5">Gender</label>
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2.5 bg-slate-800 border border-white/10 rounded-xl outline-none text-white text-sm focus:border-teal-400"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase mb-1.5">Contact Phone</label>
                  <input
                    type="text"
                    name="phone"
                    required
                    value={formData.phone}
                    onChange={handleInputChange}
                    placeholder="e.g. 555-0199"
                    className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl outline-none text-white text-sm focus:border-teal-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase mb-1.5">Home Address</label>
                  <input
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    placeholder="e.g. 123 Health Ave"
                    className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl outline-none text-white text-sm focus:border-teal-400"
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase mb-1.5">Specialization</label>
                  <input
                    type="text"
                    name="specialization"
                    required
                    value={formData.specialization}
                    onChange={handleInputChange}
                    placeholder="e.g. Cardiology"
                    className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl outline-none text-white text-sm focus:border-teal-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase mb-1.5">Years Experience</label>
                  <input
                    type="number"
                    name="experience"
                    required
                    value={formData.experience}
                    onChange={handleInputChange}
                    placeholder="e.g. 5"
                    className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl outline-none text-white text-sm focus:border-teal-400"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase mb-1.5">Department</label>
                  <select
                    name="department"
                    value={formData.department}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2.5 bg-slate-800 border border-white/10 rounded-xl outline-none text-white text-sm focus:border-teal-400"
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
                  <label className="block text-xs font-semibold text-slate-300 uppercase mb-1.5">Consultation Fee ($)</label>
                  <input
                    type="number"
                    name="consultationFee"
                    required
                    value={formData.consultationFee}
                    onChange={handleInputChange}
                    placeholder="e.g. 100"
                    className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl outline-none text-white text-sm focus:border-teal-400"
                  />
                </div>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-400 hover:to-emerald-400 text-white font-semibold py-3 px-4 rounded-xl shadow-lg active:scale-[0.98] transition-all text-sm mt-4 disabled:opacity-50 disabled:active:scale-100"
          >
            {loading ? 'Creating Account...' : 'Complete Register'}
          </button>
        </form>

        <div className="text-center mt-6">
          <p className="text-slate-400 text-xs">
            Already have an account?{' '}
            <Link to="/login" className="text-teal-400 font-medium hover:underline">Sign In here</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
