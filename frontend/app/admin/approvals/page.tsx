"use client";
import { useState, useEffect } from 'react';
import Navbar from '../../../components/Navbar'; // Ensure path is correct

export default function ApprovalsPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const res = await fetch('http://127.0.0.1:8000/admin/renewal-requests');
      if (res.ok) {
        const data = await res.json();
        setRequests(data);
      }
    } catch (error) {
      console.error("Failed to load requests");
    }
    setLoading(false);
  };

  const approve = async (id: string) => {
    const confirm = window.confirm("Are you sure you want to approve this payment?");
    if (!confirm) return;

    try {
      const res = await fetch(`http://127.0.0.1:8000/admin/approve-renewal/${id}`, { method: 'POST' });
      if (res.ok) {
        // Optimistic UI update (remove immediately)
        setRequests(requests.filter((r: any) => r.id !== id));
        alert("✅ Renewal Approved & Membership Extended!");
      } else {
        alert("Failed to approve.");
      }
    } catch (err) {
      alert("Server Error");
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar title="Renewal Requests" />

      <div className="max-w-6xl mx-auto p-6 md:p-10">
        
        {/* Header Section */}
        <div className="flex justify-between items-center mb-8">
            <div>
                <h1 className="text-3xl font-bold">Pending Approvals</h1>
                <p className="text-slate-400 text-sm mt-1">Review and confirm online payment requests.</p>
            </div>
            <div className="bg-slate-800 px-4 py-2 rounded-full border border-slate-700 text-sm font-mono text-blue-400">
                {requests.length} Pending
            </div>
        </div>

        {/* Loading State */}
        {loading && (
            <div className="flex flex-col items-center justify-center py-20 opacity-50 animate-pulse">
                <div className="text-xl">Fetching Requests...</div>
            </div>
        )}

        {/* Empty State */}
        {!loading && requests.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 bg-slate-900/50 rounded-2xl border border-dashed border-slate-800">
                <div className="text-6xl mb-4">🎉</div>
                <h3 className="text-xl font-bold text-slate-300">All caught up!</h3>
                <p className="text-slate-500">No pending renewal requests at the moment.</p>
            </div>
        )}

        {/* Request Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {requests.map((req: any) => (
                <div key={req.id} className="group bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-lg hover:shadow-blue-900/20 hover:border-blue-500/50 transition-all duration-300 relative overflow-hidden">
                    
                    {/* Decorative Gradient Blob */}
                    <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/10 rounded-full blur-2xl -mr-10 -mt-10 transition-all group-hover:bg-blue-500/20"></div>

                    {/* Card Header */}
                    <div className="flex justify-between items-start mb-4">
                        <div>
                            <div className="text-xs font-bold text-blue-400 uppercase tracking-wider mb-1">Reg No: {req.reg_no}</div>
                            <h3 className="text-xl font-bold text-white">{req.name}</h3>
                        </div>
                        <span className="bg-yellow-500/10 text-yellow-400 text-xs font-bold px-2 py-1 rounded border border-yellow-500/20 animate-pulse">
                            PENDING
                        </span>
                    </div>

                    {/* Plan Details */}
                    <div className="space-y-3 mb-6">
                        <div className="flex items-center justify-between p-3 bg-slate-800/50 rounded-lg border border-slate-700/50">
                            <span className="text-slate-400 text-sm">Plan Type</span>
                            <span className="font-bold text-white">{req.plan_type}</span>
                        </div>
                        <div className="flex items-center justify-between p-3 bg-slate-800/50 rounded-lg border border-slate-700/50">
                            <span className="text-slate-400 text-sm">Payment Ref</span>
                            <span className="font-mono text-xs text-slate-300 bg-slate-700 px-2 py-1 rounded">{req.payment_ref}</span>
                        </div>
                        <div className="flex items-center justify-between p-3 bg-green-900/20 rounded-lg border border-green-500/30">
                            <span className="text-green-400 text-sm font-bold">Amount Received</span>
                            <span className="font-bold text-green-400 text-lg">₹ {req.amount}</span>
                        </div>
                    </div>

                    {/* Action Button */}
                    <button 
                        onClick={() => approve(req.id)}
                        className="w-full bg-gradient-to-r from-blue-600 to-blue-500 text-white font-bold py-3 rounded-lg shadow-lg shadow-blue-900/30 hover:from-blue-500 hover:to-blue-400 hover:scale-[1.02] transition-all active:scale-95 flex items-center justify-center gap-2"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                        Verify & Approve
                    </button>
                    
                    <div className="mt-3 text-center">
                        <p className="text-xs text-slate-500">Requested on: {req.request_date}</p>
                    </div>

                </div>
            ))}
        </div>

      </div>
    </div>
  );
}