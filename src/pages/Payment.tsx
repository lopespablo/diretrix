import { useState } from 'react';
import { Check, CreditCard, Zap, Shield, Star } from 'lucide-react';
import Logo from '../components/Logo';

interface PaymentProps {
  onNavigate: (page: string) => void;
}

export default function Payment({ onNavigate }: PaymentProps) {
  const [selectedPlan, setSelectedPlan] = useState('pro');

  const plans = [
    {
      id: 'basic',
      name: 'Básico',
      price: 297,
      description: 'Ideal para pequenas equipes começando',
      features: [
        'Até 5 vendedores',
        'Dashboard básico',
        'Relatórios semanais',
        'Suporte por email',
        '3 módulos de treinamento',
      ],
      color: 'from-slate-500 to-slate-600',
      popular: false,
    },
    {
      id: 'pro',
      name: 'Profissional',
      price: 597,
      description: 'Mais popular para equipes em crescimento',
      features: [
        'Até 15 vendedores',
        'Dashboards completos',
        'Relatórios em tempo real',
        'Suporte prioritário',
        'Todos os módulos de treinamento',
        'Gincanas e desafios',
        'Cadastro VIP ilimitado',
        'Rankings personalizados',
      ],
      color: 'from-cyan-500 to-blue-600',
      popular: true,
    },
    {
      id: 'enterprise',
      name: 'Empresarial',
      price: 997,
      description: 'Para grandes equipes de vendas',
      features: [
        'Vendedores ilimitados',
        'Dashboards avançados',
        'Analytics com IA',
        'Suporte 24/7 dedicado',
        'Treinamento personalizado',
        'Consultoria mensal',
        'API e integrações',
        'White label',
        'Gerente de conta dedicado',
      ],
      color: 'from-purple-500 to-pink-600',
      popular: false,
    },
  ];

  const paymentMethods = [
    {
      id: 'pagseguro',
      name: 'PagSeguro',
      logo: '💳',
      description: 'Cartão de crédito, débito e PIX',
    },
    {
      id: 'mercadopago',
      name: 'Mercado Pago',
      logo: '💰',
      description: 'Todas as formas de pagamento',
    },
    {
      id: 'stripe',
      name: 'Stripe',
      logo: '🔒',
      description: 'Pagamento internacional seguro',
    },
  ];

  const handlePayment = (method: string) => {
    const selectedPlanData = plans.find((p) => p.id === selectedPlan);
    alert(
      `Pagamento confirmado!\n\nPlano: ${selectedPlanData?.name}\nValor: R$ ${selectedPlanData?.price}/mês\nMétodo: ${method}\n\nVocê será redirecionado para acessar seus dashboards e treinamentos.`
    );
    onNavigate('seller-dashboard');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 pt-20 pb-12">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-12">
          <div className="flex justify-center mb-6">
            <Logo variant="full" className="h-16" theme="light" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Escolha o plano ideal para sua{' '}
            <span className="bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
              equipe
            </span>
          </h1>
          <p className="text-xl text-gray-400 mb-6">
            Transforme suas vendas com L.O.P.E.S. Cancele quando quiser.
          </p>
          <div className="inline-flex items-center space-x-2 px-4 py-2 bg-green-500/10 border border-green-500/30 rounded-full">
            <Shield className="text-green-400" size={18} />
            <span className="text-green-400 font-medium">Garantia de 7 dias - 100% do seu dinheiro de volta</span>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-12">
          {plans.map((plan) => (
            <div
              key={plan.id}
              onClick={() => setSelectedPlan(plan.id)}
              className={`relative cursor-pointer rounded-2xl p-8 transition-all duration-300 ${
                selectedPlan === plan.id
                  ? 'bg-gradient-to-br from-slate-800/80 to-slate-900/80 border-2 border-cyan-500 shadow-lg shadow-cyan-500/50 transform scale-105'
                  : 'bg-gradient-to-br from-slate-800/50 to-slate-900/50 border border-slate-700 hover:border-slate-600'
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <div className="px-4 py-1 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full flex items-center space-x-1 shadow-lg">
                    <Star size={14} className="text-white" />
                    <span className="text-white text-sm font-bold">Mais Popular</span>
                  </div>
                </div>
              )}

              <div className="text-center mb-6">
                <h3 className="text-2xl font-bold text-white mb-2">{plan.name}</h3>
                <p className="text-gray-400 text-sm mb-4">{plan.description}</p>
                <div className="flex items-baseline justify-center">
                  <span className="text-gray-400 text-xl">R$</span>
                  <span className="text-5xl font-bold text-white mx-2">{plan.price}</span>
                  <span className="text-gray-400">/mês</span>
                </div>
              </div>

              <ul className="space-y-3 mb-8">
                {plan.features.map((feature, index) => (
                  <li key={index} className="flex items-start space-x-3">
                    <Check className="text-cyan-400 flex-shrink-0 mt-0.5" size={18} />
                    <span className="text-gray-300 text-sm">{feature}</span>
                  </li>
                ))}
              </ul>

              <button
                className={`w-full py-3 rounded-xl font-semibold transition-all ${
                  selectedPlan === plan.id
                    ? `bg-gradient-to-r ${plan.color} text-white shadow-lg hover:shadow-xl`
                    : 'bg-slate-700/50 text-white hover:bg-slate-700 border border-slate-600'
                }`}
              >
                {selectedPlan === plan.id ? 'Selecionado' : 'Selecionar Plano'}
              </button>
            </div>
          ))}
        </div>

        <div className="max-w-3xl mx-auto">
          <div className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 border border-cyan-500/20 rounded-2xl p-8">
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center space-x-3">
              <CreditCard className="text-cyan-400" size={28} />
              <span>Escolha a forma de pagamento</span>
            </h2>

            <div className="grid md:grid-cols-3 gap-4 mb-8">
              {paymentMethods.map((method) => (
                <button
                  key={method.id}
                  onClick={() => handlePayment(method.name)}
                  className="group bg-slate-700/30 border border-slate-600 hover:border-cyan-500 rounded-xl p-6 transition-all hover:bg-slate-700/50"
                >
                  <div className="text-4xl mb-3">{method.logo}</div>
                  <h3 className="text-white font-semibold mb-2">{method.name}</h3>
                  <p className="text-gray-400 text-sm">{method.description}</p>
                </button>
              ))}
            </div>

            <div className="bg-slate-900/50 border border-slate-700 rounded-xl p-6">
              <h3 className="text-white font-semibold mb-4">Resumo do Pedido</h3>
              <div className="flex justify-between items-center mb-4 pb-4 border-b border-slate-700">
                <div>
                  <div className="text-white font-medium">
                    Plano {plans.find((p) => p.id === selectedPlan)?.name}
                  </div>
                  <div className="text-gray-400 text-sm">Cobrança mensal</div>
                </div>
                <div className="text-2xl font-bold text-white">
                  R$ {plans.find((p) => p.id === selectedPlan)?.price}
                </div>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex items-center space-x-2 text-green-400">
                  <Check size={16} />
                  <span>Acesso imediato a todos os recursos</span>
                </div>
                <div className="flex items-center space-x-2 text-green-400">
                  <Check size={16} />
                  <span>Cancele quando quiser</span>
                </div>
                <div className="flex items-center space-x-2 text-green-400">
                  <Check size={16} />
                  <span>Suporte especializado</span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 grid md:grid-cols-3 gap-6">
            <div className="bg-slate-800/30 border border-slate-700 rounded-xl p-6 text-center">
              <Zap className="text-yellow-400 mx-auto mb-3" size={32} />
              <h3 className="text-white font-semibold mb-2">Ativação Imediata</h3>
              <p className="text-gray-400 text-sm">Comece a usar agora mesmo</p>
            </div>
            <div className="bg-slate-800/30 border border-slate-700 rounded-xl p-6 text-center">
              <Shield className="text-green-400 mx-auto mb-3" size={32} />
              <h3 className="text-white font-semibold mb-2">100% Seguro</h3>
              <p className="text-gray-400 text-sm">Pagamento criptografado</p>
            </div>
            <div className="bg-slate-800/30 border border-slate-700 rounded-xl p-6 text-center">
              <Star className="text-cyan-400 mx-auto mb-3" size={32} />
              <h3 className="text-white font-semibold mb-2">Sem Fidelidade</h3>
              <p className="text-gray-400 text-sm">Cancele a qualquer momento</p>
            </div>
          </div>

          <div className="mt-8 text-center">
            <button
              onClick={() => onNavigate('home')}
              className="text-gray-400 hover:text-white transition-colors"
            >
              Voltar para página inicial
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
