"use client";
import { useState } from 'react';

export default function StatementPage() {
  const [dates, setDates] = useState({
    start_date: '',
    end_date: ''
  });

  const handleDownload = async () => {
    if (!dates.start_date || !dates.end_date) {
        alert("Please select both dates");
        return;
    }

    try {
        const res = await fetch('http://127.0.0.1:8000/export-statement', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(dates)
        });

        if (res.ok) {
            // Convert response to Blob (File) and download
            const blob = await res.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `Statement_${dates.start_date}_to_${dates.end_date}.xlsx`;
            document.body.appendChild(a);
            a.click();
            a.remove();
        } else {
            alert("No data found or Error generating file");
        }
    } catch (err) {
        console.error(err);
        alert("Error connecting to server");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-10 flex justify-center items-center text-black">
        <div className="bg-white p-8 rounded shadow-lg w-full max-w-md text-center">
            <h1 className="text-2xl font-bold mb-6">Download Account Statement</h1>
            
            <div className="mb-4 text-left">
                <label className="block font-bold mb-1">From Date</label>
                <input type="date" className="w-full p-2 border rounded"
                    onChange={(e) => setDates({...dates, start_date: e.target.value})}
                />
            </div>

            <div className="mb-6 text-left">
                <label className="block font-bold mb-1">To Date</label>
                <input type="date" className="w-full p-2 border rounded"
                    onChange={(e) => setDates({...dates, end_date: e.target.value})}
                />
            </div>

            <button onClick={handleDownload} className="bg-green-600 text-white w-full py-3 rounded font-bold hover:bg-green-700">
                Download Excel
            </button>
        </div>
    </div>
  );
}