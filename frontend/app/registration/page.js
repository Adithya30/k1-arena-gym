"use client";
import { useState } from 'react';

export default function RegistrationPage() {
  // 1. State to hold form data
  const [formData, setFormData] = useState({
    reg_no: '',
    name: '',
    address: '',
    blood_group: '',
    height: '',
    weight: '',
    age: '',
    sex: 'Male',
    mobile_number: '',
    email: '',
    category: 'General',
    trainer_name: '',
    joined_date: '',
    biometric_id: ''
  });

  const [status, setStatus] = useState(''); // To show success/error messages

  // 2. Handle Input Change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  // 3. Handle Form Submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('Submitting...');

    try {
      // Convert number strings to actual numbers for the backend
      const payload = {
        ...formData,
        height: parseFloat(formData.height),
        weight: parseFloat(formData.weight),
        age: parseInt(formData.age),
      };

      // Send data to Python Backend
      const response = await fetch('http://127.0.0.1:8000/create-client', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        setStatus('Success! Client Registered.');
        // Optional: Reset form or redirect
      } else {
        const errorData = await response.json();
        setStatus('Error: ' + errorData.detail);
      }
    } catch (error) {
      console.error(error);
      setStatus('Failed to connect to server. Is the Python backend running?');
    }
  };

  // 4. The UI Design
  return (
    <div className="min-h-screen bg-gray-100 p-10 flex justify-center">
      <div className="bg-white p-8 rounded-lg shadow-lg w-full max-w-4xl">
        <h1 className="text-2xl font-bold mb-6 text-gray-800">K1 Arena - New Client Registration</h1>
        
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4 text-black">
          
          {/* Registration Number */}
          <div>
            <label className="block text-sm font-medium text-gray-700">Reg No</label>
            <input type="text" name="reg_no" onChange={handleChange} required 
              className="mt-1 block w-full p-2 border border-gray-300 rounded-md" placeholder="e.g. K1-101" />
          </div>

          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700">Full Name</label>
            <input type="text" name="name" onChange={handleChange} required 
              className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
          </div>

          {/* Address (Full Width) */}
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700">Address</label>
            <textarea name="address" onChange={handleChange} required 
              className="mt-1 block w-full p-2 border border-gray-300 rounded-md" rows="2"></textarea>
          </div>

          {/* Mobile */}
          <div>
            <label className="block text-sm font-medium text-gray-700">Mobile Number</label>
            <input type="tel" name="mobile_number" onChange={handleChange} required 
              className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-gray-700">Email</label>
            <input type="email" name="email" onChange={handleChange} 
              className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
          </div>

          {/* Stats Row */}
          <div className="grid grid-cols-2 gap-2">
             <div>
                <label className="block text-sm font-medium text-gray-700">Height (cm)</label>
                <input type="number" name="height" onChange={handleChange} required className="mt-1 w-full p-2 border border-gray-300 rounded-md" />
             </div>
             <div>
                <label className="block text-sm font-medium text-gray-700">Weight (kg)</label>
                <input type="number" name="weight" onChange={handleChange} required className="mt-1 w-full p-2 border border-gray-300 rounded-md" />
             </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
             <div>
                <label className="block text-sm font-medium text-gray-700">Age</label>
                <input type="number" name="age" onChange={handleChange} required className="mt-1 w-full p-2 border border-gray-300 rounded-md" />
             </div>
             <div>
                <label className="block text-sm font-medium text-gray-700">Blood Group</label>
                <input type="text" name="blood_group" onChange={handleChange} required className="mt-1 w-full p-2 border border-gray-300 rounded-md" />
             </div>
          </div>

          {/* Sex & Category */}
          <div>
            <label className="block text-sm font-medium text-gray-700">Sex</label>
            <select name="sex" onChange={handleChange} className="mt-1 block w-full p-2 border border-gray-300 rounded-md">
                <option value="Male">Male</option>
                <option value="Female">Female</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Category</label>
            <select name="category" onChange={handleChange} className="mt-1 block w-full p-2 border border-gray-300 rounded-md">
                <option value="General">General Training</option>
                <option value="Personal">Personal Training</option>
            </select>
          </div>

          {/* Trainer & Date */}
          <div>
            <label className="block text-sm font-medium text-gray-700">Trainer Name</label>
            <input type="text" name="trainer_name" onChange={handleChange} 
              className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Joined Date</label>
            <input type="date" name="joined_date" onChange={handleChange} required 
              className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
          </div>
          
          {/* Biometric ID */}
          <div>
            <label className="block text-sm font-medium text-gray-700">Biometric ID</label>
            <input type="text" name="biometric_id" onChange={handleChange} placeholder="Scan ID here"
              className="mt-1 block w-full p-2 border border-gray-300 rounded-md" />
          </div>

          {/* Submit Button */}
          <div className="md:col-span-2 mt-4">
            <button type="submit" className="w-full bg-blue-600 text-white p-3 rounded-md hover:bg-blue-700 font-bold">
                Register Client
            </button>
            {status && <p className="mt-4 text-center text-lg font-semibold text-green-600">{status}</p>}
          </div>

        </form>
      </div>
    </div>
  );
}