import React, { useState, useEffect, useRef } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  List,
  Volume2,
  Square,
  ExternalLink,
  PlayCircle,
  BookOpen,
  ArrowLeft,
  CheckCircle2,
  Search,
  BookMarked,
  Highlighter,
  StickyNote,
  Sun,
  Sliders,
  Columns,
  AlignJustify,
  AlignLeft,
  Play,
  Pause,
  Download,
  Trash2,
  X,
} from 'lucide-react';
import {
  COMPLETE_19_LIBRARY_BOOKS_VAULT,
  ExtractedLibraryBook,
  ExtractedBookChapter,
} from '../data/complete19BooksVault';

type ReaderTheme = 'SEPIA' | 'DAYLIGHT' | 'SAGE_GREEN' | 'NIGHT' | 'AMOLED';
type ReaderFontFamily = 'SERIF_GEORGIA' | 'BOOK_PALATINO' | 'SANS_INTER' | 'MONO_JETBRAINS';
type ReaderFlowMode = 'PAGINATED_1PAGE' | 'PAGINATED_2PAGE_SPREAD' | 'CONTINUOUS_VERTICAL';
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
  snippet: string;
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
  pageIdx: number;
  createdAt: string;
}

const STORAGE_KEY_MOON_HIGHLIGHTS = 'locus_editorial_epub_highlights_v9';
const STORAGE_KEY_MOON_BOOKMARKS = 'locus_editorial_epub_bookmarks_v9';
const STORAGE_KEY_MOON_PREFS = 'locus_editorial_epub_prefs_v9';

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
  startInShelf?: boolean;
  isDarkMode?: boolean;
  returnLessonTitle?: string;
  applicableChapters?: ApplicableBookChapterOption[];
  activeApplicableIdx?: number;
  onStepApplicableChapter?: (newIdx: number) => void;
  chapterReadProgressMap?: Record<string, number>;
  onUpdateChapterReadProgress?: (bookId: string, chapIdx: number, percent: number) => void;
  onReturnToCourseLesson?: () => void;
  onExitReaderToMainMenu?: () => void;
  onOpenLessonInClassroom?: (moduleId: string, unitId: string) => void;
}

