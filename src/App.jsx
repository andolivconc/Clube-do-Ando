import React, { useState, useRef, useEffect } from 'react';
import { db } from './firebase';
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
  Award,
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
} from 'lucide-react';

const FORM_URL = 'https://forms.gle/NaKnyoD1MCdWcZaLA';

const CLUBS_DROPDOWN = [
  {
    id: 'clube-do-ando',
    name: 'Clube do Ando',
    url: 'https://www.instagram.com/clubedoando/',
    subtitle: 'Virtual • Google Meet',
  },
  {
    id: 'entre-linhas',
    name: 'Clube Entre Linhas',
    url: 'https://www.instagram.com/clube.literario.entrelinhas/',
    subtitle: 'Itinerante em Aracaju/SE',
  },
  {
    id: 'leituras-nacionais',
    name: 'Clube Leituras Nacionais',
    url: 'https://www.instagram.com/clubeleiturasnacionais/',
    subtitle: 'Híbrido • Meet & Escariz',
  },
  {
    id: 'clube-intergalactico',
    name: 'Clube Intergaláctico (Catarse)',
    url: 'https://www.catarse.com.br/andolivconc',
    subtitle: 'Virtual • Trimestral',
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
  {
    id: 2,
    title: 'A Hipótese do Amor',
    month: 'dez/2026',
    tag: '',
    coverUrl: '',
    color: 'from-rose-500 via-pink-500 to-amber-400',
    author: 'Ali Hazelwood',
  },
  {
    id: 3,
    title: 'Dom Casmurro',
    month: 'nov/2026',
    tag: '(clássico)',
    coverUrl: '',
    color: 'from-amber-900 via-stone-800 to-neutral-900',
    author: 'Machado de Assis',
  },
  {
    id: 4,
    title: 'Vidas Secas',
    month: 'out/2026',
    tag: '',
    coverUrl: '',
    color: 'from-orange-700 via-amber-700 to-stone-800',
    author: 'Graciliano Ramos',
  },
  {
    id: 5,
    title: 'E Não Sobrou Nenhum',
    month: 'set/2026',
    tag: '(extra)',
    coverUrl: '',
    color: 'from-slate-900 via-indigo-950 to-slate-800',
    author: 'Agatha Christie',
  },
];

const WEEKDAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const JAN_2027_START_WEEKDAY = 5;
const JAN_2027_DAYS = 31;

// Todos os meses de 2027 (monthIndex: 0 = Janeiro ... 11 = Dezembro)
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
  const month = now.getMonth(); // 0 = Jan, 1 = Fev, 2 = Mar, 3 = Abr...

  // Antes de 2027 ou até Março/2027: mostra Jan, Fev e Mar
  if (year < 2027 || (year === 2027 && month <= 2)) {
    return MONTHS_2027.slice(0, 3);
  }
  // A partir de 2028: mostra Out, Nov e Dez
  if (year > 2027) {
    return MONTHS_2027.slice(9, 12);
  }
  // De Abril a Dezembro/2027: mostra os 2 meses anteriores + o mês atual
  return MONTHS_2027.slice(month - 2, month + 1);
};

// Eventos do Cronograma de Janeiro 2027
// type: 'live' (verde) | 'evento' (roxo)
const SCHEDULE_JAN_2027 = {
   4: [
    {
      title: 'Live',
      time: 'Twitch e Kick',
      type: 'live',
    },
  ],
  5: [
    {
      title: 'Live',
      time: 'Twitch e Kick',
      type: 'live',
    },
  ],
  6: [
    {
      title: 'Live',
      time: 'Twitch e Kick',
      type: 'live',
    },
  ],
  7: [
    {
      title: 'Live',
      time: 'Twitch e Kick',
      type: 'live',
    },
  ],
  8: [
    {
      title: 'Live com sorteio de pontinhos',
      time: 'Twitch e Kick',
      type: 'live',
    },
  ],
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
  12: [
    {
      title: 'Live',
      time: 'Twitch e Kick',
      type: 'live',
    },
  ],
  13: [
    {
      title: 'Live',
      time: 'Twitch e Kick',
      type: 'live',
    },
  ],
  14: [
    {
      title: 'Live',
      time: 'Twitch e Kick',
      type: 'live',
    },
  ],
  15: [
    {
      title: 'Live com sorteio de pontinhos',
      time: 'Twitch e Kick',
      type: 'live',
    },
  ],
  16: [
    {
      title: 'SabadANDO em Live',
      time: '16/01 • Twitch e Kick',
      type: 'evento',
      imageUrl: '/evento-sabadando.jpg',
    },
  ],
    18: [
    {
      title: 'Live',
      time: 'Twitch e Kick',
      type: 'live',
    },
  ],
  19: [
    {
      title: 'Live',
      time: 'Twitch e Kick',
      type: 'live',
    },
  ],
  20: [
    {
      title: 'Live',
      time: 'Twitch e Kick',
      type: 'live',
    },
  ],
  21: [
    {
      title: 'Live',
      time: 'Twitch e Kick',
      type: 'live',
    },
  ],
    22: [
    {
      title: 'Live com sorteio de pontinhos',
      time: 'Twitch e Kick',
      type: 'live',
    },
  ],
   25: [
    {
      title: 'Live',
      time: 'Twitch e Kick',
      type: 'live',
    },
  ],
   26: [
    {
      title: 'Live',
      time: 'Twitch e Kick',
      type: 'live',
    },
  ],
   27: [
    {
      title: 'Live',
      time: 'Twitch e Kick',
      type: 'live',
    },
  ],
   28: [
    {
      title: 'Roda de Conversa: DesencalhANDO Estante',
      time: '28/01 • Google Meet',
      type: 'evento',
      imageUrl: '/evento-desencalhando.jpg',
    },
  ],
  29: [
    {
      title: 'Live com sorteio de pontinhos',
      time: 'Twitch e Kick',
      type: 'live',
    },
  ],
  30: [
    {
      title: 'Discussão: Ecos da Floresta',
      time: '30/01 • 17h Escariz & 21h Meet',
      type: 'evento',
      imageUrl: '/capa-ecos-da-floresta.jpg',
    },
  ],
};

const PARTICIPANTS = [
  {
    id: 'andrey-oliveira',
    name: 'Andrey Oliveira',
    handle: '@andolivconc',
    photoUrl: '/foto-andrey.jpg', // coloque a foto na pasta public/ ou troque pelo link
    mainClub: 'Clube do Ando',
    clubs: ['Clube Leituras Nacionais','Clube Entre Linhas','Clube Intergaláctico'],
    joinDate: 'jan/2025',
    favBook: 'A preencher',
    favCharacter: 'A preencher',
    favGenre: 'A preencher',
    favAuthor: 'A preencher',
    stickers: [], // libera a figurinha 5 (pode por mais: [1, 5, 8])
    stamps: [1 , 2 , 3 , 4 , 5 , 6 , 7 , 8 , 9 , 10 , 11 , 12],   // libera o selo 1
  },
  {
  id: 'ellen-gallotti',
    name: 'Ellen Gallotti',
    handle: '@psi.gallotti',
    photoUrl: '/foto-ellen-gallotti.jpg', // coloque a foto na pasta public/ ou troque pelo link
    mainClub: 'Clube Entre Linhas',
    joinDate: 'jan/2025',
    favBook: 'A preencher',
    favCharacter: 'A preencher',
    favGenre: 'A preencher',
    favAuthor: 'A preencher',
    stickers: [], // libera a figurinha 5 (pode por mais: [1, 5, 8])
    stamps: [],   // libera o selo 1
  },
  {
   id: 'rayanne-barros',
    name: 'Rayanne Barros',
    handle: '@_rayannebarros',
    photoUrl: '/foto-rayanne-barros.jpg', // coloque a foto na pasta public/ ou troque pelo link
    mainClub: 'Clube Entre Linhas',
    joinDate: 'jan/2025',
    favBook: 'A preencher',
    favCharacter: 'A preencher',
    favGenre: 'A preencher',
    favAuthor: 'A preencher',
    stickers: [], // libera a figurinha 5 (pode por mais: [1, 5, 8])
    stamps: [],   // libera o selo 1
  },
  {
  id: 'ivone-dantas',
    name: 'Ivone Dantas',
    handle: '@draivonedantas',
    photoUrl: '/foto-ivone-dantas.jpg', // coloque a foto na pasta public/ ou troque pelo link
    mainClub: 'Clube Entre Linhas',
    joinDate: 'jan/2025',
    favBook: 'A preencher',
    favCharacter: 'A preencher',
    favGenre: 'A preencher',
    favAuthor: 'A preencher',
    stickers: [], // libera a figurinha 5 (pode por mais: [1, 5, 8])
    stamps: [],   // libera o selo 1
  },
  {
   id: 'thais-cardoso',
    name: 'Thais Cardoso',
    handle: '@_thacardosoo',
    photoUrl: '/foto-thais-cardoso.jpg', // coloque a foto na pasta public/ ou troque pelo link
    mainClub: 'Clube Entre Linhas',
    joinDate: 'jan/2025',
    favBook: 'A preencher',
    favCharacter: 'A preencher',
    favGenre: 'A preencher',
    favAuthor: 'A preencher',
    stickers: [], // libera a figurinha 5 (pode por mais: [1, 5, 8])
    stamps: [],   // libera o selo 1
  },
  {
  id: 'vanessa-lavigne',
    name: 'Vanessa Lavigne',
    handle: '@nessa_lavigne',
    photoUrl: '/foto-vanessa-lavigne.jpg', // coloque a foto na pasta public/ ou troque pelo link
    mainClub: 'Clube Entre Linhas',
    joinDate: 'jan/2025',
    favBook: 'A preencher',
    favCharacter: 'A preencher',
    favGenre: 'A preencher',
    favAuthor: 'A preencher',
    stickers: [], // libera a figurinha 5 (pode por mais: [1, 5, 8])
    stamps: [],   // libera o selo 1
  },
  {
  id: 'larissa-bomfim',
    name: 'Larissa Bomfim',
    handle: '@larissabomfiim',
    photoUrl: '/foto-larissa-bomfim.jpg', // coloque a foto na pasta public/ ou troque pelo link
    mainClub: 'Clube Entre Linhas',
    joinDate: 'jan/2025',
    favBook: 'A preencher',
    favCharacter: 'A preencher',
    favGenre: 'A preencher',
    favAuthor: 'A preencher',
    stickers: [], // libera a figurinha 5 (pode por mais: [1, 5, 8])
    stamps: [],   // libera o selo 1
  },
  {
   id: 'julya-santana',
    name: 'Julya Santana',
    handle: '@julyamariia',
    photoUrl: '/foto-julya-santana.jpg', // coloque a foto na pasta public/ ou troque pelo link
    mainClub: 'Clube Entre Linhas',
    joinDate: 'jan/2025',
    favBook: 'A preencher',
    favCharacter: 'A preencher',
    favGenre: 'A preencher',
    favAuthor: 'A preencher',
    stickers: [], // libera a figurinha 5 (pode por mais: [1, 5, 8])
    stamps: [],   // libera o selo 1
  },
  {
   id: 'julia-souto',
    name: 'Júlia Souto',
    handle: '@juliasoutof',
    photoUrl: '/foto-julia-souto.jpg', // coloque a foto na pasta public/ ou troque pelo link
    mainClub: 'Clube Entre Linhas',
    joinDate: 'jan/2025',
    favBook: 'A preencher',
    favCharacter: 'A preencher',
    favGenre: 'A preencher',
    favAuthor: 'A preencher',
    stickers: [], // libera a figurinha 5 (pode por mais: [1, 5, 8])
    stamps: [],   // libera o selo 1
  },
  {
    id: 'isabella-poloniski',
    name: 'Isabella Poloniski',
    handle: '@isa_poloniski',
    platform: 'twitch',
    photoUrl: '/foto-isa-poloniski.jpg', // coloque a foto na pasta public/ ou troque pelo link
    mainClub: 'Clube do Ando',
    clubs: ['Clube Leituras Nacionais','Clube Intergaláctico'],
    joinDate: '31/03/2023',
    favBook: 'Os Esquecidos de Domingo',
    favCharacter: 'Ove - Um Homem Chamado Ove',
    favGenre: 'Romance',
    favAuthor: 'Clarice Lispector',
    stickers: [], // libera a figurinha 5 (pode por mais: [1, 5, 8])
    stamps: [],   // libera o selo 1
  },
  // Para adicionar um novo participante, copie o bloco acima, cole aqui embaixo e altere os dados!
];

