"use client";
import { useState, useEffect } from 'react';

export default function ExpiredPage() {
  const [expiredClients, setExpiredClients] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('http://127.0.0.1:8000/expired-members')
      .then((res) => res.json())
      .then((data) => {
        setExpiredClients(data);
        setLoading(false);
      })
      .catch((err) => console.error(err));
  }, []);

  return (
    <div className="min-h-screen bg-gray-100 p-10 text-black">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold mb-6 text-red-700">Expired Memberships</h1>
        
        <div className="bg-white shadow-md rounded-lg overflow-hidden">
          <table className="min-w-full leading-normal">
            <thead>
              <tr className="bg-red-600 text-white">
                <th className="px-5 py-3 text-left">Reg No</th>
                <th className="px-5 py-3 text-left">Name</th>
                <th className="px-5 py-3 text-left">Mobile</th>
                <th className="px-5 py-3 text-left">Expiry Date</th>
                <th className="px-5 py-3 text-left">Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="5" className="text-center py-4">Checking records...</td></tr>
              ) : expiredClients.length === 0 ? (
                 <tr><td colSpan="5" className="text-center py-4 font-bold text-green-600">No expired members!</td></tr>
              ) : (
                expiredClients.map((client) => (
                  <tr key={client.reg_no} className="hover:bg-red-50 border-b">
                    <td className="px-5 py-4 font-bold">{client.reg_no}</td>
                    <td className="px-5 py-4">{client.name}</td>
                    <td className="px-5 py-4">{client.mobile_number}</td>
                    <td className="px-5 py-4 text-red-600 font-bold">{client.status_expiry_date}</td>
                    <td className="px-5 py-4">
                        <a href="/billing" className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700">
                            Renew Now
                        </a>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}