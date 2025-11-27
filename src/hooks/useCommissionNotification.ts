import { useState, useCallback } from 'react';
import { storage } from '../lib/storage';
import { calculateCommission, saveCommission } from '../lib/commission';

interface CommissionNotificationData {
  isVisible: boolean;
  saleValue: number;
  commissionPct: number;
  commissionValue: number;
  totalCycleCommission: number;
  metaPercent: number;
  messageType: 'normal' | 'meta' | 'supermeta';
}

export function useCommissionNotification() {
  const [notificationData, setNotificationData] = useState<CommissionNotificationData | null>(null);

  const showCommissionNotification = useCallback(
    async (saleId: string, saleValue: number, vendedorId: string) => {
      try {
        await storage.init();

        const currentCycle = await storage.getCurrentMetaCycle(vendedorId);
        if (!currentCycle) {
          console.log('No active cycle, skipping commission calculation');
          return;
        }

        const allSales = await storage.getAllSales(vendedorId);

        const calculation = await calculateCommission(saleValue, vendedorId, currentCycle, allSales);

        await saveCommission(saleId, vendedorId, currentCycle.id, calculation, saleValue);

        const totalCommission = await storage.getTotalCommissionByCycle(vendedorId, currentCycle.id);

        const cycleStart = new Date(currentCycle.data_inicio);
        const cycleEnd = new Date(currentCycle.data_fim);
        const salesInCycle = allSales.filter((s) => {
          const d = new Date(s.timestamp);
          return d >= cycleStart && d <= cycleEnd;
        });
        const totalSales = salesInCycle.reduce((sum, s) => sum + s.valor, 0);
        const metaPercent = (totalSales / currentCycle.meta_valor) * 100;

        await storage.addNotificationRecord({
          sale_id: saleId,
          vendedor_id: vendedorId,
          message_type: calculation.message_type,
          commission_value: calculation.commission_value,
          total_cycle_commission: totalCommission,
          meta_percent: metaPercent,
          payload: { saleValue, calculation },
        });

        setNotificationData({
          isVisible: true,
          saleValue,
          commissionPct: calculation.commission_pct,
          commissionValue: calculation.commission_value,
          totalCycleCommission: totalCommission,
          metaPercent,
          messageType: calculation.message_type,
        });
      } catch (error) {
        console.error('Error showing commission notification:', error);
      }
    },
    []
  );

  const hideNotification = useCallback(() => {
    setNotificationData(null);
  }, []);

  return {
    notificationData,
    showCommissionNotification,
    hideNotification,
  };
}
