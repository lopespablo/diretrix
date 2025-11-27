export interface Seller {
  id: string;
  email: string;
  name: string;
  role: 'seller' | 'owner';
  company_id: string | null;
  avatar_url: string | null;
  created_at: string;
}

export interface Atendimento {
  id: string;
  seller_id: string;
  client_name: string;
  type: 'PA' | 'VA';
  status: 'pending' | 'converted' | 'lost';
  value: number;
  date: string;
  notes: string | null;
  created_at: string;
}

export interface MonthlyQuota {
  id: string;
  seller_id: string;
  month: string;
  pa_quota: number;
  va_quota: number;
  created_at: string;
}

export interface Gincana {
  id: string;
  company_id: string;
  name: string;
  title: string;
  description: string | null;
  start_date: string;
  end_date: string;
  prize: string;
  prize_description?: string;
  metric: 'pa' | 'va' | 'conversions' | 'score' | 'sales';
  target_value?: number;
  active: boolean;
  created_at: string;
  updated_at?: string;
}

export interface VIPClient {
  id: string;
  seller_id: string;
  name: string;
  age?: number;
  birthday?: string;
  phone: string;
  preferences?: string;
  notes?: string;
  created_at: string;
  updated_at?: string;
}

export interface ProductOrder {
  id: string;
  seller_id: string;
  client_name: string;
  client_phone?: string;
  product_name: string;
  quantity: number;
  expected_date: string;
  status: 'pending' | 'ready' | 'delivered' | 'cancelled';
  notes?: string;
  created_at: string;
  updated_at?: string;
}

export interface GincanaNotification {
  id: string;
  gincana_id: string;
  gincana: Gincana;
  read: boolean;
  created_at: string;
}

export interface Badge {
  id: string;
  seller_id: string;
  month: string;
  badge_type: 'bronze' | 'silver' | 'gold' | 'diamond';
  earned_at: string;
}

export interface TrainingModule {
  id: string;
  company_id: string | null;
  title: string;
  description: string;
  content_type: 'video' | 'pdf' | 'slides';
  content_url: string;
  order_index: number;
  created_at: string;
}

export interface TrainingProgress {
  id: string;
  module_id: string;
  seller_id: string;
  completed: boolean;
  completed_at: string | null;
  created_at: string;
}

export interface SellerStats {
  pa: number;
  va: number;
  paCount: number;
  vaCount: number;
  totalAtendimentos: number;
  conversions: number;
  conversionRate: number;
  totalValue: number;
  score: number;
  quotaPercent: number;
  badge: 'bronze' | 'silver' | 'gold' | 'diamond' | null;
}
