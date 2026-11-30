import React, { useState, useEffect, useRef } from 'react';
import {
  List,
  Volume2,
  Square,
  ExternalLink,
  PlayCircle,
  BookOpen,
  CheckCircle2,
  Search,
  BookMarked,
  StickyNote,
  Sun,
  Sliders,
  AlignJustify,
  AlignLeft,
  Play,
  Pause,
  Download,
  Trash2,
  Copy,
  X,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import {
  COMPLETE_19_LIBRARY_BOOKS_VAULT,
  ExtractedLibraryBook,
  ExtractedBookChapter,
} from '../data/complete19BooksVault';

type ReaderTheme = 'SEPIA' | 'DAYLIGHT' | 'SAGE_GREEN' | 'NIGHT' | 'AMOLED';
type ReaderFontFamily = 'SERIF_GEORGIA' | 'BOOK_PALATINO' | 'SANS_INTER' | 'MONO_JETBRAINS';
type HighlightColor = 'YELLOW' | 'EMERALD' | 'BRASS' | 'ROSE';

export interface ApplicableBookChapterOption {
  book: ExtractedLibraryBook;
  chapterIdx: number;
  chapterNumber: string;
  chapterTitle: string;
}

export interface InlineBookFlowNode {
  kind: 'HEADING' | 'PARAGRAPH' | 'IMAGE' | 'LINK';
  nodeIndex: number;
  text?: string;
  imageUrl?: string;
  imageCaption?: string;
  linkUrl?: string;
  linkTitle?: string;
  isVideo?: boolean;
  embedUrl?: string | null;
}

interface EPubHighlightAnnotation {
  id: string;
  bookId: string;
  chapterIdx: number;
  chapterNumber: string;
  nodeIndex: number;
  selectedText: string;
  color: HighlightColor;
  note: string;
  createdAt: string;
}

interface EPubBookmarkItem {
  id: string;
  bookId: string;
  chapterIdx: number;
  chapterNumber: string;
  chapterTitle: string;
  scrollPercent: number;
  createdAt: string;
}

const STORAGE_KEY_MOON_HIGHLIGHTS = 'locus_editorial_epub_highlights_v16';
const STORAGE_KEY_MOON_BOOKMARKS = 'locus_editorial_epub_bookmarks_v16';
const STORAGE_KEY_MOON_PREFS = 'locus_editorial_epub_prefs_v16';

/**
 * Ranks installed browser/OS SpeechSynthesis voices and selects the most natural,
 * realistic Neural / Online / Enhanced voice available.
 */
function getRankedNaturalVoices(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice[] {
  if (!voices || voices.length === 0) return [];
  const enVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('en'));
  const pool = enVoices.length > 0 ? enVoices : voices;

  return [...pool].sort((a, b) => {
    const scoreOf = (v: SpeechSynthesisVoice) => {
      const n = v.name.toLowerCase();
      let s = 0;
      if (n.includes('natural')) s += 120;
      if (n.includes('online')) s += 95;
      if (n.includes('neural')) s += 95;
      if (n.includes('enhanced') || n.includes('premium')) s += 85;
      if (n.includes('siri')) s += 75;
      if (
        n.includes('sonia') ||
        n.includes('ryan') ||
        n.includes('aria') ||
        n.includes('jenny') ||
        n.includes('guy') ||
        n.includes('libby') ||
        n.includes('samantha') ||
        n.includes('daniel')
      ) {
        s += 50;
      }
      if (n.includes('google')) s += 40;
      return s;
    };
    return scoreOf(b) - scoreOf(a);
  });
}

function buildInlineChapterFlow(
  chapter: ExtractedBookChapter,
  book: ExtractedLibraryBook
): InlineBookFlowNode[] {
  const flow: InlineBookFlowNode[] = [];
  const paras =
    chapter.contentParagraphs.length > 0
      ? chapter.contentParagraphs
      : [`${chapter.title} — ${book.title} (${book.authors}).`];

  const imgs =
    chapter.images.length > 0
      ? chapter.images
      : book.galleryImages.length > 0
      ? [
          book.galleryImages[
            Math.min(Number(chapter.chapterNumber) || 0, book.galleryImages.length - 1)
          ],
        ]
      : [];

  const links = chapter.links;
  const subHeads = chapter.subHeadings;

  let imgCursor = 0;
  let linkCursor = 0;
  let headCursor = 0;
  let counter = 0;

  const imgInterval = Math.max(2, Math.floor(paras.length / Math.max(1, imgs.length)));
  const linkInterval = Math.max(2, Math.floor(paras.length / Math.max(1, links.length)));
  const headInterval = Math.max(2, Math.floor(paras.length / Math.max(1, subHeads.length)));

  paras.forEach((pText, idx) => {
    if (headCursor < subHeads.length && idx % headInterval === 0) {
      flow.push({ kind: 'HEADING', nodeIndex: counter++, text: subHeads[headCursor++] });
    }
    flow.push({ kind: 'PARAGRAPH', nodeIndex: counter++, text: pText });

    if (imgCursor < imgs.length && (idx + 1) % imgInterval === 0) {
      const im = imgs[imgCursor++];
      flow.push({
        kind: 'IMAGE',
        nodeIndex: counter++,
        imageUrl: im.url,
        imageCaption: im.caption,
      });
    }

    if (linkCursor < links.length && (idx + 1) % linkInterval === 0) {
      const lnk = links[linkCursor++];
      flow.push({
        kind: 'LINK',
        nodeIndex: counter++,
        linkUrl: lnk.url,
        linkTitle: lnk.contextTitle,
        isVideo: lnk.isVideo,
        embedUrl: lnk.embedUrl,
      });
    }
  });

  while (imgCursor < imgs.length) {
    const im = imgs[imgCursor++];
    flow.push({
      kind: 'IMAGE',
      nodeIndex: counter++,
      imageUrl: im.url,
      imageCaption: im.caption,
    });
  }

  while (linkCursor < Math.min(links.length, 6)) {
    const lnk = links[linkCursor++];
    flow.push({
      kind: 'LINK',
      nodeIndex: counter++,
      linkUrl: lnk.url,
      linkTitle: lnk.contextTitle,
      isVideo: lnk.isVideo,
      embedUrl: lnk.embedUrl,
    });
  }

  return flow;
}

interface EpubTextbookReaderProps {
  initialModuleId?: string;
  initialBookId?: string;
  initialChapterIdx?: number;
  initialScrollPercent?: number;
  startInShelf?: boolean;
  isDarkMode?: boolean;
  returnLessonTitle?: string;
  applicableChapters?: ApplicableBookChapterOption[];
  activeApplicableIdx?: number;
  onStepApplicableChapter?: (newIdx: number) => void;
  chapterReadProgressMap?: Record<string, number>;
  onUpdateChapterReadProgress?: (bookId: string, chapIdx: number, percent: number) => void;
  onReaderStateChange?: (state: {
    mode: 'SHELF' | 'BOOK';
    bookId: string;
    chapterIdx: number;
    scrollPercent: number;
  }) => void;
  onEdgeNavigateBackFromShelf?: () => void;
  onEdgeNavigateForwardFromShelf?: () => void;
  onReturnToCourseLesson?: () => void;
  onExitReaderToMainMenu?: () => void;
  onOpenLessonInClassroom?: (moduleId: string, unitId: string) => void;
}

export const EpubTextbookReader: React.FC<EpubTextbookReaderProps> = ({
  initialModuleId = 'M01',
  initialBookId,
  initialChapterIdx,
  initialScrollPercent = 0,
  startInShelf = false,
  isDarkMode = false,
  chapterReadProgressMap = {},
  onUpdateChapterReadProgress,
  onReaderStateChange,
  onEdgeNavigateBackFromShelf,
  onEdgeNavigateForwardFromShelf,
  onReturnToCourseLesson,
}) => {
  const [mode, setMode] = useState<'SHELF' | 'BOOK'>(() =>
    startInShelf && !initialBookId ? 'SHELF' : 'BOOK'
  );

  const [selectedBookId, setSelectedBookId] = useState<string>(() => {
    if (initialBookId) return initialBookId;
    const match = COMPLETE_19_LIBRARY_BOOKS_VAULT.find(
      (b) => b.primaryModuleId === initialModuleId || b.relatedModuleIds.includes(initialModuleId)
    );
    return match?.bookId || COMPLETE_19_LIBRARY_BOOKS_VAULT[0].bookId;
  });

  const [selectedChapIdx, setSelectedChapIdx] = useState<number>(() => {
    if (initialChapterIdx !== undefined) return initialChapterIdx;
    return 1;
  });

  // Smooth Vertical Scroll Percentage (0..100%) — Restores saved scroll/page position!
  const [scrollPercent, setScrollPercent] = useState<number>(initialScrollPercent);
  // Paginated ePub Page Number inside the active Chapter (0-indexed)
  const [currentPageIdx, setCurrentPageIdx] = useState<number>(0);
  // Page Layout Mode: 'PAGED' (Normal ePub app page-by-page turning!) or 'SCROLL' (Continuous vertical scroll)
  const [pageLayoutMode, setPageLayoutMode] = useState<'PAGED' | 'SCROLL'>('PAGED');
  const pageTurnDragRef = useRef<{ x: number; y: number } | null>(null);
  // Remembers last opened book & chapter so right-edge forward drag from Shelf returns 1 level forward to the open book!
  const [lastOpenedBookState, setLastOpenedBookState] = useState<{
    bookId: string;
    chapIdx: number;
  } | null>(() =>
    initialBookId
      ? { bookId: initialBookId, chapIdx: initialChapterIdx !== undefined ? initialChapterIdx : 1 }
      : null
  );

  // Full Apple Books / Moon+ Reader Pro Preferences (Syncs with Dark Mode if toggled)
  const [theme, setTheme] = useState<ReaderTheme>(() => (isDarkMode ? 'NIGHT' : 'SEPIA'));

  useEffect(() => {
    setTheme(isDarkMode ? 'NIGHT' : 'SEPIA');
  }, [isDarkMode]);

  const [fontFamily, setFontFamily] = useState<ReaderFontFamily>('SERIF_GEORGIA');
  const [fontSize, setFontSize] = useState<number>(19);
  const [lineHeight, setLineHeight] = useState<number>(1.75);
  const [paraSpacing] = useState<number>(18);
  const [marginWidth, setMarginWidth] = useState<'NARROW' | 'NORMAL' | 'WIDE'>('NORMAL');
  const [textAlignJustify, setTextAlignJustify] = useState<boolean>(true);
  const [brightnessPercent, setBrightnessPercent] = useState<number>(100);
  const [warmthPercent, setWarmthPercent] = useState<number>(0);

  // Active Panels inside the Fullscreen Book Reader
  const [chromeVisible, setChromeVisible] = useState<boolean>(true);
  const [leftDrawerTab, setLeftDrawerTab] = useState<
    'CLOSED' | 'CHAPTERS' | 'BOOKMARKS' | 'HIGHLIGHTS' | 'FIGURES'
  >('CLOSED');
  const [activeTopPanel, setActiveTopPanel] = useState<
    'NONE' | 'AA_TYPOGRAPHY' | 'SEARCH' | 'TTS_AUDIO'
  >('NONE');

  // Search state
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Realistic Neural TTS & Live Running Word Highlight State
  const [isReadingAloud, setIsReadingAloud] = useState<boolean>(false);
  const [ttsSpeed, setTtsSpeed] = useState<number>(1.05);
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState<string>('');
  const [activeSpokenNodeIdx, setActiveSpokenNodeIdx] = useState<number | null>(null);
  const [activeSpokenWordIdx, setActiveSpokenWordIdx] = useState<number>(-1);

  // Critical ref to guarantee `Stop Voice` immediately stops speech without `onend` restarting it!
  const ttsActiveRef = useRef<boolean>(false);
  const wordHighlightTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Moon+ Auto-Scroll Teleprompter state
  const [autoScrollActive, setAutoScrollActive] = useState<boolean>(false);
  const [autoScrollSpeed, setAutoScrollSpeed] = useState<number>(2);

  // Floating Text-Selection Context Menu State (Appears when user highlights text!)
  const [selectionMenu, setSelectionMenu] = useState<{
    text: string;
    nodeIndex: number;
    x: number;
    y: number;
    showNoteInput: boolean;
    noteDraft: string;
    selectedColor: HighlightColor;
  } | null>(null);

  // Media Lightbox & Video state
  const [activeVideoEmbed, setActiveVideoEmbed] = useState<string | null>(null);
  const [zoomedImage, setZoomedImage] = useState<{ url: string; caption: string } | null>(null);

  const pageBodyRef = useRef<HTMLDivElement | null>(null);
  const edgeSwipeStartRef = useRef<{ x: number; y: number } | null>(null);

  const [highlights, setHighlights] = useState<EPubHighlightAnnotation[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_MOON_HIGHLIGHTS);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [bookmarks, setBookmarks] = useState<EPubBookmarkItem[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_MOON_BOOKMARKS);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const clearWordHighlightTimer = () => {
    if (wordHighlightTimerRef.current) {
      clearInterval(wordHighlightTimerRef.current);
      wordHighlightTimerRef.current = null;
    }
  };

  const stopReadingAloudImmediate = () => {
    ttsActiveRef.current = false;
    clearWordHighlightTimer();
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsReadingAloud(false);
    setActiveSpokenNodeIdx(null);
    setActiveSpokenWordIdx(-1);
  };

  // Load and rank Realistic Natural/Neural Voices
  useEffect(() => {
    if (!('speechSynthesis' in window)) return;
    const updateVoices = () => {
      const raw = window.speechSynthesis.getVoices();
      const ranked = getRankedNaturalVoices(raw);
      if (ranked.length > 0) {
        setAvailableVoices(ranked);
        setSelectedVoiceURI((prev) => prev || ranked[0].voiceURI);
      }
    };
    updateVoices();
    window.speechSynthesis.onvoiceschanged = updateVoices;
    return () => {
      stopReadingAloudImmediate();
    };
  }, []);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_MOON_PREFS);
      if (saved) {
        const p = JSON.parse(saved);
        if (p.fontFamily) setFontFamily(p.fontFamily);
        if (p.fontSize) setFontSize(p.fontSize);
        if (p.lineHeight) setLineHeight(p.lineHeight);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY_MOON_PREFS,
      JSON.stringify({ theme, fontFamily, fontSize, lineHeight })
    );
  }, [theme, fontFamily, fontSize, lineHeight]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_MOON_HIGHLIGHTS, JSON.stringify(highlights));
  }, [highlights]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_MOON_BOOKMARKS, JSON.stringify(bookmarks));
  }, [bookmarks]);

  useEffect(() => {
    if (startInShelf) {
      setMode('SHELF');
      return;
    }
    if (initialBookId) {
      setSelectedBookId(initialBookId);
      const cIdx = initialChapterIdx !== undefined ? initialChapterIdx : 1;
      setSelectedChapIdx(cIdx);
      setLastOpenedBookState({ bookId: initialBookId, chapIdx: cIdx });
      setMode('BOOK');
      setTimeout(() => {
        const el = pageBodyRef.current;
        if (el && initialScrollPercent > 0) {
          el.scrollTop = ((el.scrollHeight - el.clientHeight) * initialScrollPercent) / 100;
        }
      }, 60);
    }
  }, [initialBookId, initialChapterIdx, startInShelf]);

  const handleStepBackFromBook = () => {
    stopReadingAloudImmediate();
    setLeftDrawerTab('CLOSED');
    setActiveTopPanel('NONE');
    setSelectionMenu(null);
    setLastOpenedBookState({ bookId: selectedBookId, chapIdx: selectedChapIdx });
    if (onReturnToCourseLesson) {
      onReturnToCourseLesson();
    } else {
      setMode('SHELF');
    }
  };

  const handleBookEdgePointerDown = (clientX: number, clientY: number) => {
    const w = window.innerWidth || 390;
    if (clientX > 52 && clientX < w - 52) {
      edgeSwipeStartRef.current = null;
      return;
    }
    edgeSwipeStartRef.current = { x: clientX, y: clientY };
  };

  const handleBookEdgePointerUp = (clientX: number, clientY: number) => {
    if (!edgeSwipeStartRef.current) return;
    const { x: startX, y: startY } = edgeSwipeStartRef.current;
    edgeSwipeStartRef.current = null;
    const dx = clientX - startX;
    const dy = clientY - startY;
    if (Math.abs(dx) < 16 || Math.abs(dx) < Math.abs(dy) * 0.85) return;

    const w = window.innerWidth || 390;
    if (startX <= 52 || dx > 0) {
      handleStepBackFromBook();
    } else if (startX >= w - 52 || dx < 0) {
      handleNextChapter();
    }
  };

  // Persist live reader state (mode, book, chapter, scrollPercent) to parent App so reloading resumes where you left off
  useEffect(() => {
    if (onReaderStateChange) {
      onReaderStateChange({
        mode,
        bookId: selectedBookId,
        chapterIdx: selectedChapIdx,
        scrollPercent,
      });
    }
  }, [mode, selectedBookId, selectedChapIdx, scrollPercent]);

  const currentBook: ExtractedLibraryBook =
    COMPLETE_19_LIBRARY_BOOKS_VAULT.find((b) => b.bookId === selectedBookId) ||
    COMPLETE_19_LIBRARY_BOOKS_VAULT[0];

  const safeChapIdx = Math.min(
    Math.max(0, selectedChapIdx),
    Math.max(0, currentBook.chapters.length - 1)
  );
  const activeChapter: ExtractedBookChapter =
    currentBook.chapters[safeChapIdx] || currentBook.chapters[0];

  const inlineFlow = buildInlineChapterFlow(activeChapter, currentBook);

  // Build discrete ePub Pages (strictly sideways page-by-page with ZERO vertical scrolling!)
  // Splits long paragraphs at sentence boundaries so every page fits cleanly within the viewport height.
  const paginatedPages = React.useMemo(() => {
    const isSmallScreen = typeof window !== 'undefined' && window.innerWidth < 640;
    const maxCharsPerPage = isSmallScreen
      ? fontSize >= 21
        ? 440
        : fontSize <= 16
        ? 720
        : 580
      : fontSize >= 21
      ? 720
      : fontSize <= 16
      ? 1100
      : 900;

    // Split any over-long paragraph into sentence-aligned chunks so a single node never overflows a page
    const normalizedFlow: InlineBookFlowNode[] = [];
    inlineFlow.forEach((node) => {
      if (
        node.kind === 'PARAGRAPH' &&
        node.text &&
        node.text.length > maxCharsPerPage * 0.78
      ) {
        const sentences = node.text.match(/[^.!?]+[.!?]+(\s|$)|[^.!?]+$/g) || [node.text];
        let chunk = '';
        sentences.forEach((s) => {
          if (chunk.length > 0 && chunk.length + s.length > maxCharsPerPage * 0.72) {
            normalizedFlow.push({ ...node, text: chunk.trim() });
            chunk = s;
          } else {
            chunk += s;
          }
        });
        if (chunk.trim()) {
          normalizedFlow.push({ ...node, text: chunk.trim() });
        }
      } else {
        normalizedFlow.push(node);
      }
    });

    const pages: InlineBookFlowNode[][] = [];
    let currentBucket: InlineBookFlowNode[] = [];
    let currentWeight = 0;

    normalizedFlow.forEach((node) => {
      const nodeWeight =
        node.kind === 'IMAGE'
          ? maxCharsPerPage * 0.85
          : node.kind === 'HEADING'
          ? 120
          : node.kind === 'LINK'
          ? 200
          : (node.text?.length || 160);

      const lastInBucket = currentBucket[currentBucket.length - 1];
      const isLastOnlyHeading =
        currentBucket.length === 1 && lastInBucket && lastInBucket.kind === 'HEADING';

      const maxItemsOnThisPage = pages.length === 0 ? 2 : isSmallScreen ? 2 : 3;

      if (
        currentBucket.length > 0 &&
        !isLastOnlyHeading &&
        (currentWeight + nodeWeight > maxCharsPerPage ||
          currentBucket.length >= maxItemsOnThisPage)
      ) {
        pages.push(currentBucket);
        currentBucket = [node];
        currentWeight = nodeWeight;
      } else {
        currentBucket.push(node);
        currentWeight += nodeWeight;
      }
    });
    if (currentBucket.length > 0) {
      pages.push(currentBucket);
    }
    return pages.length > 0 ? pages : [normalizedFlow];
  }, [activeChapter, currentBook, fontSize]);

  const totalPagesInChapter = Math.max(1, paginatedPages.length);
  const safePageIdx = Math.min(Math.max(0, currentPageIdx), totalPagesInChapter - 1);
  const currentPageNodes = paginatedPages[safePageIdx] || paginatedPages[0] || [];

  const chapKey = `${currentBook.bookId}_CH_${safeChapIdx}`;
  const storedChapterPercent = Math.max(
    scrollPercent,
    chapterReadProgressMap[chapKey] || 10
  );

  useEffect(() => {
    if (mode === 'BOOK' && onUpdateChapterReadProgress) {
      onUpdateChapterReadProgress(
        currentBook.bookId,
        safeChapIdx,
        Math.max(10, scrollPercent)
      );
    }
  }, [mode, currentBook.bookId, safeChapIdx, scrollPercent]);

  const getBookOverallProgress = (book: ExtractedLibraryBook): number => {
    if (book.chapters.length === 0) return 0;
    let sum = 0;
    book.chapters.forEach((_, idx) => {
      sum += chapterReadProgressMap[`${book.bookId}_CH_${idx}`] || 0;
    });
    return Math.min(100, Math.round(sum / book.chapters.length));
  };

  const currentBookOverallPercent = getBookOverallProgress(currentBook);

  const chapterWordCount = activeChapter.contentParagraphs
    .join(' ')
    .split(/\s+/)
    .filter(Boolean).length;
  const estMinutesRemaining = Math.max(
    1,
    Math.ceil(((chapterWordCount * (100 - scrollPercent)) / 100) / 210)
  );

  const handleOpenStandaloneBook = (bookId: string, chapIdx?: number) => {
    stopReadingAloudImmediate();
    setSelectedBookId(bookId);
    const b =
      COMPLETE_19_LIBRARY_BOOKS_VAULT.find((item) => item.bookId === bookId) ||
      COMPLETE_19_LIBRARY_BOOKS_VAULT[0];
    const targetChap = chapIdx !== undefined ? chapIdx : b.chapters.length > 1 ? 1 : 0;
    setSelectedChapIdx(targetChap);
    setLastOpenedBookState({ bookId, chapIdx: targetChap });
    setCurrentPageIdx(0);
    setScrollPercent(10);
    setLeftDrawerTab('CLOSED');
    setActiveTopPanel('NONE');
    setSelectionMenu(null);
    setMode('BOOK');
    setTimeout(() => {
      if (pageBodyRef.current) pageBodyRef.current.scrollTop = 0;
    }, 20);
  };

  const handleSelectChapter = (cIdx: number, startAtLastPage = false) => {
    stopReadingAloudImmediate();
    setSelectedChapIdx(cIdx);
    const nextCh = currentBook.chapters[cIdx] || currentBook.chapters[0];
    const nextFlow = buildInlineChapterFlow(nextCh, currentBook);
    setCurrentPageIdx(startAtLastPage ? Math.max(0, Math.ceil(nextFlow.length / 3) - 1) : 0);
    setScrollPercent(startAtLastPage ? 100 : 10);
    setLeftDrawerTab('CLOSED');
    setSelectionMenu(null);
    setTimeout(() => {
      if (pageBodyRef.current) pageBodyRef.current.scrollTop = 0;
    }, 20);
  };

  const handleNextChapter = () => {
    if (safeChapIdx < currentBook.chapters.length - 1) {
      handleSelectChapter(safeChapIdx + 1, false);
    }
  };

  const handlePrevChapter = () => {
    if (safeChapIdx > 0) {
      handleSelectChapter(safeChapIdx - 1, true);
    }
  };

  const handleTurnToPage = (targetPage: number) => {
    const clamped = Math.min(Math.max(0, targetPage), totalPagesInChapter - 1);
    setCurrentPageIdx(clamped);
    const pct = Math.min(100, Math.max(10, Math.round(((clamped + 1) / totalPagesInChapter) * 100)));
    setScrollPercent(pct);
    if (pageBodyRef.current) {
      pageBodyRef.current.scrollTop = 0;
    }
  };

  const handleNextPage = () => {
    if (safePageIdx < totalPagesInChapter - 1) {
      handleTurnToPage(safePageIdx + 1);
    } else if (safeChapIdx < currentBook.chapters.length - 1) {
      handleSelectChapter(safeChapIdx + 1, false);
    }
  };

  const handlePrevPage = () => {
    if (safePageIdx > 0) {
      handleTurnToPage(safePageIdx - 1);
    } else if (safeChapIdx > 0) {
      handleSelectChapter(safeChapIdx - 1, true);
    }
  };

  // Keyboard Left/Right Arrow Page Turning (Like a desktop ePub reader!)
  useEffect(() => {
    if (mode !== 'BOOK') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault();
        handleNextPage();
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        handlePrevPage();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mode, safePageIdx, totalPagesInChapter, safeChapIdx]);

  // Track Smooth Vertical Scroll Position (100% Native Up & Down Scrolling!)
  const handleBodyScroll = () => {
    const el = pageBodyRef.current;
    if (!el) return;
    const maxScroll = Math.max(1, el.scrollHeight - el.clientHeight);
    const pct = Math.min(100, Math.max(0, Math.round((el.scrollTop / maxScroll) * 100)));
    setScrollPercent(pct);
  };

  // Moon+ Reader Pro Auto-Scroll Timer
  useEffect(() => {
    if (!autoScrollActive || mode !== 'BOOK') return;
    const interval = setInterval(() => {
      const el = pageBodyRef.current;
      if (!el) return;
      if (el.scrollTop + el.clientHeight < el.scrollHeight - 4) {
        el.scrollTop += autoScrollSpeed;
      } else {
        setAutoScrollActive(false);
      }
    }, 45);
    return () => clearInterval(interval);
  }, [autoScrollActive, autoScrollSpeed, mode]);

  // Detect Native Text Highlighting / Selection by Finger or Mouse
  const handleCheckTextSelection = () => {
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed) {
      return;
    }
    const rawText = sel.toString().trim();
    if (rawText.length < 2) return;

    const anchorEl =
      sel.anchorNode instanceof HTMLElement
        ? sel.anchorNode
        : sel.anchorNode?.parentElement;
    const paraContainer = anchorEl?.closest('[data-node-index]') as HTMLElement | null;
    const nodeIndex = paraContainer ? Number(paraContainer.dataset.nodeIndex || 0) : 0;

    const range = sel.getRangeAt(0);
    const rect = range.getBoundingClientRect();
    const clampedX = Math.min(
      Math.max(150, rect.left + rect.width / 2),
      (window.innerWidth || 390) - 150
    );
    const clampedY = Math.max(85, rect.top - 12);

    setSelectionMenu({
      text: rawText,
      nodeIndex,
      x: clampedX,
      y: clampedY,
      showNoteInput: false,
      noteDraft: '',
      selectedColor: 'YELLOW',
    });
  };

  // Save Highlight or Margin Note from the Text-Selection Context Menu
  const handleSaveSelectionAnnotation = (
    color: HighlightColor,
    withNote?: string
  ) => {
    if (!selectionMenu) return;
    setHighlights((prev) => [
      {
        id: `HL_${currentBook.bookId}_${safeChapIdx}_${selectionMenu.nodeIndex}_${Date.now()}`,
        bookId: currentBook.bookId,
        chapterIdx: safeChapIdx,
        chapterNumber: activeChapter.chapterNumber,
        nodeIndex: selectionMenu.nodeIndex,
        selectedText: selectionMenu.text.slice(0, 320),
        color,
        note: withNote ? withNote.trim() : '',
        createdAt: new Date().toLocaleDateString(),
      },
      ...prev,
    ]);
    window.getSelection()?.removeAllRanges();
    setSelectionMenu(null);
  };

  // Realistic Neural Voice Read-Aloud Engine with Word-by-Word Running Highlight
  const speakNodeFrom = (flowIdx: number) => {
    if (!('speechSynthesis' in window)) return;
    clearWordHighlightTimer();
    window.speechSynthesis.cancel();

    const textNodes = inlineFlow.filter((n) => n.text && n.text.length > 3);
    if (!ttsActiveRef.current || flowIdx >= textNodes.length) {
      stopReadingAloudImmediate();
      return;
    }

    const targetNode = textNodes[flowIdx];
    const textContent = targetNode.text || '';
    const words = textContent.trim().split(/\s+/);

    setActiveSpokenNodeIdx(targetNode.nodeIndex);
    setActiveSpokenWordIdx(0);

    // If in PAGED mode, automatically turn to the page containing the spoken paragraph!
    const pageContainingNode = paginatedPages.findIndex((pNodes) =>
      pNodes.some((n) => n.nodeIndex === targetNode.nodeIndex)
    );
    if (pageContainingNode !== -1 && pageContainingNode !== currentPageIdx) {
      handleTurnToPage(pageContainingNode);
    }

    // Smoothly scroll the spoken paragraph into view
    const domNode = pageBodyRef.current?.querySelector(
      `[data-node-index="${targetNode.nodeIndex}"]`
    ) as HTMLElement | null;
    if (domNode) {
      domNode.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    const u = new SpeechSynthesisUtterance(textContent);
    const chosenVoice =
      availableVoices.find((v) => v.voiceURI === selectedVoiceURI) || availableVoices[0];
    if (chosenVoice) u.voice = chosenVoice;
    u.rate = ttsSpeed;

    let boundarySupported = false;
    u.onboundary = (ev: SpeechSynthesisEvent) => {
      if (!ttsActiveRef.current) return;
      if (ev.name === 'word' || typeof ev.charIndex === 'number') {
        boundarySupported = true;
        const prefix = textContent.slice(0, ev.charIndex);
        const wIdx = Math.max(0, prefix.trim() ? prefix.trim().split(/\s+/).length : 0);
        setActiveSpokenWordIdx(Math.min(words.length - 1, wIdx));
      }
    };

    // Fallback word-cadence timer so the highlight runs smoothly even if a voice doesn't emit boundary events
    const msPerWord = Math.max(145, Math.round(300 / ttsSpeed));
    wordHighlightTimerRef.current = setInterval(() => {
      if (!ttsActiveRef.current) {
        clearWordHighlightTimer();
        return;
      }
      if (!boundarySupported) {
        setActiveSpokenWordIdx((prev) => (prev < words.length - 1 ? prev + 1 : prev));
      }
    }, msPerWord);

    u.onend = () => {
      clearWordHighlightTimer();
      if (!ttsActiveRef.current) return;
      speakNodeFrom(flowIdx + 1);
    };

    u.onerror = () => {
      clearWordHighlightTimer();
      if (!ttsActiveRef.current) return;
      stopReadingAloudImmediate();
    };

    window.speechSynthesis.speak(u);
  };

  const handleToggleAudio = () => {
    if (!('speechSynthesis' in window)) return;
    if (isReadingAloud || ttsActiveRef.current) {
      stopReadingAloudImmediate();
      return;
    }
    ttsActiveRef.current = true;
    setIsReadingAloud(true);
    speakNodeFrom(0);
  };

  const handleSpeakSelectedText = (textToSpeak: string, nodeIdx: number) => {
    if (!('speechSynthesis' in window)) return;
    stopReadingAloudImmediate();
    window.getSelection()?.removeAllRanges();
    setSelectionMenu(null);

    const textNodes = inlineFlow.filter((n) => n.text && n.text.length > 3);
    const startIdx = Math.max(
      0,
      textNodes.findIndex((n) => n.nodeIndex === nodeIdx)
    );
    ttsActiveRef.current = true;
    setIsReadingAloud(true);
    speakNodeFrom(startIdx);
  };

  // Bookmark Current Chapter Position
  const currentPageBookmarkId = `BM_${currentBook.bookId}_CH_${safeChapIdx}`;
  const isCurrentPageBookmarked = bookmarks.some((b) => b.id === currentPageBookmarkId);

  const handleToggleBookmarkPage = () => {
    if (isCurrentPageBookmarked) {
      setBookmarks((prev) => prev.filter((b) => b.id !== currentPageBookmarkId));
    } else {
      setBookmarks((prev) => [
        {
          id: currentPageBookmarkId,
          bookId: currentBook.bookId,
          chapterIdx: safeChapIdx,
          chapterNumber: activeChapter.chapterNumber,
          chapterTitle: activeChapter.title,
          scrollPercent,
          createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
        ...prev,
      ]);
    }
  };

  const handleExportNotesMarkdown = () => {
    const bookHighlights = highlights.filter((h) => h.bookId === currentBook.bookId);
    const lines = [
      `# ${currentBook.title} — Study Highlights & Notes`,
      ...bookHighlights.map(
        (h, i) =>
          `## ${i + 1}. Chapter ${h.chapterNumber} [${h.color}]\n> "${
            h.selectedText
          }"\n${h.note ? `\n**Note:** ${h.note}\n` : ''}`
      ),
    ];
    const blob = new Blob([lines.join('\n\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${currentBook.bookId}_Highlights_Notes.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const fullBookSearchResults = searchQuery.trim()
    ? currentBook.chapters.flatMap((ch, cIdx) =>
        ch.contentParagraphs
          .map((p, pIdx) => ({
            p,
            pIdx,
            cIdx,
            chTitle: ch.title,
            chNum: ch.chapterNumber,
          }))
          .filter((item) => item.p.toLowerCase().includes(searchQuery.toLowerCase()))
      )
    : [];

  const themeClasses: Record<
    ReaderTheme,
    {
      bg: string;
      surface: string;
      text: string;
      muted: string;
      border: string;
      barBg: string;
      accentText: string;
      accentBg: string;
    }
  > = {
    SEPIA: {
      bg: 'bg-[#F5F0E6]',
      surface: 'bg-[#FFFDF8]',
      text: 'text-[#181614]',
      muted: 'text-[#635B4E]',
      border: 'border-[#D8CEB8]',
      barBg: 'bg-[#F5F0E6]',
      accentText: 'text-[#0E4D34]',
      accentBg: 'bg-[#0E4D34]',
    },
    DAYLIGHT: {
      bg: 'bg-[#FAF9F6]',
      surface: 'bg-[#FFFFFF]',
      text: 'text-[#141816]',
      muted: 'text-[#5C5F5D]',
      border: 'border-[#DCDAD3]',
      barBg: 'bg-[#FAF9F6]',
      accentText: 'text-[#0E4D34]',
      accentBg: 'bg-[#0E4D34]',
    },
    SAGE_GREEN: {
      bg: 'bg-[#E2ECE4]',
      surface: 'bg-[#EDF5EF]',
      text: 'text-[#122217]',
      muted: 'text-[#445E4C]',
      border: 'border-[#B9CEBE]',
      barBg: 'bg-[#E2ECE4]',
      accentText: 'text-[#0E4D34]',
      accentBg: 'bg-[#0E4D34]',
    },
    NIGHT: {
      bg: 'bg-[#111715]',
      surface: 'bg-[#18221E]',
      text: 'text-[#EDE8DC]',
      muted: 'text-[#9BA89F]',
      border: 'border-[#2B3B34]',
      barBg: 'bg-[#111715]',
      accentText: 'text-[#E5A93C]',
      accentBg: 'bg-[#0E4D34]',
    },
    AMOLED: {
      bg: 'bg-[#000000]',
      surface: 'bg-[#0D110F]',
      text: 'text-[#F2EFE9]',
      muted: 'text-[#8C948F]',
      border: 'border-[#222B26]',
      barBg: 'bg-[#000000]',
      accentText: 'text-[#E5A93C]',
      accentBg: 'bg-[#0E4D34]',
    },
  };

  const fontStackMap: Record<ReaderFontFamily, string> = {
    SERIF_GEORGIA: 'Georgia, Cambria, "Times New Roman", Times, serif',
    BOOK_PALATINO: '"Palatino Linotype", Palatino, "Book Antiqua", Georgia, serif',
    SANS_INTER: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    MONO_JETBRAINS: '"JetBrains Mono", Consolas, monospace',
  };

  const highlightBadgeColorMap: Record<HighlightColor, string> = {
    YELLOW: 'bg-[#FFD60A]/35 border-b-2 border-[#D48800]',
    EMERALD: 'bg-[#10B981]/30 border-b-2 border-[#059669]',
    BRASS: 'bg-[#E09F3E]/35 border-b-2 border-[#B8731A]',
    ROSE: 'bg-[#F43F5E]/30 border-b-2 border-[#E11D48]',
  };

  const t = themeClasses[theme];
  const marginClass =
    marginWidth === 'NARROW'
      ? 'px-6 sm:px-10 max-w-5xl'
      : marginWidth === 'WIDE'
      ? 'px-8 sm:px-20 max-w-2xl'
      : 'px-6 sm:px-12 max-w-3xl';

  // =========================================================================
  // MODE 1: STANDALONE 19-BOOK LIBRARY SHELF
  // =========================================================================
  if (mode === 'SHELF') {
    const shelfCard = isDarkMode
      ? 'bg-[#18221E] border-[#2B3B34] text-[#F5F0E6]'
      : 'bg-[#FFFDF9] border-[#D6CBB5] text-[#141816]';
    const shelfWell = isDarkMode ? 'bg-[#0D1311] border-[#2B3B34]' : 'bg-[#EBE3D2] border-[#D6CBB5]';
    const shelfMuted = isDarkMode ? 'text-[#9CA8A1]' : 'text-[#5C574E]';
    const shelfAccent = isDarkMode ? 'text-[#52D19C]' : 'text-[#0E4D34]';

    return (
      <div className="space-y-4 relative">
        {/* Left Screen-Edge Gesture Strip on Shelf -> Goes 1 Level Back (Course Menu) */}
        <div
          onTouchStart={(e) => {
            const touch = e.touches[0];
            if (touch) edgeSwipeStartRef.current = { x: touch.clientX, y: touch.clientY };
          }}
          onTouchEnd={(e) => {
            const touch = e.changedTouches[0];
            if (touch && edgeSwipeStartRef.current) {
              const dx = touch.clientX - edgeSwipeStartRef.current.x;
              if (Math.abs(dx) >= 18 && onEdgeNavigateBackFromShelf) {
                onEdgeNavigateBackFromShelf();
              }
              edgeSwipeStartRef.current = null;
            }
          }}
          onMouseDown={(e) => {
            edgeSwipeStartRef.current = { x: e.clientX, y: e.clientY };
          }}
          onMouseUp={(e) => {
            if (edgeSwipeStartRef.current) {
              const dx = e.clientX - edgeSwipeStartRef.current.x;
              if (Math.abs(dx) >= 10 && onEdgeNavigateBackFromShelf) {
                onEdgeNavigateBackFromShelf();
              }
              edgeSwipeStartRef.current = null;
            }
          }}
          title="Drag left edge to go one level back"
          className="fixed left-0 top-0 bottom-0 w-5 sm:w-7 z-30 select-none"
        />

        {/* Right Screen-Edge Gesture Strip on Shelf -> Goes 1 Level Forward (Re-opens last opened Book!) */}
        <div
          onTouchStart={(e) => {
            const touch = e.touches[0];
            if (touch) edgeSwipeStartRef.current = { x: touch.clientX, y: touch.clientY };
          }}
          onTouchEnd={(e) => {
            const touch = e.changedTouches[0];
            if (touch && edgeSwipeStartRef.current) {
              const dx = touch.clientX - edgeSwipeStartRef.current.x;
              if (Math.abs(dx) >= 18) {
                if (lastOpenedBookState) {
                  handleOpenStandaloneBook(lastOpenedBookState.bookId, lastOpenedBookState.chapIdx);
                } else if (onEdgeNavigateForwardFromShelf) {
                  onEdgeNavigateForwardFromShelf();
                } else {
                  handleOpenStandaloneBook(selectedBookId, selectedChapIdx);
                }
              }
              edgeSwipeStartRef.current = null;
            }
          }}
          onMouseDown={(e) => {
            edgeSwipeStartRef.current = { x: e.clientX, y: e.clientY };
          }}
          onMouseUp={(e) => {
            if (edgeSwipeStartRef.current) {
              const dx = e.clientX - edgeSwipeStartRef.current.x;
              if (Math.abs(dx) >= 10) {
                if (lastOpenedBookState) {
                  handleOpenStandaloneBook(lastOpenedBookState.bookId, lastOpenedBookState.chapIdx);
                } else if (onEdgeNavigateForwardFromShelf) {
                  onEdgeNavigateForwardFromShelf();
                } else {
                  handleOpenStandaloneBook(selectedBookId, selectedChapIdx);
                }
              }
              edgeSwipeStartRef.current = null;
            }
          }}
          title="Drag right edge to go one level forward"
          className="fixed right-0 top-0 bottom-0 w-5 sm:w-7 z-30 select-none"
        />

        <div className="text-center pb-1">
          <h1
            style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
            className="text-xl sm:text-2xl font-bold"
          >
            Textbooks
          </h1>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {COMPLETE_19_LIBRARY_BOOKS_VAULT.map((book, idx) => {
            const bookPct = getBookOverallProgress(book);
            const completedChaptersCount = book.chapters.filter(
              (_, cIdx) => (chapterReadProgressMap[`${book.bookId}_CH_${cIdx}`] || 0) >= 80
            ).length;

            return (
              <div
                key={book.bookId}
                onClick={() => handleOpenStandaloneBook(book.bookId)}
                className={`${shelfCard} border hover:border-[#0E4D34] rounded-2xl p-4 flex flex-col justify-between gap-3 cursor-pointer group transition shadow-sm`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-start gap-3">
                    {book.coverImageUrl ? (
                      <img
                        src={book.coverImageUrl}
                        alt={book.title}
                        className={`w-14 h-20 object-cover rounded-lg border ${shelfWell} shrink-0`}
                      />
                    ) : (
                      <div className="w-14 h-20 rounded-lg bg-[#0E4D34] border border-[#B8731A] flex items-center justify-center text-[#FFFDF9] font-serif text-xs font-bold shrink-0">
                        VOL {idx + 1}
                      </div>
                    )}
                    <div className="min-w-0 space-y-1">
                      <span className={`inline-block px-2 py-0.5 rounded border ${shelfWell} text-[10px] font-mono font-bold ${shelfAccent}`}>
                        Modules: {book.relatedModuleIds.join(', ')}
                      </span>
                      <h2
                        style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                        className="text-sm font-bold leading-snug line-clamp-2"
                      >
                        {book.title}
                      </h2>
                      <p className={`text-[11px] ${shelfMuted} line-clamp-1`}>{book.authors}</p>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span className={shelfMuted}>
                        {completedChaptersCount}/{book.chapters.length} Chapters
                      </span>
                      <span className={`${shelfAccent} font-bold`}>{bookPct}%</span>
                    </div>
                    <div className={`h-1.5 w-full rounded-full ${shelfWell} overflow-hidden`}>
                      <div
                        className="h-full bg-[#0E4D34] transition-all"
                        style={{ width: `${bookPct}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className={`pt-2 border-t ${isDarkMode ? 'border-[#2B3B34]' : 'border-[#EBE3D2]'} flex items-center justify-between text-xs`}>
                  <span className={`font-mono text-[10px] ${shelfMuted}`}>
                    {book.totalImages} Figures • {book.videoLinks.length} Videos
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-[#0E4D34] text-[#FFFDF9] text-[11px] font-bold flex items-center gap-1">
                    <BookOpen className="w-3 h-3" />
                    <span>Open Book</span>
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // =========================================================================
  // Helper: Render paragraph text with either Live Running Word Highlight (when speaking)
  // or user-created text-selection highlights
  // =========================================================================
  const renderParagraphContent = (node: InlineBookFlowNode) => {
    const text = node.text || '';
    const isThisNodeSpeaking = isReadingAloud && activeSpokenNodeIdx === node.nodeIndex;

    if (isThisNodeSpeaking) {
      const words = text.trim().split(/\s+/);
      return (
        <>
          {words.map((word, wIdx) => {
            const isCurrentWord = wIdx === activeSpokenWordIdx;
            const isPastWord = wIdx < activeSpokenWordIdx;
            return (
              <span
                key={wIdx}
                className={
                  isCurrentWord
                    ? 'bg-[#FFD60A] text-[#0A0E0C] font-extrabold px-1.5 py-0.5 rounded shadow-md ring-2 ring-[#0E4D34] underline decoration-2 inline-block transition-all'
                    : isPastWord
                    ? 'bg-[#FFD60A]/25 rounded px-0.5'
                    : ''
                }
              >
                {word}{' '}
              </span>
            );
          })}
        </>
      );
    }

    // Apply any saved text-selection highlights inside this paragraph
    const nodeHighlights = highlights.filter(
      (h) =>
        h.bookId === currentBook.bookId &&
        h.chapterIdx === safeChapIdx &&
        h.nodeIndex === node.nodeIndex &&
        h.selectedText
    );

    if (nodeHighlights.length === 0) {
      return text;
    }

    // Highlight the first matching selected snippet inside the paragraph
    const primaryHl = nodeHighlights[0];
    const idx = text.toLowerCase().indexOf(primaryHl.selectedText.toLowerCase());
    if (idx === -1) {
      return (
        <span className={`${highlightBadgeColorMap[primaryHl.color]} px-1 rounded`}>
          {text}
        </span>
      );
    }

    const before = text.slice(0, idx);
    const match = text.slice(idx, idx + primaryHl.selectedText.length);
    const after = text.slice(idx + primaryHl.selectedText.length);

    return (
      <>
        {before}
        <mark
          className={`${highlightBadgeColorMap[primaryHl.color]} text-current px-1 rounded font-semibold`}
        >
          {match}
        </mark>
        {after}
      </>
    );
  };

  const renderFlowNode = (node: InlineBookFlowNode, idx: number) => {
    const nodeHighlights = highlights.filter(
      (h) =>
        h.bookId === currentBook.bookId &&
        h.chapterIdx === safeChapIdx &&
        h.nodeIndex === node.nodeIndex
    );
    const isSpoken = isReadingAloud && activeSpokenNodeIdx === node.nodeIndex;

    if (node.kind === 'HEADING') {
      return (
        <h2
          key={idx}
          data-node-index={node.nodeIndex}
          style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
          className={`text-lg sm:text-xl font-bold pt-4 pb-1 border-b ${t.border} ${t.accentText}`}
        >
          {renderParagraphContent(node)}
        </h2>
      );
    }

    if (node.kind === 'IMAGE' && node.imageUrl) {
      return (
        <figure
          key={idx}
          onClick={(e) => {
            e.stopPropagation();
            setZoomedImage({
              url: node.imageUrl!,
              caption: node.imageCaption || activeChapter.title,
            });
          }}
          className={`my-5 rounded-xl border ${t.border} ${t.surface} overflow-hidden cursor-pointer font-sans shadow-sm`}
        >
          <img
            src={node.imageUrl}
            alt={node.imageCaption || 'Book Figure'}
            className="w-full max-h-72 object-contain bg-white p-3"
          />
          {node.imageCaption && (
            <figcaption className={`px-4 py-2 text-xs ${t.muted} border-t ${t.border}`}>
              {node.imageCaption}
            </figcaption>
          )}
        </figure>
      );
    }

    if (node.kind === 'LINK' && node.linkUrl) {
      return (
        <div
          key={idx}
          onClick={(e) => e.stopPropagation()}
          className={`my-3.5 p-3.5 rounded-xl border ${t.border} ${t.surface} flex flex-wrap items-center justify-between gap-3 font-sans text-xs shadow-sm`}
        >
          <div className="min-w-0 flex-1">
            <span
              className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold mr-2 ${
                node.isVideo
                  ? 'bg-rose-600/15 text-rose-700 border border-rose-500/30'
                  : 'bg-[#0E4D34]/15 text-[#0E4D34] border border-[#0E4D34]/30'
              }`}
            >
              {node.isVideo ? 'EMBEDDED LECTURE VIDEO' : 'COMPANION SOURCE LINK'}
            </span>
            <span className="font-bold">{node.linkTitle}</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {node.embedUrl && (
              <button
                onClick={() => setActiveVideoEmbed(node.embedUrl!)}
                className="px-3 py-1.5 rounded-lg bg-rose-700 text-white font-bold flex items-center gap-1 cursor-pointer"
              >
                <PlayCircle className="w-3.5 h-3.5" />
                <span>Play Inline</span>
              </button>
            )}
            <a
              href={node.linkUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 rounded-lg bg-[#0E4D34] text-white font-bold flex items-center gap-1"
            >
              <span>Open</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      );
    }

    // Pure Paragraph — ZERO `[Highlight]` or `[Margin Note]` buttons under it!
    // User highlights text directly to open the floating Selection Options Popover!
    return (
      <div
        key={idx}
        data-node-index={node.nodeIndex}
        style={{ marginBottom: `${paraSpacing}px` }}
        className={`relative rounded-xl transition max-w-full break-words ${
          isSpoken
            ? 'p-3.5 rounded-xl bg-[#FFD60A]/15 border-2 border-[#FFD60A] shadow-md'
            : ''
        }`}
      >
        <p
          className={`${
            textAlignJustify ? 'text-justify' : 'text-left'
          } break-words overflow-wrap-anywhere select-text`}
        >
          {renderParagraphContent(node)}
        </p>

        {/* Display any saved notes attached to highlighted text in this paragraph */}
        {nodeHighlights
          .filter((h) => h.note)
          .map((h) => (
            <div
              key={h.id}
              className="mt-2 p-2.5 rounded-lg bg-[#B8731A]/15 border-l-4 border-[#B8731A] text-xs font-sans flex items-start justify-between gap-2"
            >
              <div>
                <div className="text-[10px] font-mono opacity-75 italic">
                  "{h.selectedText.slice(0, 70)}..."
                </div>
                <div>
                  <strong className="text-[#B8731A]">Note:</strong> {h.note}
                </div>
              </div>
              <button
                onClick={() =>
                  setHighlights((prev) => prev.filter((item) => item.id !== h.id))
                }
                className="text-rose-500 hover:text-rose-700 p-1 cursor-pointer shrink-0"
                title="Delete Note"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
      </div>
    );
  };

  return (
    <div
      onTouchStart={(e) => {
        const touch = e.touches[0];
        if (touch) handleBookEdgePointerDown(touch.clientX, touch.clientY);
      }}
      onTouchEnd={(e) => {
        const touch = e.changedTouches[0];
        if (touch) handleBookEdgePointerUp(touch.clientX, touch.clientY);
      }}
      onMouseDown={(e) => handleBookEdgePointerDown(e.clientX, e.clientY)}
      onMouseUp={(e) => handleBookEdgePointerUp(e.clientX, e.clientY)}
      style={{
        filter: `brightness(${brightnessPercent}%) sepia(${warmthPercent}%)`,
      }}
      className={`fixed inset-0 z-40 w-screen max-w-full ${t.bg} ${t.text} flex flex-col overflow-hidden overflow-x-hidden`}
    >
      {/* =====================================================================
          ALWAYS-ACCESSIBLE FLOATING "STOP VOICE" PILL WHEN READING ALOUD
          (Guarantees 1-tap instant voice stop from anywhere on the screen!)
         ===================================================================== */}
      {isReadingAloud && (
        <div className="fixed bottom-14 right-4 z-50 flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-rose-600 text-white shadow-2xl border-2 border-white">
          <span className="w-2.5 h-2.5 rounded-full bg-[#FFD60A] animate-ping" />
          <span className="text-xs font-extrabold font-sans">Reading Aloud</span>
          <button
            onClick={stopReadingAloudImmediate}
            className="px-2.5 py-1 rounded-lg bg-black/30 hover:bg-black/50 text-white text-xs font-extrabold flex items-center gap-1 cursor-pointer"
          >
            <Square className="w-3 h-3 fill-current" />
            <span>Stop Voice</span>
          </button>
        </div>
      )}

      {/* =====================================================================
          FLOATING TEXT-SELECTION OPTIONS POPOVER (Appears when you highlight text!)
          Options: 4 Highlight Colors | Add Note | Speak Selection | Copy
         ===================================================================== */}
      {selectionMenu && (
        <div
          style={{
            left: `${selectionMenu.x}px`,
            top: `${selectionMenu.y}px`,
            transform: 'translate(-50%, -100%)',
          }}
          onMouseDown={(e) => e.stopPropagation()}
          onTouchStart={(e) => e.stopPropagation()}
          className="fixed z-50 bg-[#0C221A] text-[#FFFDF9] border-2 border-[#C88A2B] rounded-2xl p-2.5 shadow-2xl font-sans w-72 space-y-2"
        >
          <div className="flex items-center justify-between gap-1.5">
            {/* 4 Highlight Color Swatches (Click any color to highlight the selected text!) */}
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-mono text-[#E5A93C] mr-0.5">Highlight:</span>
              {(
                [
                  { id: 'YELLOW', bg: 'bg-[#FFD60A]', label: 'Gold' },
                  { id: 'EMERALD', bg: 'bg-[#10B981]', label: 'Green' },
                  { id: 'BRASS', bg: 'bg-[#E09F3E]', label: 'Amber' },
                  { id: 'ROSE', bg: 'bg-[#F43F5E]', label: 'Rose' },
                ] as { id: HighlightColor; bg: string; label: string }[]
              ).map((c) => (
                <button
                  key={c.id}
                  onClick={() => handleSaveSelectionAnnotation(c.id)}
                  title={`Highlight ${c.label}`}
                  className={`w-5 h-5 rounded-full ${c.bg} border border-white/80 hover:scale-110 transition cursor-pointer`}
                />
              ))}
            </div>

            <button
              onClick={() => {
                window.getSelection()?.removeAllRanges();
                setSelectionMenu(null);
              }}
              className="p-1 text-[#9CA8A1] hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Action Buttons for Highlighted Text: Add Note | Read Aloud | Copy */}
          <div className="grid grid-cols-3 gap-1 pt-1 border-t border-[#285240] text-[11px] font-bold">
            <button
              onClick={() =>
                setSelectionMenu((prev) =>
                  prev ? { ...prev, showNoteInput: !prev.showNoteInput } : null
                )
              }
              className="py-1.5 px-2 rounded-lg bg-[#14382A] hover:bg-[#1B4B38] text-[#E5A93C] flex items-center justify-center gap-1 cursor-pointer"
            >
              <StickyNote className="w-3 h-3" />
              <span>Add Note</span>
            </button>

            <button
              onClick={() =>
                handleSpeakSelectedText(selectionMenu.text, selectionMenu.nodeIndex)
              }
              className="py-1.5 px-2 rounded-lg bg-[#14382A] hover:bg-[#1B4B38] text-[#52D19C] flex items-center justify-center gap-1 cursor-pointer"
            >
              <Volume2 className="w-3 h-3" />
              <span>Speak</span>
            </button>

            <button
              onClick={() => {
                navigator.clipboard?.writeText(selectionMenu.text);
                window.getSelection()?.removeAllRanges();
                setSelectionMenu(null);
              }}
              className="py-1.5 px-2 rounded-lg bg-[#14382A] hover:bg-[#1B4B38] text-white flex items-center justify-center gap-1 cursor-pointer"
            >
              <Copy className="w-3 h-3" />
              <span>Copy</span>
            </button>
          </div>

          {/* Note Input Field when "Add Note" is clicked on highlighted text */}
          {selectionMenu.showNoteInput && (
            <div className="pt-1.5 space-y-1.5">
              <textarea
                rows={2}
                autoFocus
                value={selectionMenu.noteDraft}
                onChange={(e) =>
                  setSelectionMenu((prev) =>
                    prev ? { ...prev, noteDraft: e.target.value } : null
                  )
                }
                placeholder="Write your note for this highlighted text..."
                className="w-full bg-[#081711] border border-[#285240] rounded-lg p-2 text-xs text-white focus:outline-none focus:border-[#C88A2B]"
              />
              <button
                onClick={() =>
                  handleSaveSelectionAnnotation(
                    selectionMenu.selectedColor,
                    selectionMenu.noteDraft
                  )
                }
                className="w-full py-1.5 rounded-lg bg-[#C88A2B] text-[#0C221A] font-extrabold text-xs cursor-pointer"
              >
                Save Highlight & Note
              </button>
            </div>
          )}
        </div>
      )}

      {/* Figure Lightbox Modal */}
      {zoomedImage && (
        <div
          onClick={() => setZoomedImage(null)}
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#FFFDF9] border-2 border-[#B8731A] rounded-2xl max-w-4xl w-full p-4 space-y-3 text-[#141816]"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold">{zoomedImage.caption}</span>
              <button
                onClick={() => setZoomedImage(null)}
                className="p-1.5 rounded-lg bg-[#0E4D34] text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <img
              src={zoomedImage.url}
              alt={zoomedImage.caption}
              className="w-full max-h-[80vh] object-contain bg-white rounded-xl p-2 border border-[#D6CBB5]"
            />
          </div>
        </div>
      )}

      {/* =====================================================================
          1. APPLE BOOKS / MOON+ READER PRO TOP CHROME BAR
          (Leaves pr-14 on the right so the persistent Top-Right Burger Menu icon is always accessible!)
         ===================================================================== */}
      {chromeVisible && (
        <header
          className={`${t.barBg} border-b ${t.border} pl-3 pr-14 sm:pl-5 sm:pr-16 py-2 flex flex-wrap items-center justify-between gap-2 shrink-0 z-30 safe-top-header`}
        >
          <div className="flex items-center gap-1.5 min-w-0">
            <button
              onClick={() => handleStepBackFromBook()}
              className={`px-2.5 py-1.5 rounded-lg border ${t.border} ${t.surface} text-xs font-bold flex items-center gap-1 cursor-pointer shrink-0`}
              title="All 19 Books"
            >
              <BookOpen className={`w-3.5 h-3.5 ${t.accentText}`} />
              <span>Books</span>
            </button>

            <button
              onClick={() =>
                setLeftDrawerTab((prev) => (prev === 'CLOSED' ? 'CHAPTERS' : 'CLOSED'))
              }
              className={`px-2.5 py-1.5 rounded-lg border text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0 ${
                leftDrawerTab !== 'CLOSED'
                  ? 'bg-[#0E4D34] text-white border-[#0E4D34]'
                  : `${t.surface} ${t.border}`
              }`}
              title="Open Table of Contents, Bookmarks, Notes & Figures"
            >
              <List className="w-3.5 h-3.5" />
              <span>
                Ch {activeChapter.chapterNumber}/{currentBook.chapters.length}
              </span>
            </button>
          </div>

          <div className="hidden md:flex items-center gap-2 min-w-0">
            <span
              style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
              className="text-xs font-bold truncate max-w-[260px]"
            >
              {currentBook.title}
            </span>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              onClick={() =>
                setActiveTopPanel((p) => (p === 'SEARCH' ? 'NONE' : 'SEARCH'))
              }
              className={`p-1.5 rounded-lg border text-xs font-bold flex items-center gap-1 cursor-pointer ${
                activeTopPanel === 'SEARCH'
                  ? 'bg-[#0E4D34] text-white border-[#0E4D34]'
                  : `${t.surface} ${t.border}`
              }`}
              title="Search Inside Book"
              aria-label="Search Inside Book"
            >
              <Search className="w-3.5 h-3.5" />
            </button>

            {/* Direct Read-Aloud / Stop Toggle + Audio Panel */}
            {isReadingAloud ? (
              <button
                onClick={stopReadingAloudImmediate}
                className="px-2.5 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-extrabold flex items-center gap-1 cursor-pointer shadow"
                title="Stop Voice Immediately"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
                <span>Stop</span>
              </button>
            ) : (
              <button
                onClick={() =>
                  setActiveTopPanel((p) => (p === 'TTS_AUDIO' ? 'NONE' : 'TTS_AUDIO'))
                }
                className={`px-2 py-1.5 rounded-lg border text-xs font-bold flex items-center gap-1 cursor-pointer ${
                  activeTopPanel === 'TTS_AUDIO' || autoScrollActive
                    ? 'bg-[#0E4D34] text-white border-[#0E4D34]'
                    : `${t.surface} ${t.border}`
                }`}
                title="Read Aloud (Neural Voice) & Auto-Scroll Controls"
              >
                <Volume2 className="w-3.5 h-3.5" />
              </button>
            )}

            <button
              onClick={() =>
                setActiveTopPanel((p) =>
                  p === 'AA_TYPOGRAPHY' ? 'NONE' : 'AA_TYPOGRAPHY'
                )
              }
              className={`px-2.5 py-1.5 rounded-lg border text-xs font-extrabold flex items-center gap-1 cursor-pointer ${
                activeTopPanel === 'AA_TYPOGRAPHY'
                  ? 'bg-[#0E4D34] text-white border-[#0E4D34]'
                  : `${t.surface} ${t.border}`
              }`}
              title="Aa Appearance, Themes, Fonts & Margins"
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>Aa</span>
            </button>

            <button
              onClick={handleToggleBookmarkPage}
              className={`p-1.5 rounded-lg border cursor-pointer ${
                isCurrentPageBookmarked
                  ? 'bg-[#B8731A] text-white border-[#B8731A]'
                  : `${t.surface} ${t.border}`
              }`}
              title={isCurrentPageBookmarked ? 'Chapter Bookmarked' : 'Bookmark This Chapter'}
              aria-label="Bookmark Page"
            >
              <BookMarked className="w-3.5 h-3.5" />
            </button>
          </div>
        </header>
      )}

      {/* =====================================================================
          2. APPLE BOOKS / MOON+ READER PRO POPOVER SHEETS (`Aa`, `Search`, `Audio / Auto-Scroll`)
         ===================================================================== */}
      {chromeVisible && activeTopPanel === 'AA_TYPOGRAPHY' && (
        <div
          className={`${t.barBg} border-b ${t.border} px-4 py-3 z-30 shadow-lg space-y-2.5 text-xs`}
        >
          <div className="max-w-4xl mx-auto space-y-2.5">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
              <div className="md:col-span-5 flex items-center gap-3">
                <Sun className="w-4 h-4 text-[#B8731A] shrink-0" />
                <div className="flex-1 space-y-1">
                  <div className="flex justify-between text-[10px] font-mono font-bold">
                    <span>Brightness ({brightnessPercent}%)</span>
                    <span>Warmth ({warmthPercent}%)</span>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="range"
                      min={50}
                      max={115}
                      value={brightnessPercent}
                      onChange={(e) => setBrightnessPercent(Number(e.target.value))}
                      aria-label="Brightness"
                      className="w-1/2 accent-[#0E4D34] cursor-pointer"
                    />
                    <input
                      type="range"
                      min={0}
                      max={45}
                      value={warmthPercent}
                      onChange={(e) => setWarmthPercent(Number(e.target.value))}
                      aria-label="Warmth"
                      className="w-1/2 accent-[#B8731A] cursor-pointer"
                    />
                  </div>
                </div>
              </div>

              <div className="md:col-span-7 flex flex-wrap items-center gap-1.5">
                <span className="text-[10px] font-mono uppercase opacity-75 mr-1">Theme:</span>
                {(
                  [
                    { id: 'SEPIA', label: 'Sepia' },
                    { id: 'DAYLIGHT', label: 'Daylight' },
                    { id: 'SAGE_GREEN', label: 'Sage' },
                    { id: 'NIGHT', label: 'Night' },
                    { id: 'AMOLED', label: 'OLED' },
                  ] as { id: ReaderTheme; label: string }[]
                ).map((th) => (
                  <button
                    key={th.id}
                    onClick={() => setTheme(th.id)}
                    className={`px-2 py-1 rounded-lg font-bold border cursor-pointer ${
                      theme === th.id
                        ? 'bg-[#0E4D34] text-white border-[#0E4D34]'
                        : `${t.surface} ${t.border}`
                    }`}
                  >
                    {th.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-2 border-t border-current/10 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1">
                {(
                  [
                    { id: 'SERIF_GEORGIA', label: 'Georgia' },
                    { id: 'BOOK_PALATINO', label: 'Palatino' },
                    { id: 'SANS_INTER', label: 'Inter' },
                    { id: 'MONO_JETBRAINS', label: 'Mono' },
                  ] as { id: ReaderFontFamily; label: string }[]
                ).map((ff) => (
                  <button
                    key={ff.id}
                    onClick={() => setFontFamily(ff.id)}
                    className={`px-2 py-1 rounded-lg font-bold border cursor-pointer ${
                      fontFamily === ff.id
                        ? 'bg-[#0E4D34] text-white border-[#0E4D34]'
                        : `${t.surface} ${t.border}`
                    }`}
                  >
                    {ff.label}
                  </button>
                ))}
              </div>

              <div className={`flex items-center gap-1 px-2 py-1 rounded-lg border ${t.border} ${t.surface}`}>
                <button
                  onClick={() => setFontSize((s) => Math.max(13, s - 1))}
                  className="px-1.5 font-bold cursor-pointer"
                >
                  A-
                </button>
                <span className="font-mono text-[11px] px-1 font-bold">{fontSize}px</span>
                <button
                  onClick={() => setFontSize((s) => Math.min(28, s + 1))}
                  className="px-1.5 font-bold cursor-pointer"
                >
                  A+
                </button>
              </div>

              <div className={`flex items-center gap-1 px-2 py-1 rounded-lg border ${t.border} ${t.surface}`}>
                <span className="text-[10px] font-mono opacity-75">Line:</span>
                {[1.45, 1.75, 2.1].map((lh) => (
                  <button
                    key={lh}
                    onClick={() => setLineHeight(lh)}
                    className={`px-1.5 py-0.5 rounded font-mono text-[11px] cursor-pointer ${
                      lineHeight === lh ? 'bg-[#0E4D34] text-white font-bold' : ''
                    }`}
                  >
                    {lh}x
                  </button>
                ))}
              </div>

              <div className={`flex items-center gap-1 px-2 py-1 rounded-lg border ${t.border} ${t.surface}`}>
                <span className="text-[10px] font-mono opacity-75">Margins:</span>
                {(['NARROW', 'NORMAL', 'WIDE'] as const).map((mw) => (
                  <button
                    key={mw}
                    onClick={() => setMarginWidth(mw)}
                    className={`px-1.5 py-0.5 rounded text-[10px] font-bold cursor-pointer ${
                      marginWidth === mw ? 'bg-[#0E4D34] text-white' : ''
                    }`}
                  >
                    {mw}
                  </button>
                ))}
              </div>

              <button
                onClick={() => setTextAlignJustify((prev) => !prev)}
                className={`px-2 py-1 rounded-lg border ${t.border} ${t.surface} font-bold flex items-center gap-1 cursor-pointer`}
              >
                {textAlignJustify ? (
                  <>
                    <AlignJustify className="w-3.5 h-3.5" />
                    <span>Justified</span>
                  </>
                ) : (
                  <>
                    <AlignLeft className="w-3.5 h-3.5" />
                    <span>Left</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* POPOVER 2: IN-BOOK FULL-TEXT SEARCH */}
      {chromeVisible && activeTopPanel === 'SEARCH' && (
        <div className={`${t.barBg} border-b ${t.border} px-4 py-3 z-30 shadow-lg`}>
          <div className="max-w-3xl mx-auto space-y-2.5">
            <div className="flex items-center gap-2">
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={`Search all ${currentBook.chapters.length} chapters in ${currentBook.title}...`}
                className={`flex-1 px-3 py-1.5 rounded-lg border ${t.border} ${t.surface} text-xs focus:outline-none`}
              />
              <button
                onClick={() => setActiveTopPanel('NONE')}
                className="px-3 py-1.5 rounded-lg bg-[#0E4D34] text-white text-xs font-bold cursor-pointer"
              >
                Close
              </button>
            </div>
            {searchQuery.trim() !== '' && (
              <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
                {fullBookSearchResults.slice(0, 30).map((res, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      handleSelectChapter(res.cIdx);
                      setActiveTopPanel('NONE');
                    }}
                    className={`w-full text-left p-2 rounded-lg border ${t.border} ${t.surface} text-xs hover:border-[#0E4D34] cursor-pointer`}
                  >
                    <div className={`font-mono text-[10px] font-bold ${t.accentText}`}>
                      Chapter {res.chNum}: {res.chTitle}
                    </div>
                    <p className="line-clamp-2 text-[11px] opacity-90">{res.p}</p>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* POPOVER 3: REALISTIC NEURAL VOICE READ-ALOUD (TTS) & AUTO-SCROLL BAR */}
      {chromeVisible && activeTopPanel === 'TTS_AUDIO' && (
        <div className={`${t.barBg} border-b ${t.border} px-4 py-3 z-30 shadow-lg text-xs`}>
          <div className="max-w-4xl mx-auto space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={handleToggleAudio}
                  className={`px-3.5 py-1.5 rounded-lg font-extrabold flex items-center gap-1.5 cursor-pointer shadow ${
                    isReadingAloud
                      ? 'bg-rose-600 text-white'
                      : 'bg-[#0E4D34] text-white'
                  }`}
                >
                  {isReadingAloud ? (
                    <>
                      <Square className="w-3.5 h-3.5 fill-current" />
                      <span>Stop Voice</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>Start Neural Voice</span>
                    </>
                  )}
                </button>

                {/* Natural / Neural Voice Selector */}
                {availableVoices.length > 0 && (
                  <select
                    value={selectedVoiceURI}
                    onChange={(e) => {
                      setSelectedVoiceURI(e.target.value);
                      if (isReadingAloud) {
                        stopReadingAloudImmediate();
                      }
                    }}
                    aria-label="Select Realistic Voice"
                    className={`px-2.5 py-1.5 rounded-lg border ${t.border} ${t.surface} text-[11px] font-bold max-w-[220px] truncate`}
                  >
                    {availableVoices.slice(0, 12).map((v) => (
                      <option key={v.voiceURI} value={v.voiceURI}>
                        {v.name} ({v.lang})
                      </option>
                    ))}
                  </select>
                )}

                <div className={`flex items-center gap-1 px-2 py-1 rounded-lg border ${t.border} ${t.surface}`}>
                  <span className="text-[10px] font-mono opacity-75">Speed:</span>
                  {[0.9, 1.0, 1.1, 1.25, 1.5].map((spd) => (
                    <button
                      key={spd}
                      onClick={() => setTtsSpeed(spd)}
                      className={`px-1.5 py-0.5 rounded font-mono text-[11px] cursor-pointer ${
                        ttsSpeed === spd ? 'bg-[#0E4D34] text-white font-bold' : ''
                      }`}
                    >
                      {spd}x
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => setAutoScrollActive((prev) => !prev)}
                  className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 cursor-pointer ${
                    autoScrollActive
                      ? 'bg-[#B8731A] text-white'
                      : `${t.surface} border ${t.border}`
                  }`}
                >
                  {autoScrollActive ? (
                    <>
                      <Pause className="w-3.5 h-3.5" />
                      <span>Pause Scroll</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" />
                      <span>Auto-Scroll</span>
                    </>
                  )}
                </button>

                <div className={`flex items-center gap-1.5 px-2 py-1 rounded-lg border ${t.border} ${t.surface}`}>
                  <span className="text-[10px] font-mono opacity-75">Rate:</span>
                  <input
                    type="range"
                    min={1}
                    max={6}
                    value={autoScrollSpeed}
                    onChange={(e) => setAutoScrollSpeed(Number(e.target.value))}
                    aria-label="Auto-Scroll Speed"
                    className="w-16 accent-[#0E4D34] cursor-pointer"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          3. MIDDLE BOOK VIEWPORT:
          - Dedicated 24px Left & Right Screen-Edge Gesture Strips for Chapter Forward/Back
          - Smooth Native Vertical Scroll Container in the Center (Drag up & down smoothly!)
         ===================================================================== */}
      <div className="flex-1 flex min-h-0 relative overflow-hidden">
        {leftDrawerTab !== 'CLOSED' && (
          <>
            {/* Tap-outside backdrop to collapse the Chapter Menu whenever user taps outside it! */}
            <div
              onClick={() => setLeftDrawerTab('CLOSED')}
              data-testid="chapter-menu-backdrop"
              className="fixed inset-0 z-10 bg-black/25 cursor-pointer"
            />
            <aside
              onClick={(e) => e.stopPropagation()}
              className={`w-76 border-r ${t.border} ${t.surface} flex flex-col min-h-0 shrink-0 z-20 shadow-xl relative`}
            >
            <div className="p-2 border-b border-current/10 grid grid-cols-4 gap-1 text-[11px] font-bold">
              <button
                onClick={() => setLeftDrawerTab('CHAPTERS')}
                className={`py-1.5 rounded-lg cursor-pointer ${
                  leftDrawerTab === 'CHAPTERS' ? 'bg-[#0E4D34] text-white' : 'opacity-75'
                }`}
              >
                Chapters
              </button>
              <button
                onClick={() => setLeftDrawerTab('BOOKMARKS')}
                className={`py-1.5 rounded-lg cursor-pointer ${
                  leftDrawerTab === 'BOOKMARKS' ? 'bg-[#0E4D34] text-white' : 'opacity-75'
                }`}
              >
                Marks ({bookmarks.filter((b) => b.bookId === currentBook.bookId).length})
              </button>
              <button
                onClick={() => setLeftDrawerTab('HIGHLIGHTS')}
                className={`py-1.5 rounded-lg cursor-pointer ${
                  leftDrawerTab === 'HIGHLIGHTS' ? 'bg-[#0E4D34] text-white' : 'opacity-75'
                }`}
              >
                Notes ({highlights.filter((h) => h.bookId === currentBook.bookId).length})
              </button>
              <button
                onClick={() => setLeftDrawerTab('FIGURES')}
                className={`py-1.5 rounded-lg cursor-pointer ${
                  leftDrawerTab === 'FIGURES' ? 'bg-[#0E4D34] text-white' : 'opacity-75'
                }`}
              >
                Figures ({currentBook.galleryImages.length})
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-2.5 space-y-1.5 pb-12">
              {leftDrawerTab === 'CHAPTERS' &&
                currentBook.chapters.map((ch, idx) => {
                  const chPct = chapterReadProgressMap[`${currentBook.bookId}_CH_${idx}`] || 0;
                  return (
                    <button
                      key={idx}
                      onClick={() => handleSelectChapter(idx)}
                      className={`w-full text-left p-2.5 rounded-xl text-xs transition cursor-pointer ${
                        idx === safeChapIdx
                          ? 'bg-[#0E4D34] text-white font-bold shadow'
                          : 'hover:bg-current/10'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[10px] font-mono opacity-80">
                        <span>Chapter {ch.chapterNumber}</span>
                        <span className="flex items-center gap-1">
                          {chPct >= 100 && <CheckCircle2 className="w-3 h-3 text-[#E0A84B]" />}
                          <span>{chPct}%</span>
                        </span>
                      </div>
                      <div className="leading-snug mt-0.5">{ch.title}</div>
                    </button>
                  );
                })}

              {leftDrawerTab === 'BOOKMARKS' &&
                (bookmarks.filter((b) => b.bookId === currentBook.bookId).length === 0 ? (
                  <p className="text-xs opacity-70 p-2">No bookmarks.</p>
                ) : (
                  bookmarks
                    .filter((b) => b.bookId === currentBook.bookId)
                    .map((bm) => (
                      <div
                        key={bm.id}
                        className={`p-2.5 rounded-xl border ${t.border} ${t.bg} flex items-center justify-between gap-2 text-xs`}
                      >
                        <button
                          onClick={() => {
                            handleSelectChapter(bm.chapterIdx);
                          }}
                          className="text-left min-w-0 flex-1 cursor-pointer"
                        >
                          <div className={`font-mono text-[10px] ${t.accentText} font-bold`}>
                            Ch {bm.chapterNumber} • {bm.scrollPercent}%
                          </div>
                          <div className="truncate font-semibold">{bm.chapterTitle}</div>
                        </button>
                        <button
                          onClick={() =>
                            setBookmarks((prev) => prev.filter((item) => item.id !== bm.id))
                          }
                          className="text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))
                ))}

              {leftDrawerTab === 'HIGHLIGHTS' && (
                <div className="space-y-2">
                  <div className="flex justify-end">
                    <button
                      onClick={handleExportNotesMarkdown}
                      className="px-2.5 py-1 rounded-lg bg-[#0E4D34] text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Download className="w-3 h-3" />
                      <span>Export .MD</span>
                    </button>
                  </div>
                  {highlights.filter((h) => h.bookId === currentBook.bookId).length === 0 ? (
                    <p className="text-xs opacity-70 p-2">No notes.</p>
                  ) : (
                    highlights
                      .filter((h) => h.bookId === currentBook.bookId)
                      .map((hl) => (
                        <div
                          key={hl.id}
                          className={`p-2.5 rounded-xl border ${t.border} ${t.bg} space-y-1 text-xs`}
                        >
                          <div className="flex items-center justify-between">
                            <button
                              onClick={() => {
                                handleSelectChapter(hl.chapterIdx);
                              }}
                              className={`font-mono text-[10px] font-bold ${t.accentText} cursor-pointer`}
                            >
                              Chapter {hl.chapterNumber} →
                            </button>
                            <button
                              onClick={() =>
                                setHighlights((prev) =>
                                  prev.filter((item) => item.id !== hl.id)
                                )
                              }
                              className="text-rose-600 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <p className="italic text-[11px]">"{hl.selectedText}"</p>
                          {hl.note && (
                            <div className="p-1.5 rounded bg-[#B8731A]/15 text-[11px] font-semibold">
                              Note: {hl.note}
                            </div>
                          )}
                        </div>
                      ))
                  )}
                </div>
              )}

              {leftDrawerTab === 'FIGURES' && (
                <div className="grid grid-cols-2 gap-2">
                  {currentBook.galleryImages.map((img, i) => (
                    <div
                      key={i}
                      onClick={() => setZoomedImage(img)}
                      className={`rounded-xl border ${t.border} ${t.bg} overflow-hidden cursor-pointer`}
                    >
                      <img
                        src={img.url}
                        alt={img.caption}
                        className="w-full h-24 object-contain bg-white p-1"
                      />
                      <div className="p-1.5 text-[10px] line-clamp-2">{img.caption}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </aside>
          </>
        )}

        {/* DEDICATED LEFT SCREEN-EDGE GESTURE STRIP (Drag left edge -> Goes 1 Level Back to Textbooks Shelf or Classroom!) */}
        <div
          onTouchStart={(e) => {
            const touch = e.touches[0];
            if (touch) edgeSwipeStartRef.current = { x: touch.clientX, y: touch.clientY };
          }}
          onTouchEnd={(e) => {
            const touch = e.changedTouches[0];
            if (touch && edgeSwipeStartRef.current) {
              const dx = touch.clientX - edgeSwipeStartRef.current.x;
              if (Math.abs(dx) >= 16) {
                handleStepBackFromBook();
              }
              edgeSwipeStartRef.current = null;
            }
          }}
          onMouseDown={(e) => {
            edgeSwipeStartRef.current = { x: e.clientX, y: e.clientY };
          }}
          onMouseUp={(e) => {
            if (edgeSwipeStartRef.current) {
              const dx = e.clientX - edgeSwipeStartRef.current.x;
              if (Math.abs(dx) >= 10) {
                handleStepBackFromBook();
              }
              edgeSwipeStartRef.current = null;
            }
          }}
          title="Drag left edge to go one level back"
          className="w-5 sm:w-7 shrink-0 h-full z-10 select-none"
        />

        {/* THE BOOK PAGE CANVAS (Paginated ePub Page-by-Page Mode like Apple Books/Kindle, or Scroll Mode) */}
        <div
          ref={pageBodyRef}
          onScroll={pageLayoutMode === 'SCROLL' ? handleBodyScroll : undefined}
          onClick={() => {
            if (leftDrawerTab !== 'CLOSED') setLeftDrawerTab('CLOSED');
            if (activeTopPanel !== 'NONE') setActiveTopPanel('NONE');
          }}
          onTouchStart={(e) => {
            const touch = e.touches[0];
            if (!touch) return;
            const w = window.innerWidth || 390;
            // Ignore outermost 52px screen edges (reserved for 1-level Back/Forward edge drag)
            if (touch.clientX <= 52 || touch.clientX >= w - 52) return;
            pageTurnDragRef.current = { x: touch.clientX, y: touch.clientY };
          }}
          onTouchEnd={(e) => {
            setTimeout(handleCheckTextSelection, 60);
            if (pageLayoutMode !== 'PAGED' || !pageTurnDragRef.current) return;
            const touch = e.changedTouches[0];
            if (!touch) return;
            const dx = touch.clientX - pageTurnDragRef.current.x;
            const dy = touch.clientY - pageTurnDragRef.current.y;
            pageTurnDragRef.current = null;
            if (Math.abs(dx) >= 38 && Math.abs(dx) > Math.abs(dy) * 1.15) {
              if (dx < 0) {
                handleNextPage();
              } else {
                handlePrevPage();
              }
            }
          }}
          onMouseDown={(e) => {
            const w = window.innerWidth || 390;
            if (e.clientX <= 52 || e.clientX >= w - 52) return;
            pageTurnDragRef.current = { x: e.clientX, y: e.clientY };
          }}
          onMouseUp={(e) => {
            if (pageLayoutMode === 'PAGED' && pageTurnDragRef.current) {
              const dx = e.clientX - pageTurnDragRef.current.x;
              const dy = e.clientY - pageTurnDragRef.current.y;
              pageTurnDragRef.current = null;
              if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.15) {
                window.getSelection()?.removeAllRanges();
                setSelectionMenu(null);
                if (dx < 0) {
                  handleNextPage();
                } else {
                  handlePrevPage();
                }
                return;
              }
            }
            pageTurnDragRef.current = null;
            handleCheckTextSelection();
          }}
          style={{
            fontFamily: fontStackMap[fontFamily],
            fontSize: `${fontSize}px`,
            lineHeight,
            touchAction: 'pan-x',
          }}
          className={`flex-1 min-w-0 max-w-full h-full overflow-hidden py-4 mx-auto w-full break-words select-text flex flex-col justify-between ${marginClass}`}
        >
          <div className="flex-1 min-h-0 overflow-hidden flex flex-col">
            {/* Running Editorial Header inside Page */}
            <div
              className={`flex items-center justify-between font-sans text-[11px] ${t.muted} pb-2 mb-3 border-b ${t.border} shrink-0`}
            >
              <span className="truncate font-serif italic">
                {currentBook.title} — Ch. {activeChapter.chapterNumber}: {activeChapter.title}
              </span>

              <div className="flex items-center gap-2 shrink-0 font-mono">
                <span>
                  Page {safePageIdx + 1} of {totalPagesInChapter}
                </span>
                <span>•</span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setChromeVisible((prev) => !prev);
                  }}
                  className={`${t.accentText} hover:underline font-bold cursor-pointer`}
                >
                  {chromeVisible ? 'Focus' : 'Controls'}
                </button>
              </div>
            </div>

            {safePageIdx === 0 && (
              <div className={`pb-3 mb-3 border-b-2 ${t.border} space-y-1 shrink-0`}>
                <div className={`text-[11px] font-mono font-bold uppercase tracking-wider ${t.accentText}`}>
                  CHAPTER {activeChapter.chapterNumber} OF {currentBook.chapters.length}
                </div>
                <h1
                  style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                  className="text-lg sm:text-2xl font-bold leading-tight break-words"
                >
                  {activeChapter.title}
                </h1>
              </div>
            )}

            {activeVideoEmbed && (
              <div
                onClick={(e) => e.stopPropagation()}
                className={`mb-3 p-3 rounded-2xl ${t.surface} border-2 border-[#0E4D34] space-y-2 font-sans shadow-lg shrink-0`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold">Embedded Textbook Lecture Video</span>
                  <button
                    onClick={() => setActiveVideoEmbed(null)}
                    className="px-2 py-0.5 rounded bg-rose-700 text-white text-xs cursor-pointer"
                  >
                    Close
                  </button>
                </div>
                <div className="aspect-video w-full rounded-xl overflow-hidden bg-black">
                  <iframe
                    src={activeVideoEmbed}
                    title="Book Video"
                    className="w-full h-full"
                    allowFullScreen
                  />
                </div>
              </div>
            )}

            {/* Strictly Sideways Paginated ePub Page Content (Zero vertical scrolling!) */}
            <div className="flex-1 min-h-0 overflow-hidden">
              {currentPageNodes.map((node, i) => renderFlowNode(node, i))}
            </div>
          </div>

          {/* Bottom-of-Page Sideways Page Turn Bar inside the ePub Page */}
          <div
            className={`pt-2.5 mt-2 border-t ${t.border} flex items-center justify-between font-sans text-xs select-none shrink-0`}
          >
            <button
              onClick={(e) => {
                e.stopPropagation();
                handlePrevPage();
              }}
              disabled={safePageIdx === 0 && safeChapIdx === 0}
              className={`px-3 py-1.5 rounded-lg border ${t.border} ${t.surface} font-bold flex items-center gap-1 cursor-pointer disabled:opacity-35`}
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Prev Page</span>
            </button>

            <span className={`font-mono text-[11px] font-bold ${t.muted}`}>
              Page {safePageIdx + 1} of {totalPagesInChapter}
            </span>

            <button
              onClick={(e) => {
                e.stopPropagation();
                handleNextPage();
              }}
              className="px-3 py-1.5 rounded-lg bg-[#0E4D34] text-[#FFFDF9] font-bold flex items-center gap-1 cursor-pointer shadow-sm"
            >
              <span>Next Page</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* DEDICATED RIGHT SCREEN-EDGE GESTURE STRIP (Drag on the right edge for Next Chapter) */}
        <div
          onTouchStart={(e) => {
            const touch = e.touches[0];
            if (touch) edgeSwipeStartRef.current = { x: touch.clientX, y: touch.clientY };
          }}
          onTouchEnd={(e) => {
            const touch = e.changedTouches[0];
            if (touch && edgeSwipeStartRef.current) {
              const dx = touch.clientX - edgeSwipeStartRef.current.x;
              if (Math.abs(dx) >= 18) handleNextChapter();
              edgeSwipeStartRef.current = null;
            }
          }}
          onMouseDown={(e) => {
            edgeSwipeStartRef.current = { x: e.clientX, y: e.clientY };
          }}
          onMouseUp={(e) => {
            if (edgeSwipeStartRef.current) {
              const dx = e.clientX - edgeSwipeStartRef.current.x;
              if (Math.abs(dx) >= 10) handleNextChapter();
              edgeSwipeStartRef.current = null;
            }
          }}
          title="Drag edge for Next Chapter"
          className="w-5 sm:w-7 shrink-0 h-full z-10 select-none"
        />
      </div>

      {/* =====================================================================
          4. MINIMALIST BOTTOM ePub PAGE SCRUBBER BAR
         ===================================================================== */}
      {chromeVisible && (
        <footer
          className={`${t.barBg} border-t ${t.border} px-4 py-2 flex items-center justify-center gap-3 shrink-0 z-30 safe-bottom-footer`}
        >
          <div className="flex items-center gap-2.5 flex-1 max-w-xl mx-auto min-w-0">
            <button
              onClick={handlePrevPage}
              aria-label="Previous Page"
              className={`p-1 rounded border ${t.border} ${t.surface} cursor-pointer shrink-0`}
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>

            <span className="text-[10px] font-mono opacity-80 whitespace-nowrap">
              Ch {activeChapter.chapterNumber} • Pg {safePageIdx + 1}/{totalPagesInChapter}
            </span>

            <input
              type="range"
              min={1}
              max={totalPagesInChapter}
              value={safePageIdx + 1}
              onChange={(e) => {
                const pg = Number(e.target.value) - 1;
                handleTurnToPage(pg);
              }}
              aria-label="Page Scrubber"
              className="flex-1 min-w-0 accent-[#0E4D34] cursor-pointer"
            />

            <span className={`text-[10px] font-mono font-bold ${t.accentText} whitespace-nowrap shrink-0`}>
              {scrollPercent}%
            </span>

            <button
              onClick={handleNextPage}
              aria-label="Next Page"
              className={`p-1 rounded border ${t.border} ${t.surface} cursor-pointer shrink-0`}
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </footer>
      )}
    </div>
  );
};
