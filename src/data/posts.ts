/**
 * Banco de artigos do blog "Bate Papo Sem Filtro".
 *
 * COMO ADICIONAR UM NOVO ARTIGO NO FUTURO:
 * 1. Copie um dos objetos dentro de `BLOG_POSTS`.
 * 2. Altere `id`, `slug`, `title`, `category`, `publishedAt`, `readTime`, `coverImage` e `content`.
 * 3. Salve o arquivo: o artigo aparecerá automaticamente na página inicial e nas categorias.
 */

export type BlogCategory = 'Reflexões' | 'Cotidiano' | 'Livros' | 'Estudos';

export const BLOG_CATEGORIES: BlogCategory[] = [
  'Reflexões',
  'Cotidiano',
  'Livros',
  'Estudos',
];

export const CATEGORY_DESCRIPTIONS: Record<BlogCategory, string> = {
  Reflexões: 'Conversas francas sobre identidade, coragem, amadurecimento e o lugar que ocupamos no mundo.',
  Cotidiano: 'Histórias reais entre o café da manhã, a maternidade, a criatividade e a beleza dos dias comuns.',
  Livros: 'Leituras que abraçam, provocam, ampliam horizontes e deixam marcas boas na estante e na alma.',
  Estudos: 'Vivências universitárias, gestão de turismo na Bahia, disciplina e sonhos construídos no caderno.',
};

export type ContentBlock =
  | { type: 'paragraph'; text: string }
  | { type: 'heading'; text: string }
  | { type: 'quote'; text: string; attribution?: string }
  | { type: 'list'; items: string[] };

export interface InitialComment {
  id: string;
  author: string;
  date: string;
  text: string;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  category: BlogCategory;
  publishedAt: string;
  readTime: string;
  coverImage: string;
  coverAlt: string;
  coverCaption: string;
  excerpt: string;
  featured?: boolean;
  authorName?: string;
  isCommunity?: boolean;
  authorNote: string;
  initialReactions: {
    loved: number;
    relatable: number;
    inspired: number;
  };
  initialComments: InitialComment[];
  content: ContentBlock[];
}