const CLUB_FILTERS = [
  {
    id: 'Clube do Ando',
    name: 'Clube do Ando',
    logo: '/logo-clube-do-ando.jpg',
    fallback: 'CA',
  },
  {
    id: 'Clube Entre Linhas',
    name: 'Clube Entre Linhas',
    logo: '/logo-entre-linhas.jpg',
    fallback: 'EL',
  },
  {
    id: 'Clube Leituras Nacionais',
    name: 'Clube Leituras Nacionais',
    logo: '/logo-leituras-nacionais.jpg',
    fallback: 'LN',
  },
  {
    id: 'Clube Intergaláctico',
    name: 'Clube Intergaláctico',
    logo: '/logo-clube-intergalactico.jpg',
    fallback: 'CI',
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
    bg: 'from-[#07244b] via-[#0c3a75] to-[#04152d] border-sky-300/30',
    badge: 'bg-[#5ce1e6] text-[#07244b]',
    photoBorder: 'border-[#5ce1e6]',
    labelText: 'text-sky-300',
    footerText: 'text-sky-200/75',
  },
};

// Catálogo das 10 Figurinhas (coloque as imagens na pasta public/ com esses nomes)
const STICKERS_CATALOG = [
  { id: 1, name: 'Figurinha 1', imageUrl: '/figurinha-1.png' },
  { id: 2, name: 'Figurinha 2', imageUrl: '/figurinha-2.png' },
  { id: 3, name: 'Figurinha 3', imageUrl: '/figurinha-3.png' },
  { id: 4, name: 'Figurinha 4', imageUrl: '/figurinha-4.png' },
  { id: 5, name: 'Figurinha 5', imageUrl: '/figurinha-5.png' },
  { id: 6, name: 'Figurinha 6', imageUrl: '/figurinha-6.png' },
  { id: 7, name: 'Figurinha 7', imageUrl: '/figurinha-7.png' },
  { id: 8, name: 'Figurinha 8', imageUrl: '/figurinha-8.png' },
  { id: 9, name: 'Figurinha 9', imageUrl: '/figurinha-9.png' },
  { id: 10, name: 'Figurinha 10', imageUrl: '/figurinha-10.png' },
  { id: 11, name: 'Figurinha 11', imageUrl: '/figurinha-11.png' },
  { id: 12, name: 'Figurinha 12', imageUrl: '/figurinha-12.png' },
];

// Catálogo dos 10 Selos (coloque as imagens na pasta public/ com esses nomes)
const STAMPS_CATALOG = [
  { id: 1, name: 'Janeiro', month: 'Janeiro', imageUrl: '/selo-1.png' },
  { id: 2, name: 'Fevereiro', month: 'Fevereiro', imageUrl: '/selo-2.png' },
  { id: 3, name: 'Março', month: 'Março', imageUrl: '/selo-3.png' },
  { id: 4, name: 'Abril', month: 'Abril', imageUrl: '/selo-4.png' },
  { id: 5, name: 'Maio', month: 'Maio', imageUrl: '/selo-5.png' },
  { id: 6, name: 'Junho', month: 'Junho', imageUrl: '/selo-6.png' },
  { id: 7, name: 'Julho', month: 'Julho', imageUrl: '/selo-7.png' },
  { id: 8, name: 'Agosto', month: 'Agosto', imageUrl: '/selo-8.png' },
  { id: 9, name: 'Setembro', month: 'Setembro', imageUrl: '/selo-9.png' },
  { id: 10, name: 'Outubro', month: 'Outubro', imageUrl: '/selo-10.png' },
  { id: 11, name: 'Novembro', month: 'Novembro', imageUrl: '/selo-11.png' },
  { id: 12, name: 'Dezembro', month: 'Dezembro', imageUrl: '/selo-12.png' },
];

