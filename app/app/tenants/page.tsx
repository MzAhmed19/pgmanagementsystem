
'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Tenant } from '@/types/database';
import { Plus, Search, Trash2 } from 'lucide-react';
import { cn, formatDate } from '@/lib/utils'; // Assuming you have these

export default function TenantsPage() {
    const [tenants, setTenants] = useState<Tenant[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);

    // Form State
    const [formData, setFormData] = useState({
        full_name: '',
        contact_number: '',
        room_number: '',
        management_id: 1 // Default to 1 for this demo, in real app get from auth
    });

    async function fetchTenants() {
        setLoading(true);
        const { data, error } = await supabase
            .from('tenants')
            .select('*')
            .order('created_at', { ascending: false });

        if (data) setTenants(data as Tenant[]); // Type assertion if needed or generated types
        setLoading(false);
    }

    useEffect(() => {
        fetchTenants();
    }, []);

    async function handleAddTenant(e: React.FormEvent) {
        e.preventDefault();
        const { error } = await supabase.from('tenants').insert([formData]);

        if (error) {
            alert('Error adding tenant: ' + error.message);
        } else {
            setShowForm(false);
            setFormData({ full_name: '', contact_number: '', room_number: '', management_id: 1 });
            fetchTenants();
        }
    }

    async function handleDelete(id: number) {
        if (!confirm('Are you sure? This will delete all history for this tenant.')) return;

        const { error } = await supabase.from('tenants').delete().eq('id', id);
        if (!error) fetchTenants();
    }

    return (
        <div className="container mx-auto p-8 max-w-5xl">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold">Tenant Management</h1>
                <button
                    onClick={() => setShowForm(!showForm)}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700"
                >
                    <Plus size={18} /> Add Tenant
                </button>
            </div>

            {/* Add Tenant Form */}
            {showForm && (
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm mb-8 animate-in slide-in-from-top-4">
                    <h2 className="text-lg font-semibold mb-4">New Tenant Details</h2>
                    <form onSubmit={handleAddTenant} className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <input
                            placeholder="Full Name"
                            className="border p-2 rounded"
                            value={formData.full_name}
                            onChange={e => setFormData({ ...formData, full_name: e.target.value })}
                            required
                        />
                        <input
                            placeholder="Contact Number"
                            className="border p-2 rounded"
                            value={formData.contact_number}
                            onChange={e => setFormData({ ...formData, contact_number: e.target.value })}
                            required
                        />
                        <input
                            placeholder="Room Number"
                            className="border p-2 rounded"
                            value={formData.room_number}
                            onChange={e => setFormData({ ...formData, room_number: e.target.value })}
                            required
                        />
                        <div className="md:col-span-3 flex justify-end gap-2 mt-2">
                            <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-slate-600">Cancel</button>
                            <button type="submit" className="bg-slate-900 text-white px-6 py-2 rounded">Save Tenant</button>
                        </div>
                    </form>
                </div>
            )}

            {/* Tenant List */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-slate-50 border-b border-slate-200">
                        <tr>
                            <th className="p-4 font-medium text-slate-600">Name</th>
                            <th className="p-4 font-medium text-slate-600">Room</th>
                            <th className="p-4 font-medium text-slate-600">Contact</th>
                            <th className="p-4 font-medium text-slate-600">Status</th>
                            <th className="p-4 font-medium text-slate-600 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr><td colSpan={5} className="p-8 text-center text-slate-500">Loading tenants...</td></tr>
                        ) : tenants.length === 0 ? (
                            <tr><td colSpan={5} className="p-8 text-center text-slate-500">No tenants found. Add one to get started.</td></tr>
                        ) : (
                            tenants.map(tenant => (
                                <tr key={tenant.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50">
                                    <td className="p-4 font-medium">{tenant.full_name}</td>
                                    <td className="p-4"><span className="bg-slate-100 px-2 py-1 rounded text-sm">{tenant.room_number}</span></td>
                                    <td className="p-4 text-slate-600">{tenant.contact_number}</td>
                                    <td className="p-4">
                                        <span className={cn(
                                            "px-2 py-1 rounded-full text-xs font-medium",
                                            tenant.status === 'ACTIVE' ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                                        )}>
                                            {tenant.status}
                                        </span>
                                    </td>
                                    <td className="p-4 text-right">
                                        <button
                                            onClick={() => handleDelete(tenant.id)}
                                            className="text-red-500 hover:bg-red-50 p-2 rounded-full"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
