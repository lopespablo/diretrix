import { useState } from 'react';
import { Play, CheckCircle, Circle, ChevronRight, ChevronLeft } from 'lucide-react';

interface TrainingDemoProps {
  onNavigate: (page: string) => void;
}

const modules = [
  {
    id: 1,
    title: 'Introdução ao L.O.P.E.S',
    description: 'Conheça o sistema completo de gestão e treinamento',
    videoId: 'dQw4w9WgXcQ',
    duration: '10 min',
  },
  {
    id: 2,
    title: 'Técnicas de Venda Moderna',
    description: 'Aprenda técnicas comprovadas para aumentar suas vendas',
    videoId: 'dQw4w9WgXcQ',
    duration: '15 min',
  },
  {
    id: 3,
    title: 'Atendimento de Excelência',
    description: 'Como encantar o cliente e garantir a venda',
    videoId: 'dQw4w9WgXcQ',
    duration: '12 min',
  },
  {
    id: 4,
    title: 'Fechamento e Pós-Venda',
    description: 'Técnicas de fechamento e fidelização de clientes',
    videoId: 'dQw4w9WgXcQ',
    duration: '18 min',
  },
  {
    id: 5,
    title: 'Gestão de Metas Pessoais',
    description: 'Como definir e alcançar suas metas de vendas',
    videoId: 'dQw4w9WgXcQ',
    duration: '14 min',
  },
];

export default function TrainingDemo({ onNavigate }: TrainingDemoProps) {
  const [completedModules, setCompletedModules] = useState<number[]>([1, 2]);
  const [currentModule, setCurrentModule] = useState(1);

  const toggleComplete = (id: number) => {
    if (completedModules.includes(id)) {
      setCompletedModules(completedModules.filter(m => m !== id));
    } else {
      setCompletedModules([...completedModules, id]);
    }
  };

  const progress = (completedModules.length / modules.length) * 100;
  const module = modules.find(m => m.id === currentModule) || modules[0];

  return (
    <div className="min-h-screen pt-24 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">
            Centro de <span className="bg-gradient-to-r from-cyan-400 to-purple-600 bg-clip-text text-transparent">Treinamento</span>
          </h1>
          <p className="text-gray-400">Aprenda técnicas avançadas de vendas</p>
        </div>

        <div className="mb-8 p-6 bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl border border-cyan-500/30">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-white">Seu Progresso</h3>
            <span className="text-2xl font-bold text-cyan-400">{progress.toFixed(0)}%</span>
          </div>
          <div className="w-full bg-gray-700 rounded-full h-4 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-cyan-500 to-purple-600 transition-all duration-500 rounded-full relative overflow-hidden"
              style={{ width: `${progress}%` }}
            >
              <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
            </div>
          </div>
          <p className="text-gray-400 text-sm mt-2">{completedModules.length} de {modules.length} módulos concluídos</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl border border-gray-700 overflow-hidden">
              <div className="aspect-video bg-black relative">
                <iframe
                  className="w-full h-full"
                  src={`https://www.youtube.com/embed/${module.videoId}`}
                  title={module.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                ></iframe>
              </div>
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h2 className="text-2xl font-bold text-white mb-2">{module.title}</h2>
                    <p className="text-gray-400">{module.description}</p>
                  </div>
                  <button
                    onClick={() => toggleComplete(module.id)}
                    className={`p-2 rounded-lg transition-all ${
                      completedModules.includes(module.id)
                        ? 'bg-green-500/20 text-green-400'
                        : 'bg-gray-700 text-gray-400 hover:bg-gray-600'
                    }`}
                  >
                    <CheckCircle size={24} />
                  </button>
                </div>

                <div className="flex items-center justify-between pt-6 border-t border-gray-700">
                  <button
                    onClick={() => setCurrentModule(Math.max(1, currentModule - 1))}
                    disabled={currentModule === 1}
                    className="flex items-center space-x-2 px-4 py-2 bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors"
                  >
                    <ChevronLeft size={20} className="text-gray-300" />
                    <span className="text-gray-300">Anterior</span>
                  </button>

                  <button
                    onClick={() => setCurrentModule(Math.min(modules.length, currentModule + 1))}
                    disabled={currentModule === modules.length}
                    className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:shadow-lg hover:shadow-cyan-500/50 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-all"
                  >
                    <span className="text-white">Próximo</span>
                    <ChevronRight size={20} className="text-white" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-xl font-bold text-white">Módulos de Treinamento</h3>
            {modules.map((m) => (
              <button
                key={m.id}
                onClick={() => setCurrentModule(m.id)}
                className={`w-full text-left p-4 rounded-xl border transition-all ${
                  currentModule === m.id
                    ? 'bg-gradient-to-br from-cyan-500/20 to-purple-600/20 border-cyan-500'
                    : 'bg-gray-800/50 border-gray-700 hover:border-gray-600'
                }`}
              >
                <div className="flex items-start space-x-3">
                  <div className="mt-1">
                    {completedModules.includes(m.id) ? (
                      <CheckCircle size={20} className="text-green-400" />
                    ) : (
                      <Circle size={20} className="text-gray-500" />
                    )}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-white mb-1">{m.title}</h4>
                    <p className="text-sm text-gray-400">{m.duration}</p>
                  </div>
                  <Play size={16} className="text-cyan-400 mt-1" />
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
