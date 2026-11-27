import React, { useState, useEffect, useRef } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  List,
  Volume2,
  Square,
  Maximize2,
  Minimize2,
  ExternalLink,
  PlayCircle,
  BookOpen,
  ArrowLeft,
  GraduationCap,
  CheckCircle2,
  X,
} from 'lucide-react';
import {
  COMPLETE_19_LIBRARY_BOOKS_VAULT,
  ExtractedLibraryBook,
  ExtractedBookChapter,
} from '../data/complete19BooksVault';

type ReaderTheme = 'NIGHT' | 'SEPIA' | 'DAYLIGHT';

export interface ApplicableBookChapterOption {
  book: ExtractedLibraryBook;
  chapterIdx: number;
  chapterNumber: string;
  chapterTitle: string;
}

export interface InlineBookFlowNode {
  kind: 'HEADING' | 'PARAGRAPH' | 'IMAGE' | 'LINK';
  text?: string;
  imageUrl?: string;
  imageCaption?: string;
  linkUrl?: string;
  linkTitle?: string;
  isVideo?: boolean;
  embedUrl?: string | null;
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

  const imgInterval = Math.max(2, Math.floor(paras.length / Math.max(1, imgs.length)));
  const linkInterval = Math.max(2, Math.floor(paras.length / Math.max(1, links.length)));
  const headInterval = Math.max(2, Math.floor(paras.length / Math.max(1, subHeads.length)));

  paras.forEach((pText, idx) => {
    if (headCursor < subHeads.length && idx % headInterval === 0) {
      flow.push({ kind: 'HEADING', text: subHeads[headCursor++] });
    }
    flow.push({ kind: 'PARAGRAPH', text: pText });

    if (imgCursor < imgs.length && (idx + 1) % imgInterval === 0) {
      const im = imgs[imgCursor++];
      flow.push({ kind: 'IMAGE', imageUrl: im.url, imageCaption: im.caption });
    }

    if (linkCursor < links.length && (idx + 1) % linkInterval === 0) {
      const lnk = links[linkCursor++];
      flow.push({
        kind: 'LINK',
        linkUrl: lnk.url,
        linkTitle: lnk.contextTitle,
        isVideo: lnk.isVideo,
        embedUrl: lnk.embedUrl,
      });
    }
  });

  while (imgCursor < imgs.length) {
    const im = imgs[imgCursor++];
    flow.push({ kind: 'IMAGE', imageUrl: im.url, imageCaption: im.caption });
  }

