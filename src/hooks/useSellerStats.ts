import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { SellerStats } from '../types';

export function useSellerStats(sellerId: string | undefined, month: string) {
  const [stats, setStats] = useState<SellerStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (sellerId) {
      fetchStats();
    }
  }, [sellerId, month]);

  async function fetchStats() {
    try {
      setLoading(true);

      const startOfMonth = `${month}-01`;
      const endOfMonth = `${month}-31`;

      const { data: atendimentos } = await supabase
        .from('atendimentos')
        .select('*')
        .eq('seller_id', sellerId)
        .gte('date', startOfMonth)
        .lte('date', endOfMonth);

      const { data: quota } = await supabase
        .from('monthly_quotas')
        .select('*')
        .eq('seller_id', sellerId)
        .eq('month', month)
        .maybeSingle();

      const { data: badge } = await supabase
        .from('badges')
        .select('*')
        .eq('seller_id', sellerId)
        .eq('month', month)
        .maybeSingle();

      const paAtendimentos = atendimentos?.filter((a) => a.type === 'PA') || [];
      const vaAtendimentos = atendimentos?.filter((a) => a.type === 'VA') || [];
      const conversions = atendimentos?.filter((a) => a.status === 'converted') || [];

      const totalAtendimentos = atendimentos?.length || 0;
      const paCount = paAtendimentos.length;
      const vaCount = vaAtendimentos.length;

      const pa = totalAtendimentos > 0 ? paCount / totalAtendimentos : 0;
      const totalValue = conversions.reduce((sum, a) => sum + (Number(a.value) || 0), 0);
      const va = totalAtendimentos > 0 ? totalValue / totalAtendimentos : 0;

      const conversionRate = totalAtendimentos > 0 ? (conversions.length / totalAtendimentos) * 100 : 0;

      const paQuota = quota?.pa_quota || 0;
      const vaQuota = quota?.va_quota || 0;
      const paProgress = paQuota > 0 ? (paCount / paQuota) * 100 : 0;
      const vaProgress = vaQuota > 0 ? (vaCount / vaQuota) * 100 : 0;
      const quotaPercent = (paProgress + vaProgress) / 2;

      const score = calculateScore(pa, va, conversionRate, quotaPercent);

      setStats({
        pa,
        va,
        paCount,
        vaCount,
        totalAtendimentos,
        conversions: conversions.length,
        conversionRate,
        totalValue,
        score,
        quotaPercent,
        badge: badge?.badge_type || null,
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
      setStats(null);
    } finally {
      setLoading(false);
    }
  }

  function calculateScore(pa: number, va: number, conversionRate: number, quotaPercent: number): number {
    return (pa * 20) + (va / 100) + (conversionRate * 0.5) + (quotaPercent * 0.3);
  }

  return { stats, loading, refetch: fetchStats };
}
