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
  const [deletedStaticIds, setDeletedStaticIds] = useState([]);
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

  // Fechar modais com ESC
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
      const [
        commentsSnap,
        streaksSnap,
        desencSnap,
        participantsSnap,
        deletedSnap,
        booksSnap,
      ] = await Promise.all([
        getDocs(query(collection(db, 'comments'), orderBy('createdAt', 'desc'))),
        getDocs(collection(db, 'streaks')),
        getDocs(collection(db, 'desencalhando')),
        getDocs(collection(db, 'participants')),
        getDocs(collection(db, 'deleted_participants')),
        getDocs(collection(db, 'books')),
      ]);

      setPosts(commentsSnap.docs.map((docItem) => ({ id: docItem.id, ...docItem.data() })));
      setStreaksDocs(streaksSnap.docs.map((docItem) => ({ id: docItem.id, ...docItem.data() })));
      setDesencalhandoDocs(desencSnap.docs.map((docItem) => ({ id: docItem.id, ...docItem.data() })));
      setExtraParticipants(participantsSnap.docs.map((docItem) => ({ id: docItem.id, ...docItem.data() })));
      setDeletedStaticIds(deletedSnap.docs.map((docItem) => docItem.id));

      const firestoreBooks = booksSnap.docs.map((docItem) => ({ id: docItem.id, ...docItem.data() }));
      if (firestoreBooks.length > 0) {
        setReadBooks((prev) => {
          const map = new Map();
          INITIAL_READ_BOOKS.forEach((b) => map.set(String(b.id), b));
          prev.forEach((b) => map.set(String(b.id), b));
          firestoreBooks.forEach((b) => map.set(String(b.id), b));
          return Array.from(map.values());
        });
      }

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

  const allParticipants = useMemo(() => {
    const deletedSet = new Set(deletedStaticIds);
    const map = new Map();
    PARTICIPANTS.forEach((p) => {
      if (!deletedSet.has(p.id)) map.set(p.id, p);
    });
    extraParticipants.forEach((p) => {
      if (deletedSet.has(p.id)) return;
      const existing = map.get(p.id);
      map.set(p.id, existing ? { ...existing, ...p } : p);
    });
    return Array.from(map.values());
  }, [extraParticipants, deletedStaticIds]);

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

  const handleAddBook = async (e) => {
    e.preventDefault();
    if (!newBookTitle.trim()) return;
    const book = {
      title: newBookTitle.trim(),
      author: newBookAuthor.trim() || 'Autor(a)',
      month: newBookMonth.trim() || 'jan/2027',
      tag: '',
      coverUrl: newBookCover.trim(),
      color: 'from-[#07244b] via-blue-900 to-slate-900',
      createdAt: Date.now(),
    };
    try {
      const docRef = await addDoc(collection(db, 'books'), book);
      const savedBook = { id: docRef.id, ...book };
      setReadBooks((prev) => [savedBook, ...prev]);
      setNewBookTitle('');
      setNewBookAuthor('');
      setNewBookCover('');
      setShowAddBook(false);
      triggerBotAlert(`"${savedBook.title}" foi adicionado aos livros lidos e já está disponível para resenha!`);
    } catch {
      triggerBotAlert('Erro ao salvar o livro no Firestore. Tente novamente.');
    }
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
      password: '',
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
          ? `Dados de ${updatedData.name} salvos! (Alteração de senha no Auth requer backend/Admin SDK)`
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
      const isStaticParticipant = PARTICIPANTS.some((p) => p.id === editingMemberId);

      await signInWithEmailAndPassword(auth, ADMIN_EMAIL, memberAdminPass);
      await deleteDoc(doc(db, 'participants', editingMemberId));
      if (isStaticParticipant) {
        await setDoc(doc(db, 'deleted_participants', editingMemberId), {
          deletedAt: Date.now(),
        });
      }
      await signOut(auth);

      setExtraParticipants((prev) => prev.filter((p) => p.id !== editingMemberId));
      if (isStaticParticipant) {
        setDeletedStaticIds((prev) =>
          prev.includes(editingMemberId) ? prev : [...prev, editingMemberId]
        );
      }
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

      {/* Modal de Senha da Rota da Ofensiva */}
      {pendingParticipant && (
        <div
          onClick={() => {
            setPendingParticipant(null);
            setPasswordInput('');
            setPasswordError('');
          }}
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleUnlockStreak}
            onClick={(e) => e.stopPropagation()}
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
                {pendingParticipant.photoUrl ? (
                  <img
                    src={pendingParticipant.photoUrl}
                    alt={pendingParticipant.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="font-serif italic font-bold text-xl">
                    {pendingParticipant.name.charAt(0).toUpperCase()}
                  </span>
                )}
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
        <div
          onClick={() => {
            setPendingDesencalhandoUser(null);
            setDesencalhandoPassInput('');
            setDesencalhandoPassError('');
          }}
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleUnlockDesencalhando}
            onClick={(e) => e.stopPropagation()}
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
                {pendingDesencalhandoUser.photoUrl ? (
                  <img
                    src={pendingDesencalhandoUser.photoUrl}
                    alt={pendingDesencalhandoUser.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="font-serif italic font-bold text-xl">
                    {pendingDesencalhandoUser.name.charAt(0).toUpperCase()}
                  </span>
                )}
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

      {/* Modal Confirmar Conclusão de Desafio */}
      {confirmDesencalhandoChallenge && (
        <div
          onClick={() => setConfirmDesencalhandoChallenge(null)}
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white text-slate-900 rounded-3xl max-w-sm w-full p-6 shadow-2xl relative space-y-4 text-center"
          >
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

      {/* Modal Confirmar Exclusão Admin */}
      {deleteTarget && (
        <div
          onClick={() => {
            setDeleteTarget(null);
            setAdminPasswordInput('');
            setAdminPasswordError('');
          }}
          className="fixed inset-0 z-[70] bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleConfirmAdminDelete}
            onClick={(e) => e.stopPropagation()}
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
                disabled={isSubmitting}
                className="flex-1 bg-rose-600 hover:bg-rose-700 text-white font-semibold text-sm py-2.5 rounded-full transition disabled:opacity-60"
              >
                {isSubmitting ? 'Excluindo...' : 'Excluir'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal Revista do Livro */}
      {activeMagazine && (
        <div
          onClick={() => setActiveMagazine(null)}
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white text-slate-900 rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl relative space-y-4"
          >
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
        <div
          onClick={() => setActiveCatalogBook(null)}
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white text-slate-900 rounded-3xl max-w-lg w-full p-6 shadow-2xl relative"
          >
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
        <div
          onClick={() => {
            setCardPasswordTarget(null);
            setCardPasswordInput('');
            setCardPasswordError('');
          }}
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleUnlockCard}
            onClick={(e) => e.stopPropagation()}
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
                {cardPasswordTarget.photoUrl ? (
                  <img
                    src={cardPasswordTarget.photoUrl}
                    alt={cardPasswordTarget.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="font-serif italic font-bold text-xl">
                    {cardPasswordTarget.name.charAt(0).toUpperCase()}
                  </span>
                )}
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

      {/* Modal Carteirinha */}
      {selectedCard && (() => {
        const theme = CLUB_CARD_THEMES[selectedCard.mainClub] || CLUB_CARD_THEMES.default;
        const pointsStats = getParticipantPointsDetails(selectedCard.id);

        return (
          <div
            onClick={() => {
              setSelectedCard(null);
              setShowPointsHistory(false);
            }}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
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
          <div
            onClick={() => setShowPointsHistory(false)}
            className="fixed inset-0 z-[60] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-white text-slate-900 rounded-3xl max-w-md w-full p-6 shadow-2xl relative space-y-4"
            >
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
          <div
            onClick={() => setActiveAlbum(null)}
            className="fixed inset-0 z-[60] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-white text-slate-900 rounded-3xl max-w-lg w-full p-6 shadow-2xl relative space-y-4"
            >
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
                          loading="lazy"
                          decoding="async"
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
        <div
          onClick={() => setShowAddBook(false)}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleAddBook}
            onClick={(e) => e.stopPropagation()}
            className="bg-white text-slate-900 rounded-3xl max-w-md w-full p-6 shadow-2xl relative space-y-4"
          >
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
                    onClick={() => setAdminPanelTab('editar')}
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
                          ? 'Senha (alterar — mín. 6 chars)'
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
                              ? 'Digite nova senha (opcional)'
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
                          Nota: a senha não é salva no Firestore; alterar senha no Firebase Auth exige backend/Admin SDK ou fluxo do próprio usuário.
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
                setActiveTab('conquistas');
                setClubsMenuOpen(false);
                setProjectsMenuOpen(false);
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
                setProjectsMenuOpen(false);
              }}
              className={`hover:opacity-75 transition ${
                activeTab === 'cronograma' ? 'underline underline-offset-8 decoration-2' : ''
              }`}
            >
              Cronograma
            </button>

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

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center gap-2 bg-[#07244b] text-white font-serif font-bold text-sm px-4 py-2 rounded-full shadow-sm transition hover:bg-[#0c3366]"
          >
            <span>Menu</span>
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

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
                  setActiveTab('conquistas');
                  setMobileMenuOpen(false);
                }}
                className="block w-full text-left font-serif font-bold text-base py-1"
              >
                Conquistas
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
                      <img
                        src={club.image}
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
                            {p.photoUrl ? (
                              <img src={p.photoUrl} alt={p.name} loading="lazy" decoding="async" className="w-full h-full object-cover" />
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
                            loading="lazy"
                            decoding="async"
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
                      Pesquise seu usuário cadastrado para publicar teorias aqui, ou clique em <strong>“Ver todos os comentários”</strong> para cadastrar a <strong>resenha</strong> de um livro lido (<strong>+30 pts</strong> por resenha!).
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
                      <div className="relative">
                        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={commentMemberSearch}
                          onChange={(e) => {
                            setCommentMemberSearch(e.target.value);
                            setCommentMemberDropdownOpen(true);
                          }}
                          placeholder="Pesquisar seu nome ou @..."
                          className="w-full border border-slate-200 rounded-xl pl-8 pr-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#07244b]"
                        />
                        {commentMemberDropdownOpen && commentMemberSearch.trim() && (
                          <div className="absolute left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-xl max-h-40 overflow-y-auto z-30 divide-y divide-slate-100">
                            {filteredCommentParticipants.map((p) => (
                              <button
                                key={p.id}
                                type="button"
                                onClick={() => {
                                  setSelectedCommentMember(p);
                                  setCommentMemberDropdownOpen(false);
                                }}
                                className="w-full flex items-center gap-2 p-2 hover:bg-blue-50 text-left text-xs"
                              >
                                <div className="w-6 h-6 rounded-full bg-[#07244b] text-[#5ce1e6] flex items-center justify-center shrink-0 overflow-hidden">
                                  {p.photoUrl ? (
                                    <img
                                      src={p.photoUrl}
                                      alt={p.name}
                                      loading="lazy"
                                      decoding="async"
                                      className="w-full h-full object-cover"
                                    />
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
                          onClick={() => setSelectedCommentMember(null)}
                          className="text-[11px] text-rose-600 font-semibold"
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
                      placeholder="Escreva seu comentário..."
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
                      disabled={isSubmitting}
                      className="inline-flex items-center gap-1 bg-[#07244b] hover:bg-[#0c3366] text-white text-xs font-semibold px-4 py-1.5 rounded-full transition disabled:opacity-60"
                    >
                      <Plus className="w-3.5 h-3.5" /> {isSubmitting ? 'Publicando...' : 'Publicar'}
                    </button>
                  </div>
                </form>

                <div className="lg:col-span-5 bg-white border border-slate-200 rounded-3xl p-4 shadow-sm flex flex-col">
                  <div className="flex items-center justify-between mb-2.5">
                    <p className="text-xs font-bold text-[#07244b]">Mais recentes</p>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-slate-400 font-medium">{posts.length}</span>
                      <button
                        type="button"
                        onClick={() => loadAllData(true)}
                        disabled={isRefreshing}
                        title="Atualizar comentários"
                        className="p-1 rounded-full text-slate-400 hover:text-[#07244b] hover:bg-slate-100 transition disabled:opacity-50"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
                      </button>
                    </div>
                  </div>
                  {isInitialLoading ? (
                    <div className="flex-1 flex flex-col items-center justify-center text-center py-6 px-3 bg-slate-50 rounded-2xl border border-dashed border-slate-200 gap-2">
                      <RefreshCw className="w-5 h-5 text-[#07244b]/50 animate-spin" />
                      <p className="text-xs font-semibold text-slate-500">Carregando comentários...</p>
                    </div>
                  ) : posts.length === 0 ? (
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
            {activeTab === 'comunidade' && (
              <div className="max-w-2xl mx-auto space-y-6">
                <form onSubmit={handleCreatePost} className="bg-white/95 backdrop-blur-sm text-slate-900 rounded-3xl p-5 shadow-xl space-y-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-[#07244b]">
                      Pesquise seu usuário de membro cadastrado
                    </label>
                    {!selectedCommentMember ? (
                      <div className="relative">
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
                                    setSelectedCommentMember(p);
                                    setCommentMemberDropdownOpen(false);
                                    setCommentMemberSearch('');
                                  }}
                                  className="w-full flex items-center gap-3 p-3 hover:bg-blue-50 text-left transition"
                                >
                                  <div className="w-9 h-9 rounded-full overflow-hidden bg-[#07244b] text-[#5ce1e6] flex items-center justify-center shrink-0">
                                    {p.photoUrl ? (
                                      <img
                                        src={p.photoUrl}
                                        alt={p.name}
                                        loading="lazy"
                                        decoding="async"
                                        className="w-full h-full object-cover"
                                      />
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

                      const filteredBooks = term
                        ? availableReviewBooks.filter((b) =>
                            b.title.toLowerCase().includes(term)
                          )
                        : availableReviewBooks;

                      const groupedByClub = filteredBooks.reduce((acc, book) => {
                        const clubKey = book.club || 'Outros Livros';
                        if (!acc[clubKey]) acc[clubKey] = [];
                        acc[clubKey].push(book);
                        return acc;
                      }, {});

                      const clubEntries = Object.entries(groupedByClub);

                      return (
                        <div className="space-y-3">
                          {reachedWeeklyLimit && (
                            <div className="bg-amber-100 border border-amber-300 text-amber-900 rounded-xl p-2.5 text-xs font-semibold">
                              Você já publicou 2 resenhas nesta semana (domingo a sábado). Volte no próximo domingo para publicar mais!
                            </div>
                          )}

                          <p className="text-[11px] text-purple-800">
                            Pesquise ou escolha o livro abaixo (1 resenha por livro e até 2 resenhas por semana, de domingo a sábado):
                          </p>

                          <div className="relative">
                            <Search className="w-3.5 h-3.5 text-purple-400 absolute left-3 top-1/2 -translate-y-1/2" />
                            <input
                              type="text"
                              value={reviewBookSearch}
                              onChange={(e) => setReviewBookSearch(e.target.value)}
                              placeholder="Pesquisar livro..."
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

                          {clubEntries.length === 0 ? (
                            <div className="bg-white border border-dashed border-purple-300 rounded-xl p-4 text-center text-xs text-purple-900 font-semibold">
                              Esse livro nunca foi lido na comunidade do Ando.
                            </div>
                          ) : (
                            <div className="space-y-4">
                              {clubEntries.map(([clubName, books]) => (
                                <div key={clubName} className="space-y-1.5">
                                  <p className="text-[11px] font-bold uppercase tracking-wider text-purple-900 border-b border-purple-200 pb-1">
                                    {clubName} ({books.length})
                                  </p>
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                    {books.map((book) => {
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
                                </div>
                              ))}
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
                      disabled={isSubmitting}
                      className="inline-flex items-center gap-1.5 bg-[#07244b] hover:bg-[#0c3366] text-white text-sm font-semibold px-5 py-2 rounded-full transition disabled:opacity-60"
                    >
                      <Plus className="w-4 h-4" /> {isSubmitting ? 'Publicando...' : 'Publicar'}
                    </button>
                  </div>
                </form>

                <div className="space-y-4">
                  <div className="flex items-center justify-between px-1">
                    <p className="text-xs font-semibold text-white/90">
                      {posts.length} {posts.length === 1 ? 'publicação' : 'publicações'} no mural
                    </p>
                    <button
                      type="button"
                      onClick={() => loadAllData(true)}
                      disabled={isRefreshing}
                      className="inline-flex items-center gap-1.5 bg-white/95 hover:bg-white text-[#07244b] font-semibold text-xs px-3.5 py-1.5 rounded-full transition shadow-sm disabled:opacity-60"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
                      {isRefreshing ? 'Atualizando...' : 'Atualizar'}
                    </button>
                  </div>

                  {isInitialLoading ? (
                    <div className="bg-white/95 text-slate-600 rounded-3xl p-8 shadow-xl flex flex-col items-center justify-center gap-2 text-center">
                      <RefreshCw className="w-6 h-6 text-[#07244b] animate-spin" />
                      <p className="text-sm font-semibold text-[#07244b]">Carregando mural...</p>
                    </div>
                  ) : posts.length === 0 ? (
                    <div className="bg-white/95 text-slate-600 rounded-3xl p-8 shadow-xl text-center text-sm">
                      Ainda não há publicações no mural. Seja a primeira pessoa a comentar!
                    </div>
                  ) : (
                    posts.map((post) => {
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
                                {post.photoUrl ? (
                                  <img src={post.photoUrl} alt={post.author} className="w-full h-full object-cover" />
                                ) : (
                                  post.avatar
                                )}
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
                                <div className="relative">
                                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                                  <input
                                    type="text"
                                    value={replyMemberSearch}
                                    onChange={(e) => {
                                      setReplyMemberSearch(e.target.value);
                                      setReplyMemberDropdownOpen(true);
                                    }}
                                    placeholder="Pesquisar seu nome ou @..."
                                    className="w-full bg-white border border-slate-200 rounded-xl pl-8 pr-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#07244b]"
                                  />
                                  {replyMemberDropdownOpen && replyMemberSearch.trim() && (
                                    <div className="absolute left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-xl max-h-40 overflow-y-auto z-30 divide-y divide-slate-100">
                                      {filteredReplyParticipants.map((p) => (
                                        <button
                                          key={p.id}
                                          type="button"
                                          onClick={() => {
                                            setSelectedReplyMember(p);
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
                                    onClick={() => setSelectedReplyMember(null)}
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
                                  disabled={isSubmitting}
                                  className="inline-flex items-center gap-1 bg-[#07244b] hover:bg-[#0c3366] text-white text-xs font-semibold px-4 py-1.5 rounded-full transition disabled:opacity-60"
                                >
                                  <Plus className="w-3.5 h-3.5" /> {isSubmitting ? 'Publicando...' : 'Publicar resposta'}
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
                                        {reply.photoUrl ? (
                                          <img src={reply.photoUrl} alt={reply.author} className="w-full h-full object-cover" />
                                        ) : (
                                          reply.avatar
                                        )}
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
                    })
                  )}
                </div>
              </div>
            )}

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

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => loadAllData(true)}
                        disabled={isRefreshing}
                        className="inline-flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-[#07244b] font-semibold text-xs px-4 py-2.5 rounded-full transition disabled:opacity-60"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
                        Atualizar
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setIsBookReview(true);
                          setActiveTab('comunidade');
                        }}
                        className="bg-[#07244b] hover:bg-[#0c3366] text-white font-semibold text-xs sm:text-sm px-5 py-2.5 rounded-full transition"
                      >
                        + Publicar resenha
                      </button>
                    </div>
                  </div>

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

                  {isInitialLoading ? (
                    <div className="bg-white/95 text-slate-600 rounded-3xl p-10 shadow-xl flex flex-col items-center justify-center gap-2 text-center">
                      <RefreshCw className="w-7 h-7 text-[#07244b] animate-spin" />
                      <p className="font-bold text-sm text-[#07244b]">Carregando resenhas...</p>
                    </div>
                  ) : sortedReviewBooks.length === 0 ? (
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
                      {sortedReviewBooks.map((book) => {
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
                                      loading="lazy"
                                      decoding="async"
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
                    </div>
                  )}
                </div>
              );
            })()}

            {activeTab === 'conquistas' && (
              <div className="space-y-6">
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
                          +25 pts por desafio
                        </span>
                      </div>
                      <p className="text-xs text-white/85 leading-relaxed">
                        Cumpra 2 desafios por semana (de <strong>domingo a sábado</strong>) na aba <strong>Desencalhando Estante 2027</strong>.
                      </p>
                    </div>
                  </div>
                </div>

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
                          O prêmio oficial da rodada semanal será exposto em janeiro.
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white/95 backdrop-blur-sm text-slate-900 rounded-3xl p-6 sm:p-8 shadow-xl space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <div>
                        <h3 className="font-bold text-xl sm:text-2xl font-serif italic text-[#07244b]">
                          Acompanhe o ranking da Comunidade do Ando
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Classificação com todos os membros pontuados.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => loadAllData(true)}
                        disabled={isRefreshing}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#07244b] bg-slate-100 hover:bg-slate-200 border border-slate-200 px-3 py-1.5 rounded-full transition disabled:opacity-60"
                        title="Atualizar dados do ranking"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
                        {isRefreshing ? 'Atualizando...' : 'Atualizar'}
                      </button>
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
                          Voltar para a semana atual (dom–sáb)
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

                    {membersRanking.slice(3).map((m, idx) => (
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
                </div>
              </div>
            )}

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
                      onClick={() => {
                        setShowAddMember(true);
                        setMemberAdminError('');
                        setMemberAdminPass('');
                      }}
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
                        ? `Mostrando participantes de: ${selectedClubFilter} (${filteredParticipants.length})`
                        : `Todos os participantes (${filteredParticipants.length})`}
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
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                      {filteredParticipants.map((p) => (
                        <div key={p.id} className="bg-white/95 text-slate-900 rounded-2xl p-3 shadow-lg flex flex-col items-center text-center">
                          <div className="w-full aspect-square rounded-xl overflow-hidden bg-[#07244b] text-[#5ce1e6] flex items-center justify-center mb-2.5">
                            {p.photoUrl ? (
                              <img src={p.photoUrl} alt={p.name} loading="lazy" decoding="async" className="w-full h-full object-cover" />
                            ) : (
                              p.name.charAt(0).toUpperCase()
                            )}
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
                  )}
                </div>
              );
            })()}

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

            {activeTab === 'desencalhando' && (
              <div className="space-y-6">
                <div className="bg-white/95 backdrop-blur-sm text-slate-900 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                    <div className="lg:col-span-7 space-y-4">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full">
                        <Sparkles className="w-3.5 h-3.5" /> Desafio Literário Anual
                      </span>
                      <h2 className="text-3xl font-bold font-serif italic text-[#07244b]">
                        Desencalhando a Estante 2027
                      </h2>
                      <p className="text-sm text-slate-600 leading-relaxed">
                        São <strong>50 desafios</strong> divididos em 5 categorias para você tirar livros esquecidos da estante. Pesquise seu nome e digite sua senha para desbloquear suas marcações!
                      </p>

                      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
                        {!activeDesencalhandoUser ? (
                          <div className="relative">
                            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#07244b] mb-1.5">
                              Pesquisar participante da comunidade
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
                                  {activeDesencalhandoUser.name}{' '}
                                  <span className="font-normal text-slate-500">({activeDesencalhandoUser.handle})</span>
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              {(() => {
                                const docItem = desencalhandoDocs.find((d) => d.id === activeDesencalhandoUser.id);
                                const completedCount = Array.isArray(docItem?.completed) ? docItem.completed.length : 0;
                                return (
                                  <>
                                    <div className="bg-emerald-50 border border-emerald-200 rounded-2xl px-3.5 py-1.5 text-center">
                                      <p className="text-[10px] text-emerald-700 font-bold uppercase">Feitos</p>
                                      <p className="text-lg font-bold text-emerald-700 leading-none">{completedCount}/50</p>
                                    </div>
                                    <div className="bg-slate-100 border border-slate-200 rounded-2xl px-3.5 py-1.5 text-center">
                                      <p className="text-[10px] text-[#07244b] font-bold uppercase">Pts</p>
                                      <p className="text-lg font-bold text-[#07244b] leading-none">{completedCount * 25}</p>
                                    </div>
                                  </>
                                );
                              })()}
                              <button
                                type="button"
                                onClick={() => setActiveDesencalhandoUser(null)}
                                className="p-2 rounded-full bg-white border border-slate-200 text-slate-500 hover:text-rose-600 hover:border-rose-200 transition"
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
                      <h3 className="font-serif italic font-bold text-xl">Regras do Desafio</h3>
                      <ul className="space-y-2 text-xs sm:text-sm text-white/90 leading-relaxed list-disc pl-4">
                        <li>
                          Cada desafio concluído vale <strong>+25 pontos</strong> no ranking.
                        </li>
                        <li>
                          Limite de <strong>2 desafios por semana</strong> (de domingo a sábado).
                        </li>
                        <li>
                          Cada desafio só pode ser marcado uma vez por participante.
                        </li>
                      </ul>
                    </div>
                  </div>

                  <div className="space-y-6">
                    {DESENCALHANDO_CATEGORIES.map((category) => {
                      const userDoc = activeDesencalhandoUser
                        ? desencalhandoDocs.find((d) => d.id === activeDesencalhandoUser.id)
                        : null;
                      const completedIds = new Set(
                        (userDoc?.completed || []).map((c) => c.challengeId)
                      );

                      return (
                        <div key={category.title} className="space-y-3">
                          <h3 className="font-serif italic font-bold text-xl text-[#07244b] border-b border-slate-200 pb-2">
                            {category.title}
                          </h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {category.items.map((item) => {
                              const isDone = completedIds.has(item.id);
                              return (
                                <button
                                  key={item.id}
                                  type="button"
                                  onClick={() => handleRequestDesencalhandoChallenge(item)}
                                  className={`p-4 rounded-2xl border text-left transition flex items-start justify-between gap-3 ${
                                    isDone
                                      ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                                      : 'bg-slate-50 border-slate-200 hover:border-[#07244b] text-slate-800'
                                  }`}
                                >
                                  <div className="space-y-0.5">
                                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                                      {item.label}
                                    </span>
                                    <p className="text-xs sm:text-sm font-semibold leading-snug">
                                      {item.text}
                                    </p>
                                  </div>
                                  <span
                                    className={`shrink-0 text-[11px] font-bold px-2.5 py-1 rounded-full ${
                                      isDone
                                        ? 'bg-emerald-600 text-white'
                                        : 'bg-white border border-slate-200 text-[#07244b]'
                                    }`}
                                  >
                                    {isDone ? 'Feito ✓' : '+25 pts'}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'sabadando' && (
              <div className="bg-white/95 backdrop-blur-sm text-slate-900 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
                <div className="space-y-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider bg-[#5ce1e6]/40 text-[#07244b] px-3 py-1 rounded-full">
                    <Sparkles className="w-3.5 h-3.5" /> Maratona Mensal
                  </span>
                  <h2 className="font-serif italic font-bold text-3xl text-[#07244b]">
                    SabadANDO — 12 horas de leitura coletiva
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    No dia <strong>16/01</strong>, temos o nosso primeiro SabadANDO do ano na Twitch e Kick com a leitura de <strong>Sol de Limão</strong>. Venha passar o sábado lendo, batendo papo e concorrendo a figurinhas na roleta!
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs sm:text-sm">
                  <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-1">
                    <p className="font-bold text-[#07244b]">Data e Duração</p>
                    <p className="text-slate-600">16 de janeiro • 12 horas ininterruptas</p>
                  </div>
                  <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-1">
                    <p className="font-bold text-[#07244b]">Onde assistir</p>
                    <p className="text-slate-600">Twitch e Kick (@andolivconc)</p>
                  </div>
                  <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-1">
                    <p className="font-bold text-[#07244b]">Leitura do dia</p>
                    <p className="text-slate-600">Sol de Limão</p>
                  </div>
                </div>
              </div>
            )}
          </main>
        </div>
      )}

      {/* RODAPÉ */}
      <footer className="bg-[#051a36] text-white/80 border-t border-white/10 py-10 px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <div className="text-center sm:text-left">
            <p className="font-serif italic font-bold text-base text-white">
              Clubes do <span className="text-[#5ce1e6]">Ando</span>
            </p>
            <p className="text-white/60 mt-0.5">
              Comunidade literária organizada por Andrey Oliveira • Aracaju/SE
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => setActiveTab('comunidade')}
              className="hover:text-[#5ce1e6] transition"
            >
              Mural
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('resenhas')}
              className="hover:text-[#5ce1e6] transition"
            >
              Resenhas
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('participantes')}
              className="hover:text-[#5ce1e6] transition"
            >
              Participantes
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('cronograma')}
              className="hover:text-[#5ce1e6] transition"
            >
              Cronograma
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
