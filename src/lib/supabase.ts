import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('⚠️ Supabase credentials are missing!');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
});

export interface Lead {
  id?: string;
  name: string;
  company: string;
  whatsapp: string;
  email: string;
  interest: 'Treinamento' | 'Gestão' | 'Ambos';
  created_at?: string;
}

export interface Sale {
  id: string;
  seller_id: string;
  company_id: string;
  product_name: string;
  value: number;
  pieces: number;
  sale_date: string;
  created_at: string;
}

export interface Ranking {
  id: string;
  seller_id: string;
  company_id: string;
  position: number;
  total_sales: number;
  period: 'daily' | 'weekly';
  period_date: string;
  seller_name?: string;
}

export interface Challenge {
  id: string;
  company_id: string;
  title: string;
  description: string;
  target_value: number;
  reward: string;
  start_date: string;
  end_date: string;
  active: boolean;
}

export interface ChallengeProgress {
  id: string;
  challenge_id: string;
  seller_id: string;
  current_value: number;
  completed: boolean;
  created_at: string;
  updated_at: string;
}

export interface TrainingModule {
  id: string;
  company_id: string | null;
  title: string;
  description: string;
  content_type: 'video' | 'pdf' | 'slides';
  content_url: string;
  order_index: number;
}

export interface TrainingProgress {
  id: string;
  module_id: string;
  seller_id: string;
  completed: boolean;
  completed_at: string | null;
}
