import React, { useState, useRef, useEffect, useMemo } from 'react';
import { db, auth } from './firebase';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import {
  collection,
  addDoc,
  deleteDoc,
  updateDoc,
  setDoc,
  arrayUnion,
  doc,
  getDocs,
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
  RefreshCw,
} from 'lucide-react';
import {
  ADMIN_EMAIL,
  FORM_URL,
  INDICATIONS_FORM_URL,
  CLUBS_DROPDOWN,
  CLUB_FILTERS,
  CLUB_CARDS,
  CLUB_CARD_THEMES,
  CLUB_CATALOGS,
  FEATURED_SLIDES,
  INITIAL_READ_BOOKS,
} from './data/clubs';
import { DESENCALHANDO_CATEGORIES } from './data/challenges';
import {
  MONTH_NAMES,
  formatDateKeyBR,
  getCurrentSunSatWeekKey,
  getCurrentSunSatRange,
  parseBookMonthSortValue,
  formatTimeAgo,
} from './utils/dates';
import {
  WEEKDAYS,
  JAN_2027_START_WEEKDAY,
  JAN_2027_DAYS,
  MONTHS_2027,
  getVisibleMonths2027,
  SCHEDULE_JAN_2027,
} from './data/schedule';
import { PARTICIPANTS } from './data/participants';

const STICKERS_CATALOG = Array.from({ length: 12 }, (_, i) => ({
  id: i + 1,
  name: `Figurinha ${i + 1}`,
  imageUrl: `/figurinha-${i + 1}.png`,
}));

const STAMPS_CATALOG = MONTH_NAMES.map((month, i) => ({
  id: i + 1,
  name: month,
  month,
  imageUrl: `/selo-${i + 1}.png`,
}));

const getMemberAuthEmail = (handle) => {
  const clean = String(handle || '')
    .trim()
    .toLowerCase()
    .replace(/^@+/, '')
    .replace(/[^a-z0-9._-]/g, '');
  return `${clean}@clubedoando.app`;
};

const resolvePublicPhotoUrl = (rawValue) => {
  const value = String(rawValue || '').trim();
  if (!value) return '';

  if (/^https?:\/\//i.test(value)) {
    return value;
  }

  const normalizedSlashes = value.replace(/^\/+/, '');
  const hasExtension = /\.(png|jpe?g|webp|gif)$/i.test(normalizedSlashes);

  if (hasExtension) {
    return `/${normalizedSlashes}`;
  }

  const slug = normalizedSlashes
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '');

  return slug ? `/${slug}.jpg` : '';
};

const EMPTY_MEMBER_FORM = {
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
};

