"use client";
import { useEffect, useState } from 'react';
import { auth } from './firebase'; 
import { onAuthStateChanged } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function Home() {
  const router = useRouter();
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        if (user.email === "admin@k1arena.com") {
          setIsAdmin(true);
        } else {
          router.push('/my-profile');
        }
      } else {
        router.push('/login');
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, [router]);

  if (loading) return <div className="h-screen flex items-center justify-center bg-slate-900 text-blue-500 font-bold animate-pulse">Loading System...</div>;
  if (!isAdmin) return null;

  return (
    <div className="min-h-screen bg-slate-950 text-white p-6 md:p-10">
      <div className="max-w-7xl mx-auto">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-end mb-12 border-b border-slate-800 pb-6">
          <div>
            <h1 className="text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">K1 ARENA</h1>
            <p className="text-xl text-slate-400 mt-2 tracking-wide">Premium Gym Management Console</p>
          </div>
          <div className="text-right mt-4 md:mt-0">
            <div className="flex items-center gap-3 mb-2 justify-end">
                <div className="h-3 w-3 rounded-full bg-green-500 animate-pulse"></div>
                <span className="font-mono text-green-400">SYSTEM ONLINE</span>
            </div>
            <button onClick={() => auth.signOut()} className="text-sm text-slate-500 hover:text-white underline transition">
              Secure Logout
            </button>
          </div>
        </div>

        {/* Grid Menu */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">

          {/* Core Operations */}
          <DashboardCard href="/registration" icon="📝" title="New Registration" desc="Onboard new members" color="blue" />
          <DashboardCard href="/clients" icon="👥" title="Client Database" desc="Search & Manage profiles" color="purple" />
          <DashboardCard href="/attendance" icon="⏱️" title="Live Access" desc="Biometric Gate Monitor" color="teal" />
          <DashboardCard href="/billing" icon="💳" title="Billing Terminal" desc="Collect Fees & Renew" color="green" />

          {/* Financials */}
          <DashboardCard href="/finance" icon="📊" title="Daybook & Due" desc="Daily Income Reports" color="yellow" />
          <DashboardCard href="/expenses" icon="💸" title="Expense Manager" desc="Track Operational Costs" color="red" />
          <DashboardCard href="/statement" icon="📂" title="Data Export" desc="Download Excel Sheets" color="cyan" />
          
          {/* Admin Alerts */}
          <DashboardCard href="/expired" icon="⚠️" title="Expired List" desc="Validity Check" color="orange" />
          
          {/* NEW MODULES */}
          <DashboardCard href="/admin/approvals" icon="✅" title="Renewal Requests" desc="Approve Online Payments" color="emerald" />
          <DashboardCard href="/manage-client" icon="🔧" title="Client Tools" desc="Hold/Resume/Edit Dates" color="pink" />

        </div>

        <div className="mt-16 text-center text-slate-700 text-sm font-mono">
            K1 Arena v1.0 • Admin Restricted Access
        </div>
      </div>
    </div>
  );
}

// Helper Component for cleaner code
function DashboardCard({ href, icon, title, desc, color }: any) {
    const colors: any = {
        blue: "group-hover:border-blue-500 group-hover:text-blue-400",
        purple: "group-hover:border-purple-500 group-hover:text-purple-400",
        green: "group-hover:border-green-500 group-hover:text-green-400",
        yellow: "group-hover:border-yellow-500 group-hover:text-yellow-400",
        red: "group-hover:border-red-500 group-hover:text-red-400",
        orange: "group-hover:border-orange-500 group-hover:text-orange-400",
        cyan: "group-hover:border-cyan-500 group-hover:text-cyan-400",
        teal: "group-hover:border-teal-500 group-hover:text-teal-400",
        emerald: "group-hover:border-emerald-500 group-hover:text-emerald-400",
        pink: "group-hover:border-pink-500 group-hover:text-pink-400",
    };

    return (
        <Link href={href} className={`group block p-6 bg-slate-900/50 rounded-2xl border border-slate-800 transition-all hover:scale-105 hover:shadow-xl ${colors[color]}`}>
            <div className="text-4xl mb-4 bg-slate-800 w-16 h-16 flex items-center justify-center rounded-full shadow-inner">{icon}</div>
            <h3 className="text-xl font-bold text-slate-200 mb-1 transition-colors">{title}</h3>
            <p className="text-sm text-slate-500 group-hover:text-slate-300">{desc}</p>
        </Link>
    );
}