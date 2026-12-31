import React, { useState, useRef, useEffect } from 'react';
import { db, auth } from './firebase';
import { signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { getUrlsFotoGitHub, normalizarSlugFoto } from './fotoGitHub';
import {
  collection,
  addDoc,
  deleteDoc,
  updateDoc,
  setDoc,
  arrayUnion,
  doc,
  onSnapshot,
  orderBy,
  query,
} from 'firebase/firestore';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Flame,
  Trophy,
  Gift,
  Eye,
  EyeOff,
  Plus,
  MessageSquare,
  Bell,
  X,
  Calendar,
  Instagram,
  Sparkles,
  BookOpen,
  Heart,
  Users,
  Trash2,
  Menu,
  Twitch,
  Search,
  Lock,
  LogOut,
  History,
  CheckCircle2,
  Info,
} from 'lucide-react';

const resolvePhotoCandidates = (src, fallbackSlug = '') => {
  const candidates = [];
  const rawSrc = typeof src === 'string' ? src.trim() : '';
  const rawSlug = String(fallbackSlug || '').trim();

  // 1) Se já for URL completa ou data URI, tenta primeiro
  if (/^https?:\/\//i.test(rawSrc) || rawSrc.startsWith('data:')) {
    candidates.push(rawSrc);
  }

  // 2) Tenta o helper do GitHub (com src e com slug normalizado)
  const normalizedSlug =
    typeof normalizarSlugFoto === 'function'
      ? normalizarSlugFoto(rawSlug.replace(/^@/, ''))
      : rawSlug.replace(/^@/, '').toLowerCase();

  if (typeof getUrlsFotoGitHub === 'function') {
    for (const key of [rawSrc, rawSlug, normalizedSlug].filter(Boolean)) {
      const urls = getUrlsFotoGitHub(key);
      if (Array.isArray(urls)) candidates.push(...urls.filter(Boolean));
      else if (typeof urls === 'string' && urls) candidates.push(urls);
    }
  }

  // 3) Caminho relativo local como último recurso
  if (rawSrc && !/^https?:\/\//i.test(rawSrc) && !rawSrc.startsWith('data:')) {
    const clean = rawSrc.replace(/^\/+/, '');
    const base = (import.meta?.env?.BASE_URL || '/').replace(/\/+$/, '');
    candidates.push(base ? `${base}/${clean}` : `/${clean}`, `/${clean}`);
  }

  return [...new Set(candidates)];
};

function SmartImage({ src, slug = '', alt, className = '', fallback = null }) {
  const candidates = React.useMemo(
    () => resolvePhotoCandidates(src, slug),
    [src, slug]
  );
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    setIdx(0);
  }, [src, slug]);

  if (!candidates.length || idx >= candidates.length) {
    return fallback;
  }

  return (
    <img
      src={candidates[idx]}
      alt={alt}
      className={className}
      loading="lazy"
      onError={() => setIdx((prev) => prev + 1)}
    />
  );
}

const ADMIN_EMAIL = 'andolivconc@gmail.com';

const FORM_URL = 'https://forms.gle/NaKnyoD1MCdWcZaLA';
const INDICATIONS_FORM_URL = 'https://forms.gle/PsQY2XNLGZgkV3fT8';

const toMillis = (value) => {
  if (!value) return Date.now();
  if (typeof value === 'number') return value;
  if (typeof value?.toMillis === 'function') return value.toMillis();
  const parsed = new Date(value).getTime();
  return Number.isNaN(parsed) ? Date.now() : parsed;
};
const MARATONA_ECOS_URL = 'https://maratona.social/lc/ecoando-na-floresta-7304c';
const MARATONA_QUARTO622_URL = 'https://maratona.social/lc/enigmadoando';
const MARATONA_DESENCALHANDO_URL = 'https://maratona.social/m/desencalhandoaestante2027';

const DESENCALHANDO_BADGES = [
  {
    id: 'meteoro',
    emoji: '☄️',
    title: 'Leitor Meteoro',
    target: 12,
    description: 'Você é Leitor Meteoro ao ler 1 livro por mês do projeto, somando 12 livros no ano.',
    unlockedStyle: 'bg-gradient-to-br from-amber-100 to-orange-100 border-amber-400 text-amber-950 shadow-md',
  },
  {
    id: 'foguete',
    emoji: '🚀',
    title: 'Leitor Foguete',
    target: 24,
    description: 'Você é Leitor Foguete ao concluir 24 desafios, lendo em média 2 livros por mês.',
    unlockedStyle: 'bg-gradient-to-br from-sky-100 to-blue-100 border-sky-400 text-sky-950 shadow-md',
  },
  {
    id: 'planeta',
    emoji: '🪐',
    title: 'Leitor Planeta',
    target: 36,
    description: 'Você é Leitor Planeta ao concluir 36 desafios, lendo em média 3 livros por mês no ano.',
    unlockedStyle: 'bg-gradient-to-br from-purple-100 to-fuchsia-100 border-purple-400 text-purple-950 shadow-md',
  },
  {
    id: 'astronauta',
    emoji: '🧑‍🚀',
    title: 'Leitor Astronauta',
    target: 50,
    description: 'Você é Leitor Astronauta porque conseguiu cumprir toda a rota dos 50 desafios do Desencalhando a Estante!',
    unlockedStyle: 'bg-gradient-to-br from-emerald-100 to-teal-100 border-emerald-400 text-emerald-950 shadow-md',
  },
];

const DESENCALHANDO_CATEGORIES = [
  {
    id: 'esquecidos-adiados',
    title: 'Livros Esquecidos / Adiados',
    challenges: [
      { id: 1, label: 'DESAFIO 1', text: 'O mais antigo da estante' },
      { id: 2, label: 'DESAFIO 2', text: 'O que comprou e nunca abriu' },
      { id: 3, label: 'DESAFIO 3', text: 'O que começou e abandonou' },
      { id: 4, label: 'DESAFIO 4', text: 'O que está a +5 anos na estante' },
      { id: 5, label: 'DESAFIO 5', text: 'O que sempre diz "um dia eu leio"' },
      { id: 6, label: 'DESAFIO 6', text: 'O esquecido no fundo da estante' },
      { id: 7, label: 'DESAFIO 7', text: 'O que não lembra por que comprou' },
      { id: 8, label: 'DESAFIO 8', text: 'O que já pensou em doar sem ler' },
      { id: 9, label: 'DESAFIO 9', text: 'O parado desde a última arrumação' },
      { id: 10, label: 'DESAFIO 10', text: 'O que você evita conscientemente' },
    ],
  },
  {
    id: 'tempo-parado',
    title: 'Tempo Parado na Estante',
    challenges: [
      { id: 11, label: 'DESAFIO 1', text: 'O amarelado pelo tempo' },
      { id: 12, label: 'DESAFIO 2', text: 'O que já mudou de estante ou casa' },
      { id: 13, label: 'DESAFIO 3', text: 'O sobrevivente de várias limpezas' },
      { id: 14, label: 'DESAFIO 4', text: 'O que mudou de prateleira +1 vez' },
      { id: 15, label: 'DESAFIO 5', text: 'O guardado em caixa ou pilha' },
      { id: 16, label: 'DESAFIO 6', text: 'O esquecido atrás de outros' },
      { id: 17, label: 'DESAFIO 7', text: 'O comprado para "o futuro"' },
      { id: 18, label: 'DESAFIO 8', text: 'O fora da lista de prioridades' },
      { id: 19, label: 'DESAFIO 9', text: 'O que não indicaria (não leu)' },
      { id: 20, label: 'DESAFIO 10', text: 'O que virou apenas decoração' },
    ],
  },
  {
    id: 'compras-presentes',
    title: 'Compras, Presentes e Impulsos',
    challenges: [
      { id: 21, label: 'DESAFIO 1', text: 'O comprado por impulso' },
      { id: 22, label: 'DESAFIO 2', text: 'O comprado em promoção' },
      { id: 23, label: 'DESAFIO 3', text: 'O ganhado de presente' },
      { id: 24, label: 'DESAFIO 4', text: 'O comprado por indicação' },
      { id: 25, label: 'DESAFIO 5', text: 'O comprado por causa da capa' },
      { id: 26, label: 'DESAFIO 6', text: 'O comprado por causa do título' },
      { id: 27, label: 'DESAFIO 7', text: 'O comprado por causa do autor' },
      { id: 28, label: 'DESAFIO 8', text: 'O comprado por hype ou moda' },
      { id: 29, label: 'DESAFIO 9', text: 'O comprado em fase da vida' },
      { id: 30, label: 'DESAFIO 10', text: 'O comprado com outros e nunca chegou nele' },
    ],
  },
  {
    id: 'tamanho-formato-medo',
    title: 'Tamanho, Formato e Medo',
    challenges: [
      { id: 31, label: 'DESAFIO 1', text: 'O mais grosso da estante' },
      { id: 32, label: 'DESAFIO 2', text: 'O grande sempre adiado por tamanho' },
      { id: 33, label: 'DESAFIO 3', text: 'O mais fino da estante' },
      { id: 34, label: 'DESAFIO 4', text: 'O curto ignorado por "não é agora"' },
      { id: 35, label: 'DESAFIO 5', text: 'O que intimida por letras pequenas' },
      { id: 36, label: 'DESAFIO 6', text: 'O da linguagem difícil' },
      { id: 37, label: 'DESAFIO 7', text: 'O que exige muita atenção' },
      { id: 38, label: 'DESAFIO 8', text: 'O que não é para o seu momento' },
      { id: 39, label: 'DESAFIO 9', text: 'O que você teme não entender' },
      { id: 40, label: 'DESAFIO 10', text: 'O que você acha que vai demorar' },
    ],
  },
  {
    id: 'expectativa-preconceito',
    title: 'Expectativa, Preconceito e Autoengano',
    challenges: [
      { id: 41, label: 'DESAFIO 1', text: 'O que você acha que não vai gostar' },
      { id: 42, label: 'DESAFIO 2', text: 'O que você subestima' },
      { id: 43, label: 'DESAFIO 3', text: 'O que você comprou por obrigação' },
      { id: 44, label: 'DESAFIO 4', text: 'O que você associa a um tempo difícil' },
      { id: 45, label: 'DESAFIO 5', text: 'O que você sente culpa de não ter lido' },
      { id: 46, label: 'DESAFIO 6', text: 'O sempre passado na frente de outro' },
      { id: 47, label: 'DESAFIO 7', text: 'O adiado sem motivo claro' },
      { id: 48, label: 'DESAFIO 8', text: 'O que já tentou começar +1 vez' },
      { id: 49, label: 'DESAFIO 9', text: 'O deixado para quando tivesse mais tempo' },
      { id: 50, label: 'DESAFIO 10', text: 'O que acha que não combina mais com você' },
    ],
  },
];

const CLUBS_DROPDOWN = [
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

// 4 páginas do Carrossel estilo Streaming (Globoplay)
const FEATURED_SLIDES = [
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

const INITIAL_READ_BOOKS = [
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

const WEEKDAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

const MONTHS_2027 = [
  { name: 'Janeiro 2027', monthIndex: 0, days: 31, startWeekday: 5 },
  { name: 'Fevereiro 2027', monthIndex: 1, days: 28, startWeekday: 1 },
  { name: 'Março 2027', monthIndex: 2, days: 31, startWeekday: 1 },
  { name: 'Abril 2027', monthIndex: 3, days: 30, startWeekday: 4 },
  { name: 'Maio 2027', monthIndex: 4, days: 31, startWeekday: 6 },
  { name: 'Junho 2027', monthIndex: 5, days: 30, startWeekday: 2 },
  { name: 'Julho 2027', monthIndex: 6, days: 31, startWeekday: 4 },
  { name: 'Agosto 2027', monthIndex: 7, days: 31, startWeekday: 0 },
  { name: 'Setembro 2027', monthIndex: 8, days: 30, startWeekday: 3 },
  { name: 'Outubro 2027', monthIndex: 9, days: 31, startWeekday: 5 },
  { name: 'Novembro 2027', monthIndex: 10, days: 30, startWeekday: 1 },
  { name: 'Dezembro 2027', monthIndex: 11, days: 31, startWeekday: 3 },
];

const getVisibleMonths2027 = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  if (year < 2027 || (year === 2027 && month <= 2)) {
    return MONTHS_2027.slice(0, 3);
  }
  if (year > 2027) {
    return MONTHS_2027.slice(9, 12);
  }
  const start = Math.max(0, Math.min(month - 2, 9));
  return MONTHS_2027.slice(start, start + 3);
};

const SCHEDULE_JAN_2027 = {
  4: [{ title: 'Live', time: 'Twitch e Kick', type: 'live' }],
  5: [{ title: 'Live', time: 'Twitch e Kick', type: 'live' }],
  6: [{ title: 'Live', time: 'Twitch e Kick', type: 'live' }],
  7: [{ title: 'Live', time: 'Twitch e Kick', type: 'live' }],
  8: [{ title: 'Live com sorteio de pontinhos', time: 'Twitch e Kick', type: 'live' }],
  9: [
    {
      title: 'Encontro Clube Entre Linhas',
      time: '09/01 • Presencial Aracaju/SE',
      type: 'evento',
      imageUrl: '/capa-um-romance-atipico.jpg',
    },
  ],
  10: [
    {
      title: 'Sprints exclusivos do Catarse',
      time: '10/01 • Google Meet',
      type: 'evento',
      imageUrl: '/evento-sprints-catarse.jpg',
    },
  ],
  11: [
    {
      title: 'Dia da raspadinha dos poderes',
      time: '11/01 • Twitch e Kick',
      type: 'evento',
      imageUrl: '/evento-raspadinha.jpg',
    },
  ],
  12: [{ title: 'Live', time: 'Twitch e Kick', type: 'live' }],
  13: [{ title: 'Live', time: 'Twitch e Kick', type: 'live' }],
  14: [{ title: 'Live', time: 'Twitch e Kick', type: 'live' }],
  15: [{ title: 'Live com sorteio de pontinhos', time: 'Twitch e Kick', type: 'live' }],
  16: [
    {
      title: 'SabadANDO em Live',
      time: '16/01 • Twitch e Kick',
      type: 'evento',
      imageUrl: '/evento-sabadando.jpg',
    },
  ],
  18: [{ title: 'Live', time: 'Twitch e Kick', type: 'live' }],
  19: [{ title: 'Live', time: 'Twitch e Kick', type: 'live' }],
  20: [{ title: 'Live', time: 'Twitch e Kick', type: 'live' }],
  21: [{ title: 'Live', time: 'Twitch e Kick', type: 'live' }],
  22: [{ title: 'Live com sorteio de pontinhos', time: 'Twitch e Kick', type: 'live' }],
  25: [{ title: 'Live', time: 'Twitch e Kick', type: 'live' }],
  26: [{ title: 'Live', time: 'Twitch e Kick', type: 'live' }],
  27: [{ title: 'Live', time: 'Twitch e Kick', type: 'live' }],
  28: [
    {
      title: 'Roda de Conversa: DesencalhANDO Estante',
      time: '28/01 • Google Meet',
      type: 'evento',
      imageUrl: '/evento-desencalhando.jpg',
    },
  ],
  29: [{ title: 'Live com sorteio de pontinhos', time: 'Twitch e Kick', type: 'live' }],
  30: [
    {
      title: 'Discussão: Ecos da Floresta',
      time: '30/01 • 17h Escariz & 21h Meet',
      type: 'evento',
      imageUrl: '/capa-ecos-da-floresta.jpg',
    },
  ],
};

const CLUB_FILTERS = [
  { id: 'Clube do Ando', name: 'Clube do Ando', logo: '/logo-clube-do-ando.jpg', fallback: 'CA' },
  { id: 'Clube Entre Linhas', name: 'Clube Entre Linhas', logo: '/logo-entre-linhas.jpg', fallback: 'EL' },
  { id: 'Clube Leituras Nacionais', name: 'Clube Leituras Nacionais', logo: '/logo-leituras-nacionais.jpg', fallback: 'LN' },
  { id: 'Clube Intergaláctico', name: 'Clube Intergaláctico', logo: '/logo-clube-intergalactico.jpg', fallback: 'CI' },
];

const CLUB_CARDS = [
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
    description:
      'Exclusivo para os apoiadores do Catarse do Clube do Ando.',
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
    description:
      'Um clube exclusivo e itinerante em Aracaju, Sergipe.',
    image: '/logo-entre-linhas.jpg',
    cardClass: 'border-amber-500/40 bg-amber-950/20',
    buttonClass: 'bg-red-600/80 text-white cursor-not-allowed',
    ctaLabel: 'Sem vagas no momento',
    ctaUrl: null,
    disabled: true,
    catalogId: 'catalogo-clube-entre-linhas',
  },
];

const CLUB_CATALOGS = [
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
        month: 'Agosto/20',
        cover: '/capa-impostora.jpg',
      },
      {
        title: 'Lições Sobre Afogamentos',
        author: 'Ava Reid',
        month: 'Julho/20',
        cover: '/capa-licoes-afogamentos.jpg',
      },
      {
        title: 'A Sociedade Supersecreta das Bruxas Rebeldes',
        author: 'Sangu Mandanna',
        month: 'Junho/20',
        cover: '/capa-sociedade-bruxas.jpg',
      },
      {
        title: 'Nunca Saia Sozinho',
        author: 'Charlie Donlea',
        month: 'Maio/20',
        cover: '/capa-nunca-sozinho.jpg',
      },
      {
        title: 'Ensaios Sobre a Cegueira',
        author: 'José Saramago',
        month: 'Março/20',
        cover: '/capa-ensaios-cegueira.jpg',
      },
      {
        title: 'A Empregada',
        author: 'Freida McFadden',
        month: 'Fevereiro/20',
        cover: '/capa-empregada.jpg',
      },
      {
        title: 'Não Conte a Ninguém',
        author: 'Harlan Coben',
        month: 'Janeiro/20',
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
        month: 'Março/20',
        cover: '/capa-pior-noivos.jpg',
      },
      {
        title: 'Enquanto a Morte nos Acolhe',
        author: 'Felipe Mateus',
        month: 'Fevereiro/20',
        cover: '/capa-enquanto-morte.jpg',
      },
      {
        title: 'E Foi Assim Que Tudo Mudou',
        author: 'Thais Bergmann',
        month: 'Janeiro/20',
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

const CLUB_CARD_THEMES = {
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
    bg: 'from-[#074b] via-[#0c3a75] to-[#04152d] border-sky-300/30',
    badge: 'bg-[#5ce1e6] text-[#074b]',
    photoBorder: 'border-[#5ce1e6]',
    labelText: 'text-sky-300',
    footerText: 'text-sky-200/75',
  },
};

const STICKERS_CATALOG = Array.from({ length: 12 }, (_, i) => ({
  id: i + 1,
  name: `Figurinha ${i + 1}`,
  imageUrl: `/figurinha-${i + 1}.png`,
}));

const MONTH_NAMES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];

const STAMPS_CATALOG = MONTH_NAMES.map((month, i) => ({
  id: i + 1,
  name: month,
  month,
  imageUrl: `/selo-${i + 1}.png`,
}));

const formatDateKeyBR = (dateKey) => {
  const parts = String(dateKey || '').split('-');
  if (parts.length !== 3) return dateKey;
  const [y, m, d] = parts;
  const mName = MONTH_NAMES[Number(m) - 1] || m;
  return `${Number(d)} de ${mName} de ${y}`;
};

// Retorna a chave da semana atual (Domingo a Sábado) para a trava do Desencalhando Estante 2027
const getCurrentSunSatWeekKey = () => {
  const now = new Date();
  const day = now.getDay(); // 0 = Domingo, 6 = Sábado
  const sunday = new Date(now);
  sunday.setDate(now.getDate() - day);
  return `${sunday.getFullYear()}-${String(sunday.getMonth() + 1).padStart(2, '0')}-${String(sunday.getDate()).padStart(2, '0')}`;
};

// Ponto único de validação de senha de participante (curto prazo no cliente).
// Futuro: substituir o corpo desta função por chamada a Cloud Function / Auth.
const verifyParticipantPassword = (participant, rawInput) => {
  if (!participant) return false;
  const expected = String(participant.password || '').trim();
  const provided = String(rawInput || '').trim();
  if (!expected || !provided) return false;
  return provided === expected;
};

// Remove o campo `password` antes de manter o participante em estados de sessão/UI.
const stripParticipantSecret = (participant) => {
  if (!participant) return null;
  const { password: _removed, ...safeParticipant } = participant;
  return safeParticipant;
};