export const BLOG_POSTS: BlogPost[] = [
  {
    id: 'a-mulher-que-queremos-nos-tornar',
    slug: 'a-mulher-que-queremos-nos-tornar',
    title: 'A Mulher Que Queremos Nos Tornar',
    subtitle:
      'Sobre a mulher que estou me tornando todos os dias e o espelho poderoso que enxergamos em outras mulheres bem-sucedidas em vários caminhos da vida.',
    category: 'Reflexões',
    publishedAt: '08 de dezembro de 2026',
    readTime: '6 min de leitura',
    coverImage: '/src/assets/images/hero_mulheres_sucesso_1796777296829.jpg',
    coverAlt:
      'Grupo de mulheres negras bem-sucedidas de diferentes profissões caminhando e conversando com sorrisos acolhedores à luz dourada',
    coverCaption:
      'Fig. 1 — Mulheres ocupando espaços diversos com firmeza, afeto e autenticidade.',
    excerpt:
      'Quando olhamos para mulheres realizadas na ciência, nos negócios, na sala de aula ou na arte, não vemos perfeição: vemos coragem de continuar tentando mesmo quando o caminho aperta.',
    featured: true,
    authorNote:
      'Escrevi esse texto depois de voltar da faculdade em Uruçuca pensando nos meus dois filhos e em tudo que ainda quero construir. A mulher que estou me tornando aprende todos os dias a celebrar cada passo, sem esperar a linha de chegada para ser feliz.',
    initialReactions: {
      loved: 42,
      relatable: 31,
      inspired: 54,
    },
    initialComments: [
      {
        id: 'c-feat-1',
        author: 'Mariana Souza',
        date: '08 dez 2026',
        text: 'Que texto necessário, Alessandra! A parte sobre não esperar estar pronta para se reconhecer inteira me tocou fundo.',
      },
      {
        id: 'c-feat-2',
        author: 'Camila Ribeiro',
        date: '08 dez 2026',
        text: 'Me vi em cada linha. Ver outras mulheres ocupando seus espaços dá um fôlego imenso pra nossa caminhada.',
      },
    ],
    content: [
      {
        type: 'paragraph',
        text: 'Durante muito tempo, aprendemos a responder quem somos a partir do que falta: o diploma que ainda não chegou, a casa que ainda está nos planos, a conta que precisa fechar no fim do mês. Mas existe uma virada silenciosa que acontece quando a gente decide olhar com mais carinho para a mulher que está se construindo hoje, no meio do caminho, com pés no chão e cabeça erguida.',
      },
      {
        type: 'paragraph',
        text: 'A mulher que estou me tornando não busca aprovação universal nem vive presa à culpa por querer mais da vida. Ela entende que sucesso não cabe em um único molde. Sucesso pode ter o rosto de uma empreendedora que ergueu o próprio negócio no bairro, de uma professora que transforma destinos na rede pública, de uma mãe que voltou para a universidade ou de uma artista que recusou silenciar sua verdade.',
      },
      {
        type: 'heading',
        text: 'O espelho das que vieram e das que caminham ao lado',
      },
      {
        type: 'paragraph',
        text: 'Ver mulheres bem-sucedidas em vários segmentos da vida nunca deve despertar competição — é combustível. Quando uma mulher negra assume um cargo de liderança, publica um livro, defende seu TCC ou conduz um projeto de turismo comunitário na Bahia, ela abre uma fresta na janela para todas nós respirarmos um ar mais amplo.',
      },
      {
        type: 'quote',
        text: 'A mulher que queremos nos tornar não nasce pronta em uma segunda-feira milagrosa; ela é lapidada na soma honesta das nossas escolhas, pausas e recomeços.',
      },
      {
        type: 'paragraph',
        text: 'O mais bonito dessa jornada é descobrir que amadurecer também significa falar sem rodeios, estabelecer limites claros e cercar-se de pessoas que torcem pela nossa alegria. Não precisamos carregar o mundo sozinhas nas costas para provar valor.',
      },
      {
        type: 'heading',
        text: 'Três compromissos para a caminhada',
      },
      {
        type: 'list',
        items: [
          'Honrar a própria história sem pedir desculpas pelo ritmo de cada fase.',
          'Celebrar as conquistas pequenas com o mesmo entusiasmo reservado aos grandes marcos.',
          'Construir pontes reais com outras mulheres, trocando referências, escuta e oportunidades.',
        ],
      },
      {
        type: 'paragraph',
        text: 'Que este espaço seja justamente o nosso ponto de encontro para falar dessas travessias sem filtro: com verdade, bom humor baiano e a certeza de que estamos apenas começando.',
      },
    ],
  },
  {
    id: 'mulheres-negras-voz-sem-licenca',
    slug: 'mulheres-negras-voz-sem-licenca',
    title: 'Mulheres Negras: O Poder da Nossa Voz Sem Pedir Licença',
    subtitle:
      'Por que ocupar mesas, rodas de conversa e espaços de decisão com nossa identidade intacta muda o rumo de toda uma geração.',
    category: 'Reflexões',
    publishedAt: '05 de dezembro de 2026',
    readTime: '5 min de leitura',
    coverImage: '/src/assets/images/post_mulheres_negras_1796777296934.jpg',
    coverAlt:
      'Duas mulheres negras brasileiras sorrindo e conversando em uma mesa de café iluminada pelo sol da manhã',
    coverCaption:
      'Fig. 2 — A força do encontro entre mulheres negras que compartilham afetos e verdades.',
    excerpt:
      'Entre o afeto, a ancestralidade e a firmeza no falar, nossas histórias merecem ser contadas por nós mesmas — sem suavizar a potência nem esconder a doçura.',
    authorNote:
      'Sempre ouvi que mulher negra precisa falar baixo para não parecer "brava". Hoje eu falo no tom exato da minha verdade, e ensinar isso aos meus filhos é meu maior orgulho.',
    initialReactions: {
      loved: 58,
      relatable: 47,
      inspired: 39,
    },
    initialComments: [
      {
        id: 'c-1-1',
        author: 'Jéssica Santana',
        date: '06 dez 2026',
        text: 'Rasgou o verbo mesmo, Alessandra! Nossa doçura e nossa firmeza caminham juntas e ninguém tem o direito de podar isso.',
      },
    ],
    content: [
      {
        type: 'paragraph',
        text: 'Quem nunca escutou que deveria “maneirar no tom” justamente quando estava apenas defendendo um ponto com clareza? Para nós, mulheres negras, a sociedade costuma cobrar uma diplomacia dupla: precisamos ser fortes o tempo inteiro, mas sem incomodar; inteligentes, mas sem parecer ameaçadoras.',
      },
      {
        type: 'paragraph',
        text: 'Chega um momento da vida em que a gente cansa desse teatro cansativo. Assumir nossa voz sem filtro é recusar o encolhimento. É chegar nos lugares com nossos cabelos naturais, nossas referências culturais, nosso sotaque e nossa bagagem inteira, sabendo que pertencemos ali.',
      },
      {
        type: 'heading',
        text: 'Afeto também é resistência',
      },
      {
        type: 'paragraph',
        text: 'Ser mulher negra no Brasil exige lucidez, claro, mas também pede cuidado e prazer de viver. Nossas avós e mães nos ensinaram a sustentar famílias inteiras; agora estamos aprendendo a reivindicar também o direito ao descanso, ao riso solto em uma mesa de café e à leveza.',
      },
      {
        type: 'quote',
        text: 'Quando uma mulher negra decide ser inteira e feliz, ela quebra um pacto antigo de silêncio e abre caminho para que seus filhos cresçam livres.',
      },
      {
        type: 'paragraph',
        text: 'Quero que minhas filhas, amigas e leitoras se olhem no espelho com orgulho genuíno. Não somos apenas força de trabalho ou superação em manchetes: somos pensamento, afeto, estratégia e futuro.',
      },
    ],
  },
  {
    id: 'mulheres-e-criatividade-no-cotidiano',
    slug: 'mulheres-e-criatividade-no-cotidiano',
    title: 'Mulheres e Criatividade: A Arte Que Nasce Entre o Café e a Rotina',
    subtitle:
      'Desmistificando a ideia de que criar exige silêncio absoluto e horas livres — a criatividade feminina floresce na vida real.',
    category: 'Cotidiano',
    publishedAt: '01 de dezembro de 2026',
    readTime: '4 min de leitura',
    coverImage: '/src/assets/images/post_mulheres_criatividade_1796777297678.jpg',
    coverAlt:
      'Mesa de madeira ao sol da manhã com caderno de linho aberto, caneta, xícara de café e flores secas de hibisco',
    coverCaption:
      'Fig. 3 — Caderno aberto e café passado na hora: o ateliê possível da vida cotidiana.',
    excerpt:
      'Você não precisa de um estúdio isolado na serra para escrever, inventar projetos ou se reinventar. Às vezes, vinte minutos antes da casa acordar mudam tudo.',
    authorNote:
      'Metade das ideias deste blog nasceram enquanto eu passava o café da manhã ou esperava o ônibus para o campus. Criatividade não espera cenário perfeito.',
    initialReactions: {
      loved: 34,
      relatable: 52,
      inspired: 29,
    },
    initialComments: [
      {
        id: 'c-2-1',
        author: 'Renata Lima',
        date: '02 dez 2026',
        text: 'Adorei a ideia do caderno de bolso! Comecei a anotar minhas ideias na fila do mercado e já destravei um projeto antigo.',
      },
    ],
    content: [
      {
        type: 'paragraph',
        text: 'Se você abrir qualquer manual romântico sobre criatividade, vai parecer que ideias só surgem para quem tem três horas seguidas de meditação, mesa vazia e nenhuma louça na pia. Na vida real da maioria das mulheres — especialmente de quem cria filhos, trabalha e estuda — esse cenário quase nunca existe.',
      },
      {
        type: 'paragraph',
        text: 'E sabe o que descobri? Nossa criatividade é justamente treinada no improviso inteligente. A mulher que organiza uma casa, cria soluções com poucos recursos, conta histórias para os filhos dormirem e planeja roteiros turísticos já exerce um músculo criativo poderoso todos os dias.',
      },
      {
        type: 'heading',
        text: 'Pequenos rituais para não deixar a chama apagar',
      },
      {
        type: 'list',
        items: [
          'Tenha um caderno pequeno sempre na bolsa para anotar frases soltas, ideias e observações da rua.',
          'Reserve quinze minutos sem culpa: pode ser no intervalo do café ou logo após todos dormirem.',
          'Troque a busca pela perfeição pela alegria de começar — o rascunho imperfeito vale mais que o plano engavetado.',
        ],
      },
      {
        type: 'paragraph',
        text: 'Criar é uma forma de lembrar quem somos além das tarefas obrigatórias. Quando você se permite escrever, desenhar, fotografar ou cozinhar algo novo só porque deu vontade, a rotina inteira ganha outra cor.',
      },
    ],
  },
  {
    id: 'mulheres-e-leitura-paginas-que-libertam',
    slug: 'mulheres-e-leitura-paginas-que-libertam',
    title: 'Mulheres e Leitura: Páginas Que Acolhem, Despertam e Libertam',
    subtitle:
      'Como os livros — principalmente escritos por outras mulheres — ampliam nosso vocabulário emocional e viram refúgio em dias turbulentos.',
    category: 'Livros',
    publishedAt: '26 de novembro de 2026',
    readTime: '5 min de leitura',
    coverImage: '/src/assets/images/post_mulheres_leitura_1796777297952.jpg',
    coverAlt:
      'Mulher negra relaxando em uma poltrona aconchegante junto à janela iluminada enquanto lê um livro com sorriso sereno',
    coverCaption:
      'Fig. 4 — Ler é abrir uma janela silenciosa para mundos que dialogam com a nossa própria história.',
    excerpt:
      'Ler nunca foi fuga da realidade; para muitas mulheres, abrir um livro é justamente o jeito mais honesto de se reencontrar e nomear o que se sente.',
    authorNote:
      'Conceição Evaristo e bell hooks transformaram meu jeito de enxergar o mundo e minha própria escrita. Todo mundo merece ter um livro companheiro na cabeceira.',
    initialReactions: {
      loved: 49,
      relatable: 38,
      inspired: 44,
    },
    initialComments: [
      {
        id: 'c-3-1',
        author: 'Taís Ferreira',
        date: '27 nov 2026',
        text: 'Quero indicações de livros baianos e de autoras negras aqui no blog! Já anotei as dicas do texto.',
      },
    ],
    content: [
      {
        type: 'paragraph',
        text: 'Existe uma magia muito particular naquele momento em que você abre um livro depois de um dia longo e descobre, logo no segundo capítulo, uma frase que parece ter sido escrita exatamente para você. De repente, um sentimento que parecia confuso ganha nome, contorno e companhia.',
      },
      {
        type: 'paragraph',
        text: 'Historicamente, o acesso das mulheres à leitura nem sempre foi incentivado. Ler demais, questionar demais, sonhar demais assustava quem preferia mulheres ocupadas apenas em servir. Por isso mesmo, cada página lida hoje também carrega um gesto bonito de autonomia.',
      },
      {
        type: 'heading',
        text: 'Autoras que viram conversa de varanda',
      },
      {
        type: 'paragraph',
        text: 'Quando comecei a ler com mais atenção autoras negras brasileiras e pensadoras contemporâneas — como Conceição Evaristo, Carolina Maria de Jesus e bell hooks — senti que a literatura deixou de ser distante para virar conversa de mesa de cozinha. Ali havia memória, denúncia, poesia e humanidade sem maquiagem.',
      },
      {
        type: 'quote',
        text: 'Um bom livro não exige que você saiba tudo; ele apenas pede que você chegue curiosa e disposta a sair diferente da última página.',
      },
      {
        type: 'paragraph',
        text: 'Se você está sem ritmo de leitura agora, comece leve: dez páginas antes de dormir, um livro de crônicas na bolsa ou áudios no trajeto do trabalho. O importante é manter esse fio aceso.',
      },
    ],
  },
  {
    id: 'mulheres-e-estudos-sonhos-em-urucuca',
    slug: 'mulheres-e-estudos-sonhos-em-urucuca',
    title: 'Mulheres e Estudos: Do Caderno na Mochila aos Sonhos em Uruçuca',
    subtitle:
      'A realidade sem romantização de voltar a estudar sendo mãe, mulher negra e estudante de Gestão de Turismo no interior da Bahia.',
    category: 'Estudos',
    publishedAt: '20 de novembro de 2026',
    readTime: '6 min de leitura',
    coverImage: '/src/assets/images/post_mulheres_estudos_1796777298327.jpg',
    coverAlt:
      'Estudante negra brasileira sorrindo ao fazer anotações em um caderno com livros sobre a Bahia e notebook diante da paisagem verde tropical',
    coverCaption:
      'Fig. 5 — Estudos em Gestão de Turismo: quando o conhecimento encontra o território e a história local.',
    excerpt:
      'Estudar depois de assumir tantas responsabilidades da vida adulta cansa, sim — mas cada trabalho entregue prova aos meus filhos e a mim mesma que nunca é tarde.',
    authorNote:
      'Esse é o texto mais pessoal desta primeira leva. Estudar no IF Baiano Campus Uruçuca tem me mostrado a riqueza imensa do sul da Bahia e o quanto o turismo pode gerar dignidade.',
    initialReactions: {
      loved: 67,
      relatable: 55,
      inspired: 71,
    },
    initialComments: [
      {
        id: 'c-4-1',
        author: 'Prof. Henrique Rocha',
        date: '21 nov 2026',
        text: 'Que relato verdadeiro e inspirador, Alessandra! O Campus Uruçuca se engrandece muito com histórias de garra como a sua.',
      },
      {
        id: 'c-4-2',
        author: 'Luciana Prado',
        date: '22 nov 2026',
        text: 'Voltei para a faculdade aos 34 anos com dois filhos também. Ler isso hoje foi o abraço que eu precisava para estudar pra prova de amanhã!',
      },
    ],
    content: [
      {
        type: 'paragraph',
        text: 'Quem olha uma foto bonita de caderno aberto não vê as noites em que a leitura dos textos da faculdade divide espaço com a revisão da tarefa escolar das crianças, a marmita do dia seguinte e o cansaço que pesa nas pálpebras. Falar sobre mulheres e estudos sem filtro exige dizer a verdade inteira: dá trabalho, mas transforma tudo.',
      },
      {
        type: 'paragraph',
        text: 'Cursar Gestão de Turismo no IF Baiano, aqui no Campus Uruçuca, tem sido uma das experiências mais vivas da minha trajetória. Estudar turismo no sul da Bahia é aprender a enxergar nossa terra com outros olhos — valorizando a cultura do cacau, a hospitalidade da nossa gente, a história local e o desenvolvimento sustentável que respeita quem mora aqui.',
      },
      {
        type: 'heading',
        text: 'Quando os filhos veem a mãe estudando',
      },
      {
        type: 'paragraph',
        text: 'Muita gente acha que estudar sendo mãe tira tempo da família. Na prática, meus dois filhos crescem vendo dentro de casa o valor concreto da educação. Eles me veem pesquisando, debatendo ideias, preparando apresentações e acreditando que conhecimento é ferramenta de liberdade.',
      },
      {
        type: 'quote',
        text: 'Não existe idade errada nem começo tardio para sentar numa carteira universitária e dizer: eu também tenho direito a esse futuro.',
      },
      {
        type: 'paragraph',
        text: 'Se você está pensando em retomar os estudos, fazer um curso técnico, prestar vestibular ou mudar de área, vá com o frio na barriga mesmo. Um semestre de cada vez, um texto de cada vez, a gente chega lá — e ainda abre caminho para quem vem depois.',
      },
    ],
  },
];
