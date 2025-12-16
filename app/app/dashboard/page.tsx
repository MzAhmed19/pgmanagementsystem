
'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Loader2, Users, AlertTriangle, IndianRupee } from 'lucide-react';

export default function DashboardPage() {
    const [stats, setStats] = useState({
        totalTenants: 0,
        openIssues: 0,
        totalRentCollected: 0,
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchStats() {
            // 1. Tenants Count
            const { count: tenantCount } = await supabase
                .from('tenants')
                .select('*', { count: 'exact', head: true })
                .eq('status', 'ACTIVE');

            // 2. Open Issues
            const { count: issueCount } = await supabase
                .from('maintenance_issues')
                .select('*', { count: 'exact', head: true })
                .eq('status', 'open');

            // 3. Rent Collected (Simple Sum)
            // Note: Supabase doesn't do 'sum' easily in client without valid functions or fetching all.
            // For scalability, use an RPC or edge function. Here, we fetch last 100 payments for a quick demo sum.
            const { data: payments } = await supabase
                .from('rent_payments')
                .select('amount_paid')
                .limit(100);

            const totalRent = payments?.reduce((acc, curr) => acc + curr.amount_paid, 0) || 0;

            setStats({
                totalTenants: tenantCount || 0,
                openIssues: issueCount || 0,
                totalRentCollected: totalRent,
            });
            setLoading(false);
        }

        fetchStats();
    }, []);

    if (loading) return <div className="flex h-96 items-center justify-center"><Loader2 className="animate-spin text-blue-600" size={32} /></div>;

    return (
        <div className="container mx-auto p-8">
            <h1 className="text-3xl font-bold mb-8">Dashboard</h1>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Card 1: Tenants */}
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
                    <div>
                        <p className="text-sm font-medium text-slate-500">Active Tenants</p>
                        <p className="text-4xl font-bold text-slate-900 mt-2">{stats.totalTenants}</p>
                    </div>
                    <div className="h-12 w-12 bg-blue-100 rounded-full flex items-center justify-center text-blue-600">
                        <Users size={24} />
                    </div>
                </div>

                {/* Card 2: Revenue */}
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
                    <div>
                        <p className="text-sm font-medium text-slate-500">Recent Rent Collected</p>
                        <p className="text-4xl font-bold text-slate-900 mt-2">₹{stats.totalRentCollected.toLocaleString()}</p>
                    </div>
                    <div className="h-12 w-12 bg-green-100 rounded-full flex items-center justify-center text-green-600">
                        <IndianRupee size={24} />
                    </div>
                </div>

                {/* Card 3: Issues */}
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
                    <div>
                        <p className="text-sm font-medium text-slate-500">Open Issues</p>
                        <p className="text-4xl font-bold text-slate-900 mt-2">{stats.openIssues}</p>
                    </div>
                    <div className="h-12 w-12 bg-red-100 rounded-full flex items-center justify-center text-red-600">
                        <AlertTriangle size={24} />
                    </div>
                </div>
            </div>

            <div className="mt-12 bg-blue-50 p-6 rounded-lg border border-blue-100">
                <h3 className="text-lg font-semibold text-blue-900">Quick Actions</h3>
                <div className="flex gap-4 mt-4">
                    <a href="/attendance" className="bg-white text-blue-600 px-4 py-2 rounded-md font-medium shadow-sm hover:bg-slate-50">Calculate Rent</a>
                    <a href="/tenants" className="bg-white text-blue-600 px-4 py-2 rounded-md font-medium shadow-sm hover:bg-slate-50">Add Tenant</a>
                </div>
            </div>
        </div>
    );
}
