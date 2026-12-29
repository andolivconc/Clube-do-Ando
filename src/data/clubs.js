export const ADMIN_EMAIL = 'andolivconc@gmail.com';

export const FORM_URL = 'https://forms.gle/NaKnyoD1MCdWcZaLA';
export const INDICATIONS_FORM_URL = 'https://forms.gle/PsQY2XNLGZgkV3fT8';
export const MARATONA_ECOS_URL = 'https://maratona.social/lc/ecoando-na-floresta-7304c';
export const MARATONA_QUARTO622_URL = 'https://maratona.social/lc/enigmadoando';

export const CLUBS_DROPDOWN = [
  {
    id: 'clube-do-ando',
    name: 'Clube do Ando',
    url: 'https://www.instagram.com/clubedoando/',
    subtitle: 'Virtual • Google Meet',
    logo: '/logo-clube-do-ando.jpg',
    fallback: 'CA',
  },
  {
    id: 'entre-linhas',
    name: 'Clube Entre Linhas',
    url: 'https://www.instagram.com/clube.literario.entrelinhas/',
    subtitle: 'Itinerante em Aracaju/SE',
    logo: '/logo-entre-linhas.jpg',
    fallback: 'EL',
  },
  {
    id: 'leituras-nacionais',
    name: 'Clube Leituras Nacionais',
    url: 'https://www.instagram.com/clubeleiturasnacionais/',
    subtitle: 'Híbrido • Meet & Escariz',
    logo: '/logo-leituras-nacionais.jpg',
    fallback: 'LN',
  },
  {
    id: 'clube-intergalactico',
    name: 'Clube Intergaláctico (Catarse)',
    url: 'https://www.catarse.com.br/andolivconc',
    subtitle: 'Virtual • Trimestral',
    logo: '/logo-clube-intergalactico.jpg',
    fallback: 'CI',
  },
];

export const CLUB_FILTERS = [
  { id: 'Clube do Ando', name: 'Clube do Ando', logo: '/logo-clube-do-ando.jpg', fallback: 'CA' },
  { id: 'Clube Entre Linhas', name: 'Clube Entre Linhas', logo: '/logo-entre-linhas.jpg', fallback: 'EL' },
  { id: 'Clube Leituras Nacionais', name: 'Clube Leituras Nacionais', logo: '/logo-leituras-nacionais.jpg', fallback: 'LN' },
  { id: 'Clube Intergaláctico', name: 'Clube Intergaláctico', logo: '/logo-clube-intergalactico.jpg', fallback: 'CI' },
];

export const CLUB_CARDS = [
  {
    id: 'clube-do-ando',
    name: 'Clube do Ando',
    description:
      'Para qualquer pessoa no mundo que fale português conseguir participar e ter uma comunidade literária.',
    image: '/logo-clube-do-ando.jpg',
    cardClass: 'border-blue-500/40 bg-blue-950/20',
    buttonClass: 'bg-blue-600 hover:bg-blue-500 text-white',
    ctaLabel: 'Quero entrar',
    ctaUrl: FORM_URL,
    disabled: false,
    catalogId: 'catalogo-clube-do-ando',
  },
  {
    id: 'clube-intergalactico',
    name: 'Clube Intergaláctico',
    description: 'Exclusivo para os apoiadores do Catarse do Clube do Ando.',
    image: '/logo-clube-intergalactico.jpg',
    cardClass: 'border-sky-500/40 bg-sky-950/20',
    buttonClass: 'bg-sky-600 hover:bg-sky-500 text-white',
    ctaLabel: 'Apoiar no Catarse',
    ctaUrl: 'https://www.catarse.com.br/andolivconc',
    disabled: false,
    catalogId: 'catalogo-clube-intergalactico',
  },
  {
    id: 'clube-leituras-nacionais',
    name: 'Clube Leituras Nacionais',
    description:
      'Para qualquer pessoa falante de português poder se debruçar em leituras nacionais, com encontros presenciais em Aracaju e encontros virtuais pelo Google Meet.',
    image: '/logo-leituras-nacionais.jpg',
    cardClass: 'border-purple-500/40 bg-purple-950/20',
    buttonClass: 'bg-purple-600 hover:bg-purple-500 text-white',
    ctaLabel: 'Quero entrar',
    ctaUrl: FORM_URL,
    disabled: false,
    catalogId: 'catalogo-clube-leituras-nacionais',
  },
  {
    id: 'clube-entre-linhas',
    name: 'Clube Entre Linhas',
    description: 'Um clube exclusivo e itinerante em Aracaju, Sergipe.',
    image: '/logo-entre-linhas.jpg',
    cardClass: 'border-amber-500/40 bg-amber-950/20',
    buttonClass: 'bg-red-600/80 text-white cursor-not-allowed',
    ctaLabel: 'Sem vagas no momento',
    ctaUrl: null,
    disabled: true,
    catalogId: 'catalogo-clube-entre-linhas',
  },
];

