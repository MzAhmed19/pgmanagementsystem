
'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { MaintenanceIssue, Tenant } from '@/types/database';
import { AlertCircle, PenTool, CheckCircle, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import ReactMarkdown from 'react-markdown'; // Optional: Use if AI returns MD, but we expect JSON

export default function MaintenancePage() {
    const [issues, setIssues] = useState<MaintenanceIssue[]>([]);
    const [tenants, setTenants] = useState<Tenant[]>([]);
    const [loading, setLoading] = useState(true);
    const [analyzing, setAnalyzing] = useState(false);

    // Form State
    const [formData, setFormData] = useState({
        tenant_id: '',
        title: '',
        description: '',
        priority: 'medium'
    });

    useEffect(() => {
        async function fetchData() {
            setLoading(true);
            const { data: issueData } = await supabase.from('maintenance_issues').select('*, tenant:tenants(full_name)').order('reported_at', { ascending: false });
            const { data: tenantData } = await supabase.from('tenants').select('id, full_name, room_number').eq('status', 'ACTIVE');

            if (issueData) setIssues(issueData as any);
            if (tenantData) setTenants(tenantData as Tenant[]);
            setLoading(false);
        }
        fetchData();
    }, []);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setAnalyzing(true);

        try {
            // 1. Call OpenAI Edge Function to Analyze
            // Note: In local dev, supabase functions serve at localhost:54321/functions/v1/
            // In prod, it's automatic. We use the supabase-js client invoke if possible, or fetch.

            const { data: aiAnalysis, error: aiError } = await supabase.functions.invoke('analyze-maintenance-issue', {
                body: { issue_type: formData.title, description: formData.description }
            });

            if (aiError) throw aiError;

            // 2. Save to Database with AI requirements
            const { error: dbError } = await supabase.from('maintenance_issues').insert({
                tenant_id: parseInt(formData.tenant_id),
                title: formData.title,
                description: formData.description,
                priority: formData.priority,
                status: 'open',
                ai_requirements: aiAnalysis // Store the JSON directly
            });

            if (dbError) throw dbError;

            alert('Issue Reported & Analyzed!');
            setFormData({ tenant_id: '', title: '', description: '', priority: 'medium' });
            // Refresh list
            const { data } = await supabase.from('maintenance_issues').select('*, tenant:tenants(full_name)').order('reported_at', { ascending: false });
            if (data) setIssues(data as any);

        } catch (err: any) {
            alert('Error: ' + err.message);
        } finally {
            setAnalyzing(false);
        }
    }

    return (
        <div className="container mx-auto p-8 max-w-6xl">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold">Maintenance Dashboard</h1>
                <div className="bg-slate-100 px-4 py-2 rounded-lg text-sm text-slate-600">
                    <span className="font-bold">AI Status:</span> Active & Ready
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* Report Issue Form */}
                <div className="lg:col-span-1">
                    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm sticky top-8">
                        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                            <PenTool size={18} /> Report New Issue
                        </h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Tenant</label>
                                <select
                                    className="w-full border p-2 rounded bg-slate-50"
                                    value={formData.tenant_id}
                                    onChange={e => setFormData({ ...formData, tenant_id: e.target.value })}
                                    required
                                >
                                    <option value="">Select Tenant...</option>
                                    {tenants.map(t => <option key={t.id} value={t.id}>{t.full_name} ({t.room_number})</option>)}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Issue Type (Title)</label>
                                <input
                                    className="w-full border p-2 rounded"
                                    placeholder="e.g. Leaking Tap, Wifi Down"
                                    value={formData.title}
                                    onChange={e => setFormData({ ...formData, title: e.target.value })}
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                                <textarea
                                    className="w-full border p-2 rounded h-24"
                                    placeholder="Describe details..."
                                    value={formData.description}
                                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Priority</label>
                                <select
                                    className="w-full border p-2 rounded bg-slate-50"
                                    value={formData.priority}
                                    onChange={e => setFormData({ ...formData, priority: e.target.value })}
                                >
                                    <option value="low">Low</option>
                                    <option value="medium">Medium</option>
                                    <option value="high">High</option>
                                    <option value="critical">Critical</option>
                                </select>
                            </div>

                            <button
                                type="submit"
                                disabled={analyzing}
                                className="w-full bg-slate-900 text-white py-2 rounded-lg hover:bg-slate-800 disabled:opacity-70 flex items-center justify-center gap-2"
                            >
                                {analyzing ? <Loader2 className="animate-spin" size={18} /> : 'Analyze & Report'}
                            </button>
                        </form>
                    </div>
                </div>

                {/* Issue Feed */}
                <div className="lg:col-span-2 space-y-6">
                    {loading ? <p className="text-center text-slate-500">Loading issues...</p> :
                        issues.length === 0 ? <p className="text-center text-slate-500">No maintenance issues reported.</p> :
                            issues.map(issue => (
                                <div key={issue.id} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm transition-all hover:shadow-md">
                                    <div className="flex justify-between items-start mb-4">
                                        <div>
                                            <h3 className="text-xl font-bold text-slate-900">{issue.title}</h3>
                                            <p className="text-sm text-slate-500">Reported by <span className="font-medium text-blue-600">{(issue as any).tenant?.full_name || 'Unknown'}</span> • {new Date(issue.reported_at).toLocaleDateString()}</p>
                                        </div>
                                        <span className={cn(
                                            "px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider",
                                            issue.priority === 'critical' ? "bg-red-100 text-red-700" :
                                                issue.priority === 'high' ? "bg-orange-100 text-orange-700" :
                                                    "bg-blue-50 text-blue-700"
                                        )}>
                                            {issue.priority}
                                        </span>
                                    </div>

                                    <div className="mb-6 text-slate-700 bg-slate-50 p-3 rounded-lg text-sm">
                                        "{issue.description}"
                                    </div>

                                    {/* AI Analysis Section */}
                                    {issue.ai_requirements && (
                                        <div className="bg-gradient-to-br from-purple-50 to-indigo-50 border border-purple-100 rounded-lg p-5">
                                            <h4 className="text-sm font-bold text-purple-900 mb-3 flex items-center gap-2">
                                                <span className="bg-purple-200 p-1 rounded">✨ AI Analysis</span>
                                            </h4>

                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                                                {/* Tasks */}
                                                <div>
                                                    <p className="font-semibold text-purple-800 mb-1">Recommended Tasks:</p>
                                                    <ul className="list-disc pl-4 space-y-1 text-slate-700">
                                                        {issue.ai_requirements.tasks?.map((task: string, i: number) => (
                                                            <li key={i}>{task}</li>
                                                        ))}
                                                    </ul>
                                                </div>

                                                {/* Tools & Safety */}
                                                <div>
                                                    <p className="font-semibold text-purple-800 mb-1">Tools Required:</p>
                                                    <div className="flex flex-wrap gap-1 mb-3">
                                                        {issue.ai_requirements.tools_required?.map((tool: string, i: number) => (
                                                            <span key={i} className="bg-white border px-2 py-0.5 rounded text-xs text-slate-600">{tool}</span>
                                                        ))}
                                                    </div>

                                                    <p className="font-semibold text-purple-800 mb-1">Estimated Time:</p>
                                                    <p className="text-slate-700 font-medium">{issue.ai_requirements.estimated_time_hours} Hours</p>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))}
                </div>

            </div>
        </div>
    );
}
