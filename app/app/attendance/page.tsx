
'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Tenant } from '@/types/database';
import { Calendar, Calculator, Check, ArrowRight } from 'lucide-react';
import { formatDate } from '@/lib/utils';

export default function AttendancePage() {
    const [tenants, setTenants] = useState<Tenant[]>([]);
    const [selectedTenant, setSelectedTenant] = useState<string>('');

    // Rent Calculation State
    const [dates, setDates] = useState({ start: '', end: '' });
    const [calculatedRent, setCalculatedRent] = useState<number | null>(null);
    const [processing, setProcessing] = useState(false);
    const [recordId, setRecordId] = useState<number | null>(null); // To prevent double payment

    useEffect(() => {
        async function fetchTenants() {
            const { data } = await supabase.from('tenants').select('*').eq('status', 'ACTIVE');
            if (data) setTenants(data as Tenant[]);
        }
        fetchTenants();
    }, []);

    async function handleCalculate() {
        if (!selectedTenant || !dates.start || !dates.end) return;
        setProcessing(true);
        setCalculatedRent(null); // Reset

        // 1. Validate dates locally (also handled by DB)
        if (new Date(dates.end) < new Date(dates.start)) {
            alert("End date cannot be before start date");
            setProcessing(false);
            return;
        }

        // 2. Call RPC to calculate rent
        // Note: ensure management_id is correct. 
        // For demo we use ID 1, or we fetch it from the selected tenant if we joined tables.
        // Let's assume tenant -> management_id is available.
        const tenant = tenants.find(t => t.id.toString() === selectedTenant);
        if (!tenant) return;

        const { data: rentAmount, error } = await supabase
            .rpc('calculate_rent', {
                p_management_id: tenant.management_id, // Ensure this exists in your tenant object
                p_start_date: dates.start,
                p_end_date: dates.end
            });

        if (error) {
            console.error(error);
            alert('Error calculating rent: ' + error.message);
        } else {
            setCalculatedRent(rentAmount);
        }
        setProcessing(false);
    }

    async function handleConfirmPayment() {
        if (!calculatedRent || !selectedTenant) return;
        setProcessing(true);

        const monthYear = dates.start.slice(0, 7); // YYYY-MM

        // 1. Create Attendance Record
        const { data: attendance, error: attError } = await supabase
            .from('attendance')
            .insert({
                tenant_id: parseInt(selectedTenant),
                month_year: monthYear,
                start_date: dates.start,
                end_date: dates.end
            })
            .select()
            .single();

        if (attError) {
            alert('Error creating attendance (Already exists for this month?): ' + attError.message);
            setProcessing(false);
            return;
        }

        // 2. Create Payment Record
        const { error: payError } = await supabase
            .from('rent_payments')
            .insert({
                tenant_id: parseInt(selectedTenant),
                attendance_id: attendance.id,
                month_year: monthYear,
                amount_paid: calculatedRent,
                status: 'COMPLETED'
            });

        if (payError) {
            alert('Error recording payment: ' + payError.message);
        } else {
            alert('Payment Recorded Successfully!');
            setCalculatedRent(null);
            setDates({ start: '', end: '' });
            setSelectedTenant('');
        }

        setProcessing(false);
    }

    return (
        <div className="container mx-auto p-8 max-w-4xl">
            <h1 className="text-3xl font-bold mb-8">Rent Calculator & Attendance</h1>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Left: Input Form */}
                <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm">
                    <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
                        <Calculator className="text-blue-600" /> Calculate Rent
                    </h2>

                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Select Tenant</label>
                            <select
                                className="w-full border p-2 rounded-lg bg-slate-50"
                                value={selectedTenant}
                                onChange={e => setSelectedTenant(e.target.value)}
                            >
                                <option value="">-- Choose Tenant --</option>
                                {tenants.map(t => (
                                    <option key={t.id} value={t.id}>{t.full_name} (Room: {t.room_number})</option>
                                ))}
                            </select>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Start Date</label>
                                <input
                                    type="date"
                                    className="w-full border p-2 rounded-lg"
                                    value={dates.start}
                                    onChange={e => setDates({ ...dates, start: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">End Date</label>
                                <input
                                    type="date"
                                    className="w-full border p-2 rounded-lg"
                                    value={dates.end}
                                    onChange={e => setDates({ ...dates, end: e.target.value })}
                                />
                            </div>
                        </div>

                        <button
                            onClick={handleCalculate}
                            disabled={processing || !selectedTenant || !dates.start || !dates.end}
                            className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors"
                        >
                            {processing ? 'Processing...' : 'Calculate Rent'}
                        </button>
                    </div>
                </div>

                {/* Right: Result & Confirmation */}
                <div className="bg-slate-50 p-8 rounded-xl border border-slate-200 flex flex-col justify-center items-center text-center">
                    {calculatedRent !== null ? (
                        <div className="animate-in zoom-in duration-300">
                            <p className="text-slate-500 font-medium mb-2">Calculated Rent Amount</p>
                            <div className="text-5xl font-extrabold text-slate-900 mb-2">
                                ₹{calculatedRent.toLocaleString()}
                            </div>
                            <p className="text-sm text-slate-500 mb-8">
                                For {formatDate(dates.start)} to {formatDate(dates.end)}
                            </p>

                            <button
                                onClick={handleConfirmPayment}
                                disabled={processing}
                                className="bg-green-600 text-white px-8 py-3 rounded-full font-bold shadow-lg hover:bg-green-700 flex items-center gap-2 mx-auto"
                            >
                                <Check size={20} /> Confirm & Pay
                            </button>
                        </div>
                    ) : (
                        <div className="text-slate-400">
                            <ArrowRight className="mx-auto mb-4 h-12 w-12 opacity-20" />
                            <p>Select a tenant and date range to verify rent calculation.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
