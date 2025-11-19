"use client";
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function MyProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<any>(null);
  const [attendance, setAttendance] = useState<any[]>([]);
  const [pendingFee, setPendingFee] = useState(0);
  const [daysLeft, setDaysLeft] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const email = typeof window !== 'undefined' ? localStorage.getItem('userEmail') : null;
    if (!email) {
        router.push('/login');
        return;
    }
    fetchData(email);
  }, []);

  const fetchData = async (email: string) => {
    try {
      // 1. Get Profile
      const res = await fetch(`http://127.0.0.1:8000/client-by-email?email=${email}`);
      
      if (res.ok) {
        const data = await res.json();
        setProfile(data);
        
        // 2. Calculate Days Left
        if (data.status_expiry_date) {
            const today = new Date();
            const expiry = new Date(data.status_expiry_date);
            // Calculate difference in time (milliseconds)
            const diffTime = expiry.getTime() - today.getTime();
            // Convert to days
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
            setDaysLeft(diffDays);
        }

        // 3. Get Attendance History
        const attRes = await fetch(`http://127.0.0.1:8000/my-attendance/${data.reg_no}`);
        if (attRes.ok) setAttendance(await attRes.json());

        // 4. Get Pending Payment (NEW)
        const moneyRes = await fetch(`http://127.0.0.1:8000/client-pending/${data.reg_no}`);
        if (moneyRes.ok) {
            const moneyData = await moneyRes.json();
            setPendingFee(moneyData.pending_amount);
        }
      
      } else {
        setError("Profile not found in Gym Database.");
      }
    } catch (err) {
      console.error(err);
      setError("Connection Error.");
    }
    setLoading(false);
  };

  if (loading) return <div className="h-screen flex items-center justify-center bg-slate-900 text-white">Loading...</div>;

  if (error || !profile) return <div className="p-10 text-white bg-slate-900">{error}</div>;

  return (
    <div className="min-h-screen bg-slate-900 text-white p-6 md:p-10">
      <div className="max-w-5xl mx-auto">
        
        {/* Header */}
        <div className="flex justify-between items-center mb-8 border-b border-slate-700 pb-4">
            <div>
                <h1 className="text-3xl font-bold text-blue-400">My Dashboard</h1>
                <p className="text-slate-400">Welcome back, {profile.name}</p>
            </div>
            <button onClick={() => router.push('/login')} className="bg-red-600 px-4 py-2 rounded text-sm font-bold hover:bg-red-700">Logout</button>
        </div>

        {/* INFO CARDS GRID */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            
            {/* 1. Basic Info */}
            <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
                <h2 className="text-slate-400 text-sm uppercase font-bold mb-2">Member Details</h2>
                <div className="text-2xl font-bold">{profile.reg_no}</div>
                <p className="text-blue-400">{profile.category} Plan</p>
            </div>

            {/* 2. Membership Countdown */}
            <div className={`p-6 rounded-xl border ${daysLeft > 5 ? 'bg-green-900/50 border-green-600' : 'bg-red-900/50 border-red-600'}`}>
                <h2 className="text-slate-300 text-sm uppercase font-bold mb-2">Days Left in Gym</h2>
                {daysLeft > 0 ? (
                    <>
                        <div className="text-4xl font-bold">{daysLeft} Days</div>
                        <p className="text-sm opacity-80 mt-1">Expires: {profile.status_expiry_date}</p>
                    </>
                ) : (
                    <>
                        <div className="text-4xl font-bold text-red-400">EXPIRED</div>
                        <p className="text-sm opacity-80 mt-1">Please Renew Immediately</p>
                    </>
                )}
            </div>

            {/* 3. Pending Payment (NEW) */}
            <div className={`p-6 rounded-xl border ${pendingFee > 0 ? 'bg-orange-900/50 border-orange-600' : 'bg-slate-800 border-slate-700'}`}>
                <h2 className="text-slate-300 text-sm uppercase font-bold mb-2">Pending Fees</h2>
                {pendingFee > 0 ? (
                    <>
                        <div className="text-4xl font-bold text-orange-400">₹ {pendingFee}</div>
                        <p className="text-sm opacity-80 mt-1 text-orange-200">Payment Due</p>
                    </>
                ) : (
                    <>
                        <div className="text-4xl font-bold text-green-400">₹ 0</div>
                        <p className="text-sm opacity-80 mt-1 text-green-200">All Cleared</p>
                    </>
                )}
            </div>
        </div>

        {/* --- RENEWAL SECTION --- */}
<div className="bg-slate-800 p-6 rounded-xl border border-slate-700 mb-8">
    <h3 className="text-xl font-bold mb-4">Renew Membership</h3>
    <div className="flex gap-4 flex-wrap">
        <select id="plan" className="p-3 rounded bg-slate-700 border border-slate-600 text-white">
            <option value="1 Month - 1000">1 Month (₹1000)</option>
            <option value="3 Months - 2500">3 Months (₹2500)</option>
            <option value="6 Months - 4500">6 Months (₹4500)</option>
        </select>
        <input id="ref" type="text" placeholder="UPI Transaction Ref ID" className="p-3 rounded bg-slate-700 border border-slate-600 text-white" />
        
        <button 
            onClick={async () => {
                const plan = (document.getElementById('plan') as HTMLSelectElement).value;
                const ref = (document.getElementById('ref') as HTMLInputElement).value;
                const [type, price] = plan.split(' - ');
                
                if(!ref) return alert("Please enter Payment Reference ID");

                const res = await fetch('http://127.0.0.1:8000/request-renewal', {
                    method: 'POST',
                    headers: {'Content-Type': 'application/json'},
                    body: JSON.stringify({
                        reg_no: profile.reg_no,
                        name: profile.name,
                        plan_type: type,
                        amount: parseFloat(price.replace('₹','')),
                        payment_ref: ref,
                        request_date: new Date().toISOString().split('T')[0]
                    })
                });
                if(res.ok) alert("Request Sent! Admin will approve shortly.");
            }}
            className="bg-blue-600 px-6 py-3 rounded font-bold hover:bg-blue-700"
        >
            Submit Renewal Request
        </button>
    </div>
    <p className="text-sm text-slate-400 mt-2">*Send payment to UPI: k1gym@upi and enter the Reference ID above.</p>
</div>

        {/* Attendance History */}
        <h3 className="text-xl font-bold mb-4 text-slate-300">Attendance Log</h3>
        <div className="bg-slate-800 rounded-lg overflow-hidden shadow-lg">
            <table className="min-w-full">
                <thead className="bg-slate-700">
                    <tr>
                        <th className="p-4 text-left text-slate-300">Date</th>
                        <th className="p-4 text-left text-slate-300">Entry Time</th>
                        <th className="p-4 text-left text-slate-300">Exit Time</th>
                    </tr>
                </thead>
                <tbody>
                    {attendance.length === 0 ? (
                        <tr><td colSpan={3} className="p-6 text-center text-slate-500">No attendance records found yet.</td></tr>
                    ) : attendance.map((log, i) => (
                        <tr key={i} className="border-b border-slate-700 hover:bg-slate-700/50 transition">
                            <td className="p-4 font-mono">{log.date}</td>
                            <td className="p-4 text-green-400 font-bold">
                                {log.entry_time ? new Date(log.entry_time).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'}) : '-'}
                            </td>
                            <td className="p-4 text-red-400 font-bold">
                                {log.exit_time ? new Date(log.exit_time).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'}) : 'Active'}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>

      </div>
    </div>
  );
}