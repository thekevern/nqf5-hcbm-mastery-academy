import React, { useState, useEffect, useRef } from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  List,
  Search,
  Volume2,
  Square,
  Sun,
  Moon,
  BookMarked,
  CheckCircle2,
  GraduationCap,
  Scale,
  ArrowLeft,
  Video,
  Image as ImageIcon,
  ExternalLink,
  Library,
  PlayCircle,
  Maximize2,
  Minimize2,
  Highlighter,
  StickyNote,
  Columns,
  AlignJustify,
  Download,
  Upload,
  Sliders,
  Trash2,
  X,
} from 'lucide-react';
import { EXPANDED_228_NQF5_CATALOGUE } from '../data/expanded220Curriculum';
import { getFullCurriculumUnit } from '../data/deepUnitEngine';
import { SA_STATUTORY_CANON } from '../data/statutesAndTextbooks';
import {
  COMPLETE_19_LIBRARY_BOOKS_VAULT,
  ExtractedLibraryBook,
  ExtractedBookChapter,
} from '../data/complete19BooksVault';

type ReaderTheme = 'NIGHT_DARK' | 'AMOLED_BLACK' | 'WARM_SEPIA' | 'DAYLIGHT_WHITE';
type ReaderFont = 'SERIF' | 'SANS' | 'MONO';
type ReaderFlowMode = 'PAGINATED_SINGLE' | 'PAGINATED_SPREAD_2COL' | 'CONTINUOUS_SCROLL';
type HighlightColor = 'YELLOW' | 'EMERALD' | 'VIOLET' | 'ROSE';

interface ReaderHighlightItem {
  id: string;
  bookId: string;
  chapterNumber: string;
  paragraphIndex: number;
  snippet: string;
  color: HighlightColor;
  note: string;
  createdAt: string;
}

interface ReaderReadingLocation {
  bookId: string;
  chapterIdx: number;
  pageIdx: number;
}

const STORAGE_KEY_EPUB_HIGHLIGHTS = 'locus_epub_highlights_v4';
const STORAGE_KEY_EPUB_BOOKMARKS = 'locus_epub_bookmarks_v4';
const STORAGE_KEY_EPUB_LOCATIONS = 'locus_epub_locations_v4';

interface EpubTextbookReaderProps {
  initialModuleId?: string;
  onOpenLessonInClassroom: (moduleId: string, unitId: string) => void;
}

