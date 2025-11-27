import { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle, Play, FileText, Presentation } from 'lucide-react';

import { Seller } from '../types';
import Logo from '../components/Logo';

interface TrainingProps {
  onNavigate: (page: string) => void;
  user: Seller | null;
}

export default function Training({ onNavigate }: TrainingProps) {
  const [currentModule, setCurrentModule] = useState(0);
  const [completedModules, setCompletedModules] = useState<number[]>([0, 1]);

  const modules = [
    {
      id: 1,
      title: 'Fundamentos de Vendas',
      description: 'Aprenda os conceitos básicos essenciais para iniciar sua jornada em vendas de alta performance',
      type: 'video',
      duration: '45 min',
      content: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      topics: [
        'O que é venda consultiva',
        'Perfil do vendedor de sucesso',
        'Entendendo o cliente',
        'Processo de vendas em 7 etapas',
      ],
    },
    {
      id: 2,
      title: 'Técnicas de Persuasão',
      description: 'Domine as principais técnicas de persuasão e influência para aumentar sua taxa de conversão',
      type: 'pdf',
      duration: '30 min',
      content: '/docs/persuasao.pdf',
      topics: [
        'Gatilhos mentais',
        'Linguagem corporal',
        'Storytelling em vendas',
        'Prova social e autoridade',
      ],
    },
    {
      id: 3,
      title: 'Fechamento de Vendas',
      description: 'Técnicas avançadas para fechar negócios com confiança e aumentar seu ticket médio',
      type: 'video',
      duration: '60 min',
      content: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      topics: [
        'Identificando sinais de compra',
        'Técnicas de fechamento',
        'Upsell e cross-sell',
        'Negociação efetiva',
      ],
    },
    {
      id: 4,
      title: 'Gestão de Objeções',
      description: 'Aprenda a transformar objeções em oportunidades e superar resistências do cliente',
      type: 'slides',
      duration: '40 min',
      content: '/slides/objecoes.pptx',
      topics: [
        'Tipos de objeções',
        'Técnica do espelhamento',
        'Framework de resposta',
        'Exercícios práticos',
      ],
    },
    {
      id: 5,
      title: 'Pós-Venda Eficiente',
      description: 'Construa relacionamentos duradouros e transforme clientes em promotores da sua marca',
      type: 'video',
      duration: '35 min',
      content: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      topics: [
        'Importância do pós-venda',
        'Follow-up estratégico',
        'Fidelização de clientes',
        'Indicações e referências',
      ],
    },
  ];

  const currentModuleData = modules[currentModule];
  const isCompleted = completedModules.includes(currentModule);
  const progress = (completedModules.length / modules.length) * 100;

  const handleComplete = () => {
    if (!completedModules.includes(currentModule)) {
      setCompletedModules([...completedModules, currentModule]);
    }
  };

  const handleNext = () => {
    if (currentModule < modules.length - 1) {
      setCurrentModule(currentModule + 1);
    }
  };

  const handlePrevious = () => {
    if (currentModule > 0) {
      setCurrentModule(currentModule - 1);
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'video':
        return <Play size={20} />;
      case 'pdf':
        return <FileText size={20} />;
      case 'slides':
        return <Presentation size={20} />;
      default:
        return <Play size={20} />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 pt-20 pb-12">
      <div className="max-w-7xl mx-auto px-4">
        <button
          onClick={() => onNavigate('seller-dashboard')}
          className="flex items-center space-x-2 text-gray-400 hover:text-white mb-8 transition-colors"
        >
          <ArrowLeft size={20} />
          <span>Voltar ao Dashboard</span>
        </button>

        <div className="mb-8">
          <div className="flex items-center space-x-3 mb-4">
            <Logo variant="icon" className="h-12 w-12" theme="light" />
            <h1 className="text-3xl md:text-4xl font-bold text-white">
              Treinamento de Alta Performance
            </h1>
          </div>
          <div className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 border border-cyan-500/20 rounded-xl p-6">
            <div className="flex justify-between items-center mb-3">
              <span className="text-white font-semibold">Seu Progresso</span>
              <span className="text-cyan-400 font-bold">{progress.toFixed(0)}%</span>
            </div>
            <div className="h-3 bg-slate-700/50 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-cyan-500 to-blue-600 transition-all duration-500"
                style={{ width: `${progress}%` }}
              >
                <div className="h-full bg-white opacity-20 animate-pulse"></div>
              </div>
            </div>
            <div className="mt-3 text-sm text-gray-400">
              {completedModules.length} de {modules.length} módulos concluídos
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 space-y-3">
            <h2 className="text-xl font-bold text-white mb-4">Módulos</h2>
            {modules.map((module, index) => {
              const completed = completedModules.includes(index);
              const isCurrent = currentModule === index;
              return (
                <button
                  key={module.id}
                  onClick={() => setCurrentModule(index)}
                  className={`w-full text-left p-4 rounded-xl transition-all ${
                    isCurrent
                      ? 'bg-gradient-to-r from-cyan-500 to-blue-600 shadow-lg shadow-cyan-500/50'
                      : completed
                      ? 'bg-green-500/10 border border-green-500/30 hover:border-green-500/50'
                      : 'bg-slate-700/30 border border-slate-600/30 hover:border-cyan-500/50'
                  }`}
                >
                  <div className="flex items-start space-x-3">
                    <div
                      className={`mt-1 ${
                        isCurrent
                          ? 'text-white'
                          : completed
                          ? 'text-green-400'
                          : 'text-cyan-400'
                      }`}
                    >
                      {completed ? <CheckCircle size={20} /> : getIcon(module.type)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <span
                          className={`text-xs font-semibold ${
                            isCurrent
                              ? 'text-white/80'
                              : completed
                              ? 'text-green-400'
                              : 'text-gray-400'
                          }`}
                        >
                          Módulo {index + 1}
                        </span>
                        <span
                          className={`text-xs ${
                            isCurrent ? 'text-white/80' : 'text-gray-400'
                          }`}
                        >
                          {module.duration}
                        </span>
                      </div>
                      <div
                        className={`font-semibold ${
                          isCurrent ? 'text-white' : completed ? 'text-white' : 'text-gray-300'
                        }`}
                      >
                        {module.title}
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-2">
            <div className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 border border-cyan-500/20 rounded-xl overflow-hidden">
              <div className="p-6 border-b border-slate-700">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <div className="text-sm text-cyan-400 font-semibold mb-1">
                      Módulo {currentModule + 1} de {modules.length}
                    </div>
                    <h2 className="text-2xl font-bold text-white">
                      {currentModuleData.title}
                    </h2>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="text-cyan-400">{getIcon(currentModuleData.type)}</div>
                    <span className="text-sm text-gray-400">{currentModuleData.duration}</span>
                  </div>
                </div>
                <p className="text-gray-400">{currentModuleData.description}</p>
              </div>

              <div className="p-6 bg-slate-900/50">
                {currentModuleData.type === 'video' ? (
                  <div className="aspect-video bg-slate-800/50 rounded-lg flex items-center justify-center border border-slate-700">
                    <div className="text-center">
                      <Play className="text-cyan-400 mx-auto mb-4" size={64} />
                      <p className="text-white font-semibold mb-2">Conteúdo em Vídeo</p>
                      <p className="text-gray-400 text-sm">
                        Demonstração do módulo de treinamento
                      </p>
                    </div>
                  </div>
                ) : currentModuleData.type === 'pdf' ? (
                  <div className="aspect-video bg-slate-800/50 rounded-lg flex items-center justify-center border border-slate-700">
                    <div className="text-center">
                      <FileText className="text-blue-400 mx-auto mb-4" size={64} />
                      <p className="text-white font-semibold mb-2">Material em PDF</p>
                      <p className="text-gray-400 text-sm mb-4">
                        Documento completo sobre o tema
                      </p>
                      <button className="px-6 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg font-semibold hover:shadow-lg transition-all">
                        Baixar PDF
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="aspect-video bg-slate-800/50 rounded-lg flex items-center justify-center border border-slate-700">
                    <div className="text-center">
                      <Presentation className="text-purple-400 mx-auto mb-4" size={64} />
                      <p className="text-white font-semibold mb-2">Apresentação</p>
                      <p className="text-gray-400 text-sm mb-4">
                        Slides interativos sobre o tema
                      </p>
                      <button className="px-6 py-2 bg-gradient-to-r from-purple-500 to-pink-600 text-white rounded-lg font-semibold hover:shadow-lg transition-all">
                        Abrir Slides
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="p-6 border-t border-slate-700">
                <h3 className="text-lg font-bold text-white mb-4">Conteúdo do Módulo</h3>
                <ul className="space-y-3">
                  {currentModuleData.topics.map((topic, index) => (
                    <li key={index} className="flex items-center space-x-3 text-gray-300">
                      <div className="w-6 h-6 rounded-full bg-cyan-500/20 text-cyan-400 flex items-center justify-center text-sm font-semibold">
                        {index + 1}
                      </div>
                      <span>{topic}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-6 bg-slate-900/50 border-t border-slate-700">
                <div className="flex flex-col sm:flex-row gap-4">
                  <button
                    onClick={handlePrevious}
                    disabled={currentModule === 0}
                    className="flex-1 px-6 py-3 bg-slate-700/50 text-white rounded-xl font-semibold border border-slate-600 hover:bg-slate-700 hover:border-cyan-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                  >
                    <ArrowLeft size={20} />
                    <span>Anterior</span>
                  </button>

                  {!isCompleted && (
                    <button
                      onClick={handleComplete}
                      className="flex-1 px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-green-500/50 transition-all flex items-center justify-center space-x-2"
                    >
                      <CheckCircle size={20} />
                      <span>Marcar como Concluído</span>
                    </button>
                  )}

                  <button
                    onClick={handleNext}
                    disabled={currentModule === modules.length - 1}
                    className="flex-1 px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-xl font-semibold shadow-lg shadow-cyan-500/50 hover:shadow-cyan-500/80 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                  >
                    <span>Próximo</span>
                    <ArrowRight size={20} />
                  </button>
                </div>
              </div>
            </div>

            {isCompleted && (
              <div className="mt-6 bg-gradient-to-r from-green-500/10 to-emerald-500/10 border border-green-500/30 rounded-xl p-6 flex items-center space-x-4">
                <CheckCircle className="text-green-400 flex-shrink-0" size={32} />
                <div>
                  <h3 className="text-lg font-bold text-white mb-1">Módulo Concluído!</h3>
                  <p className="text-gray-300">
                    Parabéns por completar este módulo. Continue aprendendo!
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
