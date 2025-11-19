"use client";
import { useState } from 'react';
import Navbar from '../../components/Navbar';


export default function BillingPage() {


  const [regNo, setRegNo] = useState('');
  const [clientData, setClientData] = useState(null); // Stores fetched client
  const [payment, setPayment] = useState({
    description: '1 Month Membership',
    net_amount: '',
    paid_amount: '',
    duration_months: 1,
    bill_date: new Date().toISOString().split('T')[0] // Today's date
  });
  const [message, setMessage] = useState('');

  // 1. Function to Find Client by Reg No
  const fetchClient = async () => {
    try {
      const res = await fetch(`http://127.0.0.1:8000/client/${regNo}`);
      if (res.ok) {
        const data = await res.json();
        setClientData(data);
        setMessage('');
      } else {
        setClientData(null);
        setMessage('Client not found');
      }
    } catch (err) {
      setMessage('Error connecting to server');
    }
  };

  // 2. Handle Payment Submission
  const handlePayment = async (e) => {
    e.preventDefault();
    if (!clientData) return;

    const balance = parseFloat(payment.net_amount) - parseFloat(payment.paid_amount);

    const payload = {
      reg_no: clientData.reg_no,
      client_name: clientData.name,
      mobile_number: clientData.mobile_number,
      description: payment.description,
      bill_date: payment.bill_date,
      net_amount: parseFloat(payment.net_amount),
      paid_amount: parseFloat(payment.paid_amount),
      balance_amount: balance,
      duration_months: parseInt(payment.duration_months)
    };

    const res = await fetch('http://127.0.0.1:8000/create-transaction', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });

    if (res.ok) {
        const data = await res.json();
        setMessage(`Success! Invoice: ${data.invoice_no}. Valid till: ${data.new_expiry}`);
        // Optional: Reset form
    } else {
        setMessage('Payment Failed');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-10 text-black">
      <div className="max-w-2xl mx-auto bg-white p-8 rounded shadow">
        <h1 className="text-2xl font-bold mb-6">New Payment / Renewal</h1>
        <Navbar title="Billing & Renewal" />
        {/* Step 1: Search Client */}
        <div className="flex gap-4 mb-6">
          <input 
            type="text" 
            placeholder="Enter Reg No (e.g. K1-101)" 
            className="flex-1 p-2 border rounded"
            value={regNo}
            onChange={(e) => setRegNo(e.target.value)}
          />
          <button onClick={fetchClient} className="bg-gray-800 text-white px-4 rounded">
            Find
          </button>
        </div>

        {/* Step 2: Show Client Info if found */}
        {clientData && (
          <div className="bg-blue-50 p-4 rounded mb-6 border border-blue-200">
            <p><strong>Name:</strong> {clientData.name}</p>
            <p><strong>Mobile:</strong> {clientData.mobile_number}</p>
            <p><strong>Current Status:</strong> {clientData.status}</p>
          </div>
        )}

        {/* Success Message & WhatsApp Button */}
{message && (
  <div className={`mb-4 p-3 rounded ${message.includes('Success') ? 'bg-green-100 border border-green-400' : 'bg-red-100 border border-red-400'}`}>
    <p className="font-bold text-gray-800">{message}</p>
    
    {/* Show WhatsApp Button only if payment was successful */}
    {message.includes('Success') && clientData && (
      <a 
        href={`https://wa.me/91${clientData.mobile_number}?text=Dear ${clientData.name}, your payment of Rs.${payment.paid_amount} for ${payment.description} at K1 Arena is successful. Thank you!`}
        target="_blank"
        className="inline-block mt-2 bg-green-500 text-white px-4 py-2 rounded font-bold hover:bg-green-600 flex items-center gap-2 w-fit"
      >
        <span>💬 Send WhatsApp Receipt</span>
      </a>
    )}
  </div>
)}

        {/* Step 3: Payment Form */}
        {clientData && (
          <form onSubmit={handlePayment} className="grid grid-cols-1 gap-4">
            
            <div>
                <label className="block text-sm font-bold">Description</label>
                <select 
                    className="w-full p-2 border rounded"
                    value={payment.description}
                    onChange={(e) => setPayment({...payment, description: e.target.value})}
                >
                    <option>1 Month Membership</option>
                    <option>3 Months Membership</option>
                    <option>6 Months Membership</option>
                    <option>1 Year Membership</option>
                    <option>Personal Training Fee</option>
                </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-bold">Amount (Total)</label>
                    <input type="number" className="w-full p-2 border rounded" required
                        onChange={(e) => setPayment({...payment, net_amount: e.target.value})} />
                </div>
                <div>
                    <label className="block text-sm font-bold">Paid Now</label>
                    <input type="number" className="w-full p-2 border rounded" required
                        onChange={(e) => setPayment({...payment, paid_amount: e.target.value})} />
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-bold">Extend Validity (Months)</label>
                    <input type="number" className="w-full p-2 border rounded" value={payment.duration_months}
                        onChange={(e) => setPayment({...payment, duration_months: e.target.value})} />
                </div>
                <div>
                    <label className="block text-sm font-bold">Bill Date</label>
                    <input type="date" className="w-full p-2 border rounded" value={payment.bill_date}
                         onChange={(e) => setPayment({...payment, bill_date: e.target.value})} />
                </div>
            </div>

            <button type="submit" className="bg-green-600 text-white p-3 rounded font-bold mt-4 hover:bg-green-700">
                Confirm Payment
            </button>

          </form>
        )}

      </div>
    </div>
  );
}