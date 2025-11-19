"use client";
import { useState, useEffect } from 'react';

export default function FinancePage() {
  const [activeTab, setActiveTab] = useState('daybook'); // 'daybook' or 'receivables'
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  // Fetch Data based on Tab
  useEffect(() => {
    fetchData();
  }, [activeTab, selectedDate]);

  const fetchData = async () => {
    setLoading(true);
    let url = '';
    
    if (activeTab === 'daybook') {
      url = `http://127.0.0.1:8000/daybook?date=${selectedDate}`;
    } else {
      url = `http://127.0.0.1:8000/receivables`;
    }

    try {
      const res = await fetch(url);
      if (res.ok) {
        const result = await res.json();
        setData(result);
      } else {
        console.error("Server Error");
        setData(null); 
      }
    } catch (err) {
      console.error(err);
      setData(null);
    }
    setLoading(false);
  };

  // --- SAFETY LOGIC STARTS HERE ---
  // We decide which list to show safely.
  // If data is missing, we default to an empty array []
  const currentList = activeTab === 'daybook' 
      ? (data?.transactions || []) 
      : (data?.list || []);
  // --------------------------------

  return (
    <div className="min-h-screen bg-gray-100 p-10 text-black">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-3xl font-bold mb-6 text-gray-800">Finance Dashboard</h1>

        {/* Tabs */}
        <div className="flex gap-4 mb-6 border-b border-gray-300 pb-2">
          <button 
            onClick={() => setActiveTab('daybook')}
            className={`px-4 py-2 font-bold rounded ${activeTab === 'daybook' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}
          >
            Daybook (Daily Collection)
          </button>
          <button 
            onClick={() => setActiveTab('receivables')}
            className={`px-4 py-2 font-bold rounded ${activeTab === 'receivables' ? 'bg-red-600 text-white' : 'bg-gray-200 text-gray-700'}`}
          >
            Receivables (Pending Money)
          </button>
        </div>

        {/* Date Filter (Only for Daybook) */}
        {activeTab === 'daybook' && (
          <div className="mb-4 bg-white p-4 rounded shadow flex items-center gap-4">
            <label className="font-bold">Select Date:</label>
            <input 
              type="date" 
              value={selectedDate} 
              onChange={(e) => setSelectedDate(e.target.value)}
              className="border p-2 rounded"
            />
            <div className="ml-auto text-xl font-bold text-green-700">
                Total Collected: ₹{data?.total || 0}
            </div>
          </div>
        )}

        {/* Receivables Total Header */}
        {activeTab === 'receivables' && (
            <div className="mb-4 bg-red-50 p-4 rounded border border-red-200 text-right">
                <span className="text-xl font-bold text-red-700">Total Pending: ₹{data?.total_pending || 0}</span>
            </div>
        )}

        {/* Table */}
        <div className="bg-white shadow rounded overflow-hidden">
          <table className="min-w-full leading-normal">
            <thead>
              <tr className="bg-gray-800 text-white">
                <th className="px-5 py-3 text-left">Invoice</th>
                <th className="px-5 py-3 text-left">Name</th>
                <th className="px-5 py-3 text-left">Description</th>
                <th className="px-5 py-3 text-left">Total</th>
                <th className="px-5 py-3 text-left">Paid</th>
                <th className="px-5 py-3 text-left">Balance</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="6" className="text-center py-4">Loading...</td></tr>
              ) : currentList.length === 0 ? (
                 <tr><td colSpan="6" className="text-center py-4">No records found.</td></tr>
              ) : (
                currentList.map((txn) => (
                  <tr key={txn.invoice_no} className="border-b hover:bg-gray-50">
                    <td className="px-5 py-3">{txn.invoice_no}</td>
                    <td className="px-5 py-3 font-bold">{txn.client_name}</td>
                    <td className="px-5 py-3">{txn.description}</td>
                    <td className="px-5 py-3">{txn.net_amount}</td>
                    <td className="px-5 py-3 text-green-600 font-bold">{txn.paid_amount}</td>
                    <td className="px-5 py-3 text-red-600 font-bold">{txn.balance_amount}</td>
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