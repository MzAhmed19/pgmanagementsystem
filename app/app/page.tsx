import Link from "next/link";
import { ArrowRight, Users, CreditCard, Wrench } from "lucide-react";

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-64px)] p-8 bg-gradient-to-b from-slate-50 to-slate-100">
      <div className="text-center max-w-2xl space-y-6">
        <h1 className="text-5xl font-extrabold tracking-tight text-slate-900 sm:text-6xl">
          PG Management <span className="text-blue-600">Simplified</span>
        </h1>
        <p className="text-lg text-slate-600 leading-relaxed">
          Manage tenants, calculate rent dynamically based on attendance, and resolve maintenance issues with AI assistance.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full mt-10">
          <Link href="/tenants" className="group p-6 bg-white rounded-xl shadow-sm hover:shadow-md transition-all border border-slate-200">
            <div className="h-10 w-10 bg-blue-100 rounded-lg flex items-center justify-center mb-4 text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
              <Users size={20} />
            </div>
            <h3 className="font-semibold text-slate-900">Tenant Manager</h3>
            <p className="text-sm text-slate-500 mt-2">Onboard and manage tenant profiles.</p>
          </Link>

          <Link href="/attendance" className="group p-6 bg-white rounded-xl shadow-sm hover:shadow-md transition-all border border-slate-200">
            <div className="h-10 w-10 bg-green-100 rounded-lg flex items-center justify-center mb-4 text-green-600 group-hover:bg-green-600 group-hover:text-white transition-colors">
              <CreditCard size={20} />
            </div>
            <h3 className="font-semibold text-slate-900">Rent & Attendance</h3>
            <p className="text-sm text-slate-500 mt-2">Dynamic rent calculation based on stay duration.</p>
          </Link>

          <Link href="/maintenance" className="group p-6 bg-white rounded-xl shadow-sm hover:shadow-md transition-all border border-slate-200">
            <div className="h-10 w-10 bg-purple-100 rounded-lg flex items-center justify-center mb-4 text-purple-600 group-hover:bg-purple-600 group-hover:text-white transition-colors">
              <Wrench size={20} />
            </div>
            <h3 className="font-semibold text-slate-900">Maintenance AI</h3>
            <p className="text-sm text-slate-500 mt-2">Analyze issues and get AI repair plans.</p>
          </Link>
        </div>

        <div className="mt-12">
          <Link href="/dashboard" className="inline-flex items-center px-6 py-3 text-sm font-medium text-white bg-slate-900 rounded-full hover:bg-slate-800 transition-colors">
            Go to Dashboard <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
