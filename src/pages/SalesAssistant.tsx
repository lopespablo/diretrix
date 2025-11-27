import { useState } from 'react';
import { MessageCircle, Send, Lightbulb, Sparkles, BookOpen, TrendingUp, Star, Zap, CheckCircle2 } from 'lucide-react';
import { searchCoachResponses, CoachResponse } from '../data/coachResponses';

export default function SalesAssistant() {
  const [input, setInput] = useState('');
  const [responses, setResponses] = useState<CoachResponse[]>([]);
  const [userQuestion, setUserQuestion] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    setIsTyping(true);
    setUserQuestion(input);

    setTimeout(() => {
      const foundResponses = searchCoachResponses(input);

      if (foundResponses.length > 0) {
        setResponses(foundResponses);
      } else {
        setResponses([
          {
            fala: 'Não encontrei uma resposta específica pra essa dúvida, mas lembra: sempre seja genuíno, ouça o cliente e foque em resolver o problema dele, não em empurrar produto.',
            tatica: 'Mantenha o atendimento consultivo e natural.',
            explicacao: 'Cliente compra de quem entende e ajuda, não de quem vende.',
          },
        ]);
      }

      setIsTyping(false);
    }, 800);

    setInput('');
  };

  const quickQuestions = [
    'Cliente disse que só está olhando',
    'Tá caro',
    'Vai pensar e volta depois',
    'Não quer provar',
    'Como fechar venda',
    'Cliente indeciso',
    'Como abordar cliente',
    'Aumentar ticket médio',
  ];

  const handleQuickQuestion = (question: string) => {
    setInput(question);
    setTimeout(() => {
      const form = document.querySelector('form');
      if (form) {
        form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
      }
    }, 100);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900/20 to-gray-900 pt-20 px-3 sm:px-4 pb-32 overflow-x-hidden">
      <div className="max-w-4xl mx-auto w-full">
        <div className="text-center mb-6 sm:mb-8">
          <div className="flex items-center justify-center mb-3 sm:mb-4">
            <div className="w-14 h-14 sm:w-16 sm:h-16 bg-gradient-to-br from-purple-500 to-pink-600 rounded-2xl flex items-center justify-center shadow-xl">
              <Sparkles className="w-7 h-7 sm:w-8 sm:h-8 text-white" />
            </div>
          </div>
          <h1 className="text-responsive-3xl font-bold text-white mb-2 px-2">Diretrix Coach</h1>
          <p className="text-responsive-base text-gray-400 px-2">Seu assistente de vendas com respostas prontas</p>
          <p className="text-responsive-sm text-cyan-400 mt-2 px-2">Digite sua dúvida ou objeção e receba táticas práticas</p>
        </div>

        <form onSubmit={handleSubmit} className="mb-6">
          <div className="relative">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ex: Cliente disse que tá caro..."
              className="w-full px-4 sm:px-6 py-3 sm:py-4 bg-black/30 border-2 border-purple-500/30 rounded-2xl text-white placeholder-gray-500 focus:outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-400/30 pr-12 sm:pr-14 text-responsive-base"
            />
            <button
              type="submit"
              disabled={!input.trim() || isTyping}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-3 bg-gradient-to-r from-purple-500 to-pink-600 rounded-xl hover:scale-110 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
            >
              <Send className="w-5 h-5 text-white" />
            </button>
          </div>
        </form>

        {!userQuestion && (
          <div className="mb-8">
            <p className="text-gray-400 text-sm mb-3 flex items-center space-x-2">
              <Lightbulb className="w-4 h-4 text-yellow-400" />
              <span>Dúvidas comuns:</span>
            </p>
            <div className="grid sm:grid-cols-2 gap-2">
              {quickQuestions.map((question, index) => (
                <button
                  key={index}
                  onClick={() => handleQuickQuestion(question)}
                  className="px-3 sm:px-4 py-2.5 sm:py-3 bg-purple-500/10 border border-purple-500/30 rounded-xl text-left text-gray-300 hover:bg-purple-500/20 hover:border-purple-500/50 transition-all text-responsive-sm touch-manipulation"
                >
                  {question}
                </button>
              ))}
            </div>
          </div>
        )}

        {isTyping && (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
              <p className="text-purple-400 font-semibold">Analisando sua dúvida...</p>
            </div>
          </div>
        )}

        {!isTyping && userQuestion && (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-purple-500/20 to-pink-600/20 border-2 border-purple-500/50 rounded-2xl p-6">
              <div className="flex items-start space-x-3">
                <MessageCircle className="w-6 h-6 text-purple-400 flex-shrink-0 mt-1" />
                <div>
                  <p className="text-sm text-purple-300 mb-1">Sua dúvida:</p>
                  <p className="text-white text-lg font-semibold">{userQuestion}</p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              {responses.map((response, index) => (
                <div
                  key={index}
                  className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 border border-cyan-500/30 rounded-2xl p-4 sm:p-6 hover:border-cyan-500/50 transition-all"
                >
                  <div className="flex items-center space-x-2 mb-4">
                    <div className="w-8 h-8 bg-cyan-500/20 rounded-lg flex items-center justify-center">
                      <span className="text-cyan-400 font-bold">{index + 1}</span>
                    </div>
                    <h3 className="text-cyan-400 font-bold text-lg">Resposta Pronta</h3>
                  </div>

                  <div className="space-y-4">
                    <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-4">
                      <div className="flex items-center space-x-2 mb-2">
                        <MessageCircle className="w-5 h-5 text-green-400" />
                        <p className="text-green-300 font-semibold text-sm">🎯 O que falar:</p>
                      </div>
                      <p className="text-white text-base leading-relaxed">"{response.fala}"</p>
                    </div>

                    <div className="bg-orange-500/10 border border-orange-500/30 rounded-xl p-4">
                      <div className="flex items-center space-x-2 mb-2">
                        <TrendingUp className="w-5 h-5 text-orange-400" />
                        <p className="text-orange-300 font-semibold text-sm">🧠 Tática aplicada:</p>
                      </div>
                      <p className="text-gray-300 text-base leading-relaxed">{response.tatica}</p>
                    </div>

                    {response.alternativas && response.alternativas.length > 0 && (
                      <div className="bg-purple-500/10 border border-purple-500/30 rounded-xl p-4">
                        <div className="flex items-center space-x-2 mb-3">
                          <CheckCircle2 className="w-5 h-5 text-purple-400" />
                          <p className="text-purple-300 font-semibold text-sm">💬 Alternativas:</p>
                        </div>
                        <div className="space-y-2">
                          {response.alternativas.map((alt, idx) => (
                            <div key={idx} className="flex items-start space-x-2">
                              <span className="text-purple-400 text-sm mt-0.5">•</span>
                              <p className="text-gray-300 text-sm leading-relaxed">"{alt}"</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4">
                      <div className="flex items-center space-x-2 mb-2">
                        <BookOpen className="w-5 h-5 text-blue-400" />
                        <p className="text-blue-300 font-semibold text-sm">🔑 Por que funciona:</p>
                      </div>
                      <p className="text-gray-300 text-base leading-relaxed">{response.explicacao}</p>
                    </div>

                    {response.bonus && (
                      <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4">
                        <div className="flex items-center space-x-2 mb-2">
                          <Zap className="w-5 h-5 text-yellow-400" />
                          <p className="text-yellow-300 font-semibold text-sm">🔥 Sugestão Bônus:</p>
                        </div>
                        <p className="text-gray-300 text-base leading-relaxed">{response.bonus}</p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-gradient-to-r from-purple-500/10 to-pink-600/10 border border-purple-500/30 rounded-2xl p-5">
              <div className="flex items-start space-x-3">
                <Star className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-1" />
                <div>
                  <p className="text-purple-300 font-semibold mb-1">💡 Lembre-se:</p>
                  <p className="text-gray-300 text-sm leading-relaxed">
                    Adapte a linguagem ao seu jeito. O importante é ser genuíno, ouvir o cliente e focar em ajudar, não em empurrar. Vendedor que parece consultor vende mais!
                  </p>
                </div>
              </div>
            </div>

            <button
              onClick={() => {
                setUserQuestion('');
                setResponses([]);
              }}
              className="w-full py-3 bg-gradient-to-r from-purple-500 to-pink-600 text-white font-bold rounded-xl hover:scale-105 transition-all"
            >
              Fazer Nova Pergunta
            </button>
          </div>
        )}

        {!userQuestion && !isTyping && (
          <div className="bg-gradient-to-br from-purple-500/10 to-pink-600/10 border border-purple-500/30 rounded-2xl p-8 text-center">
            <Sparkles className="w-16 h-16 text-purple-400 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">Como funciona?</h3>
            <p className="text-gray-400 mb-6 max-w-md mx-auto">
              Digite qualquer dúvida sobre vendas, objeções de clientes ou táticas de fechamento. O Coach vai te dar respostas prontas, práticas e no estilo Pablo.
            </p>
            <div className="grid sm:grid-cols-3 gap-4 text-left max-w-2xl mx-auto">
              <div className="bg-black/30 rounded-xl p-4">
                <MessageCircle className="w-6 h-6 text-green-400 mb-2" />
                <p className="text-white font-semibold text-sm mb-1">Fala Pronta</p>
                <p className="text-gray-400 text-xs">O que você deve dizer ao cliente</p>
              </div>
              <div className="bg-black/30 rounded-xl p-4">
                <TrendingUp className="w-6 h-6 text-orange-400 mb-2" />
                <p className="text-white font-semibold text-sm mb-1">Tática</p>
                <p className="text-gray-400 text-xs">A estratégia por trás da resposta</p>
              </div>
              <div className="bg-black/30 rounded-xl p-4">
                <BookOpen className="w-6 h-6 text-blue-400 mb-2" />
                <p className="text-white font-semibold text-sm mb-1">Explicação</p>
                <p className="text-gray-400 text-xs">Por que essa abordagem funciona</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
