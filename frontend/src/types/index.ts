export interface User {
    id: number;
    email: string;
    role: 'admin' | 'developer' | 'school_admin';
  }
  
  export interface AuthResponse {
    token: string;
    user: User;
  }
  
  export interface DashboardMetrics {
    total_transactions: number;
    collected_fees: number;
    pending_fees: number;
    failed_fees: number;
    success_count: number;
    failed_count: number;
    total_fees_to_collect: number;
  }
  
  export interface Transaction {
    id: number;
    fee_bill_id?: number;
    student_id?: number;
    school_id?: number;
    amount: number;
    payment_method?: string;
    status: string;
    transaction_date: string;
    payment_gateway_ref?: string;
    failure_reason?: string;
    debug_info?: any;
    student_name?: string;
    school_name?: string;
    grade?: string;
    email?: string;
    phone?: string;
  }
  
  export interface TransactionsResponse {
    transactions: Transaction[];
    page: number;
    limit: number;
  }