export default function App() {
  const VALID_TABS = ['inicio', 'comunidade', 'participantes', 'resenhas', 'ranking', 'cronograma', 'rota', 'desencalhando', 'sabadando'];

  const [activeTab, setActiveTab] = useState(() => {
    const hash = window.location.hash.replace('#', '');
    return VALID_TABS.includes(hash) ? hash : 'inicio';
  });

  const pendingScrollRef = useRef(null);

  useEffect(() => {
    return () => {
      if (pendingScrollRef.current) clearTimeout(pendingScrollRef.current);
    };
  }, []);

  const scrollToSection = (sectionId) => {
    setActiveTab('inicio');
    if (pendingScrollRef.current) clearTimeout(pendingScrollRef.current);
    pendingScrollRef.current = setTimeout(() => {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 80);
  };

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') {
        setClubsMenuOpen(false);
        setCommunityMenuOpen(false);
        setProjectsMenuOpen(false);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, []);
  
  useEffect(() => {
    if (activeTab === 'inicio') {
      window.history.replaceState(null, '', window.location.pathname);
    } else {
      window.location.hash = activeTab;
    }
  }, [activeTab]);

  const [clubsMenuOpen, setClubsMenuOpen] = useState(false);
  const [communityMenuOpen, setCommunityMenuOpen] = useState(false);
  const [projectsMenuOpen, setProjectsMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef(null);
  const communityDropdownRef = useRef(null);
  const projectsDropdownRef = useRef(null);
  const eventsShelfRef = useRef(null);

  const [currentSlide, setCurrentSlide] = useState(0);
  const [activeMagazine, setActiveMagazine] = useState(null);
  const [activeCatalogBook, setActiveCatalogBook] = useState(null);
  const [focusedReviewBook, setFocusedReviewBook] = useState('');
  const [selectedCard, setSelectedCard] = useState(null);
  const [cardPasswordTarget, setCardPasswordTarget] = useState(null);
  const [cardPasswordInput, setCardPasswordInput] = useState('');
  const [cardPasswordError, setCardPasswordError] = useState('');
  const [showPointsHistory, setShowPointsHistory] = useState(false);
  const [activeAlbum, setActiveAlbum] = useState(null);
  const [selectedClubFilter, setSelectedClubFilter] = useState(null);
  const [selectedReviewClubFilter, setSelectedReviewClubFilter] = useState(null);
  const [highlightedPostId, setHighlightedPostId] = useState(null);
  const [participantsSearch, setParticipantsSearch] = useState('');

  // Rota da Ofensiva
  const [streakSearch, setStreakSearch] = useState('');
  const [streakDropdownOpen, setStreakDropdownOpen] = useState(false);
  const [pendingParticipant, setPendingParticipant] = useState(null);
  const [passwordInput, setPasswordInput] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [activeStreakUser, setActiveStreakUser] = useState(null);
  const [checkedDates2027, setCheckedDates2027] = useState([]);

  // Desencalhando a Estante 2027
  const [desencalhandoSearch, setDesencalhandoSearch] = useState('');
  const [desencalhandoDropdownOpen, setDesencalhandoDropdownOpen] = useState(false);
  const [pendingDesencalhandoUser, setPendingDesencalhandoUser] = useState(null);
  const [desencalhandoPassInput, setDesencalhandoPassInput] = useState('');
  const [desencalhandoPassError, setDesencalhandoPassError] = useState('');
  const [activeDesencalhandoUser, setActiveDesencalhandoUser] = useState(null);
  const [desencalhandoDocs, setDesencalhandoDocs] = useState([]);
  const [confirmDesencalhandoChallenge, setConfirmDesencalhandoChallenge] = useState(null);
  const [desencalhandoVisibleCategories, setDesencalhandoVisibleCategories] = useState(2);
  const [activeBadgeInfo, setActiveBadgeInfo] = useState(null);

  // Exclusão com senha de Administrador (comentários e respostas)
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [adminPasswordInput, setAdminPasswordInput] = useState('');
  const [adminPasswordError, setAdminPasswordError] = useState('');

 // Participantes extras cadastrados via site (Admin)
  const [extraParticipants, setExtraParticipants] = useState([]);
  const [showAddMember, setShowAddMember] = useState(false);
  const [adminGateOpen, setAdminGateOpen] = useState(false);
  const [adminGatePassword, setAdminGatePassword] = useState('');
  const [adminGateError, setAdminGateError] = useState('');
  const [showGatePassword, setShowGatePassword] = useState(false);
  const [memberAdminPass, setMemberAdminPass] = useState('');
  const [showMemberPassword, setShowMemberPassword] = useState(false);
  const [memberAdminError, setMemberAdminError] = useState('');
  const [editingMemberId, setEditingMemberId] = useState(null);
  const [memberAdminSearch, setMemberAdminSearch] = useState('');
  const [memberAdminDropdownOpen, setMemberAdminDropdownOpen] = useState(false);
  const [confirmDeleteMember, setConfirmDeleteMember] = useState(null);
  const [newMember, setNewMember] = useState({
    name: '',
    handle: '',
    password: '',
    platform: 'instagram',
    photoUrl: '',
    mainClub: 'Clube do Ando',
    clubs: [],
    joinDate: '',
    favBook: '',
    favCharacter: '',
    favGenre: '',
    favAuthor: '',
    stickers: [],
    stamps: [],
  });

  // Ranking e comentários
  const [streaksDocs, setStreaksDocs] = useState([]);
  const [rankingMode, setRankingMode] = useState('mensal');
  const [participantsVisibleCount, setParticipantsVisibleCount] = useState(12);
  const [postsVisibleCount, setPostsVisibleCount] = useState(10);
  const [reviewBooksVisibleCount, setReviewBooksVisibleCount] = useState(5);
  const [rankingVisibleCount, setRankingVisibleCount] = useState(5);
  const getCurrentSunSatRange = () => {
    const now = new Date();
    const dayOfWeek = now.getDay(); // 0=Dom, 1=Seg, ..., 6=Sáb
    const start = new Date(now);
    start.setDate(now.getDate() - dayOfWeek); // Domingo
    const end = new Date(start);
    end.setDate(start.getDate() + 6); // Sábado

    const toISO = (d) =>
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

    return { start: toISO(start), end: toISO(end) };
  };

  const [weekStart, setWeekStart] = useState(() => getCurrentSunSatRange().start);
  const [weekEnd, setWeekEnd] = useState(() => getCurrentSunSatRange().end);
  const [posts, setPosts] = useState([]);
  const [revealedSpoilers, setRevealedSpoilers] = useState({});

  // Novo comentário / resenha
  const [commentMemberSearch, setCommentMemberSearch] = useState('');
  const [commentMemberDropdownOpen, setCommentMemberDropdownOpen] = useState(false);
  const [selectedCommentMember, setSelectedCommentMember] = useState(null);
  const [newPostText, setNewPostText] = useState('');
  const [newPostSpoiler, setNewPostSpoiler] = useState(false);
  const [isBookReview, setIsBookReview] = useState(false);
  const [selectedReviewBook, setSelectedReviewBook] = useState('');
  const [reviewBookSearch, setReviewBookSearch] = useState('');
  const [selectedReviewClub, setSelectedReviewClub] = useState('');
  const [reviewBooksLimit, setReviewBooksLimit] = useState(4);

  // Senha obrigatória no Mural de Conversas (comentários e respostas)
  const [pendingCommentMember, setPendingCommentMember] = useState(null);
  const [commentPasswordInput, setCommentPasswordInput] = useState('');
  const [commentPasswordError, setCommentPasswordError] = useState('');
  const [verifiedCommentMemberId, setVerifiedCommentMemberId] = useState(null);

  const [pendingReplyMember, setPendingReplyMember] = useState(null);
  const [replyPasswordInput, setReplyPasswordInput] = useState('');
  const [replyPasswordError, setReplyPasswordError] = useState('');
  const [verifiedReplyMemberId, setVerifiedReplyMemberId] = useState(null);

  // Respostas
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyMemberSearch, setReplyMemberSearch] = useState('');
  const [replyMemberDropdownOpen, setReplyMemberDropdownOpen] = useState(false);
  const [selectedReplyMember, setSelectedReplyMember] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [replySpoiler, setReplySpoiler] = useState(false);

  const [toast, setToast] = useState(null);
  const [brokenImages, setBrokenImages] = useState({});

  const slide = FEATURED_SLIDES[currentSlide];

 const handlePrevSlide = () => {
    setCurrentSlide((prev) => (prev === 0 ? FEATURED_SLIDES.length - 1 : prev - 1));
  };

  const handleNextSlide = () => {
    setCurrentSlide((prev) => (prev === FEATURED_SLIDES.length - 1 ? 0 : prev + 1));
  };

  // Troca automática do carrossel a cada 5 segundos
  useEffect(() => {
    if (activeTab !== 'inicio') return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % FEATURED_SLIDES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [activeTab]);

  useEffect(() => {
    setPostsVisibleCount(10);
  }, [activeTab]);

  useEffect(() => {
    setParticipantsVisibleCount(12);
  }, [activeTab, selectedClubFilter, participantsSearch]);

  useEffect(() => {
    setReviewBooksVisibleCount(5);
  }, [activeTab, selectedReviewClubFilter, focusedReviewBook]);

  useEffect(() => {
    setRankingVisibleCount(5);
  }, [activeTab, rankingMode, weekStart, weekEnd]);
  
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setClubsMenuOpen(false);
      }
      if (communityDropdownRef.current && !communityDropdownRef.current.contains(event.target)) {
        setCommunityMenuOpen(false);
      }
      if (projectsDropdownRef.current && !projectsDropdownRef.current.contains(event.target)) {
        setProjectsMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);


  const [readBooks, setReadBooks] = useState(() => {
    try {
      const saved = localStorage.getItem('clubedoando_read_books');
      return saved ? JSON.parse(saved) : INITIAL_READ_BOOKS;
    } catch {
      return INITIAL_READ_BOOKS;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('clubedoando_read_books', JSON.stringify(readBooks));
    } catch {}
  }, [readBooks]);

  const availableReviewBooks = (() => {
    const list = [];
    const seen = new Set();
    FEATURED_SLIDES.forEach((s) => {
      if (!seen.has(s.bookTitle)) {
        seen.add(s.bookTitle);
        list.push({ title: s.bookTitle, club: s.clubName });
      }
    });
    readBooks.forEach((b) => {
      if (!seen.has(b.title)) {
        seen.add(b.title);
        list.push({ title: b.title, club: 'Estante do Clube' });
      }
    });
    CLUB_CATALOGS.forEach((cat) => {
      cat.books.forEach((b) => {
        if (!seen.has(b.title)) {
          seen.add(b.title);
          list.push({ title: b.title, club: cat.clubName });
        }
      });
    });
    return list;
  })();

  const findBookMeta = (bookTitle) => {
    const slideMatch = FEATURED_SLIDES.find((s) => s.bookTitle === bookTitle);
    let catalogMatch = null;
    let catalogClub = '';

    for (const cat of CLUB_CATALOGS) {
      const found = cat.books.find((b) => b.title === bookTitle);
      if (found) {
        catalogMatch = found;
        catalogClub = cat.clubName;
        break;
      }
    }

    const readMatch = readBooks.find((b) => b.title === bookTitle);

    return {
      title: bookTitle,
      club: slideMatch?.clubName || catalogClub || 'Clube do Ando',
      author: slideMatch?.author || catalogMatch?.author || readMatch?.author || '',
      month: catalogMatch?.month || readMatch?.month || '',
      cover: slideMatch?.coverSrc || catalogMatch?.cover || readMatch?.coverUrl || '',
      synopsis: slideMatch?.magazine?.synopsis || slideMatch?.shortDesc || '',
      warnings: slideMatch?.magazine?.warnings || '',
      tip: slideMatch?.magazine?.tip || '',
      slide: slideMatch || null,
    };
  };

  // Agrupa automaticamente todas as resenhas publicadas por livro
  const reviewsByBook = (() => {
    const map = new Map();
    posts
      .filter((p) => p.isReview && p.reviewBook)
      .forEach((p) => {
        if (!map.has(p.reviewBook)) {
          map.set(p.reviewBook, {
            ...findBookMeta(p.reviewBook),
            reviews: [],
          });
        }
        map.get(p.reviewBook).reviews.push(p);
      });
    return Array.from(map.values());
  })();

  const goToBookReviews = (bookTitle) => {
    setFocusedReviewBook(bookTitle || '');
    setActiveCatalogBook(null);
    setActiveTab('resenhas');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Transforma "Janeiro/2027" ou "jan/2027" em um número (ex: 202701) para ordenar do mais recente ao mais antigo
  const parseBookMonthSortValue = (monthStr) => {
    if (!monthStr) return 0;
    const normalized = String(monthStr).toLowerCase().trim();
    const yearMatch = normalized.match(/\d{4}/);
    const year = yearMatch ? Number(yearMatch[0]) : 0;

    const monthMap = {
      jan: 1, janeiro: 1,
      fev: 2, fevereiro: 2,
      mar: 3, março: 3, marco: 3,
      abr: 4, abril: 4,
      mai: 5, maio: 5,
      jun: 6, junho: 6,
      jul: 7, julho: 7,
      ago: 8, agosto: 8,
      set: 9, setembro: 9,
      out: 10, outubro: 10,
      nov: 11, novembro: 11,
      dez: 12, dezembro: 12,
    };

    const monthKey = normalized.split('/')[0].trim();
    const monthNum = monthMap[monthKey] || 0;
    return year * 100 + monthNum;
  };

  const goToPostInMural = (postId) => {
    setActiveTab('comunidade');
    setHighlightedPostId(postId);
    setTimeout(() => {
      const el = document.getElementById(`post-${postId}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 150);
    setTimeout(() => {
      setHighlightedPostId(null);
    }, 3500);
  };
  
  useEffect(() => {
    const q = query(collection(db, 'comments'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const loadedPosts = snapshot.docs.map((docItem) => ({
          id: docItem.id,
          ...docItem.data(),
        }));
        setPosts(loadedPosts);
      },
      (err) => console.error('Erro ao ouvir comments:', err)
    );
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const q = query(collection(db, 'streaks'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const rows = snapshot.docs.map((docItem) => ({
        id: docItem.id,
        ...docItem.data(),
      }));
      setStreaksDocs(rows);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const q = query(collection(db, 'desencalhando'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const rows = snapshot.docs.map((docItem) => ({
        id: docItem.id,
        ...docItem.data(),
      }));
      setDesencalhandoDocs(rows);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const q = query(collection(db, 'participants'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const rows = snapshot.docs.map((docItem) => ({
        id: docItem.id,
        ...docItem.data(),
      }));
      setExtraParticipants(rows);
    });
    return () => unsubscribe();
  }, []);

 const allParticipants = extraParticipants.filter((p) => p?.hidden !== true);

  const currentMonthKey = (() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  })();

  const getParticipantPointsDetails = (participantId) => {
    const streakDoc = streaksDocs.find((d) => d.id === participantId);
    const allDates = Array.isArray(streakDoc?.dates) ? streakDoc.dates : [];

    const desencDoc = desencalhandoDocs.find((d) => d.id === participantId);
    const desencItems = Array.isArray(desencDoc?.completed) ? desencDoc.completed : [];

    const userReviews = posts.filter(
      (p) =>
        p.isReview &&
        p.reviewBook &&
        (p.authorId === participantId ||
          (p.handle &&
            allParticipants.find((pt) => pt.id === participantId)?.handle === p.handle))
    );

    const history = [];

    allDates.forEach((dateKey) => {
      const isThisMonth = dateKey.startsWith(currentMonthKey);
      const isInWeek =
        (!weekStart || dateKey >= weekStart) && (!weekEnd || dateKey <= weekEnd);
      history.push({
        id: `streak-${dateKey}`,
        points: 10,
        isThisMonth,
        isInWeek,
        sortKey: dateKey,
        reason: `Ganhou 10 pontos porque se cadastrou na Rota da Ofensiva do dia ${formatDateKeyBR(dateKey)}`,
        type: 'streak',
        meta: { participantId, dateKey },
      });
    });

    userReviews.forEach((rev) => {
      const d = new Date(toMillis(rev.createdAt));
      const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const isInWeek =
        (!weekStart || dateStr >= weekStart) && (!weekEnd || dateStr <= weekEnd);
      history.push({
        id: `review-${rev.id}`,
        points: 30,
        isThisMonth: ym === currentMonthKey,
        isInWeek,
        sortKey: dateStr,
        reason: `Ganhou 30 pontos porque fez uma resenha do livro "${rev.reviewBook}"${rev.reviewClub ? ` (${rev.reviewClub})` : ''}`,
        type: 'review',
        meta: { reviewId: rev.id },
      });
    });

    desencItems.forEach((item) => {
      const dateStr = item.date || '';
      const isThisMonth = dateStr.startsWith(currentMonthKey);
      const isInWeek =
        (!weekStart || dateStr >= weekStart) && (!weekEnd || dateStr <= weekEnd);
      history.push({
        id: `desenc-${item.challengeId}`,
        points: 25,
        isThisMonth,
        isInWeek,
        sortKey: dateStr,
        reason: `Ganhou 25 pontos porque cumpriu o desafio "${item.title}" no Desencalhando a Estante 2027`,
        type: 'desencalhando',
        meta: { participantId, challengeId: item.challengeId },
      });
    });

    history.sort((a, b) => {
      if (a.sortKey !== b.sortKey) return a.sortKey < b.sortKey ? 1 : -1;
      return String(b.id).localeCompare(String(a.id));
    });
    const total = history.reduce((sum, item) => sum + item.points, 0);
    const mensal = history
      .filter((item) => item.isThisMonth)
      .reduce((sum, item) => sum + item.points, 0);
    const semanal = history
      .filter((item) => item.isInWeek)
      .reduce((sum, item) => sum + item.points, 0);

    return { total, mensal, semanal, history, allDates };
  };

  const membersRanking = allParticipants
    .map((p) => {
      const stats = getParticipantPointsDetails(p.id);
      return {
        id: p.id,
        name: p.name,
        handle: p.handle,
        avatar: p.name.charAt(0).toUpperCase(),
        photoUrl: p.photoUrl,
        semanal: stats.semanal,
        mensal: stats.mensal,
        geral: stats.total,
      };
    })
    .filter((m) => m[rankingMode] > 0)
    .sort((a, b) => b[rankingMode] - a[rankingMode]);

 const formatTimeAgo = (createdAt) => {
    if (!createdAt) return 'agora';
    const ms = toMillis(createdAt);
    const diffSeconds = Math.max(0, Math.floor((Date.now() - ms) / 1000));
    if (diffSeconds < 60) return 'agora mesmo';
    const diffMinutes = Math.floor(diffSeconds / 60);
    if (diffMinutes < 60) return `há ${diffMinutes} min`;
    const diffHours = Math.floor(diffMinutes / 60);
    if (diffHours < 24) return diffHours === 1 ? 'há 1 hora' : `há ${diffHours} horas`;
    const diffDays = Math.floor(diffHours / 24);
    return diffDays === 1 ? 'há 1 dia' : `há ${diffDays} dias`;
  };

  const triggerBotAlert = (message) => {
    setToast(message);
    setTimeout(() => setToast(null), 4000);
  };

  const isPastJan2027 = (day) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const eventDate = new Date(2027, 0, Number(day));
    return eventDate < today;
  };

  const getDateKey = (year, monthIndex, day) =>
    `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

  const getDayStatus2027 = (monthIndex, day) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date(2027, monthIndex, day);
    if (target.getTime() === today.getTime()) return 'today';
    if (target < today) return 'past';
    return 'future';
  };

  const filterMembers = (search) => {
    const term = search.trim().toLowerCase();
    if (!term) return [];
    return allParticipants.filter(
      (p) =>
        p.name.toLowerCase().includes(term) ||
        p.handle.toLowerCase().includes(term)
    );
  };

  const filteredStreakParticipants = filterMembers(streakSearch);
  const filteredDesencalhandoParticipants = filterMembers(desencalhandoSearch);
  const filteredCommentParticipants = filterMembers(commentMemberSearch);
  const filteredReplyParticipants = filterMembers(replyMemberSearch);

  const filteredAdminParticipants = filterMembers(memberAdminSearch);
const handleSelectMemberForAdminEdit = (member) => {
    setEditingMemberId(member.id);
    setConfirmDeleteMember(null);
    setMemberAdminError('');
    setMemberAdminSearch('');
    setMemberAdminDropdownOpen(false);
    setNewMember({
      name: member.name || '',
      handle: member.handle || '',
      password: '',
      platform: member.platform || 'instagram',
      photoUrl: member.photoUrl || '',
      mainClub: member.mainClub || 'Clube do Ando',
      clubs: Array.isArray(member.clubs) ? member.clubs : [],
      joinDate: member.joinDate || '',
      favBook: member.favBook || '',
      favCharacter: member.favCharacter || '',
      favGenre: member.favGenre || '',
      favAuthor: member.favAuthor || '',
      stickers: Array.isArray(member.stickers) ? member.stickers : [],
      stamps: Array.isArray(member.stamps) ? member.stamps : [],
    });

    if (auth.currentUser?.email === ADMIN_EMAIL && !memberAdminPass) {
      setMemberAdminError(
        'Sessão aberta sem senha em memória: se falhar ao salvar ou excluir, reabra pelo acesso do administrador.'
      );
    }
  };

  const hasMemberReviewedBook = (member, bookTitle) => {
    if (!member) return false;
    return posts.some(
      (p) =>
        p.isReview &&
        p.reviewBook === bookTitle &&
        (p.authorId === member.id || p.handle === member.handle)
    );
  };

  const getMemberReviewsThisWeekCount = (member) => {
    if (!member) return 0;
    const currentWeekKey = getCurrentSunSatWeekKey();
    return posts.filter((p) => {
      if (!p.isReview) return false;
      const isSameMember = p.authorId === member.id || p.handle === member.handle;
      if (!isSameMember) return false;

      if (p.weekKey) return p.weekKey === currentWeekKey;
      if (!p.createdAt) return false;
      const d = new Date(toMillis(p.createdAt));
      const sunday = new Date(d);
      sunday.setDate(d.getDate() - d.getDay());
      const postWeekKey = `${sunday.getFullYear()}-${String(sunday.getMonth() + 1).padStart(2, '0')}-${String(sunday.getDate()).padStart(2, '0')}`;
      return postWeekKey === currentWeekKey;
    }).length;
  };

  const handleUnlockStreak = async (e) => {
    e.preventDefault();
    if (!pendingParticipant) return;
    if (!verifyParticipantPassword(pendingParticipant, passwordInput)) {
      setPasswordError('Senha incorreta. Tente novamente.');
      return;
    }
    const safeUser = stripParticipantSecret(pendingParticipant);
    const streakDoc = streaksDocs.find((r) => r.id === safeUser.id);
    const savedDates = Array.isArray(streakDoc?.dates) ? streakDoc.dates : [];

    setActiveStreakUser(safeUser);
    setCheckedDates2027(savedDates);
    setPendingParticipant(null);
    setPasswordInput('');
    setPasswordError('');
    setStreakSearch('');
    setStreakDropdownOpen(false);
    triggerBotAlert(`Bem-vindo(a), ${safeUser.name}! Sua Rota da Ofensiva foi desbloqueada.`);
  };

  const handleLockStreak = () => {
    setActiveStreakUser(null);
    setCheckedDates2027([]);
    triggerBotAlert('Sessão encerrada. Pesquise outro participante para acessar.');
  };

  const handleUnlockDesencalhando = (e) => {
    e.preventDefault();
    if (!pendingDesencalhandoUser) return;
    if (!verifyParticipantPassword(pendingDesencalhandoUser, desencalhandoPassInput)) {
      setDesencalhandoPassError('Senha incorreta. Tente novamente.');
      return;
    }
    const safeUser = stripParticipantSecret(pendingDesencalhandoUser);
    setActiveDesencalhandoUser(safeUser);
    setPendingDesencalhandoUser(null);
    setDesencalhandoPassInput('');
    setDesencalhandoPassError('');
    setDesencalhandoSearch('');
    setDesencalhandoDropdownOpen(false);
    triggerBotAlert(`Bem-vindo(a), ${safeUser.name}! Seus desafios do Desencalhando a Estante foram desbloqueados.`);
  };

  const handleCompleteDesencalhandoChallenge = async (challenge) => {
    if (!activeDesencalhandoUser) {
      triggerBotAlert('Pesquise seu nome e digite sua senha para marcar um desafio!');
      return;
    }
    const userDoc = desencalhandoDocs.find((d) => d.id === activeDesencalhandoUser.id);
    const completed = Array.isArray(userDoc?.completed) ? userDoc.completed : [];

    if (completed.some((c) => c.challengeId === challenge.id)) {
      triggerBotAlert('Você já cumpriu este desafio!');
      return;
    }

    const currentWeekKey = getCurrentSunSatWeekKey();
    const completedThisWeekCount = completed.filter((c) => c.weekKey === currentWeekKey).length;
    if (completedThisWeekCount >= 2) {
      triggerBotAlert('Você já cumpriu 2 desafios nesta semana (domingo a sábado). Volte no próximo domingo!');
      return;
    }

    const now = new Date();
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const entry = {
      challengeId: challenge.id,
      title: challenge.text,
      date: todayStr,
      weekKey: currentWeekKey,
    };

    try {
      await updateDoc(doc(db, 'desencalhando', activeDesencalhandoUser.id), {
        handle: activeDesencalhandoUser.handle,
        name: activeDesencalhandoUser.name,
        completed: arrayUnion(entry),
      }).catch(async () => {
        await setDoc(doc(db, 'desencalhando', activeDesencalhandoUser.id), {
          handle: activeDesencalhandoUser.handle,
          name: activeDesencalhandoUser.name,
          completed: [entry],
        });
      });
      triggerBotAlert(`Desafio "${challenge.text}" concluído! +25 pontos no ranking!`);
    } catch {
      triggerBotAlert('Erro ao salvar o desafio. Tente novamente.');
    } finally {
      setConfirmDesencalhandoChallenge(null);
    }
  };

  const handleRequestDesencalhandoChallenge = (challenge) => {
    if (!activeDesencalhandoUser) {
      triggerBotAlert('Pesquise seu nome e digite sua senha para marcar um desafio!');
      return;
    }
    const userDoc = desencalhandoDocs.find((d) => d.id === activeDesencalhandoUser.id);
    const completed = Array.isArray(userDoc?.completed) ? userDoc.completed : [];

    if (completed.some((c) => c.challengeId === challenge.id)) {
      triggerBotAlert('Você já cumpriu este desafio!');
      return;
    }

    const currentWeekKey = getCurrentSunSatWeekKey();
    const completedThisWeekCount = completed.filter((c) => c.weekKey === currentWeekKey).length;
    if (completedThisWeekCount >= 2) {
      triggerBotAlert('Você já cumpriu 2 desafios nesta semana (domingo a sábado). Volte no próximo domingo!');
      return;
    }

    setConfirmDesencalhandoChallenge(challenge);
  };

  const handleRequestCardAccess = (participant) => {
    setCardPasswordTarget(participant);
    setCardPasswordInput('');
    setCardPasswordError('');
  };

  const handleUnlockCard = (e) => {
    e.preventDefault();
    if (!cardPasswordTarget) return;

    if (!verifyParticipantPassword(cardPasswordTarget, cardPasswordInput)) {
      setCardPasswordError('Senha incorreta. Digite a senha do dono desta carteirinha.');
      return;
    }

    setSelectedCard(stripParticipantSecret(cardPasswordTarget));
    setCardPasswordTarget(null);
    setCardPasswordInput('');
    setCardPasswordError('');
  };
  
  const handleMarkStreakDay = async (monthIndex, day) => {
    if (!activeStreakUser) {
      triggerBotAlert('Pesquise seu nome e digite sua senha antes de marcar a presença!');
      return;
    }
    const status = getDayStatus2027(monthIndex, day);
    if (status === 'future') {
      triggerBotAlert('Esse dia ainda não chegou! Volte na data certa (00h00 às 23h59) para marcar.');
      return;
    }
    if (status === 'past') {
      triggerBotAlert('Esse dia já encerrou e não pode mais ser marcado.');
      return;
    }
    const dateKey = getDateKey(2027, monthIndex, day);
    if (checkedDates2027.includes(dateKey)) {
      triggerBotAlert('Você já garantiu os +10 pts de hoje!');
      return;
    }
    try {
      await updateDoc(doc(db, 'streaks', activeStreakUser.id), {
        handle: activeStreakUser.handle,
        name: activeStreakUser.name,
        dates: arrayUnion(dateKey),
      }).catch(async () => {
        await setDoc(doc(db, 'streaks', activeStreakUser.id), {
          handle: activeStreakUser.handle,
          name: activeStreakUser.name,
          dates: [dateKey],
        });
      });
      setCheckedDates2027((prev) => (prev.includes(dateKey) ? prev : [...prev, dateKey]));
      triggerBotAlert(`Dia ${day}/${String(monthIndex + 1).padStart(2, '0')} marcado! +10 pts no ranking!`);
    } catch {
      triggerBotAlert('Não foi possível salvar sua presença no ranking. Tente novamente.');
    }
  };

  const scrollEventsShelf = (direction) => {
    if (!eventsShelfRef.current) return;
    eventsShelfRef.current.scrollBy({ left: direction === 'left' ? -260 : 260, behavior: 'smooth' });
  };

  const handleUnlockCommentMember = (e) => {
    e.preventDefault();
    if (!pendingCommentMember) return;
    if (!verifyParticipantPassword(pendingCommentMember, commentPasswordInput)) {
      setCommentPasswordError('Senha incorreta. Digite a senha do participante.');
      return;
    }
    const safeMember = stripParticipantSecret(pendingCommentMember);
    setSelectedCommentMember(safeMember);
    setVerifiedCommentMemberId(safeMember.id);
    setPendingCommentMember(null);
    setCommentPasswordInput('');
    setCommentPasswordError('');
    setCommentMemberDropdownOpen(false);
    setCommentMemberSearch('');
    triggerBotAlert(`Usuário ${safeMember.name} verificado para publicar.`);
  };

  const handleUnlockReplyMember = (e) => {
    e.preventDefault();
    if (!pendingReplyMember) return;
    if (!verifyParticipantPassword(pendingReplyMember, replyPasswordInput)) {
      setReplyPasswordError('Senha incorreta. Digite a senha do participante.');
      return;
    }
    const safeMember = stripParticipantSecret(pendingReplyMember);
    setSelectedReplyMember(safeMember);
    setVerifiedReplyMemberId(safeMember.id);
    setPendingReplyMember(null);
    setReplyPasswordInput('');
    setReplyPasswordError('');
    setReplyMemberDropdownOpen(false);
    setReplyMemberSearch('');
    triggerBotAlert(`Usuário ${safeMember.name} verificado para responder.`);
  };

  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!selectedCommentMember || verifiedCommentMemberId !== selectedCommentMember.id) {
      triggerBotAlert('Selecione seu usuário e valide sua senha antes de publicar!');
      return;
    }
    if (!newPostText.trim()) return;

    if (isBookReview) {
      if (getMemberReviewsThisWeekCount(selectedCommentMember) >= 2) {
        triggerBotAlert('Você já publicou 2 resenhas nesta semana (domingo a sábado). Volte no próximo domingo!');
        return;
      }
      if (!selectedReviewBook) {
        triggerBotAlert('Escolha o clube e o livro que você está resenhando!');
        return;
      }
      if (hasMemberReviewedBook(selectedCommentMember, selectedReviewBook)) {
        triggerBotAlert('Você já cadastrou uma resenha para este livro!');
        return;
      }
    }

    const reviewBookObj = availableReviewBooks.find((b) => b.title === selectedReviewBook);
    const currentWeekKey = getCurrentSunSatWeekKey();

    try {
      await addDoc(collection(db, 'comments'), {
        authorId: selectedCommentMember.id,
        author: selectedCommentMember.name,
        handle: selectedCommentMember.handle,
        avatar: selectedCommentMember.name.charAt(0).toUpperCase(),
        photoUrl: selectedCommentMember.photoUrl || '',
        createdAt: Date.now(),
        weekKey: currentWeekKey,
        content: newPostText.trim(),
        spoiler: newPostSpoiler,
        isReview: isBookReview,
        reviewBook: isBookReview ? selectedReviewBook : '',
        reviewClub: isBookReview ? reviewBookObj?.club || selectedReviewClub || '' : '',
      });
      setSelectedCommentMember(null);
      setVerifiedCommentMemberId(null);
      setCommentMemberSearch('');
      setNewPostText('');
      setNewPostSpoiler(false);
      setIsBookReview(false);
      setSelectedReviewClub('');
      setReviewBooksLimit(4);
      setSelectedReviewBook('');
      setReviewBookSearch('');
      triggerBotAlert(
        isBookReview
          ? 'Resenha publicada! Você ganhou +30 pontos no ranking!'
          : 'Seu comentário foi publicado no Mural de Conversas!'
      );
    } catch {
      triggerBotAlert('Erro ao publicar comentário. Tente novamente.');
    }
  };

  const handleReplySubmit = async (e, postId) => {
    e.preventDefault();
    if (!selectedReplyMember || verifiedReplyMemberId !== selectedReplyMember.id) {
      triggerBotAlert('Selecione seu usuário e valide sua senha para responder!');
      return;
    }
    if (!replyText.trim()) return;

    const newReply = {
      id: Date.now().toString(),
      authorId: selectedReplyMember.id,
      author: selectedReplyMember.name,
      handle: selectedReplyMember.handle,
      avatar: selectedReplyMember.name.charAt(0).toUpperCase(),
      photoUrl: selectedReplyMember.photoUrl || '',
      createdAt: Date.now(),
      content: replyText.trim(),
      spoiler: replySpoiler,
    };

    try {
      await updateDoc(doc(db, 'comments', postId), {
        replies: arrayUnion(newReply),
      });
      setSelectedReplyMember(null);
      setVerifiedReplyMemberId(null);
      setReplyMemberSearch('');
      setReplyText('');
      setReplySpoiler(false);
      setReplyingTo(null);
      triggerBotAlert('Sua resposta foi publicada!');
    } catch {
      triggerBotAlert('Erro ao publicar resposta. Tente novamente.');
    }
  };

  const handleConfirmAdminDelete = async (e) => {
    e.preventDefault();
    if (!deleteTarget) return;

    try {
      const cred = await signInWithEmailAndPassword(
        auth,
        ADMIN_EMAIL,
        adminPasswordInput
      );
      if (cred.user?.email !== ADMIN_EMAIL) {
        await signOut(auth).catch(() => {});
        setAdminPasswordError('Conta sem permissão de administrador.');
        return;
      }

      if (deleteTarget.type === 'post') {
        await deleteDoc(doc(db, 'comments', deleteTarget.post.id));
        triggerBotAlert('Comentário/resenha removido pelo administrador.');
      } else if (deleteTarget.type === 'reply') {
        const updatedReplies = (deleteTarget.post.replies || []).filter(
          (r) => r.id !== deleteTarget.reply.id
        );
        await updateDoc(doc(db, 'comments', deleteTarget.post.id), {
          replies: updatedReplies,
        });
        triggerBotAlert('Resposta removida pelo administrador.');
      } else if (deleteTarget.type === 'point') {
        const { item } = deleteTarget;
        if (item.type === 'desencalhando') {
          if (!item.meta?.participantId) return;
          const userDoc = desencalhandoDocs.find((d) => d.id === item.meta.participantId);
          const updatedCompleted = (userDoc?.completed || []).filter(
            (c) => c.challengeId !== item.meta.challengeId
          );
          await updateDoc(doc(db, 'desencalhando', item.meta.participantId), {
            completed: updatedCompleted,
          });
          triggerBotAlert('Desafio removido! -25 pts e desafio liberado para o participante cadastrar.');
        } else if (item.type === 'streak') {
          if (!item.meta?.participantId) return;
          const streakDoc = streaksDocs.find((d) => d.id === item.meta.participantId);
          const updatedDates = (streakDoc?.dates || []).filter(
            (dt) => dt !== item.meta.dateKey
          );
          await updateDoc(doc(db, 'streaks', item.meta.participantId), {
            dates: updatedDates,
          });
          if (activeStreakUser?.id === item.meta.participantId) {
            setCheckedDates2027(updatedDates);
          }
          triggerBotAlert('Presença removida da Rota da Ofensiva (-10 pts).');
        } else if (item.type === 'review') {
          if (!item.meta?.reviewId) return;
          await deleteDoc(doc(db, 'comments', item.meta.reviewId));
          triggerBotAlert('Resenha removida (-30 pts).');
        }
      }
     setDeleteTarget(null);
      setAdminPasswordInput('');
      setAdminPasswordError('');
    } catch {
      setAdminPasswordError('Senha de administrador incorreta.');
    } finally {
      await signOut(auth).catch(() => {});
    }
  };

  const openAdminParticipantGate = () => {
    setMemberAdminPass('');
    setAdminGatePassword('');
    setAdminGateError('');
    setShowGatePassword(false);
    setAdminGateOpen(true);
    setShowAddMember(false);
  };

  const handleVerifyAdminGate = async (e) => {
    e.preventDefault();
    try {
      await signInWithEmailAndPassword(auth, ADMIN_EMAIL, adminGatePassword);
      setMemberAdminPass(adminGatePassword);
      setEditingMemberId(null);
      setMemberAdminSearch('');
      setMemberAdminDropdownOpen(false);
      setNewMember({
        name: '',
        handle: '',
        password: '',
        platform: 'instagram',
        photoUrl: '',
        mainClub: 'Clube do Ando',
        clubs: [],
        joinDate: '',
        favBook: '',
        favCharacter: '',
        favGenre: '',
        favAuthor: '',
        stickers: [],
        stamps: [],
      });
      setMemberAdminError('');
      setShowMemberPassword(false);
      setAdminGateOpen(false);
      setShowAddMember(true);
    } catch {
      setAdminGateError('Senha de administrador incorreta.');
    }
  };

  const toggleMemberArrayField = (field, value) => {
    setNewMember((prev) => {
      const current = Array.isArray(prev[field]) ? prev[field] : [];
      const exists = current.includes(value);
      return {
        ...prev,
        [field]: exists ? current.filter((item) => item !== value) : [...current, value],
      };
    });
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!newMember.name.trim() || !newMember.handle.trim() || !newMember.password.trim()) {
      setMemberAdminError('Preencha pelo menos Nome, @ e Senha do participante.');
      return;
    }

    const cleanHandle = newMember.handle.trim().startsWith('@')
      ? newMember.handle.trim()
      : `@${newMember.handle.trim()}`;

    const otherClubs = (newMember.clubs || []).filter((c) => c !== newMember.mainClub);

    const payload = {
      name: newMember.name.trim(),
      handle: cleanHandle,
      password: newMember.password.trim(),
      platform: newMember.platform,
      photoUrl: newMember.photoUrl.trim(),
      mainClub: newMember.mainClub,
      clubs: otherClubs,
      joinDate: newMember.joinDate.trim() || 'jan/2027',
      favBook: newMember.favBook.trim() || 'A preencher',
      favCharacter: newMember.favCharacter.trim() || 'A preencher',
      favGenre: newMember.favGenre.trim() || 'A preencher',
      favAuthor: newMember.favAuthor.trim() || 'A preencher',
      stickers: Array.isArray(newMember.stickers) ? newMember.stickers : [],
      stamps: Array.isArray(newMember.stamps) ? newMember.stamps : [],
    };

   const ensureAdminAuth = async () => {
      if (memberAdminPass) {
        await signInWithEmailAndPassword(auth, ADMIN_EMAIL, memberAdminPass);
        return true;
      }
      if (auth.currentUser?.email === ADMIN_EMAIL) {
        return true;
      }
      return false;
    };

    try {
      const authed = await ensureAdminAuth();
      if (!authed) {
        setMemberAdminError('Sessão expirada. Reabra pelo acesso do administrador para salvar.');
        return;
      }

      if (editingMemberId) {
        await updateDoc(doc(db, 'participants', editingMemberId), payload);
        triggerBotAlert(`${payload.name} atualizado(a) com sucesso!`);
      } else {
        await addDoc(collection(db, 'participants'), payload);
        triggerBotAlert(`${payload.name} cadastrado(a) com sucesso!`);
      }

      setShowAddMember(false);
      setEditingMemberId(null);
      setMemberAdminPass('');
      setMemberAdminError('');
    } catch {
      setMemberAdminError('Sessão expirada ou senha de administrador incorreta ao salvar.');
    } finally {
      await signOut(auth).catch(() => {});
    }
  };

 const handleDeleteExtraParticipant = async (participant) => {
    const isExtra = extraParticipants.some((ep) => ep.id === participant.id);

    const ensureAdminAuth = async () => {
      if (memberAdminPass) {
        await signInWithEmailAndPassword(auth, ADMIN_EMAIL, memberAdminPass);
        return true;
      }
      if (auth.currentUser?.email === ADMIN_EMAIL) {
        return true;
      }
      return false;
    };

    try {
      const authed = await ensureAdminAuth();
      if (!authed) {
        setMemberAdminError('Sessão expirada. Reabra pelo acesso do administrador para excluir.');
        return;
      }

      if (isExtra) {
        await deleteDoc(doc(db, 'participants', participant.id));
      } else {
        await setDoc(
          doc(db, 'participants', participant.id),
          { hidden: true },
          { merge: true }
        );
      }
      setConfirmDeleteMember(null);
      setShowAddMember(false);
      setEditingMemberId(null);
      setMemberAdminPass('');
      setMemberAdminError('');
      triggerBotAlert(`${participant.name} foi excluído(a) com sucesso.`);
    } catch {
      setMemberAdminError('Erro ao excluir participante. Verifique a senha do administrador.');
    } finally {
      await signOut(auth).catch(() => {});
    }
  };
  
  const scrollToStreakCalendar = () => {
    setActiveTab('rota');
    setProjectsMenuOpen(false);
    setClubsMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Bloco reutilizável da barra de busca da Rota da Ofensiva
  const renderStreakSearchBox = () => (
    <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
      {!activeStreakUser ? (
        <div className="relative">
          <label className="block text-[11px] font-bold uppercase tracking-wider text-[#07244b] mb-1.5">
            Pesquisar participante da comunidade
          </label>
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={streakSearch}
              onChange={(e) => {
                setStreakSearch(e.target.value);
                setStreakDropdownOpen(true);
              }}
              onFocus={() => setStreakDropdownOpen(true)}
              placeholder="Digite seu nome (ex: Vanessa)..."
              className="w-full bg-white border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#07244b]"
            />
          </div>
          {streakDropdownOpen && streakSearch.trim().length > 0 && (
            <div className="absolute left-0 right-0 mt-2 bg-white border border-slate-200 rounded-2xl shadow-xl max-h-60 overflow-y-auto z-30 divide-y divide-slate-100">
              {filteredStreakParticipants.length === 0 ? (
                <p className="p-3 text-xs text-slate-500 text-center">
                  Nenhum participante encontrado com "{streakSearch}".
                </p>
              ) : (
                filteredStreakParticipants.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setPendingParticipant(p);
                      setPasswordInput('');
                      setPasswordError('');
                      setStreakDropdownOpen(false);
                    }}
                    className="w-full flex items-center gap-3 p-3 hover:bg-blue-50 text-left transition"
                  >
                    <div className="w-10 h-10 rounded-full overflow-hidden bg-[#07244b] text-[#5ce1e6] flex items-center justify-center shrink-0">
                     <SmartImage
                        src={p.photoUrl}
                        slug={p.handle || p.name}
                        alt={p.name}
                        className="w-full h-full object-cover"
                        fallback={
                          <span className="font-serif italic font-bold text-base">
                            {p.name.charAt(0).toUpperCase()}
                          </span>
                        }
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-sm text-[#07244b] truncate">{p.name}</p>
                      <p className="text-xs text-slate-500 truncate">{p.handle}</p>
                    </div>
                  </button>
                ))
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-full overflow-hidden bg-[#07244b] text-[#5ce1e6] flex items-center justify-center shrink-0 border-2 border-[#5ce1e6]">
              <SmartImage
                src={activeStreakUser.photoUrl}
                slug={activeStreakUser.handle || activeStreakUser.name}
                alt={activeStreakUser.name}
                className="w-full h-full object-cover"
                fallback={
                  <span className="font-serif italic font-bold text-lg">
                    {activeStreakUser.name.charAt(0).toUpperCase()}
                  </span>
                }
              />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                Desbloqueado ✓
              </p>
              <p className="font-bold text-sm text-[#07244b] truncate">
                {activeStreakUser.name}{' '}
                <span className="font-normal text-slate-500">({activeStreakUser.handle})</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="bg-blue-50 border border-blue-200 rounded-2xl px-3.5 py-1.5 text-center">
              <p className="text-[10px] text-blue-700 font-bold uppercase">Dias</p>
              <p className="text-lg font-bold text-blue-700 leading-none">{checkedDates2027.length}</p>
            </div>
            <div className="bg-slate-100 border border-slate-200 rounded-2xl px-3.5 py-1.5 text-center">
              <p className="text-[10px] text-[#07244b] font-bold uppercase">Pts</p>
              <p className="text-lg font-bold text-[#07244b] leading-none">{checkedDates2027.length * 10}</p>
            </div>
            <button
              type="button"
              onClick={handleLockStreak}
              className="p-2 rounded-full bg-white border border-slate-200 text-slate-500 hover:text-rose-600 hover:border-rose-200 transition"
              title="Trocar participante"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );

  // Bloco reutilizável do card "Como funciona a Rota da Ofensiva"
  const renderStreakRulesCard = () => (
    <div className="lg:col-span-5 bg-[#07244b] text-white rounded-3xl p-6 shadow-md space-y-3">
      <h3 className="font-serif italic font-bold text-xl">
        Como funciona a Rota da Ofensiva
      </h3>
      <ul className="space-y-2 text-xs sm:text-sm text-white/90 leading-relaxed list-disc pl-4">
        <li>
          Cada dia marcado vale <strong>+10 pontos</strong> no Ranking Mensal e Geral.
        </li>
        <li>
          Você só pode marcar o <strong>dia de hoje</strong>, entre <strong>00h00 e 23h59</strong>.
        </li>
        <li>
          <strong>Dias futuros</strong> ficam bloqueados até chegarem.
        </li>
        <li>
          <strong>Dias passados</strong> são encerrados à meia-noite e não podem ser marcados depois.
        </li>
      </ul>
      <div className="pt-2 flex flex-wrap gap-2 text-[11px] font-semibold">
        <span className="bg-blue-600 text-white px-2.5 py-1 rounded-full">Azul = Marcado</span>
        <span className="bg-[#5ce1e6] text-[#07244b] px-2.5 py-1 rounded-full">Ciano = Hoje (liberado)</span>
        <span className="bg-red-500 text-white px-2.5 py-1 rounded-full">Vermelho = Perdido</span>
        <span className="bg-white/15 text-white/80 px-2.5 py-1 rounded-full">Cinza = Futuro</span>
      </div>
    </div>
  );

 const memberAdminDropdownRef = useRef(null);
  const commentMemberDropdownRef = useRef(null);
  const communityCommentMemberDropdownRef = useRef(null);
  const replyMemberDropdownRef = useRef(null);

  useEffect(() => {
    const hasOpenDropdown =
      memberAdminDropdownOpen || commentMemberDropdownOpen || replyMemberDropdownOpen;
    if (!hasOpenDropdown) return;

    const handlePointerDownOutside = (event) => {
      if (
        memberAdminDropdownOpen &&
        memberAdminDropdownRef.current &&
        !memberAdminDropdownRef.current.contains(event.target)
      ) {
        setMemberAdminDropdownOpen(false);
      }
      if (
        commentMemberDropdownOpen &&
        !commentMemberDropdownRef.current?.contains(event.target) &&
        !communityCommentMemberDropdownRef.current?.contains(event.target)
      ) {
        setCommentMemberDropdownOpen(false);
      }
      if (
        replyMemberDropdownOpen &&
        replyMemberDropdownRef.current &&
        !replyMemberDropdownRef.current.contains(event.target)
      ) {
        setReplyMemberDropdownOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMemberAdminDropdownOpen(false);
        setCommentMemberDropdownOpen(false);
        setReplyMemberDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDownOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDownOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [
    memberAdminDropdownOpen,
    commentMemberDropdownOpen,
    replyMemberDropdownOpen,
  ]);

  return (
    <div className="min-h-screen bg-[#07244b] text-white font-sans selection:bg-[#5ce1e6] selection:text-[#07244b]">
      {/* Notificação */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm bg-emerald-950 text-emerald-50 border border-emerald-700 rounded-2xl shadow-2xl p-4 flex items-start gap-3">
          <div className="bg-emerald-500 text-white p-2 rounded-xl shrink-0">
            <Bell className="w-4 h-4" />
          </div>
          <div className="text-sm leading-snug">{toast}</div>
          <button onClick={() => setToast(null)} className="text-emerald-300 hover:text-white ml-1">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Modal de Senha da Rota da Ofensiva */}
      {pendingParticipant && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleUnlockStreak}
            className="bg-white text-slate-900 rounded-3xl max-w-sm w-full p-6 shadow-2xl relative space-y-4"
          >
            <button
              type="button"
              onClick={() => {
                setPendingParticipant(null);
                setPasswordInput('');
                setPasswordError('');
              }}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 text-slate-500"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl overflow-hidden bg-[#07244b] text-[#5ce1e6] flex items-center justify-center shrink-0">
                <SmartImage
                  src={pendingParticipant.photoUrl}
                  slug={pendingParticipant.handle || pendingParticipant.name}
                  alt={pendingParticipant.name}
                  className="w-full h-full object-cover"
                  fallback={
                    <span className="font-serif italic font-bold text-xl">
                      {pendingParticipant.name.charAt(0).toUpperCase()}
                    </span>
                  }
                />
              </div>
              <div className="min-w-0">
                <p className="font-bold text-sm text-[#07244b] truncate">
                  {pendingParticipant.name}
                </p>
                <p className="text-xs text-slate-500 truncate">
                  {pendingParticipant.handle}
                </p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5" /> Digite sua senha para desbloquear
              </label>
              <input
                type="password"
                required
                autoFocus
                value={passwordInput}
                onChange={(e) => {
                  setPasswordInput(e.target.value);
                  setPasswordError('');
                }}
                placeholder="Sua senha pessoal"
                className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#07244b]"
              />
              {passwordError && (
                <p className="text-xs text-rose-600 font-semibold mt-1.5">{passwordError}</p>
              )}
            </div>

            <button
              type="submit"
              className="w-full bg-[#07244b] hover:bg-[#0c3366] text-white font-semibold py-2.5 rounded-full transition"
            >
              Desbloquear Rota
            </button>
          </form>
        </div>
      )}

      {/* Modal de Senha do Desencalhando a Estante 2027 */}
      {pendingDesencalhandoUser && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleUnlockDesencalhando}
            className="bg-white text-slate-900 rounded-3xl max-w-sm w-full p-6 shadow-2xl relative space-y-4"
          >
            <button
              type="button"
              onClick={() => {
                setPendingDesencalhandoUser(null);
                setDesencalhandoPassInput('');
                setDesencalhandoPassError('');
              }}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 text-slate-500"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl overflow-hidden bg-[#07244b] text-[#5ce1e6] flex items-center justify-center shrink-0">
                <SmartImage
                  src={pendingDesencalhandoUser.photoUrl}
                  slug={pendingDesencalhandoUser.handle || pendingDesencalhandoUser.name}
                  alt={pendingDesencalhandoUser.name}
                  className="w-full h-full object-cover"
                  fallback={
                    <span className="font-serif italic font-bold text-xl">
                      {pendingDesencalhandoUser.name.charAt(0).toUpperCase()}
                    </span>
                  }
                />
              </div>
              <div className="min-w-0">
                <p className="font-bold text-sm text-[#07244b] truncate">
                  {pendingDesencalhandoUser.name}
                </p>
                <p className="text-xs text-slate-500 truncate">
                  {pendingDesencalhandoUser.handle}
                </p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5" /> Digite sua senha para desbloquear
              </label>
              <input
                type="password"
                required
                autoFocus
                value={desencalhandoPassInput}
                onChange={(e) => {
                  setDesencalhandoPassInput(e.target.value);
                  setDesencalhandoPassError('');
                }}
                placeholder="Sua senha pessoal"
                className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#07244b]"
              />
              {desencalhandoPassError && (
                <p className="text-xs text-rose-600 font-semibold mt-1.5">{desencalhandoPassError}</p>
              )}
            </div>

            <button
              type="submit"
              className="w-full bg-[#07244b] hover:bg-[#0c3366] text-white font-semibold py-2.5 rounded-full transition"
            >
              Desbloquear Desafios
            </button>
          </form>
        </div>
      )}

{/* Modal de Senha do Mural de Conversas (Publicar) */}
      {pendingCommentMember && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleUnlockCommentMember}
            className="bg-white text-slate-900 rounded-3xl max-w-sm w-full p-6 shadow-2xl relative space-y-4"
          >
            <button
              type="button"
              onClick={() => {
                setPendingCommentMember(null);
                setCommentPasswordInput('');
                setCommentPasswordError('');
              }}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 text-slate-500"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl overflow-hidden bg-[#07244b] text-[#5ce1e6] flex items-center justify-center shrink-0">
                <SmartImage
                  src={pendingCommentMember.photoUrl}
                  slug={pendingCommentMember.handle || pendingCommentMember.name}
                  alt={pendingCommentMember.name}
                  className="w-full h-full object-cover"
                  fallback={<span className="font-serif italic font-bold text-xl">{pendingCommentMember.name?.charAt(0).toUpperCase()}</span>}
                />
              </div>
              <div className="min-w-0">
                <p className="font-bold text-sm text-[#07244b] truncate">{pendingCommentMember.name}</p>
                <p className="text-xs text-slate-500 truncate">{pendingCommentMember.handle}</p>
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5" /> Digite sua senha para publicar
              </label>
              <input
                type="password"
                required
                autoFocus
                value={commentPasswordInput}
                onChange={(e) => {
                  setCommentPasswordInput(e.target.value);
                  setCommentPasswordError('');
                }}
                placeholder="Sua senha pessoal"
                className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#07244b]"
              />
              {commentPasswordError && (
                <p className="text-xs text-rose-600 font-semibold mt-1.5">{commentPasswordError}</p>
              )}
            </div>
            <button
              type="submit"
              className="w-full bg-[#07244b] hover:bg-[#0c3366] text-white font-semibold py-2.5 rounded-full transition"
            >
              Confirmar usuário
            </button>
          </form>
        </div>
      )}

      {/* Modal de Senha do Mural de Conversas (Responder) */}
      {pendingReplyMember && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleUnlockReplyMember}
            className="bg-white text-slate-900 rounded-3xl max-w-sm w-full p-6 shadow-2xl relative space-y-4"
          >
            <button
              type="button"
              onClick={() => {
                setPendingReplyMember(null);
                setReplyPasswordInput('');
                setReplyPasswordError('');
              }}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 text-slate-500"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl overflow-hidden bg-[#07244b] text-[#5ce1e6] flex items-center justify-center shrink-0">
                <SmartImage
                  src={pendingReplyMember.photoUrl}
                  slug={pendingReplyMember.handle || pendingReplyMember.name}
                  alt={pendingReplyMember.name}
                  className="w-full h-full object-cover"
                  fallback={<span className="font-serif italic font-bold text-xl">{pendingReplyMember.name?.charAt(0).toUpperCase()}</span>}
                />
              </div>
              <div className="min-w-0">
                <p className="font-bold text-sm text-[#07244b] truncate">{pendingReplyMember.name}</p>
                <p className="text-xs text-slate-500 truncate">{pendingReplyMember.handle}</p>
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5" /> Digite sua senha para responder
              </label>
              <input
                type="password"
                required
                autoFocus
                value={replyPasswordInput}
                onChange={(e) => {
                  setReplyPasswordInput(e.target.value);
                  setReplyPasswordError('');
                }}
                placeholder="Sua senha pessoal"
                className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#07244b]"
              />
              {replyPasswordError && (
                <p className="text-xs text-rose-600 font-semibold mt-1.5">{replyPasswordError}</p>
              )}
            </div>
            <button
              type="submit"
              className="w-full bg-[#07244b] hover:bg-[#0c3366] text-white font-semibold py-2.5 rounded-full transition"
            >
              Confirmar usuário
            </button>
          </form>
        </div>
      )}
      
      {/* Modal Confirmar Conclusão de Desafio (Desencalhando a Estante) */}
      {confirmDesencalhandoChallenge && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white text-slate-900 rounded-3xl max-w-sm w-full p-6 shadow-2xl relative space-y-4 text-center">
            <button
              type="button"
              onClick={() => setConfirmDesencalhandoChallenge(null)}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 text-slate-500"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>

            <div className="space-y-1.5">
              <span className="inline-block text-[10px] font-bold uppercase tracking-wider bg-[#07244b]/10 text-[#07244b] px-2.5 py-0.5 rounded-full">
                {confirmDesencalhandoChallenge.label}
              </span>
              <h3 className="text-lg font-bold font-serif italic text-[#07244b] leading-snug">
                {confirmDesencalhandoChallenge.text}
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed pt-1">
                Certeza que concluiu esse desafio? Você só consegue fazer correções nas marcações solicitando alterações ao Ando.
              </p>
            </div>

            <div className="flex items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => setConfirmDesencalhandoChallenge(null)}
                className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm py-2.5 rounded-full transition"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => handleCompleteDesencalhandoChallenge(confirmDesencalhandoChallenge)}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm py-2.5 rounded-full transition"
              >
                Sim, concluí!
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Confirmar Exclusão com Senha de Administrador */}
      {deleteTarget && (
        <div className="fixed inset-0 z-[70] bg-black/65 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleConfirmAdminDelete}
            className="bg-white text-slate-900 rounded-3xl max-w-sm w-full p-6 shadow-2xl relative space-y-4"
          >
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>
            <div className="space-y-1 text-center">
              <h3 className="text-lg font-bold font-serif italic text-[#07244b]">
                {deleteTarget.type === 'post'
                  ? 'Apagar comentário?'
                  : deleteTarget.type === 'reply'
                  ? 'Apagar resposta?'
                  : 'Excluir pontuação?'}
              </h3>
              <p className="text-xs text-slate-600">
                {deleteTarget.type === 'point' ? (
                  <>
                    Deseja remover os <strong>+{deleteTarget.item.points} pts</strong> de{' '}
                    <strong>{deleteTarget.memberName}</strong>? Para confirmar, digite a{' '}
                    <strong>senha do administrador</strong>.
                  </>
                ) : (
                  <>
                    Deseja mesmo excluir esta mensagem de{' '}
                    <strong>
                      {deleteTarget.type === 'post'
                        ? deleteTarget.post.author
                        : deleteTarget.reply.author}
                    </strong>
                    ? Para confirmar, digite a <strong>senha do administrador</strong>.
                  </>
                )}
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5" /> Senha do administrador
              </label>
              <input
                type="password"
                required
                autoFocus
                value={adminPasswordInput}
                onChange={(e) => {
                  setAdminPasswordInput(e.target.value);
                  setAdminPasswordError('');
                }}
                placeholder="Digite a senha do administrador"
                className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-600"
              />
              {adminPasswordError && (
                <p className="text-xs text-rose-600 font-semibold mt-1.5">{adminPasswordError}</p>
              )}
            </div>

            <div className="flex items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  setDeleteTarget(null);
                  setAdminPasswordInput('');
                  setAdminPasswordError('');
                }}
                className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm py-2.5 rounded-full transition"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="flex-1 bg-rose-600 hover:bg-rose-700 text-white font-semibold text-sm py-2.5 rounded-full transition"
              >
                Excluir
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal Revista do Livro */}
      {activeMagazine && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white text-slate-900 rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl relative space-y-4">
            <button
              type="button"
              onClick={() => setActiveMagazine(null)}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 text-slate-500"
              aria-label="Fechar revista do livro"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex flex-col sm:flex-row gap-5 items-start">
              <div className="w-28 sm:w-32 shrink-0 rounded-xl overflow-hidden shadow-md bg-[#07244b]">
                {activeMagazine.coverSrc ? (
                  <img
                    src={activeMagazine.coverSrc}
                    alt={activeMagazine.bookTitle}
                    className="w-full h-44 object-cover"
                  />
                ) : (
                  <div className="w-full h-44 p-3 flex items-end text-white font-serif italic font-bold text-sm">
                    {activeMagazine.bookTitle}
                  </div>
                )}
              </div>

              <div className="space-y-1.5 flex-1 min-w-0 pr-6">
                <span className="inline-block text-[10px] font-bold uppercase tracking-wider bg-[#5ce1e6]/40 text-[#07244b] px-2.5 py-0.5 rounded-full">
                  {activeMagazine.magazine?.subtitle || activeMagazine.clubName}
                </span>
                <h3 className="text-xl font-bold font-serif italic text-[#07244b] leading-snug">
                  {activeMagazine.bookTitle}
                </h3>
                <p className="text-xs text-slate-500 font-medium">
                  {activeMagazine.author}
                </p>
              </div>
            </div>

            <div className="space-y-3 pt-2 text-xs sm:text-sm text-slate-700 leading-relaxed">
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-1">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#07244b]">
                  Sinopse
                </p>
                <p>{activeMagazine.magazine?.synopsis || activeMagazine.shortDesc}</p>
              </div>

              {activeMagazine.magazine?.warnings && (
                <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 space-y-1">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-rose-700">
                    Avisos de gatilho / conteúdo
                  </p>
                  <p className="text-rose-900">{activeMagazine.magazine.warnings}</p>
                </div>
              )}

              {activeMagazine.magazine?.tip && (
                <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 space-y-1">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#07244b]">
                    Dica para o encontro
                  </p>
                  <p className="text-slate-800">{activeMagazine.magazine.tip}</p>
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-2.5 pt-2">
              {activeMagazine.maratonaUrl && (
                <a
                  href={activeMagazine.maratonaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-2 bg-[#5ce1e6] hover:bg-[#49cdd2] text-[#07244b] font-bold text-sm py-2.5 rounded-full transition"
                >
                  <BookOpen className="w-4 h-4" /> Maratona.app
                </a>
              )}

              <button
                type="button"
                onClick={() => {
                  const title = activeMagazine.bookTitle;
                  setActiveMagazine(null);
                  goToBookReviews(title);
                }}
                className="flex-1 inline-flex items-center justify-center gap-2 bg-[#07244b] hover:bg-[#0c3366] text-white font-semibold text-sm py-2.5 rounded-full transition"
              >
                <MessageSquare className="w-4 h-4" /> Ver Resenhas
              </button>

              <button
                type="button"
                onClick={() => setActiveMagazine(null)}
                className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm py-2.5 rounded-full transition"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Detalhes do Livro do Catálogo */}
      {activeCatalogBook && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white text-slate-900 rounded-3xl max-w-lg w-full p-6 shadow-2xl relative">
            <button
              type="button"
              onClick={() => setActiveCatalogBook(null)}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 text-slate-500"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex flex-col sm:flex-row gap-5 items-start">
              <div className="w-28 sm:w-32 shrink-0 rounded-xl overflow-hidden shadow-md bg-[#07244b]">
                {activeCatalogBook.cover ? (
                  <img
                    src={activeCatalogBook.cover}
                    alt={activeCatalogBook.title}
                    className="w-full h-44 object-cover"
                  />
                ) : (
                  <div className="w-full h-44 p-3 flex items-end text-white font-serif italic font-bold text-sm">
                    {activeCatalogBook.title}
                  </div>
                )}
              </div>

              <div className="space-y-2 flex-1 min-w-0">
                <span className="inline-block text-[10px] font-bold uppercase tracking-wider bg-[#5ce1e6]/40 text-[#07244b] px-2.5 py-0.5 rounded-full">
                  {activeCatalogBook.club} {activeCatalogBook.month ? `• ${activeCatalogBook.month}` : ''}
                </span>
                <h3 className="text-xl font-bold font-serif italic text-[#07244b] leading-snug">
                  {activeCatalogBook.title}
                </h3>
                {activeCatalogBook.author && (
                  <p className="text-xs text-slate-500 font-medium">{activeCatalogBook.author}</p>
                )}
                <p className="text-xs text-slate-700 leading-relaxed pt-1">
                  {activeCatalogBook.synopsis || 'Confira as resenhas e comentários da comunidade sobre este livro.'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5 mt-5">
              <button
                type="button"
                onClick={() => goToBookReviews(activeCatalogBook.title)}
                className="flex-1 inline-flex items-center justify-center gap-2 bg-[#07244b] hover:bg-[#0c3366] text-white font-semibold text-sm py-2.5 rounded-full transition"
              >
                <MessageSquare className="w-4 h-4" /> Ver Resenhas
              </button>

              {activeCatalogBook.slide && (
                <button
                  type="button"
                  onClick={() => {
                    const s = activeCatalogBook.slide;
                    setActiveCatalogBook(null);
                    setActiveMagazine(s);
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-2 bg-[#5ce1e6] hover:bg-[#49cdd2] text-[#07244b] font-bold text-sm py-2.5 rounded-full transition"
                >
                  <BookOpen className="w-4 h-4" /> Revista do Livro
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal de Senha para Acessar a Carteirinha */}
      {cardPasswordTarget && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleUnlockCard}
            className="bg-white text-slate-900 rounded-3xl max-w-sm w-full p-6 shadow-2xl relative space-y-4"
          >
            <button
              type="button"
              onClick={() => {
                setCardPasswordTarget(null);
                setCardPasswordInput('');
                setCardPasswordError('');
              }}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 text-slate-500"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl overflow-hidden bg-[#07244b] text-[#5ce1e6] flex items-center justify-center shrink-0">
                <SmartImage
                  src={cardPasswordTarget.photoUrl}
                  slug={cardPasswordTarget.handle || cardPasswordTarget.name}
                  alt={cardPasswordTarget.name}
                  className="w-full h-full object-cover"
                  fallback={
                    <span className="font-serif italic font-bold text-xl">
                      {cardPasswordTarget.name.charAt(0).toUpperCase()}
                    </span>
                  }
                />
              </div>
              <div className="min-w-0">
                <p className="font-bold text-sm text-[#07244b] truncate">
                  {cardPasswordTarget.name}
                </p>
                <p className="text-xs text-slate-500 truncate">
                  {cardPasswordTarget.handle}
                </p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5" /> Digite sua senha para abrir a carteirinha
              </label>
              <input
                type="password"
                required
                autoFocus
                value={cardPasswordInput}
                onChange={(e) => {
                  setCardPasswordInput(e.target.value);
                  setCardPasswordError('');
                }}
                placeholder="Sua senha pessoal"
                className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#07244b]"
              />
              {cardPasswordError && (
                <p className="text-xs text-rose-600 font-semibold mt-1.5">{cardPasswordError}</p>
              )}
            </div>

            <button
              type="submit"
              className="w-full bg-[#07244b] hover:bg-[#0c3366] text-white font-semibold py-2.5 rounded-full transition"
            >
              Acessar Carteirinha
            </button>
          </form>
        </div>
      )}
      
      {/* Modal Carteirinha do Participante */}
      {selectedCard && (() => {
        const theme = CLUB_CARD_THEMES[selectedCard.mainClub] || CLUB_CARD_THEMES.default;
        const pointsStats = getParticipantPointsDetails(selectedCard.id);

        return (
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
            <div
              className={`relative w-full max-w-md rounded-[28px] overflow-hidden shadow-2xl bg-gradient-to-br text-white border ${theme.bg}`}
            >
              <button
                type="button"
                onClick={() => {
                  setSelectedCard(null);
                  setShowPointsHistory(false);
                }}
                className="absolute top-4 right-4 z-10 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition"
                aria-label="Fechar carteirinha"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="px-6 pt-5 pb-4 bg-white/10 border-b border-white/15 flex items-center gap-4">
                <div
                  className={`w-20 h-20 rounded-2xl overflow-hidden bg-white/15 border-2 shrink-0 flex items-center justify-center ${theme.photoBorder}`}
                >
                  <SmartImage
                    src={selectedCard.photoUrl}
                    slug={selectedCard.handle || selectedCard.name}
                    alt={selectedCard.name}
                    className="w-full h-full object-cover"
                    fallback={
                      <span className="font-serif italic font-bold text-3xl text-white">
                        {selectedCard.name?.charAt(0).toUpperCase()}
                      </span>
                    }
                  />
                </div>
                <div className="min-w-0">
                  <span
                    className={`inline-block text-[10px] font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full mb-1 ${theme.badge}`}
                  >
                    Carteirinha Oficial
                  </span>
                  <h3 className="font-serif italic font-bold text-xl leading-tight truncate">
                    {selectedCard.name}
                  </h3>
                  <p className={`text-xs flex items-center gap-1 mt-0.5 ${theme.labelText}`}>
                    {selectedCard.platform === 'twitch' ? (
                      <Twitch className="w-3.5 h-3.5" />
                    ) : (
                      <Instagram className="w-3.5 h-3.5" />
                    )}{' '}
                    {selectedCard.handle}
                  </p>
                </div>
              </div>

              <div className="p-6 grid grid-cols-2 gap-3 text-xs">
                <button
                  type="button"
                  onClick={() => setShowPointsHistory(true)}
                  className="bg-white/20 hover:bg-white/30 border border-white/30 rounded-2xl p-3 col-span-2 flex items-center justify-between transition text-left"
                >
                  <div>
                    <p className={`text-[10px] uppercase font-bold tracking-wider ${theme.labelText}`}>
                      Pontuação acumulada no ano
                    </p>
                    <p className="font-serif italic font-bold text-xl mt-0.5">
                      {pointsStats.total} pontos
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-white/20 px-3 py-1.5 rounded-full">
                    <History className="w-3.5 h-3.5" /> Ver extrato
                  </span>
                </button>

                <div className="bg-white/10 rounded-2xl p-3">
                  <p className={`text-[10px] uppercase font-bold tracking-wider ${theme.labelText}`}>
                    Clube Principal
                  </p>
                  <p className="font-semibold text-sm mt-0.5">{selectedCard.mainClub}</p>
                </div>
                <div className="bg-white/10 rounded-2xl p-3">
                  <p className={`text-[10px] uppercase font-bold tracking-wider ${theme.labelText}`}>
                    Data de Entrada
                  </p>
                  <p className="font-semibold text-sm mt-0.5">{selectedCard.joinDate}</p>
                </div>

                {Array.isArray(selectedCard.clubs) &&
                  selectedCard.clubs.filter((c) => c !== selectedCard.mainClub).length > 0 && (
                    <div className="bg-white/10 rounded-2xl p-3 col-span-2">
                      <p className={`text-[10px] uppercase font-bold tracking-wider ${theme.labelText}`}>
                        Outros Clubes
                      </p>
                      <p className="font-semibold text-sm mt-0.5">
                        {selectedCard.clubs.filter((c) => c !== selectedCard.mainClub).join(' • ')}
                      </p>
                    </div>
                  )}

                <div className="bg-white/10 rounded-2xl p-3 col-span-2">
                  <p className={`text-[10px] uppercase font-bold tracking-wider ${theme.labelText}`}>
                    Livro Favorito
                  </p>
                  <p className="font-semibold text-sm mt-0.5">{selectedCard.favBook}</p>
                </div>
                <div className="bg-white/10 rounded-2xl p-3">
                  <p className={`text-[10px] uppercase font-bold tracking-wider ${theme.labelText}`}>
                    Personagem Favorito
                  </p>
                  <p className="font-semibold text-sm mt-0.5">{selectedCard.favCharacter}</p>
                </div>
                <div className="bg-white/10 rounded-2xl p-3">
                  <p className={`text-[10px] uppercase font-bold tracking-wider ${theme.labelText}`}>
                    Gênero Literário
                  </p>
                  <p className="font-semibold text-sm mt-0.5">{selectedCard.favGenre}</p>
                </div>
                <div className="bg-white/10 rounded-2xl p-3 col-span-2">
                  <p className={`text-[10px] uppercase font-bold tracking-wider ${theme.labelText}`}>
                    Escritor(a) Favorito(a)
                  </p>
                  <p className="font-semibold text-sm mt-0.5">{selectedCard.favAuthor}</p>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveAlbum('figurinhas')}
                  className="bg-white/15 hover:bg-white/25 border border-white/20 rounded-2xl p-3 text-center transition"
                >
                  <p className={`text-[10px] uppercase font-bold tracking-wider ${theme.labelText}`}>
                    Álbum de
                  </p>
                  <p className="font-semibold text-sm mt-0.5">Figurinhas</p>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveAlbum('selos')}
                  className="bg-white/15 hover:bg-white/25 border border-white/20 rounded-2xl p-3 text-center transition"
                >
                  <p className={`text-[10px] uppercase font-bold tracking-wider ${theme.labelText}`}>
                    Álbum de
                  </p>
                  <p className="font-semibold text-sm mt-0.5">Selos</p>
                </button>
              </div>

              <div className={`px-6 pb-5 text-center text-[10px] ${theme.footerText}`}>
                #ClubeDoAndo • Membro Oficial da Comunidade
              </div>
            </div>
          </div>
        );
      })()}

      {/* Modal Extrato de Pontos */}
      {selectedCard && showPointsHistory && (() => {
        const pointsStats = getParticipantPointsDetails(selectedCard.id);
        return (
          <div className="fixed inset-0 z-[60] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white text-slate-900 rounded-3xl max-w-md w-full p-6 shadow-2xl relative space-y-4">
              <button
                type="button"
                onClick={() => setShowPointsHistory(false)}
                className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>

              <div>
                <span className="inline-block text-[10px] font-bold uppercase tracking-widest bg-[#5ce1e6]/40 text-[#07244b] px-2.5 py-0.5 rounded-full mb-1">
                  {selectedCard.name}
                </span>
                <h3 className="text-xl font-bold font-serif italic text-[#07244b]">
                  Histórico de Pontos ({pointsStats.total} pts)
                </h3>
                <p className="text-xs text-slate-500">
                  Role para baixo para ver como cada ponto foi conquistado.
                </p>
              </div>

              <div className="max-h-72 overflow-y-auto space-y-2.5 pr-1">
                {pointsStats.history.length === 0 ? (
                  <div className="bg-slate-50 border border-dashed border-slate-200 rounded-2xl p-6 text-center text-xs text-slate-500">
                    Nenhum ponto registrado ainda. Marque presença na <strong>Rota da Ofensiva</strong> (+10 pts), publique uma <strong>resenha</strong> (+30 pts) ou cumpra um desafio no <strong>Desencalhando a Estante</strong> (+25 pts)!
                  </div>
                ) : (
                  pointsStats.history.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-start gap-3 bg-slate-50 border border-slate-200 rounded-2xl p-3"
                    >
                      <span
                        className={`shrink-0 text-xs font-bold px-2.5 py-1 rounded-full ${
                          item.type === 'review'
                            ? 'bg-purple-100 text-purple-800'
                            : item.type === 'desencalhando'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        +{item.points}
                      </span>
                      <p className="text-xs text-slate-700 leading-relaxed flex-1">{item.reason}</p>
                      <button
                        type="button"
                        onClick={() => {
                          setDeleteTarget({
                            type: 'point',
                            item,
                            memberName: selectedCard.name,
                          });
                          setAdminPasswordInput('');
                          setAdminPasswordError('');
                        }}
                        title="Excluir pontuação (Admin)"
                        className="p-1.5 rounded-full text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>

              <button
                type="button"
                onClick={() => setShowPointsHistory(false)}
                className="w-full bg-[#07244b] hover:bg-[#0c3366] text-white font-semibold text-sm py-2.5 rounded-full transition"
              >
                Voltar para a carteirinha
              </button>
            </div>
          </div>
        );
      })()}

      {/* Modal Álbum de Figurinhas / Selos */}
      {selectedCard && activeAlbum && (() => {
        const isStickers = activeAlbum === 'figurinhas';
        const catalog = isStickers ? STICKERS_CATALOG : STAMPS_CATALOG;
        const unlockedIds = isStickers
          ? selectedCard.stickers || []
          : selectedCard.stamps || [];

        return (
          <div className="fixed inset-0 z-[60] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white text-slate-900 rounded-3xl max-w-lg w-full p-6 shadow-2xl relative space-y-4">
              <button
                type="button"
                onClick={() => setActiveAlbum(null)}
                className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="pr-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <span className="inline-block text-[10px] font-bold uppercase tracking-widest bg-[#5ce1e6]/40 text-[#07244b] px-2.5 py-0.5 rounded-full mb-1">
                    {selectedCard.name}
                  </span>
                  <h3 className="text-xl font-bold font-serif italic text-[#07244b]">
                    {isStickers ? 'Álbum de Figurinhas' : 'Álbum de Selos'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {unlockedIds.length} de 12 desbloqueados
                  </p>
                </div>
                <div className="bg-blue-50 border border-blue-200 text-[#07244b] rounded-2xl px-3.5 py-2.5 text-[11px] leading-snug sm:max-w-[230px]">
                  {isStickers ? (
                    <>
                      Você concorre a <strong>figurinhas</strong> na roleta de prêmios da live do{' '}
                      <strong>@andolivconc</strong>!
                    </>
                  ) : (
                    <>
                      Você ganha <strong>1 selo</strong> a cada mês como assinante do{' '}
                      <strong>Catarse</strong>.
                    </>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                {catalog.map((item) => {
                  const isUnlocked = unlockedIds.includes(item.id);
                  return (
                    <div
                      key={item.id}
                      className={`aspect-square rounded-2xl border-2 flex flex-col items-center justify-center relative overflow-hidden p-1 text-center ${
                        isUnlocked
                          ? 'border-[#07244b] bg-slate-50 shadow-sm'
                          : 'border-dashed border-slate-300 bg-slate-100 text-slate-400'
                      }`}
                    >
                      <span className="absolute top-1 left-1.5 text-[10px] font-bold z-10 text-slate-500 bg-white/80 px-1 rounded">
                        {item.id}
                      </span>
                      {isUnlocked ? (
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="w-full h-full object-cover rounded-xl"
                        />
                      ) : (
                        <span className="text-[11px] font-semibold leading-tight">
                          {isStickers ? 'Bloq.' : item.month}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={() => setActiveAlbum(null)}
                className="w-full bg-[#07244b] hover:bg-[#0c3366] text-white font-semibold text-sm py-2.5 rounded-full transition"
              >
                Voltar para a carteirinha
              </button>
            </div>
          </div>
        );
      })()}

      {/* Etapa 1: Somente senha do Administrador */}
      {adminGateOpen && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleVerifyAdminGate}
            className="bg-white text-slate-900 rounded-3xl max-w-sm w-full p-6 shadow-2xl relative space-y-4"
          >
            <button
              type="button"
              onClick={() => {
                setAdminGateOpen(false);
                setAdminGatePassword('');
                setAdminGateError('');
              }}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 text-slate-500"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-[#07244b] text-[#5ce1e6] flex items-center justify-center">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold font-serif italic text-[#07244b]">
                  Acesso do Administrador
                </h3>
                <p className="text-xs text-slate-500">
                  Digite a senha para liberar o cadastro e edição.
                </p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Senha do Administrador *
              </label>
              <div className="relative">
                <input
                  type={showGatePassword ? 'text' : 'password'}
                  required
                  autoFocus
                  value={adminGatePassword}
                  onChange={(e) => {
                    setAdminGatePassword(e.target.value);
                    setAdminGateError('');
                  }}
                  placeholder="Digite a senha"
                  className="w-full border border-slate-200 rounded-xl pl-3.5 pr-10 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#07244b]"
                />
                <button
                  type="button"
                  onClick={() => setShowGatePassword((prev) => !prev)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-[#07244b]"
                  aria-label="Mostrar ou ocultar senha"
                >
                  {showGatePassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {adminGateError && (
                <p className="text-xs text-rose-600 font-semibold mt-1.5">{adminGateError}</p>
              )}
            </div>

            <button
              type="submit"
              className="w-full bg-[#07244b] hover:bg-[#0c3366] text-white font-semibold py-2.5 rounded-full transition"
            >
              Continuar
            </button>
          </form>
        </div>
      )}

      {/* Etapa 2: Painel Completo do Administrador */}
      {showAddMember && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleAddMember}
            className="bg-white text-slate-900 rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl relative space-y-4"
          >
            <button
              type="button"
              onClick={async () => {
                await signOut(auth).catch(() => {});
                setShowAddMember(false);
                setEditingMemberId(null);
                setMemberAdminPass('');
              }}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 text-slate-500"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-3 pr-8">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xl font-bold font-serif italic text-[#07244b]">
                  {editingMemberId ? 'Editar participante (Admin)' : 'Cadastrar novo participante (Admin)'}
                </h3>

                {editingMemberId && (
                  <button
                    type="button"
                   onClick={() => {
                      setEditingMemberId(null);
                      setConfirmDeleteMember(null);
                      setNewMember({
                        name: '',
                        handle: '',
                        password: '',
                        platform: 'instagram',
                        photoUrl: '',
                        mainClub: 'Clube do Ando',
                        clubs: [],
                        joinDate: '',
                        favBook: '',
                        favCharacter: '',
                        favGenre: '',
                        favAuthor: '',
                        stickers: [],
                        stamps: [],
                      });
                    }}
                    className="text-xs font-bold bg-slate-100 hover:bg-slate-200 text-[#07244b] px-3 py-1.5 rounded-full transition"
                  >
                    + Cadastrar novo participante
                  </button>
                )}
              </div>

              <div
                ref={memberAdminDropdownRef}
                className="bg-slate-50 border border-slate-200 rounded-2xl p-3 space-y-2 relative"
              >
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#07244b]">
                  Pesquisar participante para editar ou excluir (sem senha)
                </label>
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={memberAdminSearch}
                    onFocus={() => setMemberAdminDropdownOpen(true)}
                    onChange={(e) => {
                      setMemberAdminSearch(e.target.value);
                      setMemberAdminDropdownOpen(true);
                    }}
                    placeholder="Digite o nome ou @ do participante..."
                    className="w-full bg-white border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#07244b]"
                  />
                </div>
                {memberAdminDropdownOpen && memberAdminSearch.trim().length > 0 && (
                  <div
                    role="listbox"
                    className="absolute left-3 right-3 mt-1 bg-white border border-slate-200 rounded-2xl shadow-xl max-h-52 overflow-y-auto z-30 divide-y divide-slate-100"
                  >
                    {filteredAdminParticipants.length === 0 ? (
                      <p className="p-3 text-xs text-slate-500 text-center">
                        Nenhum participante encontrado com "{memberAdminSearch}".
                      </p>
                    ) : (
                      filteredAdminParticipants.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => handleSelectMemberForAdminEdit(p)}
                          className="w-full flex items-center gap-3 p-2.5 hover:bg-blue-50 text-left transition"
                        >
                          <div className="w-9 h-9 rounded-full overflow-hidden bg-[#07244b] text-[#5ce1e6] flex items-center justify-center shrink-0">
                            {p.photoUrl ? (
                              <img src={p.photoUrl} alt={p.name} className="w-full h-full object-cover" />
                            ) : (
                              <span className="font-serif italic font-bold text-sm">
                                {p.name.charAt(0).toUpperCase()}
                              </span>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="font-bold text-xs text-[#07244b] truncate">{p.name}</p>
                            <p className="text-[11px] text-slate-500 truncate">{p.handle}</p>
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                )}
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="font-bold text-slate-600">Nome *</label>
                <input
                  required
                  value={newMember.name}
                  onChange={(e) => setNewMember({ ...newMember, name: e.target.value })}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 mt-1"
                />
              </div>
              <div>
                <label className="font-bold text-slate-600">@ do perfil *</label>
                <input
                  required
                  placeholder="@usuario"
                  value={newMember.handle}
                  onChange={(e) => setNewMember({ ...newMember, handle: e.target.value })}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 mt-1"
                />
              </div>
              <div>
                <label className="font-bold text-slate-600">Senha do participante *</label>
                <div className="relative mt-1">
                  <input
                    type={showMemberPassword ? 'text' : 'password'}
                    required
                    placeholder="Ex: 1234"
                    value={newMember.password}
                    onChange={(e) => setNewMember({ ...newMember, password: e.target.value })}
                    className="w-full border border-slate-200 rounded-xl pl-3 pr-9 py-2"
                  />
                  <button
                    type="button"
                    onClick={() => setShowMemberPassword((prev) => !prev)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-[#07244b]"
                    aria-label="Mostrar ou ocultar senha do participante"
                  >
                    {showMemberPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div>
                <label className="font-bold text-slate-600">Clube Principal</label>
                <select
                  value={newMember.mainClub}
                  onChange={(e) => setNewMember({ ...newMember, mainClub: e.target.value })}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 mt-1 bg-white"
                >
                  <option value="Clube do Ando">Clube do Ando</option>
                  <option value="Clube Entre Linhas">Clube Entre Linhas</option>
                  <option value="Clube Leituras Nacionais">Clube Leituras Nacionais</option>
                  <option value="Clube Intergaláctico">Clube Intergaláctico</option>
                </select>
              </div>

              <div className="sm:col-span-2 bg-slate-50 border border-slate-200 rounded-2xl p-3 space-y-2">
                <label className="font-bold text-[#07244b] block">Outros clubes autorizados</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {CLUB_FILTERS.filter((c) => c.id !== newMember.mainClub).map((c) => {
                    const checked = (newMember.clubs || []).includes(c.id);
                    return (
                      <label key={c.id} className="flex items-center gap-2 text-xs cursor-pointer">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleMemberArrayField('clubs', c.id)}
                          className="rounded text-[#07244b]"
                        />
                        <span>{c.name}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-600">Rede social</label>
                <select
                  value={newMember.platform}
                  onChange={(e) => setNewMember({ ...newMember, platform: e.target.value })}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 mt-1 bg-white"
                >
                  <option value="instagram">Instagram</option>
                  <option value="twitch">Twitch</option>
                </select>
              </div>
              <div>
                <label className="font-bold text-slate-600">Data de entrada</label>
                <input
                  placeholder="Ex: jan/2027"
                  value={newMember.joinDate}
                  onChange={(e) => setNewMember({ ...newMember, joinDate: e.target.value })}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 mt-1"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="font-bold text-slate-600">Link da foto (opcional)</label>
                <input
                  placeholder="https://... ou /foto-nome.jpg"
                  value={newMember.photoUrl}
                  onChange={(e) => setNewMember({ ...newMember, photoUrl: e.target.value })}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 mt-1"
                />
              </div>
              <div>
                <label className="font-bold text-slate-600">Livro favorito</label>
                <input
                  value={newMember.favBook}
                  onChange={(e) => setNewMember({ ...newMember, favBook: e.target.value })}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 mt-1"
                />
              </div>
              <div>
                <label className="font-bold text-slate-600">Autor(a) favorito(a)</label>
                <input
                  value={newMember.favAuthor}
                  onChange={(e) => setNewMember({ ...newMember, favAuthor: e.target.value })}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 mt-1"
                />
              </div>
              <div>
                <label className="font-bold text-slate-600">Personagem favorito</label>
                <input
                  value={newMember.favCharacter}
                  onChange={(e) => setNewMember({ ...newMember, favCharacter: e.target.value })}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 mt-1"
                />
              </div>
              <div>
                <label className="font-bold text-slate-600">Gênero literário</label>
                <input
                  value={newMember.favGenre}
                  onChange={(e) => setNewMember({ ...newMember, favGenre: e.target.value })}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 mt-1"
                />
              </div>

              {/* Figurinhas autorizadas */}
              <div className="sm:col-span-2 bg-slate-50 border border-slate-200 rounded-2xl p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-[#07244b]">Figurinhas autorizadas na carteirinha</label>
                  <button
                    type="button"
                    onClick={() => setNewMember((prev) => ({ ...prev, stickers: [] }))}
                    className="text-[11px] text-slate-500 hover:text-rose-600 font-semibold"
                  >
                    Limpar
                  </button>
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                  {STICKERS_CATALOG.map((st) => {
                    const active = (newMember.stickers || []).includes(st.id);
                    return (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => toggleMemberArrayField('stickers', st.id)}
                        className={`px-2 py-1.5 rounded-lg border text-[11px] font-semibold transition ${
                          active
                            ? 'bg-[#07244b] text-[#5ce1e6] border-[#07244b]'
                            : 'bg-white text-slate-700 border-slate-200'
                        }`}
                      >
                        Fig. {st.id}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Selos autorizados */}
              <div className="sm:col-span-2 bg-slate-50 border border-slate-200 rounded-2xl p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-[#07244b]">Selos autorizados na carteirinha</label>
                  <button
                    type="button"
                    onClick={() => setNewMember((prev) => ({ ...prev, stamps: [] }))}
                    className="text-[11px] text-slate-500 hover:text-rose-600 font-semibold"
                  >
                    Limpar
                  </button>
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-1.5">
                  {STAMPS_CATALOG.map((sp) => {
                    const active = (newMember.stamps || []).includes(sp.id);
                    return (
                      <button
                        key={sp.id}
                        type="button"
                        onClick={() => toggleMemberArrayField('stamps', sp.id)}
                        className={`px-2 py-1.5 rounded-lg border text-[11px] font-semibold transition ${
                          active
                            ? 'bg-[#07244b] text-[#5ce1e6] border-[#07244b]'
                            : 'bg-white text-slate-700 border-slate-200'
                        }`}
                      >
                        {sp.month}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {memberAdminError && (
              <p className="text-xs text-rose-600 font-semibold">{memberAdminError}</p>
            )}

            <div className="flex flex-col gap-2.5 pt-2">
              <button
                type="submit"
                className="w-full bg-[#07244b] hover:bg-[#0c3366] text-white font-semibold py-2.5 rounded-full transition"
              >
                {editingMemberId ? 'Salvar alterações' : 'Salvar participante'}
              </button>

              {editingMemberId && (
                <button
                  type="button"
                  onClick={() =>
                    setConfirmDeleteMember(
                      allParticipants.find((p) => p.id === editingMemberId) || null
                    )
                  }
                  className="w-full inline-flex items-center justify-center gap-1.5 bg-rose-600 hover:bg-rose-700 text-white font-semibold py-2.5 rounded-full transition"
                >
                  <Trash2 className="w-4 h-4" /> Excluir participante
                </button>
              )}
            </div>
          </form>
        </div>
      )}

      {/* Modal Confirmar Exclusão de Membro (Admin) */}
      {confirmDeleteMember && (
        <div className="fixed inset-0 z-[70] bg-black/65 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white text-slate-900 rounded-3xl max-w-sm w-full p-6 shadow-2xl relative space-y-4 text-center">
            <button
              type="button"
              onClick={() => setConfirmDeleteMember(null)}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 text-slate-500"
              aria-label="Fechar confirmação de exclusão"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>

            <div className="space-y-1">
              <h3 className="text-lg font-bold font-serif italic text-[#07244b]">
                Excluir participante?
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Confirmar exclusão de{' '}
                <strong>{confirmDeleteMember.name}</strong> ({confirmDeleteMember.handle})?
              </p>
            </div>

            <div className="flex items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => setConfirmDeleteMember(null)}
                className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm py-2.5 rounded-full transition"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => handleDeleteExtraParticipant(confirmDeleteMember)}
                className="flex-1 bg-rose-600 hover:bg-rose-700 text-white font-semibold text-sm py-2.5 rounded-full transition"
              >
                Sim, excluir
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* BARRA SUPERIOR CIANO / TURQUESA */}
      <header className="bg-[#5ce1e6] text-[#07244b] shadow-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <button
            onClick={() => {
              setActiveTab('inicio');
              setClubsMenuOpen(false);
              setProjectsMenuOpen(false);
            }}
            className="group flex items-center gap-3.5 text-left"
          >
            <div className="relative">
              {!brokenImages['header-logo'] ? (
                <img
                  src="/logo.jpg"
                  alt="Logo Clubes do Ando"
                  onError={() => setBrokenImages((prev) => ({ ...prev, 'header-logo': true }))}
                  className="w-12 h-12 rounded-full object-cover ring-2 ring-[#07244b]/15 bg-white shadow-md transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-3"
                />
              ) : (
                <div className="w-12 h-12 rounded-full bg-[#07244b] text-white font-serif italic font-bold flex items-center justify-center ring-2 ring-white shadow-md text-sm">
                  CA
                </div>
              )}
            </div>
            <div className="flex flex-col leading-none">
              <span className="font-serif font-black text-xl sm:text-2xl tracking-tight text-[#07244b]">
                Clubes do <span className="italic font-bold">Ando</span>
              </span>
              <span className="text-[10px] font-sans font-bold uppercase tracking-[0.22em] text-[#07244b]/70 mt-1">
                Portal Literário
              </span>
            </div>
          </button>

          <nav className="hidden md:flex items-center gap-6 text-[15px] font-serif font-bold text-[#07244b]">
            {/* Comunidade */}
            <div className="relative" ref={communityDropdownRef}>
              <button
                onClick={() => {
                  setCommunityMenuOpen((prev) => !prev);
                  setClubsMenuOpen(false);
                  setProjectsMenuOpen(false);
                }}
                className={`inline-flex items-center gap-1 hover:opacity-75 transition ${
                  activeTab === 'comunidade' || activeTab === 'participantes' || activeTab === 'resenhas'
                    ? 'underline underline-offset-8 decoration-2'
                    : ''
                }`}
              >
                Comunidade
                <ChevronDown className={`w-4 h-4 transition-transform ${communityMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {communityMenuOpen && (
                <div className="absolute left-0 mt-3 w-56 bg-white text-[#07244b] rounded-2xl shadow-2xl border border-slate-100 py-2 z-50 font-sans">
                  <button
                    onClick={() => {
                      setActiveTab('comunidade');
                      setCommunityMenuOpen(false);
                    }}
                    className="w-full text-left block px-4 py-2.5 hover:bg-[#5ce1e6]/25 transition"
                  >
                    <p className="font-bold text-sm text-[#07244b]">Mural de Conversas</p>
                    <p className="text-xs text-slate-500">Teorias, reações e resenhas</p>
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab('participantes');
                      setCommunityMenuOpen(false);
                    }}
                    className="w-full text-left block px-4 py-2.5 hover:bg-[#5ce1e6]/25 transition"
                  >
                    <p className="font-bold text-sm text-[#07244b]">Participantes</p>
                    <p className="text-xs text-slate-500">Membros dos clubes</p>
                  </button>
                  <button
                    onClick={() => {
                      setFocusedReviewBook('');
                      setActiveTab('resenhas');
                      setCommunityMenuOpen(false);
                    }}
                    className="w-full text-left block px-4 py-2.5 hover:bg-[#5ce1e6]/25 transition"
                  >
                    <p className="font-bold text-sm text-[#07244b]">Resenhas</p>
                    <p className="text-xs text-slate-500">Livros e opiniões da comunidade</p>
                  </button>
                  <a
                    href={INDICATIONS_FORM_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setCommunityMenuOpen(false)}
                    className="w-full text-left block px-4 py-2.5 hover:bg-[#5ce1e6]/25 transition"
                  >
                    <p className="font-bold text-sm text-[#07244b]">Formulário de Indicações</p>
                    <p className="text-xs text-slate-500">
                      Fecha dia 21 e atualiza dia 22 de cada mês
                    </p>
                  </a>
                </div>
              )}
            </div>

            {/* Clubes com fotos ao lado */}
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => {
                  setClubsMenuOpen((prev) => !prev);
                  setCommunityMenuOpen(false);
                  setProjectsMenuOpen(false);
                }}
                className="inline-flex items-center gap-1 hover:opacity-75 transition"
              >
                Clubes
                <ChevronDown className={`w-4 h-4 transition-transform ${clubsMenuOpen ? 'rotate-180' : ''}`} />
              </button>

             {clubsMenuOpen && (
                <div className="absolute right-0 mt-3 w-72 bg-white text-[#07244b] rounded-2xl shadow-2xl border border-slate-100 py-2 z-50 font-sans">
                  {CLUBS_DROPDOWN.map((club) => {
                    const targetId =
                      club.id === 'entre-linhas'
                        ? 'clube-entre-linhas'
                        : club.id === 'leituras-nacionais'
                        ? 'clube-leituras-nacionais'
                        : club.id;
                    return (
                      <button
                        key={club.id}
                        type="button"
                        onClick={() => {
                          setClubsMenuOpen(false);
                          scrollToSection(targetId);
                        }}
                        className="w-full text-left flex items-center gap-3 px-4 py-2.5 hover:bg-[#5ce1e6]/25 transition"
                      >
                        <div className="w-9 h-9 rounded-full overflow-hidden bg-[#07244b] text-[#5ce1e6] flex items-center justify-center shrink-0 ring-1 ring-[#07244b]/15">
                          {!brokenImages[`nav-${club.id}`] ? (
                            <img
                              src={club.logo}
                              alt={club.name}
                              onError={() =>
                                setBrokenImages((prev) => ({ ...prev, [`nav-${club.id}`]: true }))
                              }
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span className="font-serif italic font-bold text-xs">{club.fallback}</span>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-sm text-[#07244b] truncate">{club.name}</p>
                          <p className="text-xs text-slate-500 truncate">{club.subtitle}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <button
              onClick={() => {
                setActiveTab('ranking');
                setClubsMenuOpen(false);
                setProjectsMenuOpen(false);
              }}
              className={`hover:opacity-75 transition ${
                activeTab === 'ranking' ? 'underline underline-offset-8 decoration-2' : ''
              }`}
            >
              Ranking
            </button>

            <button
              onClick={() => {
                setActiveTab('cronograma');
                setClubsMenuOpen(false);
                setProjectsMenuOpen(false);
              }}
              className={`hover:opacity-75 transition ${
                activeTab === 'cronograma' ? 'underline underline-offset-8 decoration-2' : ''
              }`}
            >
              Cronograma
            </button>

            {/* Desafios */}
            <div className="relative" ref={projectsDropdownRef}>
              <button
                onClick={() => {
                  setProjectsMenuOpen((prev) => !prev);
                  setClubsMenuOpen(false);
                  setCommunityMenuOpen(false);
                }}
                className={`inline-flex items-center gap-1 hover:opacity-75 transition ${
                  activeTab === 'rota' || activeTab === 'desencalhando' || activeTab === 'sabadando'
                    ? 'underline underline-offset-8 decoration-2'
                    : ''
                }`}
              >
                Desafios
                <ChevronDown className={`w-4 h-4 transition-transform ${projectsMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {projectsMenuOpen && (
                <div className="absolute right-0 mt-3 w-64 bg-white text-[#07244b] rounded-2xl shadow-2xl border border-slate-100 py-2 z-50 font-sans">
                  <button
                    onClick={scrollToStreakCalendar}
                    className="w-full text-left block px-4 py-2.5 hover:bg-[#5ce1e6]/25 transition"
                  >
                    <p className="font-bold text-sm text-[#07244b]">Rota da Ofensiva</p>
                    <p className="text-xs text-slate-500">Presença diária • +10 pts</p>
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab('desencalhando');
                      setProjectsMenuOpen(false);
                    }}
                    className="w-full text-left block px-4 py-2.5 hover:bg-[#5ce1e6]/25 transition"
                  >
                    <p className="font-bold text-sm text-[#07244b]">Desencalhando Estante 2027</p>
                    <p className="text-xs text-slate-500">50 desafios • +25 pts</p>
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab('sabadando');
                      setProjectsMenuOpen(false);
                    }}
                    className="w-full text-left block px-4 py-2.5 hover:bg-[#5ce1e6]/25 transition"
                  >
                    <p className="font-bold text-sm text-[#07244b]">SabadANDO</p>
                    <p className="text-xs text-slate-500">Maratona em live • 12 horas</p>
                  </button>
                </div>
              )}
            </div>

            <a
              href={FORM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-white text-[#07244b] hover:bg-blue-50 font-serif font-extrabold text-xs tracking-wider uppercase px-6 py-3 rounded-full transition shadow-sm"
            >
              QUERO ENTRAR
            </a>
          </nav>

          {/* Menu Mobile */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center gap-2 bg-[#07244b] text-white font-serif font-bold text-sm px-4 py-2 rounded-full shadow-sm transition hover:bg-[#0c3366]"
          >
            <span>Menu</span>
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Painel do Menu Mobile */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white text-[#07244b] border-t border-[#07244b]/10 shadow-2xl px-6 py-5 space-y-5 font-sans">
            <div className="space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Comunidade</p>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('comunidade');
                  setMobileMenuOpen(false);
                }}
                className="block w-full text-left font-serif font-bold text-base py-1"
              >
                Mural de Conversas
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('participantes');
                  setMobileMenuOpen(false);
                }}
                className="block w-full text-left font-serif font-bold text-base py-1"
              >
                Participantes
              </button>
              <button
                type="button"
                onClick={() => {
                  setFocusedReviewBook('');
                  setActiveTab('resenhas');
                  setMobileMenuOpen(false);
                }}
                className="block w-full text-left font-serif font-bold text-base py-1"
              >
                Resenhas
              </button>
              <a
                href={INDICATIONS_FORM_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileMenuOpen(false)}
                className="block w-full text-left py-1"
              >
                <p className="font-serif font-bold text-base text-[#07244b]">
                  Formulário de Indicações
                </p>
                <p className="text-xs text-slate-500 font-sans font-normal">
                  Fecha dia 21 e atualiza dia 22 de cada mês
                </p>
              </a>
            </div>

            <div className="space-y-2 pt-3 border-t border-slate-100">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Clubes</p>
              {CLUBS_DROPDOWN.map((club) => {
                const targetId =
                  club.id === 'entre-linhas'
                    ? 'clube-entre-linhas'
                    : club.id === 'leituras-nacionais'
                    ? 'clube-leituras-nacionais'
                    : club.id;
                return (
                  <button
                    key={club.id}
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      scrollToSection(targetId);
                    }}
                    className="w-full text-left flex items-center gap-2.5 py-1"
                  >
                    <div className="w-8 h-8 rounded-full overflow-hidden bg-[#07244b] text-[#5ce1e6] flex items-center justify-center shrink-0">
                      {!brokenImages[`mnav-${club.id}`] ? (
                        <img
                          src={club.logo}
                          alt={club.name}
                          onError={() =>
                            setBrokenImages((prev) => ({ ...prev, [`mnav-${club.id}`]: true }))
                          }
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="font-serif italic font-bold text-[10px]">{club.fallback}</span>
                      )}
                    </div>
                    <div>
                      <p className="font-bold text-sm text-[#07244b]">{club.name}</p>
                      <p className="text-xs text-slate-500">{club.subtitle}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="space-y-2 pt-3 border-t border-slate-100">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Desafios</p>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  scrollToStreakCalendar();
                }}
                className="block w-full text-left font-serif font-bold text-base py-1"
              >
                Rota da Ofensiva
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('desencalhando');
                  setMobileMenuOpen(false);
                }}
                className="block w-full text-left font-serif font-bold text-base py-1"
              >
                Desencalhando Estante 2027
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('sabadando');
                  setMobileMenuOpen(false);
                }}
                className="block w-full text-left font-serif font-bold text-base py-1"
              >
                SabadANDO
              </button>
            </div>

            <div className="space-y-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('ranking');
                  setMobileMenuOpen(false);
                }}
                className="block w-full text-left font-serif font-bold text-base py-1"
              >
                Ranking
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('cronograma');
                  setMobileMenuOpen(false);
                }}
                className="block w-full text-left font-serif font-bold text-base py-1"
              >
                Cronograma
              </button>
            </div>

            <a
              href={FORM_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileMenuOpen(false)}
              className="block w-full text-center bg-[#07244b] hover:bg-[#0c3366] text-white font-serif font-extrabold text-xs tracking-wider uppercase px-6 py-3 rounded-full transition shadow-sm"
            >
              QUERO ENTRAR
            </a>
          </div>
        )}
      </header>

      {/* ABA INÍCIO */}
      {activeTab === 'inicio' && (
        <>
          {/* HERO + CARROSSEL */}
          <section
            className="w-full bg-cover bg-center bg-no-repeat"
            style={{ backgroundImage: "url('/fundo-portal.png')" }}
          >
            <div className="max-w-6xl mx-auto px-6 pt-12 pb-16">
              <div className="text-center max-w-4xl mx-auto mb-10 space-y-3">
                <h1 className="font-serif italic font-bold text-4xl sm:text-5xl lg:text-[54px] leading-[1.1] tracking-tight text-white">
                  Boas vindas ao portal
                  <br className="hidden sm:block" /> oficial do #ClubeDoAndo
                </h1>
                <p className="text-sm sm:text-base text-white/90 font-medium pt-1">
                  Esse é o universo de Andrey Oliveira que reúne leitores em Aracaju/SE e no mundo
                </p>
              </div>

              <div className="relative">
                <div className="relative overflow-hidden bg-[#07244b]/60 border border-white/15 backdrop-blur-sm rounded-[32px] p-6 sm:p-10 shadow-2xl">
                  <style>{`
                    @keyframes slideProgress {
                      from { width: 0%; }
                      to { width: 100%; }
                    }
                  `}</style>
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
                    <div className="md:col-span-5 flex justify-center">
                      <div className="w-56 sm:w-64 h-80 sm:h-96 rounded-2xl overflow-hidden shadow-2xl border-2 border-white/20">
                        {!brokenImages[slide.id] ? (
                          <img
                            src={slide.coverSrc}
                            alt={slide.bookTitle}
                            onError={() =>
                              setBrokenImages((prev) => ({ ...prev, [slide.id]: true }))
                            }
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div
                            className={`w-full h-full bg-gradient-to-br ${slide.fallbackGradient} p-6 flex flex-col justify-between text-white`}
                          >
                            <span className="text-[11px] uppercase tracking-wider text-white/80">
                              {slide.clubName}
                            </span>
                            <div>
                              <p className="font-serif italic font-bold text-2xl leading-snug">
                                {slide.bookTitle}
                              </p>
                              <p className="text-xs text-white/80 mt-2">{slide.author}</p>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="md:col-span-7 space-y-5 text-center md:text-left">
                      <div className="space-y-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider bg-[#5ce1e6] text-[#07244b] px-3.5 py-1 rounded-full">
                          {slide.tag}
                        </span>
                        <p className="font-serif font-bold text-lg text-[#5ce1e6] pt-1">
                          {slide.clubName}
                        </p>
                        <h2 className="font-serif italic font-bold text-3xl sm:text-4xl text-white leading-tight">
                          {slide.title}
                        </h2>
                        <p className="text-sm font-medium text-white/80">
                          Livro: <strong className="text-white">{slide.bookTitle}</strong> • {slide.author}
                        </p>
                      </div>

                      <p className="text-sm sm:text-base text-white/85 leading-relaxed">
                        {slide.shortDesc}
                      </p>

                      <div className="flex flex-wrap justify-center md:justify-start gap-2">
                        {slide.highlights.map((item) => (
                          <span
                            key={item}
                            className="text-xs font-medium bg-white/10 border border-white/20 text-white px-3 py-1 rounded-full"
                          >
                            {item}
                          </span>
                        ))}
                      </div>

                      <div className="flex flex-wrap justify-center md:justify-start items-center gap-3 pt-2">
                        <button
                          onClick={() => setActiveMagazine(slide)}
                          className="inline-flex items-center gap-2 bg-[#5ce1e6] hover:bg-[#49cdd2] text-[#07244b] font-bold text-sm px-6 py-3 rounded-full transition shadow-sm"
                        >
                          <BookOpen className="w-4 h-4" />
                          Revista do Livro
                        </button>

                        {slide.maratonaUrl && (
                          <a
                            href={slide.maratonaUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-white font-bold text-sm px-6 py-3 rounded-full transition shadow-sm"
                          >
                            <Sparkles className="w-4 h-4" />
                            Maratona.app
                          </a>
                        )}

                        <button
                          type="button"
                          onClick={() => goToBookReviews(slide.bookTitle)}
                          className="inline-flex items-center gap-2 bg-white/15 hover:bg-white/25 text-white border border-white/40 font-bold text-sm px-6 py-3 rounded-full transition shadow-sm"
                        >
                          <MessageSquare className="w-4 h-4" />
                          Resenhas
                        </button>

                        <a
                          href={slide.instagramUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 bg-white hover:bg-blue-50 text-[#07244b] border border-white font-bold text-sm px-6 py-3 rounded-full transition shadow-sm"
                        >
                          {slide.isCatarse ? <Heart className="w-4 h-4" /> : <Instagram className="w-4 h-4" />}
                          {slide.instagramLabel}
                        </a>
                    </div>
                    </div>
                  </div>

                  {/* Barra de progresso de 5 segundos */}
                  <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-white/10">
                    <div
                      key={currentSlide}
                      className="h-full bg-[#5ce1e6]"
                      style={{ animation: 'slideProgress 5s linear forwards' }}
                    />
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6 px-2">
                  <div className="flex items-center gap-3">
                    {FEATURED_SLIDES.map((s, idx) => (
                      <button
                        key={s.id}
                        onClick={() => setCurrentSlide(idx)}
                        className={`w-3.5 h-3.5 rounded-full transition-all ${
                          currentSlide === idx ? 'bg-[#d8b48a] scale-125 shadow' : 'bg-[#d8b48a]/40 hover:bg-[#d8b48a]/75'
                        }`}
                      />
                    ))}
                    <span className="text-xs text-white/70 ml-2 font-medium">
                      {currentSlide + 1} / {FEATURED_SLIDES.length} — {slide.clubName}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      onClick={handlePrevSlide}
                      className="w-11 h-11 rounded-full border border-white/50 text-white hover:bg-white hover:text-[#07244b] flex items-center justify-center transition"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      onClick={handleNextSlide}
                      className="w-11 h-11 rounded-full border border-white/50 text-white hover:bg-white hover:text-[#07244b] flex items-center justify-center transition"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 4 QUADRADOS DOS CLUBES */}
          <section className="bg-[#07244b] border-b border-white/10 py-14">
            <div className="max-w-7xl mx-auto px-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {CLUB_CARDS.map((club) => (
                  <div
                    key={club.id}
                    id={club.id}
                    className={`flex flex-col rounded-3xl border p-5 scroll-mt-24 transition shadow-lg ${club.cardClass}`}
                  >
                    <div className="w-36 h-36 mx-auto rounded-full overflow-hidden mb-4 bg-white ring-2 ring-white/20 shadow-md shrink-0">
                      <SmartImage
                        src={club.image}
                        slug={club.id}
                        alt={club.name}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <h3 className="font-serif italic font-bold text-xl text-white mb-2">
                      {club.name}
                    </h3>
                    <p className="text-xs sm:text-sm text-white/85 leading-relaxed mb-5 flex-1">
                      {club.description}
                    </p>

                    {club.disabled ? (
                      <div
                        className={`w-full text-center text-xs sm:text-sm font-bold py-2.5 px-4 rounded-full mb-2.5 ${club.buttonClass}`}
                      >
                        {club.ctaLabel}
                      </div>
                    ) : (
                      <a
                        href={club.ctaUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`w-full text-center text-xs sm:text-sm font-bold py-2.5 px-4 rounded-full mb-2.5 transition ${club.buttonClass}`}
                      >
                        {club.ctaLabel}
                      </a>
                    )}

                    <button
                      type="button"
                      onClick={() => scrollToSection(club.catalogId)}
                      className="w-full text-center text-xs font-semibold py-2 px-4 rounded-full border border-white/25 text-white hover:bg-white/10 transition"
                    >
                      Veja o catálogo
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* #FAMÍLIADOANDO */}
          <section className="bg-white border-b border-slate-200 text-slate-900 py-14">
            <div className="max-w-7xl mx-auto px-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                <div className="lg:col-span-8 bg-slate-50 border border-slate-200/80 rounded-3xl p-5 sm:p-6 shadow-sm flex flex-col justify-between">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                    <div>
                      <p className="text-sm font-bold text-[#07244b]">Mais recentes cadastrados</p>
                      <p className="text-xs text-slate-500">
                        Clique em Carteirinha para conferir o perfil literário e os pontos de cada membro.
                      </p>
                    </div>
                    <span className="text-[11px] font-semibold bg-[#07244b]/10 text-[#07244b] px-3 py-1 rounded-full">
                      {allParticipants.length} membros
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3.5">
                    {[...allParticipants]
                      .reverse()
                      .slice(0, 5)
                      .map((p) => (
                        <div
                          key={p.id}
                          className="bg-white border border-slate-200 rounded-2xl p-3 shadow-sm flex flex-col items-center text-center hover:border-[#5ce1e6] transition"
                        >
                          <div className="w-full aspect-square rounded-xl overflow-hidden bg-[#07244b] text-[#5ce1e6] flex items-center justify-center mb-2.5 shadow-sm">
  <SmartImage
    src={p.photoUrl}
    slug={p.handle || p.name}
    alt={p.name}
    className="w-full h-full object-cover"
    fallback={
      <span className="font-serif italic font-bold text-3xl">
        {p.name?.charAt(0).toUpperCase()}
      </span>
    }
  />
</div>
                          <p className="font-bold text-xs text-[#07244b] leading-snug line-clamp-1 w-full">
                            {p.name}
                          </p>
                          <p className="text-[11px] text-slate-500 truncate w-full mb-2.5">
                            {p.handle}
                          </p>
                          <button
                            type="button"
                            onClick={() => handleRequestCardAccess(p)}
                            className="mt-auto w-full bg-[#07244b] hover:bg-[#0c3366] text-white text-[11px] font-semibold py-1.5 rounded-full transition"
                          >
                            Carteirinha
                          </button>
                        </div>
                      ))}
                  </div>
                </div>

                <div className="lg:col-span-4 flex flex-col justify-between bg-[#07244b] text-white rounded-3xl p-6 shadow-md">
                  <div className="space-y-3">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider bg-[#5ce1e6] text-[#07244b] px-2.5 py-0.5 rounded-full">
                      <Users className="w-3 h-3" /> Membros
                    </span>
                    <h2 className="font-serif italic font-bold text-2xl leading-snug">
                      #FamíliaDoAndo
                    </h2>
                    <p className="text-xs sm:text-sm text-white/90 leading-relaxed">
                      Aqui estão todos os membros cadastrados da comunidade do Ando. Ter o seu cadastro nos ajuda a manter a comunidade organizada, fortalecer os nossos clubes e conectar leitores que compartilham das mesmas paixões literárias.
                    </p>
                    <p className="text-xs text-white/80 leading-relaxed">
                      Todos os membros cadastrados conseguem acessar sua <strong>carteirinha oficial</strong> personalizada com as cores do seu clube principal!
                    </p>
                  </div>
                  <div className="space-y-2.5 pt-5">
                    <a
                      href={FORM_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block w-full text-center bg-[#5ce1e6] hover:bg-[#49cdd2] text-[#07244b] font-bold text-xs uppercase tracking-wider py-2.5 rounded-full transition shadow-sm"
                    >
                      Cadastre-se aqui
                    </a>
                    <button
                      type="button"
                      onClick={() => setActiveTab('participantes')}
                      className="block w-full bg-white/10 hover:bg-white/20 border border-white/25 text-white font-semibold text-xs py-2 rounded-full transition"
                    >
                      Ver todos os participantes
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* PRÓXIMOS EVENTOS */}
          <section className="bg-slate-50 border-b border-slate-200 text-slate-900 py-14">
            <div className="max-w-7xl mx-auto px-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                <div className="lg:col-span-4 flex flex-col justify-between bg-[#07244b] text-white rounded-3xl p-6 shadow-md">
                  <div className="space-y-3">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider bg-[#5ce1e6] text-[#07244b] px-2.5 py-0.5 rounded-full">
                      <Calendar className="w-3 h-3" /> Eventos
                    </span>
                    <h2 className="font-serif italic font-bold text-2xl leading-snug">
                      Agenda da Comunidade
                    </h2>
                    <p className="text-xs sm:text-sm text-white/90 leading-relaxed">
                      Acompanhar os eventos da comunidade é o melhor jeito de não perder nenhuma discussão de livro, sprint exclusivo do Catarse ou encontro especial em Aracaju e no Meet.
                    </p>
                    <p className="text-xs text-white/80 leading-relaxed">
                      Os cards ao lado são <strong>somente eventos</strong> e somem automaticamente assim que a data passa. Para ver também as lives da semana, acesse o cronograma completo!
                    </p>
                  </div>

                  <div className="space-y-2.5 pt-5">
                    <button
                      type="button"
                      onClick={() => setActiveTab('cronograma')}
                      className="block w-full text-center bg-[#5ce1e6] hover:bg-[#49cdd2] text-[#07244b] font-bold text-xs uppercase tracking-wider py-2.5 rounded-full transition shadow-sm"
                    >
                      Ver cronograma completo
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-8 bg-white border border-slate-200/80 rounded-3xl p-5 sm:p-6 shadow-sm flex flex-col justify-between min-w-0">
                  {(() => {
                    const upcomingEventos = Object.entries(SCHEDULE_JAN_2027)
                      .filter(([day]) => !isPastJan2027(day))
                      .sort(([a], [b]) => Number(a) - Number(b))
                      .flatMap(([day, events]) =>
                        events.filter((ev) => ev.type === 'evento').map((ev, idx) => ({ day, idx, ...ev }))
                      );

                    return (
                      <>
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                          <div>
                            <p className="text-sm font-bold text-[#07244b]">Próximos eventos</p>
                            <p className="text-xs text-slate-500">
                              Use as setas ao lado para ver todos os eventos do mês.
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] font-semibold bg-purple-100 text-purple-900 px-3 py-1 rounded-full mr-1">
                              {upcomingEventos.length}{' '}
                              {upcomingEventos.length === 1 ? 'evento' : 'eventos'}
                            </span>
                            <button
                              type="button"
                              onClick={() => scrollEventsShelf('left')}
                              aria-label="Evento anterior"
                              className="w-8 h-8 rounded-full border border-[#07244b]/30 text-[#07244b] hover:bg-[#07244b] hover:text-white flex items-center justify-center transition"
                            >
                              <ChevronLeft className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => scrollEventsShelf('right')}
                              aria-label="Próximo evento"
                              className="w-8 h-8 rounded-full border border-[#07244b]/30 text-[#07244b] hover:bg-[#07244b] hover:text-white flex items-center justify-center transition"
                            >
                              <ChevronRight className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        {upcomingEventos.length === 0 ? (
                          <div className="flex-1 flex flex-col items-center justify-center text-center py-10 px-4 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                            <Calendar className="w-6 h-6 text-[#07244b]/40 mb-2" />
                            <p className="text-sm font-semibold text-slate-600">
                              Todos os eventos de Janeiro já aconteceram.
                            </p>
                            <p className="text-xs text-slate-400 mt-1">
                              Em breve publicaremos a próxima agenda!
                            </p>
                          </div>
                        ) : (
                          <div ref={eventsShelfRef} className="flex gap-3.5 overflow-x-auto pb-2 scroll-smooth">
                            {upcomingEventos.map((item) => {
                              const imgKey = `ev-img-${item.day}-${item.idx}`;
                              return (
                                <div
                                  key={imgKey}
                                  className="w-40 sm:w-44 shrink-0 bg-slate-50 border border-slate-200 rounded-2xl p-3 shadow-sm flex flex-col items-center text-center hover:border-[#5ce1e6] transition"
                                >
                                  <span className="inline-block text-[10px] font-bold uppercase tracking-wider bg-purple-600 text-white px-2.5 py-0.5 rounded-full mb-2.5">
                                    {item.day} JAN
                                  </span>
                                  <div className="w-full aspect-[3/4] rounded-xl overflow-hidden bg-gradient-to-br from-purple-700 via-purple-600 to-[#07244b] text-white flex items-center justify-center mb-2.5 shadow-sm">
                                    {item.imageUrl && !brokenImages[imgKey] ? (
                                      <img
                                        src={item.imageUrl}
                                        alt={item.title}
                                        onError={() =>
                                          setBrokenImages((prev) => ({ ...prev, [imgKey]: true }))
                                        }
                                        className="w-full h-full object-cover"
                                      />
                                    ) : (
                                      <Calendar className="w-8 h-8 text-white/75" />
                                    )}
                                  </div>
                                  <p className="font-bold text-xs text-[#07244b] leading-snug line-clamp-2 w-full">
                                    {item.title}
                                  </p>
                                  {item.time && (
                                    <p className="text-[10px] text-slate-500 mt-1 line-clamp-1 w-full">
                                      {item.time}
                                    </p>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </>
                    );
                  })()}
                </div>
              </div>
            </div>
          </section>

          {/* LIVROS LIDOS COM O CLUBE (4 CATÁLOGOS SEPARADOS) */}
          <section className="bg-slate-100 text-slate-900 py-16">
            <div className="max-w-7xl mx-auto px-6 space-y-12">
              {CLUB_CATALOGS.map((catalog) => (
                <div key={catalog.id} id={catalog.id} className="scroll-mt-24">
                  <div className="mb-5">
                    <h2 className="text-2xl sm:text-3xl font-bold font-serif italic text-[#07244b] tracking-tight">
                      Livros lidos com o {catalog.clubName}
                    </h2>
                    <p className="text-sm text-slate-600 mt-1">
                      Veja o que já lemos neste clube, do mais recente ao primeiro livro.
                    </p>
                  </div>

                  <div className="flex gap-5 overflow-x-auto pb-4 scroll-smooth">
                    {catalog.books.map((book, idx) => (
                      <button
                        key={`${catalog.id}-${idx}`}
                        type="button"
                        onClick={() => setActiveCatalogBook(findBookMeta(book.title))}
                        className="w-40 sm:w-44 shrink-0 flex flex-col text-left group cursor-pointer"
                      >
                        {book.cover ? (
                          <img
                            src={book.cover}
                            alt={book.title}
                            className="w-full h-60 object-cover rounded-lg shadow-md group-hover:scale-[1.02] transition-transform"
                          />
                        ) : (
                          <div className="w-full h-60 rounded-lg shadow-md bg-gradient-to-br from-[#07244b] via-blue-900 to-slate-900 text-white p-4 flex flex-col justify-between group-hover:scale-[1.02] transition-transform">
                            <span className="text-[10px] uppercase tracking-wider text-white/75">
                              {catalog.clubName}
                            </span>
                            <div>
                              <p className="font-serif italic font-bold text-base leading-snug">
                                {book.title}
                              </p>
                              <p className="text-[11px] text-white/80 mt-1">{book.author}</p>
                            </div>
                          </div>
                        )}
                        <div className="h-1 bg-[#07244b] w-full mt-2 rounded-full" />
                        <p className="font-bold text-xs text-slate-900 mt-2 leading-snug line-clamp-2 group-hover:text-[#07244b]">
                          {book.title}
                        </p>
                        <p className="text-[11px] text-slate-600 mt-0.5">{book.month}</p>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* MURAL DE CONVERSAS (ANTES DA ROTA DA OFENSIVA) */}
          <section className="bg-slate-50 border-t border-b border-slate-200 text-slate-900 py-12">
            <div className="max-w-7xl mx-auto px-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                <div className="lg:col-span-3 flex flex-col justify-between bg-[#07244b] text-white rounded-3xl p-5 shadow-md">
                  <div className="space-y-2.5">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider bg-[#5ce1e6] text-[#07244b] px-2.5 py-0.5 rounded-full">
                      <MessageSquare className="w-3 h-3" /> Comunidade
                    </span>
                    <h2 className="font-serif italic font-bold text-xl leading-snug">
                      Mural de Conversas
                    </h2>
                    <p className="text-xs text-white/85 leading-relaxed">
                      Pesquise seu usuário cadastrado para publicar teorias ou cadastrar a <strong>resenha</strong> de um livro lido (<strong>+30 pts</strong> por resenha!).
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('comunidade')}
                    className="mt-4 w-full bg-[#5ce1e6] hover:bg-[#49cdd2] text-[#07244b] font-bold text-xs py-2 rounded-full transition"
                  >
                    Ver todos os comentários
                  </button>
                </div>

                <form
                  onSubmit={handleCreatePost}
                  className="lg:col-span-4 bg-white border border-slate-200 rounded-3xl p-4 shadow-sm flex flex-col justify-between space-y-2.5"
                >
                  <div className="space-y-2">
                    <p className="text-xs font-bold text-[#07244b]">Publicar como membro cadastrado</p>
                    {!selectedCommentMember ? (

                     <div ref={commentMemberDropdownRef} className="relative">
                        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={commentMemberSearch}
                          onFocus={() => setCommentMemberDropdownOpen(true)}
                          onChange={(e) => {
                            setCommentMemberSearch(e.target.value);
                            setCommentMemberDropdownOpen(true);
                          }}
                          placeholder="Pesquisar seu nome ou @..."
                          className="w-full border border-slate-200 rounded-xl pl-8 pr-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#07244b]"
                        />
                        {commentMemberDropdownOpen && commentMemberSearch.trim() && (
                          <div
                            role="listbox"
                            className="absolute left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-xl max-h-40 overflow-y-auto z-30 divide-y divide-slate-100"
                          >
                            {filteredCommentParticipants.map((p) => (
                              <button
                                key={p.id}
                                type="button"
                                onClick={() => {
                                  setPendingCommentMember(p);
                                  setCommentPasswordInput('');
                                  setCommentPasswordError('');
                                  setCommentMemberDropdownOpen(false);
                                }}
                                className="w-full flex items-center gap-2 p-2 hover:bg-blue-50 text-left text-xs"
                              >
                                <div className="w-6 h-6 rounded-full bg-[#07244b] text-[#5ce1e6] flex items-center justify-center shrink-0 overflow-hidden">
                                  {p.photoUrl ? (
                                    <img src={p.photoUrl} alt={p.name} className="w-full h-full object-cover" />
                                  ) : (
                                    p.name.charAt(0).toUpperCase()
                                  )}
                                </div>
                                <span className="font-bold truncate">{p.name}</span>
                                <span className="text-slate-400 truncate">{p.handle}</span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div> 
                    ) : (
                      <div className="flex items-center justify-between bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5">
                        <span className="text-xs font-bold text-[#07244b] truncate">
                          {selectedCommentMember.name} ({selectedCommentMember.handle})
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedCommentMember(null);
                            setVerifiedCommentMemberId(null);
                            setSelectedReviewBook('');
                          }}
                          className="text-xs font-semibold text-rose-600 hover:underline"
                        >
                          Trocar
                        </button>
                      </div>
                    )}

                    <textarea
                      rows="3"
                      required
                      value={newPostText}
                      onChange={(e) => setNewPostText(e.target.value)}
                      placeholder="Escreva seu comentário ou resenha..."
                      className="w-full resize-none border border-slate-200 rounded-xl p-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#07244b]"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <label className="flex items-center gap-1.5 text-[11px] font-medium text-slate-600 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={newPostSpoiler}
                        onChange={(e) => setNewPostSpoiler(e.target.checked)}
                        className="rounded text-[#07244b]"
                      />
                      Spoiler
                    </label>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1 bg-[#07244b] hover:bg-[#0c3366] text-white text-xs font-semibold px-4 py-1.5 rounded-full transition"
                    >
                      <Plus className="w-3.5 h-3.5" /> Publicar
                    </button>
                  </div>
                </form>

                <div className="lg:col-span-5 bg-white border border-slate-200 rounded-3xl p-4 shadow-sm flex flex-col">
                  <div className="flex items-center justify-between mb-2.5">
                    <p className="text-xs font-bold text-[#07244b]">Mais recentes</p>
                    <span className="text-[11px] text-slate-400 font-medium">{posts.length}</span>
                  </div>
                  {posts.length === 0 ? (
                    <div className="flex-1 flex flex-col items-center justify-center text-center py-6 px-3 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                      <MessageSquare className="w-5 h-5 text-[#07244b]/40 mb-1.5" />
                      <p className="text-xs font-semibold text-slate-600">Ainda não há comentários.</p>
                    </div>
                  ) : (
                    <div className="space-y-2.5 overflow-y-auto max-h-56 pr-1">
                      {posts.slice(0, 3).map((post) => (
                        <div key={post.id} className="bg-slate-50 border border-slate-100 rounded-2xl p-3">
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="font-semibold text-xs text-slate-900 truncate">
                              {post.author}{' '}
                              <span className="font-normal text-slate-500">• {formatTimeAgo(post.createdAt)}</span>
                            </span>
                            {post.isReview && (
                              <span className="text-[10px] font-bold bg-purple-100 text-purple-800 px-2 py-0.5 rounded-full shrink-0">
                                Resenha (+30)
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-700 line-clamp-2">{post.content}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* CAIXA AZUL SABADANDO */}
<section className="bg-[#07244b] border-b border-white/10 py-10">
  <div className="max-w-7xl mx-auto px-6">
    <div className="bg-gradient-to-r from-[#0c3a75] via-[#0a2f60] to-[#07244b] border border-[#5ce1e6]/40 rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
      <div className="space-y-2 max-w-2xl text-center md:text-left">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider bg-[#5ce1e6] text-[#07244b] px-3 py-1 rounded-full">
          <Sparkles className="w-3.5 h-3.5" /> Maratona Mensal em Live
        </span>
        <h2 className="font-serif italic font-bold text-2xl sm:text-3xl text-white">
          SabadANDO: 12 horas de leitura coletiva
        </h2>
        <p className="text-xs sm:text-sm text-white/85 leading-relaxed">
          No dia <strong>16/01</strong>, temos o nosso primeiro SabadANDO do ano na Twitch e Kick com a leitura de <strong>Sol de Limão</strong>. Venha passar o sábado lendo e conversando com a comunidade!
        </p>
      </div>
      <button
        type="button"
        onClick={() => setActiveTab('sabadando')}
        className="shrink-0 bg-[#5ce1e6] hover:bg-[#49cdd2] text-[#07244b] font-bold text-sm px-6 py-3 rounded-full transition shadow-sm"
      >
        Ver página do SabadANDO
      </button>
    </div>
  </div>
</section>
          
          {/* ROTA DA OFENSIVA (3 MESES + REGRAS COMPLETAS) */}
          <section id="rota-da-ofensiva" className="bg-white text-slate-900 py-16 scroll-mt-20">
            <div className="max-w-7xl mx-auto px-6 space-y-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                <div className="lg:col-span-7 space-y-4">
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider bg-blue-50 text-blue-700 px-3 py-1 rounded-full">
                    <Flame className="w-3.5 h-3.5 text-blue-600" /> Desafio 2027
                  </div>
                  <h2 className="text-3xl font-bold font-serif italic text-[#07244b] tracking-tight">
                    Rota da Ofensiva 2027
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Assistiu à live, comentou na comunidade ou abriu o site para acompanhar os clubes? Pesquise seu nome, digite sua senha para desbloquear sua <strong>Rota da Ofensiva</strong> e ganhe <strong>+10 pontos</strong>!
                  </p>
                  {renderStreakSearchBox()}
                </div>

                {renderStreakRulesCard()}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {getVisibleMonths2027().map((month) => (
                  <div key={month.name} className="bg-slate-50 border border-slate-200 rounded-3xl p-5 shadow-sm">
                    <h3 className="font-serif italic font-bold text-lg text-[#07244b] mb-3">{month.name}</h3>
                    <div className="grid grid-cols-7 gap-1.5 text-center text-[10px] font-bold text-slate-400 mb-2">
                      {WEEKDAYS.map((wd) => <div key={wd}>{wd}</div>)}
                    </div>
                    <div className="grid grid-cols-7 gap-1.5">
                      {Array.from({ length: month.startWeekday }).map((_, i) => <div key={i} className="h-9" />)}
                      {Array.from({ length: month.days }).map((_, i) => {
                        const day = i + 1;
                        const dateKey = getDateKey(2027, month.monthIndex, day);
                        const isChecked = checkedDates2027.includes(dateKey);
                        const status = getDayStatus2027(month.monthIndex, day);
                        let btnStyle = 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed';
                        if (isChecked) btnStyle = 'bg-blue-600 text-white border-blue-700 shadow-sm cursor-default';
                        else if (status === 'today') btnStyle = 'bg-[#5ce1e6] text-[#07244b] border-[#07244b] font-extrabold hover:bg-[#49cdd2] cursor-pointer';
                        else if (status === 'past') btnStyle = 'bg-red-500 text-white border-red-600 cursor-not-allowed';
                        return (
                          <button
                            key={day}
                            type="button"
                            onClick={() => handleMarkStreakDay(month.monthIndex, day)}
                            className={`h-9 rounded-lg border text-xs font-semibold transition flex items-center justify-center ${btnStyle}`}
                          >
                            {day}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* SOBRE O ANDREY OLIVEIRA */}
          <section className="bg-slate-50 border-t border-slate-200 text-slate-900 py-14">
            <div className="max-w-5xl mx-auto px-6">
              <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col md:flex-row items-center gap-6">
                <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-3xl overflow-hidden bg-[#07244b] text-[#5ce1e6] shrink-0 shadow-md flex items-center justify-center">
                  <img
                    src="/foto-andrey.jpg"
                    alt="Andrey Oliveira"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="space-y-2.5 text-center md:text-left">
                  <span className="inline-block text-[10px] font-bold uppercase tracking-widest bg-[#5ce1e6]/40 text-[#07244b] px-3 py-1 rounded-full">
                    Sobre o criador
                  </span>
                  <h2 className="font-serif italic font-bold text-2xl sm:text-3xl text-[#07244b]">
                    Sobre o Andrey Oliveira
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                    Olá, Sou Andrey Oliveira! Sou licenciado em Letras Vernáculas pela Universidade Federal de Sergipe, atuando como professor de português e literatura. Além disso, sou bacharel em Direito, pela Universidade Tiradentes, tendo como ofício principal a advocacia e o serviço público. Comecei como produtor de conteúdo literário há 6 anos, hoje usando do Instagram e da Twitch como minhas principais redes de fomento a literatura. Antes era um hobbie, afinal ler é minha grande paixão e falar sobre livros faz de mim quem sou, no entanto com o tempo construí uma comunidade e transformou-se em trabalho. Tenho zelo e comprometimento com a literatura, pois enriqueceram a pessoa que sou e o adulto que venho me formando. Organizo eventos presenciais em Aracaju/SE e virtuais a partir das redes sociais para todos que fazem parte de nossa família.
                  </p>
                </div>
              </div>
            </div>
          </section>
        </>
      )}

      {/* OUTRAS ABAS */}
      {activeTab !== 'inicio' && (
        <div
          className="w-full min-h-[calc(100vh-5rem)] bg-cover bg-center bg-no-repeat bg-fixed"
          style={{ backgroundImage: "url('/fundo-portal.png')" }}
        >
          <main className={`mx-auto px-4 sm:px-6 py-10 pb-20 ${activeTab === 'cronograma' ? 'max-w-7xl' : 'max-w-5xl'}`}>
            {/* ABA COMUNIDADE / MURAL DE CONVERSAS */}
            {activeTab === 'comunidade' && (
              <div className="max-w-2xl mx-auto space-y-6">
                <form onSubmit={handleCreatePost} className="bg-white/95 backdrop-blur-sm text-slate-900 rounded-3xl p-5 shadow-xl space-y-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-[#07244b]">
                      Pesquise seu usuário de membro cadastrado
                    </label>
                   {!selectedCommentMember ? (
                      <div ref={communityCommentMemberDropdownRef} className="relative">
                        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={commentMemberSearch}
                          onChange={(e) => {
                            setCommentMemberSearch(e.target.value);
                            setCommentMemberDropdownOpen(true);
                          }}
                          onFocus={() => setCommentMemberDropdownOpen(true)}
                          placeholder="Digite seu nome ou @..."
                          className="w-full border border-slate-200 rounded-2xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#07244b]"
                        />
                        {commentMemberDropdownOpen && commentMemberSearch.trim() && (
                          <div className="absolute left-0 right-0 mt-1.5 bg-white border border-slate-200 rounded-2xl shadow-xl max-h-52 overflow-y-auto z-30 divide-y divide-slate-100">
                            {filteredCommentParticipants.length === 0 ? (
                              <p className="p-3 text-xs text-slate-500 text-center">Nenhum membro encontrado.</p>
                            ) : (
                              filteredCommentParticipants.map((p) => (
                                <button
                                  key={p.id}
                                  type="button"
                                  onClick={() => {
                                    setPendingCommentMember(p);
                                    setCommentPasswordInput('');
                                    setCommentPasswordError('');
                                    setCommentMemberDropdownOpen(false);
                                  }}
                                  className="w-full flex items-center gap-3 p-3 hover:bg-blue-50 text-left transition"
                                >
                                  <div className="w-9 h-9 rounded-full overflow-hidden bg-[#07244b] text-[#5ce1e6] flex items-center justify-center shrink-0">
                                    {p.photoUrl ? (
                                      <img src={p.photoUrl} alt={p.name} className="w-full h-full object-cover" />
                                    ) : (
                                      p.name.charAt(0).toUpperCase()
                                    )}
                                  </div>
                                  <div>
                                    <p className="font-bold text-sm text-[#07244b]">{p.name}</p>
                                    <p className="text-xs text-slate-500">{p.handle}</p>
                                  </div>
                                </button>
                              ))
                            )}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="flex items-center justify-between bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full overflow-hidden bg-[#07244b] text-[#5ce1e6] flex items-center justify-center shrink-0">
                            {selectedCommentMember.photoUrl ? (
                              <img src={selectedCommentMember.photoUrl} alt={selectedCommentMember.name} className="w-full h-full object-cover" />
                            ) : (
                              selectedCommentMember.name.charAt(0).toUpperCase()
                            )}
                          </div>
                          <div>
                            <p className="text-xs font-bold text-[#07244b]">{selectedCommentMember.name}</p>
                            <p className="text-[11px] text-slate-500">{selectedCommentMember.handle}</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedCommentMember(null);
                            setSelectedReviewBook('');
                          }}
                          className="text-xs font-semibold text-rose-600 hover:underline"
                        >
                          Trocar
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Opção de Cadastrar Resenha */}
                  <div className="bg-purple-50 border border-purple-200 rounded-2xl p-3.5 space-y-3">
                    <label className="flex items-center gap-2 text-xs font-bold text-purple-900 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isBookReview}
                        onChange={(e) => {
                          setIsBookReview(e.target.checked);
                          if (!e.target.checked) {
                            setSelectedReviewBook('');
                            setReviewBookSearch('');
                          }
                        }}
                        className="rounded text-purple-700"
                      />
                      Cadastrar resenha de livro lido (+30 pontos • máx. 2 por semana)
                    </label>

                    {isBookReview && (() => {
                      const reviewsThisWeek = getMemberReviewsThisWeekCount(selectedCommentMember);
                      const reachedWeeklyLimit = selectedCommentMember && reviewsThisWeek >= 2;
                      const term = reviewBookSearch.trim().toLowerCase();

                      const clubBooks = selectedReviewClub
                        ? availableReviewBooks.filter((b) => b.club === selectedReviewClub)
                        : [];

                      const filteredBooks = term
                        ? clubBooks.filter((b) => b.title.toLowerCase().includes(term))
                        : clubBooks;

                      const visibleBooks = filteredBooks.slice(0, reviewBooksLimit);

                      return (
                        <div className="space-y-3">
                          {reachedWeeklyLimit && (
                            <div className="bg-amber-100 border border-amber-300 text-amber-900 rounded-xl p-2.5 text-xs font-semibold">
                              Você já publicou 2 resenhas nesta semana (domingo a sábado). Volte no próximo domingo para publicar mais!
                            </div>
                          )}

                          <p className="text-[11px] text-purple-800 font-semibold">
                            1. Clique na foto do clube onde você vai deixar a resenha:
                          </p>

                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                            {CLUB_FILTERS.map((club) => {
                              const isClubSelected = selectedReviewClub === club.id;
                              return (
                                <button
                                  key={club.id}
                                  type="button"
                                  onClick={() => {
                                    setSelectedReviewClub(club.id);
                                    setSelectedReviewBook('');
                                    setReviewBookSearch('');
                                    setReviewBooksLimit(4);
                                  }}
                                  className={`rounded-2xl p-2.5 border-2 flex flex-col items-center gap-1.5 transition ${
                                    isClubSelected
                                      ? 'bg-purple-600 text-white border-purple-800 shadow-md'
                                      : 'bg-white text-[#07244b] border-purple-200 hover:border-purple-400'
                                  }`}
                                >
                                  <div className="w-14 h-14 rounded-full overflow-hidden bg-[#07244b] ring-2 ring-white/50 shrink-0">
                                    <img
                                      src={club.logo}
                                      alt={club.name}
                                      className="w-full h-full object-cover"
                                    />
                                  </div>
                                  <span className="text-[11px] font-bold text-center leading-tight">
                                    {club.name}
                                  </span>
                                </button>
                              );
                            })}
                          </div>

                          {selectedReviewClub && (
                            <div className="space-y-2.5 pt-1">
                              <div className="flex items-center justify-between gap-2">
                                <p className="text-[11px] text-purple-900 font-bold">
                                  2. Escolha o livro ({selectedReviewClub}):
                                </p>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedReviewClub('');
                                    setSelectedReviewBook('');
                                    setReviewBooksLimit(4);
                                  }}
                                  className="text-[11px] font-semibold text-purple-700 hover:underline"
                                >
                                  Trocar clube
                                </button>
                              </div>

                              <div className="relative">
                                <Search className="w-3.5 h-3.5 text-purple-400 absolute left-3 top-1/2 -translate-y-1/2" />
                                <input
                                  type="text"
                                  value={reviewBookSearch}
                                  onChange={(e) => {
                                    setReviewBookSearch(e.target.value);
                                    setReviewBooksLimit(4);
                                  }}
                                  placeholder="Pesquisar livro deste clube..."
                                  className="w-full bg-white border border-purple-200 rounded-xl pl-8 pr-8 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-purple-600"
                                />
                                {reviewBookSearch && (
                                  <button
                                    type="button"
                                    onClick={() => setReviewBookSearch('')}
                                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                                    aria-label="Limpar busca"
                                  >
                                    <X className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>

                              {visibleBooks.length === 0 ? (
                                <div className="bg-white border border-dashed border-purple-300 rounded-xl p-4 text-center text-xs text-purple-900 font-semibold">
                                  Nenhum livro encontrado neste clube com esse termo.
                                </div>
                              ) : (
                                <>
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                    {visibleBooks.map((book) => {
                                      const alreadyReviewed = hasMemberReviewedBook(selectedCommentMember, book.title);
                                      const isSelected = selectedReviewBook === book.title;
                                      const isDisabled = alreadyReviewed || reachedWeeklyLimit;
                                      return (
                                        <button
                                          key={book.title}
                                          type="button"
                                          disabled={isDisabled}
                                          onClick={() => setSelectedReviewBook(book.title)}
                                          className={`text-left px-3 py-2 rounded-xl border text-xs transition ${
                                            isDisabled
                                              ? 'bg-slate-200 text-slate-400 border-slate-300 cursor-not-allowed'
                                              : isSelected
                                              ? 'bg-purple-600 text-white border-purple-700 font-bold shadow-sm'
                                              : 'bg-white text-slate-800 border-purple-200 hover:border-purple-500'
                                          }`}
                                        >
                                          <p className="truncate font-semibold">{book.title}</p>
                                          <p
                                            className={`text-[10px] truncate ${
                                              isDisabled
                                                ? 'text-slate-400'
                                                : isSelected
                                                ? 'text-purple-100'
                                                : 'text-slate-500'
                                            }`}
                                          >
                                            {alreadyReviewed
                                              ? 'Resenha já publicada ✓'
                                              : reachedWeeklyLimit
                                              ? 'Limite semanal atingido'
                                              : book.club}
                                          </p>
                                        </button>
                                      );
                                    })}
                                  </div>

                                  {filteredBooks.length > reviewBooksLimit && (
                                    <div className="pt-1 flex items-center justify-between gap-2">
                                      <span className="text-[11px] text-purple-800 font-medium">
                                        Mostrando {visibleBooks.length} de {filteredBooks.length}
                                      </span>
                                      <button
                                        type="button"
                                        onClick={() => setReviewBooksLimit((prev) => prev + 4)}
                                        className="bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold px-4 py-1.5 rounded-full transition"
                                      >
                                        Ver mais (+4)
                                      </button>
                                    </div>
                                  )}
                                </>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })()}
                  </div>

                  <textarea
                    rows="3"
                    required
                    value={newPostText}
                    onChange={(e) => setNewPostText(e.target.value)}
                    placeholder={
                      isBookReview
                        ? 'Escreva sua resenha completa do livro selecionado...'
                        : 'Compartilhe uma teoria, citação ou reação...'
                    }
                    className="w-full resize-none border border-slate-200 rounded-2xl p-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#07244b]"
                  />

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <label className="flex items-center gap-2 text-xs font-medium text-slate-600 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={newPostSpoiler}
                        onChange={(e) => setNewPostSpoiler(e.target.checked)}
                        className="rounded text-[#07244b]"
                      />
                      Contém spoiler
                    </label>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 bg-[#07244b] hover:bg-[#0c3366] text-white text-sm font-semibold px-5 py-2 rounded-full transition"
                    >
                      <Plus className="w-4 h-4" /> Publicar
                    </button>
                  </div>
                </form>

               {/* Feed */}
                <div className="space-y-4">
                  {posts.slice(0, postsVisibleCount).map((post) => {
                    const isHidden = post.spoiler && !revealedSpoilers[post.id];
                   return (
                      <div
                        key={post.id}
                        id={`post-${post.id}`}
                        className={`bg-white/95 backdrop-blur-sm text-slate-900 rounded-3xl p-5 shadow-xl transition-all duration-300 ${
                          highlightedPostId === post.id
                            ? 'ring-4 ring-[#5ce1e6] scale-[1.01]'
                            : ''
                        }`}
                      >
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-blue-100 text-[#07244b] font-bold flex items-center justify-center overflow-hidden">
                              <SmartImage
                                src={post.photoUrl}
                                slug={post.handle || post.author}
                                alt={post.author}
                                className="w-full h-full object-cover"
                                fallback={post.avatar}
                              />
                            </div>
                            <div>
                              <p className="font-semibold text-sm">{post.author}</p>
                              <p className="text-xs text-slate-500">
                                {post.handle} • {formatTimeAgo(post.createdAt)}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            {post.isReview && (
                              <span className="text-[11px] font-bold bg-purple-100 text-purple-800 border border-purple-200 px-2.5 py-0.5 rounded-full">
                                Resenha: {post.reviewBook} (+30)
                              </span>
                            )}
                            {post.spoiler && (
                              <span className="text-[11px] font-semibold bg-rose-50 text-rose-700 border border-rose-200 px-2.5 py-0.5 rounded-full">
                                Spoiler
                              </span>
                            )}
                            <button
                              onClick={() => {
                                setDeleteTarget({ type: 'post', post });
                                setAdminPasswordInput('');
                                setAdminPasswordError('');
                              }}
                              title="Apagar comentário (Admin)"
                              className="p-1.5 rounded-full text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                       </div>

                        {post.isReview && post.reviewBook && (() => {
                          const meta = findBookMeta(post.reviewBook);
                          return (
                            <div className="mb-3 flex items-center gap-3 bg-purple-50 border border-purple-200 rounded-2xl p-2.5">
                              {meta.cover && (
                                <img
                                  src={meta.cover}
                                  alt={post.reviewBook}
                                  className="w-12 h-16 object-cover rounded-lg shadow-sm shrink-0"
                                />
                              )}
                              <div className="min-w-0">
                                <p className="text-[10px] font-bold uppercase tracking-wider text-purple-700">
                                  Resenha do livro {meta.month ? `• ${meta.month}` : ''}
                                </p>
                                <p className="font-serif italic font-bold text-sm text-[#07244b] truncate">
                                  {post.reviewBook}
                                </p>
                                {meta.author && (
                                  <p className="text-[11px] text-slate-500 truncate">{meta.author}</p>
                                )}
                              </div>
                            </div>
                          );
                        })()}

                        {isHidden ? (
                          <div className="bg-slate-100 rounded-2xl p-4 text-center">
                            <button
                              onClick={() => setRevealedSpoilers({ ...revealedSpoilers, [post.id]: true })}
                              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#07244b]"
                            >
                              <Eye className="w-3.5 h-3.5" /> Revelar spoiler
                            </button>
                          </div>
                        ) : (
                          <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">{post.content}</p>
                        )}

                        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                          <button
                            type="button"
                            onClick={() => {
                              setReplyingTo(replyingTo === post.id ? null : post.id);
                              setSelectedReplyMember(null);
                              setVerifiedReplyMemberId(null);
                              setReplyMemberSearch('');
                              setReplyText('');
                              setReplySpoiler(false);
                            }}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#07244b] hover:bg-blue-50 px-3 py-1.5 rounded-full transition"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                            {replyingTo === post.id ? 'Cancelar resposta' : 'Responder'}
                          </button>
                        </div>

                        {replyingTo === post.id && (
                          <form onSubmit={(e) => handleReplySubmit(e, post.id)} className="mt-3 bg-slate-50 border border-slate-200 rounded-2xl p-3.5 space-y-2.5">
                            {!selectedReplyMember ? (
                             <div ref={replyMemberDropdownRef} className="relative">
                                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                                <input
                                  type="text"
                                  value={replyMemberSearch}
                                  onFocus={() => setReplyMemberDropdownOpen(true)}
                                  onChange={(e) => {
                                    setReplyMemberSearch(e.target.value);
                                    setReplyMemberDropdownOpen(true);
                                  }}
                                  placeholder="Pesquisar seu nome ou @..."
                                  className="w-full bg-white border border-slate-200 rounded-xl pl-8 pr-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#07244b]"
                                />
                                {replyMemberDropdownOpen && replyMemberSearch.trim() && (
                                  <div
                                    role="listbox"
                                    className="absolute left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-xl max-h-40 overflow-y-auto z-30 divide-y divide-slate-100"
                                  >
                                    {filteredReplyParticipants.map((p) => (
                                      <button
                                        key={p.id}
                                        type="button"
                                        onClick={() => {
                                          setPendingReplyMember(p);
                                          setReplyPasswordInput('');
                                          setReplyPasswordError('');
                                          setReplyMemberDropdownOpen(false);
                                        }}
                                        className="w-full flex items-center gap-2 p-2 hover:bg-blue-50 text-left text-xs"
                                      >
                                        <span className="font-bold">{p.name}</span>
                                        <span className="text-slate-400">{p.handle}</span>
                                      </button>
                                    ))}
                                  </div>
                                )}
                              </div>
                            ) : (
                              <div className="flex items-center justify-between bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs">
                                <span className="font-bold text-[#07244b]">
                                  {selectedReplyMember.name} ({selectedReplyMember.handle})
                                </span>
                               <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedReplyMember(null);
                                    setVerifiedReplyMemberId(null);
                                  }}
                                  className="text-rose-600 font-semibold"
                                >
                                  Trocar
                                </button>
                              </div>
                            )}

                            <textarea
                              rows="2"
                              required
                              value={replyText}
                              onChange={(e) => setReplyText(e.target.value)}
                              placeholder={`Responder a ${post.author}...`}
                              className="w-full bg-white resize-none border border-slate-200 rounded-xl p-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#07244b]"
                            />
                            <div className="flex items-center justify-between">
                              <label className="flex items-center gap-1.5 text-[11px] font-medium text-slate-600 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={replySpoiler}
                                  onChange={(e) => setReplySpoiler(e.target.checked)}
                                  className="rounded text-[#07244b]"
                                />
                                Contém spoiler
                              </label>
                              <button
                                type="submit"
                                className="inline-flex items-center gap-1 bg-[#07244b] hover:bg-[#0c3366] text-white text-xs font-semibold px-4 py-1.5 rounded-full transition"
                              >
                                <Plus className="w-3.5 h-3.5" /> Publicar resposta
                              </button>
                            </div>
                          </form>
                        )}

                        {post.replies?.length > 0 && (
                          <div className="mt-4 pl-4 border-l-2 border-[#5ce1e6] space-y-3">
                            {post.replies.map((reply) => (
                              <div key={reply.id} className="bg-slate-50 rounded-2xl p-3.5">
                                <div className="flex items-center justify-between mb-1.5">
                                  <div className="flex items-center gap-2">
                                    <div className="w-7 h-7 rounded-full bg-[#07244b] text-white text-xs font-bold flex items-center justify-center overflow-hidden">
                                      <SmartImage
                                        src={reply.photoUrl}
                                        slug={reply.handle || reply.author}
                                        alt={reply.author}
                                        className="w-full h-full object-cover"
                                        fallback={reply.avatar}
                                      />
                                    </div>
                                    <div>
                                      <p className="font-semibold text-xs text-slate-900">{reply.author}</p>
                                      <p className="text-[11px] text-slate-500">
                                        {reply.handle} • {formatTimeAgo(reply.createdAt)}
                                      </p>
                                    </div>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setDeleteTarget({ type: 'reply', post, reply });
                                      setAdminPasswordInput('');
                                      setAdminPasswordError('');
                                    }}
                                    title="Apagar resposta (Admin)"
                                    className="p-1.5 rounded-full text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                                <p className="text-xs text-slate-700 leading-relaxed">{reply.content}</p>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {posts.length > 10 && (
                    <div className="pt-2 flex flex-col items-center gap-2">
                      <p className="text-xs font-semibold text-white/90">
                        Mostrando {Math.min(postsVisibleCount, posts.length)} de {posts.length}
                      </p>
                      {postsVisibleCount < posts.length && (
                        <button
                          type="button"
                          onClick={() => setPostsVisibleCount((prev) => prev + 10)}
                          className="bg-white hover:bg-blue-50 text-[#07244b] font-bold text-xs px-6 py-2.5 rounded-full shadow-lg transition"
                        >
                          Ver mais (+10)
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}

           {/* ABA RESENHAS */}
            {activeTab === 'resenhas' && (() => {
              const filteredReviewBooks = selectedReviewClubFilter
                ? reviewsByBook.filter((b) => b.club === selectedReviewClubFilter)
                : reviewsByBook;

              const sortedReviewBooks = [...filteredReviewBooks].sort((a, b) => {
                if (a.title === focusedReviewBook) return -1;
                if (b.title === focusedReviewBook) return 1;
                return parseBookMonthSortValue(b.month) - parseBookMonthSortValue(a.month);
              });

              return (
                <div className="space-y-6">
                  <div className="bg-white/95 backdrop-blur-sm text-[#07244b] rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider bg-[#5ce1e6]/40 text-[#07244b] px-3 py-1 rounded-full mb-2">
                        <BookOpen className="w-3.5 h-3.5" /> Resenhas da Comunidade
                      </span>
                      <h2 className="font-serif italic font-bold text-2xl sm:text-3xl">
                        Leia as resenhas dos membros da Comunidade do Ando
                      </h2>
                      <p className="text-slate-600 text-sm mt-1">
                        Os livros aparecem aqui automaticamente assim que a primeira resenha é publicada, sempre com os mais recentes no topo. Deslize os balões para o lado para ler todas!
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setActiveTab('comunidade')}
                      className="shrink-0 bg-[#07244b] hover:bg-[#0c3366] text-white font-semibold text-xs sm:text-sm px-5 py-2.5 rounded-full transition"
                    >
                      + Publicar resenha
                    </button>
                  </div>

                  {/* Filtros por clube (igual à aba Participantes) */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {CLUB_FILTERS.map((club) => {
                      const isSelected = selectedReviewClubFilter === club.id;
                      return (
                        <button
                          key={club.id}
                          type="button"
                          onClick={() =>
                            setSelectedReviewClubFilter(isSelected ? null : club.id)
                          }
                          className={`bg-white/95 rounded-2xl p-4 shadow-lg flex flex-col items-center gap-2.5 transition border-2 ${
                            isSelected
                              ? 'border-[#5ce1e6] ring-4 ring-[#5ce1e6]/30'
                              : 'border-transparent'
                          }`}
                        >
                          <div className="w-20 h-20 rounded-full overflow-hidden bg-[#07244b] text-[#5ce1e6] flex items-center justify-center">
                            <img
                              src={club.logo}
                              alt={club.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <span className="text-sm font-serif italic font-bold text-[#07244b] text-center">
                            {club.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center justify-between px-1">
                    <p className="text-xs font-semibold text-white/90">
                      {selectedReviewClubFilter
                        ? `Mostrando resenhas de: ${selectedReviewClubFilter} (${sortedReviewBooks.length})`
                        : `Todos os clubes (${sortedReviewBooks.length} ${
                            sortedReviewBooks.length === 1 ? 'livro' : 'livros'
                          })`}
                    </p>
                    {selectedReviewClubFilter && (
                      <button
                        type="button"
                        onClick={() => setSelectedReviewClubFilter(null)}
                        className="text-xs font-bold bg-white text-[#07244b] hover:bg-blue-50 px-3.5 py-1.5 rounded-full transition shadow-sm"
                      >
                        Mostrar todos os clubes
                      </button>
                    )}
                  </div>

                  {sortedReviewBooks.length === 0 ? (
                    <div className="bg-white/95 text-slate-600 rounded-3xl p-10 shadow-xl text-center space-y-2">
                      <BookOpen className="w-8 h-8 text-[#07244b]/40 mx-auto" />
                      <p className="font-bold text-base text-[#07244b]">
                        {selectedReviewClubFilter
                          ? `Ainda não há resenhas cadastradas para o ${selectedReviewClubFilter}.`
                          : 'Ainda não há resenhas publicadas.'}
                      </p>
                      <p className="text-xs text-slate-500">
                        Assim que alguém cadastrar uma resenha na aba Mural de Conversas, a capa do livro e os balões aparecerão aqui automaticamente!
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      {sortedReviewBooks.slice(0, reviewBooksVisibleCount).map((book) => {
                        const clubInfo = CLUB_FILTERS.find((c) => c.id === book.club);

                        return (
                          <div
                            key={book.title}
                            className={`bg-white/95 backdrop-blur-sm text-slate-900 rounded-3xl p-5 sm:p-6 shadow-xl border-2 ${
                              focusedReviewBook === book.title
                                ? 'border-[#5ce1e6]'
                                : 'border-transparent'
                            }`}
                          >
                            <div className="flex flex-col md:flex-row gap-5 items-start">
                              {/* Capa à esquerda com logo circular do clube no canto superior esquerdo */}
                              <div className="w-36 sm:w-40 shrink-0 mx-auto md:mx-0 flex flex-col items-center md:items-start text-center md:text-left">
                                <div className="relative w-36 sm:w-40 h-56 rounded-2xl overflow-hidden shadow-lg bg-gradient-to-br from-[#07244b] to-slate-900 text-white">
                                  {clubInfo && (
                                    <div
                                      className="absolute top-2 left-2 z-10 w-8 h-8 rounded-full overflow-hidden border-2 border-white shadow-md bg-[#07244b] flex items-center justify-center"
                                      title={clubInfo.name}
                                    >
                                      <img
                                        src={clubInfo.logo}
                                        alt={clubInfo.name}
                                        className="w-full h-full object-cover"
                                      />
                                    </div>
                                  )}

                                  {book.cover ? (
                                    <img
                                      src={book.cover}
                                      alt={book.title}
                                      className="w-full h-full object-cover"
                                    />
                                  ) : (
                                    <div className="w-full h-full p-4 flex items-end font-serif italic font-bold text-base">
                                      {book.title}
                                    </div>
                                  )}
                                </div>
                                <p className="font-serif italic font-bold text-sm text-[#07244b] mt-2.5 leading-snug">
                                  {book.title}
                                </p>
                                {book.author && (
                                  <p className="text-[11px] text-slate-500">{book.author}</p>
                                )}
                                {book.month && (
                                  <p className="text-[11px] font-semibold text-[#07244b]/80">
                                    {book.month}
                                  </p>
                                )}
                                <span className="mt-1.5 text-[10px] font-bold bg-purple-100 text-purple-800 px-2.5 py-0.5 rounded-full">
                                  {book.reviews.length}{' '}
                                  {book.reviews.length === 1 ? 'resenha' : 'resenhas'}
                                </span>
                              </div>

                              {/* Balões rolando para o lado (altura fixa igual à da capa: h-56) */}
                              <div className="flex-1 min-w-0 w-full">
                                <div className="flex gap-4 overflow-x-auto pb-3 scroll-smooth">
                                  {book.reviews.map((rev) => {
                                    const isHidden = rev.spoiler && !revealedSpoilers[rev.id];
                                    const isLongReview = String(rev.content || '').length > 220;

                                    return (
                                      <div
                                        key={rev.id}
                                        className="w-72 sm:w-80 h-56 shrink-0 bg-slate-50 border border-slate-200 rounded-3xl p-4 shadow-sm flex flex-col justify-between gap-2 overflow-hidden"
                                      >
                                        <div className="flex items-center justify-between gap-2 shrink-0">
                                          <div className="flex items-center gap-2.5 min-w-0">
                                            <div className="w-9 h-9 rounded-full bg-[#07244b] text-[#5ce1e6] font-bold flex items-center justify-center text-xs overflow-hidden shrink-0">
                                              {rev.photoUrl ? (
                                                <img
                                                  src={rev.photoUrl}
                                                  alt={rev.author}
                                                  className="w-full h-full object-cover"
                                                />
                                              ) : (
                                                rev.avatar
                                              )}
                                            </div>
                                            <div className="min-w-0">
                                              <p className="font-bold text-xs text-[#07244b] truncate">
                                                {rev.author}
                                              </p>
                                              <p className="text-[10px] text-slate-500 truncate">
                                                {rev.handle} • {formatTimeAgo(rev.createdAt)}
                                              </p>
                                            </div>
                                          </div>
                                          {rev.spoiler && (
                                            <span className="text-[10px] font-semibold bg-rose-50 text-rose-700 border border-rose-200 px-2 py-0.5 rounded-full shrink-0">
                                              Spoiler
                                            </span>
                                          )}
                                        </div>

                                        {isHidden ? (
                                          <div className="flex-1 flex items-center justify-center bg-slate-200/70 rounded-2xl p-4 text-center">
                                            <button
                                              type="button"
                                              onClick={() =>
                                                setRevealedSpoilers({
                                                  ...revealedSpoilers,
                                                  [rev.id]: true,
                                                })
                                              }
                                              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#07244b]"
                                            >
                                              <Eye className="w-3.5 h-3.5" /> Revelar spoiler
                                            </button>
                                          </div>
                                        ) : (
                                          <div className="flex-1 min-h-0 flex flex-col justify-between gap-2">
                                            <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-line line-clamp-5 overflow-hidden">
                                              {rev.content}
                                            </p>
                                            {isLongReview && (
                                              <button
                                                type="button"
                                                onClick={() => goToPostInMural(rev.id)}
                                                className="self-start text-[11px] font-bold text-[#07244b] hover:text-[#0c3a75] underline underline-offset-2 transition shrink-0"
                                              >
                                                Ver mais
                                              </button>
                                            )}
                                          </div>
                                        )}
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            </div>
                      </div>
                        );
                      })}

                      {sortedReviewBooks.length > 5 && (
                        <div className="pt-2 flex flex-col items-center gap-2">
                          <p className="text-xs font-semibold text-white/90">
                            Mostrando {Math.min(reviewBooksVisibleCount, sortedReviewBooks.length)} de {sortedReviewBooks.length}
                          </p>
                          {reviewBooksVisibleCount < sortedReviewBooks.length && (
                            <button
                              type="button"
                              onClick={() => setReviewBooksVisibleCount((prev) => prev + 5)}
                              className="bg-white hover:bg-blue-50 text-[#07244b] font-bold text-xs px-6 py-2.5 rounded-full shadow-lg transition"
                            >
                              Ver mais livros (+5)
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })()}  

            {/* ABA ranking / RANKING */}
            {activeTab === 'ranking' && (
              <div className="space-y-6">
                {/* BLOCO 1: Como ganhar pontos */}
                <div className="bg-[#07244b] text-white rounded-3xl p-6 sm:p-8 shadow-xl space-y-4">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-[#5ce1e6]" />
                    <h3 className="font-serif italic font-bold text-xl sm:text-2xl">
                      Como ganhar pontos no ranking
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-white/10 border border-white/15 rounded-2xl p-4 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-bold text-sm flex items-center gap-1.5 text-[#5ce1e6]">
                          <Flame className="w-4 h-4" /> Rota da Ofensiva
                        </p>
                        <span className="text-xs font-bold bg-[#5ce1e6] text-[#07244b] px-2.5 py-0.5 rounded-full">
                          +10 pts por dia
                        </span>
                      </div>
                      <p className="text-xs text-white/85 leading-relaxed">
                        Acesse a aba <strong>Rota da Ofensiva</strong>, pesquise seu nome, digite sua senha pessoal e clique no <strong>dia de hoje</strong> (entre 00h00 e 23h59).
                      </p>
                    </div>

                    <div className="bg-white/10 border border-white/15 rounded-2xl p-4 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-bold text-sm flex items-center gap-1.5 text-[#5ce1e6]">
                          <BookOpen className="w-4 h-4" /> Resenhas dos Clubes
                        </p>
                        <span className="text-xs font-bold bg-[#5ce1e6] text-[#07244b] px-2.5 py-0.5 rounded-full">
                          +30 pts por livro
                        </span>
                      </div>
                      <p className="text-xs text-white/85 leading-relaxed">
  Vá no <strong>Mural de Conversas</strong>, marque a opção <strong>“Cadastrar resenha de livro lido”</strong>, escolha o livro e publique. Vale <strong>1 resenha por livro</strong> e até <strong>2 resenhas por semana</strong> (de domingo a sábado).
</p>
                    </div>

                    <div className="bg-white/10 border border-white/15 rounded-2xl p-4 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-bold text-sm flex items-center gap-1.5 text-[#5ce1e6]">
                          <CheckCircle2 className="w-4 h-4" /> Desencalhando 2027
                        </p>
                        <span className="text-xs font-bold bg-[#5ce1e6] text-[#07244b] px-2.5 py-0.5 rounded-full">
                          +25 pts por desafio limitado a 2 por semana
                        </span>
                      </div>
                      <p className="text-xs text-white/85 leading-relaxed">
                        Cumpra 2 desafios por semana (de <strong>domingo a sábado</strong>) na aba <strong>Desencalhando Estante 2027</strong>.
                      </p>
                    </div>
                  </div>
                </div>

                {/* BLOCO 2: Pódio com os 3 presentes */}
                <div className="bg-white/95 backdrop-blur-sm text-slate-900 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
                  <div className="text-center space-y-1">
                    <h2 className="font-bold text-2xl sm:text-3xl flex items-center justify-center gap-2 font-serif italic text-[#07244b]">
                      <Trophy className="w-6 h-6 text-amber-500" /> Premiação do Ranking
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-500">
                      Confira os prêmios oficiais para o pódio da comunidade.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
                    {[
                      {
                        place: '1º Lugar',
                        iconWrap: 'bg-amber-100 border-amber-400 text-amber-600 shadow-amber-200/70',
                        badge: 'bg-amber-500 text-white',
                        cardBorder: 'border-amber-300 bg-amber-50/40',
                      },
                      {
                        place: '2º Lugar',
                        iconWrap: 'bg-slate-100 border-slate-400 text-slate-500 shadow-slate-200/70',
                        badge: 'bg-slate-500 text-white',
                        cardBorder: 'border-slate-300 bg-slate-50/60',
                      },
                      {
                        place: '3º Lugar',
                        iconWrap: 'bg-orange-100 border-orange-400 text-orange-700 shadow-orange-200/70',
                        badge: 'bg-orange-600 text-white',
                        cardBorder: 'border-orange-300 bg-orange-50/40',
                      },
                    ].map((prize) => (
                      <div
                        key={prize.place}
                        className={`rounded-3xl border-2 p-5 flex flex-col items-center text-center gap-3 shadow-sm ${prize.cardBorder}`}
                      >
                        <div
                          className={`w-20 h-20 rounded-2xl border-2 flex items-center justify-center shadow-md ${prize.iconWrap}`}
                        >
                          <Gift className="w-10 h-10" />
                        </div>

                        <span className={`text-xs font-bold uppercase tracking-wider px-3.5 py-1 rounded-full ${prize.badge}`}>
                          {prize.place}
                        </span>

                        <div className="w-full bg-white border border-slate-200 rounded-2xl p-3 text-xs text-slate-600 font-medium leading-relaxed mt-auto">
                          Os três primeiros colocados em cada semana recebem um pack de poderes (sprint extra + fofoca extra + tempo de foco) e os dez primeiros colocados do mês concorrem ao sorteio de livro na wishlist no valor de até R$: 40,00 reais.
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* BLOCO 3: Ranking */}
                <div className="bg-white/95 backdrop-blur-sm text-slate-900 rounded-3xl p-6 sm:p-8 shadow-xl space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h3 className="font-bold text-xl sm:text-2xl font-serif italic text-[#07244b]">
                        Acompanhe o ranking da Comunidade do Ando
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Classificação atualizada em tempo real com todos os membros pontuados.
                      </p>
                    </div>

                    <div className="flex bg-slate-100 p-1 rounded-full text-xs font-semibold w-fit">
                      <button
                        type="button"
                        onClick={() => setRankingMode('semanal')}
                        className={`px-3 py-1 rounded-full transition ${
                          rankingMode === 'semanal' ? 'bg-white shadow-sm text-[#07244b]' : 'text-slate-500'
                        }`}
                      >
                        Semanal
                      </button>
                      <button
                        type="button"
                        onClick={() => setRankingMode('mensal')}
                        className={`px-3 py-1 rounded-full transition ${
                          rankingMode === 'mensal' ? 'bg-white shadow-sm text-[#07244b]' : 'text-slate-500'
                        }`}
                      >
                        Mensal
                      </button>
                      <button
                        type="button"
                        onClick={() => setRankingMode('geral')}
                        className={`px-3 py-1 rounded-full transition ${
                          rankingMode === 'geral' ? 'bg-white shadow-sm text-[#07244b]' : 'text-slate-500'
                        }`}
                      >
                        Geral
                      </button>
                    </div>
                  </div>

                  {rankingMode === 'semanal' && (
                    <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                      <div className="flex flex-wrap items-end gap-3">
                        <div>
                          <label className="block text-[11px] font-bold uppercase tracking-wider text-[#07244b] mb-1">
                            De (Domingo)
                          </label>
                          <input
                            type="date"
                            value={weekStart}
                            onChange={(e) => setWeekStart(e.target.value)}
                            className="bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#07244b]"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold uppercase tracking-wider text-[#07244b] mb-1">
                            Até (Sábado)
                          </label>
                          <input
                            type="date"
                            value={weekEnd}
                            onChange={(e) => setWeekEnd(e.target.value)}
                            className="bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#07244b]"
                          />
                        </div>
                      </div>

                      <div className="flex flex-col sm:items-end gap-1">
                        <span className="text-[11px] text-slate-500">
                          Filtrando de <strong>{formatDateKeyBR(weekStart)}</strong> até{' '}
                          <strong>{formatDateKeyBR(weekEnd)}</strong>
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            const range = getCurrentSunSatRange();
                            setWeekStart(range.start);
                            setWeekEnd(range.end);
                          }}
                          className="text-[11px] font-bold text-[#07244b] underline underline-offset-2 hover:opacity-75 w-fit"
                        >
                          Voltar para a semana atual (dom-sáb)
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="space-y-3">
                    {[
                      {
                        pos: 1,
                        label: '1º lugar',
                        iconColor: 'text-amber-500 bg-amber-100 border-amber-300',
                        rowBg: 'bg-amber-50/70 border-amber-200',
                      },
                      {
                        pos: 2,
                        label: '2º lugar',
                        iconColor: 'text-slate-500 bg-slate-100 border-slate-300',
                        rowBg: 'bg-slate-50 border-slate-200',
                      },
                      {
                        pos: 3,
                        label: '3º lugar',
                        iconColor: 'text-orange-700 bg-orange-100 border-orange-300',
                        rowBg: 'bg-orange-50/60 border-orange-200',
                      },
                    ].map((slot) => {
                      const member = membersRanking[slot.pos - 1];
                      return (
                        <div
                          key={slot.pos}
                          className={`flex items-center justify-between gap-3 p-3.5 rounded-2xl border ${slot.rowBg}`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div
                              className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${slot.iconColor}`}
                              title={slot.label}
                            >
                              <Gift className="w-5 h-5" />
                            </div>

                            {member ? (
                              <>
                                <div className="w-9 h-9 rounded-full bg-[#07244b] text-white font-bold flex items-center justify-center text-sm overflow-hidden shrink-0">
                                  {member.photoUrl ? (
                                    <img src={member.photoUrl} alt={member.name} className="w-full h-full object-cover" />
                                  ) : (
                                    member.avatar
                                  )}
                                </div>
                                <div className="min-w-0">
                                  <p className="font-bold text-sm text-[#07244b] truncate">{member.name}</p>
                                  <p className="text-[11px] text-slate-500 truncate">{slot.label} • {member.handle}</p>
                                </div>
                              </>
                            ) : (
                              <div className="min-w-0">
                                <p className="font-bold text-sm text-slate-500">{slot.label}</p>
                                <p className="text-xs text-slate-400 italic">
                                  Por enquanto ninguém ocupou esse lugar ainda.
                                </p>
                              </div>
                            )}
                          </div>

                          <span className="font-bold text-sm text-[#07244b] shrink-0">
                            {member ? `${member[rankingMode]} pts` : '—'}
                          </span>
                        </div>
                      );
                    })}

                    {membersRanking.slice(3, Math.max(3, rankingVisibleCount)).map((m, idx) => (
                      <div
                        key={m.id}
                        className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-100"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="w-10 text-center font-bold text-sm text-slate-500 shrink-0">
                            {idx + 4}
                          </span>
                          <div className="w-9 h-9 rounded-full bg-[#07244b] text-white font-bold flex items-center justify-center text-sm overflow-hidden shrink-0">
                            {m.photoUrl ? (
                              <img src={m.photoUrl} alt={m.name} className="w-full h-full object-cover" />
                            ) : (
                              m.avatar
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-sm text-slate-900 truncate">{m.name}</p>
                            <p className="text-[11px] text-slate-500 truncate">{m.handle}</p>
                          </div>
                        </div>
                        <span className="font-bold text-sm text-[#07244b] shrink-0">
                          {m[rankingMode]} pts
                        </span>
                      </div>
                    ))}
                  </div>

                  {membersRanking.length > 5 && (
                    <div className="pt-2 flex flex-col items-center gap-2">
                      <p className="text-xs font-semibold text-slate-500">
                        Mostrando {Math.min(rankingVisibleCount, membersRanking.length)} de {membersRanking.length}
                      </p>
                      {rankingVisibleCount < membersRanking.length && (
                        <button
                          type="button"
                          onClick={() => setRankingVisibleCount((prev) => prev + 5)}
                          className="bg-[#07244b] hover:bg-[#0c3366] text-white font-bold text-xs px-6 py-2.5 rounded-full transition"
                        >
                          Ver mais (+5)
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}
            
            {/* ABA PARTICIPANTES */}
            {activeTab === 'participantes' && (() => {
              const orderedParticipants = [...allParticipants].reverse();
              const byClub = selectedClubFilter
                ? orderedParticipants.filter(
                    (p) =>
                      p.mainClub === selectedClubFilter ||
                      (Array.isArray(p.clubs) && p.clubs.includes(selectedClubFilter))
                  )
                : orderedParticipants;

              const searchTerm = participantsSearch.trim().toLowerCase();
              const filteredParticipants = searchTerm
                ? byClub.filter(
                    (p) =>
                      p.name.toLowerCase().includes(searchTerm) ||
                      p.handle.toLowerCase().includes(searchTerm)
                  )
                : byClub;

              return (
                <div className="space-y-6">
                  <div className="bg-white/95 backdrop-blur-sm text-[#07244b] rounded-3xl p-6 shadow-xl text-center space-y-3">
                    <div>
                      <h2 className="font-serif italic font-bold text-3xl">Participantes</h2>
                      <p className="text-slate-600 text-sm mt-1">
                        Filtre por clube, pesquise seu nome ou clique em <strong>Carteirinha</strong> para ver o perfil literário completo.
                      </p>
                      <p className="text-slate-600 text-xs mt-2">
                        Não tem cadastro?{' '}
                        <a
                          href={FORM_URL}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-bold text-[#07244b] underline underline-offset-4 hover:text-[#0c3a75] transition"
                        >
                          Cadastre-se aqui
                        </a>
                      </p>
                    </div>

                    <div className="max-w-md mx-auto relative pt-1">
                      <Search className="w-4 h-4 text-slate-400 absolute left-4 top-[calc(50%+2px)] -translate-y-1/2" />
                      <input
                        type="text"
                        value={participantsSearch}
                        onChange={(e) => setParticipantsSearch(e.target.value)}
                        placeholder="Pesquisar participante pelo nome ou @..."
                        className="w-full bg-slate-50 border border-slate-200 rounded-full pl-11 pr-9 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#07244b]"
                      />
                      {participantsSearch && (
                        <button
                          type="button"
                          onClick={() => setParticipantsSearch('')}
                          className="absolute right-3 top-[calc(50%+2px)] -translate-y-1/2 text-slate-400 hover:text-slate-600"
                          aria-label="Limpar pesquisa"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                     <button
                      type="button"
                      onClick={openAdminParticipantGate}
                      className="inline-flex items-center gap-1.5 bg-[#07244b] hover:bg-[#0c3366] text-white text-xs font-bold px-4 py-2 rounded-full transition shadow-sm"
                    >
                      <Lock className="w-3.5 h-3.5" /> + Cadastrar participante (Admin)
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {CLUB_FILTERS.map((club) => {
                      const isSelected = selectedClubFilter === club.id;
                      return (
                        <button
                          key={club.id}
                          type="button"
                          onClick={() => setSelectedClubFilter(isSelected ? null : club.id)}
                          className={`bg-white/95 rounded-2xl p-4 shadow-lg flex flex-col items-center gap-2.5 transition border-2 ${
                            isSelected ? 'border-[#5ce1e6] ring-4 ring-[#5ce1e6]/30' : 'border-transparent'
                          }`}
                        >
                          <div className="w-20 h-20 rounded-full overflow-hidden bg-[#07244b] text-[#5ce1e6] flex items-center justify-center">
                            <img src={club.logo} alt={club.name} className="w-full h-full object-cover" />
                          </div>
                          <span className="text-sm font-serif italic font-bold text-[#07244b] text-center">
                            {club.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center justify-between px-1">
                    <p className="text-xs font-semibold text-white/90">
                      {selectedClubFilter
                        ? `Mostrando ${Math.min(participantsVisibleCount, filteredParticipants.length)} de ${filteredParticipants.length} em ${selectedClubFilter}`
                        : `Mostrando ${Math.min(participantsVisibleCount, filteredParticipants.length)} de ${filteredParticipants.length} participantes`}
                    </p>
                    {(selectedClubFilter || participantsSearch) && (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedClubFilter(null);
                          setParticipantsSearch('');
                        }}
                        className="text-xs font-bold bg-white text-[#07244b] hover:bg-blue-50 px-3.5 py-1.5 rounded-full transition shadow-sm"
                      >
                        Limpar filtros
                      </button>
                    )}
                  </div>

                  {filteredParticipants.length === 0 ? (
                    <div className="bg-white/95 text-slate-600 rounded-3xl p-8 shadow-xl text-center text-sm">
                      Nenhum participante encontrado com os filtros atuais.
                    </div>
                  ) : (
                    <div className="space-y-5">
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                      {filteredParticipants.slice(0, participantsVisibleCount).map((p) => (
                        <div key={p.id} className="bg-white/95 text-slate-900 rounded-2xl p-3 shadow-lg flex flex-col items-center text-center">
                          <div className="w-full aspect-square rounded-xl overflow-hidden bg-[#07244b] text-[#5ce1e6] flex items-center justify-center mb-2.5">
  <SmartImage
    src={p.photoUrl}
    slug={p.handle || p.name}
    alt={p.name}
    className="w-full h-full object-cover"
    fallback={
      <span className="font-serif italic font-bold text-3xl">
        {p.name?.charAt(0).toUpperCase()}
      </span>
    }
  />
</div>
                          <p className="font-bold text-xs text-[#07244b] line-clamp-1 w-full">{p.name}</p>
                          <p className="text-[11px] text-slate-500 truncate w-full mb-2.5">{p.handle}</p>
                          <button
                            type="button"
                            onClick={() => handleRequestCardAccess(p)}
                            className="mt-auto w-full bg-[#07244b] hover:bg-[#0c3366] text-white text-[11px] font-semibold py-1.5 rounded-full transition"
                          >
                            Carteirinha
                          </button>
                        </div>
                      ))}
                    </div>

                    {filteredParticipants.length > 12 && (
                      <div className="flex flex-col items-center gap-2">
                        <p className="text-xs font-semibold text-white/90">
                          Mostrando {Math.min(participantsVisibleCount, filteredParticipants.length)} de {filteredParticipants.length}
                        </p>
                        {participantsVisibleCount < filteredParticipants.length && (
                          <button
                            type="button"
                            onClick={() => setParticipantsVisibleCount((prev) => prev + 12)}
                            className="bg-white hover:bg-blue-50 text-[#07244b] font-bold text-xs px-6 py-2.5 rounded-full shadow-lg transition"
                          >
                            Ver mais (+12)
                          </button>
                        )}
                      </div>
                    )}
                    </div>
                  )}
                </div>
              );
            })()}

            {/* ABA CRONOGRAMA */}
            {activeTab === 'cronograma' && (
              <div className="space-y-6">
                <div className="bg-white/95 backdrop-blur-sm text-[#07244b] rounded-3xl p-6 shadow-xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider bg-[#5ce1e6]/40 text-[#07244b] px-3 py-1 rounded-full mb-2">
                      <Calendar className="w-3.5 h-3.5" /> Programação Oficial
                    </span>
                    <h2 className="font-serif italic font-bold text-3xl">
                      Cronograma — Janeiro 2027
                    </h2>
                    <p className="text-slate-600 text-sm mt-1">
                      Confira todas as lives, encontros e eventos do mês em um só lugar.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
                    <span className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-900 border border-emerald-300 px-3 py-1.5 rounded-full">
                      <span className="w-3 h-3 rounded-full bg-emerald-500 inline-block" />
                      Live
                    </span>
                    <span className="inline-flex items-center gap-2 bg-purple-100 text-purple-900 border border-purple-300 px-3 py-1.5 rounded-full">
                      <span className="w-3 h-3 rounded-full bg-purple-600 inline-block" />
                      Encontro / Evento
                    </span>
                  </div>
                </div>

                <div className="bg-white/95 backdrop-blur-sm text-slate-900 rounded-3xl p-4 sm:p-6 shadow-xl overflow-x-auto">
                  <div className="min-w-[720px]">
                    <div className="grid grid-cols-7 gap-2.5 mb-2.5">
                      {WEEKDAYS.map((wd) => (
                        <div
                          key={wd}
                          className="text-center text-xs font-bold uppercase tracking-wider text-[#07244b] py-2 bg-slate-100 rounded-xl"
                        >
                          {wd}
                        </div>
                      ))}
                    </div>

                    <div className="grid grid-cols-7 gap-2.5">
                      {Array.from({ length: MONTHS_2027[0].startWeekday }).map((_, i) => (
                        <div
                          key={`sched-empty-${i}`}
                          className="min-h-[115px] rounded-2xl bg-slate-50/60 border border-dashed border-slate-200"
                        />
                      ))}

                      {Array.from({ length: MONTHS_2027[0].days }).map((_, i) => {
                        const day = i + 1;
                        const isPast = isPastJan2027(day);
                        const dayEvents = SCHEDULE_JAN_2027[day] || [];
                        const hasLive = dayEvents.some((ev) => ev.type === 'live');
                        const hasEvent = dayEvents.some((ev) => ev.type === 'evento');

                        let cardStyle = 'bg-slate-50 border-slate-200 text-slate-700';
                        let badgeNumberStyle = 'text-slate-500';

                        if (isPast) {
                          cardStyle = 'bg-red-50 border-red-300 text-red-950/75 opacity-80';
                          badgeNumberStyle = 'bg-red-600 text-white';
                        } else if (hasLive && !hasEvent) {
                          cardStyle = 'bg-emerald-50 border-emerald-400 text-emerald-950 shadow-sm';
                          badgeNumberStyle = 'bg-emerald-600 text-white';
                        } else if (hasEvent && !hasLive) {
                          cardStyle = 'bg-purple-50 border-purple-400 text-purple-950 shadow-sm';
                          badgeNumberStyle = 'bg-purple-600 text-white';
                        } else if (hasLive && hasEvent) {
                          cardStyle =
                            'bg-gradient-to-br from-emerald-50 to-purple-50 border-purple-400 text-slate-900 shadow-sm';
                          badgeNumberStyle = 'bg-[#07244b] text-white';
                        }

                        return (
                          <div
                            key={day}
                            className={`min-h-[115px] rounded-2xl border-2 p-2.5 flex flex-col gap-1.5 transition ${cardStyle}`}
                          >
                            <div className="flex items-center justify-between">
                              <span
                                className={`text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center ${badgeNumberStyle}`}
                              >
                                {day}
                              </span>
                              {isPast && (
                                <span className="text-[9px] font-bold uppercase tracking-wider text-red-600">
                                  Passou
                                </span>
                              )}
                            </div>

                            <div className="space-y-1.5 flex-1">
                              {dayEvents.map((ev, idx) => (
                                <div
                                  key={idx}
                                  className={`rounded-xl px-2 py-1.5 text-[11px] leading-tight font-semibold ${
                                    isPast
                                      ? 'bg-red-600/80 text-white line-through'
                                      : ev.type === 'live'
                                      ? 'bg-emerald-600 text-white'
                                      : 'bg-purple-600 text-white'
                                  }`}
                                >
                                  <p>{ev.title}</p>
                                  {ev.time && (
                                    <p className="text-[10px] font-normal opacity-90 mt-0.5">
                                      {ev.time}
                                    </p>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="bg-white/95 backdrop-blur-sm text-slate-700 rounded-2xl p-4 sm:p-5 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#07244b]">
                    Legenda do Cronograma
                  </p>
                  <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm">
                    <div className="flex items-center gap-2">
                      <span className="w-4 h-4 rounded-md bg-emerald-600 border border-emerald-700 inline-block shrink-0" />
                      <span>
                        <strong className="text-emerald-900">Verde:</strong> Live na Twitch / Kick
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-4 h-4 rounded-md bg-purple-600 border border-purple-700 inline-block shrink-0" />
                      <span>
                        <strong className="text-purple-900">Roxo:</strong> Encontro / Evento / Leitura coletiva
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-4 h-4 rounded-md bg-red-600 border border-red-700 inline-block shrink-0" />
                      <span>
                        <strong className="text-red-900">Vermelho:</strong> Dia já encerrado
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ABA ROTA DA OFENSIVA */}
            {activeTab === 'rota' && (
              <div className="bg-white/95 backdrop-blur-sm text-slate-900 rounded-3xl p-6 sm:p-8 shadow-xl space-y-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                  <div className="lg:col-span-7 space-y-4">
                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider bg-blue-50 text-blue-700 px-3 py-1 rounded-full">
                      <Flame className="w-3.5 h-3.5 text-blue-600" /> Desafio 2027
                    </div>
                    <h2 className="text-3xl font-bold font-serif italic text-[#07244b] tracking-tight">
                      Rota da Ofensiva 2027
                    </h2>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      Pesquise seu nome, digite sua senha para desbloquear sua <strong>Rota da Ofensiva</strong> e ganhe <strong>+10 pontos</strong> no dia de hoje!
                    </p>
                    {renderStreakSearchBox()}
                  </div>
                  {renderStreakRulesCard()}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {MONTHS_2027.map((month) => (
                    <div key={month.name} className="bg-slate-50 border border-slate-200 rounded-3xl p-5 shadow-sm">
                      <h3 className="font-serif italic font-bold text-lg text-[#07244b] mb-3">{month.name}</h3>
                      <div className="grid grid-cols-7 gap-1.5 text-center text-[10px] font-bold text-slate-400 mb-2">
                        {WEEKDAYS.map((wd) => <div key={wd}>{wd}</div>)}
                      </div>
                      <div className="grid grid-cols-7 gap-1.5">
                        {Array.from({ length: month.startWeekday }).map((_, i) => <div key={i} className="h-9" />)}
                        {Array.from({ length: month.days }).map((_, i) => {
                          const day = i + 1;
                          const dateKey = getDateKey(2027, month.monthIndex, day);
                          const isChecked = checkedDates2027.includes(dateKey);
                          const status = getDayStatus2027(month.monthIndex, day);
                          let btnStyle = 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed';
                          if (isChecked) btnStyle = 'bg-blue-600 text-white border-blue-700 shadow-sm cursor-default';
                          else if (status === 'today') btnStyle = 'bg-[#5ce1e6] text-[#07244b] border-[#07244b] font-extrabold hover:bg-[#49cdd2] cursor-pointer';
                          else if (status === 'past') btnStyle = 'bg-red-500 text-white border-red-600 cursor-not-allowed';
                          return (
                            <button
                              key={day}
                              type="button"
                              onClick={() => handleMarkStreakDay(month.monthIndex, day)}
                              className={`h-9 rounded-lg border text-xs font-semibold transition flex items-center justify-center ${btnStyle}`}
                            >
                              {day}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ABA DESENCALHANDO ESTANTE 2027 */}
            {activeTab === 'desencalhando' && (() => {
              const userDoc = activeDesencalhandoUser
                ? desencalhandoDocs.find((d) => d.id === activeDesencalhandoUser.id)
                : null;
              const completedList = Array.isArray(userDoc?.completed) ? userDoc.completed : [];
              const currentWeekKey = getCurrentSunSatWeekKey();
              const completedThisWeekCount = completedList.filter((c) => c.weekKey === currentWeekKey).length;
              const alreadyCompletedThisWeek = completedThisWeekCount >= 2;
              const visibleCategories = DESENCALHANDO_CATEGORIES.slice(0, desencalhandoVisibleCategories);
              const hasMoreCategories = desencalhandoVisibleCategories < DESENCALHANDO_CATEGORIES.length;

              return (
                <div className="bg-white/95 backdrop-blur-sm text-slate-900 rounded-3xl p-6 sm:p-8 shadow-xl space-y-8">
                  {/* 4 quadradinhos de conquista acima de tudo */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {DESENCALHANDO_BADGES.map((badge) => {
                      const isUnlocked = completedList.length >= badge.target;
                      const isInfoOpen = activeBadgeInfo === badge.id && !isUnlocked;

                      return (
                        <div
                          key={badge.id}
                          className={`relative rounded-2xl border-2 p-4 flex flex-col items-center justify-center text-center gap-1.5 transition ${
                            isUnlocked
                              ? badge.unlockedStyle
                              : 'bg-slate-100 border-slate-200 text-slate-400'
                          }`}
                        >
                          {!isUnlocked && (
                            <button
                              type="button"
                              onClick={() =>
                                setActiveBadgeInfo((prev) => (prev === badge.id ? null : badge.id))
                              }
                              aria-label={`Como conquistar ${badge.title}`}
                              title={`Como conquistar ${badge.title}`}
                              className="absolute top-2 left-2 w-6 h-6 rounded-full bg-white/90 hover:bg-white border border-slate-300 text-[#07244b] flex items-center justify-center shadow-sm transition"
                            >
                              <Info className="w-3.5 h-3.5" />
                            </button>
                          )}

                          <span
                            className={`text-3xl sm:text-4xl transition ${
                              isUnlocked ? '' : 'grayscale opacity-50'
                            }`}
                          >
                            {badge.emoji}
                          </span>
                          <p className={`text-xs font-bold ${isUnlocked ? 'text-[#07244b]' : 'text-slate-500'}`}>
                            {badge.title}
                          </p>
                          <span
                            className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                              isUnlocked
                                ? 'bg-white/80 text-[#07244b]'
                                : 'bg-slate-200 text-slate-500'
                            }`}
                          >
                            {isUnlocked ? 'Desbloqueado ✓' : `${badge.target} desafios`}
                          </span>

                          {isInfoOpen && (
                            <div className="mt-1.5 bg-white border border-slate-200 rounded-xl p-2.5 text-[11px] text-slate-700 leading-snug shadow-sm">
                              {badge.description}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                    <div className="lg:col-span-7 space-y-4">
                      <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full">
                        <CheckCircle2 className="w-3.5 h-3.5" /> 50 Desafios Literários
                      </div>
                      <h2 className="text-3xl font-bold font-serif italic text-[#07244b] tracking-tight">
                        Desencalhando a Estante 2027
                      </h2>
                      <p className="text-sm text-slate-600 leading-relaxed">
                        Tire os livros parados da estante! Cada desafio cumprido vale <strong>+25 pontos</strong> no Ranking. É permitido cumprir <strong>2 desafios por semana</strong> (de <strong>domingo a sábado</strong>).
                      </p>

                      {/* Botão para o Maratona.app */}
                      <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 space-y-2">
                        <a
                          href={MARATONA_DESENCALHANDO_URL}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-2 w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm px-5 py-2.5 rounded-full transition shadow-sm"
                        >
                          <Sparkles className="w-4 h-4" /> Acessar Desencalhando no Maratona.app
                        </a>
                        <p className="text-xs text-emerald-900 leading-relaxed">
                          O <strong>Maratona</strong> é o site oficial que hospeda o Desencalhando a Estante. Acesse o link acima e monte a sua TBR por lá!
                        </p>
                      </div>

                      {/* Busca + senha */}
                      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
                        {!activeDesencalhandoUser ? (
                          <div className="relative">
                            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#07244b] mb-1.5">
                              Pesquisar participante para marcar desafios
                            </label>
                            <div className="relative">
                              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                              <input
                                type="text"
                                value={desencalhandoSearch}
                                onChange={(e) => {
                                  setDesencalhandoSearch(e.target.value);
                                  setDesencalhandoDropdownOpen(true);
                                }}
                                onFocus={() => setDesencalhandoDropdownOpen(true)}
                                placeholder="Digite seu nome ou @..."
                                className="w-full bg-white border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#07244b]"
                              />
                            </div>
                            {desencalhandoDropdownOpen && desencalhandoSearch.trim().length > 0 && (
                              <div className="absolute left-0 right-0 mt-2 bg-white border border-slate-200 rounded-2xl shadow-xl max-h-60 overflow-y-auto z-30 divide-y divide-slate-100">
                                {filteredDesencalhandoParticipants.length === 0 ? (
                                  <p className="p-3 text-xs text-slate-500 text-center">
                                    Nenhum participante encontrado com "{desencalhandoSearch}".
                                  </p>
                                ) : (
                                  filteredDesencalhandoParticipants.map((p) => (
                                    <button
                                      key={p.id}
                                      type="button"
                                      onClick={() => {
                                        setPendingDesencalhandoUser(p);
                                        setDesencalhandoPassInput('');
                                        setDesencalhandoPassError('');
                                        setDesencalhandoDropdownOpen(false);
                                      }}
                                      className="w-full flex items-center gap-3 p-3 hover:bg-blue-50 text-left transition"
                                    >
                                      <div className="w-10 h-10 rounded-full overflow-hidden bg-[#07244b] text-[#5ce1e6] flex items-center justify-center shrink-0">
                                        {p.photoUrl ? (
                                          <img src={p.photoUrl} alt={p.name} className="w-full h-full object-cover" />
                                        ) : (
                                          <span className="font-serif italic font-bold text-base">
                                            {p.name.charAt(0).toUpperCase()}
                                          </span>
                                        )}
                                      </div>
                                      <div className="min-w-0">
                                        <p className="font-bold text-sm text-[#07244b] truncate">{p.name}</p>
                                        <p className="text-xs text-slate-500 truncate">{p.handle}</p>
                                      </div>
                                    </button>
                                  ))
                                )}
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="w-11 h-11 rounded-full overflow-hidden bg-[#07244b] text-[#5ce1e6] flex items-center justify-center shrink-0 border-2 border-[#5ce1e6]">
                                {activeDesencalhandoUser.photoUrl ? (
                                  <img src={activeDesencalhandoUser.photoUrl} alt={activeDesencalhandoUser.name} className="w-full h-full object-cover" />
                                ) : (
                                  <span className="font-serif italic font-bold text-lg">
                                    {activeDesencalhandoUser.name.charAt(0).toUpperCase()}
                                  </span>
                                )}
                              </div>
                              <div className="min-w-0">
                                <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                                  Desbloqueado ✓
                                </p>
                                <p className="font-bold text-sm text-[#07244b] truncate">
                                  {activeDesencalhandoUser.name}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl px-3.5 py-1.5 text-center">
                                <p className="text-[10px] text-emerald-700 font-bold uppercase">Feitos</p>
                                <p className="text-lg font-bold text-emerald-700 leading-none">{completedList.length}/50</p>
                              </div>
                              <div className="bg-slate-100 border border-slate-200 rounded-2xl px-3.5 py-1.5 text-center">
                                <p className="text-[10px] text-[#07244b] font-bold uppercase">Pts</p>
                                <p className="text-lg font-bold text-[#07244b] leading-none">{completedList.length * 25}</p>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  setActiveDesencalhandoUser(null);
                                  setActiveBadgeInfo(null);
                                }}
                                className="p-2 rounded-full bg-white border border-slate-200 text-slate-500 hover:text-rose-600 transition"
                                title="Trocar participante"
                              >
                                <LogOut className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="lg:col-span-5 bg-[#07244b] text-white rounded-3xl p-6 shadow-md space-y-3">
                      <h3 className="font-serif italic font-bold text-xl">
                        Regras do Desafio
                      </h3>
                      <ul className="space-y-2 text-xs sm:text-sm text-white/90 leading-relaxed list-disc pl-4">
                        <li>Cada desafio concluído vale <strong>+25 pontos</strong> no Ranking Mensal e Geral.</li>
                        <li>Você pode concluir apenas <strong>2 desafios por semana</strong> (ciclo de <strong>domingo a sábado</strong>).</li>
                        <li>Ao concluir um desafio, ele fica marcado como feito e a trava semanal é ativada até o próximo domingo.</li>
                      </ul>
                      {activeDesencalhandoUser && alreadyCompletedThisWeek && (
                        <div className="bg-amber-500/20 border border-amber-300/50 text-amber-100 rounded-2xl p-3 text-xs font-semibold">
                          Você já cumpriu seus desafios desta semana (domingo a sábado). Volte no próximo domingo para marcar mais dois desafios!
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Blocos com os desafios (inicia mostrando 2 blocos = 20 desafios) */}
                  <div className="space-y-8">
                    {visibleCategories.map((category) => (
                      <div key={category.id} className="space-y-3">
                        <h3 className="font-serif italic font-bold text-xl text-[#07244b] border-b border-slate-200 pb-2">
                          {category.title}
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                          {category.challenges.map((ch) => {
                            const isDone = completedList.some((c) => c.challengeId === ch.id);
                            const isLocked = !isDone && alreadyCompletedThisWeek && activeDesencalhandoUser;
                            return (
                              <button
                                key={ch.id}
                                type="button"
                                disabled={isDone || isLocked}
                                onClick={() => handleRequestDesencalhandoChallenge(ch)}
                                className={`rounded-2xl border p-4 text-left flex flex-col justify-between gap-2 transition ${
                                  isDone
                                    ? 'bg-emerald-50 border-emerald-400 text-emerald-950 shadow-sm'
                                    : isLocked
                                    ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                                    : 'bg-white border-slate-200 hover:border-[#07244b] hover:shadow-md cursor-pointer'
                                }`}
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span
                                    className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                                      isDone
                                        ? 'bg-emerald-600 text-white'
                                        : 'bg-[#07244b]/10 text-[#07244b]'
                                    }`}
                                  >
                                    {ch.label}
                                  </span>
                                  {isDone && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                                </div>
                                <p className="text-xs font-semibold leading-snug">{ch.text}</p>
                                <span className="text-[10px] font-bold text-slate-500">
                                  {isDone ? 'Concluído ✓ (+25 pts)' : isLocked ? 'Aguarde domingo' : 'Clique para concluir (+25)'}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>

                  {hasMoreCategories && (
                    <div className="pt-2 flex flex-col items-center gap-2">
                      <p className="text-xs font-semibold text-slate-500">
                        Mostrando {visibleCategories.length} de {DESENCALHANDO_CATEGORIES.length} blocos ({visibleCategories.length * 10} de 50 desafios)
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          setDesencalhandoVisibleCategories((prev) =>
                            Math.min(prev + 2, DESENCALHANDO_CATEGORIES.length)
                          )
                        }
                        className="bg-[#07244b] hover:bg-[#0c3366] text-white font-bold text-xs px-6 py-2.5 rounded-full transition shadow-sm"
                      >
                        Ver mais desafios
                      </button>
                    </div>
                  )}
                </div>
              );
            })()}

            {/* ABA SABADANDO */}
            {activeTab === 'sabadando' && (
              <div className="bg-white/95 backdrop-blur-sm text-slate-900 rounded-3xl p-6 sm:p-10 shadow-xl space-y-6 max-w-4xl mx-auto">
                <div className="flex flex-col md:flex-row gap-8 items-center">
                  <div className="w-56 sm:w-64 shrink-0 rounded-2xl overflow-hidden shadow-xl border-2 border-[#07244b]/15 bg-[#07244b] text-white">
                    {!brokenImages['sabadando-cover'] ? (
                      <img
                        src="/foto-sol-limao.jpg"
                        alt="Sol de Limão"
                        onError={() =>
                          setBrokenImages((prev) => ({ ...prev, 'sabadando-cover': true }))
                        }
                        className="w-full aspect-[2/3] object-cover"
                      />
                    ) : (
                      <div className="aspect-[2/3] p-6 flex flex-col justify-between bg-gradient-to-br from-[#07244b] via-[#0c3a75] to-sky-900">
                        <span className="text-[11px] font-bold uppercase tracking-widest bg-[#5ce1e6] text-[#07244b] px-3 py-1 rounded-full w-fit">
                          16 de Janeiro
                        </span>
                        <div>
                          <p className="text-xs text-[#5ce1e6] font-semibold mb-1">Leitura do SabadANDO</p>
                          <h3 className="font-serif italic font-bold text-2xl leading-snug">
                            Sol de Limão
                          </h3>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="space-y-4 text-center md:text-left">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider bg-[#5ce1e6]/40 text-[#07244b] px-3 py-1 rounded-full">
                      <Sparkles className="w-3.5 h-3.5" /> Maratona Mensal em Live
                    </span>
                    <h2 className="font-serif italic font-bold text-3xl sm:text-4xl text-[#07244b]">
                      SabadANDO — 12 horas de leitura
                    </h2>
                    <p className="text-sm text-slate-700 leading-relaxed">
                      O <strong>SabadANDO</strong> é a nossa maratona mensal de leitura coletiva transmitida na Twitch e Kick, com 12 horas de sprints, bate-papo, música e muita companhia literária!
                    </p>
                    <p className="text-sm text-slate-700 leading-relaxed">
                      No dia <strong>16 de janeiro de 2027</strong>, o livro escolhido para nos acompanhar durante o SabadANDO é <strong>Sol de Limão</strong>.
                    </p>

                    <div className="flex flex-wrap justify-center md:justify-start gap-3 pt-2">
                      <a
                        href="https://www.twitch.tv/andolivconc"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 bg-[#07244b] hover:bg-[#0c3366] text-white font-bold text-sm px-6 py-2.5 rounded-full transition shadow-sm"
                      >
                        <Twitch className="w-4 h-4" /> Acompanhar na Twitch
                      </a>
                      <a
                        href={INDICATIONS_FORM_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 bg-[#5ce1e6] hover:bg-[#49cdd2] text-[#07244b] font-bold text-sm px-6 py-2.5 rounded-full transition shadow-sm"
                      >
                        <BookOpen className="w-4 h-4" /> Indicar próximo livro
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </main>
        </div>
      )}

      {/* RODAPÉ OFICIAL COMPLETO */}

<footer className="bg-[#07244b] border-t border-white/10 text-white py-14">

<div className="max-w-7xl mx-auto px-6 space-y-10">

<div className="flex flex-col md:flex-row md:items-center justify-between gap-6">

<div className="space-y-2 max-w-xl">

<h2 className="font-serif italic font-bold text-3xl sm:text-4xl text-white">

Que tal ler a próxima história com a gente?

</h2>

<p className="text-sm sm:text-base text-white/80">

A participação nos nossos clubes é gratuita e você escolhe entre encontros presenciais em Aracaju ou virtuais no Google Meet. Nosso único clube pago é o exclusivo para os catarsers.

</p>

</div>



<div className="flex flex-wrap items-center gap-3 shrink-0">

<a

href={FORM_URL}

target="_blank"

rel="noopener noreferrer"

className="inline-flex items-center gap-2 bg-[#5ce1e6] hover:bg-[#49cdd2] text-[#07244b] font-bold text-sm px-6 py-3 rounded-full transition shadow-sm"

>

Quero fazer parte <ChevronRight className="w-4 h-4" />

</a>



<a

href="https://www.instagram.com/andolivconc/"

target="_blank"

rel="noopener noreferrer"

className="inline-flex items-center gap-2 bg-transparent hover:bg-white/10 text-white border border-white/40 font-semibold text-sm px-6 py-3 rounded-full transition"

>

<Instagram className="w-4 h-4" /> Seguir @andolivconc

</a>

</div>

</div>



<div className="border-t border-white/15 pt-8 space-y-4 text-xs sm:text-sm text-white/70 leading-relaxed max-w-4xl">

<p>

Os <strong className="text-white/90">Clubes do Ando</strong> são um projeto literário independente e comunitário idealizado por Andrey Oliveira, criado para incentivar o hábito da leitura, trocar ideias sobre livros e conectar leitores. As atividades não possuem caráter comercial de curso ou consultoria, nem geram vínculo profissional entre a organização e os participantes.

</p>

<p className="text-white/55 text-xs">

Aracaju • Sergipe • Portal Oficial #ClubeDoAndo • 2027

</p>

</div>

</div>

</footer>

</div>

);

}
