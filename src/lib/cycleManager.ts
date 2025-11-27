import { storage, MetaCycle, CycleArchive } from './storage';

export async function checkAndArchiveCycle(vendedor_id: string): Promise<boolean> {
  try {
    await storage.init();
    const currentCycle = await storage.getCurrentMetaCycle(vendedor_id);

    if (!currentCycle) {
      console.log('⚠️ Nenhum ciclo ativo encontrado');
      return false;
    }

    const now = new Date();
    const cycleEnd = new Date(currentCycle.data_fim);
    cycleEnd.setHours(23, 59, 59, 999);

    if (now <= cycleEnd) {
      return false;
    }

    console.log('🗄️ Ciclo expirado detectado, iniciando arquivamento...', currentCycle.id);

    const allSales = await storage.getAllSales(vendedor_id);
    const cycleStart = new Date(currentCycle.data_inicio);

    const salesInCycle = allSales.filter(s => {
      const d = new Date(s.timestamp);
      return d >= cycleStart && d <= cycleEnd;
    });

    const totalVendido = salesInCycle.reduce((sum, s) => sum + s.valor, 0);
    const totalPecas = salesInCycle.reduce((sum, s) => sum + s.pecas, 0);
    const vitorias = salesInCycle.reduce((sum, s) => sum + s.atd_com_venda, 0);
    const derrotas = salesInCycle.reduce((sum, s) => sum + s.derrotas, 0);
    const totalAtd = vitorias + derrotas;

    const pa = vitorias > 0 ? totalPecas / vitorias : 0;
    const va = vitorias > 0 ? totalVendido / vitorias : 0;
    const conv = totalAtd > 0 ? (vitorias / totalAtd) * 100 : 0;

    const commissionTotal = await storage.getTotalCommissionByCycle(vendedor_id, currentCycle.id);
    const pedidos = await storage.getAllPedidos(vendedor_id);

    const snapshot: CycleArchive['snapshot'] = {
      meta: currentCycle.meta_valor,
      accumulated: totalVendido,
      pieces_total: totalPecas,
      pa_final: pa,
      va_final: va,
      conv_rate: conv,
      commission_total: commissionTotal,
      total_sales: salesInCycle.length,
      total_orders: pedidos.length,
      vitorias,
      derrotas,
      total_atendimentos: totalAtd,
    };

    const nextStart = calculateNextCycleStart(cycleEnd);
    const nextEnd = calculateNextCycleEnd(nextStart);

    console.log('📊 Snapshot calculado:', snapshot);
    console.log('📅 Próximo ciclo:', nextStart.toISOString(), '→', nextEnd.toISOString());

    await storage.archiveCycleAndCreateNew(
      currentCycle,
      snapshot,
      nextStart.toISOString(),
      nextEnd.toISOString(),
      currentCycle.meta_valor
    );

    console.log('✅ Ciclo arquivado com sucesso e novo ciclo criado');
    return true;
  } catch (error) {
    console.error('❌ Erro ao arquivar ciclo:', error);
    return false;
  }
}

function calculateNextCycleStart(currentEnd: Date): Date {
  const nextStart = new Date(currentEnd);
  nextStart.setDate(26);
  nextStart.setHours(0, 0, 0, 0);

  if (nextStart <= currentEnd) {
    nextStart.setMonth(nextStart.getMonth() + 1);
  }

  return nextStart;
}

function calculateNextCycleEnd(startDate: Date): Date {
  const nextEnd = new Date(startDate);
  nextEnd.setMonth(nextEnd.getMonth() + 1);
  nextEnd.setDate(25);
  nextEnd.setHours(23, 59, 59, 999);

  return nextEnd;
}

export function setupCycleArchiver(vendedor_id: string) {
  console.log('🔄 Configurando verificador automático de ciclos para', vendedor_id);

  checkAndArchiveCycle(vendedor_id);

  const intervalId = setInterval(() => {
    checkAndArchiveCycle(vendedor_id);
  }, 60 * 60 * 1000);

  return () => {
    clearInterval(intervalId);
  };
}

export function formatCyclePeriod(start: string, end: string): string {
  const startDate = new Date(start);
  const endDate = new Date(end);

  const months = [
    'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
    'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'
  ];

  if (startDate.getMonth() === endDate.getMonth()) {
    return `${months[startDate.getMonth()]}/${startDate.getFullYear()}`;
  }

  return `${months[startDate.getMonth()]}-${months[endDate.getMonth()]}/${endDate.getFullYear()}`;
}

export function calculateDaysInRange(start: string, end: string): number {
  const startDate = new Date(start);
  const endDate = new Date(end);
  const diff = endDate.getTime() - startDate.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24)) + 1;
}

export function isDateInFuture(date: string): boolean {
  return new Date(date) > new Date();
}
