import { storage, SaleRecord, MetaCycle, CommissionRecord, CommissionConfig } from './storage';

export interface CommissionCalculation {
  commission_pct: number;
  commission_value: number;
  base_pct: number;
  pa_bonus: number;
  va_bonus: number;
  meta_batida: boolean;
  supermeta_batida: boolean;
  pa_indicator: boolean;
  va_indicator: boolean;
  message_type: 'normal' | 'meta' | 'supermeta';
}

const DEFAULT_CONFIG = {
  commission_below_meta_pct: 0.035,
  commission_meet_meta_pct: 0.045,
  commission_supermeta_pct: 0.05,
  supermeta_multiplier: 1.3,
  bonus_pa_pct: 0.0025,
  bonus_va_pct: 0.0025,
  pa_target: 2.5,
  va_target: 350,
};

export async function getOrCreateCommissionConfig(storeId: string, cycleId: string): Promise<CommissionConfig> {
  let config = await storage.getCommissionConfig(storeId, cycleId);

  if (!config) {
    config = await storage.setCommissionConfig({
      store_id: storeId,
      cycle_id: cycleId,
      ...DEFAULT_CONFIG,
    });
  }

  return config;
}

export async function calculateCommission(
  saleValue: number,
  vendedorId: string,
  currentCycle: MetaCycle | null,
  allSales: SaleRecord[],
  storeId: string = 'loja-local-001'
): Promise<CommissionCalculation> {
  if (!currentCycle) {
    return {
      commission_pct: DEFAULT_CONFIG.commission_below_meta_pct,
      commission_value: saleValue * DEFAULT_CONFIG.commission_below_meta_pct,
      base_pct: DEFAULT_CONFIG.commission_below_meta_pct,
      pa_bonus: 0,
      va_bonus: 0,
      meta_batida: false,
      supermeta_batida: false,
      pa_indicator: false,
      va_indicator: false,
      message_type: 'normal',
    };
  }

  const config = await getOrCreateCommissionConfig(storeId, currentCycle.id);

  const cycleStart = new Date(currentCycle.data_inicio);
  const cycleEnd = new Date(currentCycle.data_fim);

  const salesInCycle = allSales.filter((sale) => {
    const saleDate = new Date(sale.timestamp);
    return saleDate >= cycleStart && saleDate <= cycleEnd;
  });

  const totalVendido = salesInCycle.reduce((sum, sale) => sum + sale.valor, 0);
  const totalPecas = salesInCycle.reduce((sum, sale) => sum + sale.pecas, 0);
  const totalAtendimentos = salesInCycle.reduce((sum, sale) => sum + sale.atd_com_venda, 0);

  const supermetaValue = currentCycle.meta_valor * config.supermeta_multiplier;
  const supermetaBatida = totalVendido >= supermetaValue;
  const metaBatida = totalVendido >= currentCycle.meta_valor;

  const paAtual = totalAtendimentos > 0 ? (totalPecas / totalAtendimentos) : 0;
  const vaAtual = totalAtendimentos > 0 ? (totalVendido / totalAtendimentos) : 0;

  const paIndicator = paAtual >= config.pa_target;
  const vaIndicator = vaAtual >= config.va_target;

  let basePct = config.commission_below_meta_pct;
  let messageType: 'normal' | 'meta' | 'supermeta' = 'normal';

  if (supermetaBatida) {
    basePct = config.commission_supermeta_pct;
    messageType = 'supermeta';
  } else if (metaBatida) {
    basePct = config.commission_meet_meta_pct;
    messageType = 'meta';
  }

  let paBonus = 0;
  let vaBonus = 0;

  if (metaBatida) {
    if (paIndicator) paBonus = config.bonus_pa_pct;
    if (vaIndicator) vaBonus = config.bonus_va_pct;
  }

  const commissionPct = basePct + paBonus + vaBonus;
  const commissionValue = saleValue * commissionPct;

  return {
    commission_pct: commissionPct,
    commission_value: commissionValue,
    base_pct: basePct,
    pa_bonus: paBonus,
    va_bonus: vaBonus,
    meta_batida: metaBatida,
    supermeta_batida: supermetaBatida,
    pa_indicator: paIndicator,
    va_indicator: vaIndicator,
    message_type: messageType,
  };
}

export async function saveCommission(
  saleId: string,
  vendedorId: string,
  cycleId: string,
  calculation: CommissionCalculation,
  saleValue: number
): Promise<CommissionRecord> {
  const commissionRecord = await storage.addCommissionRecord({
    sale_id: saleId,
    vendedor_id: vendedorId,
    cycle_id: cycleId,
    sale_value: saleValue,
    commission_pct: calculation.commission_pct,
    commission_value: calculation.commission_value,
    meta_batida: calculation.meta_batida,
    pa_indicator: calculation.pa_indicator,
    va_indicator: calculation.va_indicator,
  });

  return commissionRecord;
}

export async function recalculateAllCommissions(
  vendedorId: string,
  cycleId: string,
  storeId: string = 'loja-local-001'
): Promise<void> {
  await storage.init();

  const currentCycle = await storage.getCurrentMetaCycle(vendedorId);
  if (!currentCycle || currentCycle.id !== cycleId) {
    throw new Error('Cycle not found or mismatch');
  }

  const allSales = await storage.getAllSales(vendedorId);

  const cycleStart = new Date(currentCycle.data_inicio);
  const cycleEnd = new Date(currentCycle.data_fim);

  const salesInCycle = allSales.filter((sale) => {
    const saleDate = new Date(sale.timestamp);
    return saleDate >= cycleStart && saleDate <= cycleEnd;
  }).sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

  for (const sale of salesInCycle) {
    const calculation = await calculateCommission(sale.valor, vendedorId, currentCycle, allSales, storeId);

    await storage.addCommissionRecord({
      sale_id: sale.id,
      vendedor_id: vendedorId,
      cycle_id: cycleId,
      sale_value: sale.valor,
      commission_pct: calculation.commission_pct,
      commission_value: calculation.commission_value,
      meta_batida: calculation.meta_batida,
      pa_indicator: calculation.pa_indicator,
      va_indicator: calculation.va_indicator,
    });
  }
}

export function formatCommissionPct(pct: number): string {
  return `${(pct * 100).toFixed(2)}%`;
}

export function getRandomMessage(type: 'title' | 'body' | 'motivational', context?: any): string {
  const titles = [
    'Venda registrada!',
    'Você acabou de vender!',
    'Venda confirmada — comissão liberada!',
    'Boom! Comissão creditada!',
    'Ka-ching! Mais uma venda!',
  ];

  const motivational = [
    '🔥 Mantenha o ritmo!',
    '💸 Caixa rodando!',
    '🚀 Tá quase na supermeta!',
    '👑 Hoje tá valendo pra história!',
    '👏 Bora transformar essas vitórias em hábito!',
    '💪 Imparável!',
    '⚡ Energia de campeão!',
    '🎯 No alvo!',
  ];

  if (type === 'title') {
    return titles[Math.floor(Math.random() * titles.length)];
  }

  if (type === 'motivational') {
    return motivational[Math.floor(Math.random() * motivational.length)];
  }

  return '';
}