export const CLUB_CARD_THEMES = {
  'Clube Entre Linhas': {
    bg: 'from-[#c28432] via-[#9e6722] to-[#5a3810] border-amber-200/40',
    badge: 'bg-[#f5e1c0] text-[#5a3810]',
    photoBorder: 'border-[#f5e1c0]',
    labelText: 'text-amber-100',
    footerText: 'text-amber-100/80',
  },
  'Clube Leituras Nacionais': {
    bg: 'from-[#9b87d6] via-[#7b61b8] to-[#4a357d] border-purple-200/40',
    badge: 'bg-[#ff94a8] text-[#4a357d]',
    photoBorder: 'border-[#ff94a8]',
    labelText: 'text-purple-100',
    footerText: 'text-purple-100/80',
  },
  default: {
    bg: 'from-[#07244b] via-[#0c3a75] to-[#04152d] border-sky-300/30',
    badge: 'bg-[#5ce1e6] text-[#07244b]',
    photoBorder: 'border-[#5ce1e6]',
    labelText: 'text-sky-300',
    footerText: 'text-sky-200/75',
  },
};

export const INITIAL_READ_BOOKS = [
  {
    id: 1,
    title: 'Ecos da Floresta',
    month: 'jan/2027',
    tag: 'atual',
    coverUrl: '',
    color: 'from-emerald-900 via-teal-800 to-slate-900',
    author: 'Liz Moore',
  },
];