  while (linkCursor < Math.min(links.length, 6)) {
    const lnk = links[linkCursor++];
    flow.push({
      kind: 'LINK',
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
  returnLessonTitle?: string;
  applicableChapters?: ApplicableBookChapterOption[];
  activeApplicableIdx?: number;
  onStepApplicableChapter?: (newIdx: number) => void;
  chapterReadProgressMap?: Record<string, number>;
  onUpdateChapterReadProgress?: (bookId: string, chapIdx: number, percent: number) => void;
  onReturnToCourseLesson?: () => void;
  onOpenLessonInClassroom?: (moduleId: string, unitId: string) => void;
}

export const EpubTextbookReader: React.FC<EpubTextbookReaderProps> = ({
  initialModuleId = 'M01',
  initialBookId,
  initialChapterIdx,
  startInShelf = false,
  returnLessonTitle,
  applicableChapters = [],
  activeApplicableIdx = 0,
  onStepApplicableChapter,
  chapterReadProgressMap = {},
  onUpdateChapterReadProgress,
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

  const [currentPageIdx, setCurrentPageIdx] = useState<number>(0);
  const [tocOpen, setTocOpen] = useState<boolean>(false);
  const [theme, setTheme] = useState<ReaderTheme>('NIGHT');
  const [fontSize, setFontSize] = useState<number>(18);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [isReadingAloud, setIsReadingAloud] = useState<boolean>(false);
  const [activeVideoEmbed, setActiveVideoEmbed] = useState<string | null>(null);
  const [zoomedImage, setZoomedImage] = useState<{ url: string; caption: string } | null>(null);

  const pageBodyRef = useRef<HTMLDivElement | null>(null);
  const lastWheelFlipMs = useRef<number>(0);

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

  const nodesPerPage = 5;
  const totalPages = Math.max(1, Math.ceil(inlineFlow.length / nodesPerPage));
  const safePageIdx = Math.min(currentPageIdx, totalPages - 1);
  const pageNodes = inlineFlow.slice(
    safePageIdx * nodesPerPage,
    (safePageIdx + 1) * nodesPerPage
  );

  // Compute & Persist Chapter Progress Percentage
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

  // Overall Book Progress Percentage across all chapters of currentBook
  const getBookOverallProgress = (book: ExtractedLibraryBook): number => {
    if (book.chapters.length === 0) return 0;
    let sum = 0;
    book.chapters.forEach((_, idx) => {
      const k = `${book.bookId}_CH_${idx}`;
      sum += chapterReadProgressMap[k] || 0;
    });
    return Math.min(100, Math.round(sum / book.chapters.length));
  };

  const currentBookOverallPercent = getBookOverallProgress(currentBook);

  const handleOpenStandaloneBook = (bookId: string, chapIdx?: number) => {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    setIsReadingAloud(false);
    setSelectedBookId(bookId);
    const b =
      COMPLETE_19_LIBRARY_BOOKS_VAULT.find((item) => item.bookId === bookId) ||
      COMPLETE_19_LIBRARY_BOOKS_VAULT[0];
    setSelectedChapIdx(chapIdx !== undefined ? chapIdx : b.chapters.length > 1 ? 1 : 0);
    setCurrentPageIdx(0);
    setTocOpen(false);
    setMode('BOOK');
    if (pageBodyRef.current) pageBodyRef.current.scrollTop = 0;
  };

  const handleSelectChapter = (cIdx: number) => {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    setIsReadingAloud(false);
    setSelectedChapIdx(cIdx);
    setCurrentPageIdx(0);
    setTocOpen(false);
    if (pageBodyRef.current) pageBodyRef.current.scrollTop = 0;
  };

  const handleNextPage = () => {
    if (safePageIdx < totalPages - 1) {
      setCurrentPageIdx(safePageIdx + 1);
      if (pageBodyRef.current) pageBodyRef.current.scrollTop = 0;
    } else if (safeChapIdx < currentBook.chapters.length - 1) {
      handleSelectChapter(safeChapIdx + 1);
    }
  };

  const handlePrevPage = () => {
    if (safePageIdx > 0) {
      setCurrentPageIdx(safePageIdx - 1);
      if (pageBodyRef.current) pageBodyRef.current.scrollTop = 0;
    } else if (safeChapIdx > 0) {
      const prevIdx = safeChapIdx - 1;
      const prevFlow = buildInlineChapterFlow(currentBook.chapters[prevIdx], currentBook);
      const prevTotal = Math.max(1, Math.ceil(prevFlow.length / nodesPerPage));
      setSelectedChapIdx(prevIdx);
      setCurrentPageIdx(prevTotal - 1);
      if (pageBodyRef.current) pageBodyRef.current.scrollTop = 0;
    }
  };

  const handleWheelScrollOnPage = (e: React.WheelEvent<HTMLDivElement>) => {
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
        setTocOpen(false);
        setIsFullscreen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const handleToggleAudio = () => {
    if (!('speechSynthesis' in window)) return;
    if (isReadingAloud) {
      window.speechSynthesis.cancel();
      setIsReadingAloud(false);
      return;
    }
    window.speechSynthesis.cancel();
    const text = pageNodes
      .filter((n) => n.text)
      .map((n) => n.text)
      .join(' ');
    const u = new SpeechSynthesisUtterance(text || activeChapter.title);
    u.rate = 1.05;
    u.onend = () => setIsReadingAloud(false);
    u.onerror = () => setIsReadingAloud(false);
    setIsReadingAloud(true);
    window.speechSynthesis.speak(u);
  };

  const themeClasses: Record<
    ReaderTheme,
    { bg: string; surface: string; text: string; muted: string; border: string }
  > = {
    NIGHT: {
      bg: 'bg-[#121022]',
      surface: 'bg-[#1C1933]',
      text: 'text-[#F2F0FF]',
      muted: 'text-[#9A96B8]',
      border: 'border-[#2C2850]',
    },
    SEPIA: {
      bg: 'bg-[#F4ECD8]',
      surface: 'bg-[#FAF4E4]',
      text: 'text-[#2C221E]',
      muted: 'text-[#6E5A4F]',
      border: 'border-[#D8CBB3]',
    },
    DAYLIGHT: {
      bg: 'bg-[#FFFFFF]',
      surface: 'bg-[#F6F5F9]',
      text: 'text-[#1B1830]',
      muted: 'text-[#6A6784]',
      border: 'border-[#E4E1EE]',
    },
  };

  const t = themeClasses[theme];

  // =========================================================================
  // MODE 1: STANDALONE 19-BOOK LIBRARY SHELF (Shows Progress Per Book & Per Chapter!)
  // =========================================================================
  if (mode === 'SHELF') {
    return (
      <div className="space-y-4">
        <div className="bg-[#1C1933] border border-[#2C2850] rounded-2xl p-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-mono font-bold uppercase text-[#9A82FF]">
              STANDALONE EPUB TEXTBOOK LIBRARY • 19 VOLUMES
            </div>
            <h1 className="text-xl font-extrabold text-white mt-0.5">
              Select a Book to Open Its Dedicated ePub Reader
            </h1>
          </div>
          {onReturnToCourseLesson && (
            <button
              onClick={onReturnToCourseLesson}
              className="px-3.5 py-2 rounded-xl bg-[#121022] border border-[#2C2850] hover:border-[#9A82FF] text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Course</span>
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
                className="bg-[#1C1933] border border-[#2C2850] hover:border-[#9A82FF] rounded-2xl p-4 flex flex-col justify-between gap-3 cursor-pointer group transition shadow-md"
              >
                <div className="space-y-3">
                  <div className="flex items-start gap-3.5">
                    {book.coverImageUrl ? (
                      <img
                        src={book.coverImageUrl}
                        alt={book.title}
                        className="w-16 h-24 object-cover rounded-xl border border-[#2C2850] shrink-0 bg-[#121022]"
                      />
                    ) : (
                      <div className="w-16 h-24 rounded-xl bg-[#121022] border border-[#2C2850] flex items-center justify-center text-[#9A82FF] font-mono text-xs font-bold shrink-0">
                        VOL {idx + 1}
                      </div>
                    )}
                    <div className="min-w-0 space-y-1">
                      <span className="px-2 py-0.5 rounded bg-[#121022] border border-[#2C2850] text-[10px] font-mono text-[#6EE7B0]">
                        Modules: {book.relatedModuleIds.join(', ')}
                      </span>
                      <h2 className="text-sm font-extrabold text-white group-hover:text-[#9A82FF] leading-snug line-clamp-2">
                        {book.title}
                      </h2>
                      <p className="text-[11px] text-[#9A96B8] line-clamp-1">{book.authors}</p>
                    </div>
                  </div>

                  {/* Per-Book Progress Bar */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span className="text-[#9A96B8]">
                        {completedChaptersCount}/{book.chapters.length} Chapters Read
                      </span>
                      <span className="text-[#6EE7B0] font-bold">{bookPct}%</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-[#121022] overflow-hidden">
                      <div
                        className="h-full bg-[#6EE7B0] transition-all"
                        style={{ width: `${bookPct}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-2.5 border-t border-[#2C2850] flex items-center justify-between text-xs">
                  <span className="font-mono text-[11px] text-[#9A96B8]">
                    {book.totalImages} Figures • {book.videoLinks.length} Videos
                  </span>
                  <span className="px-3 py-1 rounded-xl bg-[#6D4AFF] text-white font-bold flex items-center gap-1">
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
  // MODE 2: DEDICATED STANDALONE BOOK READER
  // Includes Cross-Book Applicable Chapter Switcher (Prev/Next Book Chapter) + Per-Chapter & Per-Book Progress!
  // =========================================================================
  return (
    <div
      className={
        isFullscreen
          ? 'fixed inset-0 z-50 bg-[#121022] p-2 flex flex-col overflow-hidden'
          : 'w-full'
      }
    >
      {zoomedImage && (
        <div
          onClick={() => setZoomedImage(null)}
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#1C1933] border border-[#2C2850] rounded-2xl max-w-4xl w-full p-4 space-y-3"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white">{zoomedImage.caption}</span>
              <button
                onClick={() => setZoomedImage(null)}
                className="p-1.5 rounded-lg bg-[#121022] text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <img
              src={zoomedImage.url}
              alt={zoomedImage.caption}
              className="w-full max-h-[80vh] object-contain bg-white rounded-xl p-2"
            />
          </div>
        </div>
      )}

      {/* STANDALONE BOOK EPUB FRAME */}
      <div
        className={`${t.bg} ${t.text} border ${t.border} rounded-3xl overflow-hidden shadow-2xl flex flex-col ${
          isFullscreen ? 'flex-1 h-full' : 'h-[calc(100vh-110px)] min-h-[560px] max-h-[860px]'
        }`}
      >
        {/* 1. STANDALONE BOOK TOP BAR: Back to Lesson / Books | Chapters TOC | Progress Pills | Cross-Book Switcher | Audio/Theme */}
        <div className="bg-[#1C1933] border-b border-[#2C2850] px-3 sm:px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-[#F2F0FF] shrink-0">
          <div className="flex items-center gap-1.5 min-w-0 flex-1">
            {onReturnToCourseLesson && returnLessonTitle ? (
              <button
                onClick={onReturnToCourseLesson}
                className="px-2.5 py-1.5 rounded-xl bg-[#121022] border border-[#2C2850] hover:border-[#6EE7B0] text-xs font-bold text-[#6EE7B0] flex items-center gap-1 cursor-pointer shrink-0"
                title={`Return to ${returnLessonTitle}`}
              >
                <GraduationCap className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">← Lesson</span>
              </button>
            ) : null}

            <button
              onClick={() => setMode('SHELF')}
              className="px-2.5 py-1.5 rounded-xl bg-[#121022] border border-[#2C2850] hover:border-[#9A82FF] text-xs font-bold text-white flex items-center gap-1 cursor-pointer shrink-0"
              title="Back to All 19 Books"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Books</span>
            </button>

            <button
              onClick={() => setTocOpen((prev) => !prev)}
              className={`px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 border cursor-pointer shrink-0 ${
                tocOpen
                  ? 'bg-[#6D4AFF] text-white border-[#9A82FF]'
                  : 'bg-[#121022] text-white border-[#2C2850] hover:border-[#9A82FF]'
              }`}
            >
              <List className="w-4 h-4" />
              <span>
                Ch {activeChapter.chapterNumber} / {currentBook.chapters.length}
              </span>
            </button>

            {/* Per-Chapter & Per-Book Progress Badges */}
            <span className="hidden xl:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#121022] border border-[#2C2850] text-[11px] font-mono shrink-0 whitespace-nowrap">
              <span className="text-[#6EE7B0] font-bold">Ch: {storedChapterPercent}%</span>
              <span className="text-[#9A96B8]">|</span>
              <span className="text-[#9A82FF] font-bold">Book: {currentBookOverallPercent}%</span>
            </span>
          </div>

          {/* CROSS-BOOK APPLICABLE CHAPTER SWITCHER (< Prev Book Ch | Next Book Ch >) */}
          {applicableChapters.length > 1 && onStepApplicableChapter && (
            <div className="flex items-center gap-1 bg-[#121022] border border-[#2C2850] rounded-xl p-1 shrink-0 whitespace-nowrap">
              <button
                onClick={() => {
                  const prevIdx =
                    (activeApplicableIdx - 1 + applicableChapters.length) %
                    applicableChapters.length;
                  onStepApplicableChapter(prevIdx);
                }}
                className="px-2 py-1 rounded-lg hover:bg-[#1C1933] text-[11px] font-bold text-[#9A82FF] flex items-center gap-0.5 cursor-pointer"
                title="Switch to Previous Applicable Book Chapter for This Lesson/Module"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Prev Book</span>
              </button>
              <span className="text-[10px] font-mono text-[#6EE7B0] px-1.5">
                Book {activeApplicableIdx + 1}/{applicableChapters.length}
              </span>
              <button
                onClick={() => {
                  const nextIdx = (activeApplicableIdx + 1) % applicableChapters.length;
                  onStepApplicableChapter(nextIdx);
                }}
                className="px-2 py-1 rounded-lg hover:bg-[#1C1933] text-[11px] font-bold text-[#9A82FF] flex items-center gap-0.5 cursor-pointer"
                title="Switch to Next Applicable Book Chapter for This Lesson/Module"
              >
                <span className="hidden sm:inline">Next Book</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Audio, Theme, Font Size & Fullscreen */}
          <div className="flex items-center gap-1 shrink-0">
            <button
              onClick={handleToggleAudio}
              className={`p-1.5 rounded-xl border cursor-pointer ${
                isReadingAloud
                  ? 'bg-rose-600 text-white border-rose-400'
                  : 'bg-[#121022] text-[#6EE7B0] border-[#2C2850]'
              }`}
              title="Read Page Aloud"
            >
              {isReadingAloud ? <Square className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            </button>

            <div className="hidden lg:flex items-center bg-[#121022] border border-[#2C2850] rounded-xl p-0.5">
              {(['NIGHT', 'SEPIA', 'DAYLIGHT'] as ReaderTheme[]).map((th) => (
                <button
                  key={th}
                  onClick={() => setTheme(th)}
                  className={`px-2 py-1 rounded-lg text-[10px] font-bold cursor-pointer ${
                    theme === th ? 'bg-[#6D4AFF] text-white' : 'text-[#9A96B8]'
                  }`}
                >
                  {th === 'NIGHT' ? 'Dark' : th === 'SEPIA' ? 'Sepia' : 'Light'}
                </button>
              ))}
            </div>

            <div className="flex items-center bg-[#121022] border border-[#2C2850] rounded-xl p-0.5">
              <button
                onClick={() => setFontSize((s) => Math.max(14, s - 1))}
                className="px-2 py-1 text-xs font-bold text-[#9A96B8] hover:text-white cursor-pointer"
              >
                A-
              </button>
              <button
                onClick={() => setFontSize((s) => Math.min(24, s + 1))}
                className="px-2 py-1 text-xs font-bold text-[#9A96B8] hover:text-white cursor-pointer"
              >
                A+
              </button>
            </div>

            <button
              onClick={() => setIsFullscreen((prev) => !prev)}
              className="p-1.5 rounded-xl bg-[#121022] border border-[#2C2850] text-white cursor-pointer"
              title="Fullscreen"
            >
              {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* 2. EMBEDDED BOOK VIEWPORT (Slide-Over Chapter TOC with Per-Chapter Progress + Bi-Directional Page Canvas) */}
        <div className="flex-1 flex min-h-0 relative overflow-hidden">
          {tocOpen && (
            <div
              className={`w-72 border-r ${t.border} ${t.surface} flex flex-col min-h-0 shrink-0 z-20`}
            >
              <div className="p-3 border-b border-current/10 flex items-center justify-between">
                <div className="min-w-0">
                  <div className="text-xs font-extrabold truncate">{currentBook.title}</div>
                  <div className="text-[10px] font-mono text-[#6EE7B0]">
                    Book Progress: {currentBookOverallPercent}%
                  </div>
                </div>
                <button
                  onClick={() => setTocOpen(false)}
                  className="p-1 rounded hover:bg-current/10 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-2 space-y-1 pb-10">
                {currentBook.chapters.map((ch, idx) => {
                  const chPct = chapterReadProgressMap[`${currentBook.bookId}_CH_${idx}`] || 0;
                  return (
                    <button
                      key={idx}
                      onClick={() => handleSelectChapter(idx)}
                      className={`w-full text-left p-2.5 rounded-xl text-xs transition cursor-pointer ${
                        idx === safeChapIdx
                          ? 'bg-[#6D4AFF] text-white font-bold'
                          : 'hover:bg-current/10'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[10px] font-mono opacity-80">
                        <span>Chapter {ch.chapterNumber}</span>
                        <span className="flex items-center gap-1">
                          {chPct >= 100 && <CheckCircle2 className="w-3 h-3 text-[#6EE7B0]" />}
                          <span>{chPct}%</span>
                        </span>
                      </div>
                      <div className="leading-snug mt-0.5">{ch.title}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Left Backward Page-Turn Margin Button */}
          <button
            disabled={safeChapIdx === 0 && safePageIdx === 0}
            onClick={handlePrevPage}
            className={`w-9 sm:w-12 shrink-0 flex items-center justify-center border-r ${t.border} hover:bg-[#6D4AFF]/10 transition cursor-pointer disabled:opacity-20`}
            aria-label="Scroll Backward / Previous Page"
          >
            <ChevronLeft className="w-5 h-5 text-[#6D4AFF]" />
          </button>

          {/* THE BOOK PAGE */}
          <div
            ref={pageBodyRef}
            onWheel={handleWheelScrollOnPage}
            className="flex-1 overflow-y-auto px-5 sm:px-12 py-6 max-w-3xl mx-auto w-full space-y-5 font-serif"
            style={{ fontSize: `${fontSize}px`, lineHeight: 1.75 }}
          >
            {(safePageIdx > 0 || safeChapIdx > 0) && (
              <div className="flex items-center justify-between font-sans text-xs pb-2 border-b border-current/10">
                <button
                  onClick={handlePrevPage}
                  className="text-[#9A82FF] hover:underline font-bold flex items-center gap-1 cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>
                    {safePageIdx > 0
                      ? `Scroll Backward to Page ${safePageIdx}`
                      : `← Previous Chapter (${
                          currentBook.chapters[safeChapIdx - 1]?.chapterNumber
                        })`}
                  </span>
                </button>
                <span className="font-mono text-[11px] opacity-75">
                  Ch Progress: {storedChapterPercent}% • Book: {currentBookOverallPercent}%
                </span>
              </div>
            )}

            {safePageIdx === 0 && (
              <div className={`pb-4 border-b ${t.border} font-sans space-y-1`}>
                <div className="text-xs font-mono font-bold uppercase text-[#6D4AFF]">
                  {currentBook.title} • Chapter {activeChapter.chapterNumber} (
                  {storedChapterPercent}% Read)
                </div>
                <h1 className="text-xl sm:text-2xl font-extrabold leading-snug">
                  {activeChapter.title}
                </h1>
              </div>
            )}

            {activeVideoEmbed && (
              <div className="p-3 rounded-2xl bg-[#1C1933] border border-[#6D4AFF] space-y-2 font-sans">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white">Inline Book Video</span>
                  <button
                    onClick={() => setActiveVideoEmbed(null)}
                    className="px-2 py-0.5 rounded bg-rose-600 text-white text-xs cursor-pointer"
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

            {pageNodes.map((node, nIdx) => {
              if (node.kind === 'HEADING') {
                return (
                  <h2
                    key={nIdx}
                    className="text-lg sm:text-xl font-sans font-extrabold pt-2 text-[#9A82FF]"
                  >
                    {node.text}
                  </h2>
                );
              }

              if (node.kind === 'IMAGE' && node.imageUrl) {
                return (
                  <figure
                    key={nIdx}
                    onClick={() =>
                      setZoomedImage({
                        url: node.imageUrl!,
                        caption: node.imageCaption || activeChapter.title,
                      })
                    }
                    className={`my-4 rounded-2xl border ${t.border} ${t.surface} overflow-hidden cursor-pointer font-sans shadow-md`}
                  >
                    <img
                      src={node.imageUrl}
                      alt={node.imageCaption || 'Book Figure'}
                      className="w-full max-h-72 object-contain bg-white p-2"
                    />
                    {node.imageCaption && (
                      <figcaption className={`px-4 py-2.5 text-xs ${t.muted} border-t ${t.border}`}>
                        {node.imageCaption} (Tap figure to enlarge)
                      </figcaption>
                    )}
                  </figure>
                );
              }

              if (node.kind === 'LINK' && node.linkUrl) {
                return (
                  <div
                    key={nIdx}
                    className={`my-3 p-3.5 rounded-2xl border ${t.border} ${t.surface} flex flex-wrap items-center justify-between gap-3 font-sans text-xs`}
                  >
                    <div className="min-w-0 flex-1">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold mr-2 ${
                          node.isVideo
                            ? 'bg-rose-500/20 text-rose-400'
                            : 'bg-[#6D4AFF]/20 text-[#9A82FF]'
                        }`}
                      >
                        {node.isVideo ? 'INLINE BOOK VIDEO' : 'INLINE BOOK LINK'}
                      </span>
                      <span className="font-bold">{node.linkTitle}</span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {node.embedUrl && (
                        <button
                          onClick={() => setActiveVideoEmbed(node.embedUrl!)}
                          className="px-3 py-1.5 rounded-xl bg-rose-600 text-white font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <PlayCircle className="w-3.5 h-3.5" />
                          <span>Play Here</span>
                        </button>
                      )}
                      <a
                        href={node.linkUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 rounded-xl bg-[#6D4AFF] text-white font-bold flex items-center gap-1"
                      >
                        <span>Open</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                );
              }

              return (
                <p key={nIdx} className="leading-relaxed">
                  {node.text}
                </p>
              );
            })}
          </div>

          {/* Right Forward Page-Turn Margin Button */}
          <button
            disabled={
              safeChapIdx >= currentBook.chapters.length - 1 && safePageIdx >= totalPages - 1
            }
            onClick={handleNextPage}
            className={`w-9 sm:w-12 shrink-0 flex items-center justify-center border-l ${t.border} hover:bg-[#6D4AFF]/10 transition cursor-pointer disabled:opacity-20`}
            aria-label="Next Page"
          >
            <ChevronRight className="w-5 h-5 text-[#6D4AFF]" />
          </button>
        </div>

        {/* 3. BOTTOM BI-DIRECTIONAL PAGE BAR: Prev Page / Chapter | Page Scrubber Slider | Next Page / Chapter */}
        <div className="bg-[#1C1933] border-t border-[#2C2850] px-3 sm:px-4 py-2.5 flex items-center justify-between gap-2 text-[#F2F0FF] shrink-0">
          <button
            disabled={safeChapIdx === 0 && safePageIdx === 0}
            onClick={handlePrevPage}
            className="px-3 py-1.5 rounded-xl bg-[#121022] border border-[#2C2850] hover:border-[#9A82FF] text-xs font-bold text-white flex items-center gap-1 cursor-pointer disabled:opacity-35 shrink-0"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>{safePageIdx > 0 ? 'Prev Page' : 'Prev Ch'}</span>
          </button>

          <div className="flex items-center gap-2 flex-1 max-w-md mx-auto min-w-0">
            <input
              type="range"
              min={0}
              max={Math.max(0, totalPages - 1)}
              value={safePageIdx}
              onChange={(e) => setCurrentPageIdx(Number(e.target.value))}
              aria-label="ePub Page Slider"
              className="flex-1 min-w-0 accent-[#6D4AFF] cursor-pointer"
            />
            <span className="text-[11px] font-mono font-bold text-[#6EE7B0] whitespace-nowrap shrink-0">
              {safePageIdx + 1} / {totalPages} ({storedChapterPercent}%)
            </span>
          </div>

          <button
            disabled={
              safeChapIdx >= currentBook.chapters.length - 1 && safePageIdx >= totalPages - 1
            }
            onClick={handleNextPage}
            className="px-3 py-1.5 rounded-xl bg-[#6D4AFF] hover:bg-[#7E5FFF] text-white text-xs font-bold flex items-center gap-1 cursor-pointer disabled:opacity-35 shrink-0"
          >
            <span>{safePageIdx < totalPages - 1 ? 'Next Page' : 'Next Ch'}</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
