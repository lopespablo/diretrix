import { v4 as uuidv4 } from 'uuid';

const DB_NAME = 'DiretrixDB';
const DB_VERSION = 6;

export interface SaleRecord {
  id: string;
  timestamp: string;
  valor: number;
  pecas: number;
  atd_com_venda: number;
  derrotas: number;
  boletas: number;
  observacao: string;
  cliente_id?: string;
  vendedor_id: string;
  cycle_id?: string;
  created_at: string;
  updated_at: string;
}

export interface Pedido {
  id: string;
  cliente_id?: string;
  cliente_nome: string;
  vendedor_id: string;
  produto: string;
  valor_aproximado: number;
  status: 'pendente' | 'confirmado' | 'entregue' | 'cancelado';
  observacoes?: string;
  created_at: string;
  updated_at: string;
}

export interface VIPClient {
  id: string;
  vendedor_id: string;
  nome: string;
  telefone: string;
  data_aniversario?: string;
  preferencias?: string;
  observacoes?: string;
  historico_compras: string[];
  created_at: string;
  updated_at: string;
}

export interface MetaCycle {
  id: string;
  vendedor_id: string;
  data_inicio: string;
  data_fim: string;
  meta_valor: number;
  status: 'active' | 'archived';
  created_at: string;
  updated_at: string;
}

export interface CycleArchive {
  id: string;
  cycle_id: string;
  vendedor_id: string;
  snapshot: {
    meta: number;
    accumulated: number;
    pieces_total: number;
    pa_final: number;
    va_final: number;
    conv_rate: number;
    commission_total: number;
    total_sales: number;
    total_orders: number;
    vitorias: number;
    derrotas: number;
    total_atendimentos: number;
  };
  period_start: string;
  period_end: string;
  created_at: string;
}

export interface DateRange {
  start: string;
  end: string;
}

export interface CoachHistory {
  id: string;
  vendedor_id: string;
  objecao: string;
  resposta_escolhida: string;
  cliente_id?: string;
  timestamp: string;
  favorito: boolean;
}

export interface CommissionRecord {
  id: string;
  sale_id: string;
  vendedor_id: string;
  cycle_id: string;
  sale_value: number;
  commission_pct: number;
  commission_value: number;
  meta_batida: boolean;
  pa_indicator: boolean;
  va_indicator: boolean;
  created_at: string;
}

export interface NotificationRecord {
  id: string;
  sale_id: string;
  vendedor_id: string;
  message_type: 'normal' | 'meta' | 'supermeta';
  commission_value: number;
  total_cycle_commission: number;
  meta_percent: number;
  shown_at: string;
  payload: any;
}

export interface UserPreferences {
  vendedor_id: string;
  notifications_enabled: boolean;
  sound_enabled: boolean;
  vibration_enabled: boolean;
  animations_enabled: boolean;
  updated_at: string;
}

export interface CommissionConfig {
  id: string;
  store_id: string;
  cycle_id: string;
  commission_below_meta_pct: number;
  commission_meet_meta_pct: number;
  commission_supermeta_pct: number;
  supermeta_multiplier: number;
  bonus_pa_pct: number;
  bonus_va_pct: number;
  pa_target: number;
  va_target: number;
  created_at: string;
  updated_at: string;
}

export interface MetaHistory {
  id: string;
  cycle_id: string;
  vendedor_id: string;
  old_start: string;
  old_end: string;
  old_meta: number;
  new_start: string;
  new_end: string;
  new_meta: number;
  reason: string;
  created_at: string;
}

class DiretrixStorage {
  private db: IDBDatabase | null = null;