export const FEATURED_SLIDES = [
  {
    id: 'ecoando',
    clubName: 'Clube do Ando',
    tag: 'Liz Moore • Harper Collins',
    title: 'EcoANDO na Floresta',
    bookTitle: 'Ecos da Floresta',
    author: 'Liz Moore • Editora Harper Collins',
    coverSrc: '/capa-ecos-da-floresta.jpg',
    fallbackGradient: 'from-emerald-900 via-teal-800 to-slate-900',
    shortDesc:
      'Ambientado nas montanhas de Adirondack, o thriller alterna entre duas linhas do tempo para acompanhar o desaparecimento misterioso de dois irmãos da mesma família com quatorze anos de diferença.',
    highlights: ['Virtual • Google Meet', 'Encontros Mensais', 'Gratuito'],
    instagramLabel: 'Seguir @clubedoando',
    instagramUrl: 'https://www.instagram.com/clubedoando/',
    maratonaUrl: MARATONA_ECOS_URL,
    isCatarse: false,
    magazine: {
      subtitle: 'Revista do Livro • Clube do Ando',
      synopsis:
        'Ambientado nas montanhas de Adirondack, o thriller alterna entre duas linhas do tempo para acompanhar o desaparecimento misterioso de dois irmãos da mesma família com quatorze anos de diferença.',
      warnings:
        'desaparecimento, tensão psicológica, luto e dinâmicas familiares complexas.',
      tip: 'Para o encontro de 30/01, anote suas teorias sobre a relação entre os funcionários do acampamento e a família Van Laar!',
    },
  },
  {
    id: 'romance-atipico',
    clubName: 'Clube Entre Linhas',
    tag: 'Elle Mcnicoll • Arqueiro',
    title: 'Um Romance Entre Linhas',
    bookTitle: 'Um Romance Atípico',
    author: 'Elle Mcnicoll • Arqueiro',
    coverSrc: '/capa-um-romance-atipico.jpg',
    fallbackGradient: 'from-purple-500 via-fuchsia-400 to-pink-400',
    shortDesc:
      'Raina Lewis é arrastada para uma festa literária chique pela melhor amiga, Pepper. Lá chama a atenção do jornalista investigativo Tom Branimir, que está no evento para conhecer gente nova e conseguir uma história inédita para o livro que está escrevendo.',
    highlights: ['Presencial • Aracaju/SE', 'Encontros Mensais', 'Gratuito'],
    instagramLabel: 'Seguir @clube.literario.entrelinhas',
    instagramUrl: 'https://www.instagram.com/clube.literario.entrelinhas/',
    isCatarse: false,
    magazine: {
      subtitle: 'Revista do Livro • Clube Entre Linhas',
      synopsis:
        'Raina Lewis é arrastada para uma festa literária chique pela melhor amiga, Pepper. Lá chama a atenção do jornalista investigativo Tom Branimir, que está no evento para conhecer gente nova e conseguir uma história inédita para o livro que está escrevendo.',
      warnings:
        'dor crônica (artrite reumatoide), capacitismo, sobrecarga sensorial/ansiedade, pressão familiar e lesão esportiva.',
      tip: 'Leve seu trecho favorito marcado para compartilharmos na roda de conversa presencial! Nosso encontro presencial será dia 09/01 com dados no grupo oficial',
    },
  },
  {
    id: 'signos-valentina',
    clubName: 'Clube Leituras Nacionais',
    tag: 'Ray Tavares • Galera Record',
    title: 'Os 12 jeitos de ler nacionais',
    bookTitle: 'Os 12 Signos de Valentina',
    author: 'Ray Tavares • Galera Record',
    coverSrc: '/capa-12-signos-valentina.jpg',
    fallbackGradient: 'from-rose-600 via-pink-500 to-red-400',
    shortDesc:
      'Para provar que astrologia não passa de superstição após um término ruim, Isadora cria um blog sob o pseudônimo Valentina e decide sair com um cara de cada signo — transformando o experimento em um sucesso cheio de reviravoltas.',
    highlights: ['Google Meet & Escariz', 'Encontros Mensais', 'Gratuito'],
    instagramLabel: 'Seguir @clubeleiturasnacionais',
    instagramUrl: 'https://www.instagram.com/clubeleiturasnacionais/',
    isCatarse: false,
    magazine: {
      subtitle: 'Revista do Livro • Leituras Nacionais',
      synopsis:
        'Para provar que astrologia não passa de superstição após um término ruim, Isadora cria um blog sob o pseudônimo Valentina e decide sair com um cara de cada signo — transformando o experimento em um sucesso cheio de reviravoltas.',
      warnings:
        'término de relacionamento, decepção amorosa, situações constrangedoras em encontros e conteúdo sensual leve (+14).',
      tip: 'Prepare suas perguntas para os bate-papos em 13/02. Estamos nos ajustes para ter uma entrevista com Ray Tavares ainda não fixada',
    },
  },
  {
    id: 'quarto-622',
    clubName: 'Clube Intergaláctico',
    tag: 'Joël Dicker • Intrínseca',
    title: 'O Enigma dos Cronogramas de Lives',
    bookTitle: 'O Enigma do Quarto 622',
    author: 'Joël Dicker • Intrínseca',
    coverSrc: '/capa-quarto-622.jpg',
    fallbackGradient: 'from-slate-800 via-sky-900 to-stone-700',
    shortDesc:
      'Em um hotel luxuoso nos Alpes suíços, um assassinato nunca resolvido volta à tona anos depois quando um escritor decide investigar o que realmente aconteceu no quarto 622 — mergulhando em segredos de família, disputas de poder e reviravoltas.',
    highlights: ['Virtual • Google Meet', 'Encontros Trimestrais', 'Via Catarse'],
    instagramLabel: 'Apoiar no Catarse',
    instagramUrl: 'https://www.catarse.com.br/andolivconc',
    maratonaUrl: MARATONA_QUARTO622_URL,
    isCatarse: true,
    magazine: {
      subtitle: 'Revista do Livro • Clube Intergaláctico',
      synopsis:
        'Em um hotel luxuoso nos Alpes suíços, um assassinato nunca resolvido volta à tona anos depois quando um escritor decide investigar o que realmente aconteceu no quarto 622 — mergulhando em segredos de família, disputas de poder e reviravoltas.',
      warnings:
        'assassinato/homicídio, traição, manipulação psicológica, luto e disputas familiares/empresariais.',
      tip: 'Fique atento a cada pista deixada entre os capítulos — nada nesse livro é por acaso! Nosso encontro virtual será marcado no grupo oficial dos catarsers',
    },
  },
];