export default function App() {
  const VALID_TABS = ['inicio', 'comunidade', 'participantes', 'conquistas', 'cronograma', 'rota'];

  const [activeTab, setActiveTab] = useState(() => {
    const hash = window.location.hash.replace('#', '');
    return VALID_TABS.includes(hash) ? hash : 'inicio';
  });

  useEffect(() => {
    if (activeTab === 'inicio') {
      window.history.replaceState(null, '', window.location.pathname);
    } else {
      window.location.hash = activeTab;
    }
  }, [activeTab]);
  const [clubsMenuOpen, setClubsMenuOpen] = useState(false);
  const [communityMenuOpen, setCommunityMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const communityDropdownRef = useRef(null);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [activeMagazine, setActiveMagazine] = useState(null);
  const [selectedCard, setSelectedCard] = useState(null);
  const [activeAlbum, setActiveAlbum] = useState(null); // 'figurinhas' ou 'selos'
  const [selectedClubFilter, setSelectedClubFilter] = useState(null);
  const [points, setPoints] = useState(0);
  const [streakHandle, setStreakHandle] = useState(() => {
    try {
      return localStorage.getItem('clubedoando_streak_handle') || '';
    } catch {
      return '';
    }
  });
  const [checkedDates2027, setCheckedDates2027] = useState(() => {
    try {
      const saved = localStorage.getItem('clubedoando_streak_dates_2027');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [rankingData, setRankingData] = useState([]);
  const [rankingMode, setRankingMode] = useState('mensal');
  const [toast, setToast] = useState(null);
  const [brokenImages, setBrokenImages] = useState({});
  const dropdownRef = useRef(null);

  const slide = FEATURED_SLIDES[currentSlide];

  const handlePrevSlide = () => {
    setCurrentSlide((prev) =>
      prev === 0 ? FEATURED_SLIDES.length - 1 : prev - 1
    );
  };

  const handleNextSlide = () => {
    setCurrentSlide((prev) =>
      prev === FEATURED_SLIDES.length - 1 ? 0 : prev + 1
    );
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setClubsMenuOpen(false);
      }
      if (communityDropdownRef.current && !communityDropdownRef.current.contains(event.target)) {
        setCommunityMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Estante de livros lidos com o clube
  const [readBooks, setReadBooks] = useState(() => {
    try {
      const saved = localStorage.getItem('clubedoando_read_books');
      return saved ? JSON.parse(saved) : INITIAL_READ_BOOKS;
    } catch {
      return INITIAL_READ_BOOKS;
    }
  });
  const [showAddBook, setShowAddBook] = useState(false);
  const [newBookTitle, setNewBookTitle] = useState('');
  const [newBookAuthor, setNewBookAuthor] = useState('');
  const [newBookMonth, setNewBookMonth] = useState('jan/2027');
  const [newBookCover, setNewBookCover] = useState('');
  const shelfRef = useRef(null);
  const eventsShelfRef = useRef(null);

  const scrollEventsShelf = (direction) => {
    if (!eventsShelfRef.current) return;
    eventsShelfRef.current.scrollBy({
      left: direction === 'left' ? -260 : 260,
      behavior: 'smooth',
    });
  };

  // Rota da Ofensiva - Calendário de Janeiro 2027
  const [checkedDaysJan2027, setCheckedDaysJan2027] = useState(() => {
    try {
      const saved = localStorage.getItem('clubedoando_streak_jan2027');
      return saved ? JSON.parse(saved) : [1, 2, 3, 4];
    } catch {
      return [1, 2, 3, 4];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('clubedoando_read_books', JSON.stringify(readBooks));
    } catch {}
  }, [readBooks]);

  useEffect(() => {
    try {
      localStorage.setItem('clubedoando_streak_jan2027', JSON.stringify(checkedDaysJan2027));
    } catch {}
  }, [checkedDaysJan2027]);

  const streakDays = checkedDaysJan2027.length;

  // Verifica se um dia de Janeiro/2027 já passou em relação à data de hoje
  const isPastJan2027 = (day) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const eventDate = new Date(2027, 0, Number(day)); // 0 = Janeiro
    return eventDate < today;
  };

  const getDateKey = (year, monthIndex, day) =>
    `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

  // Retorna 'today' (liberado), 'past' (encerrado) ou 'future' (bloqueado)
  const getDayStatus2027 = (monthIndex, day) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date(2027, monthIndex, day);
    if (target.getTime() === today.getTime()) return 'today';
    if (target < today) return 'past';
    return 'future';
  };

  const handleMarkStreakDay = async (monthIndex, day) => {
    const status = getDayStatus2027(monthIndex, day);
    if (status === 'future') {
      triggerBotAlert('Esse dia ainda não chegou! Volte na data certa (00h00 às 23h59) para marcar.');
      return;
    }
    if (status === 'past') {
      triggerBotAlert('Esse dia já encerrou e não pode mais ser marcado.');
      return;
    }

    const cleanHandle = streakHandle.trim();
    if (!cleanHandle) {
      triggerBotAlert('Digite seu @ (Instagram ou Twitch) acima do calendário antes de marcar!');
      return;
    }

    const formattedHandle = cleanHandle.startsWith('@') ? cleanHandle : `@${cleanHandle}`;
    const docId = formattedHandle.toLowerCase().replace(/[^a-z0-9_.-]/g, '_');
    const dateKey = getDateKey(2027, monthIndex, day);

    if (checkedDates2027.includes(dateKey)) {
      triggerBotAlert('Você já garantiu os +10 pts de hoje!');
      return;
    }

    const updatedDates = [...checkedDates2027, dateKey];
    setCheckedDates2027(updatedDates);
    setPoints((p) => p + 10);
    try {
      localStorage.setItem('clubedoando_streak_handle', formattedHandle);
      localStorage.setItem('clubedoando_streak_dates_2027', JSON.stringify(updatedDates));
    } catch {}

    try {
      await updateDoc(doc(db, 'streaks', docId), {
        handle: formattedHandle,
        dates: arrayUnion(dateKey),
      }).catch(async () => {
        await setDoc(doc(db, 'streaks', docId), {
          handle: formattedHandle,
          dates: [dateKey],
        });
      });
      triggerBotAlert(`Dia ${day}/${String(monthIndex + 1).padStart(2, '0')} marcado! +10 pts no ranking!`);
    } catch (error) {
      triggerBotAlert('Presença salva aqui, mas houve um erro ao enviar para o ranking.');
    }
  };

 // Feed da comunidade em tempo real (Firebase Firestore)
  const [posts, setPosts] = useState([]);
  const [revealedSpoilers, setRevealedSpoilers] = useState({});
  const [newPostAuthor, setNewPostAuthor] = useState('');
  const [newPostHandle, setNewPostHandle] = useState('');
  const [newPostText, setNewPostText] = useState('');
 const [newPostSpoiler, setNewPostSpoiler] = useState(false);
  const [postToDelete, setPostToDelete] = useState(null);
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyAuthor, setReplyAuthor] = useState('');
  const [replyHandle, setReplyHandle] = useState('');
  const [replyText, setReplyText] = useState('');
  const [replySpoiler, setReplySpoiler] = useState(false);

  useEffect(() => {
    const q = query(collection(db, 'comments'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const loadedPosts = snapshot.docs.map((docItem) => ({
        id: docItem.id,
        ...docItem.data(),
      }));
      setPosts(loadedPosts);
    });
    return () => unsubscribe();
  }, []);

  const formatTimeAgo = (createdAt) => {
    if (!createdAt) return 'agora';
    const diffSeconds = Math.floor((Date.now() - createdAt) / 1000);
    if (diffSeconds < 60) return 'agora mesmo';
    const diffMinutes = Math.floor(diffSeconds / 60);
    if (diffMinutes < 60) return `há ${diffMinutes} min`;
    const diffHours = Math.floor(diffMinutes / 60);
    if (diffHours < 24) return diffHours === 1 ? 'há 1 hora' : `há ${diffHours} horas`;
    const diffDays = Math.floor(diffHours / 24);
    return diffDays === 1 ? 'há 1 dia' : `há ${diffDays} dias`;
  };

  const currentMonthKey = (() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  })();

  useEffect(() => {
    const q = query(collection(db, 'streaks'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const rows = snapshot.docs.map((docItem) => {
        const data = docItem.data();
        const allDates = Array.isArray(data.dates) ? data.dates : [];
        const monthDates = allDates.filter((d) => d.startsWith(currentMonthKey));
        return {
          id: docItem.id,
          name: data.handle || docItem.id,
          avatar: (data.handle || '?').replace('@', '').charAt(0).toUpperCase(),
          mensal: monthDates.length * 10,
          geral: allDates.length * 10,
        };
      });
      setRankingData(rows);
    });
    return () => unsubscribe();
  }, [currentMonthKey]);

  const membersRanking = [...rankingData].sort(
    (a, b) => b[rankingMode] - a[rankingMode]
  );

  const badges = [
    { id: 1, title: 'Explorador da Floresta', desc: 'Iniciou a leitura de Ecos da Floresta', unlocked: true, icon: '🌲' },
    { id: 2, title: 'Rota da Ofensiva 7d', desc: '7 dias marcados no calendário', unlocked: streakDays >= 7, icon: '🔥' },
    { id: 3, title: 'Sem Spoiler!', desc: 'Publicou com tag de spoiler na comunidade', unlocked: posts.some((p) => p.spoiler), icon: '🛡️' },
    { id: 4, title: 'Novo Desafio', desc: 'Em breve novas conquistas', unlocked: false, icon: '✨' },
  ];

  const triggerBotAlert = (message) => {
    setToast(message);
    setTimeout(() => setToast(null), 4000);
  };

  const scrollToStreakCalendar = () => {
    setActiveTab('rota');
    setClubsMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  
  const scrollShelf = (direction) => {
    if (!shelfRef.current) return;
    shelfRef.current.scrollBy({
      left: direction === 'left' ? -300 : 300,
      behavior: 'smooth',
    });
  };

  const handleToggleDay = (day) => {
    setCheckedDaysJan2027((prev) => {
      if (prev.includes(day)) {
        triggerBotAlert(`Dia ${day}/01 removido da sua Rota da Ofensiva.`);
        return prev.filter((d) => d !== day);
      }
      setPoints((p) => p + 10);
      triggerBotAlert(`Presença registrada em ${day}/01 na Rota da Ofensiva • +10 pts!`);
      return [...prev, day].sort((a, b) => a - b);
    });
  };

  const handleAddBook = (e) => {
    e.preventDefault();
    if (!newBookTitle.trim()) return;
    const book = {
      id: Date.now(),
      title: newBookTitle.trim(),
      author: newBookAuthor.trim() || 'Autor(a)',
      month: newBookMonth.trim() || 'jan/2027',
      tag: '',
      coverUrl: newBookCover.trim(),
      color: 'from-[#07244b] via-blue-900 to-slate-900',
    };
    setReadBooks([book, ...readBooks]);
    setNewBookTitle('');
    setNewBookAuthor('');
    setNewBookCover('');
    setShowAddBook(false);
    triggerBotAlert(`"${book.title}" foi adicionado aos livros lidos com o clube!`);
  };

  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!newPostAuthor.trim() || !newPostHandle.trim() || !newPostText.trim()) return;
    const rawHandle = newPostHandle.trim();
    const formattedHandle = rawHandle.startsWith('@') ? rawHandle : `@${rawHandle}`;
    const avatarLetter = newPostAuthor.trim().charAt(0).toUpperCase();

    try {
      await addDoc(collection(db, 'comments'), {
        author: newPostAuthor.trim(),
        handle: formattedHandle,
        avatar: avatarLetter,
        createdAt: Date.now(),
        content: newPostText.trim(),
        spoiler: newPostSpoiler,
      });
      setNewPostAuthor('');
      setNewPostHandle('');
      setNewPostText('');
      setNewPostSpoiler(false);
      triggerBotAlert('Seu comentário foi publicado na comunidade!');
    } catch (error) {
      triggerBotAlert('Erro ao publicar comentário. Tente novamente.');
    }
  };

 const handleDeletePost = async () => {
    if (!postToDelete) return;
    try {
      await deleteDoc(doc(db, 'comments', postToDelete.id));
      setRevealedSpoilers((prev) => {
        const updated = { ...prev };
        delete updated[postToDelete.id];
        return updated;
      });
      setPostToDelete(null);
      triggerBotAlert('Comentário removido da comunidade.');
    } catch (error) {
      triggerBotAlert('Erro ao apagar comentário. Tente novamente.');
    }
  };

  const handleReplySubmit = async (e, postId) => {
    e.preventDefault();
    if (!replyAuthor.trim() || !replyHandle.trim() || !replyText.trim()) return;
    const rawHandle = replyHandle.trim();
    const formattedHandle = rawHandle.startsWith('@') ? rawHandle : `@${rawHandle}`;
    const avatarLetter = replyAuthor.trim().charAt(0).toUpperCase();

    const newReply = {
      id: Date.now().toString(),
      author: replyAuthor.trim(),
      handle: formattedHandle,
      avatar: avatarLetter,
      createdAt: Date.now(),
      content: replyText.trim(),
      spoiler: replySpoiler,
    };

    try {
      await updateDoc(doc(db, 'comments', postId), {
        replies: arrayUnion(newReply),
      });
      setReplyAuthor('');
      setReplyHandle('');
      setReplyText('');
      setReplySpoiler(false);
      setReplyingTo(null);
      triggerBotAlert('Sua resposta foi publicada!');
    } catch (error) {
      triggerBotAlert('Erro ao publicar resposta. Tente novamente.');
    }
  };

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

      {/* Modal Revista do Livro (dinâmico por slide) */}
      {activeMagazine && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white text-slate-900 rounded-3xl max-w-lg w-full p-6 shadow-2xl relative">
            <button
              onClick={() => setActiveMagazine(null)}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 text-slate-500"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#07244b] bg-[#5ce1e6]/30 px-3 py-1 rounded-full mb-3">
              <Sparkles className="w-3.5 h-3.5" /> {activeMagazine.magazine.subtitle}
            </div>
            <h2 className="text-2xl font-bold font-serif italic text-slate-900">
              {activeMagazine.bookTitle}
            </h2>
            <p className="text-sm text-slate-500 mb-4">{activeMagazine.author}</p>
            <div className="space-y-3 text-sm text-slate-700 leading-relaxed">
              <p>{activeMagazine.magazine.synopsis}</p>
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-amber-900 text-xs">
                <strong>Avisos de conteúdo:</strong> {activeMagazine.magazine.warnings}
              </div>
              <div className="bg-slate-50 rounded-xl p-3 text-xs text-slate-600">
                <strong>Dica para o encontro:</strong> {activeMagazine.magazine.tip}
              </div>
            </div>
            <button
              onClick={() => setActiveMagazine(null)}
              className="mt-5 w-full bg-[#07244b] hover:bg-[#0c3366] text-white font-semibold py-2.5 rounded-full transition"
            >
              Fechar revista
            </button>
          </div>
        </div>
      )}
{/* Modal Confirmar Exclusão de Comentário */}
      {postToDelete && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white text-slate-900 rounded-3xl max-w-sm w-full p-6 shadow-2xl relative text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-bold font-serif italic text-[#07244b]">
                Apagar comentário?
              </h3>
              <p className="text-sm text-slate-600">
                Tem certeza que deseja excluir o comentário de <strong>{postToDelete.author}</strong>? Essa ação não pode ser desfeita.
              </p>
            </div>
            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setPostToDelete(null)}
                className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm py-2.5 rounded-full transition"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleDeletePost}
                className="flex-1 bg-rose-600 hover:bg-rose-700 text-white font-semibold text-sm py-2.5 rounded-full transition"
              >
                Apagar
              </button>
            </div>
          </div>
        </div>
      )}
     {/* Modal Carteirinha do Participante */}
      {selectedCard && (() => {
        const theme =
          CLUB_CARD_THEMES[selectedCard.mainClub] || CLUB_CARD_THEMES.default;

        return (
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
            <div
              className={`relative w-full max-w-md rounded-[28px] overflow-hidden shadow-2xl bg-gradient-to-br text-white border ${theme.bg}`}
            >
              <button
                type="button"
                onClick={() => setSelectedCard(null)}
                className="absolute top-4 right-4 z-10 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition"
                aria-label="Fechar carteirinha"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Cabeçalho da Carteirinha */}
              <div className="px-6 pt-5 pb-4 bg-white/10 border-b border-white/15 flex items-center gap-4">
                <div
                  className={`w-20 h-20 rounded-2xl overflow-hidden bg-white/15 border-2 shrink-0 flex items-center justify-center ${theme.photoBorder}`}
                >
                  {selectedCard.photoUrl ? (
                    <img
                      src={selectedCard.photoUrl}
                      alt={selectedCard.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="font-serif italic font-bold text-3xl text-white">
                      {selectedCard.name?.charAt(0).toUpperCase()}
                    </span>
                  )}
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

              {/* Dados da Carteirinha */}
              <div className="p-6 grid grid-cols-2 gap-3 text-xs">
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
                        {selectedCard.clubs
                          .filter((c) => c !== selectedCard.mainClub)
                          .join(' • ')}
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
                aria-label="Fechar álbum"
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
                      <strong>Catarse</strong>. Avisar no sussurro ou no grupo de suporte da comunidade!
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

      {/* Modal Adicionar Livro Lido */}
      {showAddBook && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={handleAddBook} className="bg-white text-slate-900 rounded-3xl max-w-md w-full p-6 shadow-2xl relative space-y-4">
            <button
              type="button"
              onClick={() => setShowAddBook(false)}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 text-slate-500"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-xl font-bold font-serif italic text-[#07244b]">Adicionar livro à estante</h3>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Título do livro *</label>
              <input
                type="text"
                required
                value={newBookTitle}
                onChange={(e) => setNewBookTitle(e.target.value)}
                placeholder="Ex: Amor Teoricamente"
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#07244b]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Autor(a)</label>
              <input
                type="text"
                value={newBookAuthor}
                onChange={(e) => setNewBookAuthor(e.target.value)}
                placeholder="Ex: Ali Hazelwood"
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#07244b]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Mês / Ano</label>
              <input
                type="text"
                value={newBookMonth}
                onChange={(e) => setNewBookMonth(e.target.value)}
                placeholder="Ex: dez/2026"
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#07244b]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Link da imagem da capa (opcional)</label>
              <input
                type="url"
                value={newBookCover}
                onChange={(e) => setNewBookCover(e.target.value)}
                placeholder="https://..."
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#07244b]"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-[#07244b] hover:bg-[#0c3366] text-white font-semibold py-2.5 rounded-full transition"
            >
              Salvar na estante
            </button>
          </form>
        </div>
      )}

      {/* BARRA SUPERIOR CIANO / TURQUESA */}
      <header className="bg-[#5ce1e6] text-[#07244b] shadow-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <button
            onClick={() => {
              setActiveTab('inicio');
              setClubsMenuOpen(false);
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
                <div className="w-12 h-12 rounded-full bg-[#07244b] text-white font-serif italic font-bold flex items-center justify-center ring-2 ring-white shadow-md text-sm transition-transform duration-300 group-hover:scale-105">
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
            <div className="relative" ref={communityDropdownRef}>
              <button
                onClick={() => {
                  setCommunityMenuOpen((prev) => !prev);
                  setClubsMenuOpen(false);
                }}
                className={`inline-flex items-center gap-1 hover:opacity-75 transition ${
                  activeTab === 'comunidade' || activeTab === 'participantes'
                    ? 'underline underline-offset-8 decoration-2'
                    : ''
                }`}
              >
                Comunidade
                <ChevronDown
                  className={`w-4 h-4 transition-transform ${
                    communityMenuOpen ? 'rotate-180' : ''
                  }`}
                />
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
                    <p className="font-bold text-sm text-[#07244b]">Comentários</p>
                    <p className="text-xs text-slate-500">Teorias e reações dos livros</p>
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
                </div>
              )}
            </div>

            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setClubsMenuOpen((prev) => !prev)}
                className="inline-flex items-center gap-1 hover:opacity-75 transition"
              >
                Clubes
                <ChevronDown className={`w-4 h-4 transition-transform ${clubsMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {clubsMenuOpen && (
                <div className="absolute right-0 mt-3 w-64 bg-white text-[#07244b] rounded-2xl shadow-2xl border border-slate-100 py-2 z-50 font-sans">
                  {CLUBS_DROPDOWN.map((club) => (
                    <a
                      key={club.id}
                      href={club.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setClubsMenuOpen(false)}
                      className="block px-4 py-2.5 hover:bg-[#5ce1e6]/25 transition"
                    >
                      <p className="font-bold text-sm text-[#07244b]">{club.name}</p>
                      <p className="text-xs text-slate-500">{club.subtitle}</p>
                    </a>
                  ))}
                </div>
              )}
            </div>

            <button
              onClick={() => {
                setActiveTab('conquistas');
                setClubsMenuOpen(false);
              }}
              className={`hover:opacity-75 transition ${
                activeTab === 'conquistas' ? 'underline underline-offset-8 decoration-2' : ''
              }`}
            >
              Conquistas
            </button>

            <button
              onClick={() => {
                setActiveTab('cronograma');
                setClubsMenuOpen(false);
              }}
              className={`hover:opacity-75 transition ${
                activeTab === 'cronograma' ? 'underline underline-offset-8 decoration-2' : ''
              }`}
            >
              Cronograma
            </button>

           <button
              onClick={scrollToStreakCalendar}
              className={`hover:opacity-75 transition ${
                activeTab === 'rota' ? 'underline underline-offset-8 decoration-2' : ''
              }`}
            >
              Rota da Ofensiva
            </button>

           <a
              href={FORM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-white text-[#07244b] hover:bg-blue-50 font-serif font-extrabold text-xs tracking-wider uppercase px-6 py-3 rounded-full transition shadow-sm"
            >
              QUERO ENTRAR
            </a>
          </nav>

          {/* Botão Menu Mobile (só aparece no celular) */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center gap-2 bg-[#07244b] text-white font-serif font-bold text-sm px-4 py-2 rounded-full shadow-sm transition hover:bg-[#0c3366]"
            aria-label="Abrir menu"
          >
            <span>Menu</span>
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Painel do Menu Mobile */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white text-[#07244b] border-t border-[#07244b]/10 shadow-2xl px-6 py-5 space-y-5 font-sans">
            {/* Comunidade */}
            <div className="space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Comunidade
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('comunidade');
                  setMobileMenuOpen(false);
                }}
                className={`block w-full text-left font-serif font-bold text-base py-1 ${
                  activeTab === 'comunidade' ? 'text-[#0c3a75] underline' : 'text-[#07244b]'
                }`}
              >
                Comentários
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('participantes');
                  setMobileMenuOpen(false);
                }}
                className={`block w-full text-left font-serif font-bold text-base py-1 ${
                  activeTab === 'participantes' ? 'text-[#0c3a75] underline' : 'text-[#07244b]'
                }`}
              >
                Participantes
              </button>
            </div>

            {/* Clubes */}
            <div className="space-y-2 pt-3 border-t border-slate-100">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Clubes
              </p>
              {CLUBS_DROPDOWN.map((club) => (
                <a
                  key={club.id}
                  href={club.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-1"
                >
                  <p className="font-bold text-sm text-[#07244b]">{club.name}</p>
                  <p className="text-xs text-slate-500">{club.subtitle}</p>
                </a>
              ))}
            </div>

            {/* Outras abas */}
            <div className="space-y-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('conquistas');
                  setMobileMenuOpen(false);
                }}
                className={`block w-full text-left font-serif font-bold text-base py-1 ${
                  activeTab === 'conquistas' ? 'text-[#0c3a75] underline' : 'text-[#07244b]'
                }`}
              >
                Conquistas
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('cronograma');
                  setMobileMenuOpen(false);
                }}
                className={`block w-full text-left font-serif font-bold text-base py-1 ${
                  activeTab === 'cronograma' ? 'text-[#0c3a75] underline' : 'text-[#07244b]'
                }`}
              >
                Cronograma
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  scrollToStreakCalendar();
                }}
                className="block w-full text-left font-serif font-bold text-base py-1 text-[#07244b]"
              >
                Rota da Ofensiva
              </button>
            </div>

            {/* Botão Quero Entrar */}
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
          {/* HERO + CARROSSEL ESTILO STREAMING (GLOBOPLAY) */}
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

              {/* Banner do Slide com Setas Laterais */}
              <div className="relative">
                <div className="bg-[#07244b]/60 border border-white/15 backdrop-blur-sm rounded-[32px] p-6 sm:p-10 shadow-2xl">
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
                    {/* Capa do Livro à esquerda */}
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

                    {/* Informações + Revista do Livro + Botão Seguir no Instagram */}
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

                      {/* Botões: Revista do Livro + Seguir estilo pílula */}
                      <div className="flex flex-wrap justify-center md:justify-start items-center gap-3 pt-2">
                        <button
                          onClick={() => setActiveMagazine(slide)}
                          className="inline-flex items-center gap-2 bg-[#5ce1e6] hover:bg-[#49cdd2] text-[#07244b] font-bold text-sm px-6 py-3 rounded-full transition shadow-sm"
                        >
                          <BookOpen className="w-4 h-4" />
                          Revista do Livro
                        </button>

                        <a
                          href={slide.instagramUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 bg-white hover:bg-blue-50 text-[#07244b] border border-white font-bold text-sm px-6 py-3 rounded-full transition shadow-sm"
                        >
                          {slide.isCatarse ? (
                            <Heart className="w-4 h-4" />
                          ) : (
                            <Instagram className="w-4 h-4" />
                          )}
                          {slide.instagramLabel}
                        </a>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Setas circulares + 4 Bolinhas indicadoras */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6 px-2">
                  <div className="flex items-center gap-3">
                    {FEATURED_SLIDES.map((s, idx) => (
                      <button
                        key={s.id}
                        onClick={() => setCurrentSlide(idx)}
                        aria-label={`Ir para ${s.clubName}`}
                        className={`w-3.5 h-3.5 rounded-full transition-all ${
                          currentSlide === idx
                            ? 'bg-[#d8b48a] scale-125 shadow'
                            : 'bg-[#d8b48a]/40 hover:bg-[#d8b48a]/75'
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
                      aria-label="Clube anterior"
                      className="w-11 h-11 rounded-full border border-white/50 text-white hover:bg-white hover:text-[#07244b] flex items-center justify-center transition"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      onClick={handleNextSlide}
                      aria-label="Próximo clube"
                      className="w-11 h-11 rounded-full border border-white/50 text-white hover:bg-white hover:text-[#07244b] flex items-center justify-center transition"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>
{/* SEÇÃO 1.5: COMENTÁRIOS DA COMUNIDADE (COMPACTA - 3 COLUNAS) */}
          <section className="bg-slate-50 border-b border-slate-200 text-slate-900 py-10">
            <div className="max-w-7xl mx-auto px-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                {/* Coluna 1: Explicação */}
                <div className="lg:col-span-3 flex flex-col justify-between bg-[#07244b] text-white rounded-3xl p-5 shadow-md">
                  <div className="space-y-2.5">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider bg-[#5ce1e6] text-[#07244b] px-2.5 py-0.5 rounded-full">
                      <MessageSquare className="w-3 h-3" /> Comunidade
                    </span>
                    <h2 className="font-serif italic font-bold text-xl leading-snug">
                      Comentários da Comunidade
                    </h2>
                    <p className="text-xs text-white/85 leading-relaxed">
                      Este é o nosso espaço para trocar teorias, citações favoritas e reações sobre as leituras do mês.
                    </p>
                    <p className="text-[11px] text-white/75 leading-relaxed">
                      <strong>Como fazer:</strong> preencha seu nome, seu @ do Instagram e escreva o que achou. Se for contar algo importante da trama, marque <em>“Contém spoiler”</em>!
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

                {/* Coluna 2: Caixa para deixar comentário */}
                <form
                  onSubmit={handleCreatePost}
                  className="lg:col-span-4 bg-white border border-slate-200 rounded-3xl p-4 shadow-sm flex flex-col justify-between space-y-2.5"
                >
                  <div className="space-y-2">
                    <p className="text-xs font-bold text-[#07244b]">Deixe seu comentário</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        required
                        value={newPostAuthor}
                        onChange={(e) => setNewPostAuthor(e.target.value)}
                        placeholder="Nome e sobrenome"
                        className="w-full border border-slate-200 rounded-xl px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#07244b]"
                      />
                      <input
                        type="text"
                        required
                        value={newPostHandle}
                        onChange={(e) => setNewPostHandle(e.target.value)}
                        placeholder="Seu @ do Instagram"
                        className="w-full border border-slate-200 rounded-xl px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#07244b]"
                      />
                    </div>
                    <textarea
                      rows="3"
                      required
                      value={newPostText}
                      onChange={(e) => setNewPostText(e.target.value)}
                      placeholder="Compartilhe uma teoria, citação ou reação sobre os livros do mês..."
                      className="w-full resize-none border border-slate-200 rounded-xl p-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#07244b]"
                    />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <label className="flex items-center gap-1.5 text-[11px] font-medium text-slate-600 cursor-pointer">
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
                      className="inline-flex items-center gap-1 bg-[#07244b] hover:bg-[#0c3366] text-white text-xs font-semibold px-4 py-1.5 rounded-full transition"
                    >
                      <Plus className="w-3.5 h-3.5" /> Publicar
                    </button>
                  </div>
                </form>

                {/* Coluna 3: Comentários mais recentes */}
                <div className="lg:col-span-5 bg-white border border-slate-200 rounded-3xl p-4 shadow-sm flex flex-col">
                  <div className="flex items-center justify-between mb-2.5">
                    <p className="text-xs font-bold text-[#07244b]">Mais recentes</p>
                    <span className="text-[11px] text-slate-400 font-medium">
                      {posts.length} {posts.length === 1 ? 'comentário' : 'comentários'}
                    </span>
                  </div>

                  {posts.length === 0 ? (
                    <div className="flex-1 flex flex-col items-center justify-center text-center py-6 px-3 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                      <MessageSquare className="w-5 h-5 text-[#07244b]/40 mb-1.5" />
                      <p className="text-xs font-semibold text-slate-600">
                        Ainda não há comentários.
                      </p>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Publique o primeiro ao lado!
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2.5 overflow-y-auto max-h-56 pr-1">
                      {posts.slice(0, 3).map((post) => {
                        const isHidden = post.spoiler && !revealedSpoilers[post.id];
                        return (
                          <div
                            key={post.id}
                            className="bg-slate-50 border border-slate-100 rounded-2xl p-3"
                          >
                            <div className="flex items-center justify-between mb-1">
                              <div className="flex items-center gap-2 min-w-0">
                                <div className="w-6 h-6 rounded-full bg-[#07244b] text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                                  {post.avatar}
                                </div>
                                <div className="truncate">
                                  <span className="font-semibold text-xs text-slate-900">
                                    {post.author}
                                  </span>{' '}
                                  <span className="text-[10px] text-slate-500">
                                    {post.handle} • {formatTimeAgo(post.createdAt)}
                                  </span>
                                </div>
                              </div>
                              {post.spoiler && (
                                <span className="text-[10px] font-semibold bg-rose-50 text-rose-700 border border-rose-200 px-2 py-0.5 rounded-full shrink-0">
                                  Spoiler
                                </span>
                              )}
                            </div>

                            {isHidden ? (
                              <button
                                type="button"
                                onClick={() =>
                                  setRevealedSpoilers({ ...revealedSpoilers, [post.id]: true })
                                }
                                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#07244b] mt-1"
                              >
                                <Eye className="w-3 h-3" /> Revelar spoiler
                              </button>
                            ) : (
                              <p className="text-xs text-slate-700 leading-relaxed line-clamp-2">
                                {post.content}
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* SEÇÃO 1.8: #FAMÍLIADOANDO (PARTICIPANTES RECENTES) */}
          <section className="bg-white border-b border-slate-200 text-slate-900 py-14">
            <div className="max-w-7xl mx-auto px-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                {/* Lado Esquerdo: 5 Participantes Mais Recentes */}
                <div className="lg:col-span-8 bg-slate-50 border border-slate-200/80 rounded-3xl p-5 sm:p-6 shadow-sm flex flex-col justify-between">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                    <div>
                      <p className="text-sm font-bold text-[#07244b]">
                        Mais recentes cadastrados
                      </p>
                      <p className="text-xs text-slate-500">
                        Clique em Carteirinha para conferir o perfil literário de cada membro.
                      </p>
                    </div>
                    <span className="text-[11px] font-semibold bg-[#07244b]/10 text-[#07244b] px-3 py-1 rounded-full">
                      {PARTICIPANTS.length} {PARTICIPANTS.length === 1 ? 'membro' : 'membros'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3.5">
                    {[...PARTICIPANTS]
                      .reverse()
                      .slice(0, 5)
                      .map((p) => (
                        <div
                          key={p.id}
                          className="bg-white border border-slate-200 rounded-2xl p-3 shadow-sm flex flex-col items-center text-center hover:border-[#5ce1e6] transition"
                        >
                          <div className="w-full aspect-square rounded-xl overflow-hidden bg-[#07244b] text-[#5ce1e6] flex items-center justify-center mb-2.5 shadow-sm">
                            {p.photoUrl ? (
                              <img
                                src={p.photoUrl}
                                alt={p.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <span className="font-serif italic font-bold text-3xl">
                                {p.name?.charAt(0).toUpperCase()}
                              </span>
                            )}
                          </div>
                          <p className="font-bold text-xs text-[#07244b] leading-snug line-clamp-1 w-full">
                            {p.name}
                          </p>
                          <p className="text-[11px] text-slate-500 truncate w-full mb-2.5">
                            {p.handle}
                          </p>
                          <button
                            type="button"
                            onClick={() => setSelectedCard(p)}
                            className="mt-auto w-full bg-[#07244b] hover:bg-[#0c3366] text-white text-[11px] font-semibold py-1.5 rounded-full transition"
                          >
                            Carteirinha
                          </button>
                        </div>
                      ))}
                  </div>
                </div>

                {/* Lado Direito: Explicação #FamíliaDoAndo + Botão Cadastre-se */}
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

       {/* SEÇÃO 1.9: PRÓXIMOS EVENTOS DA COMUNIDADE (ESTILO #FAMÍLIADOANDO) */}
          <section className="bg-slate-50 border-b border-slate-200 text-slate-900 py-14">
            <div className="max-w-7xl mx-auto px-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                {/* Lado Esquerdo: Quadrado Azul Explicativo */}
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

                {/* Lado Direito: Carrossel Horizontal de Cards Verticais (só eventos) */}
                <div className="lg:col-span-8 bg-white border border-slate-200/80 rounded-3xl p-5 sm:p-6 shadow-sm flex flex-col justify-between min-w-0">
                  {(() => {
                    const upcomingEventos = Object.entries(SCHEDULE_JAN_2027)
                      .filter(([day]) => !isPastJan2027(day))
                      .sort(([a], [b]) => Number(a) - Number(b))
                      .flatMap(([day, events]) =>
                        events
                          .filter((ev) => ev.type === 'evento')
                          .map((ev, idx) => ({ day, idx, ...ev }))
                      );

                    return (
                      <>
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                          <div>
                            <p className="text-sm font-bold text-[#07244b]">
                              Próximos eventos de Janeiro 2027
                            </p>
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
                          <div
                            ref={eventsShelfRef}
                            className="flex gap-3.5 overflow-x-auto pb-2 scroll-smooth"
                          >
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
                                          setBrokenImages((prev) => ({
                                            ...prev,
                                            [imgKey]: true,
                                          }))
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
          
          {/* SEÇÃO 2: LIVROS LIDOS COM O CLUBE */}
          <section className="bg-slate-100 text-slate-900 py-16">
            <div className="max-w-7xl mx-auto px-6">
              <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
                <div>
                  <h2 className="text-3xl font-bold font-serif italic text-[#07244b] tracking-tight">
                    Livros lidos com o clube
                  </h2>
                  <p className="text-sm text-slate-600 mt-1">
                    Veja o que já lemos, do mais recente ao primeiro livro.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setShowAddBook(true)}
                    className="inline-flex items-center gap-1.5 bg-[#07244b] hover:bg-[#0c3366] text-white text-xs font-semibold px-4 py-2 rounded-full transition shadow-sm mr-2"
                  >
                    <Plus className="w-3.5 h-3.5" /> Adicionar livro
                  </button>
                  <button
                    onClick={() => scrollShelf('left')}
                    className="w-9 h-9 rounded-full border border-[#07244b]/40 text-[#07244b] hover:bg-[#07244b] hover:text-white flex items-center justify-center transition"
                    aria-label="Anterior"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => scrollShelf('right')}
                    className="w-9 h-9 rounded-full border border-[#07244b]/40 text-[#07244b] hover:bg-[#07244b] hover:text-white flex items-center justify-center transition"
                    aria-label="Próximo"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div
                ref={shelfRef}
                className="flex gap-5 overflow-x-auto pb-4 scroll-smooth"
              >
                {readBooks.map((book) => (
                  <div key={book.id} className="w-40 sm:w-44 shrink-0 flex flex-col">
                    {book.coverUrl ? (
                      <img
                        src={book.coverUrl}
                        alt={book.title}
                        className="w-full h-60 object-cover rounded-lg shadow-md"
                      />
                    ) : (
                      <div
                        className={`w-full h-60 rounded-lg shadow-md bg-gradient-to-br ${book.color} text-white p-4 flex flex-col justify-between`}
                      >
                        <span className="text-[10px] uppercase tracking-wider text-white/75">
                          #ClubeDoAndo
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

                    <p className="font-bold text-xs text-slate-900 mt-2 leading-snug line-clamp-2">
                      {book.title}
                    </p>
                    <p className="text-[11px] text-slate-600 mt-0.5">
                      {book.month} {book.tag}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

         {/* SEÇÃO 3: ROTA DA OFENSIVA (TODOS OS MESES DE 2027) */}
          <section id="rota-da-ofensiva" className="bg-white text-slate-900 py-16 scroll-mt-20">
            <div className="max-w-7xl mx-auto px-6 space-y-10">
              {/* Cabeçalho e Regras */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                <div className="lg:col-span-7 space-y-4">
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider bg-blue-50 text-blue-700 px-3 py-1 rounded-full">
                    <Flame className="w-3.5 h-3.5 text-blue-600" /> Desafio 2027
                  </div>
                  <h2 className="text-3xl font-bold font-serif italic text-[#07244b] tracking-tight">
                    Rota da Ofensiva 2027
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Assistiu à live, comentou na comunidade ou abriu o site para acompanhar os clubes? Registre sua presença na <strong>Rota da Ofensiva</strong> no dia de hoje e ganhe <strong>+10 pontos</strong> para subir no ranking!
                  </p>

                  {/* Campo do @ do usuário */}
                  <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center gap-3">
                    <div className="flex-1">
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-[#07244b] mb-1">
                        Seu @ (Instagram ou Twitch) para pontuar no ranking
                      </label>
                      <input
                        type="text"
                        value={streakHandle}
                        onChange={(e) => setStreakHandle(e.target.value)}
                        placeholder="Ex: @seuuser"
                        className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#07244b]"
                      />
                    </div>
                    <div className="flex gap-3 shrink-0">
                      <div className="bg-blue-50 border border-blue-200 rounded-2xl px-4 py-2 text-center">
                        <p className="text-[10px] text-blue-700 font-bold uppercase">Dias</p>
                        <p className="text-xl font-bold text-blue-700">{checkedDates2027.length}</p>
                      </div>
                      <div className="bg-slate-100 border border-slate-200 rounded-2xl px-4 py-2 text-center">
                        <p className="text-[10px] text-[#07244b] font-bold uppercase">Seus pts</p>
                        <p className="text-xl font-bold text-[#07244b]">{checkedDates2027.length * 10}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Card de Regras */}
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
                    <span className="bg-white/15 text-white/80 px-2.5 py-1 rounded-full">Cinza = Bloqueado</span>
                  </div>
                </div>
              </div>

             {/* Grade dos 3 meses atuais no painel principal */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {getVisibleMonths2027().map((month) => (
                  <div
                    key={month.name}
                    className="bg-slate-50 border border-slate-200 rounded-3xl p-5 shadow-sm"
                  >
                    <h3 className="font-serif italic font-bold text-lg text-[#07244b] mb-3">
                      {month.name}
                    </h3>

                    <div className="grid grid-cols-7 gap-1.5 text-center text-[10px] font-bold text-slate-400 mb-2">
                      {WEEKDAYS.map((wd) => (
                        <div key={wd}>{wd}</div>
                      ))}
                    </div>

                    <div className="grid grid-cols-7 gap-1.5">
                      {Array.from({ length: month.startWeekday }).map((_, i) => (
                        <div key={`empty-${month.monthIndex}-${i}`} className="h-9" />
                      ))}

                      {Array.from({ length: month.days }).map((_, i) => {
                        const day = i + 1;
                        const dateKey = getDateKey(2027, month.monthIndex, day);
                        const isChecked = checkedDates2027.includes(dateKey);
                        const status = getDayStatus2027(month.monthIndex, day);

                        let btnStyle = 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed';
                        if (isChecked) {
                          btnStyle = 'bg-blue-600 text-white border-blue-700 shadow-sm cursor-default';
                        } else if (status === 'today') {
                          btnStyle =
                            'bg-[#5ce1e6] text-[#07244b] border-[#07244b] font-extrabold ring-2 ring-[#5ce1e6]/50 hover:bg-[#49cdd2] cursor-pointer';
                        } else if (status === 'past') {
                          btnStyle = 'bg-red-50 text-red-300 border-red-100 cursor-not-allowed';
                        }

                        return (
                          <button
                            key={day}
                            type="button"
                            onClick={() => handleMarkStreakDay(month.monthIndex, day)}
                            className={`h-9 rounded-lg border text-xs font-semibold transition flex items-center justify-center ${btnStyle}`}
                            title={
                              isChecked
                                ? 'Presença registrada (+10 pts)'
                                : status === 'today'
                                ? 'Clique para marcar o dia de hoje (+10 pts)'
                                : status === 'past'
                                ? 'Dia encerrado'
                                : 'Dia bloqueado (ainda não chegou)'
                            }
                          >
                            {day}
                          </button>
                        );
                      })}
                  </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-center pt-2">
                <button
                  type="button"
                  onClick={scrollToStreakCalendar}
                  className="inline-flex items-center gap-2 bg-[#07244b] hover:bg-[#0c3366] text-white font-semibold text-sm px-6 py-3 rounded-full transition shadow-sm"
                >
                  Ver painel geral (todos os 12 meses de 2027) <ChevronRight className="w-4 h-4" />
                </button>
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
        <main
          className={`mx-auto px-4 sm:px-6 py-10 pb-20 ${
            activeTab === 'cronograma' ? 'max-w-7xl' : 'max-w-5xl'
          }`}
        >
          {activeTab === 'comunidade' && (
            <div className="max-w-2xl mx-auto space-y-6">
              <form onSubmit={handleCreatePost} className="bg-white/95 backdrop-blur-sm text-slate-900 rounded-3xl p-5 shadow-xl space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    value={newPostAuthor}
                    onChange={(e) => setNewPostAuthor(e.target.value)}
                    placeholder="Seu nome e sobrenome"
                    className="w-full border border-slate-200 rounded-2xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#07244b]"
                  />
                  <input
                    type="text"
                    required
                    value={newPostHandle}
                    onChange={(e) => setNewPostHandle(e.target.value)}
                    placeholder="Seu @ do Instagram ou rede social"
                    className="w-full border border-slate-200 rounded-2xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#07244b]"
                  />
                </div>
                <textarea
                  rows="3"
                  required
                  value={newPostText}
                  onChange={(e) => setNewPostText(e.target.value)}
                  placeholder="Compartilhe uma teoria, citação ou reação sobre algum dos livros que está sendo discutido no mês..."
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

              <div className="space-y-4">
                {posts.length === 0 ? (
                  <div className="bg-white/95 backdrop-blur-sm text-slate-700 rounded-3xl p-8 shadow-xl text-center space-y-2">
                    <MessageSquare className="w-8 h-8 text-[#07244b]/60 mx-auto" />
                    <p className="font-semibold text-sm text-[#07244b]">
                      Ainda não há comentários por aqui.
                    </p>
                    <p className="text-xs text-slate-500">
                      Seja a primeira pessoa a compartilhar uma teoria, citação ou reação sobre as leituras do mês!
                    </p>
                  </div>
                ) : (
                  posts.map((post) => {
                    const isHidden = post.spoiler && !revealedSpoilers[post.id];
                    return (
                      <div key={post.id} className="bg-white/95 backdrop-blur-sm text-slate-900 rounded-3xl p-5 shadow-xl">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-blue-100 text-[#07244b] font-bold flex items-center justify-center">
                              {post.avatar}
                            </div>
                            <div>
                              <p className="font-semibold text-sm">{post.author}</p>
                              <p className="text-xs text-slate-500">
                                {post.handle} • {formatTimeAgo(post.createdAt)}
                              </p>
                            </div>
                          </div>
                         <div className="flex items-center gap-2">
                            {post.spoiler && (
                              <span className="text-[11px] font-semibold bg-rose-50 text-rose-700 border border-rose-200 px-2.5 py-0.5 rounded-full">
                                Spoiler
                              </span>
                            )}
                            <button
                             onClick={() => setPostToDelete(post)}
                              title="Apagar comentário"
                              aria-label="Apagar comentário"
                              className="p-1.5 rounded-full text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        {isHidden ? (
                          <div className="bg-slate-100 rounded-2xl p-4 text-center">
                            <p className="text-xs text-slate-500 mb-2">
                              Este comentário contém spoiler.
                            </p>
                            <button
                              onClick={() => setRevealedSpoilers({ ...revealedSpoilers, [post.id]: true })}
                              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#07244b]"
                            >
                              <Eye className="w-3.5 h-3.5" /> Revelar spoiler
                            </button>
                          </div>
                       ) : (
                          <div>
                            <p className="text-sm text-slate-700 leading-relaxed">{post.content}</p>
                            {post.spoiler && (
                              <button
                                onClick={() => setRevealedSpoilers({ ...revealedSpoilers, [post.id]: false })}
                                className="mt-2 inline-flex items-center gap-1 text-xs text-slate-400 hover:text-slate-600"
                              >
                                <EyeOff className="w-3 h-3" /> Ocultar spoiler
                              </button>
                            )}
                          </div>
                        )}

                        {/* Botão Responder */}
                        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                          <button
                            type="button"
                            onClick={() => {
                              if (replyingTo === post.id) {
                                setReplyingTo(null);
                              } else {
                                setReplyingTo(post.id);
                                setReplyAuthor('');
                                setReplyHandle('');
                                setReplyText('');
                                setReplySpoiler(false);
                              }
                            }}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#07244b] hover:bg-blue-50 px-3 py-1.5 rounded-full transition"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                            {replyingTo === post.id ? 'Cancelar resposta' : 'Responder'}
                          </button>

                          {post.replies?.length > 0 && (
                            <span className="text-[11px] text-slate-400 font-medium">
                              {post.replies.length}{' '}
                              {post.replies.length === 1 ? 'resposta' : 'respostas'}
                            </span>
                          )}
                        </div>

                        {/* Formulário de Resposta */}
                        {replyingTo === post.id && (
                          <form
                            onSubmit={(e) => handleReplySubmit(e, post.id)}
                            className="mt-3 bg-slate-50 border border-slate-200 rounded-2xl p-3.5 space-y-2.5"
                          >
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              <input
                                type="text"
                                required
                                value={replyAuthor}
                                onChange={(e) => setReplyAuthor(e.target.value)}
                                placeholder="Seu nome e sobrenome"
                                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#07244b]"
                              />
                              <input
                                type="text"
                                required
                                value={replyHandle}
                                onChange={(e) => setReplyHandle(e.target.value)}
                                placeholder="Seu @ do Instagram"
                                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#07244b]"
                              />
                            </div>
                            <textarea
                              rows="2"
                              required
                              value={replyText}
                              onChange={(e) => setReplyText(e.target.value)}
                              placeholder={`Responder a ${post.author}...`}
                              className="w-full bg-white resize-none border border-slate-200 rounded-xl p-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#07244b]"
                            />
                            <div className="flex flex-wrap items-center justify-between gap-2">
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

                        {/* Lista de Respostas */}
                        {post.replies?.length > 0 && (
                          <div className="mt-4 pl-4 border-l-2 border-[#5ce1e6] space-y-3">
                            {post.replies.map((reply) => {
                              const replyKey = `${post.id}_${reply.id}`;
                              const isReplyHidden = reply.spoiler && !revealedSpoilers[replyKey];
                              return (
                                <div key={reply.id} className="bg-slate-50 rounded-2xl p-3.5">
                                  <div className="flex items-center justify-between mb-1.5">
                                    <div className="flex items-center gap-2">
                                      <div className="w-7 h-7 rounded-full bg-[#07244b] text-white text-xs font-bold flex items-center justify-center">
                                        {reply.avatar}
                                      </div>
                                      <div>
                                        <p className="font-semibold text-xs text-slate-900">
                                          {reply.author}
                                        </p>
                                        <p className="text-[11px] text-slate-500">
                                          {reply.handle} • {formatTimeAgo(reply.createdAt)}
                                        </p>
                                      </div>
                                    </div>
                                    {reply.spoiler && (
                                      <span className="text-[10px] font-semibold bg-rose-50 text-rose-700 border border-rose-200 px-2 py-0.5 rounded-full">
                                        Spoiler
                                      </span>
                                    )}
                                  </div>

                                  {isReplyHidden ? (
                                    <div className="bg-white border border-slate-200 rounded-xl p-2.5 text-center mt-1.5">
                                      <p className="text-[11px] text-slate-500 mb-1">
                                        Esta resposta contém spoiler.
                                      </p>
                                      <button
                                        onClick={() =>
                                          setRevealedSpoilers({
                                            ...revealedSpoilers,
                                            [replyKey]: true,
                                          })
                                        }
                                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#07244b]"
                                      >
                                        <Eye className="w-3 h-3" /> Revelar spoiler
                                      </button>
                                    </div>
                                  ) : (
                                    <div>
                                      <p className="text-xs text-slate-700 leading-relaxed">
                                        {reply.content}
                                      </p>
                                      {reply.spoiler && (
                                        <button
                                          onClick={() =>
                                            setRevealedSpoilers({
                                              ...revealedSpoilers,
                                              [replyKey]: false,
                                            })
                                          }
                                          className="mt-1 inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-slate-600"
                                        >
                                          <EyeOff className="w-3 h-3" /> Ocultar spoiler
                                        </button>
                                      )}
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}
          {activeTab === 'conquistas' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white text-slate-900 rounded-3xl p-6 shadow-xl">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-bold text-lg flex items-center gap-2 font-serif italic">
                    <Trophy className="w-5 h-5 text-amber-500" /> Pontos & Ranking
                  </h2>
                  <div className="flex bg-slate-100 p-1 rounded-full text-xs font-semibold">
                    <button
                      onClick={() => setRankingMode('mensal')}
                      className={`px-3 py-1 rounded-full transition ${rankingMode === 'mensal' ? 'bg-white shadow-sm text-[#07244b]' : 'text-slate-500'}`}
                    >
                      Mensal
                    </button>
                    <button
                      onClick={() => setRankingMode('geral')}
                      className={`px-3 py-1 rounded-full transition ${rankingMode === 'geral' ? 'bg-white shadow-sm text-[#07244b]' : 'text-slate-500'}`}
                    >
                      Geral
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  {membersRanking.length === 0 ? (
                    <div className="bg-slate-50 border border-dashed border-slate-200 rounded-2xl p-6 text-center text-xs text-slate-500">
                      O ranking está zerado para 2027! Marque sua presença na <strong>Rota da Ofensiva</strong> a partir de 01/01 para pontuar.
                    </div>
                  ) : membersRanking.map((m, idx) => (
                    <div key={m.name} className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-100">
                      <div className="flex items-center gap-3">
                        <span className="w-6 text-center font-bold text-sm text-slate-400">#{idx + 1}</span>
                        <div className="w-9 h-9 rounded-full bg-[#07244b] text-white font-bold flex items-center justify-center text-sm">
                          {m.avatar}
                        </div>
                        <span className="font-semibold text-sm">{m.name}</span>
                      </div>
                      <span className="font-bold text-sm text-[#07244b]">{m[rankingMode]} pts</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white text-slate-900 rounded-3xl p-6 shadow-xl">
                <h2 className="font-bold text-lg flex items-center gap-2 mb-4 font-serif italic">
                  <Award className="w-5 h-5 text-[#07244b]" /> Selos & Conquistas
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {badges.map((b) => (
                    <div
                      key={b.id}
                      className={`p-4 rounded-2xl border transition ${
                        b.unlocked ? 'bg-blue-50/70 border-blue-200' : 'bg-slate-50 border-slate-200 opacity-60'
                      }`}
                    >
                      <div className="text-2xl mb-2">{b.icon}</div>
                      <p className="font-bold text-sm text-slate-900">{b.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{b.desc}</p>
                      <p className="text-[11px] font-semibold mt-2 text-[#07244b]">
                        {b.unlocked ? 'Desbloqueado ✓' : 'Em breve'}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
{activeTab === 'participantes' && (() => {
            const orderedParticipants = [...PARTICIPANTS].reverse();
            const filteredParticipants = selectedClubFilter
              ? orderedParticipants.filter(
                  (p) =>
                    p.mainClub === selectedClubFilter ||
                    (Array.isArray(p.clubs) && p.clubs.includes(selectedClubFilter))
                )
              : orderedParticipants;

            return (
              <div className="space-y-6">
                <div className="bg-white/95 backdrop-blur-sm text-[#07244b] rounded-3xl p-6 shadow-xl text-center">
                  <h2 className="font-serif italic font-bold text-3xl">Participantes</h2>
                  <p className="text-slate-600 text-sm mt-1">
                    Filtre por clube ou clique em <strong>Carteirinha</strong> para ver o perfil literário completo.
                  </p>
                  <p className="text-slate-600 text-xs mt-3">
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

                {/* 4 Quadrados com a logo redonda de cada clube */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {CLUB_FILTERS.map((club) => {
                    const isSelected = selectedClubFilter === club.id;
                    return (
                      <button
                        key={club.id}
                        type="button"
                        onClick={() =>
                          setSelectedClubFilter(isSelected ? null : club.id)
                        }
                        className={`bg-white/95 backdrop-blur-sm rounded-2xl p-4 shadow-lg flex flex-col items-center justify-center gap-2.5 transition border-2 ${
                          isSelected
                            ? 'border-[#5ce1e6] ring-4 ring-[#5ce1e6]/30 scale-[1.02]'
                            : 'border-transparent hover:border-[#07244b]/30 hover:-translate-y-0.5'
                        }`}
                      >
                        <div className="w-20 h-20 rounded-full overflow-hidden bg-[#07244b] text-[#5ce1e6] flex items-center justify-center ring-2 ring-[#07244b]/15 shadow-md">
                          {!brokenImages[`filter-${club.id}`] ? (
                            <img
                              src={club.logo}
                              alt={club.name}
                              onError={() =>
                                setBrokenImages((prev) => ({
                                  ...prev,
                                  [`filter-${club.id}`]: true,
                                }))
                              }
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span className="font-serif italic font-bold text-xl">
                              {club.fallback}
                            </span>
                          )}
                        </div>
                        <div className="flex flex-col items-center gap-0.5">
  <span className="text-sm font-serif italic font-bold text-[#07244b] text-center leading-tight">
    {club.name}
  </span>
  <span className="text-[10px] font-semibold text-slate-400">
    {isSelected ? 'Selecionado ✓' : 'Clique para filtrar'}
  </span>
</div>
                      </button>
                    );
                  })}
                </div>

                {/* Barra de filtro ativo */}
                <div className="flex items-center justify-between px-1">
                  <p className="text-xs font-semibold text-white/90">
                    {selectedClubFilter
                      ? `Mostrando participantes de: ${selectedClubFilter} (${filteredParticipants.length})`
                      : `Todos os participantes (${filteredParticipants.length})`}
                  </p>
                  {selectedClubFilter && (
                    <button
                      type="button"
                      onClick={() => setSelectedClubFilter(null)}
                      className="text-xs font-bold bg-white text-[#07244b] hover:bg-blue-50 px-3.5 py-1.5 rounded-full transition shadow-sm"
                    >
                      Ver todos
                    </button>
                  )}
                </div>

                {/* Grade de participantes */}
                {filteredParticipants.length === 0 ? (
                  <div className="bg-white/95 backdrop-blur-sm text-slate-600 rounded-3xl p-8 shadow-xl text-center text-sm">
                    Ainda não há participantes cadastrados em <strong>{selectedClubFilter}</strong>.
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                    {filteredParticipants.map((p) => (
                      <div
                        key={p.id}
                        className="bg-white/95 backdrop-blur-sm text-slate-900 rounded-2xl p-3 shadow-lg flex flex-col items-center text-center"
                      >
                        <div className="w-full aspect-square rounded-xl overflow-hidden bg-[#07244b] text-[#5ce1e6] flex items-center justify-center mb-2.5 shadow-sm">
                          {p.photoUrl ? (
                            <img
                              src={p.photoUrl}
                              alt={p.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span className="font-serif italic font-bold text-3xl">
                              {p.name?.charAt(0).toUpperCase()}
                            </span>
                          )}
                        </div>
                        <p className="font-bold text-xs text-[#07244b] leading-snug line-clamp-1 w-full">
                          {p.name}
                        </p>
                        <p className="text-[11px] text-slate-500 truncate w-full mb-2.5">
                          {p.handle}
                        </p>
                        <button
                          type="button"
                          onClick={() => setSelectedCard(p)}
                          className="mt-auto w-full bg-[#07244b] hover:bg-[#0c3366] text-white text-[11px] font-semibold py-1.5 rounded-full transition"
                        >
                          Carteirinha
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })()}
          {activeTab === 'cronograma' && (
            <div className="space-y-6">
              {/* Cabeçalho do Cronograma */}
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

                {/* Legenda no topo também para acesso rápido */}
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

              {/* Grade do Calendário (com scroll horizontal suave no celular) */}
              <div className="bg-white/95 backdrop-blur-sm text-slate-900 rounded-3xl p-4 sm:p-6 shadow-xl overflow-x-auto">
                <div className="min-w-[720px]">
                  {/* Dias da semana */}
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

                  {/* Quadrados dos dias */}
                  <div className="grid grid-cols-7 gap-2.5">
                    {Array.from({ length: JAN_2027_START_WEEKDAY }).map((_, i) => (
                      <div
                        key={`sched-empty-${i}`}
                        className="min-h-[115px] rounded-2xl bg-slate-50/60 border border-dashed border-slate-200"
                      />
                    ))}

                    {Array.from({ length: JAN_2027_DAYS }).map((_, i) => {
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

              {/* Legenda embaixo */}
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

          {activeTab === 'rota' && (
            <div className="bg-white/95 backdrop-blur-sm text-slate-900 rounded-3xl p-6 sm:p-8 shadow-xl space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider bg-blue-50 text-blue-700 px-3 py-1 rounded-full mb-2">
                    <Flame className="w-3.5 h-3.5 text-blue-600" /> Painel Geral • 2027
                  </div>
                  <h2 className="text-3xl font-bold font-serif italic text-[#07244b]">
                    Rota da Ofensiva — Ano Completo
                  </h2>
                  <p className="text-sm text-slate-600 mt-1">
                    Acompanhe todos os meses de 2027 e registre sua presença diária para subir no ranking.
                  </p>
                </div>

                <div className="flex gap-3 shrink-0">
                  <div className="bg-blue-50 border border-blue-200 rounded-2xl px-4 py-2 text-center">
                    <p className="text-[10px] text-blue-700 font-bold uppercase">Dias</p>
                    <p className="text-xl font-bold text-blue-700">{checkedDates2027.length}</p>
                  </div>
                  <div className="bg-slate-100 border border-slate-200 rounded-2xl px-4 py-2 text-center">
                    <p className="text-[10px] text-[#07244b] font-bold uppercase">Seus pts</p>
                    <p className="text-xl font-bold text-[#07244b]">{checkedDates2027.length * 10}</p>
                  </div>
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#07244b] mb-1">
                  Seu @ (Instagram ou Twitch) para pontuar no ranking
                </label>
                <input
                  type="text"
                  value={streakHandle}
                  onChange={(e) => setStreakHandle(e.target.value)}
                  placeholder="Ex: @seuuser"
                  className="w-full max-w-md bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#07244b]"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {MONTHS_2027.map((month) => (
                  <div
                    key={month.name}
                    className="bg-slate-50 border border-slate-200 rounded-3xl p-5 shadow-sm"
                  >
                    <h3 className="font-serif italic font-bold text-lg text-[#07244b] mb-3">
                      {month.name}
                    </h3>

                    <div className="grid grid-cols-7 gap-1.5 text-center text-[10px] font-bold text-slate-400 mb-2">
                      {WEEKDAYS.map((wd) => (
                        <div key={wd}>{wd}</div>
                      ))}
                    </div>

                    <div className="grid grid-cols-7 gap-1.5">
                      {Array.from({ length: month.startWeekday }).map((_, i) => (
                        <div key={`full-empty-${month.monthIndex}-${i}`} className="h-9" />
                      ))}

                      {Array.from({ length: month.days }).map((_, i) => {
                        const day = i + 1;
                        const dateKey = getDateKey(2027, month.monthIndex, day);
                        const isChecked = checkedDates2027.includes(dateKey);
                        const status = getDayStatus2027(month.monthIndex, day);

                        let btnStyle = 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed';
                        if (isChecked) {
                          btnStyle = 'bg-blue-600 text-white border-blue-700 shadow-sm cursor-default';
                        } else if (status === 'today') {
                          btnStyle =
                            'bg-[#5ce1e6] text-[#07244b] border-[#07244b] font-extrabold ring-2 ring-[#5ce1e6]/50 hover:bg-[#49cdd2] cursor-pointer';
                        } else if (status === 'past') {
                          btnStyle = 'bg-red-50 text-red-300 border-red-100 cursor-not-allowed';
                        }

                        return (
                          <button
                            key={day}
                            type="button"
                            onClick={() => handleMarkStreakDay(month.monthIndex, day)}
                            className={`h-9 rounded-lg border text-xs font-semibold transition flex items-center justify-center ${btnStyle}`}
                            title={
                              isChecked
                                ? 'Presença registrada (+10 pts)'
                                : status === 'today'
                                ? 'Clique para marcar o dia de hoje (+10 pts)'
                                : status === 'past'
                                ? 'Dia encerrado'
                                : 'Dia bloqueado (ainda não chegou)'
                            }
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
       </main>
        </div>
      )}
    
    {/* RODAPÉ OFICIAL (#CLUBEDOANDO) */}
      <footer className="bg-[#07244b] border-t border-white/10 text-white py-14">
        <div className="max-w-7xl mx-auto px-6 space-y-10">
          {/* Parte Superior: Convite + Botões */}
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

          {/* Linha divisória sutil */}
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
