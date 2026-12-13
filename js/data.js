/* Roda — conteúdo de demonstração.
   Tudo aqui é fictício (alunos, escola, números) e provisório:
   o conteúdo das lições deve ser revisado por especialista antes de uso real. */

window.RODA_DATA = (function () {
  const SKIN = ['#F5D3B5', '#EBC09A', '#D9A177', '#C68A5E', '#A86F4A', '#8D5A3B', '#6E4329', '#5A3520'];
  const HAIR = ['#1E1612', '#2B1B12', '#4A2E1C', '#7A4E2D', '#A8693A', '#D9A35A'];
  const SHIRT = ['#F0694A', '#FFC845', '#17806F', '#C9B8F5', '#A9D8F0', '#F7C3B0', '#BFE6D3', '#2F5D8A'];

  // [nome, pele, cabelo-cor, estilo-cabelo, camiseta]
  const raw = [
    ['Luana', 5, 0, 'cacho', 0],
    ['Kauã', 6, 0, 'curto', 2],
    ['Ana Luíza', 1, 3, 'longo', 3],
    ['Enzo', 2, 1, 'topete', 1],
    ['Maria Eduarda', 4, 0, 'tranca', 5],
    ['Thiago', 0, 4, 'curto', 4],
    ['Heloísa', 3, 1, 'coque', 6],
    ['Davi', 7, 0, 'raspado', 7],
    ['Isabelly', 2, 2, 'longo', 1],
    ['Gustavo', 1, 5, 'topete', 0],
    ['Lívia', 6, 0, 'black', 4],
    ['Pedro Henrique', 3, 1, 'curto', 3],
    ['Júlia', 0, 5, 'longo', 2],
    ['Arthur', 4, 1, 'cacho', 5],
    ['Sofia', 1, 2, 'coque', 7],
    ['Miguel', 5, 0, 'raspado', 6],
    ['Beatriz', 2, 3, 'tranca', 1],
    ['Ryan', 6, 0, 'topete', 3],
    ['Valentina', 0, 4, 'longo', 0],
    ['Lucas', 3, 2, 'curto', 4],
    ['Manuela', 7, 0, 'black', 2],
    ['João Pedro', 1, 1, 'cacho', 7],
    ['Alice', 4, 2, 'longo', 6],
    ['Nicolas', 2, 0, 'curto', 5]
  ];
  const classmates = raw.map((r, i) => ({
    id: i, name: r[0], first: r[0].split(' ')[0] === 'Maria' || r[0].split(' ')[0] === 'Ana' || r[0].split(' ')[0] === 'Pedro' || r[0].split(' ')[0] === 'João' ? r[0] : r[0].split(' ')[0],
    skin: SKIN[r[1]], hair: HAIR[r[2]], style: r[3], shirt: SHIRT[r[4]]
  }));

  // pontes já existentes na semana (pares de índices) — formam a "rede" da turma
  const seedLinks = [
    [2, 4], [3, 9], [5, 11], [6, 14], [8, 12], [10, 20], [13, 21], [15, 7], [16, 4], [18, 22], [19, 23], [1, 13],
    [0, 2], [0, 6], [12, 18], [9, 19], [11, 3], [14, 22], [17, 5], [20, 16], [21, 8], [23, 15], [7, 10], [4, 18],
    [22, 0], [6, 2], [3, 23], [12, 20], [9, 14], [16, 11], [19, 21], [8, 6], [15, 13], [5, 10]
  ];

  const trails = [
    { id: 'eu', casel: 'Autoconsciência', name: 'Autoconhecimento', bncc: 'BNCC 8', color: '#CEC7E6', ink: '#4B3A8C',
      blurb: 'Perceber o que você sente e por quê.' },
    { id: 'controle', casel: 'Autogestão', name: 'No controle', bncc: 'BNCC 8 e 10', color: '#BFD6E0', ink: '#1F5878',
      blurb: 'Dar uma pausa antes de reagir.' },
    { id: 'outro', casel: 'Consciência social', name: 'Olhar o outro', bncc: 'BNCC 9', color: '#C9D8C2', ink: '#17806F',
      blurb: 'Notar quem está do seu lado (e quem ficou de fora).' },
    { id: 'lacos', casel: 'Habilidades de relacionamento', name: 'Laços', bncc: 'BNCC 9', color: '#E5CAD3', ink: '#A3432A',
      blurb: 'Conversar, discordar e fazer as pazes.' },
    { id: 'escolhas', casel: 'Tomada de decisão responsável', name: 'Escolhas', bncc: 'BNCC 10', color: '#EBD9AC', ink: '#7A5A00',
      blurb: 'Pensar nas pessoas antes de agir.' }
  ];

  const lessons = [
    {
      id: 'l-outro-1', trail: 'outro', title: 'Quando o grupo esquece alguém', min: 4, scene: 'grupo',
      setup: 'No intervalo, seu grupo combina o trabalho de Ciências. O Kauã chega perto, fica em pé do lado da mesa… e ninguém abre espaço.',
      ask: 'O que você faz?',
      options: [
        { t: 'Chamo: “Senta aqui, tá faltando gente no grupo.”', r: 'O Kauã senta. Fica um silêncio meio estranho no começo, mas logo ele dá uma ideia boa pro experimento. Abrir espaço custou uns 5 segundos de coragem.' },
        { t: 'Espero alguém do grupo tomar a iniciativa.', r: 'Todo mundo espera todo mundo. Depois de um tempo, o Kauã vai embora. Ninguém fez nada de mal, mas ele aprendeu que ali não tem lugar pra ele.' },
        { t: 'Depois da aula, pergunto se ele quer entrar.', r: 'Funciona, e é mais fácil quando dá vergonha na frente dos outros. Só que, na hora, ele ficou ali de pé sem saber se era bem-vindo.' },
        { t: 'Finjo que não vi. Não é comigo.', r: 'É uma reação comum: ninguém quer ser o “diferentão” do grupo. Mas, pra quem está de fora, o silêncio de todo mundo pesa mais do que parece.' }
      ],
      skill: 'Efeito espectador',
      takeaway: 'Quanto mais gente vê uma situação, mais cada um espera o outro agir. Quebrar isso é simples: seja a primeira pessoa.',
      bridge: 'Obrigado por me incluir'
    },
    {
      id: 'l-eu-1', trail: 'eu', title: 'O nó no estômago antes de apresentar', min: 3, scene: 'apresentacao',
      setup: 'Seu grupo é o próximo a apresentar. Mão gelada, coração acelerado, aquele nó no estômago. A professora chama: “Vocês são os próximos”.',
      ask: 'O que passa pela sua cabeça?',
      options: [
        { t: '“Isso é nervoso. É normal. Vai passar.”', r: 'Dar nome ao que você sente não faz o nervoso sumir, mas diminui o volume dele. Seu corpo continua acelerado, só que agora você sabe o que é.' },
        { t: 'Penso em dizer que estou passando mal.', r: 'Dá alívio na hora. Mas a apresentação continua lá na semana que vem, e o nervoso costuma voltar maior.' },
        { t: 'Falo tudo bem rápido pra acabar logo.', r: 'Acaba rápido mesmo, mas ninguém entende direito. O nervoso decidiu por você.' },
        { t: 'Olho pra um amigo que me faz um joinha.', r: 'Ajuda muito! Saber que tem alguém do seu lado acalma o corpo. Apoio é uma habilidade de turma, não só de uma pessoa.' }
      ],
      skill: 'Nomear pra domar',
      takeaway: 'Quando você coloca uma emoção em palavras (“isso é nervoso”), seu cérebro sai do modo alarme. Funciona com raiva, medo e vergonha também.',
      bridge: 'Você mandou bem na apresentação'
    },
    {
      id: 'l-controle-1', trail: 'controle', title: 'A mensagem que dá vontade de responder na hora', min: 4, scene: 'celular',
      setup: 'No grupo da sala, alguém manda uma figurinha zoando o seu corte de cabelo. Dez pessoas reagem rindo. Seu dedo já está no teclado.',
      ask: 'E agora?',
      options: [
        { t: 'Respondo na hora, com uma zoeira pior.', r: 'Vira uma guerra de figurinhas. Amanhã ninguém lembra quem começou, só lembra de você brigando.' },
        { t: 'Saio do grupo sem falar nada.', r: 'Te protege na hora, e às vezes é a melhor escolha. Só que o assunto pode continuar rolando sem você.' },
        { t: 'Bloqueio a tela, respiro e decido depois.', r: 'Em uns 90 segundos a onda de raiva baixa. Aí dá pra escolher: ignorar, responder com calma ou conversar no privado.' },
        { t: 'Mando um print pra um adulto da escola.', r: 'Se é a primeira vez e foi leve, talvez dê pra resolver entre vocês. Se é repetido ou humilhante, contar pra um adulto não é dedurar: é se proteger.' }
      ],
      skill: 'Pausa de 90 segundos',
      takeaway: 'A raiva é como uma onda: sobe rápido e desce sozinha se você não alimentar. Pausar não é engolir; é escolher a hora de responder.',
      bridge: 'Tamo junto'
    },
    {
      id: 'l-lacos-1', trail: 'lacos', title: 'Fazer as pazes sem “mas”', min: 4, scene: 'amigos',
      setup: 'Você e a Heloísa brigaram ontem por causa de um jogo. Você falou uma coisa pesada. Hoje ela sentou longe de você.',
      ask: 'Como você puxa o assunto?',
      options: [
        { t: 'Espero ela vir falar comigo.', r: 'Pode demorar. E, enquanto isso, cada uma fica achando que a outra não liga.' },
        { t: 'Mando um meme, como se nada tivesse acontecido.', r: 'Às vezes quebra o gelo. Mas a frase pesada continua lá, sem ninguém falar dela.' },
        { t: '“Foi mal pelo que eu falei. Bora conversar?”', r: 'Simples e direto. Você reconheceu sua parte sem precisar decidir quem estava certa no jogo.' },
        { t: '“Desculpa, mas você também exagerou.”', r: 'O “mas” apaga tudo que veio antes. Ela ouve só a segunda parte e a briga recomeça.' }
      ],
      skill: 'Reparo sem “mas”',
      takeaway: 'Um bom pedido de desculpas tem duas partes: o que você fez e o que quer agora. A versão da outra pessoa pode vir depois, numa conversa.',
      bridge: 'Curti conversar com você'
    },
    {
      id: 'l-escolhas-1', trail: 'escolhas', title: 'O print que está rodando', min: 5, scene: 'print',
      setup: 'Chega no seu celular uma foto do Ryan dormindo na excursão, de boca aberta, com uma legenda zoando. Já foi pra três grupos.',
      ask: 'O que você faz com ela?',
      options: [
        { t: 'Encaminho. Todo mundo já viu mesmo.', r: 'Você vira mais um elo da corrente. Pro Ryan, cada encaminhada é mais uma pessoa rindo dele.' },
        { t: 'Rio, mas não mando pra ninguém.', r: 'Você não espalhou, e isso conta. Mas quem mandou achou que você curtiu, e vai mandar a próxima.' },
        { t: 'Respondo: “Apaga isso, mano, não é legal.”', r: 'Dá um frio na barriga. Mas, quando uma pessoa fala, outras costumam concordar. Muitas vezes a corrente para ali.' },
        { t: 'Aviso um adulto de confiança da escola.', r: 'Se a foto já está em vários grupos, um adulto consegue agir mais rápido. Isso protege o Ryan, não te coloca contra a turma.' }
      ],
      skill: 'Pare, pense nas pessoas, escolha',
      takeaway: 'Espalhar imagem de alguém pra zoar é cyberbullying, e desde 2024 a lei brasileira trata isso como crime. Antes de encaminhar, pense: e se fosse eu?',
      bridge: 'Valeu por me ajudar hoje'
    }
  ];

  // Sorteio: mensagens que valem para qualquer colega, mesmo quem você conhece pouco
  const bridgeNeutral = [
    'Bom ter você na turma',
    'Boa semana pra você',
    'Bora fazer dupla numa próxima atividade?',
    'Boa sorte nas provas',
    'Tamo junto'
  ];
  // Agradecer: você escolhe quem e o motivo (só faz sentido quando aconteceu de verdade)
  const bridgeThanks = [
    'Valeu por me ajudar hoje',
    'Obrigado por me incluir',
    'Sua ideia no trabalho foi muito boa',
    'Você mandou bem na apresentação',
    'Curti conversar com você'
  ];
  const bridgeMessages = bridgeNeutral.concat(bridgeThanks);

  const received = [
    { from: 1, msg: 'Obrigado por me incluir', when: 'ontem' },
    { from: 6, msg: 'Sua ideia no trabalho foi muito boa', when: 'ontem' },
    { from: 12, msg: 'Bora fazer dupla na próxima?', when: 'terça' }
  ];

  return { classmates, seedLinks, trails, lessons, bridgeMessages, bridgeNeutral, bridgeThanks, received, me: 0, missionGoal: 48 };
})();
