
import Link from 'next/link';

export default function Navbar() {
    return (
        <nav className="bg-slate-900 text-white p-4 shadow-md">
            <div className="container mx-auto flex justify-between items-center">
                <Link href="/" className="text-xl font-bold tracking-tight">
                    PG Manager
                </Link>
                <div className="space-x-4 text-sm font-medium">
                    <Link href="/dashboard" className="hover:text-slate-300">Dashboard</Link>
                    <Link href="/tenants" className="hover:text-slate-300">Tenants</Link>
                    <Link href="/attendance" className="hover:text-slate-300">Attendance & Rent</Link>
                    <Link href="/maintenance" className="hover:text-slate-300">Maintenance</Link>
                    <Link href="/login" className="hover:text-slate-300 ml-4 font-bold text-blue-400">Login/Register</Link>
                </div>
            </div>
        </nav>
    );
}
