"use client";
import { useState } from 'react';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../firebase';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function SignupPage() {
  const router = useRouter();
  
  const [formData, setFormData] = useState({
    name: '', 
    email: '', 
    password: '', 
    mobile_number: '',
    reg_no: `K1-${Math.floor(1000 + Math.random() * 9000)}`, 
    address: 'Online Registration',
    age: '', 
    weight: '', 
    height: '', 
    sex: 'Male', 
    blood_group: 'O+', // Default value
    category: 'General', 
    joined_date: new Date().toISOString().split('T')[0]
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e: any) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSignup = async (e: any) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // 1. Create Auth User
      await createUserWithEmailAndPassword(auth, formData.email, formData.password);
      
      // 2. Prepare Payload for Python
      const payload = {
        ...formData,
        height: parseFloat(formData.height) || 0,
        weight: parseFloat(formData.weight) || 0,
        age: parseInt(formData.age) || 0,
        biometric_id: "", 
        trainer_name: "Pending", 
        status: "Active"
      };
      
      // 3. Send to Backend
      const res = await fetch('http://127.0.0.1:8000/create-client', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        alert("Success! Account Created. Please Login.");
        router.push('/login');
      } else {
        const data = await res.json();
        setError(data.detail || "Failed to save profile data.");
      }
    } catch (err: any) {
      setError(err.message);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 py-10">
      <div className="bg-slate-900 p-8 md:p-10 rounded-2xl shadow-2xl border border-slate-800 w-full max-w-2xl">
        <h1 className="text-3xl font-bold text-white mb-2 text-center">Create Account</h1>
        <p className="text-slate-400 text-center mb-8">Join the K1 Arena Community</p>
        
        {error && <div className="bg-red-500/10 text-red-400 p-3 rounded mb-6 text-center font-bold text-sm">{error}</div>}
        
        <form onSubmit={handleSignup} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          {/* Section 1: Login Credentials */}
          <div className="md:col-span-2 bg-slate-800/50 p-4 rounded-xl border border-slate-700/50">
            <h3 className="text-blue-400 font-bold text-xs uppercase mb-3 tracking-wider">Login Credentials</h3>
            <div className="grid md:grid-cols-2 gap-4">
                <input type="email" name="email" placeholder="Email Address" onChange={handleChange} required className="input-field" />
                <input type="password" name="password" placeholder="Password" onChange={handleChange} required className="input-field" />
            </div>
          </div>

          {/* Section 2: Personal Details */}
          <div className="md:col-span-2 mt-2">
            <h3 className="text-slate-500 font-bold text-xs uppercase mb-2 tracking-wider">Personal Details</h3>
          </div>
          
          <input type="text" name="name" placeholder="Full Name" onChange={handleChange} required className="input-field" />
          <input type="tel" name="mobile_number" placeholder="Mobile Number" onChange={handleChange} required className="input-field" />
          
          {/* Row: Age & Sex */}
          <div className="flex gap-2">
             <input type="number" name="age" placeholder="Age" onChange={handleChange} required className="input-field w-1/2" />
             <select name="sex" onChange={handleChange} className="input-field w-1/2">
                <option value="Male">Male</option>
                <option value="Female">Female</option>
             </select>
          </div>

          {/* Row: Height & Weight */}
          <div className="flex gap-2">
             <input type="number" name="height" placeholder="H (cm)" onChange={handleChange} required className="input-field w-1/2" />
             <input type="number" name="weight" placeholder="W (kg)" onChange={handleChange} required className="input-field w-1/2" />
          </div>

          {/* Row: Blood Group & Plan */}
          <div className="md:col-span-2 grid grid-cols-2 gap-2">
             <select name="blood_group" onChange={handleChange} className="input-field">
                <option value="O+">Blood: O+</option>
                <option value="O-">Blood: O-</option>
                <option value="A+">Blood: A+</option>
                <option value="A-">Blood: A-</option>
                <option value="B+">Blood: B+</option>
                <option value="B-">Blood: B-</option>
                <option value="AB+">Blood: AB+</option>
                <option value="AB-">Blood: AB-</option>
             </select>

             <select name="category" onChange={handleChange} className="input-field">
                <option value="General">Plan: General</option>
                <option value="Personal">Plan: Personal</option>
             </select>
          </div>

          <button type="submit" disabled={loading} className="md:col-span-2 mt-6 bg-blue-600 text-white py-4 rounded-xl font-bold hover:bg-blue-500 transition-all shadow-lg shadow-blue-900/20">
            {loading ? "Creating Profile..." : "Register Now"}
          </button>
        </form>
        
        <div className="mt-6 text-center">
          <Link href="/login" className="text-slate-400 hover:text-white text-sm">Already a member? <span className="text-blue-400">Login here</span></Link>
        </div>
      </div>
      
      {/* CSS Styles */}
      <style jsx>{`
        .input-field {
            width: 100%;
            padding: 14px;
            background-color: #1e293b; /* slate-800 */
            border: 1px solid #334155; /* slate-700 */
            border-radius: 0.75rem;
            color: white;
            outline: none;
            font-size: 0.95rem;
            transition: all 0.2s;
        }
        .input-field:focus {
            border-color: #3b82f6; /* blue-500 */
            box-shadow: 0 0 0 1px #3b82f6;
            background-color: #0f172a; /* slate-900 */
        }
        /* Custom color for select options */
        option {
            background-color: #1e293b;
            color: white;
        }
      `}</style>
    </div>
  );
}