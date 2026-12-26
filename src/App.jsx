import React, { useState, useRef, useEffect } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  MapPin,
  Users,
  Globe,
  Gift,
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
} from 'lucide-react';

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
      date: '30 de Janeiro de 2027 • 16h00',
      location: 'Livraria Escariz (Av. Jorge Amado)',
      type: 'presencial',
      confirmed: false,
      pointsReward: 30,
    },
    {
      id: 'evt-2',
      title: 'Debate Virtual #ClubeDoAndo: Ecos da Floresta',
      date: '30 de Janeiro de 2027 • 19h30',
      location: 'Google Meet',
      type: 'online',
      confirmed: false,
      pointsReward: 20,
    },
  ]);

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
    { id: 4, title: 'Presença Confirmada', desc: 'Confirmou presença em um encontro', unlocked: events.some((e) => e.confirmed), icon: '📅' },
  ];

  const triggerBotAlert = (message) => {
    setToast(message);
    setTimeout(() => setToast(null), 4000);
  };

  const scrollToStreakCalendar = () => {
    setActiveTab('inicio');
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
      color: 'from-[#8B0000] via-rose-800 to-slate-900',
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

  const handleToggleRSVP = (eventId) => {
    setEvents(events.map((ev) => {
      if (ev.id !== eventId) return ev;
      const nextConfirmed = !ev.confirmed;
      if (nextConfirmed) {
        setPoints((p) => p + ev.pointsReward);
        triggerBotAlert(`O Arauto do Ando: Presença confirmada em "${ev.title}" • +${ev.pointsReward} pts!`);
      }
      return { ...ev, confirmed: nextConfirmed };
    }));
  };

  return (
    <div className="min-h-screen bg-[#8B0000] text-white font-sans selection:bg-white selection:text-[#8B0000]">
      {/* Notificação Bot WhatsApp */}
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

      {/* Modal Revista do Livro */}
      {showMagazine && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white text-slate-900 rounded-3xl max-w-lg w-full p-6 shadow-2xl relative">
            <button
              onClick={() => setShowMagazine(false)}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 text-slate-500"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#8B0000] bg-rose-50 px-3 py-1 rounded-full mb-3">
              <Sparkles className="w-3.5 h-3.5" /> Revista do Livro • Janeiro 2027
            </div>
            <h2 className="text-2xl font-bold font-serif italic text-slate-900">Ecos da Floresta</h2>
            <p className="text-sm text-slate-500 mb-4">por Liz Moore • Editora HarperCollins</p>
            <div className="space-y-3 text-sm text-slate-700 leading-relaxed">
              <p>
                Ambientado nas montanhas de Adirondack, o thriller alterna entre duas linhas do tempo para acompanhar o desaparecimento misterioso de dois irmãos da mesma família com quatorze anos de diferença.
              </p>
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-amber-900 text-xs">
                <strong>Avisos de conteúdo:</strong> desaparecimento, tensão psicológica, luto e dinâmicas familiares complexas.
              </div>
              <div className="bg-slate-50 rounded-xl p-3 text-xs text-slate-600">
                <strong>Dica para o encontro de 30/01:</strong> anote suas teorias sobre a relação entre os funcionários do acampamento e a família Van Laar!
              </div>
            </div>
            <button
              onClick={() => setShowMagazine(false)}
              className="mt-5 w-full bg-[#8B0000] hover:bg-[#6e0000] text-white font-semibold py-2.5 rounded-full transition"
            >
              Fechar revista
            </button>
          </div>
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
            <h3 className="text-xl font-bold font-serif italic text-[#8B0000]">Adicionar livro à estante</h3>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Título do livro *</label>
              <input
                type="text"
                required
                value={newBookTitle}
                onChange={(e) => setNewBookTitle(e.target.value)}
                placeholder="Ex: Amor Teoricamente"
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#8B0000]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Autor(a)</label>
              <input
                type="text"
                value={newBookAuthor}
                onChange={(e) => setNewBookAuthor(e.target.value)}
                placeholder="Ex: Ali Hazelwood"
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#8B0000]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Mês / Ano</label>
              <input
                type="text"
                value={newBookMonth}
                onChange={(e) => setNewBookMonth(e.target.value)}
                placeholder="Ex: dez/2026"
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#8B0000]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Link da imagem da capa (opcional)</label>
              <input
                type="url"
                value={newBookCover}
                onChange={(e) => setNewBookCover(e.target.value)}
                placeholder="https://..."
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#8B0000]"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-[#8B0000] hover:bg-[#6e0000] text-white font-semibold py-2.5 rounded-full transition"
            >
              Salvar na estante
            </button>
          </form>
        </div>
      )}

      {/* Navbar Superior */}
      <header className="max-w-6xl mx-auto px-6 h-20 flex items-center justify-between">
        <button
          onClick={() => setActiveTab('inicio')}
          className="flex items-center gap-3 text-left"
        >
          <img
            src="/logo.jpg"
            alt="Logo Clube do Ando"
            className="w-11 h-11 rounded-full object-cover border-2 border-white/80 shadow-sm bg-white"
          />
          <span className="font-serif italic font-bold text-xl tracking-tight">
            Clube do Ando
          </span>
        </button>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
          <button
            onClick={() => setActiveTab('comunidade')}
            className={`transition ${
              activeTab === 'comunidade' ? 'text-white underline underline-offset-8' : 'text-white/85 hover:text-white'
            }`}
          >
            Comunidade
          </button>
          <button
            onClick={() => setActiveTab('ranking')}
            className={`transition ${
              activeTab === 'ranking' ? 'text-white underline underline-offset-8' : 'text-white/85 hover:text-white'
            }`}
          >
            Ranking & Selos
          </button>
          <button
            onClick={() => setActiveTab('cronograma')}
            className={`transition ${
              activeTab === 'cronograma' ? 'text-white underline underline-offset-8' : 'text-white/85 hover:text-white'
            }`}
          >
            Cronograma
          </button>
          <button
            onClick={scrollToStreakCalendar}
            className="text-white/85 hover:text-white transition"
          >
            Calendário
          </button>
          <button
            onClick={() => setActiveTab('cronograma')}
            className="bg-white text-[#8B0000] hover:bg-rose-50 font-semibold px-6 py-2.5 rounded-full transition shadow-sm"
          >
            Quero entrar
          </button>
        </nav>
      </header>

      {/* ABA INÍCIO (HERO + ESTANTE + ROTA DA OFENSIVA) */}
      {activeTab === 'inicio' && (
        <>
          {/* SEÇÃO 1: HERO EDITORIAL */}
          <section className="max-w-6xl mx-auto px-6 pt-10 pb-20 lg:pt-14">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-6 space-y-6">
                <h1 className="font-serif italic font-bold text-5xl sm:text-6xl leading-[1.08] tracking-tight">
                  Boas vindas ao<br />
                  portal oficial do<br />
                  #ClubeDoAndo
                </h1>

                <p className="text-base sm:text-lg text-white/90 max-w-md leading-relaxed">
                  Esse é o clube que une leitores em Aracaju e no mundo através das linhas, das páginas e de diferentes histórias
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <button
                    onClick={() => setActiveTab('cronograma')}
                    className="inline-flex items-center gap-2 bg-white text-[#8B0000] hover:bg-rose-50 font-semibold px-7 py-3.5 rounded-full transition shadow-md"
                  >
                    Quero entrar <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setActiveTab('cronograma')}
                    className="inline-flex items-center gap-2 border border-white/60 text-white hover:bg-white/10 font-medium px-7 py-3.5 rounded-full transition"
                  >
                    Cronograma
                  </button>
                </div>

                <div className="pt-4 grid grid-cols-2 gap-y-3 gap-x-4 max-w-md text-sm text-white/90">
                  <div className="flex items-center gap-2">
                    <Gift className="w-4 h-4 opacity-80" /> Gratuito
                  </div>
                  <div className="flex items-center gap-2">
                    <Globe className="w-4 h-4 opacity-80" /> Online e presencial
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 opacity-80" /> Encontro mensal
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 opacity-80" /> +100 leitores
                  </div>
                  <div className="flex items-center gap-2 col-span-2">
                    <MapPin className="w-4 h-4 opacity-80" /> Aracaju — Livraria Escariz & Google Meet
                  </div>
                </div>
              </div>

              {/* Card Dividido da Leitura Atual */}
              <div className="lg:col-span-6 flex justify-center lg:justify-end">
                <div className="bg-white text-slate-900 rounded-3xl overflow-hidden shadow-2xl w-full max-w-lg grid grid-cols-1 sm:grid-cols-12">
                  <div className="sm:col-span-5 bg-[#FCE4EC] p-6 flex items-center justify-center relative">
                    <div className="w-36 h-52 rounded-lg shadow-xl bg-gradient-to-br from-emerald-900 via-teal-800 to-slate-900 text-white p-4 flex flex-col justify-between relative">
                      <span className="text-[9px] uppercase tracking-widest text-emerald-200 font-semibold">
                        HarperCollins
                      </span>
                      <div>
                        <p className="font-serif italic font-bold text-lg leading-tight">
                          Ecos da Floresta
                        </p>
                        <p className="text-[11px] text-emerald-100 mt-1">Liz Moore</p>
                      </div>
                      <span className="text-[10px] text-emerald-200/80">Janeiro 2027</span>
                    </div>
                    <div className="absolute bottom-5 right-5 w-9 h-9 rounded-full bg-[#8B0000] text-white text-xs font-bold flex items-center justify-center border-2 border-white shadow-md">
                      +16
                    </div>
                  </div>

                  <div className="sm:col-span-7 p-6 sm:p-7 flex flex-col justify-between">
                    <div>
                      <p className="text-xs font-semibold text-slate-500 mb-2">Leitura atual</p>
                      <h2 className="font-serif italic font-bold text-2xl text-[#8B0000] leading-tight">
                        Ecos da Floresta
                      </h2>
                      <p className="text-sm text-slate-500 mt-1 mb-4">Liz Moore</p>

                      <div className="space-y-2.5 text-sm text-slate-700">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-[#8B0000]" />
                          <span>01/01 a 30/01</span>
                        </div>
                        <div className="flex items-start gap-2">
                          <BookOpen className="w-4 h-4 text-[#8B0000] mt-0.5 shrink-0" />
                          <span>Suspense, thriller psicológico e mistério</span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-6 pt-4 border-t border-slate-100">
                      <p className="text-xs text-slate-500 leading-relaxed mb-3">
                        Sem cronograma rígido: comece e leia no seu ritmo até os nossos encontros de 30/01.
                      </p>
                      <button
                        onClick={() => setShowMagazine(true)}
                        className="text-xs font-semibold text-[#8B0000] hover:underline inline-flex items-center gap-1"
                      >
                        Abrir revista do livro <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* SEÇÃO 2: LIVROS LIDOS COM O CLUBE */}
          <section className="bg-[#FCE4EC] text-slate-900 py-16">
            <div className="max-w-6xl mx-auto px-6">
              <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
                <div>
                  <h2 className="text-3xl font-bold text-[#2b0f10] tracking-tight">
                    Livros lidos com o clube
                  </h2>
                  <p className="text-sm text-slate-600 mt-1">
                    Veja o que já lemos, do mais recente ao primeiro livro.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setShowAddBook(true)}
                    className="inline-flex items-center gap-1.5 bg-[#8B0000] hover:bg-[#6e0000] text-white text-xs font-semibold px-4 py-2 rounded-full transition shadow-sm mr-2"
                  >
                    <Plus className="w-3.5 h-3.5" /> Adicionar livro
                  </button>
                  <button
                    onClick={() => scrollShelf('left')}
                    className="w-9 h-9 rounded-full border border-[#8B0000]/40 text-[#8B0000] hover:bg-[#8B0000] hover:text-white flex items-center justify-center transition"
                    aria-label="Anterior"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => scrollShelf('right')}
                    className="w-9 h-9 rounded-full border border-[#8B0000]/40 text-[#8B0000] hover:bg-[#8B0000] hover:text-white flex items-center justify-center transition"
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

                    <div className="h-1 bg-[#8B0000] w-full mt-2 rounded-full" />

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

          {/* SEÇÃO 3: ROTA DA OFENSIVA (CALENDÁRIO JANEIRO 2027) */}
          <section id="rota-da-ofensiva" className="bg-white text-slate-900 py-16 scroll-mt-6">
            <div className="max-w-6xl mx-auto px-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                <div className="lg:col-span-5 space-y-4">
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider bg-blue-50 text-blue-700 px-3 py-1 rounded-full">
                    <Flame className="w-3.5 h-3.5 text-blue-600" /> Rota da Ofensiva
                  </div>
                  <h2 className="text-3xl font-bold text-slate-900 tracking-tight">
                    Calendário de Janeiro 2027
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Clique em qualquer dia do calendário para registrar sua presença de leitura no site. Cada dia registrado fica destacado em <strong className="text-blue-600">azul</strong>!
                  </p>
                  <div className="flex flex-wrap gap-3 pt-2">
                    <div className="bg-blue-50 border border-blue-200 rounded-2xl px-4 py-3">
                      <p className="text-xs text-blue-700 font-medium">Dias registrados</p>
                      <p className="text-2xl font-bold text-blue-700">{streakDays} dias</p>
                    </div>
                    <div className="bg-rose-50 border border-rose-200 rounded-2xl px-4 py-3">
                      <p className="text-xs text-[#8B0000] font-medium">Seus pontos</p>
                      <p className="text-2xl font-bold text-[#8B0000]">{points} pts</p>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-7">
                  <div className="bg-slate-50 border border-slate-200 rounded-3xl p-6 shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-bold text-lg text-slate-900">Janeiro 2027</h3>
                      <div className="flex items-center gap-3 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1.5">
                          <span className="w-3 h-3 rounded-full bg-blue-600 inline-block" /> Presença registrada
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-7 gap-2 text-center text-xs font-semibold text-slate-500 mb-2">
                      {WEEKDAYS.map((wd) => (
                        <div key={wd} className="py-1">{wd}</div>
                      ))}
                    </div>

                    <div className="grid grid-cols-7 gap-2">
                      {Array.from({ length: JAN_2027_START_WEEKDAY }).map((_, i) => (
                        <div key={`empty-${i}`} className="h-11" />
                      ))}

                      {Array.from({ length: JAN_2027_DAYS }).map((_, i) => {
                        const day = i + 1;
                        const isChecked = checkedDaysJan2027.includes(day);
                        return (
                          <button
                            key={day}
                            onClick={() => handleToggleDay(day)}
                            className={`h-11 rounded-xl font-semibold text-sm transition flex items-center justify-center ${
                              isChecked
                                ? 'bg-blue-600 text-white shadow-sm hover:bg-blue-700'
                                : 'bg-white text-slate-700 border border-slate-200 hover:border-blue-400 hover:bg-blue-50'
                            }`}
                          >
                            {day}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </>
      )}

      {/* OUTRAS ABAS (Comunidade, Ranking & Selos, Cronograma) */}
      {activeTab !== 'inicio' && (
        <main className="max-w-5xl mx-auto px-6 py-8 pb-20">
          {activeTab === 'comunidade' && (
            <div className="max-w-2xl mx-auto space-y-6">
              <form onSubmit={handleCreatePost} className="bg-white text-slate-900 rounded-3xl p-5 shadow-xl">
                <textarea
                  rows="3"
                  value={newPostText}
                  onChange={(e) => setNewPostText(e.target.value)}
                  placeholder="Compartilhe uma teoria, citação ou reação sobre Ecos da Floresta..."
                  className="w-full resize-none border border-slate-200 rounded-2xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#8B0000]"
                />
                <div className="flex flex-wrap items-center justify-between gap-3 mt-3">
                  <label className="flex items-center gap-2 text-xs font-medium text-slate-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={newPostSpoiler}
                      onChange={(e) => setNewPostSpoiler(e.target.checked)}
                      className="rounded text-[#8B0000]"
                    />
                    Contém spoiler
                  </label>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 bg-[#8B0000] hover:bg-[#6e0000] text-white text-sm font-semibold px-5 py-2 rounded-full transition"
                  >
                    <Plus className="w-4 h-4" /> Publicar (+15 pts)
                  </button>
                </div>
              </form>

              <div className="space-y-4">
                {posts.map((post) => {
                  const isHidden = post.spoiler && !revealedSpoilers[post.id];
                  return (
                    <div key={post.id} className="bg-white text-slate-900 rounded-3xl p-5 shadow-xl">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-rose-100 text-[#8B0000] font-bold flex items-center justify-center">
                            {post.avatar}
                          </div>
                          <div>
                            <p className="font-semibold text-sm">{post.author}</p>
                            <p className="text-xs text-slate-500">{post.handle} • {post.time}</p>
                          </div>
                        </div>
                        {post.spoiler && (
                          <span className="text-[11px] font-semibold bg-rose-50 text-[#8B0000] border border-rose-200 px-2.5 py-0.5 rounded-full">
                            Spoiler
                          </span>
                        )}
                      </div>

                      {isHidden ? (
                        <div className="bg-slate-100 rounded-2xl p-4 text-center">
                          <p className="text-xs text-slate-500 mb-2">Este comentário contém spoiler de Ecos da Floresta.</p>
                          <button
                            onClick={() => setRevealedSpoilers({ ...revealedSpoilers, [post.id]: true })}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8B0000]"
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

                      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-4 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <MessageSquare className="w-3.5 h-3.5" /> {post.likes} reações
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'ranking' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white text-slate-900 rounded-3xl p-6 shadow-xl">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-bold text-lg flex items-center gap-2 font-serif italic">
                    <Trophy className="w-5 h-5 text-amber-500" /> Ranking do Clube
                  </h2>
                  <div className="flex bg-slate-100 p-1 rounded-full text-xs font-semibold">
                    <button
                      onClick={() => setRankingMode('mensal')}
                      className={`px-3 py-1 rounded-full transition ${rankingMode === 'mensal' ? 'bg-white shadow-sm text-[#8B0000]' : 'text-slate-500'}`}
                    >
                      Mensal
                    </button>
                    <button
                      onClick={() => setRankingMode('geral')}
                      className={`px-3 py-1 rounded-full transition ${rankingMode === 'geral' ? 'bg-white shadow-sm text-[#8B0000]' : 'text-slate-500'}`}
                    >
                      Geral
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  {membersRanking.map((m, idx) => (
                    <div key={m.name} className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-100">
                      <div className="flex items-center gap-3">
                        <span className="w-6 text-center font-bold text-sm text-slate-400">#{idx + 1}</span>
                        <div className="w-9 h-9 rounded-full bg-[#8B0000] text-white font-bold flex items-center justify-center text-sm">
                          {m.avatar}
                        </div>
                        <span className="font-semibold text-sm">{m.name}</span>
                      </div>
                      <span className="font-bold text-sm text-[#8B0000]">{m[rankingMode]} pts</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white text-slate-900 rounded-3xl p-6 shadow-xl">
                <h2 className="font-bold text-lg flex items-center gap-2 mb-4 font-serif italic">
                  <Award className="w-5 h-5 text-[#8B0000]" /> Selos & Conquistas
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {badges.map((b) => (
                    <div
                      key={b.id}
                      className={`p-4 rounded-2xl border transition ${
                        b.unlocked ? 'bg-rose-50/60 border-rose-200' : 'bg-slate-50 border-slate-200 opacity-60'
                      }`}
                    >
                      <div className="text-2xl mb-2">{b.icon}</div>
                      <p className="font-bold text-sm text-slate-900">{b.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{b.desc}</p>
                      <p className="text-[11px] font-semibold mt-2 text-[#8B0000]">
                        {b.unlocked ? 'Desbloqueado ✓' : 'Bloqueado'}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'cronograma' && (
            <div className="max-w-3xl mx-auto space-y-4">
              <h2 className="font-serif italic font-bold text-3xl mb-4">Cronograma de Encontros</h2>
              {events.map((ev) => (
                <div key={ev.id} className="bg-white text-slate-900 rounded-3xl p-6 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider bg-rose-50 text-[#8B0000] px-2.5 py-0.5 rounded-full mb-2">
                      {ev.type === 'presencial' ? <MapPin className="w-3 h-3" /> : <Video className="w-3 h-3" />}
                      {ev.type === 'presencial' ? 'Presencial' : 'Online'}
                    </span>
                    <h3 className="font-bold text-base text-slate-900">{ev.title}</h3>
                    <p className="text-sm text-slate-500 mt-0.5">{ev.date}</p>
                    <p className="text-xs text-slate-500 mt-1">{ev.location}</p>
                  </div>
                  <button
                    onClick={() => handleToggleRSVP(ev.id)}
                    className={`inline-flex items-center justify-center gap-1.5 px-6 py-2.5 rounded-full font-semibold text-sm transition shrink-0 ${
                      ev.confirmed
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-[#8B0000] hover:bg-[#6e0000] text-white'
                    }`}
                  >
                    {ev.confirmed ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" /> Presença confirmada
                      </>
                    ) : (
                      `Confirmar (+${ev.pointsReward} pts)`
                    )}
                  </button>
                </div>
              ))}
            </div>
          )}
        </main>
      )}
    </div>
  );
}
