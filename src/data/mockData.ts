export interface MockSeller {
  id: string;
  name: string;
  sales: number;
  pieces: number;
  quota: number;
  level: 'bronze' | 'silver' | 'gold' | 'diamond' | 'legendary';
  xp: number;
  conversions: number;
  attempts: number;
}

export interface MockSale {
  id: string;
  sellerId: string;
  value: number;
  pieces: number;
  date: string;
  productType: string;
}

export interface MockChallenge {
  id: string;
  name: string;
  goal: number;
  prize: string;
  startDate: string;
  endDate: string;
  active: boolean;
}

export const mockSellers: MockSeller[] = [
  {
    id: '1',
    name: 'Emilly Santos',
    sales: 7500,
    pieces: 25,
    quota: 10000,
    level: 'gold',
    xp: 7500,
    conversions: 18,
    attempts: 25,
  },
  {
    id: '2',
    name: 'Arthur Silva',
    sales: 10200,
    pieces: 30,
    quota: 10000,
    level: 'diamond',
    xp: 10200,
    conversions: 22,
    attempts: 30,
  },
  {
    id: '3',
    name: 'Letícia Oliveira',
    sales: 12000,
    pieces: 35,
    quota: 10000,
    level: 'legendary',
    xp: 12000,
    conversions: 28,
    attempts: 35,
  },
  {
    id: '4',
    name: 'Gabriel Costa',
    sales: 4800,
    pieces: 18,
    quota: 10000,
    level: 'silver',
    xp: 4800,
    conversions: 12,
    attempts: 20,
  },
  {
    id: '5',
    name: 'Isabela Ferreira',
    sales: 1500,
    pieces: 8,
    quota: 10000,
    level: 'bronze',
    xp: 1500,
    conversions: 5,
    attempts: 12,
  },
];

export const mockSales: MockSale[] = [
  { id: '1', sellerId: '1', value: 1200, pieces: 4, date: '2025-10-01', productType: 'Calçados' },
  { id: '2', sellerId: '2', value: 1800, pieces: 6, date: '2025-10-01', productType: 'Roupas' },
  { id: '3', sellerId: '3', value: 2200, pieces: 7, date: '2025-10-01', productType: 'Acessórios' },
  { id: '4', sellerId: '1', value: 950, pieces: 3, date: '2025-10-02', productType: 'Calçados' },
  { id: '5', sellerId: '2', value: 1600, pieces: 5, date: '2025-10-02', productType: 'Roupas' },
];

export const mockChallenges: MockChallenge[] = [
  {
    id: '1',
    name: 'Desafio de Outubro',
    goal: 50000,
    prize: 'Bônus de R$ 500 + Troféu',
    startDate: '2025-10-01',
    endDate: '2025-10-31',
    active: true,
  },
  {
    id: '2',
    name: 'Corrida da Semana',
    goal: 15000,
    prize: 'Vale-presente R$ 200',
    startDate: '2025-10-01',
    endDate: '2025-10-07',
    active: true,
  },
];

export const getLevelInfo = (xp: number) => {
  if (xp < 2000) return { level: 'bronze', name: 'Bronze', icon: '🥉', color: '#CD7F32', next: 2000 };
  if (xp < 5000) return { level: 'silver', name: 'Prata', icon: '🥈', color: '#C0C0C0', next: 5000 };
  if (xp < 10000) return { level: 'gold', name: 'Ouro', icon: '🥇', color: '#FFD700', next: 10000 };
  if (xp < 20000) return { level: 'diamond', name: 'Diamante', icon: '💎', color: '#00D4FF', next: 20000 };
  return { level: 'legendary', name: 'Lendário', icon: '🔥', color: '#9D00FF', next: 999999 };
};

export const calculateProgress = (current: number, target: number) => {
  return Math.min((current / target) * 100, 100);
};

let localSellers = [...mockSellers];
let localSales = [...mockSales];

export const addSale = (sellerId: string, value: number, pieces: number, conversions: number, attempts: number) => {
  const seller = localSellers.find(s => s.id === sellerId);
  if (seller) {
    seller.sales += value;
    seller.pieces += pieces;
    seller.conversions += conversions;
    seller.attempts += attempts;
    seller.xp = seller.sales;

    const levelInfo = getLevelInfo(seller.xp);
    seller.level = levelInfo.level as any;

    localSales.push({
      id: `${Date.now()}`,
      sellerId,
      value,
      pieces,
      date: new Date().toISOString().split('T')[0],
      productType: 'Venda Direta',
    });
  }
  return localSellers;
};

export const updateQuota = (sellerId: string, newQuota: number) => {
  const seller = localSellers.find(s => s.id === sellerId);
  if (seller) {
    seller.quota = newQuota;
  }
  return localSellers;
};

export const getSellers = () => localSellers;
export const getSales = () => localSales;
export const getChallenges = () => mockChallenges;
