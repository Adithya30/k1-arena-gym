"use client";
import { useState, useEffect } from 'react';

export default function AttendancePage() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Auto-refresh every 5 seconds
  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    try {
      const res = await fetch('http://127.0.0.1:8000/attendance-today');
      if (res.ok) {
        const data = await res.json();
        // Sort by Entry time (newest on top)
        const sorted = data.sort((a: any, b: any) => {
            const timeA = new Date(a.entry_time).getTime();
            const timeB = new Date(b.entry_time).getTime();
            return timeB - timeA;
        });
        setLogs(sorted);
      }
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  // Helper to format time nicely
  const formatTime = (isoString: string) => {
    if (!isoString) return "-- : --";
    return new Date(isoString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="min-h-screen bg-gray-100 p-10 text-black">
      <div className="max-w-5xl mx-auto">
        <div className="flex justify-between items-center mb-6">
            <h1 className="text-3xl font-bold text-gray-800">Live Attendance Monitor</h1>
            <div className="flex gap-3">
                 <div className="bg-green-100 text-green-800 px-4 py-2 rounded font-bold">
                    Active Now: {logs.filter(l => !l.exit_time).length}
                </div>
                <div className="bg-blue-100 text-blue-800 px-4 py-2 rounded font-bold">
                    Total Entries: {logs.length}
                </div>
            </div>
        </div>
        
        <div className="bg-white shadow-md rounded-lg overflow-hidden">
          <table className="min-w-full leading-normal">
            <thead>
              <tr className="bg-slate-800 text-white">
                <th className="px-5 py-3 text-left">Name</th>
                <th className="px-5 py-3 text-left">Reg No</th>
                <th className="px-5 py-3 text-left">Entry Time</th>
                <th className="px-5 py-3 text-left">Exit Time</th>
                <th className="px-5 py-3 text-left">Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={5} className="text-center py-4">Loading live feed...</td></tr>
              ) : logs.length === 0 ? (
                 <tr><td colSpan={5} className="text-center py-4 text-gray-500">No entries yet today.</td></tr>
              ) : (
                logs.map((log, index) => (
                  <tr key={index} className="border-b hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-4 font-bold text-lg">{log.name}</td>
                    <td className="px-5 py-4 text-gray-600">{log.reg_no}</td>
                    
                    {/* Entry Time (Green) */}
                    <td className="px-5 py-4 font-mono text-green-700 font-bold">
                        {formatTime(log.entry_time)}
                    </td>
                    
                    {/* Exit Time (Red) */}
                    <td className="px-5 py-4 font-mono text-red-700 font-bold">
                        {formatTime(log.exit_time)}
                    </td>

                    {/* Dynamic Status Badge */}
                    <td className="px-5 py-4">
                        {log.exit_time ? (
                            <span className="bg-gray-200 text-gray-600 px-2 py-1 rounded text-sm font-bold">
                                Checked Out
                            </span>
                        ) : (
                            <span className="bg-green-200 text-green-800 px-2 py-1 rounded text-sm font-bold animate-pulse">
                                Currently In Gym
                            </span>
                        )}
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