export const EpubTextbookReader: React.FC<EpubTextbookReaderProps> = ({
  initialModuleId = 'M01',
  initialBookId,
  initialChapterIdx,
  startInShelf = false,
  isDarkMode = false,
  returnLessonTitle,
  applicableChapters = [],
  activeApplicableIdx = 0,
  onStepApplicableChapter,
  chapterReadProgressMap = {},
  onUpdateChapterReadProgress,
  onReturnToCourseLesson,
  onExitReaderToMainMenu,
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

  const [currentPageIdx, setCurrentPageIdx] = useState<number>(0);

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
  const [flowMode, setFlowMode] = useState<ReaderFlowMode>('PAGINATED_1PAGE');

  // Active Panels inside the Fullscreen ePub App
  const [chromeVisible, setChromeVisible] = useState<boolean>(true);
  const [leftDrawerTab, setLeftDrawerTab] = useState<
    'CLOSED' | 'CHAPTERS' | 'BOOKMARKS' | 'HIGHLIGHTS' | 'FIGURES'
  >('CLOSED');
  const [activeTopPanel, setActiveTopPanel] = useState<
    'NONE' | 'AA_TYPOGRAPHY' | 'SEARCH' | 'TTS_AUDIO'
  >('NONE');

  // Search state
  const [searchQuery, setSearchQuery] = useState<string>('');

  // TTS & Moon+ Auto-Scroll Teleprompter state
  const [isReadingAloud, setIsReadingAloud] = useState<boolean>(false);
  const [ttsSpeed, setTtsSpeed] = useState<number>(1.05);
  const [activeSpokenNodeIdx, setActiveSpokenNodeIdx] = useState<number | null>(null);
  const [autoScrollActive, setAutoScrollActive] = useState<boolean>(false);
  const [autoScrollSpeed, setAutoScrollSpeed] = useState<number>(2);

  // Highlighting & Margin Notes state
  const [activeMarkerColor, setActiveMarkerColor] = useState<HighlightColor>('YELLOW');
  const [editingNoteNodeIdx, setEditingNoteNodeIdx] = useState<number | null>(null);
  const [noteDraft, setNoteDraft] = useState<string>('');

  // Media Lightbox & Video state
  const [activeVideoEmbed, setActiveVideoEmbed] = useState<string | null>(null);
  const [zoomedImage, setZoomedImage] = useState<{ url: string; caption: string } | null>(null);

  const pageBodyRef = useRef<HTMLDivElement | null>(null);
  const lastWheelFlipMs = useRef<number>(0);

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

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_MOON_PREFS);
      if (saved) {
        const p = JSON.parse(saved);
        if (p.theme) setTheme(p.theme);
        if (p.fontFamily) setFontFamily(p.fontFamily);
        if (p.fontSize) setFontSize(p.fontSize);
        if (p.lineHeight) setLineHeight(p.lineHeight);
        if (p.flowMode) setFlowMode(p.flowMode);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY_MOON_PREFS,
      JSON.stringify({ theme, fontFamily, fontSize, lineHeight, flowMode })
    );
  }, [theme, fontFamily, fontSize, lineHeight, flowMode]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_MOON_HIGHLIGHTS, JSON.stringify(highlights));
  }, [highlights]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_MOON_BOOKMARKS, JSON.stringify(bookmarks));
  }, [bookmarks]);

  useEffect(() => {
    if (initialBookId) {
      setSelectedBookId(initialBookId);
      setSelectedChapIdx(initialChapterIdx !== undefined ? initialChapterIdx : 1);
      setCurrentPageIdx(0);
      setMode('BOOK');
      return;
    }
    if (startInShelf) {
      setMode('SHELF');
    }
  }, [initialBookId, initialChapterIdx, startInShelf]);

  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    };
  }, []);

  // Moon+ Reader Pro Auto-Scroll Timer
  useEffect(() => {
    if (!autoScrollActive || mode !== 'BOOK') return;
    const interval = setInterval(() => {
      const el = pageBodyRef.current;
      if (!el) return;
      if (el.scrollTop + el.clientHeight < el.scrollHeight - 4) {
        el.scrollTop += autoScrollSpeed;
      } else {
        handleNextPage();
      }
    }, 45);
    return () => clearInterval(interval);
  }, [autoScrollActive, autoScrollSpeed, mode, currentPageIdx, selectedChapIdx]);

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

  const nodesPerPage =
    flowMode === 'CONTINUOUS_VERTICAL'
      ? inlineFlow.length
      : flowMode === 'PAGINATED_2PAGE_SPREAD'
      ? 6
      : 4;
  const totalPages = Math.max(1, Math.ceil(inlineFlow.length / Math.max(1, nodesPerPage)));
  const safePageIdx = Math.min(currentPageIdx, totalPages - 1);
  const pageNodes =
    flowMode === 'CONTINUOUS_VERTICAL'
      ? inlineFlow
      : inlineFlow.slice(safePageIdx * nodesPerPage, (safePageIdx + 1) * nodesPerPage);

  // Per-Chapter & Per-Book Progress
  const liveChapterPercent = Math.min(
    100,
    Math.round(((safePageIdx + 1) / Math.max(1, totalPages)) * 100)
  );
  const chapKey = `${currentBook.bookId}_CH_${safeChapIdx}`;
  const storedChapterPercent = Math.max(
    liveChapterPercent,
    chapterReadProgressMap[chapKey] || 0
  );

  useEffect(() => {
    if (mode === 'BOOK' && onUpdateChapterReadProgress) {
      onUpdateChapterReadProgress(currentBook.bookId, safeChapIdx, liveChapterPercent);
    }
  }, [mode, currentBook.bookId, safeChapIdx, liveChapterPercent]);

  const getBookOverallProgress = (book: ExtractedLibraryBook): number => {
    if (book.chapters.length === 0) return 0;
    let sum = 0;
    book.chapters.forEach((_, idx) => {
      sum += chapterReadProgressMap[`${book.bookId}_CH_${idx}`] || 0;
    });
    return Math.min(100, Math.round(sum / book.chapters.length));
  };

  const currentBookOverallPercent = getBookOverallProgress(currentBook);

  // Word count & estimated reading time remaining in chapter
  const chapterWordCount = activeChapter.contentParagraphs
    .join(' ')
    .split(/\s+/)
    .filter(Boolean).length;
  const estMinutesRemaining = Math.max(
    1,
    Math.ceil(((chapterWordCount * (100 - liveChapterPercent)) / 100) / 210)
  );

  const handleOpenStandaloneBook = (bookId: string, chapIdx?: number) => {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    setIsReadingAloud(false);
    setSelectedBookId(bookId);
    const b =
      COMPLETE_19_LIBRARY_BOOKS_VAULT.find((item) => item.bookId === bookId) ||
      COMPLETE_19_LIBRARY_BOOKS_VAULT[0];
    setSelectedChapIdx(chapIdx !== undefined ? chapIdx : b.chapters.length > 1 ? 1 : 0);
    setCurrentPageIdx(0);
    setLeftDrawerTab('CLOSED');
    setActiveTopPanel('NONE');
    setMode('BOOK');
    if (pageBodyRef.current) pageBodyRef.current.scrollTop = 0;
  };

  const handleSelectChapter = (cIdx: number) => {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    setIsReadingAloud(false);
    setSelectedChapIdx(cIdx);
    setCurrentPageIdx(0);
    setLeftDrawerTab('CLOSED');
    if (pageBodyRef.current) pageBodyRef.current.scrollTop = 0;
  };

  const handleNextPage = () => {
    if (flowMode !== 'CONTINUOUS_VERTICAL' && safePageIdx < totalPages - 1) {
      setCurrentPageIdx(safePageIdx + 1);
      if (pageBodyRef.current) pageBodyRef.current.scrollTop = 0;
    } else if (safeChapIdx < currentBook.chapters.length - 1) {
      handleSelectChapter(safeChapIdx + 1);
    }
  };

  const handlePrevPage = () => {
    if (flowMode !== 'CONTINUOUS_VERTICAL' && safePageIdx > 0) {
      setCurrentPageIdx(safePageIdx - 1);
      if (pageBodyRef.current) pageBodyRef.current.scrollTop = 0;
    } else if (safeChapIdx > 0) {
      const prevIdx = safeChapIdx - 1;
      const prevFlow = buildInlineChapterFlow(currentBook.chapters[prevIdx], currentBook);
      const prevTotal =
        flowMode === 'CONTINUOUS_VERTICAL'
          ? 1
          : Math.max(1, Math.ceil(prevFlow.length / Math.max(1, nodesPerPage)));
      setSelectedChapIdx(prevIdx);
      setCurrentPageIdx(prevTotal - 1);
      if (pageBodyRef.current) pageBodyRef.current.scrollTop = 0;
    }
  };

  const handleWheelScrollOnPage = (e: React.WheelEvent<HTMLDivElement>) => {
    if (flowMode === 'CONTINUOUS_VERTICAL') return;
    const el = pageBodyRef.current;
    if (!el) return;
    const now = Date.now();
    if (now - lastWheelFlipMs.current < 420) return;

    const atTop = el.scrollTop <= 2;
    const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 4;

    if (e.deltaY < -35 && atTop) {
      lastWheelFlipMs.current = now;
      handlePrevPage();
    } else if (e.deltaY > 35 && atBottom) {
      lastWheelFlipMs.current = now;
      handleNextPage();
    }
  };

  useEffect(() => {
    if (mode !== 'BOOK') return;
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault();
        handleNextPage();
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        handlePrevPage();
      } else if (e.key === 'Escape') {
        setLeftDrawerTab('CLOSED');
        setActiveTopPanel('NONE');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // Sentence/Paragraph Synchronized Read-Aloud Engine
  const speakNodeFrom = (flowIdx: number) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const textNodes = inlineFlow.filter((n) => n.text && n.text.length > 10);
    if (flowIdx >= textNodes.length) {
      setIsReadingAloud(false);
      setActiveSpokenNodeIdx(null);
      return;
    }
    const targetNode = textNodes[flowIdx];
    setActiveSpokenNodeIdx(targetNode.nodeIndex);

    if (flowMode !== 'CONTINUOUS_VERTICAL') {
      const targetPage = Math.floor(targetNode.nodeIndex / Math.max(1, nodesPerPage));
      if (targetPage !== safePageIdx) setCurrentPageIdx(targetPage);
    }

    const u = new SpeechSynthesisUtterance(targetNode.text || '');
    u.rate = ttsSpeed;
    u.onend = () => speakNodeFrom(flowIdx + 1);
    u.onerror = () => {
      setIsReadingAloud(false);
      setActiveSpokenNodeIdx(null);
    };
    window.speechSynthesis.speak(u);
  };

  const handleToggleAudio = () => {
    if (!('speechSynthesis' in window)) return;
    if (isReadingAloud) {
      window.speechSynthesis.cancel();
      setIsReadingAloud(false);
      setActiveSpokenNodeIdx(null);
      return;
    }
    setIsReadingAloud(true);
    speakNodeFrom(0);
  };

  // Bookmark Current Page
  const currentPageBookmarkId = `BM_${currentBook.bookId}_CH_${safeChapIdx}_P_${safePageIdx}`;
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
          pageIdx: safePageIdx,
          createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
        ...prev,
      ]);
    }
  };

  // Highlight & Margin Note on any Paragraph
  const handleToggleHighlightNode = (nodeIndex: number, text: string) => {
    const existing = highlights.find(
      (h) =>
        h.bookId === currentBook.bookId &&
        h.chapterIdx === safeChapIdx &&
        h.nodeIndex === nodeIndex
    );
    if (existing) {
      setHighlights((prev) => prev.filter((h) => h.id !== existing.id));
    } else {
      setHighlights((prev) => [
        {
          id: `HL_${currentBook.bookId}_${safeChapIdx}_${nodeIndex}_${Date.now()}`,
          bookId: currentBook.bookId,
          chapterIdx: safeChapIdx,
          chapterNumber: activeChapter.chapterNumber,
          nodeIndex,
          snippet: text.slice(0, 220),
          color: activeMarkerColor,
          note: '',
          createdAt: new Date().toLocaleDateString(),
        },
        ...prev,
      ]);
    }
  };

  const handleSaveNodeNote = (nodeIndex: number, text: string) => {
    if (!noteDraft.trim()) {
      setEditingNoteNodeIdx(null);
      return;
    }
    const existing = highlights.find(
      (h) =>
        h.bookId === currentBook.bookId &&
        h.chapterIdx === safeChapIdx &&
        h.nodeIndex === nodeIndex
    );
    if (existing) {
      setHighlights((prev) =>
        prev.map((h) => (h.id === existing.id ? { ...h, note: noteDraft.trim() } : h))
      );
    } else {
      setHighlights((prev) => [
        {
          id: `HL_${currentBook.bookId}_${safeChapIdx}_${nodeIndex}_${Date.now()}`,
          bookId: currentBook.bookId,
          chapterIdx: safeChapIdx,
          chapterNumber: activeChapter.chapterNumber,
          nodeIndex,
          snippet: text.slice(0, 220),
          color: activeMarkerColor,
          note: noteDraft.trim(),
          createdAt: new Date().toLocaleDateString(),
        },
        ...prev,
      ]);
    }
    setNoteDraft('');
    setEditingNoteNodeIdx(null);
  };

  const handleExportNotesMarkdown = () => {
    const bookHighlights = highlights.filter((h) => h.bookId === currentBook.bookId);
    const lines = [
      `# ${currentBook.title} — Study Highlights & Margin Notes`,
      ...bookHighlights.map(
        (h, i) =>
          `## ${i + 1}. Chapter ${h.chapterNumber} (Block ${h.nodeIndex + 1}) [${h.color}]\n> "${
            h.snippet
          }..."\n${h.note ? `\n**Note:** ${h.note}\n` : ''}`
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
      bg: 'bg-[#F4EFE4]',
      surface: 'bg-[#FFFDF8]',
      text: 'text-[#181614]',
      muted: 'text-[#635B4E]',
      border: 'border-[#D8CEB8]',
      barBg: 'bg-[#EAE2D0]',
      accentText: 'text-[#0E4D34]',
      accentBg: 'bg-[#0E4D34]',
    },
    DAYLIGHT: {
      bg: 'bg-[#FAF9F6]',
      surface: 'bg-[#FFFFFF]',
      text: 'text-[#141816]',
      muted: 'text-[#5C5F5D]',
      border: 'border-[#DCDAD3]',
      barBg: 'bg-[#EFECE4]',
      accentText: 'text-[#0E4D34]',
      accentBg: 'bg-[#0E4D34]',
    },
    SAGE_GREEN: {
      bg: 'bg-[#E2ECE4]',
      surface: 'bg-[#EDF5EF]',
      text: 'text-[#122217]',
      muted: 'text-[#445E4C]',
      border: 'border-[#B9CEBE]',
      barBg: 'bg-[#D3E2D6]',
      accentText: 'text-[#0E4D34]',
      accentBg: 'bg-[#0E4D34]',
    },
    NIGHT: {
      bg: 'bg-[#111916]',
      surface: 'bg-[#18231E]',
      text: 'text-[#EDE8DC]',
      muted: 'text-[#9BA89F]',
      border: 'border-[#283830]',
      barBg: 'bg-[#0C1310]',
      accentText: 'text-[#E0A84B]',
      accentBg: 'bg-[#0E4D34]',
    },
    AMOLED: {
      bg: 'bg-[#000000]',
      surface: 'bg-[#0D110F]',
      text: 'text-[#F2EFE9]',
      muted: 'text-[#8C948F]',
      border: 'border-[#222B26]',
      barBg: 'bg-[#080B09]',
      accentText: 'text-[#E0A84B]',
      accentBg: 'bg-[#0E4D34]',
    },
  };

  const fontStackMap: Record<ReaderFontFamily, string> = {
    SERIF_GEORGIA: 'Georgia, Cambria, "Times New Roman", Times, serif',
    BOOK_PALATINO: '"Palatino Linotype", Palatino, "Book Antiqua", Georgia, serif',
    SANS_INTER: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    MONO_JETBRAINS: '"JetBrains Mono", Consolas, monospace',
  };

  const highlightStyleMap: Record<HighlightColor, string> = {
    YELLOW: 'bg-amber-400/25 border-l-4 border-amber-500 pl-3',
    EMERALD: 'bg-emerald-500/20 border-l-4 border-emerald-600 pl-3',
    BRASS: 'bg-[#B8731A]/20 border-l-4 border-[#B8731A] pl-3',
    ROSE: 'bg-rose-500/20 border-l-4 border-rose-500 pl-3',
  };

  const t = themeClasses[theme];
  const marginClass =
    marginWidth === 'NARROW'
      ? 'px-4 sm:px-6 max-w-5xl'
      : marginWidth === 'WIDE'
      ? 'px-8 sm:px-20 max-w-2xl'
      : 'px-6 sm:px-12 max-w-3xl';

  // =========================================================================
  // MODE 1: STANDALONE 19-BOOK EDITORIAL LIBRARY SHELF (Supports Full Dark Mode!)
  // =========================================================================
  if (mode === 'SHELF') {
    const shelfCard = isDarkMode
      ? 'bg-[#18221E] border-[#2B3B34] text-[#F5F0E6]'
      : 'bg-[#FFFDF9] border-[#D6CBB5] text-[#141816]';
    const shelfWell = isDarkMode ? 'bg-[#0D1311] border-[#2B3B34]' : 'bg-[#EBE3D2] border-[#D6CBB5]';
    const shelfMuted = isDarkMode ? 'text-[#9CA8A1]' : 'text-[#5C574E]';
    const shelfAccent = isDarkMode ? 'text-[#52D19C]' : 'text-[#0E4D34]';

    return (
      <div className="space-y-4">
        <div className={`${shelfCard} border rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 shadow-sm`}>
          <div>
            <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#E5A93C]">
              19 STANDALONE VOLUMES • 569 CHAPTERS
            </div>
            <h1
              style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
              className="text-xl font-bold mt-0.5"
            >
              Textbooks
            </h1>
          </div>
          {(onReturnToCourseLesson || onExitReaderToMainMenu) && (
            <button
              onClick={onReturnToCourseLesson || onExitReaderToMainMenu}
              className="px-3 py-1.5 rounded-lg bg-[#0E4D34] hover:bg-[#146C48] text-xs font-bold text-[#FFFDF9] flex items-center gap-1 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Course Menu</span>
            </button>
          )}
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
                    <span>Open ePub</span>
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
  // MODE 2: 100% FULLSCREEN APPLE BOOKS / MOON+ READER PRO E-READER APP
  // (`fixed inset-0 z-50` with Prominent Back Button & Complete E-Reader Controls!)
  // =========================================================================
  const leftSpreadNodes =
    flowMode === 'PAGINATED_2PAGE_SPREAD' ? pageNodes.slice(0, 3) : pageNodes;
  const rightSpreadNodes =
    flowMode === 'PAGINATED_2PAGE_SPREAD' ? pageNodes.slice(3, 6) : [];

  const renderFlowNode = (node: InlineBookFlowNode, idx: number) => {
    const hl = highlights.find(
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
          style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
          className={`text-lg sm:text-xl font-bold pt-4 pb-1 border-b ${t.border} ${t.accentText}`}
        >
          {node.text}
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
              {node.imageCaption} (Tap figure to inspect full-resolution plate)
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

    return (
      <div
        key={idx}
        onClick={(e) => e.stopPropagation()}
        style={{ marginBottom: `${paraSpacing}px` }}
        className={`group relative rounded-lg transition max-w-full overflow-hidden break-words ${
          isSpoken
            ? 'ring-2 ring-[#0E4D34] bg-[#0E4D34]/10 p-3'
            : hl
            ? `${highlightStyleMap[hl.color]} py-1`
            : ''
        }`}
      >
        <p className={`${textAlignJustify ? 'text-justify' : 'text-left'} break-words overflow-wrap-anywhere`}>
          {node.text}
        </p>

        {/* Inline Highlight / Note action pills */}
        <div className="mt-1.5 flex items-center gap-1.5 opacity-70 group-hover:opacity-100 font-sans text-[11px]">
          <button
            onClick={() => handleToggleHighlightNode(node.nodeIndex, node.text || '')}
            className={`px-2 py-0.5 rounded border ${t.border} ${t.surface} flex items-center gap-1 cursor-pointer`}
            title="Highlight Paragraph"
          >
            <Highlighter className="w-3 h-3 text-[#B8731A]" />
            <span>{hl ? 'Highlighted ✓' : 'Highlight'}</span>
          </button>

          <button
            onClick={() => {
              setEditingNoteNodeIdx(
                editingNoteNodeIdx === node.nodeIndex ? null : node.nodeIndex
              );
              setNoteDraft(hl?.note || '');
            }}
            className={`px-2 py-0.5 rounded border ${t.border} ${t.surface} flex items-center gap-1 cursor-pointer`}
            title="Add Margin Note"
          >
            <StickyNote className="w-3 h-3 text-[#0E4D34]" />
            <span>{hl?.note ? 'Edit Note' : 'Margin Note'}</span>
          </button>
        </div>

        {hl?.note && (
          <div className="mt-2 p-2.5 rounded-lg bg-[#B8731A]/15 border border-[#B8731A]/40 text-xs font-sans">
            <strong className="text-[#B8731A]">Margin Note:</strong> {hl.note}
          </div>
        )}

        {editingNoteNodeIdx === node.nodeIndex && (
          <div className={`mt-2 p-3 rounded-xl ${t.surface} border-2 border-[#0E4D34] space-y-2 font-sans shadow-md`}>
            <textarea
              rows={2}
              value={noteDraft}
              onChange={(e) => setNoteDraft(e.target.value)}
              placeholder="Write your margin note for this passage..."
              className={`w-full ${t.bg} border ${t.border} rounded-lg p-2 text-xs ${t.text} focus:outline-none`}
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setEditingNoteNodeIdx(null)}
                className={`px-2.5 py-1 rounded border ${t.border} text-xs cursor-pointer`}
              >
                Cancel
              </button>
              <button
                onClick={() => handleSaveNodeNote(node.nodeIndex, node.text || '')}
                className="px-3 py-1 rounded bg-[#0E4D34] text-white text-xs font-bold cursor-pointer"
              >
                Save Margin Note
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div
      style={{
        filter: `brightness(${brightnessPercent}%) sepia(${warmthPercent}%)`,
        touchAction: 'pan-y',
      }}
      className={`fixed inset-0 z-50 w-screen max-w-full ${t.bg} ${t.text} flex flex-col overflow-hidden overflow-x-hidden select-none`}
    >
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
          Left: Prominent Back Button + 19 Books Shelf + 4-Tab TOC/Marks/Notes/Figures Drawer
          Center: Book Title & Cross-Book Applicable Chapter Switcher (< Prev Book | Next Book >)
          Right: Search | Audio TTS & Auto-Scroll | Aa Appearance Settings | Page Bookmark Ribbon
         ===================================================================== */}
      {chromeVisible && (
        <header
          className={`${t.barBg} border-b ${t.border} px-3 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-2 shrink-0 z-30 shadow-sm safe-top-header`}
        >
          {/* Left: Prominent Back Button + 19 Books + TOC Drawer Button */}
          <div className="flex items-center gap-2 min-w-0">
            <button
              onClick={() => {
                if ('speechSynthesis' in window) window.speechSynthesis.cancel();
                setAutoScrollActive(false);
                if (onReturnToCourseLesson && returnLessonTitle) {
                  onReturnToCourseLesson();
                } else if (onExitReaderToMainMenu) {
                  onExitReaderToMainMenu();
                } else {
                  setMode('SHELF');
                }
              }}
              className="px-3.5 py-1.5 rounded-xl bg-[#0E4D34] hover:bg-[#146C48] text-[#FFFDF9] text-xs font-extrabold flex items-center gap-1.5 cursor-pointer shadow-sm shrink-0"
              title="Exit Fullscreen ePub Reader"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{returnLessonTitle ? 'Back to Lesson' : 'Back'}</span>
            </button>

            <button
              onClick={() => setMode('SHELF')}
              className={`px-2.5 py-1.5 rounded-xl border ${t.border} ${t.surface} text-xs font-bold flex items-center gap-1 cursor-pointer shrink-0`}
              title="All 19 Standalone Books"
            >
              <BookOpen className={`w-3.5 h-3.5 ${t.accentText}`} />
              <span className="hidden sm:inline">19 Books</span>
            </button>

            {/* Drawer Toggle (Chapters / Bookmarks / Highlights / Figures) */}
            <button
              onClick={() =>
                setLeftDrawerTab((prev) => (prev === 'CLOSED' ? 'CHAPTERS' : 'CLOSED'))
              }
              className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0 ${
                leftDrawerTab !== 'CLOSED'
                  ? 'bg-[#0E4D34] text-white border-[#0E4D34]'
                  : `${t.surface} ${t.border}`
              }`}
              title="Open Table of Contents, Bookmarks, Margin Notes & Figures"
            >
              <List className="w-4 h-4" />
              <span>
                Contents (Ch {activeChapter.chapterNumber}/{currentBook.chapters.length})
              </span>
            </button>
          </div>

          {/* Center: Book Title + Cross-Book Applicable Chapter Switcher */}
          <div className="hidden md:flex items-center gap-2 min-w-0">
            <span
              style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
              className="text-xs font-bold truncate max-w-[230px]"
            >
              {currentBook.title}
            </span>

            {applicableChapters.length > 1 && onStepApplicableChapter && (
              <div
                className={`flex items-center gap-1 px-2.5 py-1 rounded-xl border ${t.border} ${t.surface} text-[11px] font-bold shrink-0`}
              >
                <button
                  onClick={() =>
                    onStepApplicableChapter(
                      (activeApplicableIdx - 1 + applicableChapters.length) %
                        applicableChapters.length
                    )
                  }
                  className={`hover:${t.accentText} flex items-center cursor-pointer`}
                  title="Previous Applicable Book for This Module/Lesson"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Prev Book</span>
                </button>
                <span className={`font-mono text-[10px] ${t.accentText} px-1 font-extrabold`}>
                  {activeApplicableIdx + 1}/{applicableChapters.length}
                </span>
                <button
                  onClick={() =>
                    onStepApplicableChapter(
                      (activeApplicableIdx + 1) % applicableChapters.length
                    )
                  }
                  className={`hover:${t.accentText} flex items-center cursor-pointer`}
                  title="Next Applicable Book for This Module/Lesson"
                >
                  <span>Next Book</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          {/* Right: Complete Apple Books / Moon+ Reader Controls (Search, Audio/Auto-Scroll, Aa Appearance, Bookmark) */}
          <div className="flex items-center gap-1.5 shrink-0">
            {/* 1. In-Book Search Button */}
            <button
              onClick={() =>
                setActiveTopPanel((p) => (p === 'SEARCH' ? 'NONE' : 'SEARCH'))
              }
              className={`px-2.5 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1 cursor-pointer ${
                activeTopPanel === 'SEARCH'
                  ? 'bg-[#0E4D34] text-white border-[#0E4D34]'
                  : `${t.surface} ${t.border}`
              }`}
              title="Search Inside Book"
              aria-label="Search Inside Book"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">Search</span>
            </button>

            {/* 2. Audio TTS & Moon+ Auto-Scroll Teleprompter Button */}
            <button
              onClick={() =>
                setActiveTopPanel((p) => (p === 'TTS_AUDIO' ? 'NONE' : 'TTS_AUDIO'))
              }
              className={`px-2.5 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1 cursor-pointer ${
                activeTopPanel === 'TTS_AUDIO' || isReadingAloud || autoScrollActive
                  ? 'bg-[#0E4D34] text-white border-[#0E4D34]'
                  : `${t.surface} ${t.border}`
              }`}
              title="Read Aloud (TTS) & Auto-Scroll Controls"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Audio / Scroll</span>
            </button>

            {/* 3. `Aa` Typography, Themes, Brightness, Layout & Margins Inspector */}
            <button
              onClick={() =>
                setActiveTopPanel((p) =>
                  p === 'AA_TYPOGRAPHY' ? 'NONE' : 'AA_TYPOGRAPHY'
                )
              }
              className={`px-3 py-1.5 rounded-xl border text-xs font-extrabold flex items-center gap-1 cursor-pointer ${
                activeTopPanel === 'AA_TYPOGRAPHY'
                  ? 'bg-[#0E4D34] text-white border-[#0E4D34]'
                  : `${t.surface} ${t.border}`
              }`}
              title="Aa Appearance, Themes, Fonts, Margins & Page Layout"
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>Aa</span>
            </button>

            {/* 4. Bookmark Ribbon Toggle */}
            <button
              onClick={handleToggleBookmarkPage}
              className={`p-2 rounded-xl border cursor-pointer ${
                isCurrentPageBookmarked
                  ? 'bg-[#B8731A] text-white border-[#B8731A]'
                  : `${t.surface} ${t.border}`
              }`}
              title={isCurrentPageBookmarked ? 'Page Bookmarked' : 'Bookmark This Page'}
              aria-label="Bookmark Page"
            >
              <BookMarked className="w-4 h-4" />
            </button>
          </div>
        </header>
      )}

      {/* =====================================================================
          2. APPLE BOOKS / MOON+ READER PRO POPOVER SHEETS (`Aa`, `Search`, `Audio / Auto-Scroll`)
         ===================================================================== */}
      {chromeVisible && activeTopPanel === 'AA_TYPOGRAPHY' && (
        <div
          className={`${t.barBg} border-b ${t.border} px-4 py-3.5 z-30 shadow-xl space-y-3 text-xs`}
        >
          <div className="max-w-4xl mx-auto space-y-3">
            {/* Row 1: Brightness & Eye-Comfort Warmth Sliders + 5 Reading Themes */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
              <div className="md:col-span-5 flex items-center gap-3">
                <Sun className="w-4 h-4 text-[#B8731A] shrink-0" />
                <div className="flex-1 space-y-1">
                  <div className="flex justify-between text-[10px] font-mono font-bold">
                    <span>Brightness ({brightnessPercent}%)</span>
                    <span>Eye Warmth ({warmthPercent}%)</span>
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

              {/* 5 Color Themes */}
              <div className="md:col-span-7 flex flex-wrap items-center gap-1.5">
                <span className="text-[10px] font-mono uppercase opacity-75 mr-1">Theme:</span>
                {(
                  [
                    { id: 'SEPIA', label: 'Editorial Sepia' },
                    { id: 'DAYLIGHT', label: 'Paper Daylight' },
                    { id: 'SAGE_GREEN', label: 'Sage Eye-Care' },
                    { id: 'NIGHT', label: 'Oxford Night' },
                    { id: 'AMOLED', label: 'OLED Black' },
                  ] as { id: ReaderTheme; label: string }[]
                ).map((th) => (
                  <button
                    key={th.id}
                    onClick={() => setTheme(th.id)}
                    className={`px-2.5 py-1.5 rounded-xl font-bold border cursor-pointer ${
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

            {/* Row 2: Font Family, Font Size, Line Height, Margins, Alignment & Layout Flow */}
            <div className="pt-2 border-t border-current/10 flex flex-wrap items-center justify-between gap-2">
              {/* Font Family */}
              <div className="flex items-center gap-1">
                {(
                  [
                    { id: 'SERIF_GEORGIA', label: 'Georgia Serif' },
                    { id: 'BOOK_PALATINO', label: 'Palatino Book' },
                    { id: 'SANS_INTER', label: 'Inter Sans' },
                    { id: 'MONO_JETBRAINS', label: 'Mono' },
                  ] as { id: ReaderFontFamily; label: string }[]
                ).map((ff) => (
                  <button
                    key={ff.id}
                    onClick={() => setFontFamily(ff.id)}
                    className={`px-2.5 py-1 rounded-lg font-bold border cursor-pointer ${
                      fontFamily === ff.id
                        ? 'bg-[#0E4D34] text-white border-[#0E4D34]'
                        : `${t.surface} ${t.border}`
                    }`}
                  >
                    {ff.label}
                  </button>
                ))}
              </div>

              {/* Font Size A- / A+ */}
              <div className={`flex items-center gap-1 px-2 py-1 rounded-xl border ${t.border} ${t.surface}`}>
                <button
                  onClick={() => setFontSize((s) => Math.max(13, s - 1))}
                  className="px-2 font-bold cursor-pointer"
                >
                  A-
                </button>
                <span className="font-mono text-[11px] px-1 font-bold">{fontSize}px</span>
                <button
                  onClick={() => setFontSize((s) => Math.min(28, s + 1))}
                  className="px-2 font-bold cursor-pointer"
                >
                  A+
                </button>
              </div>

              {/* Line Spacing */}
              <div className={`flex items-center gap-1 px-2 py-1 rounded-xl border ${t.border} ${t.surface}`}>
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

              {/* Margins */}
              <div className={`flex items-center gap-1 px-2 py-1 rounded-xl border ${t.border} ${t.surface}`}>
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

              {/* Text Alignment (Justify vs Left) */}
              <button
                onClick={() => setTextAlignJustify((prev) => !prev)}
                className={`px-2.5 py-1 rounded-xl border ${t.border} ${t.surface} font-bold flex items-center gap-1 cursor-pointer`}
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

              {/* Page Layout Flow: 1-Page | 2-Page Spread | Vertical Scroll */}
              <div className={`flex items-center gap-1 px-1.5 py-1 rounded-xl border ${t.border} ${t.surface}`}>
                <button
                  onClick={() => {
                    setFlowMode('PAGINATED_1PAGE');
                    setCurrentPageIdx(0);
                  }}
                  className={`px-2 py-0.5 rounded text-[11px] font-bold cursor-pointer ${
                    flowMode === 'PAGINATED_1PAGE' ? 'bg-[#0E4D34] text-white' : ''
                  }`}
                >
                  1-Page
                </button>
                <button
                  onClick={() => {
                    setFlowMode('PAGINATED_2PAGE_SPREAD');
                    setCurrentPageIdx(0);
                  }}
                  className={`px-2 py-0.5 rounded text-[11px] font-bold flex items-center gap-1 cursor-pointer ${
                    flowMode === 'PAGINATED_2PAGE_SPREAD' ? 'bg-[#0E4D34] text-white' : ''
                  }`}
                >
                  <Columns className="w-3 h-3" />
                  <span>2-Page</span>
                </button>
                <button
                  onClick={() => {
                    setFlowMode('CONTINUOUS_VERTICAL');
                    setCurrentPageIdx(0);
                  }}
                  className={`px-2 py-0.5 rounded text-[11px] font-bold cursor-pointer ${
                    flowMode === 'CONTINUOUS_VERTICAL' ? 'bg-[#0E4D34] text-white' : ''
                  }`}
                >
                  Scroll
                </button>
              </div>

              {/* Marker Color Picker */}
              <div className={`flex items-center gap-1.5 px-2 py-1 rounded-xl border ${t.border} ${t.surface}`}>
                <span className="text-[10px] font-mono opacity-75">Marker:</span>
                {(
                  [
                    { id: 'YELLOW', bg: 'bg-amber-400' },
                    { id: 'EMERALD', bg: 'bg-emerald-500' },
                    { id: 'BRASS', bg: 'bg-[#B8731A]' },
                    { id: 'ROSE', bg: 'bg-rose-400' },
                  ] as { id: HighlightColor; bg: string }[]
                ).map((mc) => (
                  <button
                    key={mc.id}
                    onClick={() => setActiveMarkerColor(mc.id)}
                    className={`w-4 h-4 rounded-full ${mc.bg} cursor-pointer ${
                      activeMarkerColor === mc.id ? 'ring-2 ring-[#0E4D34] scale-110' : 'opacity-60'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* POPOVER 2: IN-BOOK FULL-TEXT SEARCH */}
      {chromeVisible && activeTopPanel === 'SEARCH' && (
        <div className={`${t.barBg} border-b ${t.border} px-4 py-3 z-30 shadow-xl`}>
          <div className="max-w-3xl mx-auto space-y-2.5">
            <div className="flex items-center gap-2">
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={`Search all ${currentBook.chapters.length} chapters in ${currentBook.title}...`}
                className={`flex-1 px-3.5 py-2 rounded-xl border ${t.border} ${t.surface} text-xs focus:outline-none`}
              />
              <button
                onClick={() => setActiveTopPanel('NONE')}
                className="px-3 py-2 rounded-xl bg-[#0E4D34] text-white text-xs font-bold cursor-pointer"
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
                    className={`w-full text-left p-2.5 rounded-xl border ${t.border} ${t.surface} text-xs hover:border-[#0E4D34] cursor-pointer`}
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

      {/* POPOVER 3: READ-ALOUD (TTS) & MOON+ AUTO-SCROLL TELEPROMPTER BAR */}
      {chromeVisible && activeTopPanel === 'TTS_AUDIO' && (
        <div className={`${t.barBg} border-b ${t.border} px-4 py-3 z-30 shadow-xl text-xs`}>
          <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-between gap-4">
            {/* Voice Narrator Controls */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={handleToggleAudio}
                className={`px-3.5 py-1.5 rounded-xl font-bold flex items-center gap-1.5 cursor-pointer ${
                  isReadingAloud
                    ? 'bg-rose-700 text-white'
                    : 'bg-[#0E4D34] text-white'
                }`}
              >
                {isReadingAloud ? (
                  <>
                    <Square className="w-3.5 h-3.5" />
                    <span>Stop Read-Aloud</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Start Read-Aloud (TTS)</span>
                  </>
                )}
              </button>

              <div className={`flex items-center gap-1 px-2 py-1 rounded-xl border ${t.border} ${t.surface}`}>
                <span className="text-[10px] font-mono opacity-75">Voice Speed:</span>
                {[0.9, 1.05, 1.25, 1.5, 1.75].map((spd) => (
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

            {/* Moon+ Reader Hands-Free Auto-Scroll Teleprompter */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setAutoScrollActive((prev) => !prev)}
                className={`px-3.5 py-1.5 rounded-xl font-bold flex items-center gap-1.5 cursor-pointer ${
                  autoScrollActive
                    ? 'bg-[#B8731A] text-white'
                    : `${t.surface} border ${t.border}`
                }`}
              >
                {autoScrollActive ? (
                  <>
                    <Pause className="w-3.5 h-3.5" />
                    <span>Pause Auto-Scroll</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" />
                    <span>Moon+ Hands-Free Auto-Scroll</span>
                  </>
                )}
              </button>

              <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl border ${t.border} ${t.surface}`}>
                <span className="text-[10px] font-mono opacity-75">Scroll Speed:</span>
                <input
                  type="range"
                  min={1}
                  max={6}
                  value={autoScrollSpeed}
                  onChange={(e) => setAutoScrollSpeed(Number(e.target.value))}
                  aria-label="Auto-Scroll Speed"
                  className="w-20 accent-[#0E4D34] cursor-pointer"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          3. MIDDLE BOOK VIEWPORT: 4-Tab Left Drawer (Chapters / Bookmarks / Highlights / Figures) + Book Pages
         ===================================================================== */}
      <div className="flex-1 flex min-h-0 relative overflow-hidden">
        {/* LEFT MULTI-TAB DRAWER (Table of Contents | Bookmarks | Highlights & Notes | Figures) */}
        {leftDrawerTab !== 'CLOSED' && (
          <aside
            className={`w-80 border-r ${t.border} ${t.surface} flex flex-col min-h-0 shrink-0 z-20 shadow-xl`}
          >
            {/* 4 Drawer Tabs */}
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

            {/* Drawer Content */}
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
                  <p className="text-xs opacity-70 p-2">
                    No bookmarks yet. Tap the Bookmark ribbon icon in the top-right bar to save
                    any page.
                  </p>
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
                            setSelectedChapIdx(bm.chapterIdx);
                            setCurrentPageIdx(bm.pageIdx);
                            setLeftDrawerTab('CLOSED');
                          }}
                          className="text-left min-w-0 flex-1 cursor-pointer"
                        >
                          <div className={`font-mono text-[10px] ${t.accentText} font-bold`}>
                            Ch {bm.chapterNumber} • Page {bm.pageIdx + 1}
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
                    <p className="text-xs opacity-70 p-2">
                      No highlights or margin notes yet. Click "Highlight" or "Margin Note" under
                      any paragraph while reading.
                    </p>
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
                                setSelectedChapIdx(hl.chapterIdx);
                                setLeftDrawerTab('CLOSED');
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
                          <p className="italic text-[11px]">"{hl.snippet}..."</p>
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
        )}

        {/* Left Backward Page-Turn Margin Button */}
        <button
          disabled={safeChapIdx === 0 && safePageIdx === 0}
          onClick={handlePrevPage}
          className={`w-8 sm:w-12 shrink-0 flex items-center justify-center border-r ${t.border} hover:bg-[#0E4D34]/10 transition cursor-pointer disabled:opacity-20`}
          aria-label="Scroll Backward / Previous Page"
          title="Previous Page / Scroll Backward"
        >
          <ChevronLeft className={`w-5 h-5 ${t.accentText}`} />
        </button>

        {/* THE BOOK PAGE CANVAS */}
        <div
          ref={pageBodyRef}
          onWheel={handleWheelScrollOnPage}
          onClick={() => {
            if (activeTopPanel !== 'NONE') setActiveTopPanel('NONE');
          }}
          style={{
            fontFamily: fontStackMap[fontFamily],
            fontSize: `${fontSize}px`,
            lineHeight,
            touchAction: 'pan-y',
          }}
          className={`flex-1 min-w-0 max-w-full overflow-y-auto overflow-x-hidden py-6 mx-auto w-full break-words ${
            flowMode === 'PAGINATED_2PAGE_SPREAD' ? 'px-6 max-w-6xl' : marginClass
          }`}
        >
          {/* Running Editorial Header inside Page */}
          <div
            className={`flex items-center justify-between font-sans text-[11px] ${t.muted} pb-3 mb-5 border-b ${t.border}`}
          >
            <div className="flex items-center gap-2 truncate">
              {(safePageIdx > 0 || safeChapIdx > 0) && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePrevPage();
                  }}
                  className={`${t.accentText} hover:underline font-bold flex items-center gap-0.5 cursor-pointer shrink-0`}
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>{safePageIdx > 0 ? `Prev Page` : `Prev Ch`}</span>
                </button>
              )}
              <span className="truncate font-serif italic">
                {currentBook.title} — Ch. {activeChapter.chapterNumber}: {activeChapter.title}
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0 font-mono">
              <span>~{estMinutesRemaining} min left</span>
              <span>•</span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setChromeVisible((prev) => !prev);
                }}
                className={`${t.accentText} hover:underline font-bold cursor-pointer`}
              >
                {chromeVisible ? 'Focus Mode' : 'Show Controls'}
              </button>
            </div>
          </div>

          {safePageIdx === 0 && (
            <div className={`pb-5 mb-6 border-b-2 ${t.border} space-y-1.5`}>
              <div className={`text-xs font-mono font-bold uppercase tracking-wider ${t.accentText}`}>
                CHAPTER {activeChapter.chapterNumber} OF {currentBook.chapters.length} •{' '}
                {storedChapterPercent}% COMPLETED
              </div>
              <h1
                style={{ fontFamily: 'Georgia, Cambria, "Times New Roman", serif' }}
                className="text-xl sm:text-3xl font-bold leading-tight break-words"
              >
                {activeChapter.title}
              </h1>
            </div>
          )}

          {activeVideoEmbed && (
            <div
              onClick={(e) => e.stopPropagation()}
              className={`mb-5 p-3 rounded-2xl ${t.surface} border-2 border-[#0E4D34] space-y-2 font-sans shadow-lg`}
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

          {/* 2-PAGE SPREAD OR 1-PAGE / SCROLL FLOW */}
          {flowMode === 'PAGINATED_2PAGE_SPREAD' ? (
            <div className={`grid grid-cols-1 lg:grid-cols-2 gap-8 lg:divide-x ${t.border}`}>
              <div className="space-y-4">
                {leftSpreadNodes.map((node, i) => renderFlowNode(node, i))}
              </div>
              <div className="space-y-4 lg:pl-8">
                {rightSpreadNodes.map((node, i) => renderFlowNode(node, i + 3))}
              </div>
            </div>
          ) : (
            <div>{pageNodes.map((node, i) => renderFlowNode(node, i))}</div>
          )}
        </div>

        {/* Right Forward Page-Turn Margin Button */}
        <button
          disabled={
            safeChapIdx >= currentBook.chapters.length - 1 && safePageIdx >= totalPages - 1
          }
          onClick={handleNextPage}
          className={`w-8 sm:w-12 shrink-0 flex items-center justify-center border-l ${t.border} hover:bg-[#0E4D34]/10 transition cursor-pointer disabled:opacity-20`}
          aria-label="Next Page"
          title="Next Page / Scroll Forward"
        >
          <ChevronRight className={`w-5 h-5 ${t.accentText}`} />
        </button>
      </div>

      {/* =====================================================================
          4. APPLE BOOKS / MOON+ READER PRO BOTTOM STATUS & SCRUBBER BAR
          Shows Prev Ch/Page | Interactive Page Scrubber Slider | Chapter % | Book % | Next Page/Ch
         ===================================================================== */}
      {chromeVisible && (
        <footer
          className={`${t.barBg} border-t ${t.border} px-3 sm:px-5 py-2.5 flex items-center justify-between gap-3 shrink-0 z-30 safe-bottom-footer`}
        >
          <button
            disabled={safeChapIdx === 0 && safePageIdx === 0}
            onClick={handlePrevPage}
            className={`px-3 py-1.5 rounded-xl border ${t.border} ${t.surface} text-xs font-bold flex items-center gap-1 cursor-pointer disabled:opacity-35 shrink-0`}
          >
            <ChevronLeft className="w-4 h-4" />
            <span>{safePageIdx > 0 ? 'Prev Page' : 'Prev Ch'}</span>
          </button>

          <div className="flex items-center gap-3 flex-1 max-w-xl mx-auto min-w-0">
            <span className="hidden sm:inline text-[11px] font-mono opacity-80 whitespace-nowrap">
              Ch {activeChapter.chapterNumber} ({storedChapterPercent}%)
            </span>
            <input
              type="range"
              min={0}
              max={Math.max(0, totalPages - 1)}
              value={safePageIdx}
              onChange={(e) => setCurrentPageIdx(Number(e.target.value))}
              aria-label="ePub Page Slider"
              className="flex-1 min-w-0 accent-[#0E4D34] cursor-pointer"
            />
            <span className={`text-[11px] font-mono font-bold ${t.accentText} whitespace-nowrap shrink-0`}>
              Pg {safePageIdx + 1}/{totalPages} • Book {currentBookOverallPercent}%
            </span>
          </div>

          <button
            disabled={
              safeChapIdx >= currentBook.chapters.length - 1 && safePageIdx >= totalPages - 1
            }
            onClick={handleNextPage}
            className="px-3.5 py-1.5 rounded-xl bg-[#0E4D34] hover:bg-[#146C48] text-white text-xs font-extrabold flex items-center gap-1 cursor-pointer disabled:opacity-35 shrink-0 shadow-sm"
          >
            <span>{safePageIdx < totalPages - 1 ? 'Next Page' : 'Next Ch'}</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </footer>
      )}
    </div>
  );
};