export default function App() {
  const VALID_TABS = [
    'inicio',
    'comunidade',
    'participantes',
    'resenhas',
    'conquistas',
    'cronograma',
    'rota',
    'desencalhando',
    'sabadando',
  ];

  const [activeTab, setActiveTab] = useState(() => {
    const hash = window.location.hash.replace('#', '');
    return VALID_TABS.includes(hash) ? hash : 'inicio';
  });

  const [clubsMenuOpen, setClubsMenuOpen] = useState(false);
  const [communityMenuOpen, setCommunityMenuOpen] = useState(false);
  const [projectsMenuOpen, setProjectsMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef(null);
  const communityDropdownRef = useRef(null);
  const projectsDropdownRef = useRef(null);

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

  // Exclusão com senha de Administrador
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [adminPasswordInput, setAdminPasswordInput] = useState('');
  const [adminPasswordError, setAdminPasswordError] = useState('');

  // Painel Admin de Participantes
  const [extraParticipants, setExtraParticipants] = useState([]);
  const [showAddMember, setShowAddMember] = useState(false);
  const [adminUnlocked, setAdminUnlocked] = useState(false);
  const [adminPanelTab, setAdminPanelTab] = useState('cadastrar');
  const [editMemberSearch, setEditMemberSearch] = useState('');
  const [editingMemberId, setEditingMemberId] = useState(null);
  const [memberAdminPass, setMemberAdminPass] = useState('');
  const [memberAdminError, setMemberAdminError] = useState('');
  const [showNewMemberPass, setShowNewMemberPass] = useState(false);
  const [newMember, setNewMember] = useState(EMPTY_MEMBER_FORM);

  // Ranking e comentários
  const [streaksDocs, setStreaksDocs] = useState([]);
  const [rankingMode, setRankingMode] = useState('mensal');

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

  // Respostas
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyMemberSearch, setReplyMemberSearch] = useState('');
  const [replyMemberDropdownOpen, setReplyMemberDropdownOpen] = useState(false);
  const [selectedReplyMember, setSelectedReplyMember] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [replySpoiler, setReplySpoiler] = useState(false);

  const [toast, setToast] = useState(null);
  const [brokenImages, setBrokenImages] = useState({});
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const slide = FEATURED_SLIDES[currentSlide];

  const scrollToSection = (sectionId) => {
    setActiveTab('inicio');
    setTimeout(() => {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 80);
  };

  const scrollToStreakCalendar = () => {
    setProjectsMenuOpen(false);
    setClubsMenuOpen(false);
    scrollToSection('rota-da-ofensiva');
  };

  useEffect(() => {
    if (activeTab === 'inicio') {
      window.history.replaceState(null, '', window.location.pathname);
      setIsBookReview(false);
      setSelectedReviewBook('');
      setReviewBookSearch('');
    } else {
      window.location.hash = activeTab;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeTab]);

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key !== 'Escape') return;
      setActiveMagazine(null);
      setActiveCatalogBook(null);
      setActiveAlbum(null);
      setShowPointsHistory(false);
      setSelectedCard(null);
      setCardPasswordTarget(null);
      setPendingParticipant(null);
      setPendingDesencalhandoUser(null);
      setConfirmDesencalhandoChallenge(null);
      setDeleteTarget(null);
      setShowAddBook(false);
      setShowAddMember(false);
      setAdminUnlocked(false);
      setEditingMemberId(null);
      setShowNewMemberPass(false);
      setClubsMenuOpen(false);
      setCommunityMenuOpen(false);
      setProjectsMenuOpen(false);
      setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, []);

  const handlePrevSlide = () => {
    setCurrentSlide((prev) => (prev === 0 ? FEATURED_SLIDES.length - 1 : prev - 1));
  };

  const handleNextSlide = () => {
    setCurrentSlide((prev) => (prev === FEATURED_SLIDES.length - 1 ? 0 : prev + 1));
  };

  useEffect(() => {
    if (activeTab !== 'inicio') return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % FEATURED_SLIDES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [activeTab, currentSlide]);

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
  const [showAddBook, setShowAddBook] = useState(false);
  const [newBookTitle, setNewBookTitle] = useState('');
  const [newBookAuthor, setNewBookAuthor] = useState('');
  const [newBookMonth, setNewBookMonth] = useState('jan/2027');
  const [newBookCover, setNewBookCover] = useState('');
  const eventsShelfRef = useRef(null);

  useEffect(() => {
    const hasOpenModal = Boolean(
      activeMagazine ||
        activeCatalogBook ||
        activeAlbum ||
        showPointsHistory ||
        selectedCard ||
        cardPasswordTarget ||
        pendingParticipant ||
        pendingDesencalhandoUser ||
        confirmDesencalhandoChallenge ||
        deleteTarget ||
        showAddBook ||
        showAddMember
    );

    document.body.style.overflow = hasOpenModal ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [
    activeMagazine,
    activeCatalogBook,
    activeAlbum,
    showPointsHistory,
    selectedCard,
    cardPasswordTarget,
    pendingParticipant,
    pendingDesencalhandoUser,
    confirmDesencalhandoChallenge,
    deleteTarget,
    showAddBook,
    showAddMember,
  ]);

  useEffect(() => {
    try {
      localStorage.setItem('clubedoando_read_books', JSON.stringify(readBooks));
    } catch {}
  }, [readBooks]);

  const availableReviewBooks = useMemo(() => {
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
  }, [readBooks]);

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

  const reviewsByBook = useMemo(() => {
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
  }, [posts, readBooks]);

  const goToBookReviews = (bookTitle) => {
    setFocusedReviewBook(bookTitle || '');
    setActiveCatalogBook(null);
    setActiveTab('resenhas');
    window.scrollTo({ top: 0, behavior: 'smooth' });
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

  const triggerBotAlert = (message) => {
    setToast(message);
    setTimeout(() => setToast(null), 4000);
  };

  const loadAllData = async (showFeedback = false) => {
    setIsRefreshing(true);
    try {
      const [commentsSnap, streaksSnap, desencSnap, participantsSnap] = await Promise.all([
        getDocs(query(collection(db, 'comments'), orderBy('createdAt', 'desc'))),
        getDocs(collection(db, 'streaks')),
        getDocs(collection(db, 'desencalhando')),
        getDocs(collection(db, 'participants')),
      ]);

      setPosts(commentsSnap.docs.map((docItem) => ({ id: docItem.id, ...docItem.data() })));
      setStreaksDocs(streaksSnap.docs.map((docItem) => ({ id: docItem.id, ...docItem.data() })));
      setDesencalhandoDocs(desencSnap.docs.map((docItem) => ({ id: docItem.id, ...docItem.data() })));
      setExtraParticipants(participantsSnap.docs.map((docItem) => ({ id: docItem.id, ...docItem.data() })));

      if (showFeedback) {
        triggerBotAlert('Dados atualizados com sucesso!');
      }
    } catch (err) {
      console.error('Erro ao carregar dados:', err);
      if (showFeedback) {
        triggerBotAlert('Não foi possível atualizar agora. Tente novamente.');
      }
    } finally {
      setIsRefreshing(false);
      setIsInitialLoading(false);
    }
  };

  useEffect(() => {
    loadAllData(false);
  }, []);

  const allParticipants = useMemo(
    () => [...PARTICIPANTS, ...extraParticipants],
    [extraParticipants]
  );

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
      const d = rev.createdAt ? new Date(rev.createdAt) : new Date();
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

    history.sort((a, b) => (a.sortKey < b.sortKey ? 1 : -1));

    const total = history.reduce((sum, item) => sum + item.points, 0);
    const mensal = history
      .filter((item) => item.isThisMonth)
      .reduce((sum, item) => sum + item.points, 0);
    const semanal = history
      .filter((item) => item.isInWeek)
      .reduce((sum, item) => sum + item.points, 0);

    return { total, mensal, semanal, history, allDates };
  };

  const membersRanking = useMemo(() => {
    return allParticipants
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
  }, [allParticipants, streaksDocs, desencalhandoDocs, posts, rankingMode, weekStart, weekEnd]);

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
      const d = new Date(p.createdAt);
      const sunday = new Date(d);
      sunday.setDate(d.getDate() - d.getDay());
      const postWeekKey = `${sunday.getFullYear()}-${String(sunday.getMonth() + 1).padStart(2, '0')}-${String(sunday.getDate()).padStart(2, '0')}`;
      return postWeekKey === currentWeekKey;
    }).length;
  };

  const handleUnlockStreak = async (e) => {
    e.preventDefault();
    if (!pendingParticipant) return;

    try {
      const authEmail = getMemberAuthEmail(pendingParticipant.handle);
      await signInWithEmailAndPassword(auth, authEmail, passwordInput);
      await signOut(auth);
    } catch {
      setPasswordError('Senha incorreta. Tente novamente.');
      return;
    }

    const streakDoc = streaksDocs.find((r) => r.id === pendingParticipant.id);
    const savedDates = Array.isArray(streakDoc?.dates) ? streakDoc.dates : [];

    setActiveStreakUser(pendingParticipant);
    setCheckedDates2027(savedDates);
    setPendingParticipant(null);
    setPasswordInput('');
    setPasswordError('');
    setStreakSearch('');
    setStreakDropdownOpen(false);
    triggerBotAlert(`Bem-vindo(a), ${pendingParticipant.name}! Sua Rota da Ofensiva foi desbloqueada.`);
  };

  const handleLockStreak = () => {
    setActiveStreakUser(null);
    setCheckedDates2027([]);
    triggerBotAlert('Sessão encerrada. Pesquise outro participante para acessar.');
  };

  const handleUnlockDesencalhando = async (e) => {
    e.preventDefault();
    if (!pendingDesencalhandoUser) return;

    try {
      const authEmail = getMemberAuthEmail(pendingDesencalhandoUser.handle);
      await signInWithEmailAndPassword(auth, authEmail, desencalhandoPassInput);
      await signOut(auth);
    } catch {
      setDesencalhandoPassError('Senha incorreta. Tente novamente.');
      return;
    }

    setActiveDesencalhandoUser(pendingDesencalhandoUser);
    setPendingDesencalhandoUser(null);
    setDesencalhandoPassInput('');
    setDesencalhandoPassError('');
    setDesencalhandoSearch('');
    setDesencalhandoDropdownOpen(false);
    triggerBotAlert(`Bem-vindo(a), ${pendingDesencalhandoUser.name}! Seus desafios do Desencalhando a Estante foram desbloqueados.`);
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
      setDesencalhandoDocs((prev) => {
        const exists = prev.some((d) => d.id === activeDesencalhandoUser.id);
        if (exists) {
          return prev.map((d) =>
            d.id === activeDesencalhandoUser.id
              ? { ...d, completed: [...(d.completed || []), entry] }
              : d
          );
        }
        return [
          ...prev,
          {
            id: activeDesencalhandoUser.id,
            handle: activeDesencalhandoUser.handle,
            name: activeDesencalhandoUser.name,
            completed: [entry],
          },
        ];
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

  const handleUnlockCard = async (e) => {
    e.preventDefault();
    if (!cardPasswordTarget) return;

    try {
      const authEmail = getMemberAuthEmail(cardPasswordTarget.handle);
      await signInWithEmailAndPassword(auth, authEmail, cardPasswordInput);
      await signOut(auth);
    } catch {
      setCardPasswordError('Senha incorreta. Digite a senha do dono desta carteirinha.');
      return;
    }

    setSelectedCard(cardPasswordTarget);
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
    setCheckedDates2027([...checkedDates2027, dateKey]);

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
      setStreaksDocs((prev) => {
        const exists = prev.some((d) => d.id === activeStreakUser.id);
        if (exists) {
          return prev.map((d) =>
            d.id === activeStreakUser.id
              ? { ...d, dates: Array.from(new Set([...(d.dates || []), dateKey])) }
              : d
          );
        }
        return [
          ...prev,
          {
            id: activeStreakUser.id,
            handle: activeStreakUser.handle,
            name: activeStreakUser.name,
            dates: [dateKey],
          },
        ];
      });
      triggerBotAlert(`Dia ${day}/${String(monthIndex + 1).padStart(2, '0')} marcado! +10 pts no ranking!`);
    } catch {
      triggerBotAlert('Presença salva aqui, mas houve um erro ao enviar para o ranking.');
    }
  };

  const scrollEventsShelf = (direction) => {
    if (!eventsShelfRef.current) return;
    eventsShelfRef.current.scrollBy({ left: direction === 'left' ? -260 : 260, behavior: 'smooth' });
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
    triggerBotAlert(`"${book.title}" foi adicionado aos livros lidos e já está disponível para resenha!`);
  };

  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (!selectedCommentMember) {
      triggerBotAlert('Pesquise e selecione seu usuário de membro antes de publicar!');
      return;
    }
    if (!newPostText.trim()) return;

    const shouldTreatAsReview = activeTab === 'comunidade' && isBookReview;

    if (shouldTreatAsReview) {
      if (getMemberReviewsThisWeekCount(selectedCommentMember) >= 2) {
        triggerBotAlert('Você já publicou 2 resenhas nesta semana (domingo a sábado). Volte no próximo domingo!');
        return;
      }
      if (!selectedReviewBook) {
        triggerBotAlert('Escolha o livro que você está resenhando!');
        return;
      }
      if (hasMemberReviewedBook(selectedCommentMember, selectedReviewBook)) {
        triggerBotAlert('Você já cadastrou uma resenha para este livro!');
        return;
      }
    }

    const reviewBookObj = availableReviewBooks.find((b) => b.title === selectedReviewBook);
    const currentWeekKey = getCurrentSunSatWeekKey();

    setIsSubmitting(true);
    try {
      const newPostData = {
        authorId: selectedCommentMember.id,
        author: selectedCommentMember.name,
        handle: selectedCommentMember.handle,
        avatar: selectedCommentMember.name.charAt(0).toUpperCase(),
        photoUrl: selectedCommentMember.photoUrl || '',
        createdAt: Date.now(),
        weekKey: currentWeekKey,
        content: newPostText.trim(),
        spoiler: newPostSpoiler,
        isReview: shouldTreatAsReview,
        reviewBook: shouldTreatAsReview ? selectedReviewBook : '',
        reviewClub: shouldTreatAsReview ? reviewBookObj?.club || '' : '',
        replies: [],
      };
      const docRef = await addDoc(collection(db, 'comments'), newPostData);
      setPosts((prev) => [{ id: docRef.id, ...newPostData }, ...prev]);
      setSelectedCommentMember(null);
      setCommentMemberSearch('');
      setNewPostText('');
      setNewPostSpoiler(false);
      setIsBookReview(false);
      setSelectedReviewBook('');
      setReviewBookSearch('');
      triggerBotAlert(
        shouldTreatAsReview
          ? 'Resenha publicada! Você ganhou +30 pontos no ranking!'
          : 'Seu comentário foi publicado no Mural de Conversas!'
      );
    } catch {
      triggerBotAlert('Erro ao publicar comentário. Tente novamente.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReplySubmit = async (e, postId) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (!selectedReplyMember) {
      triggerBotAlert('Pesquise e selecione seu usuário de membro para responder!');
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

    setIsSubmitting(true);
    try {
      await updateDoc(doc(db, 'comments', postId), {
        replies: arrayUnion(newReply),
      });
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId ? { ...p, replies: [...(p.replies || []), newReply] } : p
        )
      );
      setSelectedReplyMember(null);
      setReplyMemberSearch('');
      setReplyText('');
      setReplySpoiler(false);
      setReplyingTo(null);
      triggerBotAlert('Sua resposta foi publicada!');
    } catch {
      triggerBotAlert('Erro ao publicar resposta. Tente novamente.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmAdminDelete = async (e) => {
    e.preventDefault();
    if (!deleteTarget) return;

    setIsSubmitting(true);
    try {
      await signInWithEmailAndPassword(auth, ADMIN_EMAIL, adminPasswordInput);

      if (deleteTarget.type === 'post') {
        await deleteDoc(doc(db, 'comments', deleteTarget.post.id));
        setPosts((prev) => prev.filter((p) => p.id !== deleteTarget.post.id));
        triggerBotAlert('Comentário/resenha removido pelo administrador.');
      } else if (deleteTarget.type === 'reply') {
        const updatedReplies = (deleteTarget.post.replies || []).filter(
          (r) => r.id !== deleteTarget.reply.id
        );
        await updateDoc(doc(db, 'comments', deleteTarget.post.id), {
          replies: updatedReplies,
        });
        setPosts((prev) =>
          prev.map((p) =>
            p.id === deleteTarget.post.id ? { ...p, replies: updatedReplies } : p
          )
        );
        triggerBotAlert('Resposta removida pelo administrador.');
      } else if (deleteTarget.type === 'point') {
        const { item } = deleteTarget;
        if (item.type === 'desencalhando') {
          const userDoc = desencalhandoDocs.find((d) => d.id === item.meta.participantId);
          const updatedCompleted = (userDoc?.completed || []).filter(
            (c) => c.challengeId !== item.meta.challengeId
          );
          await updateDoc(doc(db, 'desencalhando', item.meta.participantId), {
            completed: updatedCompleted,
          });
          setDesencalhandoDocs((prev) =>
            prev.map((d) =>
              d.id === item.meta.participantId ? { ...d, completed: updatedCompleted } : d
            )
          );
          triggerBotAlert('Desafio removido! -25 pts e semana liberada para o participante.');
        } else if (item.type === 'streak') {
          const streakDoc = streaksDocs.find((d) => d.id === item.meta.participantId);
          const updatedDates = (streakDoc?.dates || []).filter(
            (dt) => dt !== item.meta.dateKey
          );
          await updateDoc(doc(db, 'streaks', item.meta.participantId), {
            dates: updatedDates,
          });
          setStreaksDocs((prev) =>
            prev.map((d) =>
              d.id === item.meta.participantId ? { ...d, dates: updatedDates } : d
            )
          );
          if (activeStreakUser?.id === item.meta.participantId) {
            setCheckedDates2027(updatedDates);
          }
          triggerBotAlert('Presença removida da Rota da Ofensiva (-10 pts).');
        } else if (item.type === 'review') {
          await deleteDoc(doc(db, 'comments', item.meta.reviewId));
          setPosts((prev) => prev.filter((p) => p.id !== item.meta.reviewId));
          triggerBotAlert('Resenha removida (-30 pts).');
        }
      }

      await signOut(auth);
      setDeleteTarget(null);
      setAdminPasswordInput('');
      setAdminPasswordError('');
    } catch {
      setAdminPasswordError('Senha de administrador incorreta.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenEditMember = (participant) => {
    setEditingMemberId(participant.id);
    setShowNewMemberPass(false);
    setNewMember({
      ...EMPTY_MEMBER_FORM,
      name: participant.name || '',
      handle: participant.handle || '',
      password: participant.password || '',
      platform: participant.platform || 'instagram',
      photoUrl: participant.photoUrl || '',
      mainClub: participant.mainClub || 'Clube do Ando',
      clubs: Array.isArray(participant.clubs) ? participant.clubs : [],
      joinDate: participant.joinDate || 'jan/2027',
      favBook: participant.favBook || '',
      favCharacter: participant.favCharacter || '',
      favGenre: participant.favGenre || '',
      favAuthor: participant.favAuthor || '',
      stickers: Array.isArray(participant.stickers) ? participant.stickers : [],
      stamps: Array.isArray(participant.stamps) ? participant.stamps : [],
    });
    setMemberAdminError('');
  };

  const handleSaveEditedMember = async (e) => {
    e.preventDefault();
    if (!editingMemberId) return;
    if (!newMember.name.trim() || !newMember.handle.trim()) {
      setMemberAdminError('Preencha pelo menos Nome e @ do participante.');
      return;
    }

    const cleanHandle = newMember.handle.trim().startsWith('@')
      ? newMember.handle.trim()
      : `@${newMember.handle.trim()}`;

    const trimmedPassword = String(newMember.password || '').trim();
    if (trimmedPassword && trimmedPassword.length < 6) {
      setMemberAdminError('A nova senha deve ter pelo menos 6 caracteres.');
      return;
    }

    setIsSubmitting(true);
    try {
      await signInWithEmailAndPassword(auth, ADMIN_EMAIL, memberAdminPass);

      const updatedData = {
        name: newMember.name.trim(),
        handle: cleanHandle,
        ...(trimmedPassword ? { password: trimmedPassword } : {}),
        platform: newMember.platform,
        photoUrl: resolvePublicPhotoUrl(newMember.photoUrl),
        mainClub: newMember.mainClub,
        clubs: Array.isArray(newMember.clubs) ? newMember.clubs : [],
        joinDate: newMember.joinDate.trim() || 'jan/2027',
        favBook: newMember.favBook.trim() || 'A preencher',
        favCharacter: newMember.favCharacter.trim() || 'A preencher',
        favGenre: newMember.favGenre.trim() || 'A preencher',
        favAuthor: newMember.favAuthor.trim() || 'A preencher',
        stickers: Array.isArray(newMember.stickers) ? newMember.stickers : [],
        stamps: Array.isArray(newMember.stamps) ? newMember.stamps : [],
      };

      const isExtra = extraParticipants.some((p) => p.id === editingMemberId);
      if (isExtra) {
        await updateDoc(doc(db, 'participants', editingMemberId), updatedData);
        setExtraParticipants((prev) =>
          prev.map((p) => (p.id === editingMemberId ? { ...p, ...updatedData } : p))
        );
      } else {
        await setDoc(doc(db, 'participants', editingMemberId), updatedData, { merge: true });
        setExtraParticipants((prev) => {
          const exists = prev.some((p) => p.id === editingMemberId);
          if (exists) {
            return prev.map((p) => (p.id === editingMemberId ? { ...p, ...updatedData } : p));
          }
          return [...prev, { id: editingMemberId, ...updatedData }];
        });
      }

      await signOut(auth);
      setMemberAdminPass('');
      setMemberAdminError('');
      triggerBotAlert(
        trimmedPassword
          ? `Dados e nova senha de ${updatedData.name} salvos!`
          : `Dados, selos e figurinhas de ${updatedData.name} salvos!`
      );
    } catch {
      setMemberAdminError('Senha de administrador incorreta ou erro ao salvar.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteMember = async () => {
    if (!editingMemberId) return;
    if (!memberAdminPass.trim()) {
      setMemberAdminError('Confirme a senha do administrador abaixo para excluir o cadastro.');
      return;
    }

    const memberName = newMember.name || 'este participante';
    if (
      !window.confirm(
        `Tem certeza que deseja excluir o cadastro de "${memberName}"? Esta ação remove o participante do site.`
      )
    ) {
      return;
    }

    setIsSubmitting(true);
    try {
      await signInWithEmailAndPassword(auth, ADMIN_EMAIL, memberAdminPass);
      await deleteDoc(doc(db, 'participants', editingMemberId));
      await signOut(auth);

      setExtraParticipants((prev) => prev.filter((p) => p.id !== editingMemberId));
      setEditingMemberId(null);
      setNewMember(EMPTY_MEMBER_FORM);
      setMemberAdminPass('');
      setMemberAdminError('');
      triggerBotAlert(`Cadastro de ${memberName} excluído com sucesso!`);
    } catch (err) {
      await signOut(auth).catch(() => {});
      setMemberAdminError(
        err?.code === 'auth/wrong-password' || err?.code === 'auth/invalid-credential'
          ? 'Senha de administrador incorreta.'
          : 'Erro ao excluir participante. Tente novamente.'
      );
    } finally {
      setIsSubmitting(false);
    }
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

    setIsSubmitting(true);
    try {
      await signInWithEmailAndPassword(auth, ADMIN_EMAIL, memberAdminPass);

      const memberEmail = getMemberAuthEmail(cleanHandle);
      try {
        await createUserWithEmailAndPassword(auth, memberEmail, newMember.password.trim());
      } catch (authErr) {
        await signOut(auth).catch(() => {});
        if (authErr?.code === 'auth/email-already-in-use') {
          setMemberAdminError('Já existe um usuário Auth cadastrado com esse @.');
          return;
        }
        if (authErr?.code === 'auth/weak-password') {
          setMemberAdminError('A senha deve ter pelo menos 6 caracteres.');
          return;
        }
        throw authErr;
      }

      await signInWithEmailAndPassword(auth, ADMIN_EMAIL, memberAdminPass);

      const memberData = {
        name: newMember.name.trim(),
        handle: cleanHandle,
        password: newMember.password.trim(),
        platform: newMember.platform,
        photoUrl: resolvePublicPhotoUrl(newMember.photoUrl),
        mainClub: newMember.mainClub,
        clubs: Array.isArray(newMember.clubs) ? newMember.clubs : [],
        joinDate: newMember.joinDate.trim() || 'jan/2027',
        favBook: newMember.favBook.trim() || 'A preencher',
        favCharacter: newMember.favCharacter.trim() || 'A preencher',
        favGenre: newMember.favGenre.trim() || 'A preencher',
        favAuthor: newMember.favAuthor.trim() || 'A preencher',
        stickers: Array.isArray(newMember.stickers) ? newMember.stickers : [],
        stamps: Array.isArray(newMember.stamps) ? newMember.stamps : [],
      };
      const docRef = await addDoc(collection(db, 'participants'), memberData);
      setExtraParticipants((prev) => [...prev, { id: docRef.id, ...memberData }]);

      await signOut(auth);
      setShowAddMember(false);
      setEditingMemberId(null);
      setMemberAdminPass('');
      setMemberAdminError('');
      setShowNewMemberPass(false);
      setNewMember(EMPTY_MEMBER_FORM);
      triggerBotAlert(`${newMember.name.trim()} cadastrado(a) com sucesso!`);
    } catch (err) {
      await signOut(auth).catch(() => {});
      setMemberAdminError(
        err?.code === 'auth/wrong-password' || err?.code === 'auth/invalid-credential'
          ? 'Senha de administrador incorreta.'
          : 'Erro ao cadastrar participante. Tente novamente.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const resolvedPreviewPhoto = resolvePublicPhotoUrl(newMember.photoUrl);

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
              {activeStreakUser.photoUrl ? (
                <img src={activeStreakUser.photoUrl} alt={activeStreakUser.name} className="w-full h-full object-cover" />
              ) : (
                <span className="font-serif italic font-bold text-lg">
                  {activeStreakUser.name.charAt(0).toUpperCase()}
                </span>
              )}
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

  const renderStreakRulesCard = () => (
    <div className="lg:col-span-5 bg-[#07244b] text-white rounded-3xl p-6 shadow-md space-y-3">
      <h3 className="font-serif italic font-bold text-xl">
        Como funciona a Rota da Ofensiva
      </h3>
      <ul className="space-y-2 text-xs sm:text-sm text-white/90 leading-relaxed list-disc pl-4">
        <li>
          Cada dia marcado vale <strong>+10 pontos</strong> no Ranking Semanal, Mensal e Geral.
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

  return (
    <div className="min-h-screen bg-[#07244b] text-white font-sans selection:bg-[#5ce1e6] selection:text-[#07244b]">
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

      {/* Painel Admin de Participantes */}
      {showAddMember && (
        <div
          onClick={() => {
            setShowAddMember(false);
            setAdminUnlocked(false);
            setEditingMemberId(null);
            setShowNewMemberPass(false);
          }}
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white text-slate-900 rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl relative space-y-4"
          >
            <button
              type="button"
              onClick={() => {
                setShowAddMember(false);
                setAdminUnlocked(false);
                setEditingMemberId(null);
                setShowNewMemberPass(false);
              }}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 text-slate-500"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-xl font-bold font-serif italic text-[#07244b]">
              Painel Admin — Participantes
            </h3>

            {!adminUnlocked ? (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setIsSubmitting(true);
                  try {
                    await signInWithEmailAndPassword(auth, ADMIN_EMAIL, memberAdminPass);
                    await signOut(auth);
                    setAdminUnlocked(true);
                    setMemberAdminError('');
                  } catch {
                    setMemberAdminError('Senha de administrador incorreta.');
                  } finally {
                    setIsSubmitting(false);
                  }
                }}
                className="space-y-3"
              >
                <label className="block text-xs font-bold text-rose-700">
                  Senha do Administrador *
                </label>
                <input
                  type="password"
                  required
                  autoFocus
                  value={memberAdminPass}
                  onChange={(e) => {
                    setMemberAdminPass(e.target.value);
                    setMemberAdminError('');
                  }}
                  placeholder="Digite a senha de administrador"
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
                />
                {memberAdminError && (
                  <p className="text-xs text-rose-600 font-semibold">{memberAdminError}</p>
                )}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-[#07244b] hover:bg-[#0c3366] text-white font-semibold py-2.5 rounded-full transition disabled:opacity-60"
                >
                  {isSubmitting ? 'Validando...' : 'Desbloquear painel'}
                </button>
              </form>
            ) : (
              <div className="space-y-4">
                <div className="flex gap-2 bg-slate-100 p-1 rounded-full w-fit text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => {
                      setAdminPanelTab('cadastrar');
                      setEditingMemberId(null);
                      setShowNewMemberPass(false);
                      setNewMember(EMPTY_MEMBER_FORM);
                    }}
                    className={`px-4 py-1.5 rounded-full ${
                      adminPanelTab === 'cadastrar' ? 'bg-[#07244b] text-white' : 'text-slate-600'
                    }`}
                  >
                    Cadastrar novo
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAdminPanelTab('editar');
                      setShowNewMemberPass(false);
                    }}
                    className={`px-4 py-1.5 rounded-full ${
                      adminPanelTab === 'editar' ? 'bg-[#07244b] text-white' : 'text-slate-600'
                    }`}
                  >
                    Editar existente
                  </button>
                </div>

                {adminPanelTab === 'editar' && (
                  <div className="space-y-2 bg-slate-50 border border-slate-200 rounded-2xl p-3">
                    <input
                      type="text"
                      value={editMemberSearch}
                      onChange={(e) => setEditMemberSearch(e.target.value)}
                      placeholder="Pesquisar participante pelo nome ou @..."
                      className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs"
                    />
                    {editMemberSearch.trim() && (
                      <div className="max-h-40 overflow-y-auto divide-y divide-slate-100 bg-white rounded-xl border border-slate-200">
                        {filterMembers(editMemberSearch).map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => {
                              handleOpenEditMember(p);
                              setEditMemberSearch('');
                            }}
                            className="w-full text-left px-3 py-2 text-xs hover:bg-blue-50 flex justify-between"
                          >
                            <span className="font-bold text-[#07244b]">{p.name}</span>
                            <span className="text-slate-500">{p.handle}</span>
                          </button>
                        ))}
                      </div>
                    )}
                    {editingMemberId && (
                      <p className="text-[11px] font-bold text-emerald-700">
                        Editando: {newMember.name} ({newMember.handle})
                      </p>
                    )}
                  </div>
                )}

                <form
                  onSubmit={adminPanelTab === 'editar' ? handleSaveEditedMember : handleAddMember}
                  className="space-y-3"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="font-bold text-slate-600">Nome *</label>
                      <input required value={newMember.name} onChange={(e) => setNewMember({ ...newMember, name: e.target.value })} className="w-full border border-slate-200 rounded-xl px-3 py-2 mt-1" />
                    </div>
                    <div>
                      <label className="font-bold text-slate-600">@ do perfil *</label>
                      <input required value={newMember.handle} onChange={(e) => setNewMember({ ...newMember, handle: e.target.value })} className="w-full border border-slate-200 rounded-xl px-3 py-2 mt-1" />
                    </div>
                    <div>
                      <label className="font-bold text-slate-600">
                        {adminPanelTab === 'editar'
                          ? 'Senha (ver / alterar — mín. 6 chars)'
                          : 'Senha (mín. 6 chars) *'}
                      </label>
                      <div className="relative mt-1">
                        <input
                          type={showNewMemberPass ? 'text' : 'password'}
                          required={adminPanelTab === 'cadastrar'}
                          minLength={6}
                          value={newMember.password}
                          onChange={(e) => setNewMember({ ...newMember, password: e.target.value })}
                          placeholder={
                            adminPanelTab === 'editar'
                              ? 'Digite nova senha ou veja a salva'
                              : 'Digite a senha'
                          }
                          className="w-full border border-slate-200 rounded-xl pl-3 pr-10 py-2"
                        />
                        <button
                          type="button"
                          onClick={() => setShowNewMemberPass((prev) => !prev)}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#07244b] transition"
                          aria-label={showNewMemberPass ? 'Ocultar senha' : 'Ver senha'}
                        >
                          {showNewMemberPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                      {adminPanelTab === 'editar' && (
                        <p className="text-[10px] text-slate-500 mt-1">
                          Nota: o Firebase Auth não expõe senhas antigas; aqui exibe a senha salva no cadastro (se houver) e permite definir uma nova.
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="font-bold text-slate-600">Clube Principal</label>
                      <select
                        value={newMember.mainClub}
                        onChange={(e) => {
                          const nextMain = e.target.value;
                          setNewMember((prev) => ({
                            ...prev,
                            mainClub: nextMain,
                            clubs: (prev.clubs || []).filter((c) => c !== nextMain),
                          }));
                        }}
                        className="w-full border border-slate-200 rounded-xl px-3 py-2 mt-1 bg-white"
                      >
                        <option value="Clube do Ando">Clube do Ando</option>
                        <option value="Clube Entre Linhas">Clube Entre Linhas</option>
                        <option value="Clube Leituras Nacionais">Clube Leituras Nacionais</option>
                        <option value="Clube Intergaláctico">Clube Intergaláctico</option>
                      </select>
                    </div>
                    <div>
                      <label className="font-bold text-slate-600">Rede social</label>
                      <select value={newMember.platform} onChange={(e) => setNewMember({ ...newMember, platform: e.target.value })} className="w-full border border-slate-200 rounded-xl px-3 py-2 mt-1 bg-white">
                        <option value="instagram">Instagram</option>
                        <option value="twitch">Twitch</option>
                      </select>
                    </div>
                    <div>
                      <label className="font-bold text-slate-600">Data de entrada</label>
                      <input value={newMember.joinDate} onChange={(e) => setNewMember({ ...newMember, joinDate: e.target.value })} className="w-full border border-slate-200 rounded-xl px-3 py-2 mt-1" />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="font-bold text-slate-600">
                        Foto na pasta public (arquivo, título ou URL)
                      </label>
                      <input
                        type="text"
                        value={newMember.photoUrl}
                        onChange={(e) => setNewMember({ ...newMember, photoUrl: e.target.value })}
                        placeholder="Ex: ana-souza.jpg, ana-souza ou https://..."
                        className="w-full border border-slate-200 rounded-xl px-3 py-2 mt-1"
                      />
                      {resolvedPreviewPhoto && (
                        <p className="text-[11px] text-slate-500 mt-1">
                          Caminho vinculado:{' '}
                          <strong className="text-[#07244b]">{resolvedPreviewPhoto}</strong>
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="font-bold text-slate-600">Livro favorito</label>
                      <input value={newMember.favBook} onChange={(e) => setNewMember({ ...newMember, favBook: e.target.value })} className="w-full border border-slate-200 rounded-xl px-3 py-2 mt-1" />
                    </div>
                    <div>
                      <label className="font-bold text-slate-600">Autor(a) favorito(a)</label>
                      <input value={newMember.favAuthor} onChange={(e) => setNewMember({ ...newMember, favAuthor: e.target.value })} className="w-full border border-slate-200 rounded-xl px-3 py-2 mt-1" />
                    </div>
                    <div>
                      <label className="font-bold text-slate-600">Personagem favorito</label>
                      <input value={newMember.favCharacter} onChange={(e) => setNewMember({ ...newMember, favCharacter: e.target.value })} className="w-full border border-slate-200 rounded-xl px-3 py-2 mt-1" />
                    </div>
                    <div>
                      <label className="font-bold text-slate-600">Gênero literário</label>
                      <input value={newMember.favGenre} onChange={(e) => setNewMember({ ...newMember, favGenre: e.target.value })} className="w-full border border-slate-200 rounded-xl px-3 py-2 mt-1" />
                    </div>
                  </div>

                  {/* Outros clubes que a pessoa faz parte */}
                  <div className="space-y-1.5">
                    <p className="text-xs font-bold text-[#07244b]">
                      Outros clubes que participa (aparece na carteirinha)
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      {[
                        'Clube do Ando',
                        'Clube Entre Linhas',
                        'Clube Leituras Nacionais',
                        'Clube Intergaláctico',
                      ].map((clubName) => {
                        const isMain = newMember.mainClub === clubName;
                        const active = (newMember.clubs || []).includes(clubName);
                        return (
                          <button
                            key={clubName}
                            type="button"
                            disabled={isMain}
                            onClick={() =>
                              setNewMember((prev) => ({
                                ...prev,
                                clubs: active
                                  ? prev.clubs.filter((c) => c !== clubName)
                                  : [...(prev.clubs || []), clubName],
                              }))
                            }
                            className={`px-3 py-2 rounded-xl text-xs font-bold border text-left transition ${
                              isMain
                                ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                                : active
                                ? 'bg-[#07244b] text-[#5ce1e6] border-[#07244b]'
                                : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-[#07244b]'
                            }`}
                          >
                            {clubName} {isMain ? '(Principal)' : active ? '✓' : ''}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Selos 1 a 12 */}
                  <div className="space-y-1.5">
                    <p className="text-xs font-bold text-[#07244b]">Selos (1 a 12)</p>
                    <div className="grid grid-cols-6 sm:grid-cols-12 gap-1.5">
                      {Array.from({ length: 12 }, (_, i) => i + 1).map((num) => {
                        const active = (newMember.stamps || []).includes(num);
                        return (
                          <button
                            key={num}
                            type="button"
                            onClick={() =>
                              setNewMember((prev) => ({
                                ...prev,
                                stamps: active
                                  ? prev.stamps.filter((x) => x !== num)
                                  : [...prev.stamps, num],
                              }))
                            }
                            className={`py-1.5 rounded-lg text-xs font-bold border ${
                              active ? 'bg-[#07244b] text-[#5ce1e6] border-[#07244b]' : 'bg-slate-50 text-slate-600 border-slate-200'
                            }`}
                          >
                            {num}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Figurinhas 1 a 12 */}
                  <div className="space-y-1.5">
                    <p className="text-xs font-bold text-[#07244b]">Figurinhas (1 a 12)</p>
                    <div className="grid grid-cols-6 sm:grid-cols-12 gap-1.5">
                      {Array.from({ length: 12 }, (_, i) => i + 1).map((num) => {
                        const active = (newMember.stickers || []).includes(num);
                        return (
                          <button
                            key={num}
                            type="button"
                            onClick={() =>
                              setNewMember((prev) => ({
                                ...prev,
                                stickers: active
                                  ? prev.stickers.filter((x) => x !== num)
                                  : [...prev.stickers, num],
                              }))
                            }
                            className={`py-1.5 rounded-lg text-xs font-bold border ${
                              active ? 'bg-purple-700 text-white border-purple-700' : 'bg-slate-50 text-slate-600 border-slate-200'
                            }`}
                          >
                            {num}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100">
                    <label className="block text-xs font-bold text-rose-700 mb-1">
                      Confirmar Senha do Administrador *
                    </label>
                    <input
                      type="password"
                      required
                      value={memberAdminPass}
                      onChange={(e) => {
                        setMemberAdminPass(e.target.value);
                        setMemberAdminError('');
                      }}
                      className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
                    />
                    {memberAdminError && (
                      <p className="text-xs text-rose-600 font-semibold mt-1">{memberAdminError}</p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-[#07244b] hover:bg-[#0c3366] text-white font-semibold py-2.5 rounded-full transition disabled:opacity-60"
                  >
                    {isSubmitting
                      ? 'Salvando...'
                      : adminPanelTab === 'editar'
                      ? 'Salvar alterações do participante'
                      : 'Salvar participante'}
                  </button>

                  {adminPanelTab === 'editar' && editingMemberId && (
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={handleDeleteMember}
                      className="w-full inline-flex items-center justify-center gap-2 bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white border border-rose-200 font-semibold py-2.5 rounded-full transition disabled:opacity-60"
                    >
                      <Trash2 className="w-4 h-4" /> Excluir cadastro deste participante
                    </button>
                  )}
                </form>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Restante do App.jsx permanece inalterado */}
      <div className="p-6 text-center text-xs text-white/70">
        Substitua o bloco do <strong className="text-white">Painel Admin — Participantes</strong> e os handlers acima no seu <strong className="text-white">App.jsx</strong> atual (ou cole o arquivo completo do turno anterior aplicando apenas essas alterações).
      </div>
    </div>
  );
}
