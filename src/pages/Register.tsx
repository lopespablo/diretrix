import { useState } from 'react';
import { ArrowLeft, CheckCircle, Loader } from 'lucide-react';
import { supabase } from '../lib/supabase';
import Logo from '../components/Logo';

interface RegisterProps {
  onNavigate: (page: string) => void;
}

interface LeadForm {
  name: string;
  company: string;
  whatsapp: string;
  email: string;
  interest: 'Treinamento' | 'Gestão' | 'Ambos';
}

export default function Register({ onNavigate }: RegisterProps) {
  const [formData, setFormData] = useState<LeadForm>({
    name: '',
    company: '',
    whatsapp: '',
    email: '',
    interest: 'Ambos',
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const { error: submitError } = await supabase.from('leads').insert([formData]);

      if (submitError) throw submitError;

      setSuccess(true);
      setFormData({
        name: '',
        company: '',
        whatsapp: '',
        email: '',
        interest: 'Ambos',
      });
    } catch (err) {
      setError('Erro ao enviar cadastro. Tente novamente.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 pt-24 px-4">
        <div className="max-w-2xl mx-auto">
          <div className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 border border-cyan-500/30 rounded-2xl p-12 text-center">
            <div className="w-20 h-20 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-green-500/50">
              <CheckCircle className="text-white" size={40} />
            </div>
            <h2 className="text-3xl font-bold text-white mb-4">Cadastro realizado com sucesso!</h2>
            <p className="text-gray-300 text-lg mb-8">
              Obrigado pelo seu interesse! Entraremos em contato em breve para apresentar o L.O.P.E.S.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => {
                  setSuccess(false);
                  onNavigate('home');
                }}
                className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-xl font-semibold shadow-lg shadow-cyan-500/50 hover:shadow-cyan-500/80 transform hover:scale-105 transition-all duration-300"
              >
                Voltar ao Início
              </button>
              <button
                onClick={() => {
                  setSuccess(false);
                  onNavigate('seller-dashboard');
                }}
                className="px-6 py-3 bg-slate-700/50 text-white rounded-xl font-semibold border border-cyan-500/30 hover:bg-slate-700 hover:border-cyan-500 transform hover:scale-105 transition-all duration-300"
              >
                Ver Demonstração
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 pt-24 px-4">
      <div className="max-w-2xl mx-auto">
        <button
          onClick={() => onNavigate('home')}
          className="flex items-center space-x-2 text-gray-400 hover:text-white mb-8 transition-colors"
        >
          <ArrowLeft size={20} />
          <span>Voltar</span>
        </button>

        <div className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 border border-cyan-500/30 rounded-2xl p-8 md:p-12">
          <div className="text-center mb-8">
            <div className="flex justify-center mb-6">
              <Logo variant="full" className="h-16" theme="light" />
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Cadastre-se e revolucione suas vendas
            </h1>
            <p className="text-gray-400 text-lg">
              Preencha o formulário e nossa equipe entrará em contato
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-white font-medium mb-2">Nome Completo</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                placeholder="Seu nome"
              />
            </div>

            <div>
              <label className="block text-white font-medium mb-2">Empresa</label>
              <input
                type="text"
                name="company"
                value={formData.company}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                placeholder="Nome da sua empresa"
              />
            </div>

            <div>
              <label className="block text-white font-medium mb-2">WhatsApp</label>
              <input
                type="tel"
                name="whatsapp"
                value={formData.whatsapp}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                placeholder="(00) 00000-0000"
              />
            </div>

            <div>
              <label className="block text-white font-medium mb-2">E-mail</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                placeholder="seu@email.com"
              />
            </div>

            <div>
              <label className="block text-white font-medium mb-2">Interesse</label>
              <select
                name="interest"
                value={formData.interest}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-xl text-white focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all"
              >
                <option value="Treinamento">Treinamento</option>
                <option value="Gestão">Gestão</option>
                <option value="Ambos">Ambos</option>
              </select>
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4">
                <p className="text-red-400">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full px-8 py-4 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-xl font-semibold text-lg shadow-lg shadow-cyan-500/50 hover:shadow-cyan-500/80 transform hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center space-x-2"
            >
              {loading ? (
                <>
                  <Loader className="animate-spin" size={20} />
                  <span>Enviando...</span>
                </>
              ) : (
                <span>Quero Transformar Minhas Vendas</span>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
