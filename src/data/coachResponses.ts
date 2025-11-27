export interface CoachResponse {
  fala: string;
  tatica: string;
  alternativas?: string[];
  explicacao: string;
  bonus?: string;
}

export interface CoachKnowledge {
  keywords: string[];
  responses: CoachResponse[];
}

export const coachDatabase: CoachKnowledge[] = [
  {
    keywords: ['só olhando', 'so olhando', 'tô olhando', 'to olhando', 'apenas olhando', 'só dando uma olhada'],
    responses: [
      {
        fala: 'Perfeito, dá uma olhada com calma! Enquanto isso, te mostro o que mais sai hoje — só pra você ter uma ideia.',
        tatica: 'Redireciona o foco do cliente sem gerar resistência. Mantém controle da conversa com leveza.',
        alternativas: [
          'Show! Fica à vontade, dá uma olhada. Se quiser ver os mais procurados, te mostro rapidinho.',
          'Top, olha com calma. Aqui a galera tem curtido bastante esses modelos aqui, quer ver?'
        ],
        explicacao: 'O cliente sente liberdade, mas você mantém a atenção dele ativa.',
        bonus: 'Use o toque visual — mostre o produto, não apenas fale.'
      }
    ]
  },
  {
    keywords: ['tá caro', 'ta caro', 'muito caro', 'preço alto', 'caro demais', 'não vale', 'nao vale'],
    responses: [
      {
        fala: 'Depende do que você compara. Essa peça aqui tem uma qualidade que faz ela durar o dobro — vale cada centavo.',
        tatica: 'Redefine valor — mostra custo-benefício, não preço.',
        alternativas: [
          'Total, mas olha só a diferença da costura e o tecido — não é o mesmo padrão do comum.',
          'Sim, e é justamente por isso que sai muito rápido — o pessoal vê o custo, não só o preço.'
        ],
        explicacao: 'Transforma o preço em valor percebido.',
        bonus: 'Use ancoragem — compare com outro produto mais caro.'
      }
    ]
  },
  {
    keywords: ['vai pensar', 'vou pensar', 'volto depois', 'deixa eu ver', 'preciso pensar'],
    responses: [
      {
        fala: 'Show, pensa sim! Só te mostro um detalhe antes pra você não perder esse valor.',
        tatica: 'Gatilho de escassez leve + manutenção de conexão.',
        alternativas: [
          'Pensa sim, sem pressa. Só confere isso aqui pra ver se faz sentido pra você.',
          'Tranquilo, pensa com calma. Mas deixa eu te mostrar por que essa peça tá saindo bem.'
        ],
        explicacao: 'O vendedor não pressiona, mas mantém o desejo aceso.',
        bonus: 'Anote o contato e faça pós-venda natural ("lembra daquela peça que você curtiu?").'
      }
    ]
  },
  {
    keywords: ['não quero ver mais', 'nao quero ver mais', 'só isso', 'so isso', 'apenas isso', 'não quero mais nada'],
    responses: [
      {
        fala: 'De boa, mas olha esse aqui que combina com o que você pegou — só pra você ver o conjunto.',
        tatica: 'Cross-sell natural via contexto (combinação).',
        alternativas: [
          'De boa, só te mostro rapidinho um que completa o look.',
          'Tranquilo, mas esse aqui casa muito bem com aquele estilo que você gostou.'
        ],
        explicacao: 'O cliente não sente que está sendo empurrado — ele vê coerência.',
        bonus: 'Venda pelo espelho — faça ele se imaginar usando os dois produtos.'
      }
    ]
  },
  {
    keywords: ['sem dinheiro', 'não tenho dinheiro', 'nao tenho dinheiro', 'tô sem grana', 'to sem grana', 'quebrado'],
    responses: [
      {
        fala: 'Tranquilo, dá pra segurar essa peça pra você e garantir o valor.',
        tatica: 'Compromisso simbólico / escassez + desejo.',
        alternativas: [
          'Entendo total, mas dá pra deixar reservado e você paga quando vier.',
          'De boa, o valor tá fixo até hoje, depois pode mudar.'
        ],
        explicacao: 'Mantém vínculo e abre porta pro retorno.',
        bonus: 'Envie mensagem leve no WhatsApp em 2 dias com foto da peça.'
      }
    ]
  },
  {
    keywords: ['cliente tímido', 'quieto', 'não fala', 'nao fala', 'travado', 'fechado', 'calado'],
    responses: [
      {
        fala: 'Fica tranquilo, só vê o que curtir. Aqui o pessoal se identifica mais com o que veste do que com o que fala.',
        tatica: 'Quebra de barreira / conforto emocional.',
        alternativas: [
          'Sem pressa, vai vendo o que combina com teu estilo.',
          'Às vezes, a peça fala mais que a gente, né?'
        ],
        explicacao: 'Reduz tensão, gera empatia imediata.',
        bonus: 'Use linguagem corporal (olhar e sorriso natural).'
      }
    ]
  },
  {
    keywords: ['quer desconto', 'pedir desconto', 'negociar', 'reduzir preço', 'preço menor', 'tem desconto'],
    responses: [
      {
        fala: 'Se fosse só pelo preço, nem valia a pena — mas o que faz essa valer é o uso.',
        tatica: 'Reposicionamento + autoridade de produto.',
        alternativas: [
          'Esse é o tipo que vale mais do que custa.',
          'Até dá pra ver algo, mas esse já tá com valor especial.'
        ],
        explicacao: 'Você não cede, mas mantém valor.',
        bonus: 'Dê benefício alternativo (parcelar, brinde, garantia).'
      }
    ]
  },
  {
    keywords: ['não quer provar', 'nao quer provar', 'sem provar', 'não precisa provar'],
    responses: [
      {
        fala: 'Beleza, mas só pra você sentir o tecido e ver o caimento, experimenta rapidinho — é diferente.',
        tatica: 'Desarmar resistência com convite leve.',
        alternativas: [
          'De boa, mas a pegada dessa peça é diferente quando você coloca — todo mundo fala isso.',
          'Sem pressão, mas experimente só pra sentir a qualidade — você vai ver a diferença.'
        ],
        explicacao: 'Cliente que prova, compra. O ato físico cria vínculo com o produto.',
        bonus: 'Leve até o provador, não apenas aponte.'
      }
    ]
  },
  {
    keywords: ['fechar venda', 'finalizar', 'closing', 'pergunta final', 'concluir', 'como fechar'],
    responses: [
      {
        fala: 'Cara, se você curtiu, já leva — porque quando a gente volta pra ver, ou o tamanho ou o preço muda.',
        tatica: 'Escassez emocional + decisão rápida.',
        alternativas: [
          'Você gostou? Então já garante. Depois a gente se arrepende do que não levou.',
          'Se encaixou em você, não tem muito o que pensar.'
        ],
        explicacao: 'Acelera a tomada de decisão emocional.',
        bonus: 'Termine sempre com confiança (sem "acha que leva?").'
      }
    ]
  },
  {
    keywords: ['só pesquisando', 'so pesquisando', 'tô pesquisando', 'to pesquisando', 'comparando preço', 'comparando preco'],
    responses: [
      {
        fala: 'Boa, pesquisa mesmo. Mas olha esse aqui — é o que mais tem saído e quem leva volta satisfeito.',
        tatica: 'Prova social + confiança.',
        alternativas: [
          'Top, mas já te adianto o que o pessoal mais tá pegando.',
          'Show, pesquisa é bom. E esse aqui tem sido campeão.'
        ],
        explicacao: 'O vendedor assume postura consultiva.',
        bonus: 'Cite cliente real ou feedback ("o pessoal que levou tá curtindo pra caramba").'
      }
    ]
  },
  {
    keywords: ['pós-venda', 'pos-venda', 'fidelizar', 'cliente voltar', 'retornar', 'manter contato'],
    responses: [
      {
        fala: 'Fala [nome], lembra da peça que você pegou aqui? Chegou uma nova que é a tua cara.',
        tatica: 'Conexão emocional + gatilho de exclusividade.',
        alternativas: [
          'Fala [nome], tudo certo? Aquele modelo que você curtiu voltou.',
          'Olha o que chegou aqui — é exatamente o teu estilo.'
        ],
        explicacao: 'Reforça vínculo e reconhecimento pessoal.',
        bonus: 'Nunca mande mensagem fria, sempre personalizada.'
      }
    ]
  },
  {
    keywords: ['aumentar ticket', 'vender mais caro', 'aumentar va', 'melhorar ticket', 'ticket médio', 'ticket medio'],
    responses: [
      {
        fala: 'Faz o cliente se ver usando mais de um produto. Ex: "Esse tênis casa bem com essa bermuda aqui, olha só."',
        tatica: 'Cross-sell emocional.',
        alternativas: [
          'Sempre sugira a versão premium: "Por mais [X], você leva isso também e garante o look completo."',
          'Monte o look completo: "Com isso aqui você fecha 3 visuais diferentes."'
        ],
        explicacao: 'O cérebro busca coerência visual — e compra o conjunto.',
        bonus: 'Use ancoragem de valor para tornar o upgrade pequeno.'
      }
    ]
  },
  {
    keywords: ['cliente indeciso', 'em dúvida', 'nao decide', 'não decide', 'inseguro', 'hesitante'],
    responses: [
      {
        fala: 'Entre esses dois, qual te chamou mais atenção? [Espera resposta] Essa é a escolha certa então.',
        tatica: 'Paradoxo da escolha — menos opções = mais decisão.',
        alternativas: [
          'Cara, essa é a escolha certa. Todo mundo que leva fala que ficou top.',
          'Se você tá na dúvida entre esses, leva os dois — um pra cada ocasião.'
        ],
        explicacao: 'Excesso de opção paralisa. Direcione e valide.',
        bonus: 'Use social proof imediatamente após ele escolher.'
      }
    ]
  },
  {
    keywords: ['como abordar', 'começar', 'primeiro contato', 'abordagem', 'cumprimento', 'iniciar'],
    responses: [
      {
        fala: 'E aí, beleza? Tá procurando algo específico ou tá só dando um rolê?',
        tatica: 'Abertura leve e amigável.',
        alternativas: [
          'Fala! Chegou coisa nova hoje, quer dar uma olhada?',
          'Maneiro esse tênis! Você curte esse estilo? Tenho umas coisas parecidas aqui.'
        ],
        explicacao: 'Cliente não se sente pressionado. Você cria abertura natural.',
        bonus: 'Complimente algo que ele já usa para criar rapport instantâneo.'
      }
    ]
  },
  {
    keywords: ['cross sell', 'vender mais', 'puxar produto', 'mostrar outro', 'produto adicional'],
    responses: [
      {
        fala: 'Esse aqui é o tipo de short que fecha bem com a camisa que você pegou — combina demais.',
        tatica: 'Use justificativa natural ("combina", "mesma pegada", "mesmo estilo").',
        alternativas: [
          'Olha, muita gente que pega esse tênis leva essa bermuda também — casa bem demais.',
          'Só pra você ver: isso aqui completa o look que você montou.'
        ],
        explicacao: 'Soa consultivo, não vendedor. Faz o cliente se vender pra si mesmo.',
        bonus: 'Deixe o produto falar — mostre visualmente, não force verbalmente.'
      }
    ]
  },
  {
    keywords: ['aumentar pa', 'mais peças', 'quantidade', 'vender mais itens', 'mais produtos'],
    responses: [
      {
        fala: 'Leva dois, troca o visual durante a semana — sempre bom ter opção.',
        tatica: 'Sugestão de quantidade.',
        alternativas: [
          'Com essa camisa, essa bermuda e esse boné, você monta 3 visuais diferentes.',
          'Esse modelo sai rápido — o pessoal sempre leva mais de um.'
        ],
        explicacao: 'Normaliza comprar mais de um e mostra valor prático.',
        bonus: 'Use número ímpar (3 looks) — cérebro gosta de número ímpar.'
      }
    ]
  },
  {
    keywords: ['rapport', 'conexão', 'confiança', 'simpatia', 'cliente gostar'],
    responses: [
      {
        fala: 'Seja você mesmo. Não force personagem. Interesse genuíno no que o cliente quer.',
        tatica: 'Autenticidade.',
        alternativas: [
          'Escute mais, fale menos. Faça perguntas sobre o gosto dele e valide as respostas.',
          'Mostre que você entende: "Saquei teu estilo, deixa eu te mostrar o que casa com você."'
        ],
        explicacao: 'Cliente percebe falsidade. Seja real. Cliente gosta de quem o entende.',
        bonus: 'Espelhe linguagem corporal dele — sutil, não óbvio.'
      }
    ]
  },
  {
    keywords: ['cliente sumiu', 'não respondeu', 'nao respondeu', 'desapareceu', 'ficou frio', 'perdeu interesse'],
    responses: [
      {
        fala: 'E aí [nome], conseguiu decidir sobre aquela peça? Tá acabando por aqui 😅',
        tatica: 'Retomar contato sem pressão + escassez leve.',
        alternativas: [
          'Olha só [nome], aquela peça que você curtiu chegou em outra cor — ficou top.',
          'Fala [nome]! Lembra daquele modelo? Última unidade no teu tamanho.'
        ],
        explicacao: 'Mantém presença e lembra o cliente do desejo, sem parecer insistente.',
        bonus: 'Envie foto da peça sendo usada ou em combinação com outros produtos.'
      }
    ]
  },
  {
    keywords: ['não é prioridade', 'nao e prioridade', 'não preciso agora', 'nao preciso agora', 'mais pra frente'],
    responses: [
      {
        fala: 'Entendo. Mas olha, o que não é prioridade hoje, vira falta amanhã — e aí já não tem mais.',
        tatica: 'FOMO (fear of missing out) + reforço de valor.',
        alternativas: [
          'Tranquilo. Mas esse valor é de hoje — amanhã pode mudar.',
          'De boa, mas quando virar prioridade, pode ser que não tenha mais no teu tamanho.'
        ],
        explicacao: 'Mostra consequência de postergar sem ser agressivo.',
        bonus: 'Ofereça reserva: "Dá pra segurar até amanhã se quiser garantir".'
      }
    ]
  },
  {
    keywords: ['cliente enrolando', 'perdendo tempo', 'não compra', 'nao compra', 'só conversa', 'so conversa'],
    responses: [
      {
        fala: 'Fechou então? Vou separar pra você.',
        tatica: 'Assumir a venda.',
        alternativas: [
          'O que tá te segurando? É o valor, o tamanho ou você ainda tá em dúvida?',
          'Beleza, então já embalo isso aqui pra você?'
        ],
        explicacao: 'Força decisão sem ser agressivo. Identifica objeção real.',
        bonus: 'Silêncio após perguntar — deixe cliente responder primeiro.'
      }
    ]
  },
  {
    keywords: ['converter mais', 'aumentar conversão', 'melhorar taxa', 'fechar mais vendas', 'vender mais'],
    responses: [
      {
        fala: 'Foca em ritmo. Cada atendimento é um jogo rápido: escuta, entende, fecha.',
        tatica: 'Técnica dos 3 passos — Pergunta, valoriza, fecha.',
        alternativas: [
          'Foque no cliente, não no produto. Pergunte: "O que você tá buscando hoje?" e conduza.',
          'Venda o resultado, não a peça: "Isso aqui vai te deixar confortável o dia todo".'
        ],
        explicacao: 'Quando o vendedor controla o fluxo da conversa, ele converte naturalmente.',
        bonus: 'Cliente sente que está sendo ajudado, não vendido.'
      }
    ]
  },
  {
    keywords: ['lidar com derrota', 'não vendeu', 'nao vendeu', 'perda', 'frustração', 'frustracao'],
    responses: [
      {
        fala: 'Derrota é aprendizado. Pergunte: "O que segurou você hoje?" e anota pra próxima.',
        tatica: 'Extrair insight da objeção.',
        alternativas: [
          'Não leva pro pessoal. Nem todo atendimento vira venda, mas todo atendimento te treina.',
          'Analisa: foi preço, produto ou abordagem? Ajusta e tenta de novo.'
        ],
        explicacao: 'Cada derrota te deixa mais preparado. Vendedor resiliente vende mais a longo prazo.',
        bonus: 'Mantenha contato — cliente que não comprou hoje pode comprar amanhã.'
      }
    ]
  },
  {
    keywords: ['falar natural', 'sem forçar', 'não parecer vendedor', 'nao parecer vendedor', 'autêntico', 'autentico'],
    responses: [
      {
        fala: 'Cara, isso aqui é top, combina demais com você.',
        tatica: 'Tom coloquial e verdadeiro.',
        alternativas: [
          'Não empurre. Sugira: "Olha, se fosse comigo, eu levaria esse aqui. Mas tu decide."',
          'Seja direto e honesto: "Esse não é pra você, mas esse aqui sim — combina com teu estilo".'
        ],
        explicacao: 'Vendedor que parece consultor vende mais. Cliente confia em quem não força.',
        bonus: 'Fale como você falaria com um amigo — sem script decorado.'
      }
    ]
  },
  {
    keywords: ['gerar desejo', 'criar necessidade', 'mostrar valor', 'despertar interesse'],
    responses: [
      {
        fala: 'Esse modelo é leve e seca rápido — evita aquele incômodo que a maioria reclama.',
        tatica: 'Dor e solução.',
        alternativas: [
          'Isso aqui é perfeito pro dia a dia — confortável, versátil, você usa em qualquer rolê.',
          'Sabe aquele problema de [X]? Isso aqui resolve — todo mundo que leva fala isso.'
        ],
        explicacao: 'O cliente compra pra resolver um problema. Cliente se projeta usando.',
        bonus: 'Use storytelling rápido: "O pessoal que trabalha o dia todo adora essa linha".'
      }
    ]
  },
  {
    keywords: ['inseguro', 'com medo', 'não confia', 'nao confia', 'dúvida do vendedor'],
    responses: [
      {
        fala: 'Confiança vem de domínio. Conhece o produto, conhece o cliente, fecha naturalmente.',
        tatica: 'Preparação + mindset.',
        alternativas: [
          'Não tenha medo de sugerir — cliente quer orientação, não pressão.',
          'Você não tá empurrando, tá ajudando. Muda a mentalidade.'
        ],
        explicacao: 'Vendedor inseguro transmite insegurança. Cliente compra de quem tem certeza.',
        bonus: 'Pratique em voz alta antes do expediente — ajuda a ganhar fluência.'
      }
    ]
  },
  {
    keywords: ['whatsapp', 'mensagem', 'follow up', 'contato posterior', 'redes sociais'],
    responses: [
      {
        fala: 'Fala [nome], lembra daquela peça que você curtiu? Segurei ela aqui pra você.',
        tatica: 'Personalização + compromisso.',
        alternativas: [
          'E aí [nome], chegou coisa nova que tem tudo a ver com aquele estilo que você gosta.',
          'Opa [nome], aquela peça que você viu voltou — última unidade.'
        ],
        explicacao: 'WhatsApp é ferramenta de relacionamento, não spam. Seja pessoal.',
        bonus: 'Envie foto do produto, não apenas texto — visual vende mais.'
      }
    ]
  },
  {
    keywords: ['cliente sempre pede desconto', 'pechincha', 'barganha', 'negocia tudo'],
    responses: [
      {
        fala: 'Desconto não rola, mas te mostro como você economiza: leva mais de uma peça e compensa.',
        tatica: 'Redirecionar para volume ou benefício alternativo.',
        alternativas: [
          'Esse valor já é o melhor que tem. Mas posso parcelar bem suave pra você.',
          'Desconto hoje não tem, mas eu garanto essa peça antes que acabe.'
        ],
        explicacao: 'Mantém margem e redireciona foco pra valor, não preço.',
        bonus: 'Ofereça algo que não custa: parcelamento, garantia, atendimento VIP.'
      }
    ]
  },
  {
    keywords: ['cliente cancela', 'desiste', 'volta atrás', 'arrependimento'],
    responses: [
      {
        fala: 'Tranquilo, mas o que mudou? Só pra entender se tem algo que eu possa ajustar.',
        tatica: 'Entender objeção real sem pressionar.',
        alternativas: [
          'De boa. Mas se for questão de valor, posso parcelar diferente pra você.',
          'Sem problema. Quer que eu segure essa peça por mais um tempo?'
        ],
        explicacao: 'Mantém porta aberta e descobre se há objeção real ou apenas falta de urgência.',
        bonus: 'Não leve pro pessoal — foque em resolver o problema dele.'
      }
    ]
  },
  {
    keywords: ['bater meta', 'atingir meta', 'cumprir objetivo', 'resultado'],
    responses: [
      {
        fala: 'Meta é ritmo + consistência. Atende bem todo mundo, fecha cada um que puder.',
        tatica: 'Foco em processo, não em resultado.',
        alternativas: [
          'Não pensa no valor final. Pensa em cada venda como um tijolo — vai colocando.',
          'Aumente PA (peças por atendimento) e aumente ticket — meta vem naturalmente.'
        ],
        explicacao: 'Vendedor que foca no processo bate meta sem ansiedade.',
        bonus: 'Comemora cada pequena vitória — momentum gera mais vendas.'
      }
    ]
  },
  {
    keywords: ['ler cliente', 'perfil', 'comportamento', 'entender cliente', 'identificar tipo'],
    responses: [
      {
        fala: 'Cliente rápido? Seja objetivo. Cliente que conversa? Dê atenção. Adapte seu ritmo ao dele.',
        tatica: 'Espelhamento comportamental.',
        alternativas: [
          'Visual (olha muito): Mostre. Auditivo (pergunta muito): Explique. Cinestésico (toca): Deixe experimentar.',
          'Cliente decidido quer rapidez. Cliente inseguro quer validação. Leia e ajuste.'
        ],
        explicacao: 'Vendedor que adapta linguagem ao cliente converte mais.',
        bonus: 'Observe linguagem corporal — braços cruzados = resistência, inclinado = interesse.'
      }
    ]
  },
  {
    keywords: ['desmotivado', 'sem energia', 'desanimado', 'cansado', 'sem vontade'],
    responses: [
      {
        fala: 'Motivação é ação, não sentimento. Começa agindo que o ânimo vem depois.',
        tatica: 'Ação gera motivação, não o contrário.',
        alternativas: [
          'Foca na próxima venda, não no dia inteiro. Um passo de cada vez.',
          'Lembra por que você tá aqui — cada venda te aproxima do teu objetivo.'
        ],
        explicacao: 'Vendedor não espera motivação cair do céu — ele cria momentum.',
        bonus: 'Celebre pequenas vitórias — cada venda é progresso.'
      }
    ]
  },
  {
    keywords: ['comparação', 'melhor vendedor', 'concorrência interna', 'inveja'],
    responses: [
      {
        fala: 'Foca no teu jogo. O que o outro vende não tira nada de você — mercado tem pra todo mundo.',
        tatica: 'Mindset de abundância.',
        alternativas: [
          'Aprende com quem vende mais, mas não se compara. Seu ritmo é seu.',
          'Cada vendedor tem seu estilo. Descobre o teu e aprimora.'
        ],
        explicacao: 'Comparação gera ansiedade. Foco gera resultado.',
        bonus: 'Pergunte ao top seller: "Como você faz?" — aprenda, não inveje.'
      }
    ]
  }
];

export const searchCoachResponses = (query: string): CoachResponse[] => {
  const lowerQuery = query.toLowerCase();

  const matchedKnowledge = coachDatabase.find(knowledge =>
    knowledge.keywords.some(keyword => lowerQuery.includes(keyword))
  );

  if (matchedKnowledge) {
    return matchedKnowledge.responses;
  }

  return [];
};
