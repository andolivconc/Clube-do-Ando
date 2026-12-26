import React, { useState, useRef, useEffect } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  MapPin,
  Flame,
  Trophy,
  Award,
  Eye,
  EyeOff,
  Plus,
  MessageSquare,
  CheckCircle2,
  Bell,
  X,
  Video,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Instagram,
  ExternalLink,
} from 'lucide-react';

const CLUBS = [
  {
    id: 'clube-do-ando',
    name: 'Clube do Ando',
    description: 'Clube principal e apenas virtual com reuniões no Google Meet.',
    logo: '/logo.jpg',
    fallbackInitials: 'CA',
    instagram: 'https://www.instagram.com/clubedoando/',
    formUrl: 'https://forms.gle/NaKnyoD1MCdWcZaLA',
  },
  {
    id: 'clube-leituras-nacionais',
    name: 'Clube Leituras Nacionais',
    description:
      'Clube derivado para leituras de autores brasileiros, com entrevistas e discussões personalizadas, virtuais, no Google Meet e presenciais, na Livraria Escariz.',
    logo: '/logo-nacionais.jpg',
    fallbackInitials: 'LN',
    instagram: 'https://www.instagram.com/clubeleiturasnacionais/',
    formUrl: 'https://forms.gle/NaKnyoD1MCdWcZaLA',
  },
  {
    id: 'clube-entre-linhas',
    name: 'Clube Entre Linhas',
    description:
      'Clube derivado e exclusivo para leituras presenciais diversas. Encontros itinerantes em cafeterias e espaços literários em Aracaju/SE.',
    logo: '/logo-entrelinhas.jpg',
    fallbackInitials: 'EL',
    instagram: 'https://www.instagram.com/clube.literario.entrelinhas/',
    formUrl: 'https://forms.gle/NaKnyoD1MCdWcZaLA',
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

// Janeiro de 2027 começa numa Sexta-feira (índice 5 considerando Dom=0..Sáb=6)
const JAN_2027_START_WEEKDAY = 5;
const JAN_2027_DAYS = 31;
const WEEKDAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

export default function App() {
  const [activeTab, setActiveTab] = useState('inicio');
  const [points, setPoints] = useState(340);
  const [showMagazine, setShowMagazine] = useState(false);
  const [rankingMode, setRankingMode] = useState('mensal');
  const [toast, setToast] = useState(null);
  const [brokenLogos, setBrokenLogos] = useState({});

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

  // Feed da comunidade
  const [posts, setPosts] = useState([
    {
      id: 1,
      author: 'Grazi Comenta',
      handle: '@grazicomenta',
      avatar: 'G',
      time: 'há 2h',
      content: 'Cheguei no capítulo 12 de Ecos da Floresta e já estou cheia de teorias sobre o desaparecimento!',
      spoiler: false,
      likes: 14,
    },
    {
      id: 2,
      author: 'Camila',
      handle: '@leituradacamis',
      avatar: 'C',
      time: 'há 5h',
      content: 'Gente, aquela cena na cabana do lago me deixou completamente arrepiada... ninguém esperava aquela pista!',
      spoiler: true,
      likes: 9,
    },
  ]);
  const [revealedSpoilers, setRevealedSpoilers] = useState({});
  const [newPostText, setNewPostText] = useState('');
  const [newPostSpoiler, setNewPostSpoiler] = useState(false);

  // Eventos / Cronograma
  const [events, setEvents] = useState([
    {
      id: 'evt-1',
      title: 'Encontro Presencial #ClubeDoAndo: Ecos da Floresta',
      date: '30 de Janeiro de 2027 • 15h00',
      location: 'Livraria Escariz (Av. Jorge Amado)',
      type: 'presencial',
      confirmed: false,
      pointsReward: 30,
    },
    {
      id: 'evt-2',
      title: 'Debate Virtual #ClubeDoAndo: Ecos da Floresta',
      date: '30 de Janeiro de 2027 • 20h00',
      location: 'Google Meet',
      type: 'online',
      confirmed: false,
      pointsReward: 20,
    },
  ]);

  const membersRanking = [
    { name: 'Andrey (@andolivconc)', mensal: points, geral: points + 1240, avatar: 'A' },
    { name: 'Gra
