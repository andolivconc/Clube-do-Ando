import React, { useState, useRef, useEffect } from 'react';
import {
  ChevronDown,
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
  ChevronLeft,
  ChevronRight,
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

const HERO_CARDS = [
  {
    id: 'ecoando',
    title: 'EcoANDO na Floresta',
    clubLabel: 'Clube do Ando',
    coverSrc: '/capa-ecos-da-floresta.jpg',
    fallbackGradient: 'from-emerald-900 via-teal-800 to-slate-900',
    bookFallbackTitle: 'ECOS DA FLORESTA',
    buttonLabel: 'seguir no instagram',
    url: 'https://www.instagram.com/clubedoando/',
  },
  {
    id: 'romance-atipico',
    title: 'Um Romance Entre Linhas',
    clubLabel: 'Entre Linhas',
    coverSrc: '/capa-um-romance-atipico.jpg',
    fallbackGradient: 'from-purple-400 via-fuchsia-300 to-pink-300',
    bookFallbackTitle: 'UM ROMANCE ATÍPICO',
    buttonLabel: 'seguir no instagram',
    url: 'https://www.instagram.com/clube.literario.entrelinhas/',
  },
  {
    id: 'signos-valentina',
    title: 'Os 12 jeitos de ler nacionais',
    clubLabel: 'Leituras Nacionais',
    coverSrc: '/capa-12-signos-valentina.jpg',
    fallbackGradient: 'from-rose-500 via-pink-500 to-red-400',
    bookFallbackTitle: 'Os 12 Signos de Valentina',
    buttonLabel: 'seguir no instagram',
    url: 'https://www.instagram.com/clubeleiturasnacionais/',
  },
  {
    id: 'quarto-622',
    title: 'O Enigma dos Cronogramas de Lives',
    clubLabel: 'Catarse',
    coverSrc: '/capa-quarto-622.jpg',
    fallbackGradient: 'from-slate-800 via-sky-900 to-stone-700',
    bookFallbackTitle: 'O ENIGMA DO QUARTO 622',
    buttonLabel: 'seguir no instagram',
    url: 'https://www.catarse.com.br/andolivconc',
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
  const [clubsMenuOpen, setClubsMenuOpen] = useState(false);
  const [points, setPoints] = useState(340);
  const [rankingMode, setRankingMode] = useState('mensal');
  const [toast, setToast] = useState(null);
  const [brokenImages, setBrokenImages] = useState({});
  const dropdownRef = useRef(null);

  // Fechar menu de clubes ao clicar fora
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setClubsMenuOpen(false);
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

  const membersRanking = [
    { name: 'Andrey (@andolivconc)', mensal: points, geral: points + 1240, avatar: 'A' },
    { name: 'Grazi (@grazicomenta)', mensal: 390, geral: 1510, avatar: 'G' },
    { name: 'Bruna (@brunixlendo)', mensal: 315, geral: 1180, avatar: 'B' },
    { name: 'Camila (@leituradacamis)', mensal: 280, geral: 1090, avatar: 'C' },
    { name: 'Luh (@falaserioluh)', mensal: 245, geral: 980, avatar: 'L' },
  ].sort((a, b) => b[rankingMode] - a[rankingMode]);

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
    setActiveTab('inicio');
    setClubsMenuOpen(false);
    setTimeout(() => {
      const el = document.getElementById('rota-da-ofensiva');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }, 80);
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

  const handleCreatePost = (e) => {
    e.preventDefault();
    if (!newPostText.trim()) return;
    setPosts([
      {
        id: Date.now(),
        author: 'Andrey (Ando)',
        handle: '@andolivconc',
        avatar: 'A',
        time: 'agora',
        content: newPostText.trim(),
        spoiler: newPostSpoiler,
        likes: 0,
      },
      ...posts,
    ]);
    setNewPostText('');
    setNewPostSpoiler(false);
    setPoints((p) => p + 15);
    triggerBotAlert('O Arauto do Ando: Nova publicação no feed da comunidade • +15 pts!');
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

      {/* BARRA SUPERIOR CIANO / TURQUESA (Modelo Canva) */}
      <header className="bg-[#5ce1e6] text-[#07244b] shadow-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <button
            onClick={() => {
              setActiveTab('inicio');
              setClubsMenuOpen(false);
            }}
            className="flex items-center gap-3 text-left"
          >
            {!brokenImages['header-logo'] ? (
              <img
                src="/logo.jpg"
                alt="Logo Clubes do Ando"
                onError={() => setBrokenImages((prev) => ({ ...prev, 'header-logo': true }))}
                className="w-12 h-12 rounded-full object-cover border-2 border-[#07244b]/20 bg-white shadow-sm"
              />
            ) : (
              <div className="w-12 h-12 rounded-full bg-[#07244b] text-white font-serif italic font-bold flex items-center justify-center border-2 border-white shadow-sm text-sm">
                CA
              </div>
            )}
            <span className="font-serif font-bold text-xl sm:text-2xl tracking-tight text-[#07244b]">
              Clubes do Ando
            </span>
          </button>

          <nav className="hidden md:flex items-center gap-6 text-[15px] font-serif font-bold text-[#07244b]">
            <button
              onClick={() => {
                setActiveTab('comunidade');
                setClubsMenuOpen(false);
              }}
              className={`hover:opacity-75 transition ${
                activeTab === 'comunidade' ? 'underline underline-offset-8 decoration-2' : ''
              }`}
            >
              Comunidade
            </button>

            {/* Menu Suspenso: CLUBES */}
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
