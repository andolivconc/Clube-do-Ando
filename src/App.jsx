import React, { useState } from 'react';
import {
  BookOpen,
  Users,
  Trophy,
  Calendar,
  Flame,
  Eye,
  EyeOff,
  CheckCircle2,
  Sparkles,
  MessageSquare,
  Bell,
  X,
  Plus,
  Award,
  MapPin,
  Video
} from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState('inicio');
  const [currentPage, setCurrentPage] = useState(142);
  const totalPages = 432;
  const [points, setPoints] = useState(340);
  const [streakDays, setStreakDays] = useState(12);
  const [checkedInToday, setCheckedInToday] = useState(false);
  const [showMagazine, setShowMagazine] = useState(false);
  const [rankingMode, setRankingMode] = useState('mensal');
  const [toast, setToast] = useState(null);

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

  // Eventos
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
    { id: 2, title: 'Rota da Ofensiva 7d', desc: '7 dias seguidos registrando leitura', unlocked: streakDays >= 7, icon: '🔥' },
    { id: 3, title: 'Sem Spoiler!', desc: 'Publicou com tag de spoiler na comunidade', unlocked: posts.some(p => p.spoiler), icon: '🛡️' },
    { id: 4, title: 'Presença Confirmada', desc: 'Confirmou presença em um encontro', unlocked: events.some(e => e.confirmed), icon: '📅' },
  ];

  const triggerBotAlert = (message) => {
    setToast(message);
    setTimeout(() => setToast(null), 4000);
  };

  const handleUpdateProgress = (e) => {
    const val = Math.min(totalPages, Math.max(0, Number(e.target.value) || 0));
    setCurrentPage(val);
  };

  const handleSaveProgress = () => {
    const pct = Math.round((currentPage / totalPages) * 100);
    setPoints((p) => p + 10);
    triggerBotAlert(`O Arauto do Ando: Progresso atualizado para ${pct}% (${currentPage}/${totalPages} págs) • +10 pts!`);
  };

  const handleCreatePost = (e) => {
    e.preventDefault();
    if (!newPostText.trim()) return;
    const newPost = {
      id: Date.now(),
      author: 'Andrey (Ando)',
      handle: '@andolivconc',
      avatar: 'A',
      time: 'agora',
      content: newPostText.trim(),
      spoiler: newPostSpoiler,
      likes: 0,
    };
    setPosts([newPost, ...posts]);
    setNewPostText('');
    setNewPostSpoiler(false);
    setPoints((p) => p + 15);
    triggerBotAlert('O Arauto do Ando: Nova publicação no feed da comunidade • +15 pts!');
  };

  const handleCheckIn = () => {
    if (checkedInToday) return;
    setCheckedInToday(true);
    setStreakDays((d) => d + 1);
    setPoints((p) => p + 25);
    triggerBotAlert(`O Arauto do Ando: Check-in feito! Ofensiva subiu para ${streakDays + 1} dias • +25 pts!`);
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

  const progressPercent = Math.round((currentPage / totalPages) * 100);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20 md:pb-10">
      {/* Notificação estilo Bot WhatsApp */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm bg-emerald-950 text-emerald-50 border border-emerald-700 rounded-2xl shadow-2xl p-4 flex items-start gap-3 animate-bounce">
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
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl relative">
            <button
              onClick={() => setShowMagazine(false)}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 text-slate-500"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full mb-3">
              <Sparkles className="w-3.5 h-3.5" /> Revista do Livro • Janeiro 2027
            </div>
            <h2 className="text-2xl font-bold text-slate-900">Ecos da Floresta</h2>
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
              className="mt-5 w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 rounded-xl transition"
            >
              Fechar revista
            </button>
          </div>
        </div>
      )}

      {/* Cabeçalho */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold shadow-sm">
              #
            </div>
            <div>
              <h1 className="font-bold text-base leading-tight">Portal #ClubeDoAndo</h1>
              <p className="text-[11px] text-slate-500 leading-none">Comunidade literária @andolivconc</p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden sm:flex items-center gap-1.5 bg-amber-50 text-amber-700 border border-amber-200 px-3 py-1.5 rounded-full text-xs font-semibold">
              <Flame className="w-3.5 h-3.5 text-amber-500" /> {streakDays} dias
            </div>
            <div className="flex items-center gap-1.5 bg-indigo-50 text-indigo-700 border border-indigo-200 px-3 py-1.5 rounded-full text-xs font-semibold">
              <Trophy className="w-3.5 h-3.5 text-indigo-600" /> {points} pts
            </div>
          </div>
        </div>

        {/* Navegação */}
        <nav className="max-w-5xl mx-auto px-4 flex gap-2 overflow-x-auto pb-2 sm:pb-0">
          {[
            { id: 'inicio', label: 'Início', icon: BookOpen },
            { id: 'comunidade', label: 'Comunidade', icon: Users },
            { id: 'ranking', label: 'Ranking & Selos', icon: Trophy },
            { id: 'calendario', label: 'Calendário', icon: Calendar },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium border-b-2 transition whitespace-nowrap ${
                  active
                    ? 'border-indigo-600 text-indigo-600'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Conteúdo Principal */}
      <main className="max-w-5xl mx-auto px-4 py-6">
        {/* ABA: INÍCIO */}
        {activeTab === 'inicio' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-gradient-to-br from-indigo-900 via-indigo-800 to-slate-900 text-white rounded-3xl p-6 shadow-lg">
                <span className="inline-block text-xs font-semibold uppercase tracking-wider bg-white/15 px-3 py-1 rounded-full mb-3">
                  Leitura do Mês • Janeiro 2027
                </span>
                <h2 className="text-3xl font-bold mb-1">Ecos da Floresta</h2>
                <p className="text-indigo-200 text-sm mb-5">Liz Moore • Editora HarperCollins</p>

                <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 mb-5">
                  <div className="flex items-center justify-between text-xs font-medium mb-2">
                    <span>Seu progresso</span>
                    <span>{progressPercent}% ({currentPage} de {totalPages} páginas)</span>
                  </div>
                  <div className="w-full h-3 bg-white/20 rounded-full overflow-hidden mb-3">
                    <div
                      className="h-full bg-emerald-400 rounded-full transition-all duration-300"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="number"
                      min="0"
                      max={totalPages}
                      value={currentPage}
                      onChange={handleUpdateProgress}
                      className="w-24 bg-white text-slate-900 rounded-xl px-3 py-1.5 text-sm font-semibold focus:outline-none"
                    />
                    <button
                      onClick={handleSaveProgress}
                      className="bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-semibold px-4 py-1.5 rounded-xl transition"
                    >
                      Salvar progresso (+10 pts)
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={() => setShowMagazine(true)}
                    className="bg-white text-indigo-900 hover:bg-indigo-50 text-sm font-semibold px-4 py-2 rounded-xl transition"
                  >
                    Abrir Revista do Livro
                  </button>
                  <button
                    onClick={() => setActiveTab('calendario')}
                    className="bg-white/15 hover:bg-white/25 text-white text-sm font-medium px-4 py-2 rounded-xl transition"
                  >
                    Ver encontros de 30/01
                  </button>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm">
                <div className="flex items-center gap-2 mb-3">
                  <Flame className="w-5 h-5 text-amber-500" />
                  <h3 className="font-bold">Rota da Ofensiva</h3>
                </div>
                <p className="text-sm text-slate-600 mb-4">
                  Você está em uma sequência de <strong>{streakDays} dias</strong> consecutivos no clube!
                </p>
                <button
                  onClick={handleCheckIn}
                  disabled={checkedInToday}
                  className={`w-full py-2.5 rounded-xl font-semibold text-sm transition ${
                    checkedInToday
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-default'
                      : 'bg-amber-500 hover:bg-amber-600 text-white'
                  }`}
                >
                  {checkedInToday ? 'Check-in de hoje concluído ✓' : 'Fazer Check-in Diário (+25 pts)'}
                </button>
              </div>

              <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm">
                <h3 className="font-bold mb-3 flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-indigo-600" /> Próximos Encontros
                </h3>
                <div className="space-y-3 text-sm">
                  {events.map((ev) => (
                    <div key={ev.id} className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                      <p className="font-semibold text-slate-800">{ev.type === 'presencial' ? 'Presencial' : 'Online'} • 30/01</p>
                      <p className="text-xs text-slate-500 mt-0.5">{ev.location}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ABA: COMUNIDADE */}
        {activeTab === 'comunidade' && (
          <div className="max-w-2xl mx-auto space-y-6">
            <form onSubmit={handleCreatePost} className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm">
              <textarea
                rows="3"
                value={newPostText}
                onChange={(e) => setNewPostText(e.target.value)}
                placeholder="Compartilhe uma teoria, citação ou reação sobre Ecos da Floresta..."
                className="w-full resize-none border border-slate-200 rounded-2xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <div className="flex flex-wrap items-center justify-between gap-3 mt-3">
                <label className="flex items-center gap-2 text-xs font-medium text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newPostSpoiler}
                    onChange={(e) => setNewPostSpoiler(e.target.checked)}
                    className="rounded text-indigo-600"
                  />
                  Contém spoiler
                </label>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-4 py-2 rounded-xl transition"
                >
                  <Plus className="w-4 h-4" /> Publicar (+15 pts)
                </button>
              </div>
            </form>

            <div className="space-y-4">
              {posts.map((post) => {
                const isHidden = post.spoiler && !revealedSpoilers[post.id];
                return (
                  <div key={post.id} className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center">
                          {post.avatar}
                        </div>
                        <div>
                          <p className="font-semibold text-sm">{post.author}</p>
                          <p className="text-xs text-slate-500">{post.handle} • {post.time}</p>
                        </div>
                      </div>
                      {post.spoiler && (
                        <span className="text-[11px] font-semibold bg-rose-50 text-rose-600 border border-rose-200 px-2.5 py-0.5 rounded-full">
                          Spoiler
                        </span>
                      )}
                    </div>

                    {isHidden ? (
                      <div className="bg-slate-100 rounded-2xl p-4 text-center">
                        <p className="text-xs text-slate-500 mb-2">Este comentário contém spoiler de Ecos da Floresta.</p>
                        <button
                          onClick={() => setRevealedSpoilers({ ...revealedSpoilers, [post.id]: true })}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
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

        {/* ABA: RANKING & SELOS */}
        {activeTab === 'ranking' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-lg flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-amber-500" /> Ranking do Clube
                </h2>
                <div className="flex bg-slate-100 p-1 rounded-xl text-xs font-semibold">
                  <button
                    onClick={() => setRankingMode('mensal')}
                    className={`px-3 py-1 rounded-lg transition ${rankingMode === 'mensal' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500'}`}
                  >
                    Mensal
                  </button>
                  <button
                    onClick={() => setRankingMode('geral')}
                    className={`px-3 py-1 rounded-lg transition ${rankingMode === 'geral' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500'}`}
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
                      <div className="w-9 h-9 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center text-sm">
                        {m.avatar}
                      </div>
                      <span className="font-semibold text-sm">{m.name}</span>
                    </div>
                    <span className="font-bold text-sm text-indigo-600">{m[rankingMode]} pts</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm">
              <h2 className="font-bold text-lg flex items-center gap-2 mb-4">
                <Award className="w-5 h-5 text-indigo-600" /> Selos & Conquistas
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {badges.map((b) => (
                  <div
                    key={b.id}
                    className={`p-4 rounded-2xl border transition ${
                      b.unlocked ? 'bg-indigo-50/60 border-indigo-200' : 'bg-slate-50 border-slate-200 opacity-60'
                    }`}
                  >
                    <div className="text-2xl mb-2">{b.icon}</div>
                    <p className="font-bold text-sm text-slate-900">{b.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{b.desc}</p>
                    <p className="text-[11px] font-semibold mt-2 text-indigo-600">
                      {b.unlocked ? 'Desbloqueado ✓' : 'Bloqueado'}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ABA: CALENDÁRIO */}
        {activeTab === 'calendario' && (
          <div className="max-w-3xl mx-auto space-y-4">
            <h2 className="font-bold text-xl mb-2">Calendário de Encontros</h2>
            {events.map((ev) => (
              <div key={ev.id} className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider bg-indigo-50 text-indigo-600 px-2.5 py-0.5 rounded-full mb-2">
                    {ev.type === 'presencial' ? <MapPin className="w-3 h-3" /> : <Video className="w-3 h-3" />}
                    {ev.type === 'presencial' ? 'Presencial' : 'Online'}
                  </span>
                  <h3 className="font-bold text-base text-slate-900">{ev.title}</h3>
                  <p className="text-sm text-slate-500 mt-0.5">{ev.date}</p>
                  <p className="text-xs text-slate-500 mt-1">{ev.location}</p>
                </div>
                <button
                  onClick={() => handleToggleRSVP(ev.id)}
                  className={`inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl font-semibold text-sm transition shrink-0 ${
                    ev.confirmed
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-indigo-600 hover:bg-indigo-700 text-white'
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
    </div>
  );
}
