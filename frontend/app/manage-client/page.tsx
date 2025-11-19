"use client";
import { useState } from 'react';

export default function ManageClientPage() {
  const [regNo, setRegNo] = useState('');
  const [client, setClient] = useState<any>(null);

  const findClient = async () => {
    const res = await fetch(`http://127.0.0.1:8000/client/${regNo}`);
    if(res.ok) setClient(await res.json());
    else alert("Client not found");
  };

  const updateDates = async () => {
    await fetch('http://127.0.0.1:8000/admin/update-dates', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
            reg_no: client.reg_no,
            new_start_date: client.joined_date,
            new_expiry_date: client.status_expiry_date
        })
    });
    alert("Dates Updated!");
  };

  const toggleHold = async () => {
    const action = client.status === "On Hold" ? "RESUME" : "HOLD";
    const res = await fetch('http://127.0.0.1:8000/admin/toggle-hold', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({ reg_no: client.reg_no, action })
    });
    const data = await res.json();
    alert(data.message);
    findClient(); // Refresh
  };

  return (
    <div className="min-h-screen bg-gray-100 p-10 text-black">
      <div className="max-w-2xl mx-auto bg-white p-8 rounded shadow">
        <h1 className="text-2xl font-bold mb-4">Manage Client Membership</h1>
        
        {/* Search */}
        <div className="flex gap-2 mb-6">
            <input type="text" placeholder="Reg No" className="border p-2 w-full rounded" 
                onChange={e => setRegNo(e.target.value)} />
            <button onClick={findClient} className="bg-blue-600 text-white px-4 rounded">Find</button>
        </div>

        {client && (
            <div className="space-y-6">
                <div className="p-4 bg-blue-50 rounded">
                    <h2 className="font-bold text-xl">{client.name}</h2>
                    <p>Status: <span className="font-bold">{client.status}</span></p>
                </div>

                {/* Emergency Hold Section */}
                <div className="border-t pt-4">
                    <h3 className="font-bold mb-2">Emergency Hold</h3>
                    <p className="text-sm text-gray-600 mb-2">
                        {client.status === "On Hold" 
                            ? "Client is currently ON HOLD. Click Resume to calculate missed days and extend validity." 
                            : "Pause membership for emergency. Expiry will be pushed forward when resumed."}
                    </p>
                    <button 
                        onClick={toggleHold}
                        className={`w-full py-2 rounded font-bold text-white ${client.status === "On Hold" ? "bg-green-600" : "bg-orange-600"}`}
                    >
                        {client.status === "On Hold" ? "RESUME MEMBERSHIP" : "PUT ON HOLD"}
                    </button>
                </div>

                {/* Date Management Section */}
                <div className="border-t pt-4">
                    <h3 className="font-bold mb-2">Edit Membership Dates</h3>
                    <div className="grid grid-cols-2 gap-4 mb-4">
                        <div>
                            <label className="block text-sm">Start Date</label>
                            <input type="date" className="border p-2 w-full rounded" 
                                value={client.joined_date}
                                onChange={e => setClient({...client, joined_date: e.target.value})} />
                        </div>
                        <div>
                            <label className="block text-sm">Expiry Date</label>
                            <input type="date" className="border p-2 w-full rounded" 
                                value={client.status_expiry_date}
                                onChange={e => setClient({...client, status_expiry_date: e.target.value})} />
                        </div>
                    </div>
                    <button onClick={updateDates} className="bg-gray-800 text-white px-4 py-2 rounded w-full">
                        Update Dates Manually
                    </button>
                </div>
            </div>
        )}
      </div>
    </div>
  );
}