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
      setup: 'No intervalo, seu grupo combina o trabalho de Ciências. Um colega chega perto, fica em pé do lado da mesa… e ninguém abre espaço.',
      ask: 'O que você faz?',
      options: [
        { t: 'Chamo: “Senta aqui, tá faltando gente no grupo.”', r: 'O colega senta. Fica um silêncio meio estranho no começo, mas logo ele dá uma ideia boa pro experimento. Abrir espaço custou uns 5 segundos de coragem.', p: { m: 'sorteio', t: 'Senta com a gente no intervalo?', why: 'Você escolheu abrir espaço. Agora faça isso de verdade, com alguém da turma.' } },
        { t: 'Espero alguém do grupo tomar a iniciativa.', r: 'Todo mundo espera todo mundo. Depois de um tempo, o colega vai embora. Ninguém fez nada de mal, mas ele aprendeu que ali não tem lugar pra ele.', p: { m: 'sorteio', t: 'Bora fazer dupla numa próxima atividade?', why: 'Esperar alguém agir é o efeito espectador. Um convite pequeno já quebra o ciclo.' } },
        { t: 'Depois da aula, pergunto se ele quer entrar.', r: 'Funciona, e é mais fácil quando dá vergonha na frente dos outros. Só que, na hora, ele ficou ali de pé sem saber se era bem-vindo.', p: { m: 'sorteio', t: 'Bora fazer dupla numa próxima atividade?', why: 'Você prefere um convite mais reservado. Uma ponte é exatamente isso.' } },
        { t: 'Finjo que não vi. Não é comigo.', r: 'É uma reação comum: ninguém quer ser o “diferentão” do grupo. Mas, pra quem está de fora, o silêncio de todo mundo pesa mais do que parece.', p: { m: 'agradecer', t: 'Obrigado por me incluir', why: 'Lembra de alguém que já abriu espaço pra você? Comece agradecendo.' } }
      ],
      skill: 'Efeito espectador',
      takeaway: 'Quanto mais gente vê uma situação, mais cada um espera o outro agir. Quebrar isso é simples: seja a primeira pessoa.',
      pontes: { sorteio: ['Senta com a gente no intervalo?', 'Bora fazer dupla numa próxima atividade?', 'Bom ter você na turma'], agradecer: ['Obrigado por me incluir', 'Valeu por abrir espaço pra mim', 'Sua ideia no grupo foi muito boa'] }
    },
    {
      id: 'l-eu-1', trail: 'eu', title: 'O nó no estômago antes de apresentar', min: 3, scene: 'apresentacao',
      setup: 'Seu grupo é o próximo a apresentar. Mão gelada, coração acelerado, aquele nó no estômago. A professora chama: “Vocês são os próximos”.',
      ask: 'O que passa pela sua cabeça?',
      options: [
        { t: '“Isso é nervoso. É normal. Vai passar.”', r: 'Dar nome ao que você sente não faz o nervoso sumir, mas diminui o volume dele. Seu corpo continua acelerado, só que agora você sabe o que é.', p: { m: 'sorteio', t: 'Nervoso todo mundo fica. Você vai bem', why: 'Você sabe dar nome ao nervoso. Ajude alguém a lembrar que é normal.' } },
        { t: 'Penso em dizer que estou passando mal.', r: 'Dá alívio na hora. Mas a apresentação continua lá na semana que vem, e o nervoso costuma voltar maior.', p: { m: 'sorteio', t: 'Tamo junto', why: 'Dá vontade de fugir quando a gente se sente sozinho. Lembrar alguém de que não está só ajuda os dois.' } },
        { t: 'Falo tudo bem rápido pra acabar logo.', r: 'Acaba rápido mesmo, mas ninguém entende direito. O nervoso decidiu por você.', p: { m: 'sorteio', t: 'Boa sorte nas apresentações', why: 'Desejar calma pra alguém também te lembra de respirar.' } },
        { t: 'Olho pra um amigo que me faz um joinha.', r: 'Ajuda muito! Saber que tem alguém do seu lado acalma o corpo. Apoio é uma habilidade de turma, não só de uma pessoa.', p: { m: 'agradecer', t: 'Valeu pelo joinha na apresentação', why: 'Um joinha fez diferença. Diga isso pra quem já fez isso por você.' } }
      ],
      skill: 'Nomear pra domar',
      takeaway: 'Quando você coloca uma emoção em palavras (“isso é nervoso”), seu cérebro sai do modo alarme. Funciona com raiva, medo e vergonha também.',
      pontes: { sorteio: ['Nervoso todo mundo fica. Você vai bem', 'Boa sorte nas apresentações', 'Tamo junto'], agradecer: ['Valeu pelo joinha na apresentação', 'Você mandou bem na apresentação', 'Valeu por me acalmar'] }
    },
    {
      id: 'l-controle-1', trail: 'controle', title: 'A mensagem que dá vontade de responder na hora', min: 4, scene: 'celular',
      setup: 'No grupo da sala, alguém manda uma figurinha zoando o seu corte de cabelo. Dez pessoas reagem rindo. Seu dedo já está no teclado.',
      ask: 'E agora?',
      options: [
        { t: 'Respondo na hora, com uma zoeira pior.', r: 'Vira uma guerra de figurinhas. Amanhã ninguém lembra quem começou, só lembra de você brigando.', p: { m: 'sorteio', t: 'Boa semana pra você', why: 'Depois de uma treta, uma mensagem gentil muda o clima do grupo.' } },
        { t: 'Saio do grupo sem falar nada.', r: 'Te protege na hora, e às vezes é a melhor escolha. Só que o assunto pode continuar rolando sem você.', p: { m: 'agradecer', t: 'Obrigado por me ouvir', why: 'Quando a gente se afasta, ter com quem conversar faz falta. Agradeça quem te escuta.' } },
        { t: 'Bloqueio a tela, respiro e decido depois.', r: 'Em uns 90 segundos a onda de raiva baixa. Aí dá pra escolher: ignorar, responder com calma ou conversar no privado.', p: { m: 'sorteio', t: 'Tamo junto', why: 'Você escolheu pausar. Use essa calma para deixar a turma melhor.' } },
        { t: 'Mando um print pra um adulto da escola.', r: 'Se é a primeira vez e foi leve, talvez dê pra resolver entre vocês. Se é repetido ou humilhante, contar pra um adulto não é dedurar: é se proteger.', p: { m: 'agradecer', t: 'Valeu por me defender no grupo', why: 'Pedir ajuda é força. Agradeça quem fica do seu lado.' } }
      ],
      skill: 'Pausa de 90 segundos',
      takeaway: 'A raiva é como uma onda: sobe rápido e desce sozinha se você não alimentar. Pausar não é engolir; é escolher a hora de responder.',
      pontes: { sorteio: ['Tamo junto', 'Boa semana pra você', 'Bom ter você na turma'], agradecer: ['Valeu por me defender no grupo', 'Valeu por não entrar na zoeira', 'Obrigado por me ouvir'] }
    },
    {
      id: 'l-lacos-1', trail: 'lacos', title: 'Fazer as pazes sem “mas”', min: 4, scene: 'amigos',
      setup: 'Você e uma colega brigaram ontem por causa de um jogo. Você falou uma coisa pesada. Hoje ela sentou longe de você.',
      ask: 'Como você puxa o assunto?',
      options: [
        { t: 'Espero ela vir falar comigo.', r: 'Pode demorar. E, enquanto isso, cada uma fica achando que a outra não liga.', p: { m: 'agradecer', t: 'Curti conversar com você', why: 'Esperar deixa a distância crescer. Dê o primeiro passo com alguém com quem você conversou bem.' } },
        { t: 'Mando um meme, como se nada tivesse acontecido.', r: 'Às vezes quebra o gelo. Mas a frase pesada continua lá, sem ninguém falar dela.', p: { m: 'sorteio', t: 'Bora jogar junto um dia?', why: 'Leveza ajuda depois que o que pesou foi resolvido. Uma ponte leve pra começar.' } },
        { t: '“Foi mal pelo que eu falei. Bora conversar?”', r: 'Simples e direto. Você reconheceu sua parte sem precisar decidir quem estava certa no jogo.', p: { m: 'agradecer', t: 'Valeu por ter feito as pazes', why: 'Fazer as pazes precisa de dois. Agradeça quem topou conversar com você.' } },
        { t: '“Desculpa, mas você também exagerou.”', r: 'O “mas” apaga tudo que veio antes. Ela ouve só a segunda parte e a briga recomeça.', p: { m: 'agradecer', t: 'Obrigado por me ouvir', why: 'Ouvir sem “mas” é difícil. Agradeça quem já fez isso por você.' } }
      ],
      skill: 'Reparo sem “mas”',
      takeaway: 'Um bom pedido de desculpas tem duas partes: o que você fez e o que quer agora. A versão da outra pessoa pode vir depois, numa conversa.',
      pontes: { sorteio: ['Bora jogar junto um dia?', 'Bom ter você na turma', 'Boa semana pra você'], agradecer: ['Curti conversar com você', 'Valeu por ter feito as pazes', 'Obrigado por me ouvir'] }
    },
    {
      id: 'l-escolhas-1', trail: 'escolhas', title: 'O print que está rodando', min: 5, scene: 'print',
      setup: 'Chega no seu celular uma foto de um colega dormindo na excursão, de boca aberta, com uma legenda zoando. Já foi pra três grupos.',
      ask: 'O que você faz com ela?',
      options: [
        { t: 'Encaminho. Todo mundo já viu mesmo.', r: 'Você vira mais um elo da corrente. Pra esse colega, cada encaminhada é mais uma pessoa rindo dele.', p: { m: 'sorteio', t: 'Aqui ninguém fica sozinho', why: 'Cada encaminhada pesa. Uma mensagem gentil pesa para o outro lado.' } },
        { t: 'Rio, mas não mando pra ninguém.', r: 'Você não espalhou, e isso conta. Mas quem mandou achou que você curtiu, e vai mandar a próxima.', p: { m: 'sorteio', t: 'Tamo junto', why: 'Não espalhar já conta. Agora dá pra ir além: um gesto de apoio.' } },
        { t: 'Respondo: “Apaga isso, mano, não é legal.”', r: 'Dá um frio na barriga. Mas, quando uma pessoa fala, outras costumam concordar. Muitas vezes a corrente para ali.', p: { m: 'agradecer', t: 'Valeu por parar aquela zoeira', why: 'Falar exige coragem. Se alguém já fez isso, agradeça.' } },
        { t: 'Aviso um adulto de confiança da escola.', r: 'Se a foto já está em vários grupos, um adulto consegue agir mais rápido. Isso protege o colega, não te coloca contra a turma.', p: { m: 'sorteio', t: 'Bom ter você na turma', why: 'Proteger alguém também é lembrar que essa pessoa pertence à turma.' } }
      ],
      skill: 'Pare, pense nas pessoas, escolha',
      takeaway: 'Espalhar imagem de alguém pra zoar é cyberbullying, e desde 2024 a lei brasileira trata isso como crime. Antes de encaminhar, pense: e se fosse eu?',
      pontes: { sorteio: ['Aqui ninguém fica sozinho', 'Tamo junto', 'Bom ter você na turma'], agradecer: ['Valeu por me defender', 'Valeu por me ajudar hoje', 'Valeu por parar aquela zoeira'] }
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
