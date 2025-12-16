
export interface Management {
    id: number;
    username: string;
    pg_name: string;
    standard_monthly_rent: number;
}

export interface Tenant {
    id: number;
    management_id: number;
    full_name: string;
    contact_number: string;
    room_number: string;
    status: 'ACTIVE' | 'INACTIVE';
    created_at: string;
}

export interface Attendance {
    id: number;
    tenant_id: number;
    month_year: string;
    start_date: string; // YYYY-MM-DD
    end_date: string; // YYYY-MM-DD
    created_at: string;
}

export interface RentPayment {
    id: number;
    tenant_id: number;
    attendance_id: number;
    month_year: string;
    amount_paid: number;
    payment_date: string;
    status: 'COMPLETED' | 'PENDING';
    created_at: string;
}

export interface MaintenanceIssue {
    id: number;
    tenant_id: number;
    title: string;
    description: string;
    status: 'open' | 'in_progress' | 'resolved' | 'closed';
    priority: 'low' | 'medium' | 'high' | 'critical';
    ai_requirements?: Record<string, any>;
    reported_at: string;
    resolved_at?: string;
    tenant?: Tenant; // Joined
}
