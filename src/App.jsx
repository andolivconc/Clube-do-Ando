import React, { useState, useRef, useEffect } from 'react';
import {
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
  Globe,
  Gift,
  Users,
  Heart,
} from 'lucide-react';

const CLUBS = [
  {
    id: 'clube-do-ando',
    name: 'Clube do Ando',
    logo: '/logo.jpg',
    fallbackInitials: 'CA',
    features: [
      { icon: '⭐', text: 'Clube Principal' },
      { icon: '📚', text: 'Leituras diversas' },
      { icon: '🌐', text: 'Apenas Virtual' },
      { icon: '📅', text: 'Encontros Mensais' },
      { icon: '🟢', text: 'Vagas Abertas' },
      { icon: '💻', text: 'Google Meet' },
      { icon: '🎁', text: 'Gratuito' },
    ],
    buttons: [
      {
        label: 'Seguir no Instagram',
        url: 'https://www.instagram.com/clubedoando/',
        style: 'outline',
        icon: 'instagram',
      },
      {
        label: 'Inscreva-se',
        url: 'https://forms.gle/NaKnyoD1MCdWcZaLA',
        style: 'solid',
        icon: 'external',
      },
    ],
  },
  {
    id: 'clube-leituras-nacionais',
    name: 'Clube Leituras Nacionais',
    logo: '/logo-nacionais.jpg',
    fallbackInitials: 'LN',
    features: [
      { icon: '✨', text: 'Clube Derivado' },
      { icon: '🇧🇷', text: 'Leitura de autores nacionais' },
      { icon: '🔄', text: 'Híbrido' },
      { icon: '📅', text: 'Encontros Mensais' },
      { icon: '🟢', text: 'Vagas Abertas' },
      { icon: '📍', text: 'Google Meet e Livraria Escariz' },
      { icon: '🎁', text: 'Gratuito' },
    ],
    buttons: [
      {
        label: 'Seguir no Instagram',
        url: 'https://www.instagram.com/clubeleiturasnacionais/',
        style: 'outline',
        icon: 'instagram',
      },
      {
        label: 'Inscreva-se',
        url: 'https://forms.gle/NaKnyoD1MCdWcZaLA',
        style: 'solid',
        icon: 'external',
      },
    ],
  },
  {
    id: 'clube-entre-linhas',
    name: 'Clube Entre Linhas',
    logo: '/logo-entrelinhas.jpg',
    fallbackInitials: 'EL',
    features: [
      { icon: '✨', text: 'Clube Derivado' },
      { icon: '📚', text: 'Leituras diversas' },
      { icon: '🌐', text: 'Apenas Virtual' },
      { icon: '📅', text: 'Encontros Mensais' },
      { icon: '🔴', text: 'Sem Vagas' },
      { icon: '📍', text: 'Clube Itinerante em Aracaju/SE' },
      { icon: '🎁', text: 'Gratuito' },
    ],
    buttons: [
      {
        label: 'Seguir no Instagram',
        url: 'https://www.instagram.com/clube.literario.entrelinhas/',
        style: 'outline',
        icon: 'instagram',
      },
      {
        label: 'Inscreva-se',
        url: 'https://forms.gle/NaKnyoD1MCdWcZaLA',
        style: 'solid',
        icon: 'external',
      },
    ],
  },
  {
    id: 'clube-intergalactico',
    name: 'Clube Intergaláctico',
    logo: '/logo-intergalactico.jpg',
    fallbackInitials: 'CI',
    features: [
      { icon: '✨', text: 'Clube Derivado' },
      { icon: '📚', text: 'Leituras diversas' },
      { icon: '🌐', text: 'Apenas Virtual' },
      { icon: '🗓️', text: 'Encontros trimestrais' },
      { icon: '🟢', text: 'Vagas Abertas' },
      { icon: '💻', text: 'Google Meet' },
      { icon: '🚀', text: 'Pagamento através do Catarse' },
    ],
    buttons: [
      {
        label: 'Apoiar no Catarse',
        url: 'https://www.catarse.com.br/andolivconc',
        style: 'solid',
        icon: 'catarse',
      },
    ],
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
  const