export const CLUB_CATALOGS = [
  {
    id: 'catalogo-clube-do-ando',
    clubName: 'Clube do Ando',
    accentClass: 'border-blue-500/40 text-blue-300',
    books: [
      {
        title: 'Ecos da Floresta',
        author: 'Liz Moore',
        month: 'Janeiro/2027',
        cover: '/capa-ecos-da-floresta.jpg',
      },
      {
        title: 'A Casa das Memórias',
        author: 'Yael Van Der Wouden',
        month: 'Novembro/2026',
        cover: '/capa-casa-das-memorias.jpg',
      },
      {
        title: 'Sem Chance de Adeus',
        author: 'Harlan Coben, Reese Witherspoon',
        month: 'Outubro/2026',
        cover: '/capa-sem-adeus.jpg',
      },
      {
        title: 'The Kiss Of Deception',
        author: 'Mary E. Pearson',
        month: 'Fevereiro/2026',
        cover: '/capa-the-kiss.jpg',
      },
       {
        title: 'A Pirâmide Vermelha',
        author: 'Rick Riordan',
        month: 'Janeiro/2026',
        cover: '/capa-piramide.jpg',
      },
      {
        title: 'Depois Daquele Inverno',
        author: 'Brittainy Cherry',
        month: 'Fevereiro/2025',
        cover: '/capa-depois-inverno.jpg',
      },
       {
        title: 'Amanhã, Amanhã e Ainda Outro Amanhã',
        author: 'Gabrielle Zevin',
        month: 'Janeiro/2025',
        cover: '/capa-amanha-amanha.jpg',
      },
      {
        title: 'Impostora',
        author: 'R. F. Kuang',
        month: 'Agosto/2024',
        cover: '/capa-impostora.jpg',
      },
      {
        title: 'Lições Sobre Afogamentos',
        author: 'Ava Reid',
        month: 'Julho/2024',
        cover: '/capa-licoes-afogamentos.jpg',
      },
      {
        title: 'A Sociedade Supersecreta das Bruxas Rebeldes',
        author: 'Sangu Mandanna',
        month: 'Junho/2024',
        cover: '/capa-sociedade-bruxas.jpg',
      },
      {
        title: 'Nunca Saia Sozinho',
        author: 'Charlie Donlea',
        month: 'Maio/2024',
        cover: '/capa-nunca-sozinho.jpg',
      },
      {
        title: 'Ensaios Sobre a Cegueira',
        author: 'José Saramago',
        month: 'Março/2024',
        cover: '/capa-ensaios-cegueira.jpg',
      },
      {
        title: 'A Empregada',
        author: 'Freida McFadden',
        month: 'Fevereiro/2024',
        cover: '/capa-empregada.jpg',
      },
      {
        title: 'Não Conte a Ninguém',
        author: 'Harlan Coben',
        month: 'Janeiro/2024',
        cover: '/capa-nao-conte.jpg',
      },
      {
        title: 'Estupidamente Apaixonados',
        author: 'Lyssa Kay Adams',
        month: 'Dezembro/2023',
        cover: '/capa-estupidamente.jpg',
      },
      {
        title: 'Missão Romance',
        author: 'Lyssa Kay Adams',
        month: 'Novembro/2023',
        cover: '/capa-missao-romance.jpg',
      },
      {
        title: 'O Fazendeiro de Hudson Valley',
        author: 'Alice Clayton',
        month: 'Junho/2023',
        cover: '/capa-fazendeiro-hudson.jpg',
      },
      {
        title: 'Ela Por Três',
        author: 'Ana Laise',
        month: 'Maio/2023',
        cover: '/capa-ela-tres.jpg',
      },
    ],
  },
  {
    id: 'catalogo-clube-intergalactico',
    clubName: 'Clube Intergaláctico',
    accentClass: 'border-sky-500/40 text-sky-300',
    books: [
      {
        title: 'O Enigma do Quarto 622',
        author: 'Joël Dicker',
        month: 'Janeiro/2027',
        cover: '/capa-quarto-622.jpg',
      },
    ],
  },
  {
    id: 'catalogo-clube-leituras-nacionais',
    clubName: 'Clube Leituras Nacionais',
    accentClass: 'border-purple-500/40 text-purple-300',
    books: [
      {
        title: 'Os 12 Signos de Valentina',
        author: 'Ray Tavares',
        month: 'Janeiro/2027',
        cover: '/capa-12-signos-valentina.jpg',
      },
      {
        title: 'O Pior dos Noivos',
        author: 'Hanna Linette',
        month: 'Março/2024',
        cover: '/capa-pior-noivos.jpg',
      },
      {
        title: 'Enquanto a Morte nos Acolhe',
        author: 'Felipe Mateus',
        month: 'Fevereiro/2024',
        cover: '/capa-enquanto-morte.jpg',
      },
      {
        title: 'E Foi Assim Que Tudo Mudou',
        author: 'Thais Bergmann',
        month: 'Janeiro/2024',
        cover: '/capa-assim-mudou.jpg',
      },
      {
        title: 'Por Um Natal',
        author: 'Ana Laise',
        month: 'Dezembro/2023',
        cover: '/capa-por-natal.jpg',
      },
      {
        title: 'A Gente Dá Certo',
        author: 'Pedro Poeira',
        month: 'Novembro/2023',
        cover: '/capa-gente-certo.jpg',
      },
    ],
  },
  {
    id: 'catalogo-clube-entre-linhas',
    clubName: 'Clube Entre Linhas',
    accentClass: 'border-amber-500/40 text-amber-300',
    books: [
      {
        title: 'Um Romance Atípico',
        author: 'Elle Mcnicoll',
        month: 'Janeiro/2027',
        cover: '/capa-um-romance-atipico.jpg',
      },
      {
        title: 'Há Uma Lápide Com Seu Nome',
        author: 'Camila Canuto',
        month: 'Dezembro/2026',
        cover: '/capa-lapide-nome.jpg',
      },
      {
        title: 'A Menina Que Roubava Livros',
        author: 'Markus Zusak',
        month: 'Novembro/2026',
        cover: '/capa-menina-livros.jpg',
      },
      {
        title: 'Verity',
        author: 'Colleen Hoover',
        month: 'Outubro/2026',
        cover: '/capa-verity.jpg',
      },
      {
        title: 'A Biblioteca da Meia-Noite',
        author: 'Matt Haig',
        month: 'Setembro/2026',
        cover: '/capa-biblioteca-meia.jpg',
      },
      {
        title: 'Sobre os Ossos dos Mortos',
        author: 'Olga Tokarczuk',
        month: 'Agosto/2026',
        cover: '/capa-ossos-mortos.jpg',
      },
      {
        title: 'O Alienista',
        author: 'Machado de Assis',
        month: 'Julho/2026',
        cover: '/capa-alienista.jpg',
      },
      {
        title: 'Delilah Green Não Está Nem Aí',
        author: 'Ashley Herring Blake',
        month: 'Junho/2026',
        cover: '/capa-delilah-green.jpg',
      },
      {
        title: 'A Paixão Segundo GH',
        author: 'Clarice Lispector',
        month: 'Maio/2026',
        cover: '/capa-paixao-gh.jpg',
      },
      {
        title: 'Sobre Minha Filha',
        author: 'Kim Hye-jin',
        month: 'Abril/2026',
        cover: '/capa-sobre-filha.jpg',
      },
      {
        title: 'Mata Doce',
        author: 'Luciany Aparecida',
        month: 'Março/2026',
        cover: '/capa-mata-doce.jpg',
      },
      {
        title: 'Fique Comigo',
        author: 'Ayobami Adebayo',
        month: 'Fevereiro/2026',
        cover: '/capa-fique-comigo.jpg',
      },
      {
        title: 'Suicidas',
        author: 'Raphael Montes',
        month: 'Dezembro/2025',
        cover: '/capa-suicidas.jpg',
      },
      {
        title: 'O Massacre da Família Hope',
        author: 'Riley Sager',
        month: 'Novembro/2025',
        cover: '/capa-familia-hope.jpg',
      },
      {
        title: 'Torto Arado',
        author: 'Itamar Vieira Jr.',
        month: 'Outubro/2025',
        cover: '/capa-torto-arado.jpg',
      },
      {
        title: 'Minutos Que Contam',
        author: 'João Coelho',
        month: 'Setembro/2025',
        cover: '/capa-minutos-contam.jpg',
      },
      {
        title: 'Terra Partida',
        author: 'Clare Leslie Hall',
        month: 'Agosto/2025',
        cover: '/capa-terra-partida.jpg',
      },
      {
        title: 'A Última Casa da Rua Needless',
        author: 'Catriona Ward',
        month: 'Julho/2025',
        cover: '/capa-ultima-needless.jpg',
      },
      {
        title: 'O Paciente Inglês',
        author: 'Michael Ondaatje',
        month: 'Junho/2025',
        cover: '/capa-paciente-ingles.jpg',
      },
      {
        title: 'A Cabeça do Santo',
        author: 'Socorro Acioli',
        month: 'Maio/2025',
        cover: '/capa-cabeca-santo.jpg',
      },
    ],
  },
];
