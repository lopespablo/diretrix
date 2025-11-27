import { supabase } from './supabase';

export interface Seller {
  id: string;
  name: string;
  store_id?: string;
  phone?: string;
  code?: string;
  active: boolean;
}

export interface PeriodQuota {
  id: string;
  store_id?: string;
  period_start: string;
  period_end: string;
  quota_amount: number;
  pa_threshold: number;
  va_threshold: number;
  commission_base_pct: number;
  active: boolean;
}

export interface SellerSale {
  id: string;
  seller_id: string;
  sale_date: string;
  amount: number;
  pieces: number;
  successful_attendances: number;
  defeats: number;
  notes?: string;
}

export interface CommissionCalculation {
  accumulated_amount: number;
  accumulated_pieces: number;
  successful_attendances: number;
  pa: number;
  va: number;
  quota_met: boolean;
  pa_met: boolean;
  va_met: boolean;
  bonus_pct: number;
  commission_pct: number;
  commission_amount: number;
  quota_amount: number;
  pa_threshold: number;
  va_threshold: number;
  commission_base_pct: number;
  amount_needed: number;
  pa_diff: number;
  va_diff: number;
}

export function calculateCommission(
  accumulated_amount: number,
  accumulated_pieces: number,
  successful_attendances: number,
  quota: PeriodQuota
): CommissionCalculation {
  let pa = 0;
  let va = 0;

  if (successful_attendances > 0) {
    pa = accumulated_pieces / successful_attendances;
    va = accumulated_amount / successful_attendances;
  }

  const quota_met = accumulated_amount >= quota.quota_amount;
  const pa_met = pa >= quota.pa_threshold;
  const va_met = va >= quota.va_threshold;

  let bonus_pct = 0;
  if (quota_met) {
    if (pa_met) bonus_pct += 0.25;
    if (va_met) bonus_pct += 0.25;
  }

  const commission_pct = Number((quota.commission_base_pct + bonus_pct).toFixed(2));
  const commission_amount = Number((accumulated_amount * (commission_pct / 100)).toFixed(2));

  const amount_needed = Math.max(0, quota.quota_amount - accumulated_amount);
  const pa_diff = quota.pa_threshold - pa;
  const va_diff = quota.va_threshold - va;

  return {
    accumulated_amount,
    accumulated_pieces,
    successful_attendances,
    pa: Number(pa.toFixed(4)),
    va: Number(va.toFixed(4)),
    quota_met,
    pa_met,
    va_met,
    bonus_pct: Number(bonus_pct.toFixed(2)),
    commission_pct,
    commission_amount,
    quota_amount: quota.quota_amount,
    pa_threshold: quota.pa_threshold,
    va_threshold: quota.va_threshold,
    commission_base_pct: quota.commission_base_pct,
    amount_needed,
    pa_diff: Number(pa_diff.toFixed(4)),
    va_diff: Number(va_diff.toFixed(4))
  };
}

export async function getActivePeriod(storeId?: string): Promise<PeriodQuota | null> {
  try {
    const today = new Date().toISOString().split('T')[0];

    let query = supabase
      .from('period_quotas')
      .select('*')
      .eq('active', true)
      .lte('period_start', today)
      .gte('period_end', today);

    if (storeId) {
      query = query.eq('store_id', storeId);
    }

    const { data, error } = await query.maybeSingle();

    if (error) {
      console.error('Error fetching active period:', error);
      return null;
    }

    return data;
  } catch (error) {
    console.error('Error in getActivePeriod:', error);
    return null;
  }
}

export async function recalculateSellerAccumulated(
  sellerId: string,
  periodId: string
): Promise<CommissionCalculation | null> {
  try {
    const { data: period, error: periodError } = await supabase
      .from('period_quotas')
      .select('*')
      .eq('id', periodId)
      .single();

    if (periodError || !period) {
      console.error('Period not found:', periodError);
      return null;
    }

    const { data: sales, error: salesError } = await supabase
      .from('seller_sales')
      .select('*')
      .eq('seller_id', sellerId)
      .gte('sale_date', period.period_start)
      .lte('sale_date', period.period_end);

    if (salesError) {
      console.error('Error fetching sales:', salesError);
      return null;
    }

    const accumulated_amount = sales?.reduce((sum, sale) => sum + Number(sale.amount), 0) || 0;
    const accumulated_pieces = sales?.reduce((sum, sale) => sum + Number(sale.pieces), 0) || 0;
    const successful_attendances = sales?.reduce((sum, sale) => sum + Number(sale.successful_attendances), 0) || 0;

    const calculation = calculateCommission(
      accumulated_amount,
      accumulated_pieces,
      successful_attendances,
      period
    );

    const { error: upsertError } = await supabase
      .from('seller_accumulated')
      .upsert({
        seller_id: sellerId,
        period_id: periodId,
        ...calculation,
        calculated_at: new Date().toISOString()
      }, {
        onConflict: 'seller_id,period_id'
      });

    if (upsertError) {
      console.error('Error upserting accumulated data:', upsertError);
    }

    return calculation;
  } catch (error) {
    console.error('Error in recalculateSellerAccumulated:', error);
    return null;
  }
}