export const EpubTextbookReader: React.FC<EpubTextbookReaderProps> = ({
  initialModuleId = 'M01',
  onOpenLessonInClassroom,
}) => {
  // Default directly to the embedded ePub Book Reader so it opens like an ePub immediately
  const [viewMode, setViewMode] = useState<
    'EPUB_BOOK_READER' | 'BOOKSHELF_19' | 'MEDIA_GALLERY' | 'SYLLABUS_READER' | 'STATUTES'
  >('EPUB_BOOK_READER');

  const [customUploadedBooks, setCustomUploadedBooks] = useState<ExtractedLibraryBook[]>([]);
  const allAvailableBooks = [...customUploadedBooks, ...COMPLETE_19_LIBRARY_BOOKS_VAULT];

  const [moduleFilter, setModuleFilter] = useState<string>('ALL');
  const [selectedBookId, setSelectedBookId] = useState<string>(
    COMPLETE_19_LIBRARY_BOOKS_VAULT[0]?.bookId || 'BOOK_01_INTRO_BUSINESS'
  );
  const [selectedBookChapIdx, setSelectedBookChapIdx] = useState<number>(0);
  const [currentPageIdx, setCurrentPageIdx] = useState<number>(0);
  const [activeVideoEmbedUrl, setActiveVideoEmbedUrl] = useState<string | null>(null);
  const [zoomedFigure, setZoomedFigure] = useState<{ url: string; caption: string } | null>(null);

  // Full ePub Reader Controls
  const [leftDrawerTab, setLeftDrawerTab] = useState<
    'CLOSED' | 'TOC' | 'BOOKMARKS_NOTES' | 'SEARCH' | 'FIGURES_VIDEOS'
  >('TOC');
  const [showAppearancePopover, setShowAppearancePopover] = useState<boolean>(false);
  const [isFullscreenReader, setIsFullscreenReader] = useState<boolean>(false);
  const [readerTheme, setReaderTheme] = useState<ReaderTheme>('NIGHT_DARK');
  const [readerFont, setReaderFont] = useState<ReaderFont>('SERIF');
  const [fontSizePx, setFontSizePx] = useState<number>(18);
  const [lineHeight, setLineHeight] = useState<number>(1.75);
  const [marginSize, setMarginSize] = useState<'COMPACT' | 'NORMAL' | 'WIDE'>('NORMAL');
  const [flowMode, setFlowMode] = useState<ReaderFlowMode>('PAGINATED_SPREAD_2COL');
  const [activeHighlightColor, setActiveHighlightColor] = useState<HighlightColor>('YELLOW');
  const [activeNoteInputPara, setActiveNoteInputPara] = useState<number | null>(null);
  const [noteDraftText, setNoteDraftText] = useState<string>('');

  // Audio Narrator state
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isReadingAloud, setIsReadingAloud] = useState<boolean>(false);
  const [readingParaIdx, setReadingParaIdx] = useState<number | null>(null);
  const [ttsRate, setTtsRate] = useState<number>(1.05);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Persistent Bookmarks, Highlights & Last-Read Locations
  const [bookmarks, setBookmarks] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_EPUB_BOOKMARKS);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  const [highlights, setHighlights] = useState<ReaderHighlightItem[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_EPUB_HIGHLIGHTS);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [savedLocations, setSavedLocations] = useState<Record<string, ReaderReadingLocation>>(
    () => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY_EPUB_LOCATIONS);
        return raw ? JSON.parse(raw) : {};
      } catch {
        return {};
      }
    }
  );

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_EPUB_BOOKMARKS, JSON.stringify(bookmarks));
  }, [bookmarks]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_EPUB_HIGHLIGHTS, JSON.stringify(highlights));
  }, [highlights]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_EPUB_LOCATIONS, JSON.stringify(savedLocations));
  }, [savedLocations]);

  // Select default book matching initialModuleId
  useEffect(() => {
    const matchingBook = allAvailableBooks.find(
      (b) =>
        b.primaryModuleId === initialModuleId || b.relatedModuleIds.includes(initialModuleId)
    );
    if (matchingBook) {
      setSelectedBookId(matchingBook.bookId);
      const savedLoc = savedLocations[matchingBook.bookId];
      setSelectedBookChapIdx(savedLoc ? savedLoc.chapterIdx : 0);
      setCurrentPageIdx(savedLoc ? savedLoc.pageIdx : 0);
    }
  }, [initialModuleId]);

  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const currentBook: ExtractedLibraryBook =
    allAvailableBooks.find((b) => b.bookId === selectedBookId) || allAvailableBooks[0];

  const safeBookChapIdx = Math.min(
    selectedBookChapIdx,
    Math.max(0, currentBook.chapters.length - 1)
  );
  const activeBookChapter: ExtractedBookChapter =
    currentBook.chapters[safeBookChapIdx] ||
    currentBook.chapters[0] || {
      chapterNumber: '1',
      title: currentBook.title,
      subHeadings: [],
      contentParagraphs: [],
      images: [],
      links: [],
    };

  // Build Virtual Pages for Paginated ePub Mode
  // Single page mode = 3 paragraphs per page; 2-Column Book Spread = 6 paragraphs per spread (3 left page, 3 right page)
  const parasPerPage = flowMode === 'PAGINATED_SPREAD_2COL' ? 6 : 4;
  const allChapterParas =
    activeBookChapter.contentParagraphs.length > 0
      ? activeBookChapter.contentParagraphs
      : [
          `${activeBookChapter.title} (${currentBook.title}). Use the chapter figures, sub-sections, and multimedia resources below or turn the page to continue through the volume.`,
        ];

  const totalPagesInChapter =
    flowMode === 'CONTINUOUS_SCROLL'
      ? 1
      : Math.max(1, Math.ceil(allChapterParas.length / parasPerPage));

  const safePageIdx = Math.min(currentPageIdx, totalPagesInChapter - 1);

  const visiblePageParas: { text: string; globalParaIdx: number }[] =
    flowMode === 'CONTINUOUS_SCROLL'
      ? allChapterParas.map((t, idx) => ({ text: t, globalParaIdx: idx }))
      : allChapterParas
          .slice(safePageIdx * parasPerPage, (safePageIdx + 1) * parasPerPage)
          .map((t, idx) => ({
            text: t,
            globalParaIdx: safePageIdx * parasPerPage + idx,
          }));

  // Save reading location automatically
  useEffect(() => {
    setSavedLocations((prev) => ({
      ...prev,
      [currentBook.bookId]: {
        bookId: currentBook.bookId,
        chapterIdx: safeBookChapIdx,
        pageIdx: safePageIdx,
      },
    }));
  }, [currentBook.bookId, safeBookChapIdx, safePageIdx]);

  // Keyboard ArrowLeft / ArrowRight page turning inside the ePub Reader
  useEffect(() => {
    if (viewMode !== 'EPUB_BOOK_READER') return;
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleTurnNextPageOrChapter();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleTurnPrevPageOrChapter();
      } else if (e.key === 'Escape' && isFullscreenReader) {
        setIsFullscreenReader(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  const handleTurnNextPageOrChapter = () => {
    if (flowMode !== 'CONTINUOUS_SCROLL' && safePageIdx < totalPagesInChapter - 1) {
      setCurrentPageIdx(safePageIdx + 1);
    } else if (safeBookChapIdx < currentBook.chapters.length - 1) {
      setSelectedBookChapIdx(safeBookChapIdx + 1);
      setCurrentPageIdx(0);
    }
  };

  const handleTurnPrevPageOrChapter = () => {
    if (flowMode !== 'CONTINUOUS_SCROLL' && safePageIdx > 0) {
      setCurrentPageIdx(safePageIdx - 1);
    } else if (safeBookChapIdx > 0) {
      const prevChapIdx = safeBookChapIdx - 1;
      const prevChap = currentBook.chapters[prevChapIdx];
      const prevTotalPages =
        flowMode === 'CONTINUOUS_SCROLL'
          ? 1
          : Math.max(1, Math.ceil((prevChap?.contentParagraphs.length || 1) / parasPerPage));
      setSelectedBookChapIdx(prevChapIdx);
      setCurrentPageIdx(prevTotalPages - 1);
    }
  };

  const handleOpenBookInReader = (bookId: string, chapIdx?: number) => {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    setIsReadingAloud(false);
    setReadingParaIdx(null);
    setSelectedBookId(bookId);
    const savedLoc = savedLocations[bookId];
    setSelectedBookChapIdx(chapIdx !== undefined ? chapIdx : savedLoc?.chapterIdx || 0);
    setCurrentPageIdx(chapIdx !== undefined ? 0 : savedLoc?.pageIdx || 0);
    setActiveVideoEmbedUrl(null);
    setViewMode('EPUB_BOOK_READER');
  };

  // Sentence/Paragraph Synchronized Read-Aloud Audio Narrator
  const speakParagraphAt = (pIdx: number) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    if (pIdx >= allChapterParas.length) {
      setIsReadingAloud(false);
      setReadingParaIdx(null);
      return;
    }
    setReadingParaIdx(pIdx);
    // Auto-advance page if reading paragraph is on another virtual page
    if (flowMode !== 'CONTINUOUS_SCROLL') {
      const targetPage = Math.floor(pIdx / parasPerPage);
      if (targetPage !== safePageIdx) {
        setCurrentPageIdx(targetPage);
      }
    }
    const utterance = new SpeechSynthesisUtterance(allChapterParas[pIdx]);
    utterance.rate = ttsRate;
    utterance.onend = () => {
      speakParagraphAt(pIdx + 1);
    };
    utterance.onerror = () => {
      setIsReadingAloud(false);
      setReadingParaIdx(null);
    };
    window.speechSynthesis.speak(utterance);
  };

  const handleToggleReadAloud = () => {
    if (!('speechSynthesis' in window)) return;
    if (isReadingAloud) {
      window.speechSynthesis.cancel();
      setIsReadingAloud(false);
      setReadingParaIdx(null);
      return;
    }
    setIsReadingAloud(true);
    const startPara =
      flowMode === 'CONTINUOUS_SCROLL' ? 0 : safePageIdx * parasPerPage;
    speakParagraphAt(startPara);
  };

  // Highlighting & Annotation Engine
  const handleToggleHighlightParagraph = (globalParaIdx: number, text: string) => {
    const existing = highlights.find(
      (h) =>
        h.bookId === currentBook.bookId &&
        h.chapterNumber === activeBookChapter.chapterNumber &&
        h.paragraphIndex === globalParaIdx
    );
    if (existing) {
      setHighlights((prev) => prev.filter((h) => h.id !== existing.id));
    } else {
      const newH: ReaderHighlightItem = {
        id: `HL_${currentBook.bookId}_${activeBookChapter.chapterNumber}_${globalParaIdx}_${Date.now()}`,
        bookId: currentBook.bookId,
        chapterNumber: activeBookChapter.chapterNumber,
        paragraphIndex: globalParaIdx,
        snippet: text.slice(0, 220),
        color: activeHighlightColor,
        note: '',
        createdAt: new Date().toLocaleDateString(),
      };
      setHighlights((prev) => [newH, ...prev]);
    }
  };

  const handleSaveParagraphNote = (globalParaIdx: number, text: string) => {
    if (!noteDraftText.trim()) {
      setActiveNoteInputPara(null);
      return;
    }
    const existing = highlights.find(
      (h) =>
        h.bookId === currentBook.bookId &&
        h.chapterNumber === activeBookChapter.chapterNumber &&
        h.paragraphIndex === globalParaIdx
    );
    if (existing) {
      setHighlights((prev) =>
        prev.map((h) => (h.id === existing.id ? { ...h, note: noteDraftText.trim() } : h))
      );
    } else {
      const newH: ReaderHighlightItem = {
        id: `HL_${currentBook.bookId}_${activeBookChapter.chapterNumber}_${globalParaIdx}_${Date.now()}`,
        bookId: currentBook.bookId,
        chapterNumber: activeBookChapter.chapterNumber,
        paragraphIndex: globalParaIdx,
        snippet: text.slice(0, 220),
        color: activeHighlightColor,
        note: noteDraftText.trim(),
        createdAt: new Date().toLocaleDateString(),
      };
      setHighlights((prev) => [newH, ...prev]);
    }
    setNoteDraftText('');
    setActiveNoteInputPara(null);
  };

  const handleExportNotesMarkdown = () => {
    const bookHighlights = highlights.filter((h) => h.bookId === currentBook.bookId);
    const lines = [
      `# LOCUS ePub Study Notes & Highlights — ${currentBook.title}`,
      `- Authors: ${currentBook.authors}`,
      `- Total Highlights & Notes: ${bookHighlights.length}`,
      '',
      ...bookHighlights.map(
        (h, i) =>
          `## ${i + 1}. Chapter ${h.chapterNumber} (Paragraph ${h.paragraphIndex + 1}) [${h.color}]\n> "${h.snippet}..."\n${
            h.note ? `\n**My Study Note:** ${h.note}\n` : ''
          }`
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${currentBook.bookId}_Study_Notes.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Local .epub / .txt / .html file opener (parses local files in-browser)
  const handleUploadCustomFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const cleanText = text
      .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    const chunks: string[] = [];
    for (let i = 0; i < cleanText.length; i += 650) {
      const piece = cleanText.slice(i, i + 650).trim();
      if (piece.length > 40) chunks.push(piece);
    }

    const customBook: ExtractedLibraryBook = {
      bookId: `CUSTOM_${Date.now()}`,
      filename: file.name,
      title: file.name.replace(/\.[^.]+$/, ''),
      authors: 'Imported Local eBook Volume',
      publisher: 'Local Device Library',
      format: file.name.split('.').pop()?.toUpperCase() || 'EPUB',
      primaryModuleId: 'M01',
      relatedModuleIds: ['M01'],
      coverImageUrl: '',
      totalChapters: Math.max(1, Math.ceil(chunks.length / 12)),
      totalImages: 0,
      totalLinks: 0,
      videoLinks: [],
      webResources: [],
      galleryImages: [],
      chapters: Array.from(
        { length: Math.max(1, Math.ceil(chunks.length / 12)) },
        (_, cIdx) => ({
          chapterNumber: `${cIdx + 1}`,
          title: `Chapter ${cIdx + 1} — ${file.name}`,
          subHeadings: [],
          contentParagraphs: chunks.slice(cIdx * 12, (cIdx + 1) * 12),
          images: [],
          links: [],
        })
      ),
    };

    setCustomUploadedBooks((prev) => [customBook, ...prev]);
    setSelectedBookId(customBook.bookId);
    setSelectedBookChapIdx(0);
    setCurrentPageIdx(0);
    setViewMode('EPUB_BOOK_READER');
  };

  const filteredBookChapters = currentBook.chapters.filter((ch) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      ch.title.toLowerCase().includes(q) ||
      ch.subHeadings.some((s) => s.toLowerCase().includes(q)) ||
      ch.contentParagraphs.some((p) => p.toLowerCase().includes(q))
    );
  });

  // Full-book search matches across all chapters
  const fullBookSearchResults = searchQuery.trim()
    ? currentBook.chapters.flatMap((ch, cIdx) =>
        ch.contentParagraphs
          .map((p, pIdx) => ({ p, pIdx, cIdx, chTitle: ch.title, chNum: ch.chapterNumber }))
          .filter((item) => item.p.toLowerCase().includes(searchQuery.toLowerCase()))
      )
    : [];

  const totalLibraryChapters = allAvailableBooks.reduce((acc, b) => acc + b.totalChapters, 0);
  const totalLibraryImages = allAvailableBooks.reduce((acc, b) => acc + b.totalImages, 0);
  const totalLibraryVideos = allAvailableBooks.reduce(
    (acc, b) => acc + b.videoLinks.length,
    0
  );
  const totalLibraryLinks = allAvailableBooks.reduce((acc, b) => acc + b.totalLinks, 0);

  const visibleBooks = allAvailableBooks.filter(
    (b) =>
      moduleFilter === 'ALL' ||
      b.primaryModuleId === moduleFilter ||
      b.relatedModuleIds.includes(moduleFilter)
  );

  const themeStyles: Record<
    ReaderTheme,
    {
      pageBg: string;
      cardBg: string;
      textPrimary: string;
      textSecondary: string;
      border: string;
      accentBg: string;
      spineShadow: string;
    }
  > = {
    NIGHT_DARK: {
      pageBg: 'bg-[#121022]',
      cardBg: 'bg-[#1C1933]',
      textPrimary: 'text-[#F2F0FF]',
      textSecondary: 'text-[#9A96B8]',
      border: 'border-[#2C2850]',
      accentBg: 'bg-[#252142]',
      spineShadow: 'divide-[#2C2850]',
    },
    AMOLED_BLACK: {
      pageBg: 'bg-black',
      cardBg: 'bg-[#0C0C12]',
      textPrimary: 'text-[#F5F5F7]',
      textSecondary: 'text-[#8E8E93]',
      border: 'border-[#22222E]',
      accentBg: 'bg-[#161622]',
      spineShadow: 'divide-[#22222E]',
    },
    WARM_SEPIA: {
      pageBg: 'bg-[#F4ECD8]',
      cardBg: 'bg-[#FAF4E4]',
      textPrimary: 'text-[#2C221E]',
      textSecondary: 'text-[#6E5A4F]',
      border: 'border-[#D8CBB3]',
      accentBg: 'bg-[#EFE4CA]',
      spineShadow: 'divide-[#D8CBB3]',
    },
    DAYLIGHT_WHITE: {
      pageBg: 'bg-[#F6F5F9]',
      cardBg: 'bg-white',
      textPrimary: 'text-[#1B1830]',
      textSecondary: 'text-[#6A6784]',
      border: 'border-[#E4E1EE]',
      accentBg: 'bg-[#ECEAF3]',
      spineShadow: 'divide-[#E4E1EE]',
    },
  };

  const highlightColorStyles: Record<HighlightColor, string> = {
    YELLOW: 'bg-amber-400/25 border-l-4 border-amber-400',
    EMERALD: 'bg-emerald-400/25 border-l-4 border-emerald-400',
    VIOLET: 'bg-[#6D4AFF]/25 border-l-4 border-[#9A82FF]',
    ROSE: 'bg-rose-500/25 border-l-4 border-rose-400',
  };

  const currentTheme = themeStyles[readerTheme];
  const fontClass =
    readerFont === 'SERIF'
      ? 'font-serif'
      : readerFont === 'MONO'
      ? 'font-mono'
      : 'font-sans';

  const marginPaddingClass =
    marginSize === 'COMPACT'
      ? 'px-3 sm:px-5 py-4'
      : marginSize === 'WIDE'
      ? 'px-6 sm:px-14 lg:px-20 py-8'
      : 'px-4 sm:px-8 lg:px-12 py-6';

  const currentBookmarkKey = `${currentBook.bookId}_${activeBookChapter.chapterNumber}_P${safePageIdx}`;
  const isCurrentPageBookmarked = Boolean(bookmarks[currentBookmarkKey]);

  const currentBookPercentage = Math.min(
    100,
    Math.round(
      ((safeBookChapIdx + (safePageIdx + 1) / totalPagesInChapter) /
        Math.max(1, currentBook.chapters.length)) *
        100
    )
  );

  // Split visiblePageParas into Left Page and Right Page when in 2-Column Spread Mode
  const leftSpreadParas =
    flowMode === 'PAGINATED_SPREAD_2COL'
      ? visiblePageParas.slice(0, 3)
      : visiblePageParas;
  const rightSpreadParas =
    flowMode === 'PAGINATED_SPREAD_2COL' ? visiblePageParas.slice(3, 6) : [];

  const renderParagraphBlock = (item: { text: string; globalParaIdx: number }) => {
    const hl = highlights.find(
      (h) =>
        h.bookId === currentBook.bookId &&
        h.chapterNumber === activeBookChapter.chapterNumber &&
        h.paragraphIndex === item.globalParaIdx
    );
    const isBeingSpoken = isReadingAloud && readingParaIdx === item.globalParaIdx;

    return (
      <div
        key={item.globalParaIdx}
        className={`group relative rounded-xl p-3 transition ${
          isBeingSpoken
            ? 'ring-2 ring-[#6EE7B0] bg-[#6EE7B0]/15'
            : hl
            ? highlightColorStyles[hl.color]
            : 'hover:bg-current/5'
        }`}
      >
        <div className="flex items-start justify-between gap-2 mb-1">
          <span className="text-[10px] font-mono opacity-45">
            ¶ {item.globalParaIdx + 1}
          </span>
          {/* Inline ePub Highlight, Note & Read-From-Here Toolbar */}
          <div className="opacity-80 group-hover:opacity-100 flex items-center gap-1 font-sans">
            <button
              onClick={() => handleToggleHighlightParagraph(item.globalParaIdx, item.text)}
              className={`px-2 py-0.5 rounded text-[10px] font-bold flex items-center gap-1 border ${currentTheme.border} cursor-pointer`}
              title="Highlight Paragraph"
            >
              <Highlighter className="w-3 h-3 text-amber-400" />
              <span>{hl ? 'Highlighted ✓' : 'Highlight'}</span>
            </button>
            <button
              onClick={() => {
                setActiveNoteInputPara(
                  activeNoteInputPara === item.globalParaIdx ? null : item.globalParaIdx
                );
                setNoteDraftText(hl?.note || '');
              }}
              className={`px-2 py-0.5 rounded text-[10px] font-bold flex items-center gap-1 border ${currentTheme.border} cursor-pointer`}
              title="Add Margin Note"
            >
              <StickyNote className="w-3 h-3 text-[#9A82FF]" />
              <span>{hl?.note ? 'Edit Note' : 'Note'}</span>
            </button>
            <button
              onClick={() => {
                setIsReadingAloud(true);
                speakParagraphAt(item.globalParaIdx);
              }}
              className={`px-2 py-0.5 rounded text-[10px] font-bold flex items-center gap-1 border ${currentTheme.border} cursor-pointer`}
              title="Read Aloud from this Paragraph"
            >
              <Volume2 className="w-3 h-3 text-[#6EE7B0]" />
            </button>
          </div>
        </div>

        <p
          className="leading-relaxed text-justify"
          style={{ fontSize: `${fontSizePx}px`, lineHeight }}
        >
          {item.text}
        </p>

        {hl?.note && (
          <div className="mt-2 p-2.5 rounded-lg bg-[#6D4AFF]/15 border border-[#9A82FF]/40 text-xs font-sans">
            <strong className="text-[#9A82FF]">Study Note:</strong> {hl.note}
          </div>
        )}

        {activeNoteInputPara === item.globalParaIdx && (
          <div className="mt-2 p-3 rounded-xl bg-[#121022] border border-[#9A82FF] space-y-2 font-sans text-white">
            <textarea
              rows={2}
              value={noteDraftText}
              onChange={(e) => setNoteDraftText(e.target.value)}
              placeholder="Write your ePub margin note for this paragraph..."
              className="w-full bg-[#1C1933] border border-[#2C2850] rounded-lg p-2 text-xs text-white focus:outline-none"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setActiveNoteInputPara(null)}
                className="px-2.5 py-1 rounded bg-[#2B2840] text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => handleSaveParagraphNote(item.globalParaIdx, item.text)}
                className="px-3 py-1 rounded bg-[#6D4AFF] text-white text-xs font-bold cursor-pointer"
              >
                Save Note
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div
      className={`${
        isFullscreenReader
          ? 'fixed inset-0 z-50 overflow-y-auto p-2 sm:p-4 bg-[#121022]'
          : 'space-y-4'
      }`}
    >
      {/* Zoomed Lightbox Modal for Any Textbook Figure/Diagram */}
      {zoomedFigure && (
        <div
          onClick={() => setZoomedFigure(null)}
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#1C1933] border border-[#2C2850] rounded-2xl max-w-4xl w-full p-4 space-y-3"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white">{zoomedFigure.caption}</span>
              <button
                onClick={() => setZoomedFigure(null)}
                className="p-1.5 rounded-lg bg-[#121022] text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <img
              src={zoomedFigure.url}
              alt={zoomedFigure.caption}
              className="w-full max-h-[75vh] object-contain bg-white rounded-xl p-2"
            />
          </div>
        </div>
      )}

      {/* Hidden File Input for Local .epub / .html / .txt Import */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".epub,.html,.xhtml,.txt,.md"
        onChange={handleUploadCustomFile}
        className="hidden"
      />

      {/* Top Mode & Library Switcher Bar */}
      <div className="bg-[#1C1933] border border-[#2C2850] rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => setViewMode('EPUB_BOOK_READER')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
              viewMode === 'EPUB_BOOK_READER'
                ? 'bg-[#6D4AFF] text-white shadow'
                : 'bg-[#121022] text-[#F2F0FF] border border-[#2C2850] hover:border-[#9A82FF]'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Embedded ePub Reader</span>
          </button>

          <button
            onClick={() => setViewMode('BOOKSHELF_19')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
              viewMode === 'BOOKSHELF_19'
                ? 'bg-[#6D4AFF] text-white shadow'
                : 'bg-[#121022] text-[#F2F0FF] border border-[#2C2850] hover:border-[#9A82FF]'
            }`}
          >
            <Library className="w-4 h-4" />
            <span>
              All {allAvailableBooks.length} Books ({totalLibraryChapters} Ch)
            </span>
          </button>

          <button
            onClick={() => setViewMode('MEDIA_GALLERY')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
              viewMode === 'MEDIA_GALLERY'
                ? 'bg-[#6D4AFF] text-white shadow'
                : 'bg-[#121022] text-[#F2F0FF] border border-[#2C2850] hover:border-[#9A82FF]'
            }`}
          >
            <Video className="w-4 h-4 text-[#6EE7B0]" />
            <span>
              Videos & Figures ({totalLibraryVideos} Videos • {totalLibraryImages} Fig)
            </span>
          </button>

          <button
            onClick={() => setViewMode('STATUTES')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
              viewMode === 'STATUTES'
                ? 'bg-[#6D4AFF] text-white shadow'
                : 'bg-[#121022] text-[#F2F0FF] border border-[#2C2850] hover:border-[#9A82FF]'
            }`}
          >
            <Scale className="w-4 h-4" />
            <span>SA Statutes (15 Acts)</span>
          </button>

          <button
            onClick={() => fileInputRef.current?.click()}
            className="px-3 py-2 rounded-xl bg-[#121022] border border-[#2C2850] hover:border-[#6EE7B0] text-xs font-bold text-[#6EE7B0] flex items-center gap-1.5 cursor-pointer"
            title="Import a local eBook file from your device"
          >
            <Upload className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Open Local eBook</span>
          </button>
        </div>

        {/* Active Volume Quick-Switcher */}
        <div className="flex items-center gap-2 w-full sm:w-auto justify-end min-w-0">
          <select
            value={selectedBookId}
            onChange={(e) => handleOpenBookInReader(e.target.value, 0)}
            aria-label="Select Library eBook"
            className="bg-[#121022] border border-[#2C2850] rounded-xl px-3 py-2 text-xs font-bold text-[#F2F0FF] focus:outline-none focus:border-[#9A82FF] w-full sm:w-72 truncate"
          >
            {allAvailableBooks.map((b, idx) => (
              <option key={b.bookId} value={b.bookId}>
                Vol {idx + 1} ({b.primaryModuleId}): {b.title} ({b.totalChapters} Ch)
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* =====================================================================
          EMBEDDED FULL-FEATURED EPUB E-BOOK READER ('EPUB_BOOK_READER')
         ===================================================================== */}
      {viewMode === 'EPUB_BOOK_READER' && (
        <div
          className={`${currentTheme.pageBg} ${currentTheme.textPrimary} border ${currentTheme.border} rounded-3xl overflow-hidden shadow-2xl flex flex-col`}
        >
          {/* 1. EPUB HARDWARE CHROME BAR (TOC, Search, Bookmarks/Notes, Flow Mode, Appearance Aa, Audio, Fullscreen) */}
          <div className="bg-[#1C1933] border-b border-[#2C2850] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[#F2F0FF]">
            {/* Left Drawer Toggles */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                onClick={() =>
                  setLeftDrawerTab((t) => (t === 'TOC' ? 'CLOSED' : 'TOC'))
                }
                className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition cursor-pointer ${
                  leftDrawerTab === 'TOC'
                    ? 'bg-[#6D4AFF] text-white border-[#9A82FF]'
                    : 'bg-[#121022] text-[#F2F0FF] border-[#2C2850] hover:border-[#9A82FF]'
                }`}
              >
                <List className="w-3.5 h-3.5" />
                <span>TOC ({currentBook.chapters.length})</span>
              </button>

              <button
                onClick={() =>
                  setLeftDrawerTab((t) => (t === 'SEARCH' ? 'CLOSED' : 'SEARCH'))
                }
                className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition cursor-pointer ${
                  leftDrawerTab === 'SEARCH'
                    ? 'bg-[#6D4AFF] text-white border-[#9A82FF]'
                    : 'bg-[#121022] text-[#F2F0FF] border-[#2C2850] hover:border-[#9A82FF]'
                }`}
              >
                <Search className="w-3.5 h-3.5" />
                <span>Search Book</span>
              </button>

              <button
                onClick={() =>
                  setLeftDrawerTab((t) =>
                    t === 'BOOKMARKS_NOTES' ? 'CLOSED' : 'BOOKMARKS_NOTES'
                  )
                }
                className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition cursor-pointer ${
                  leftDrawerTab === 'BOOKMARKS_NOTES'
                    ? 'bg-[#6D4AFF] text-white border-[#9A82FF]'
                    : 'bg-[#121022] text-[#F2F0FF] border-[#2C2850] hover:border-[#9A82FF]'
                }`}
              >
                <Highlighter className="w-3.5 h-3.5 text-amber-400" />
                <span>
                  Notes & Highlights (
                  {highlights.filter((h) => h.bookId === currentBook.bookId).length})
                </span>
              </button>

              <button
                onClick={() =>
                  setLeftDrawerTab((t) =>
                    t === 'FIGURES_VIDEOS' ? 'CLOSED' : 'FIGURES_VIDEOS'
                  )
                }
                className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition cursor-pointer ${
                  leftDrawerTab === 'FIGURES_VIDEOS'
                    ? 'bg-[#6D4AFF] text-white border-[#9A82FF]'
                    : 'bg-[#121022] text-[#F2F0FF] border-[#2C2850] hover:border-[#9A82FF]'
                }`}
              >
                <ImageIcon className="w-3.5 h-3.5 text-[#6EE7B0]" />
                <span>
                  Figures ({currentBook.totalImages}) & Videos ({currentBook.videoLinks.length})
                </span>
              </button>
            </div>

            {/* Right ePub Controls: Flow Mode (1-Page / 2-Page Spread / Scroll), Read-Aloud, Aa Appearance, Bookmark, Fullscreen */}
            <div className="flex flex-wrap items-center gap-1.5">
              {/* Layout Mode: 1-Page | 2-Page Book Spread | Scroll */}
              <div className="hidden xl:flex items-center bg-[#121022] border border-[#2C2850] rounded-xl p-1 gap-1">
                <button
                  onClick={() => {
                    setFlowMode('PAGINATED_SINGLE');
                    setCurrentPageIdx(0);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer ${
                    flowMode === 'PAGINATED_SINGLE'
                      ? 'bg-[#6D4AFF] text-white'
                      : 'text-[#9A96B8] hover:text-white'
                  }`}
                  title="Single Paginated Page"
                >
                  <BookOpen className="w-3 h-3" />
                  <span>1-Page</span>
                </button>
                <button
                  onClick={() => {
                    setFlowMode('PAGINATED_SPREAD_2COL');
                    setCurrentPageIdx(0);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer ${
                    flowMode === 'PAGINATED_SPREAD_2COL'
                      ? 'bg-[#6D4AFF] text-white'
                      : 'text-[#9A96B8] hover:text-white'
                  }`}
                  title="2-Column Open Book Spread"
                >
                  <Columns className="w-3 h-3" />
                  <span>2-Page Spread</span>
                </button>
                <button
                  onClick={() => {
                    setFlowMode('CONTINUOUS_SCROLL');
                    setCurrentPageIdx(0);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer ${
                    flowMode === 'CONTINUOUS_SCROLL'
                      ? 'bg-[#6D4AFF] text-white'
                      : 'text-[#9A96B8] hover:text-white'
                  }`}
                  title="Continuous Chapter Scroll"
                >
                  <AlignJustify className="w-3 h-3" />
                  <span>Scroll</span>
                </button>
              </div>

              {/* Read-Aloud Audio Narrator */}
              <button
                onClick={handleToggleReadAloud}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 border cursor-pointer ${
                  isReadingAloud
                    ? 'bg-rose-600 text-white border-rose-400'
                    : 'bg-[#121022] text-[#6EE7B0] border-[#2C2850] hover:border-[#6EE7B0]'
                }`}
              >
                {isReadingAloud ? (
                  <>
                    <Square className="w-3.5 h-3.5" />
                    <span>Stop Audio</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Read Aloud</span>
                  </>
                )}
              </button>

              {/* Bookmark Current Page Ribbon */}
              <button
                onClick={() =>
                  setBookmarks((prev) => ({
                    ...prev,
                    [currentBookmarkKey]: !prev[currentBookmarkKey],
                  }))
                }
                className={`px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 border cursor-pointer ${
                  isCurrentPageBookmarked
                    ? 'bg-amber-500 text-[#121022] border-amber-300'
                    : 'bg-[#121022] text-[#F2F0FF] border-[#2C2850] hover:border-amber-400'
                }`}
                title="Bookmark This Page"
              >
                <BookMarked className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">
                  {isCurrentPageBookmarked ? 'Bookmarked' : 'Bookmark'}
                </span>
              </button>

              {/* Appearance & Typography Popover Button (`Aa`) */}
              <button
                onClick={() => setShowAppearancePopover((prev) => !prev)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 border cursor-pointer ${
                  showAppearancePopover
                    ? 'bg-[#6D4AFF] text-white border-[#9A82FF]'
                    : 'bg-[#121022] text-[#F2F0FF] border-[#2C2850] hover:border-[#9A82FF]'
                }`}
                title="Typography, Theme, Line Spacing & Margins"
              >
                <Sliders className="w-3.5 h-3.5" />
                <span>Aa</span>
              </button>

              {/* Fullscreen Reader Mode */}
              <button
                onClick={() => setIsFullscreenReader((prev) => !prev)}
                className="p-1.5 rounded-xl bg-[#121022] border border-[#2C2850] hover:border-[#9A82FF] text-white cursor-pointer"
                title={isFullscreenReader ? 'Exit Fullscreen Reader' : 'Fullscreen ePub Reader'}
              >
                {isFullscreenReader ? (
                  <Minimize2 className="w-4 h-4" />
                ) : (
                  <Maximize2 className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {/* 2. COLLAPSIBLE `Aa` APPEARANCE & TYPOGRAPHY SETTINGS BAR */}
          {showAppearancePopover && (
            <div className="bg-[#161329] border-b border-[#2C2850] px-4 py-3 flex flex-wrap items-center justify-between gap-4 text-xs text-[#F2F0FF]">
              {/* Theme Picker */}
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-mono text-[#9A96B8]">Theme:</span>
                {(
                  [
                    { id: 'NIGHT_DARK', label: 'Night' },
                    { id: 'AMOLED_BLACK', label: 'OLED Black' },
                    { id: 'WARM_SEPIA', label: 'Sepia' },
                    { id: 'DAYLIGHT_WHITE', label: 'Daylight' },
                  ] as { id: ReaderTheme; label: string }[]
                ).map((th) => (
                  <button
                    key={th.id}
                    onClick={() => setReaderTheme(th.id)}
                    className={`px-2.5 py-1 rounded-lg font-bold border cursor-pointer ${
                      readerTheme === th.id
                        ? 'bg-[#6D4AFF] text-white border-[#9A82FF]'
                        : 'bg-[#121022] text-[#9A96B8] border-[#2C2850]'
                    }`}
                  >
                    {th.label}
                  </button>
                ))}
              </div>

              {/* Font Family & Size */}
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center bg-[#121022] border border-[#2C2850] rounded-lg p-0.5 gap-1">
                  {(['SERIF', 'SANS', 'MONO'] as ReaderFont[]).map((f) => (
                    <button
                      key={f}
                      onClick={() => setReaderFont(f)}
                      className={`px-2 py-1 rounded text-[11px] font-bold cursor-pointer ${
                        readerFont === f ? 'bg-[#6D4AFF] text-white' : 'text-[#9A96B8]'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>

                <div className="flex items-center bg-[#121022] border border-[#2C2850] rounded-lg p-0.5 gap-1">
                  <button
                    onClick={() => setFontSizePx((s) => Math.max(13, s - 1))}
                    className="px-2 py-1 font-bold text-[#9A96B8] hover:text-white cursor-pointer"
                  >
                    A-
                  </button>
                  <span className="font-mono text-[11px] px-1">{fontSizePx}px</span>
                  <button
                    onClick={() => setFontSizePx((s) => Math.min(26, s + 1))}
                    className="px-2 py-1 font-bold text-[#9A96B8] hover:text-white cursor-pointer"
                  >
                    A+
                  </button>
                </div>

                {/* Line Spacing */}
                <div className="flex items-center bg-[#121022] border border-[#2C2850] rounded-lg p-0.5 gap-1">
                  <span className="text-[10px] font-mono text-[#9A96B8] px-1.5">Spacing:</span>
                  {[1.45, 1.75, 2.05].map((lh) => (
                    <button
                      key={lh}
                      onClick={() => setLineHeight(lh)}
                      className={`px-2 py-0.5 rounded text-[11px] font-mono cursor-pointer ${
                        lineHeight === lh ? 'bg-[#6D4AFF] text-white' : 'text-[#9A96B8]'
                      }`}
                    >
                      {lh}x
                    </button>
                  ))}
                </div>

                {/* Flow Mode on Mobile/Tablet */}
                <div className="flex items-center bg-[#121022] border border-[#2C2850] rounded-lg p-0.5 gap-1">
                  <button
                    onClick={() => {
                      setFlowMode('PAGINATED_SINGLE');
                      setCurrentPageIdx(0);
                    }}
                    className={`px-2 py-0.5 rounded text-[11px] font-bold cursor-pointer ${
                      flowMode === 'PAGINATED_SINGLE'
                        ? 'bg-[#6D4AFF] text-white'
                        : 'text-[#9A96B8]'
                    }`}
                  >
                    1-Page
                  </button>
                  <button
                    onClick={() => {
                      setFlowMode('PAGINATED_SPREAD_2COL');
                      setCurrentPageIdx(0);
                    }}
                    className={`px-2 py-0.5 rounded text-[11px] font-bold cursor-pointer ${
                      flowMode === 'PAGINATED_SPREAD_2COL'
                        ? 'bg-[#6D4AFF] text-white'
                        : 'text-[#9A96B8]'
                    }`}
                  >
                    2-Page Spread
                  </button>
                  <button
                    onClick={() => {
                      setFlowMode('CONTINUOUS_SCROLL');
                      setCurrentPageIdx(0);
                    }}
                    className={`px-2 py-0.5 rounded text-[11px] font-bold cursor-pointer ${
                      flowMode === 'CONTINUOUS_SCROLL'
                        ? 'bg-[#6D4AFF] text-white'
                        : 'text-[#9A96B8]'
                    }`}
                  >
                    Scroll
                  </button>
                </div>

                {/* Highlight Color Picker */}
                <div className="flex items-center bg-[#121022] border border-[#2C2850] rounded-lg p-1 gap-1.5">
                  <span className="text-[10px] font-mono text-[#9A96B8] px-1">Marker:</span>
                  {(
                    [
                      { id: 'YELLOW', bg: 'bg-amber-400' },
                      { id: 'EMERALD', bg: 'bg-emerald-400' },
                      { id: 'VIOLET', bg: 'bg-[#9A82FF]' },
                      { id: 'ROSE', bg: 'bg-rose-400' },
                    ] as { id: HighlightColor; bg: string }[]
                  ).map((mc) => (
                    <button
                      key={mc.id}
                      onClick={() => setActiveHighlightColor(mc.id)}
                      className={`w-4 h-4 rounded-full ${mc.bg} cursor-pointer ${
                        activeHighlightColor === mc.id ? 'ring-2 ring-white scale-110' : 'opacity-65'
                      }`}
                      title={`Highlight Marker: ${mc.id}`}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 3. MAIN EPUB WORKSPACE GRID: LEFT DRAWER (TOC / SEARCH / NOTES / MEDIA) + RIGHT BOOK PAGE SPREAD */}
          <div className="grid grid-cols-1 lg:grid-cols-12 flex-1">
            {/* LEFT DRAWER (When open) */}
            {leftDrawerTab !== 'CLOSED' && (
              <div
                className={`lg:col-span-4 border-b lg:border-b-0 lg:border-r ${currentTheme.border} ${currentTheme.cardBg} p-4 space-y-3 max-h-[860px] overflow-y-auto`}
              >
                {/* Book Header Card inside Drawer */}
                <div className="flex items-start justify-between gap-2 pb-2 border-b border-current/10">
                  <div className="flex items-start gap-2.5 min-w-0">
                    {currentBook.coverImageUrl && (
                      <img
                        src={currentBook.coverImageUrl}
                        alt={currentBook.title}
                        className="w-12 h-16 object-cover rounded-lg border border-[#2C2850] shrink-0"
                      />
                    )}
                    <div className="min-w-0">
                      <div className="text-[10px] font-mono font-bold uppercase text-[#6D4AFF]">
                        MODULES: {currentBook.relatedModuleIds.join(', ')} •{' '}
                        {currentBookPercentage}% READ
                      </div>
                      <h3 className="text-xs sm:text-sm font-extrabold leading-snug truncate">
                        {currentBook.title}
                      </h3>
                      <p className={`text-[11px] ${currentTheme.textSecondary} truncate`}>
                        {currentBook.authors}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setLeftDrawerTab('CLOSED')}
                    className="p-1 rounded-lg hover:bg-current/10 cursor-pointer"
                    title="Hide Sidebar for Full-Width Spread"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* DRAWER TAB A: TABLE OF CONTENTS */}
                {leftDrawerTab === 'TOC' && (
                  <div className="space-y-1.5">
                    <div className="text-[11px] font-mono font-bold uppercase text-[#6D4AFF]">
                      TABLE OF CONTENTS ({currentBook.chapters.length} CHAPTERS)
                    </div>
                    {currentBook.chapters.map((ch, cIdx) => {
                      const isCurrent = cIdx === safeBookChapIdx;
                      return (
                        <button
                          key={`${currentBook.bookId}_toc_${cIdx}`}
                          onClick={() => {
                            setSelectedBookChapIdx(cIdx);
                            setCurrentPageIdx(0);
                          }}
                          className={`w-full text-left p-2.5 rounded-xl border text-xs transition flex items-start justify-between gap-2 cursor-pointer ${
                            isCurrent
                              ? 'bg-[#6D4AFF] text-white border-[#9A82FF] font-bold shadow'
                              : `${currentTheme.pageBg} ${currentTheme.border} ${currentTheme.textPrimary} hover:border-[#6D4AFF]`
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="font-mono text-[10px] opacity-80">
                              Chapter {ch.chapterNumber} • {ch.contentParagraphs.length} ¶ •{' '}
                              {ch.images.length} Fig
                            </div>
                            <div className="leading-snug mt-0.5">{ch.title}</div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* DRAWER TAB B: FULL-BOOK SEARCH */}
                {leftDrawerTab === 'SEARCH' && (
                  <div className="space-y-3">
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-[#9A96B8] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search any word, formula, or term inside this book..."
                        className={`w-full pl-8 pr-3 py-2 rounded-xl text-xs border ${currentTheme.border} ${currentTheme.pageBg} ${currentTheme.textPrimary} focus:outline-none`}
                      />
                    </div>
                    <div className="text-[11px] font-mono opacity-75">
                      {searchQuery.trim()
                        ? `Found ${fullBookSearchResults.length} paragraph matches in ${currentBook.title}`
                        : 'Type a keyword above to search every chapter and paragraph.'}
                    </div>
                    <div className="space-y-2">
                      {fullBookSearchResults.slice(0, 40).map((res, rIdx) => (
                        <button
                          key={rIdx}
                          onClick={() => {
                            setSelectedBookChapIdx(res.cIdx);
                            setCurrentPageIdx(
                              flowMode === 'CONTINUOUS_SCROLL'
                                ? 0
                                : Math.floor(res.pIdx / parasPerPage)
                            );
                          }}
                          className={`w-full text-left p-2.5 rounded-xl border ${currentTheme.border} ${currentTheme.pageBg} text-xs space-y-1 hover:border-[#6D4AFF] cursor-pointer`}
                        >
                          <div className="font-mono text-[10px] text-[#6D4AFF] font-bold">
                            Ch {res.chNum}: {res.chTitle} (¶ {res.pIdx + 1})
                          </div>
                          <p className="line-clamp-3 text-[11px] opacity-90">{res.p}</p>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* DRAWER TAB C: BOOKMARKS, HIGHLIGHTS & STUDY NOTES */}
                {leftDrawerTab === 'BOOKMARKS_NOTES' && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-mono font-bold uppercase text-[#6D4AFF]">
                        HIGHLIGHTS & MARGIN NOTES
                      </span>
                      <button
                        onClick={handleExportNotesMarkdown}
                        className="px-2.5 py-1 rounded-lg bg-[#6D4AFF] text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Download className="w-3 h-3" />
                        <span>Export .MD</span>
                      </button>
                    </div>

                    {highlights.filter((h) => h.bookId === currentBook.bookId).length === 0 ? (
                      <p className={`text-xs ${currentTheme.textSecondary}`}>
                        No highlights or margin notes in this book yet. Click "Highlight" or "Note"
                        on any paragraph on the right page to save annotations.
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {highlights
                          .filter((h) => h.bookId === currentBook.bookId)
                          .map((h) => (
                            <div
                              key={h.id}
                              className={`p-3 rounded-xl border ${currentTheme.border} ${currentTheme.pageBg} space-y-1.5 text-xs`}
                            >
                              <div className="flex items-center justify-between">
                                <span className="font-mono text-[10px] font-bold text-[#6D4AFF]">
                                  Chapter {h.chapterNumber} • ¶ {h.paragraphIndex + 1}
                                </span>
                                <button
                                  onClick={() =>
                                    setHighlights((prev) =>
                                      prev.filter((item) => item.id !== h.id)
                                    )
                                  }
                                  className="text-rose-400 hover:text-rose-300 cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                              <p className="italic text-[11px] opacity-90">"{h.snippet}..."</p>
                              {h.note && (
                                <div className="p-2 rounded bg-[#6D4AFF]/15 text-[11px] font-semibold">
                                  Note: {h.note}
                                </div>
                              )}
                            </div>
                          ))}
                      </div>
                    )}
                  </div>
                )}

                {/* DRAWER TAB D: FIGURES & VIDEOS IN THIS BOOK */}
                {leftDrawerTab === 'FIGURES_VIDEOS' && (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <div className="text-[11px] font-mono font-bold uppercase text-[#6D4AFF]">
                        VISUAL FIGURES IN THIS BOOK ({currentBook.galleryImages.length})
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        {currentBook.galleryImages.map((img, i) => (
                          <div
                            key={i}
                            onClick={() => setZoomedFigure(img)}
                            className={`rounded-xl border ${currentTheme.border} ${currentTheme.pageBg} overflow-hidden cursor-pointer`}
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
                    </div>

                    {currentBook.videoLinks.length > 0 && (
                      <div className="space-y-2">
                        <div className="text-[11px] font-mono font-bold uppercase text-rose-400">
                          VIDEO LECTURES ({currentBook.videoLinks.length})
                        </div>
                        {currentBook.videoLinks.map((v, i) => (
                          <div
                            key={i}
                            className={`p-2.5 rounded-xl border ${currentTheme.border} ${currentTheme.pageBg} space-y-1.5 text-xs`}
                          >
                            <div className="font-bold line-clamp-1">{v.contextTitle}</div>
                            <div className="flex items-center gap-2">
                              {v.embedUrl && (
                                <button
                                  onClick={() => setActiveVideoEmbedUrl(v.embedUrl)}
                                  className="px-2 py-1 rounded bg-rose-600 text-white text-[10px] font-bold cursor-pointer"
                                >
                                  Play In-App
                                </button>
                              )}
                              <a
                                href={v.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-2 py-1 rounded bg-[#6D4AFF] text-white text-[10px] font-bold"
                              >
                                Open Link
                              </a>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* RIGHT EPUB BOOK PAGE CANVAS (Full 12 cols when sidebar closed, 8 cols when open) */}
            <div
              className={`${
                leftDrawerTab === 'CLOSED' ? 'lg:col-span-12' : 'lg:col-span-8'
              } flex flex-col justify-between ${marginPaddingClass} min-h-[760px]`}
            >
              {/* Top Running Book Header */}
              <div
                className={`flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b ${currentTheme.border}`}
              >
                <div className="min-w-0">
                  <div className="text-[11px] font-mono font-bold uppercase text-[#6D4AFF] truncate">
                    {currentBook.title} • CHAPTER {activeBookChapter.chapterNumber} OF{' '}
                    {currentBook.chapters.length}
                  </div>
                  <h1 className="text-lg sm:text-2xl font-extrabold leading-snug mt-0.5">
                    {activeBookChapter.title}
                  </h1>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="px-2.5 py-1 rounded-lg bg-[#6D4AFF]/15 text-[#6D4AFF] font-mono text-xs font-bold">
                    {flowMode === 'CONTINUOUS_SCROLL'
                      ? `${allChapterParas.length} Paragraphs`
                      : `Page ${safePageIdx + 1} of ${totalPagesInChapter}`}
                  </span>

                  <button
                    onClick={() => {
                      const mod =
                        EXPANDED_228_NQF5_CATALOGUE.find(
                          (m) => m.moduleId === currentBook.primaryModuleId
                        ) || EXPANDED_228_NQF5_CATALOGUE[0];
                      onOpenLessonInClassroom(mod.moduleId, mod.units[0].unitId);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-[#6D4AFF] hover:bg-[#7E5FFF] text-white text-xs font-bold hidden sm:flex items-center gap-1.5 cursor-pointer"
                  >
                    <GraduationCap className="w-3.5 h-3.5" />
                    <span>Module {currentBook.primaryModuleId} Classroom</span>
                  </button>
                </div>
              </div>

              {/* Active In-App Video Player (if triggered) */}
              {activeVideoEmbedUrl && (
                <div className="mb-5 p-4 rounded-2xl bg-[#1C1933] border border-[#6D4AFF] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-[#9A82FF]">
                      EMBEDDED TEXTBOOK VIDEO PLAYER
                    </span>
                    <button
                      onClick={() => setActiveVideoEmbedUrl(null)}
                      className="px-2.5 py-1 rounded bg-rose-600 text-white text-xs font-bold cursor-pointer"
                    >
                      Close Video
                    </button>
                  </div>
                  <div className="aspect-video w-full rounded-xl overflow-hidden bg-black">
                    <iframe
                      src={activeVideoEmbedUrl}
                      title="ePub Embedded Video"
                      className="w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                </div>
              )}

              {/* Chapter Visual Figures & Sub-Headings Ribbon (Shown on Page 1 of Chapter or Scroll Mode) */}
              {(safePageIdx === 0 || flowMode === 'CONTINUOUS_SCROLL') && (
                <div className="space-y-4 mb-5">
                  {activeBookChapter.subHeadings.length > 0 && (
                    <div
                      className={`p-4 rounded-2xl border ${currentTheme.border} ${currentTheme.accentBg} space-y-2`}
                    >
                      <div className="text-[11px] font-mono font-bold uppercase text-[#6D4AFF]">
                        CHAPTER OUTLINE & SECTIONS
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {activeBookChapter.subHeadings.map((sh, i) => (
                          <span
                            key={i}
                            className={`px-2.5 py-1 rounded-lg border ${currentTheme.border} ${currentTheme.cardBg} text-xs font-medium`}
                          >
                            {sh}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {(activeBookChapter.images.length > 0 ||
                    currentBook.galleryImages.length > 0) && (
                    <div
                      className={`p-4 rounded-2xl border ${currentTheme.border} ${currentTheme.cardBg} space-y-2.5`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-mono font-bold uppercase text-[#6D4AFF] flex items-center gap-1.5">
                          <ImageIcon className="w-3.5 h-3.5" />
                          <span>CHAPTER VISUAL FIGURES & DIAGRAMS (TAP TO ZOOM)</span>
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {(activeBookChapter.images.length > 0
                          ? activeBookChapter.images
                          : currentBook.galleryImages.slice(0, 2)
                        ).map((img, idx) => (
                          <div
                            key={idx}
                            onClick={() => setZoomedFigure(img)}
                            className={`rounded-xl border ${currentTheme.border} ${currentTheme.pageBg} overflow-hidden cursor-pointer hover:border-[#6D4AFF] transition flex items-center gap-3 p-2`}
                          >
                            <img
                              src={img.url}
                              alt={img.caption}
                              className="w-24 h-24 object-contain bg-white rounded-lg p-1 shrink-0"
                            />
                            <div className="text-xs font-semibold leading-snug line-clamp-3">
                              {img.caption}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* MAIN EPUB PAGE CONTENT: 2-COLUMN OPEN BOOK SPREAD VS SINGLE PAGE */}
              <div className={`flex-1 ${fontClass}`}>
                {flowMode === 'PAGINATED_SPREAD_2COL' ? (
                  <div
                    className={`grid grid-cols-1 md:grid-cols-2 gap-6 md:divide-x ${currentTheme.spineShadow} p-4 sm:p-6 rounded-2xl border ${currentTheme.border} ${currentTheme.cardBg} shadow-inner min-h-[460px]`}
                  >
                    {/* Left Page of Spread */}
                    <div className="space-y-4 pr-0 md:pr-4">
                      <div className="text-[10px] font-mono uppercase opacity-50 flex items-center justify-between">
                        <span>{currentBook.title}</span>
                        <span>Left Page • Spread {safePageIdx + 1}A</span>
                      </div>
                      {leftSpreadParas.map((item) => renderParagraphBlock(item))}
                    </div>

                    {/* Right Page of Spread */}
                    <div className="space-y-4 pl-0 md:pl-6">
                      <div className="text-[10px] font-mono uppercase opacity-50 flex items-center justify-between">
                        <span>Ch {activeBookChapter.chapterNumber}</span>
                        <span>Right Page • Spread {safePageIdx + 1}B</span>
                      </div>
                      {rightSpreadParas.length > 0 ? (
                        rightSpreadParas.map((item) => renderParagraphBlock(item))
                      ) : (
                        <div className="h-full flex flex-col items-center justify-center text-center p-6 opacity-75 space-y-3 font-sans">
                          <CheckCircle2 className="w-8 h-8 text-[#6EE7B0]" />
                          <div className="text-sm font-bold">
                            End of Chapter {activeBookChapter.chapterNumber}
                          </div>
                          <button
                            onClick={handleTurnNextPageOrChapter}
                            className="px-4 py-2 rounded-xl bg-[#6D4AFF] text-white text-xs font-bold cursor-pointer"
                          >
                            Continue to Next Chapter →
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div
                    className={`p-5 sm:p-8 rounded-2xl border ${currentTheme.border} ${currentTheme.cardBg} space-y-4 shadow-inner min-h-[460px]`}
                  >
                    {visiblePageParas.map((item) => renderParagraphBlock(item))}
                  </div>
                )}
              </div>

              {/* Embedded Chapter Video & Web Links Bar */}
              {(activeBookChapter.links.length > 0 || currentBook.videoLinks.length > 0) && (
                <div
                  className={`mt-5 p-4 rounded-2xl border ${currentTheme.border} ${currentTheme.cardBg} space-y-2.5 font-sans`}
                >
                  <div className="text-[11px] font-mono font-bold uppercase text-[#6D4AFF] flex items-center gap-1.5">
                    <Video className="w-3.5 h-3.5" />
                    <span>
                      CHAPTER VIDEO LECTURES & INTERACTIVE RESOURCES (
                      {activeBookChapter.links.length || currentBook.videoLinks.length})
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {(activeBookChapter.links.length > 0
                      ? activeBookChapter.links
                      : currentBook.videoLinks.slice(0, 6)
                    ).map((lnk, idx) => (
                      <div
                        key={idx}
                        className={`px-3 py-1.5 rounded-xl border ${currentTheme.border} ${currentTheme.pageBg} flex items-center gap-2 text-xs`}
                      >
                        <span
                          className={`w-2 h-2 rounded-full ${
                            lnk.isVideo ? 'bg-rose-500' : 'bg-[#6D4AFF]'
                          }`}
                        />
                        <span className="font-semibold truncate max-w-[220px]">
                          {lnk.contextTitle}
                        </span>
                        {lnk.embedUrl && (
                          <button
                            onClick={() => setActiveVideoEmbedUrl(lnk.embedUrl)}
                            className="px-2 py-0.5 rounded bg-rose-600 text-white text-[10px] font-bold cursor-pointer"
                          >
                            Play
                          </button>
                        )}
                        <a
                          href={lnk.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#6D4AFF] hover:underline font-bold text-[11px] flex items-center gap-0.5"
                        >
                          <span>Open</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* BOTTOM EPUB SCRUBBER SLIDER & PAGE-TURN FOOTER */}
              <div
                className={`mt-6 pt-4 border-t ${currentTheme.border} space-y-3 font-sans`}
              >
                {/* Page Scrubber Slider */}
                {flowMode !== 'CONTINUOUS_SCROLL' && totalPagesInChapter > 1 && (
                  <div className="flex items-center gap-3">
                    <span className="text-[11px] font-mono opacity-75 shrink-0">
                      Page {safePageIdx + 1}/{totalPagesInChapter}
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={totalPagesInChapter - 1}
                      value={safePageIdx}
                      onChange={(e) => setCurrentPageIdx(Number(e.target.value))}
                      aria-label="ePub Page Scrubber"
                      className="flex-1 accent-[#6D4AFF] cursor-pointer"
                    />
                    <span className="text-[11px] font-mono opacity-75 shrink-0">
                      {currentBookPercentage}% of Book
                    </span>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    disabled={safeBookChapIdx === 0 && safePageIdx === 0}
                    onClick={handleTurnPrevPageOrChapter}
                    className={`px-4 py-2.5 rounded-xl border ${currentTheme.border} font-bold text-xs flex items-center gap-2 cursor-pointer disabled:opacity-40`}
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>
                      {flowMode !== 'CONTINUOUS_SCROLL' && safePageIdx > 0
                        ? `Previous Page (${safePageIdx})`
                        : '← Previous Chapter'}
                    </span>
                  </button>

                  <div className="text-xs font-mono text-center">
                    <span>
                      Ch {activeBookChapter.chapterNumber} ({safeBookChapIdx + 1}/
                      {currentBook.chapters.length})
                    </span>
                    <span className="mx-2">•</span>
                    <span>Use ← / → Arrow Keys to Turn Pages</span>
                  </div>

                  <button
                    disabled={
                      safeBookChapIdx >= currentBook.chapters.length - 1 &&
                      safePageIdx >= totalPagesInChapter - 1
                    }
                    onClick={handleTurnNextPageOrChapter}
                    className="px-5 py-2.5 rounded-xl bg-[#6D4AFF] hover:bg-[#7E5FFF] text-white font-bold text-xs flex items-center gap-2 cursor-pointer disabled:opacity-40 shadow"
                  >
                    <span>
                      {flowMode !== 'CONTINUOUS_SCROLL' &&
                      safePageIdx < totalPagesInChapter - 1
                        ? `Next Page (${safePageIdx + 2}/${totalPagesInChapter}) →`
                        : 'Next Chapter →'}
                    </span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          VIEW 2: ALL 19 EBOOKS LIBRARY BOOKSHELF
         ===================================================================== */}
      {viewMode === 'BOOKSHELF_19' && (
        <div className="space-y-4">
          <div className="bg-[#1C1933] border border-[#2C2850] rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1 max-w-3xl">
              <div className="text-xs font-mono font-bold uppercase tracking-wider text-[#9A82FF]">
                COMPLETE BUSINESS EBOOK LIBRARY VAULT (G:\My Drive\02_library\ebooks\business)
              </div>
              <h2 className="text-xl font-extrabold text-white">
                All {allAvailableBooks.length} Full Textbooks Integrated Across Your 10 NQF Level 5
                Modules
              </h2>
              <p className="text-xs text-[#9A96B8]">
                Includes all {totalLibraryChapters} extracted chapters, {totalLibraryImages} visual
                figures/diagrams, and {totalLibraryLinks} embedded links ({totalLibraryVideos}{' '}
                video lectures & multimedia resources). Click any volume below to read it inside the
                embedded ePub reader.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto min-w-0">
              <span className="text-xs font-bold text-[#9A96B8] shrink-0">Filter by Module:</span>
              <select
                value={moduleFilter}
                onChange={(e) => setModuleFilter(e.target.value)}
                aria-label="Filter Books by Module"
                className="bg-[#121022] border border-[#2C2850] rounded-xl px-3 py-2 text-xs font-bold text-white w-full sm:w-64 truncate"
              >
                <option value="ALL">All 10 Modules ({allAvailableBooks.length} Books)</option>
                {EXPANDED_228_NQF5_CATALOGUE.map((m) => (
                  <option key={m.moduleId} value={m.moduleId}>
                    M{m.moduleNumber} ({m.code}): {m.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {visibleBooks.map((book, idx) => (
              <div
                key={book.bookId}
                onClick={() => handleOpenBookInReader(book.bookId)}
                className="bg-[#1C1933] border border-[#2C2850] hover:border-[#9A82FF] rounded-2xl p-4 flex flex-col justify-between gap-4 transition cursor-pointer group shadow-lg"
              >
                <div className="space-y-3">
                  <div className="flex items-start gap-3.5">
                    {book.coverImageUrl ? (
                      <img
                        src={book.coverImageUrl}
                        alt={book.title}
                        className="w-20 h-28 object-cover rounded-xl border border-[#2C2850] shrink-0 bg-[#121022]"
                      />
                    ) : (
                      <div className="w-20 h-28 rounded-xl bg-[#121022] border border-[#2C2850] flex items-center justify-center text-[#9A82FF] font-mono text-xs font-bold shrink-0">
                        {book.format}
                      </div>
                    )}

                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded bg-[#6D4AFF] text-white text-[10px] font-mono font-bold">
                          VOL {idx + 1} • {book.format}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-[#121022] border border-[#2C2850] text-[#6EE7B0] text-[10px] font-mono font-bold">
                          Modules: {book.relatedModuleIds.join(', ')}
                        </span>
                      </div>

                      <h3 className="text-sm font-extrabold text-white group-hover:text-[#9A82FF] leading-snug">
                        {book.title}
                      </h3>

                      <p className="text-[11px] text-[#9A96B8] line-clamp-2">
                        <strong>Authors:</strong> {book.authors}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5 pt-1">
                    <div className="p-2 rounded-xl bg-[#121022] border border-[#2C2850] text-center">
                      <div className="text-xs font-extrabold text-white">{book.totalChapters}</div>
                      <div className="text-[10px] font-mono text-[#9A96B8]">Chapters</div>
                    </div>
                    <div className="p-2 rounded-xl bg-[#121022] border border-[#2C2850] text-center">
                      <div className="text-xs font-extrabold text-[#6EE7B0]">
                        {book.totalImages}
                      </div>
                      <div className="text-[10px] font-mono text-[#9A96B8]">Figures</div>
                    </div>
                    <div className="p-2 rounded-xl bg-[#121022] border border-[#2C2850] text-center">
                      <div className="text-xs font-extrabold text-[#F5C75B]">
                        {book.videoLinks.length}/{book.totalLinks}
                      </div>
                      <div className="text-[10px] font-mono text-[#9A96B8]">Videos/Links</div>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#2C2850] flex items-center justify-between">
                  <span className="text-[11px] font-mono text-[#9A96B8]">{book.publisher}</span>
                  <span className="px-3.5 py-1.5 rounded-xl bg-[#6D4AFF] group-hover:bg-[#7E5FFF] text-white font-bold text-xs flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Open in ePub Reader →</span>
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =====================================================================
          VIEW 3: ALL BOOK VIDEOS, MULTIMEDIA LINKS & VISUAL FIGURES GALLERY
         ===================================================================== */}
      {viewMode === 'MEDIA_GALLERY' && (
        <div className="space-y-5">
          <div className="bg-[#1C1933] border border-[#2C2850] rounded-2xl p-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-mono font-bold uppercase text-[#6EE7B0]">
                COMPLETE MULTIMEDIA & VISUAL FIGURES ARCHIVE ACROSS ALL 19 EBOOKS
              </div>
              <h2 className="text-xl font-extrabold text-white mt-1">
                {totalLibraryVideos} Video Lectures • {totalLibraryImages} Textbook Figures &
                Diagrams • {totalLibraryLinks} Web Links
              </h2>
            </div>

            <select
              value={moduleFilter}
              onChange={(e) => setModuleFilter(e.target.value)}
              aria-label="Filter Media by Module"
              className="bg-[#121022] border border-[#2C2850] rounded-xl px-3 py-2 text-xs font-bold text-white w-full sm:w-64 truncate"
            >
              <option value="ALL">All 10 Modules (19 Books)</option>
              {EXPANDED_228_NQF5_CATALOGUE.map((m) => (
                <option key={m.moduleId} value={m.moduleId}>
                  M{m.moduleNumber} ({m.code}): {m.title}
                </option>
              ))}
            </select>
          </div>

          {visibleBooks.map((book) => (
            <div
              key={book.bookId}
              className="bg-[#1C1933] border border-[#2C2850] rounded-2xl p-5 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2C2850] pb-3">
                <div>
                  <span className="text-xs font-mono font-bold text-[#9A82FF]">
                    MODULES: {book.relatedModuleIds.join(', ')} • {book.filename}
                  </span>
                  <h3 className="text-base font-extrabold text-white">{book.title}</h3>
                </div>
                <button
                  onClick={() => handleOpenBookInReader(book.bookId, 0)}
                  className="px-3.5 py-1.5 rounded-xl bg-[#6D4AFF] text-white text-xs font-bold cursor-pointer"
                >
                  Open Book in ePub Reader →
                </button>
              </div>

              {book.galleryImages.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-mono font-bold text-[#6EE7B0]">
                    VISUAL FIGURES & DIAGRAMS ({book.galleryImages.length})
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2.5">
                    {book.galleryImages.slice(0, 12).map((img, i) => (
                      <div
                        key={i}
                        onClick={() => setZoomedFigure(img)}
                        className="rounded-xl bg-[#121022] border border-[#2C2850] hover:border-[#9A82FF] overflow-hidden cursor-pointer flex flex-col justify-between"
                      >
                        <img
                          src={img.url}
                          alt={img.caption}
                          className="w-full h-28 object-contain bg-white p-1"
                        />
                        <div className="p-1.5 text-[10px] text-[#F2F0FF] line-clamp-2">
                          {img.caption}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {(book.videoLinks.length > 0 || book.webResources.length > 0) && (
                <div className="space-y-2 pt-2">
                  <div className="text-xs font-mono font-bold text-[#F5C75B]">
                    VIDEO LECTURES & MULTIMEDIA LINKS ({book.videoLinks.length} Videos •{' '}
                    {book.webResources.length} Web Links)
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {[...book.videoLinks.slice(0, 9), ...book.webResources.slice(0, 6)].map(
                      (lnk, lIdx) => (
                        <div
                          key={lIdx}
                          className="p-3 rounded-xl bg-[#121022] border border-[#2C2850] flex flex-col justify-between gap-2"
                        >
                          <div>
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                                lnk.isVideo
                                  ? 'bg-rose-500/20 text-rose-300'
                                  : 'bg-[#6D4AFF]/20 text-[#9A82FF]'
                              }`}
                            >
                              {lnk.isVideo ? 'VIDEO' : 'RESOURCE'}
                            </span>
                            <div className="text-xs font-bold text-white mt-1 line-clamp-1">
                              {lnk.contextTitle}
                            </div>
                            <div className="text-[10px] font-mono text-[#9A96B8] truncate">
                              {lnk.url}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <a
                              href={lnk.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-2.5 py-1 rounded-lg bg-[#6D4AFF] text-white text-[11px] font-bold flex items-center gap-1"
                            >
                              <ExternalLink className="w-3 h-3" />
                              <span>Open Link</span>
                            </a>
                          </div>
                        </div>
                      )
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* =====================================================================
          VIEW 4: SA STATUTORY COMPENDIUM
         ===================================================================== */}
      {viewMode === 'STATUTES' && (
        <div className="space-y-4">
          <div className="bg-[#1C1933] border border-[#2C2850] rounded-2xl p-5">
            <div className="text-xs font-mono font-bold uppercase text-[#6EE7B0]">
              SOUTH AFRICAN STATUTORY & CORPORATE GOVERNANCE COMPENDIUM
            </div>
            <h2 className="text-xl font-extrabold text-white mt-1">
              All 15 Prescribed South African Acts & King IV Principles
            </h2>
          </div>

          <div className="space-y-4">
            {SA_STATUTORY_CANON.map((statute) => (
              <div
                key={statute.id}
                className="bg-[#1C1933] border border-[#2C2850] rounded-2xl p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base font-extrabold text-white">{statute.fullCitation}</h3>
                  <span className="px-2.5 py-1 rounded-lg bg-[#121022] border border-[#2C2850] text-xs font-mono text-[#9A82FF]">
                    Modules: {statute.moduleIds.join(', ')}
                  </span>
                </div>
                <p className="text-xs text-[#F2F0FF]">{statute.corePurpose}</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                  {statute.keyExamSections.map((sec, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-xl bg-[#121022] border border-[#2C2850] space-y-1.5"
                    >
                      <div className="text-xs font-bold text-[#9A82FF]">{sec.section}</div>
                      <p className="text-xs text-[#F2F0FF] leading-relaxed">{sec.rule}</p>
                      <p className="text-[11px] text-[#6EE7B0] pt-1">
                        <strong>Practical Effect:</strong> {sec.realWorldImpact}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