  async init(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        if (!db.objectStoreNames.contains('sales')) {
          const salesStore = db.createObjectStore('sales', { keyPath: 'id' });
          salesStore.createIndex('timestamp', 'timestamp', { unique: false });
          salesStore.createIndex('vendedor_id', 'vendedor_id', { unique: false });
        }

        if (!db.objectStoreNames.contains('vips')) {
          const vipsStore = db.createObjectStore('vips', { keyPath: 'id' });
          vipsStore.createIndex('vendedor_id', 'vendedor_id', { unique: false });
          vipsStore.createIndex('telefone', 'telefone', { unique: false });
        }

        if (!db.objectStoreNames.contains('meta_cycles')) {
          const metaStore = db.createObjectStore('meta_cycles', { keyPath: 'id' });
          metaStore.createIndex('vendedor_id', 'vendedor_id', { unique: false });
        }

        if (!db.objectStoreNames.contains('coach_history')) {
          const coachStore = db.createObjectStore('coach_history', { keyPath: 'id' });
          coachStore.createIndex('vendedor_id', 'vendedor_id', { unique: false });
          coachStore.createIndex('timestamp', 'timestamp', { unique: false });
        }

        if (!db.objectStoreNames.contains('pedidos')) {
          const pedidosStore = db.createObjectStore('pedidos', { keyPath: 'id' });
          pedidosStore.createIndex('cliente_id', 'cliente_id', { unique: false });
          pedidosStore.createIndex('vendedor_id', 'vendedor_id', { unique: false });
          pedidosStore.createIndex('status', 'status', { unique: false });
        }

        if (!db.objectStoreNames.contains('commissions')) {
          const commissionsStore = db.createObjectStore('commissions', { keyPath: 'id' });
          commissionsStore.createIndex('sale_id', 'sale_id', { unique: false });
          commissionsStore.createIndex('vendedor_id', 'vendedor_id', { unique: false });
          commissionsStore.createIndex('cycle_id', 'cycle_id', { unique: false });
          commissionsStore.createIndex('created_at', 'created_at', { unique: false });
        }

        if (!db.objectStoreNames.contains('notifications')) {
          const notificationsStore = db.createObjectStore('notifications', { keyPath: 'id' });
          notificationsStore.createIndex('vendedor_id', 'vendedor_id', { unique: false });
          notificationsStore.createIndex('sale_id', 'sale_id', { unique: false });
          notificationsStore.createIndex('shown_at', 'shown_at', { unique: false });
        }

        if (!db.objectStoreNames.contains('preferences')) {
          const preferencesStore = db.createObjectStore('preferences', { keyPath: 'vendedor_id' });
        }

        if (!db.objectStoreNames.contains('commission_configs')) {
          const configsStore = db.createObjectStore('commission_configs', { keyPath: 'id' });
          configsStore.createIndex('store_id', 'store_id', { unique: false });
          configsStore.createIndex('cycle_id', 'cycle_id', { unique: false });
        }

        if (!db.objectStoreNames.contains('meta_history')) {
          const historyStore = db.createObjectStore('meta_history', { keyPath: 'id' });
          historyStore.createIndex('cycle_id', 'cycle_id', { unique: false });
          historyStore.createIndex('vendedor_id', 'vendedor_id', { unique: false });
          historyStore.createIndex('created_at', 'created_at', { unique: false });
        }

        if (!db.objectStoreNames.contains('cycle_archives')) {
          const archiveStore = db.createObjectStore('cycle_archives', { keyPath: 'id' });
          archiveStore.createIndex('cycle_id', 'cycle_id', { unique: false });
          archiveStore.createIndex('vendedor_id', 'vendedor_id', { unique: false });
          archiveStore.createIndex('created_at', 'created_at', { unique: false });
        }

        if (db.objectStoreNames.contains('sales')) {
          const salesStore = event.currentTarget.transaction?.objectStore('sales');
          if (salesStore && !salesStore.indexNames.contains('cycle_id')) {
            salesStore.createIndex('cycle_id', 'cycle_id', { unique: false });
          }
        }

        if (db.objectStoreNames.contains('meta_cycles')) {
          const metaStore = event.currentTarget.transaction?.objectStore('meta_cycles');
          if (metaStore && !metaStore.indexNames.contains('status')) {
            metaStore.createIndex('status', 'status', { unique: false });
          }
        }
      };
    });
  }

  private async ensureDB(): Promise<IDBDatabase> {
    if (!this.db) {
      await this.init();
    }
    return this.db!;
  }

  async addSale(sale: Omit<SaleRecord, 'id' | 'created_at' | 'updated_at'>): Promise<SaleRecord> {
    const db = await this.ensureDB();
    const now = new Date().toISOString();

    const cycle = await this.findCycleByTimestamp(sale.vendedor_id, sale.timestamp);

    const newSale: SaleRecord = {
      ...sale,
      id: uuidv4(),
      cycle_id: cycle?.id,
      created_at: now,
      updated_at: now,
    };

    return new Promise((resolve, reject) => {
      const transaction = db.transaction(['sales'], 'readwrite');
      const store = transaction.objectStore('sales');
      const request = store.add(newSale);

      request.onsuccess = () => resolve(newSale);
      request.onerror = () => reject(request.error);
    });
  }

  async updateSale(id: string, updates: Partial<SaleRecord>): Promise<void> {
    const db = await this.ensureDB();
    const sale = await this.getSale(id);
    if (!sale) throw new Error('Sale not found');

    if (updates.timestamp && updates.timestamp !== sale.timestamp) {
      const cycle = await this.findCycleByTimestamp(sale.vendedor_id, updates.timestamp);
      updates.cycle_id = cycle?.id;
    }

    const updatedSale = {
      ...sale,
      ...updates,
      id: sale.id,
      updated_at: new Date().toISOString(),
    };

    return new Promise((resolve, reject) => {
      const transaction = db.transaction(['sales'], 'readwrite');
      const store = transaction.objectStore('sales');
      const request = store.put(updatedSale);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async getSale(id: string): Promise<SaleRecord | null> {
    const db = await this.ensureDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(['sales'], 'readonly');
      const store = transaction.objectStore('sales');
      const request = store.get(id);

      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    });
  }

  async getAllSales(vendedor_id: string): Promise<SaleRecord[]> {
    const db = await this.ensureDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(['sales'], 'readonly');
      const store = transaction.objectStore('sales');
      const index = store.index('vendedor_id');
      const request = index.getAll(vendedor_id);

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async addVIP(vip: Omit<VIPClient, 'id' | 'created_at' | 'updated_at'>): Promise<VIPClient> {
    const db = await this.ensureDB();
    const now = new Date().toISOString();
    const newVIP: VIPClient = {
      ...vip,
      id: uuidv4(),
      created_at: now,
      updated_at: now,
    };

    return new Promise((resolve, reject) => {
      const transaction = db.transaction(['vips'], 'readwrite');
      const store = transaction.objectStore('vips');
      const request = store.add(newVIP);

      request.onsuccess = () => resolve(newVIP);
      request.onerror = () => reject(request.error);
    });
  }

  async updateVIP(id: string, updates: Partial<VIPClient>): Promise<void> {
    const db = await this.ensureDB();
    const vip = await this.getVIP(id);
    if (!vip) throw new Error('VIP not found');

    const updatedVIP = {
      ...vip,
      ...updates,
      id: vip.id,
      updated_at: new Date().toISOString(),
    };

    return new Promise((resolve, reject) => {
      const transaction = db.transaction(['vips'], 'readwrite');
      const store = transaction.objectStore('vips');
      const request = store.put(updatedVIP);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async getVIP(id: string): Promise<VIPClient | null> {
    const db = await this.ensureDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(['vips'], 'readonly');
      const store = transaction.objectStore('vips');
      const request = store.get(id);

      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    });
  }

  async getAllVIPs(vendedor_id: string): Promise<VIPClient[]> {
    const db = await this.ensureDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(['vips'], 'readonly');
      const store = transaction.objectStore('vips');
      const index = store.index('vendedor_id');
      const request = index.getAll(vendedor_id);

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async setMetaCycle(cycle: Omit<MetaCycle, 'id' | 'created_at' | 'updated_at'>): Promise<MetaCycle> {
    const db = await this.ensureDB();
    const now = new Date().toISOString();
    const newCycle: MetaCycle = {
      ...cycle,
      id: uuidv4(),
      created_at: now,
      updated_at: now,
    };

    return new Promise((resolve, reject) => {
      const transaction = db.transaction(['meta_cycles'], 'readwrite');
      const store = transaction.objectStore('meta_cycles');
      const request = store.add(newCycle);

      request.onsuccess = () => resolve(newCycle);
      request.onerror = () => reject(request.error);
    });
  }

  async updateMetaCycle(cycle: MetaCycle): Promise<MetaCycle> {
    const db = await this.ensureDB();
    const now = new Date().toISOString();
    const updatedCycle: MetaCycle = {
      ...cycle,
      updated_at: now,
    };

    return new Promise((resolve, reject) => {
      const transaction = db.transaction(['meta_cycles'], 'readwrite');
      const store = transaction.objectStore('meta_cycles');
      const request = store.put(updatedCycle);

      request.onsuccess = () => resolve(updatedCycle);
      request.onerror = () => reject(request.error);
    });
  }

  async getCurrentMetaCycle(vendedor_id: string): Promise<MetaCycle | null> {
    const cycles = await this.getAllMetaCycles(vendedor_id);
    const now = new Date();

    return cycles.find(cycle => {
      const inicio = new Date(cycle.data_inicio);
      const fim = new Date(cycle.data_fim);
      return now >= inicio && now <= fim && cycle.status === 'active';
    }) || null;
  }

  async findCycleByTimestamp(vendedor_id: string, timestamp: string): Promise<MetaCycle | null> {
    const cycles = await this.getAllMetaCycles(vendedor_id);
    const saleDate = new Date(timestamp);

    return cycles.find(cycle => {
      const inicio = new Date(cycle.data_inicio);
      const fim = new Date(cycle.data_fim);
      return saleDate >= inicio && saleDate <= fim;
    }) || null;
  }

  async migrateSalesCycleId(vendedor_id: string): Promise<{ total: number; updated: number; errors: string[] }> {
    const db = await this.ensureDB();
    const sales = await this.getAllSales(vendedor_id);
    let updated = 0;
    const errors: string[] = [];

    for (const sale of sales) {
      try {
        const correctCycle = await this.findCycleByTimestamp(sale.vendedor_id, sale.timestamp);
        const correctCycleId = correctCycle?.id;

        if (sale.cycle_id !== correctCycleId) {
          await this.updateSale(sale.id, { cycle_id: correctCycleId });
          updated++;
          console.log(`✅ Venda ${sale.id} atualizada: cycle_id ${sale.cycle_id} → ${correctCycleId}`);
        }
      } catch (error) {
        const errorMsg = `Erro ao atualizar venda ${sale.id}: ${error}`;
        errors.push(errorMsg);
        console.error(errorMsg);
      }
    }

    return {
      total: sales.length,
      updated,
      errors,
    };
  }

  async getAllMetaCycles(vendedor_id: string): Promise<MetaCycle[]> {
    const db = await this.ensureDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(['meta_cycles'], 'readonly');
      const store = transaction.objectStore('meta_cycles');
      const index = store.index('vendedor_id');
      const request = index.getAll(vendedor_id);

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async addCoachHistory(history: Omit<CoachHistory, 'id'>): Promise<CoachHistory> {
    const db = await this.ensureDB();
    const newHistory: CoachHistory = {
      ...history,
      id: uuidv4(),
    };

    return new Promise((resolve, reject) => {
      const transaction = db.transaction(['coach_history'], 'readwrite');
      const store = transaction.objectStore('coach_history');
      const request = store.add(newHistory);

      request.onsuccess = () => resolve(newHistory);
      request.onerror = () => reject(request.error);
    });
  }

  async getCoachHistory(vendedor_id: string): Promise<CoachHistory[]> {
    const db = await this.ensureDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(['coach_history'], 'readonly');
      const store = transaction.objectStore('coach_history');
      const index = store.index('vendedor_id');
      const request = index.getAll(vendedor_id);

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async exportData(vendedor_id: string): Promise<string> {
    const sales = await this.getAllSales(vendedor_id);
    const vips = await this.getAllVIPs(vendedor_id);
    const cycles = await this.getAllMetaCycles(vendedor_id);
    const history = await this.getCoachHistory(vendedor_id);
    const pedidos = await this.getAllPedidos(vendedor_id);

    const exportData = {
      version: '2.0.0',
      exported_at: new Date().toISOString(),
      vendedor_id,
      data: {
        sales,
        vips,
        meta_cycles: cycles,
        coach_history: history,
        pedidos,
      },
    };

    return JSON.stringify(exportData, null, 2);
  }

  async importData(jsonData: string): Promise<void> {
    const data = JSON.parse(jsonData);
    const { sales, vips, meta_cycles, coach_history, pedidos = [] } = data.data;

    const db = await this.ensureDB();

    for (const sale of sales) {
      const transaction = db.transaction(['sales'], 'readwrite');
      const store = transaction.objectStore('sales');
      await new Promise((resolve, reject) => {
        const request = store.put(sale);
        request.onsuccess = () => resolve(undefined);
        request.onerror = () => reject(request.error);
      });
    }

    for (const vip of vips) {
      const transaction = db.transaction(['vips'], 'readwrite');
      const store = transaction.objectStore('vips');
      await new Promise((resolve, reject) => {
        const request = store.put(vip);
        request.onsuccess = () => resolve(undefined);
        request.onerror = () => reject(request.error);
      });
    }

    for (const cycle of meta_cycles) {
      const transaction = db.transaction(['meta_cycles'], 'readwrite');
      const store = transaction.objectStore('meta_cycles');
      await new Promise((resolve, reject) => {
        const request = store.put(cycle);
        request.onsuccess = () => resolve(undefined);
        request.onerror = () => reject(request.error);
      });
    }

    for (const hist of coach_history) {
      const transaction = db.transaction(['coach_history'], 'readwrite');
      const store = transaction.objectStore('coach_history');
      await new Promise((resolve, reject) => {
        const request = store.put(hist);
        request.onsuccess = () => resolve(undefined);
        request.onerror = () => reject(request.error);
      });
    }

    for (const pedido of pedidos) {
      const transaction = db.transaction(['pedidos'], 'readwrite');
      const store = transaction.objectStore('pedidos');
      await new Promise((resolve, reject) => {
        const request = store.put(pedido);
        request.onsuccess = () => resolve(undefined);
        request.onerror = () => reject(request.error);
      });
    }
  }

  async addPedido(pedido: Omit<Pedido, 'id' | 'created_at' | 'updated_at'>): Promise<Pedido> {
    const db = await this.ensureDB();
    const now = new Date().toISOString();
    const newPedido: Pedido = {
      ...pedido,
      id: uuidv4(),
      created_at: now,
      updated_at: now,
    };

    return new Promise((resolve, reject) => {
      const transaction = db.transaction(['pedidos'], 'readwrite');
      const store = transaction.objectStore('pedidos');
      const request = store.add(newPedido);

      request.onsuccess = () => resolve(newPedido);
      request.onerror = () => reject(request.error);
    });
  }

  async updatePedido(id: string, updates: Partial<Pedido>): Promise<void> {
    const db = await this.ensureDB();
    const pedido = await this.getPedido(id);
    if (!pedido) throw new Error('Pedido not found');

    const updatedPedido = {
      ...pedido,
      ...updates,
      id: pedido.id,
      updated_at: new Date().toISOString(),
    };

    return new Promise((resolve, reject) => {
      const transaction = db.transaction(['pedidos'], 'readwrite');
      const store = transaction.objectStore('pedidos');
      const request = store.put(updatedPedido);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async getPedido(id: string): Promise<Pedido | null> {
    const db = await this.ensureDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(['pedidos'], 'readonly');
      const store = transaction.objectStore('pedidos');
      const request = store.get(id);

      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    });
  }

  async getAllPedidos(vendedor_id: string): Promise<Pedido[]> {
    const db = await this.ensureDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(['pedidos'], 'readonly');
      const store = transaction.objectStore('pedidos');
      const index = store.index('vendedor_id');
      const request = index.getAll(vendedor_id);

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async getPedidosByCliente(cliente_id: string): Promise<Pedido[]> {
    const db = await this.ensureDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(['pedidos'], 'readonly');
      const store = transaction.objectStore('pedidos');
      const index = store.index('cliente_id');
      const request = index.getAll(cliente_id);

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async addCommissionRecord(commission: Omit<CommissionRecord, 'id' | 'created_at'>): Promise<CommissionRecord> {
    const db = await this.ensureDB();
    const now = new Date().toISOString();
    const newCommission: CommissionRecord = {
      ...commission,
      id: uuidv4(),
      created_at: now,
    };

    return new Promise((resolve, reject) => {
      const transaction = db.transaction(['commissions'], 'readwrite');
      const store = transaction.objectStore('commissions');
      const request = store.add(newCommission);

      request.onsuccess = () => resolve(newCommission);
      request.onerror = () => reject(request.error);
    });
  }

  async getCommissionsByCycle(vendedor_id: string, cycle_id: string): Promise<CommissionRecord[]> {
    const db = await this.ensureDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(['commissions'], 'readonly');
      const store = transaction.objectStore('commissions');
      const index = store.index('cycle_id');
      const request = index.getAll(cycle_id);

      request.onsuccess = () => {
        const allCommissions = request.result;
        const filtered = allCommissions.filter(c => c.vendedor_id === vendedor_id);
        resolve(filtered);
      };
      request.onerror = () => reject(request.error);
    });
  }

  async getTotalCommissionByCycle(vendedor_id: string, cycle_id: string): Promise<number> {
    const commissions = await this.getCommissionsByCycle(vendedor_id, cycle_id);
    return commissions.reduce((sum, c) => sum + c.commission_value, 0);
  }

  async addNotificationRecord(notification: Omit<NotificationRecord, 'id' | 'shown_at'>): Promise<NotificationRecord> {
    const db = await this.ensureDB();
    const now = new Date().toISOString();
    const newNotification: NotificationRecord = {
      ...notification,
      id: uuidv4(),
      shown_at: now,
    };

    return new Promise((resolve, reject) => {
      const transaction = db.transaction(['notifications'], 'readwrite');
      const store = transaction.objectStore('notifications');
      const request = store.add(newNotification);

      request.onsuccess = () => resolve(newNotification);
      request.onerror = () => reject(request.error);
    });
  }

  async getNotificationsByVendedor(vendedor_id: string): Promise<NotificationRecord[]> {
    const db = await this.ensureDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(['notifications'], 'readonly');
      const store = transaction.objectStore('notifications');
      const index = store.index('vendedor_id');
      const request = index.getAll(vendedor_id);

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async getUserPreferences(vendedor_id: string): Promise<UserPreferences | null> {
    const db = await this.ensureDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(['preferences'], 'readonly');
      const store = transaction.objectStore('preferences');
      const request = store.get(vendedor_id);

      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    });
  }

  async setUserPreferences(preferences: Omit<UserPreferences, 'updated_at'>): Promise<UserPreferences> {
    const db = await this.ensureDB();
    const now = new Date().toISOString();
    const updatedPreferences: UserPreferences = {
      ...preferences,
      updated_at: now,
    };

    return new Promise((resolve, reject) => {
      const transaction = db.transaction(['preferences'], 'readwrite');
      const store = transaction.objectStore('preferences');
      const request = store.put(updatedPreferences);

      request.onsuccess = () => resolve(updatedPreferences);
      request.onerror = () => reject(request.error);
    });
  }

  async getCommissionConfig(storeId: string, cycleId: string): Promise<CommissionConfig | null> {
    const db = await this.ensureDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(['commission_configs'], 'readonly');
      const store = transaction.objectStore('commission_configs');
      const index = store.index('cycle_id');
      const request = index.getAll(cycleId);

      request.onsuccess = () => {
        const configs = request.result;
        const config = configs.find((c: CommissionConfig) => c.store_id === storeId);
        resolve(config || null);
      };
      request.onerror = () => reject(request.error);
    });
  }

  async setCommissionConfig(config: Omit<CommissionConfig, 'id' | 'created_at' | 'updated_at'>): Promise<CommissionConfig> {
    const db = await this.ensureDB();
    const now = new Date().toISOString();

    const existing = await this.getCommissionConfig(config.store_id, config.cycle_id);

    if (existing) {
      const updated: CommissionConfig = {
        ...existing,
        ...config,
        updated_at: now,
      };

      return new Promise((resolve, reject) => {
        const transaction = db.transaction(['commission_configs'], 'readwrite');
        const store = transaction.objectStore('commission_configs');
        const request = store.put(updated);

        request.onsuccess = () => resolve(updated);
        request.onerror = () => reject(request.error);
      });
    } else {
      const newConfig: CommissionConfig = {
        ...config,
        id: uuidv4(),
        created_at: now,
        updated_at: now,
      };

      return new Promise((resolve, reject) => {
        const transaction = db.transaction(['commission_configs'], 'readwrite');
        const store = transaction.objectStore('commission_configs');
        const request = store.add(newConfig);

        request.onsuccess = () => resolve(newConfig);
        request.onerror = () => reject(request.error);
      });
    }
  }

  async addMetaHistory(history: Omit<MetaHistory, 'id' | 'created_at'>): Promise<MetaHistory> {
    const db = await this.ensureDB();
    const now = new Date().toISOString();
    const newHistory: MetaHistory = {
      ...history,
      id: uuidv4(),
      created_at: now,
    };

    return new Promise((resolve, reject) => {
      const transaction = db.transaction(['meta_history'], 'readwrite');
      const store = transaction.objectStore('meta_history');
      const request = store.add(newHistory);

      request.onsuccess = () => resolve(newHistory);
      request.onerror = () => reject(request.error);
    });
  }

  async getMetaHistory(cycleId: string): Promise<MetaHistory[]> {
    const db = await this.ensureDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(['meta_history'], 'readonly');
      const store = transaction.objectStore('meta_history');
      const index = store.index('cycle_id');
      const request = index.getAll(cycleId);

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async addCycleArchive(archive: Omit<CycleArchive, 'id' | 'created_at'>): Promise<CycleArchive> {
    const db = await this.ensureDB();
    const now = new Date().toISOString();
    const newArchive: CycleArchive = {
      ...archive,
      id: uuidv4(),
      created_at: now,
    };

    return new Promise((resolve, reject) => {
      const transaction = db.transaction(['cycle_archives'], 'readwrite');
      const store = transaction.objectStore('cycle_archives');
      const request = store.add(newArchive);

      request.onsuccess = () => resolve(newArchive);
      request.onerror = () => reject(request.error);
    });
  }

  async getCycleArchives(vendedor_id: string): Promise<CycleArchive[]> {
    const db = await this.ensureDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(['cycle_archives'], 'readonly');
      const store = transaction.objectStore('cycle_archives');
      const index = store.index('vendedor_id');
      const request = index.getAll(vendedor_id);

      request.onsuccess = () => {
        const archives = request.result;
        archives.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
        resolve(archives);
      };
      request.onerror = () => reject(request.error);
    });
  }

  async getCycleArchive(cycleId: string): Promise<CycleArchive | null> {
    const db = await this.ensureDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(['cycle_archives'], 'readonly');
      const store = transaction.objectStore('cycle_archives');
      const index = store.index('cycle_id');
      const request = index.get(cycleId);

      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    });
  }

  async getSalesByDateRange(vendedor_id: string, startDate: string, endDate: string): Promise<SaleRecord[]> {
    const db = await this.ensureDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(['sales'], 'readonly');
      const store = transaction.objectStore('sales');
      const index = store.index('vendedor_id');
      const request = index.getAll(vendedor_id);

      request.onsuccess = () => {
        const allSales = request.result;
        const start = new Date(startDate);
        const end = new Date(endDate);

        const filtered = allSales.filter(sale => {
          const saleDate = new Date(sale.timestamp);
          return saleDate >= start && saleDate <= end;
        });

        resolve(filtered);
      };
      request.onerror = () => reject(request.error);
    });
  }

  async archiveCycleAndCreateNew(
    oldCycle: MetaCycle,
    snapshot: CycleArchive['snapshot'],
    newCycleStart: string,
    newCycleEnd: string,
    newMetaValue: number
  ): Promise<{ archive: CycleArchive; newCycle: MetaCycle }> {
    const db = await this.ensureDB();

    const archivedCycle: MetaCycle = {
      ...oldCycle,
      status: 'archived',
      updated_at: new Date().toISOString(),
    };

    await new Promise<void>((resolve, reject) => {
      const transaction = db.transaction(['meta_cycles'], 'readwrite');
      const store = transaction.objectStore('meta_cycles');
      const request = store.put(archivedCycle);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });

    const archive = await this.addCycleArchive({
      cycle_id: oldCycle.id,
      vendedor_id: oldCycle.vendedor_id,
      snapshot,
      period_start: oldCycle.data_inicio,
      period_end: oldCycle.data_fim,
    });

    const newCycle = await this.setMetaCycle({
      vendedor_id: oldCycle.vendedor_id,
      data_inicio: newCycleStart,
      data_fim: newCycleEnd,
      meta_valor: newMetaValue,
      status: 'active',
    });

    await this.addMetaHistory({
      cycle_id: newCycle.id,
      vendedor_id: oldCycle.vendedor_id,
      old_start: oldCycle.data_inicio,
      old_end: oldCycle.data_fim,
      old_meta: oldCycle.meta_valor,
      new_start: newCycleStart,
      new_end: newCycleEnd,
      new_meta: newMetaValue,
      reason: 'cycle_end',
    });

    return { archive, newCycle };
  }

  async clearAll(): Promise<void> {
    const db = await this.ensureDB();
    const stores = ['sales', 'vips', 'meta_cycles', 'coach_history', 'pedidos', 'commissions', 'notifications', 'preferences', 'commission_configs', 'meta_history'];

    for (const storeName of stores) {
      await new Promise<void>((resolve, reject) => {
        const transaction = db.transaction([storeName], 'readwrite');
        const store = transaction.objectStore(storeName);
        const request = store.clear();

        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error);
      });
    }
  }
}

export const storage = new DiretrixStorage();