export async function getSellerAccumulated(
  sellerId: string,
  periodId: string
): Promise<CommissionCalculation | null> {
  try {
    const { data, error } = await supabase
      .from('seller_accumulated')
      .select('*')
      .eq('seller_id', sellerId)
      .eq('period_id', periodId)
      .maybeSingle();

    if (error) {
      console.error('Error fetching accumulated:', error);
      return null;
    }

    if (!data) {
      return await recalculateSellerAccumulated(sellerId, periodId);
    }

    return data as unknown as CommissionCalculation;
  } catch (error) {
    console.error('Error in getSellerAccumulated:', error);
    return null;
  }
}

export async function addOrUpdateSale(
  sale: Omit<SellerSale, 'id'>,
  userId: string
): Promise<{ success: boolean; sale?: SellerSale; error?: string }> {
  try {
    const { data: existing, error: checkError } = await supabase
      .from('seller_sales')
      .select('*')
      .eq('seller_id', sale.seller_id)
      .eq('sale_date', sale.sale_date)
      .maybeSingle();

    if (checkError && checkError.code !== 'PGRST116') {
      return { success: false, error: checkError.message };
    }

    let result;

    if (existing) {
      await supabase
        .from('sales_audit')
        .insert({
          sale_id: existing.id,
          old_data: existing,
          new_data: sale,
          changed_by: userId,
          reason: 'Updated existing sale'
        });

      const { data, error } = await supabase
        .from('seller_sales')
        .update({
          ...sale,
          updated_at: new Date().toISOString()
        })
        .eq('id', existing.id)
        .select()
        .single();

      if (error) return { success: false, error: error.message };
      result = data;
    } else {
      const { data, error } = await supabase
        .from('seller_sales')
        .insert({
          ...sale,
          created_by: userId
        })
        .select()
        .single();

      if (error) return { success: false, error: error.message };
      result = data;
    }

    const period = await getActivePeriod();
    if (period) {
      await recalculateSellerAccumulated(sale.seller_id, period.id);
    }

    return { success: true, sale: result };
  } catch (error) {
    console.error('Error in addOrUpdateSale:', error);
    return { success: false, error: (error as Error).message };
  }
}

export async function deleteSale(
  saleId: string,
  userId: string,
  reason: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const { data: sale, error: fetchError } = await supabase
      .from('seller_sales')
      .select('*')
      .eq('id', saleId)
      .single();

    if (fetchError) return { success: false, error: fetchError.message };

    await supabase
      .from('sales_audit')
      .insert({
        sale_id: saleId,
        old_data: sale,
        new_data: null,
        changed_by: userId,
        reason: `Deleted: ${reason}`
      });

    const { error: deleteError } = await supabase
      .from('seller_sales')
      .delete()
      .eq('id', saleId);

    if (deleteError) return { success: false, error: deleteError.message };

    const period = await getActivePeriod();
    if (period && sale) {
      await recalculateSellerAccumulated(sale.seller_id, period.id);
    }

    return { success: true };
  } catch (error) {
    console.error('Error in deleteSale:', error);
    return { success: false, error: (error as Error).message };
  }
}

export async function simulateCommission(
  currentAccumulated: CommissionCalculation,
  additionalAmount: number,
  additionalPieces: number,
  additionalAttendances: number
): Promise<CommissionCalculation> {
  const newAmount = currentAccumulated.accumulated_amount + additionalAmount;
  const newPieces = currentAccumulated.accumulated_pieces + additionalPieces;
  const newAttendances = currentAccumulated.successful_attendances + additionalAttendances;

  const quota: PeriodQuota = {
    id: '',
    quota_amount: currentAccumulated.quota_amount,
    pa_threshold: currentAccumulated.pa_threshold,
    va_threshold: currentAccumulated.va_threshold,
    commission_base_pct: currentAccumulated.commission_base_pct,
    period_start: '',
    period_end: '',
    active: true
  };

  return calculateCommission(newAmount, newPieces, newAttendances, quota);
}
