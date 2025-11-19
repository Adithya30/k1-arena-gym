"use client";
import { useState, useEffect } from 'react';

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState([]);
  const [formData, setFormData] = useState({
    description: '',
    category: 'Maintenance',
    amount: '',
    date: new Date().toISOString().split('T')[0]
  });

  // Fetch Expenses on load
  useEffect(() => {
    fetchExpenses();
  }, []);

  const fetchExpenses = async () => {
    const res = await fetch('http://127.0.0.1:8000/expenses');
    const data = await res.json();
    setExpenses(data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const payload = {
        ...formData,
        amount: parseFloat(formData.amount)
    };

    const res = await fetch('http://127.0.0.1:8000/create-expense', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });

    if (res.ok) {
        alert("Expense Added");
        setFormData({ ...formData, description: '', amount: '' }); // Reset fields
        fetchExpenses(); // Refresh list
    } else {
        alert("Failed to add expense");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-10 text-black">
      <h1 className="text-3xl font-bold mb-8 text-gray-800">Gym Expenses</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Left Side: Add Expense Form */}
        <div className="bg-white p-6 rounded shadow h-fit">
            <h2 className="text-xl font-bold mb-4 border-b pb-2">Add New Expense</h2>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div>
                    <label className="block text-sm font-bold">Description</label>
                    <input type="text" required className="w-full p-2 border rounded" 
                        value={formData.description}
                        onChange={(e) => setFormData({...formData, description: e.target.value})}
                        placeholder="e.g. Bought Cleaning Liquid"
                    />
                </div>

                <div>
                    <label className="block text-sm font-bold">Category</label>
                    <select className="w-full p-2 border rounded"
                        value={formData.category}
                        onChange={(e) => setFormData({...formData, category: e.target.value})}
                    >
                        <option>Maintenance</option>
                        <option>Electricity/Water</option>
                        <option>Rent</option>
                        <option>Equipment Repair</option>
                        <option>Salary</option>
                        <option>Others</option>
                    </select>
                </div>

                <div>
                    <label className="block text-sm font-bold">Amount</label>
                    <input type="number" required className="w-full p-2 border rounded" 
                        value={formData.amount}
                        onChange={(e) => setFormData({...formData, amount: e.target.value})}
                    />
                </div>

                <div>
                    <label className="block text-sm font-bold">Date</label>
                    <input type="date" required className="w-full p-2 border rounded" 
                        value={formData.date}
                        onChange={(e) => setFormData({...formData, date: e.target.value})}
                    />
                </div>

                <button type="submit" className="bg-red-600 text-white font-bold p-3 rounded hover:bg-red-700">
                    Save Expense
                </button>
            </form>
        </div>

        {/* Right Side: Expense List */}
        <div className="md:col-span-2 bg-white p-6 rounded shadow">
            <h2 className="text-xl font-bold mb-4 border-b pb-2">Recent Expenses</h2>
            <div className="overflow-auto max-h-[500px]">
                <table className="min-w-full">
                    <thead className="bg-gray-100">
                        <tr>
                            <th className="p-3 text-left">Date</th>
                            <th className="p-3 text-left">Description</th>
                            <th className="p-3 text-left">Category</th>
                            <th className="p-3 text-left">Amount</th>
                        </tr>
                    </thead>
                    <tbody>
                        {expenses.map((exp) => (
                            <tr key={exp.id} className="border-b hover:bg-gray-50">
                                <td className="p-3">{exp.date}</td>
                                <td className="p-3">{exp.description}</td>
                                <td className="p-3">
                                    <span className="bg-gray-200 text-xs px-2 py-1 rounded">{exp.category}</span>
                                </td>
                                <td className="p-3 font-bold text-red-600">-{exp.amount}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>

      </div>
    </div>
  );
}