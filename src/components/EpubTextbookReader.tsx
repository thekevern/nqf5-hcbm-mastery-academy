import React, { useState, useEffect } from 'react';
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
} from 'lucide-react';
import { EXPANDED_228_NQF5_CATALOGUE } from '../data/expanded220Curriculum';
import { getFullCurriculumUnit } from '../data/deepUnitEngine';
import { SA_STATUTORY_CANON } from '../data/statutesAndTextbooks';
import {
  COMPLETE_19_LIBRARY_BOOKS_VAULT,
  ExtractedLibraryBook,
  ExtractedBookChapter,
} from '../data/complete19BooksVault';

type ReaderTheme = 'NIGHT_DARK' | 'WARM_SEPIA' | 'DAYLIGHT_WHITE';
type ReaderFont = 'SERIF' | 'SANS' | 'MONO';

interface EpubTextbookReaderProps {
  initialModuleId?: string;
  onOpenLessonInClassroom: (moduleId: string, unitId: string) => void;
}

export const EpubTextbookReader: React.FC<EpubTextbookReaderProps> = ({
  initialModuleId = 'M01',
  onOpenLessonInClassroom,
}) => {
  const [viewMode, setViewMode] = useState<
    'BOOKSHELF_19' | 'EPUB_BOOK_READER' | 'SYLLABUS_READER' | 'MEDIA_GALLERY' | 'STATUTES'
  >('BOOKSHELF_19');

  const [moduleFilter, setModuleFilter] = useState<string>('ALL');
  const [selectedBookId, setSelectedBookId] = useState<string>(
    COMPLETE_19_LIBRARY_BOOKS_VAULT[0]?.bookId || 'BOOK_01_INTRO_BUSINESS'
  );
  const [selectedBookChapIdx, setSelectedBookChapIdx] = useState<number>(0);
  const [activeVideoEmbedUrl, setActiveVideoEmbedUrl] = useState<string | null>(null);

  const [selectedModuleId, setSelectedModuleId] = useState<string>(initialModuleId);
  const [selectedChapterIdx, setSelectedChapterIdx] = useState<number>(0);

  const [tocOpen, setTocOpen] = useState<boolean>(false);
  const [readerTheme, setReaderTheme] = useState<ReaderTheme>('NIGHT_DARK');
  const [readerFont, setReaderFont] = useState<ReaderFont>('SERIF');
  const [fontSizePx, setFontSizePx] = useState<number>(17);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isReadingAloud, setIsReadingAloud] = useState<boolean>(false);
  const [bookmarks, setBookmarks] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setSelectedModuleId(initialModuleId);
    const matchingBook = COMPLETE_19_LIBRARY_BOOKS_VAULT.find(
      (b) =>
        b.primaryModuleId === initialModuleId || b.relatedModuleIds.includes(initialModuleId)
    );
    if (matchingBook) {
      setSelectedBookId(matchingBook.bookId);
      setSelectedBookChapIdx(0);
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
    COMPLETE_19_LIBRARY_BOOKS_VAULT.find((b) => b.bookId === selectedBookId) ||
    COMPLETE_19_LIBRARY_BOOKS_VAULT[0];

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

  const filteredBookChapters = currentBook.chapters.filter((ch) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      ch.title.toLowerCase().includes(q) ||
      ch.subHeadings.some((s) => s.toLowerCase().includes(q)) ||
      ch.contentParagraphs.some((p) => p.toLowerCase().includes(q))
    );
  });

  const currentModule =
    EXPANDED_228_NQF5_CATALOGUE.find((m) => m.moduleId === selectedModuleId) ||
    EXPANDED_228_NQF5_CATALOGUE[0];

  const safeIdx = Math.min(selectedChapterIdx, Math.max(0, currentModule.units.length - 1));
  const activeUnitSummary = currentModule.units[safeIdx] || currentModule.units[0];
  const fullUnit = getFullCurriculumUnit(activeUnitSummary.unitId);

  const totalLibraryChapters = COMPLETE_19_LIBRARY_BOOKS_VAULT.reduce(
    (acc, b) => acc + b.totalChapters,
    0
  );
  const totalLibraryImages = COMPLETE_19_LIBRARY_BOOKS_VAULT.reduce(
    (acc, b) => acc + b.totalImages,
    0
  );
  const totalLibraryVideos = COMPLETE_19_LIBRARY_BOOKS_VAULT.reduce(
    (acc, b) => acc + b.videoLinks.length,
    0
  );
  const totalLibraryLinks = COMPLETE_19_LIBRARY_BOOKS_VAULT.reduce(
    (acc, b) => acc + b.totalLinks,
    0
  );

  const visibleBooks = COMPLETE_19_LIBRARY_BOOKS_VAULT.filter(
    (b) =>
      moduleFilter === 'ALL' ||
      b.primaryModuleId === moduleFilter ||
      b.relatedModuleIds.includes(moduleFilter)
  );

  const handleOpenBookInReader = (bookId: string, chapIdx = 0) => {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    setIsReadingAloud(false);
    setSelectedBookId(bookId);
    setSelectedBookChapIdx(chapIdx);
    setActiveVideoEmbedUrl(null);
    setViewMode('EPUB_BOOK_READER');
    setTocOpen(false);
  };

  const handleToggleReadBookChapterAloud = () => {
    if (!('speechSynthesis' in window)) return;
    if (isReadingAloud) {
      window.speechSynthesis.cancel();
      setIsReadingAloud(false);
      return;
    }
    window.speechSynthesis.cancel();
    const textToRead = [
      `${currentBook.title}.`,
      `Chapter ${activeBookChapter.chapterNumber}: ${activeBookChapter.title}.`,
      ...activeBookChapter.contentParagraphs,
    ].join(' ');
    const utterance = new SpeechSynthesisUtterance(textToRead);
    utterance.rate = 1.05;
    utterance.onend = () => setIsReadingAloud(false);
    utterance.onerror = () => setIsReadingAloud(false);
    setIsReadingAloud(true);
    window.speechSynthesis.speak(utterance);
  };

  const themeStyles: Record<
    ReaderTheme,
    {
      pageBg: string;
      cardBg: string;
      textPrimary: string;
      textSecondary: string;
      border: string;
      accentBg: string;
    }
  > = {
    NIGHT_DARK: {
      pageBg: 'bg-[#121022]',
      cardBg: 'bg-[#1C1933]',
      textPrimary: 'text-[#F2F0FF]',
      textSecondary: 'text-[#9A96B8]',
      border: 'border-[#2C2850]',
      accentBg: 'bg-[#252142]',
    },
    WARM_SEPIA: {
      pageBg: 'bg-[#F4ECD8]',
      cardBg: 'bg-[#FAF4E4]',
      textPrimary: 'text-[#2C221E]',
      textSecondary: 'text-[#6E5A4F]',
      border: 'border-[#D8CBB3]',
      accentBg: 'bg-[#EFE4CA]',
    },
    DAYLIGHT_WHITE: {
      pageBg: 'bg-[#F6F5F9]',
      cardBg: 'bg-white',
      textPrimary: 'text-[#1B1830]',
      textSecondary: 'text-[#6A6784]',
      border: 'border-[#E4E1EE]',
      accentBg: 'bg-[#ECEAF3]',
    },
  };

  const currentTheme = themeStyles[readerTheme];
  const fontClass =
    readerFont === 'SERIF'
      ? 'font-serif'
      : readerFont === 'MONO'
      ? 'font-mono'
      : 'font-sans';

  return (
    <div className="space-y-4">
      {/* Top Library Navigation Bar — 100% Solid Opaque */}
      <div className="bg-[#1C1933] border border-[#2C2850] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setViewMode('BOOKSHELF_19')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
              viewMode === 'BOOKSHELF_19'
                ? 'bg-[#6D4AFF] text-white'
                : 'bg-[#121022] text-[#F2F0FF] border border-[#2C2850] hover:border-[#9A82FF]'
            }`}
          >
            <Library className="w-4 h-4" />
            <span>19 Library Bookshelf ({totalLibraryChapters} Ch)</span>
          </button>

          <button
            onClick={() => setViewMode('EPUB_BOOK_READER')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
              viewMode === 'EPUB_BOOK_READER'
                ? 'bg-[#6D4AFF] text-white'
                : 'bg-[#121022] text-[#F2F0FF] border border-[#2C2850] hover:border-[#9A82FF]'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>ePub Book Reader</span>
          </button>

          <button
            onClick={() => setViewMode('MEDIA_GALLERY')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
              viewMode === 'MEDIA_GALLERY'
                ? 'bg-[#6D4AFF] text-white'
                : 'bg-[#121022] text-[#F2F0FF] border border-[#2C2850] hover:border-[#9A82FF]'
            }`}
          >
            <Video className="w-4 h-4 text-[#6EE7B0]" />
            <span>
              Book Videos & Figures ({totalLibraryVideos} Videos • {totalLibraryImages} Figures)
            </span>
          </button>

          <button
            onClick={() => setViewMode('SYLLABUS_READER')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
              viewMode === 'SYLLABUS_READER'
                ? 'bg-[#6D4AFF] text-white'
                : 'bg-[#121022] text-[#F2F0FF] border border-[#2C2850] hover:border-[#9A82FF]'
            }`}
          >
            <BookMarked className="w-4 h-4" />
            <span>228-Lesson Study Guide</span>
          </button>

          <button
            onClick={() => setViewMode('STATUTES')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
              viewMode === 'STATUTES'
                ? 'bg-[#6D4AFF] text-white'
                : 'bg-[#121022] text-[#F2F0FF] border border-[#2C2850] hover:border-[#9A82FF]'
            }`}
          >
            <Scale className="w-4 h-4" />
            <span>SA Statutes (15 Acts)</span>
          </button>
        </div>

        {/* Active Book Selector Dropdown */}
        <div className="flex items-center gap-2 w-full sm:w-auto justify-end min-w-0">
          <select
            value={selectedBookId}
            onChange={(e) => handleOpenBookInReader(e.target.value, 0)}
            aria-label="Select Library eBook"
            className="bg-[#121022] border border-[#2C2850] rounded-xl px-3 py-2 text-xs font-bold text-[#F2F0FF] focus:outline-none focus:border-[#9A82FF] w-full sm:w-72 truncate"
          >
            {COMPLETE_19_LIBRARY_BOOKS_VAULT.map((b, idx) => (
              <option key={b.bookId} value={b.bookId}>
                Book {idx + 1} ({b.primaryModuleId}): {b.title} ({b.totalChapters} Ch)
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* =====================================================================
          VIEW 1: ALL 19 EBOOKS LIBRARY BOOKSHELF
         ===================================================================== */}
      {viewMode === 'BOOKSHELF_19' && (
        <div className="space-y-4">
          <div className="bg-[#1C1933] border border-[#2C2850] rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1 max-w-3xl">
              <div className="text-xs font-mono font-bold uppercase tracking-wider text-[#9A82FF]">
                COMPLETE BUSINESS EBOOK LIBRARY VAULT (G:\My Drive\02_library\ebooks\business)
              </div>
              <h2 className="text-xl font-extrabold text-white">
                All 19 Full Textbooks Integrated Across Your 10 NQF Level 5 Modules
              </h2>
              <p className="text-xs text-[#9A96B8]">
                Includes all {totalLibraryChapters} extracted chapters, {totalLibraryImages} visual
                figures/diagrams, and {totalLibraryLinks} embedded links ({totalLibraryVideos}{' '}
                video lectures & multimedia resources). Click any volume below to read it inside the
                in-app ePub reader.
              </p>
            </div>

            {/* Filter by Module */}
            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto min-w-0">
              <span className="text-xs font-bold text-[#9A96B8] shrink-0">Filter by Module:</span>
              <select
                value={moduleFilter}
                onChange={(e) => setModuleFilter(e.target.value)}
                aria-label="Filter Books by Module"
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
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {visibleBooks.map((book, idx) => (
              <div
                key={book.bookId}
                onClick={() => handleOpenBookInReader(book.bookId, 0)}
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
                      <p className="text-[10px] font-mono text-[#9A96B8] truncate">
                        File: {book.filename}
                      </p>
                    </div>
                  </div>

                  {/* Stats Pills */}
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
                    <span>Open ePub →</span>
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =====================================================================
          VIEW 2: IN-APP EPUB BOOK READER FOR ALL 19 EBOOKS (WITH IMAGES & VIDEOS)
         ===================================================================== */}
      {viewMode === 'EPUB_BOOK_READER' && (
        <div
          className={`${currentTheme.pageBg} ${currentTheme.textPrimary} border ${currentTheme.border} rounded-2xl overflow-hidden shadow-2xl`}
        >
          {/* Reader Top Control Bar — 100% Solid Opaque */}
          <div className="bg-[#1C1933] border-b border-[#2C2850] p-3.5 flex flex-wrap items-center justify-between gap-3 text-[#F2F0FF]">
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setTocOpen((prev) => !prev)}
                className="px-3 py-2 rounded-xl bg-[#121022] border border-[#2C2850] hover:border-[#9A82FF] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <List className="w-4 h-4 text-[#9A82FF]" />
                <span>Table of Contents ({currentBook.chapters.length} Ch)</span>
              </button>

              <button
                onClick={() => setViewMode('BOOKSHELF_19')}
                className="px-3 py-2 rounded-xl bg-[#121022] border border-[#2C2850] hover:border-[#9A82FF] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>All 19 Books</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={handleToggleReadBookChapterAloud}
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
                    <span>Read Chapter Aloud</span>
                  </>
                )}
              </button>

              {/* Theme Switcher */}
              <div className="flex items-center bg-[#121022] border border-[#2C2850] rounded-xl p-1 gap-1">
                <button
                  onClick={() => setReaderTheme('NIGHT_DARK')}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer ${
                    readerTheme === 'NIGHT_DARK'
                      ? 'bg-[#6D4AFF] text-white'
                      : 'text-[#9A96B8] hover:text-white'
                  }`}
                >
                  <Moon className="w-3 h-3" />
                  <span>Night</span>
                </button>
                <button
                  onClick={() => setReaderTheme('WARM_SEPIA')}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                    readerTheme === 'WARM_SEPIA'
                      ? 'bg-[#DEC69A] text-[#2C221E]'
                      : 'text-[#9A96B8] hover:text-white'
                  }`}
                >
                  Sepia
                </button>
                <button
                  onClick={() => setReaderTheme('DAYLIGHT_WHITE')}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer ${
                    readerTheme === 'DAYLIGHT_WHITE'
                      ? 'bg-white text-[#1B1830]'
                      : 'text-[#9A96B8] hover:text-white'
                  }`}
                >
                  <Sun className="w-3 h-3" />
                  <span>Daylight</span>
                </button>
              </div>

              {/* Font Family */}
              <div className="hidden md:flex items-center bg-[#121022] border border-[#2C2850] rounded-xl p-1 gap-1">
                {(['SERIF', 'SANS', 'MONO'] as ReaderFont[]).map((f) => (
                  <button
                    key={f}
                    onClick={() => setReaderFont(f)}
                    className={`px-2 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                      readerFont === f
                        ? 'bg-[#6D4AFF] text-white'
                        : 'text-[#9A96B8] hover:text-white'
                    }`}
                  >
                    {f === 'SERIF' ? 'Serif' : f === 'SANS' ? 'Sans' : 'Mono'}
                  </button>
                ))}
              </div>

              {/* Font Size */}
              <div className="flex items-center bg-[#121022] border border-[#2C2850] rounded-xl p-1 gap-1">
                <button
                  onClick={() => setFontSizePx((s) => Math.max(14, s - 1))}
                  className="px-2 py-1 rounded text-xs font-bold text-[#9A96B8] hover:text-white cursor-pointer"
                >
                  A-
                </button>
                <span className="text-[11px] font-mono px-1">{fontSizePx}px</span>
                <button
                  onClick={() => setFontSizePx((s) => Math.min(24, s + 1))}
                  className="px-2 py-1 rounded text-xs font-bold text-[#9A96B8] hover:text-white cursor-pointer"
                >
                  A+
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left TOC Sidebar */}
            <div
              className={`${
                tocOpen ? 'block' : 'hidden lg:block'
              } lg:col-span-4 border-b lg:border-b-0 lg:border-r ${currentTheme.border} ${
                currentTheme.cardBg
              } p-4 space-y-3 max-h-[900px] overflow-y-auto`}
            >
              <div className="flex items-start gap-3">
                {currentBook.coverImageUrl && (
                  <img
                    src={currentBook.coverImageUrl}
                    alt={currentBook.title}
                    className="w-14 h-20 object-cover rounded-lg border border-[#2C2850] shrink-0"
                  />
                )}
                <div className="space-y-0.5 min-w-0">
                  <div className="text-[10px] font-mono font-bold uppercase text-[#6D4AFF]">
                    MODULES: {currentBook.relatedModuleIds.join(', ')}
                  </div>
                  <h3 className="text-sm font-extrabold leading-snug">{currentBook.title}</h3>
                  <p className={`text-xs ${currentTheme.textSecondary} truncate`}>
                    {currentBook.authors}
                  </p>
                </div>
              </div>

              {/* Search inside book */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#9A96B8] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search chapters & text in this book..."
                  className={`w-full pl-8 pr-3 py-2 rounded-xl text-xs border ${currentTheme.border} ${currentTheme.pageBg} ${currentTheme.textPrimary} focus:outline-none`}
                />
              </div>

              <div className="space-y-1.5">
                {filteredBookChapters.map((ch) => {
                  const realIdx = currentBook.chapters.findIndex(
                    (c) =>
                      c.chapterNumber === ch.chapterNumber && c.title === ch.title
                  );
                  const isCurrent = realIdx === safeBookChapIdx;
                  const bKey = `${currentBook.bookId}_${ch.chapterNumber}`;
                  return (
                    <button
                      key={bKey}
                      onClick={() => {
                        setSelectedBookChapIdx(realIdx >= 0 ? realIdx : 0);
                        setTocOpen(false);
                      }}
                      className={`w-full text-left p-2.5 rounded-xl border text-xs transition flex items-start justify-between gap-2 cursor-pointer ${
                        isCurrent
                          ? 'bg-[#6D4AFF] text-white border-[#9A82FF] font-bold shadow'
                          : `${currentTheme.pageBg} ${currentTheme.border} ${currentTheme.textPrimary} hover:border-[#6D4AFF]`
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="font-mono text-[10px] opacity-80">
                          Chapter {ch.chapterNumber} • {ch.images.length} Fig • {ch.links.length}{' '}
                          Links
                        </div>
                        <div className="leading-snug mt-0.5">{ch.title}</div>
                      </div>
                      {bookmarks[bKey] && (
                        <BookMarked className="w-3.5 h-3.5 shrink-0 text-amber-400 mt-0.5" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right Book Page Reader */}
            <div className="lg:col-span-8 p-5 sm:p-8 lg:p-10 space-y-6 max-w-4xl mx-auto w-full">
              {/* Chapter Running Header */}
              <div
                className={`flex flex-wrap items-center justify-between gap-2 pb-4 border-b ${currentTheme.border}`}
              >
                <div>
                  <span className="text-xs font-mono font-bold uppercase text-[#6D4AFF]">
                    {currentBook.title} • CHAPTER {activeBookChapter.chapterNumber} OF{' '}
                    {currentBook.chapters.length}
                  </span>
                  <div className={`text-xs ${currentTheme.textSecondary}`}>
                    File: {currentBook.filename} • Modules:{' '}
                    {currentBook.relatedModuleIds.join(', ')}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      const bKey = `${currentBook.bookId}_${activeBookChapter.chapterNumber}`;
                      setBookmarks((prev) => ({ ...prev, [bKey]: !prev[bKey] }));
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${currentTheme.border} flex items-center gap-1.5 cursor-pointer`}
                  >
                    <BookMarked className="w-3.5 h-3.5 text-[#6D4AFF]" />
                    <span>
                      {bookmarks[`${currentBook.bookId}_${activeBookChapter.chapterNumber}`]
                        ? 'Bookmarked ✓'
                        : 'Bookmark'}
                    </span>
                  </button>

                  <button
                    onClick={() => {
                      const mod =
                        EXPANDED_228_NQF5_CATALOGUE.find(
                          (m) => m.moduleId === currentBook.primaryModuleId
                        ) || EXPANDED_228_NQF5_CATALOGUE[0];
                      onOpenLessonInClassroom(mod.moduleId, mod.units[0].unitId);
                    }}
                    className="px-3.5 py-1.5 rounded-xl bg-[#6D4AFF] hover:bg-[#7E5FFF] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <GraduationCap className="w-3.5 h-3.5" />
                    <span>Open Module {currentBook.primaryModuleId} Classroom →</span>
                  </button>
                </div>
              </div>

              {/* Chapter Content Body */}
              <div className={`space-y-6 ${fontClass}`} style={{ fontSize: `${fontSizePx}px` }}>
                <h1 className="text-2xl sm:text-3xl font-extrabold leading-tight">
                  {activeBookChapter.title}
                </h1>

                {/* Chapter Sub-Topics / Outline */}
                {activeBookChapter.subHeadings.length > 0 && (
                  <div
                    className={`p-5 rounded-2xl border ${currentTheme.border} ${currentTheme.accentBg} space-y-2`}
                  >
                    <div className="text-xs font-mono font-bold uppercase tracking-wider text-[#6D4AFF]">
                      CHAPTER SECTIONS & TOPICS COVERED
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs sm:text-sm">
                      {activeBookChapter.subHeadings.map((sh, i) => (
                        <div key={i} className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[#1B7F43] shrink-0 mt-0.5" />
                          <span>{sh}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Embedded Visual Figures & Diagrams from this Chapter */}
                {(activeBookChapter.images.length > 0 ||
                  currentBook.galleryImages.length > 0) && (
                  <div
                    className={`p-5 rounded-2xl border ${currentTheme.border} ${currentTheme.cardBg} space-y-4`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="text-xs font-mono font-bold uppercase text-[#6D4AFF] flex items-center gap-1.5">
                        <ImageIcon className="w-4 h-4" />
                        <span>TEXTBOOK VISUAL FIGURES, TABLES & DIAGRAMS</span>
                      </div>
                      <span className="text-xs font-mono opacity-75">
                        Extracted from {currentBook.filename}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {(activeBookChapter.images.length > 0
                        ? activeBookChapter.images
                        : currentBook.galleryImages.slice(0, 2)
                      ).map((img, idx) => (
                        <div
                          key={idx}
                          className={`rounded-xl border ${currentTheme.border} ${currentTheme.pageBg} overflow-hidden flex flex-col justify-between`}
                        >
                          <img
                            src={img.url}
                            alt={img.caption}
                            className="w-full max-h-80 object-contain bg-white p-2"
                          />
                          <div className="p-2.5 text-xs font-sans font-semibold border-t border-current/10">
                            {img.caption}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Chapter Text Paragraphs */}
                <div
                  className={`p-6 rounded-2xl border ${currentTheme.border} ${currentTheme.cardBg} space-y-4 leading-relaxed`}
                >
                  <div className="text-xs font-mono font-bold uppercase text-[#6D4AFF]">
                    COMPLETE CHAPTER TEXT & EXPLANATIONS
                  </div>
                  {activeBookChapter.contentParagraphs.length > 0 ? (
                    activeBookChapter.contentParagraphs.map((para, pIdx) => (
                      <p key={pIdx} className="leading-relaxed">
                        {para}
                      </p>
                    ))
                  ) : (
                    <p>
                      This section introduces the structure and visual figures for{' '}
                      {activeBookChapter.title}. Use the Next Chapter button below or the Table of
                      Contents on the left to navigate through every section of{' '}
                      {currentBook.title}.
                    </p>
                  )}
                </div>

                {/* Chapter Video Links & Interactive Web Resources */}
                {(activeBookChapter.links.length > 0 || currentBook.videoLinks.length > 0) && (
                  <div
                    className={`p-5 rounded-2xl border ${currentTheme.border} ${currentTheme.cardBg} space-y-4 font-sans`}
                  >
                    <div className="text-xs font-mono font-bold uppercase text-[#6D4AFF] flex items-center gap-1.5">
                      <Video className="w-4 h-4" />
                      <span>
                        EMBEDDED VIDEO LECTURES & MULTIMEDIA LINKS IN THIS BOOK (
                        {activeBookChapter.links.length || currentBook.videoLinks.length})
                      </span>
                    </div>

                    {activeVideoEmbedUrl && (
                      <div className="rounded-2xl overflow-hidden border border-[#6D4AFF] bg-black aspect-video w-full">
                        <iframe
                          src={activeVideoEmbedUrl}
                          title="Embedded Textbook Video"
                          className="w-full h-full"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {(activeBookChapter.links.length > 0
                        ? activeBookChapter.links
                        : currentBook.videoLinks.slice(0, 8)
                      ).map((lnk, lIdx) => (
                        <div
                          key={lIdx}
                          className={`p-3 rounded-xl border ${currentTheme.border} ${currentTheme.pageBg} flex flex-col justify-between gap-2`}
                        >
                          <div className="space-y-1">
                            <div className="flex items-center gap-1.5">
                              <span
                                className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                                  lnk.isVideo
                                    ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                                    : 'bg-[#6D4AFF]/20 text-[#6D4AFF]'
                                }`}
                              >
                                {lnk.isVideo ? 'VIDEO LECTURE' : 'BOOK RESOURCE'}
                              </span>
                            </div>
                            <div className="text-xs font-bold line-clamp-2">
                              {lnk.contextTitle}
                            </div>
                            <div className="text-[11px] font-mono opacity-75 truncate">
                              {lnk.url}
                            </div>
                          </div>

                          <div className="flex items-center gap-2 pt-1">
                            {lnk.embedUrl && (
                              <button
                                onClick={() =>
                                  setActiveVideoEmbedUrl(
                                    activeVideoEmbedUrl === lnk.embedUrl ? null : lnk.embedUrl
                                  )
                                }
                                className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                              >
                                <PlayCircle className="w-3.5 h-3.5" />
                                <span>
                                  {activeVideoEmbedUrl === lnk.embedUrl
                                    ? 'Hide Player'
                                    : 'Watch In-App'}
                                </span>
                              </button>
                            )}
                            <a
                              href={lnk.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-2.5 py-1 rounded-lg bg-[#6D4AFF] hover:bg-[#7E5FFF] text-white text-[11px] font-bold flex items-center gap-1"
                            >
                              <ExternalLink className="w-3 h-3" />
                              <span>Open Link</span>
                            </a>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Bottom ePub Pagination Footer */}
              <div
                className={`pt-6 border-t ${currentTheme.border} flex flex-wrap items-center justify-between gap-3`}
              >
                <button
                  disabled={safeBookChapIdx <= 0}
                  onClick={() => setSelectedBookChapIdx((i) => Math.max(0, i - 1))}
                  className={`px-4 py-2.5 rounded-xl border ${currentTheme.border} font-bold text-xs flex items-center gap-2 cursor-pointer disabled:opacity-40`}
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Previous Chapter</span>
                </button>

                <span className="text-xs font-mono">
                  Chapter {safeBookChapIdx + 1} of {currentBook.chapters.length} in{' '}
                  {currentBook.title}
                </span>

                <button
                  disabled={safeBookChapIdx >= currentBook.chapters.length - 1}
                  onClick={() =>
                    setSelectedBookChapIdx((i) =>
                      Math.min(currentBook.chapters.length - 1, i + 1)
                    )
                  }
                  className="px-5 py-2.5 rounded-xl bg-[#6D4AFF] hover:bg-[#7E5FFF] text-white font-bold text-xs flex items-center gap-2 cursor-pointer disabled:opacity-40"
                >
                  <span>Next Chapter</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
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

          {activeVideoEmbedUrl && (
            <div className="bg-[#1C1933] border border-[#6D4AFF] rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-[#9A82FF]">
                  IN-APP TEXTBOOK VIDEO LECTURE PLAYER
                </span>
                <button
                  onClick={() => setActiveVideoEmbedUrl(null)}
                  className="px-3 py-1 rounded-lg bg-rose-600 text-white text-xs font-bold cursor-pointer"
                >
                  Close Video Player
                </button>
              </div>
              <div className="aspect-video w-full max-w-3xl mx-auto rounded-xl overflow-hidden bg-black">
                <iframe
                  src={activeVideoEmbedUrl}
                  title="In-App Video Player"
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            </div>
          )}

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

              {/* Book Figures Gallery */}
              {book.galleryImages.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-mono font-bold text-[#6EE7B0]">
                    VISUAL FIGURES & DIAGRAMS ({book.galleryImages.length})
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2.5">
                    {book.galleryImages.slice(0, 12).map((img, i) => (
                      <div
                        key={i}
                        onClick={() => handleOpenBookInReader(book.bookId, Math.min(i, book.chapters.length - 1))}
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

              {/* Book Video & Web Links */}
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
                            {lnk.embedUrl && (
                              <button
                                onClick={() => setActiveVideoEmbedUrl(lnk.embedUrl)}
                                className="px-2.5 py-1 rounded-lg bg-rose-600 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                              >
                                <PlayCircle className="w-3 h-3" />
                                <span>Watch In-App</span>
                              </button>
                            )}
                            <a
                              href={lnk.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-2.5 py-1 rounded-lg bg-[#6D4AFF] text-white text-[11px] font-bold flex items-center gap-1"
                            >
                              <ExternalLink className="w-3 h-3" />
                              <span>Open</span>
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
          VIEW 4: 228-LESSON SYLLABUS STUDY GUIDE READER
         ===================================================================== */}
      {viewMode === 'SYLLABUS_READER' && (
        <div className="bg-[#1C1933] border border-[#2C2850] rounded-2xl p-6 space-y-5 text-[#F2F0FF]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2C2850] pb-4">
            <div>
              <div className="text-xs font-mono font-bold uppercase text-[#9A82FF]">
                228-LESSON NQF LEVEL 5 STUDY GUIDE READER
              </div>
              <h2 className="text-xl font-extrabold text-white mt-1">
                {currentModule.code}: {activeUnitSummary.unitNumber} — {activeUnitSummary.title}
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <select
                value={selectedModuleId}
                onChange={(e) => {
                  setSelectedModuleId(e.target.value);
                  setSelectedChapterIdx(0);
                }}
                aria-label="Select Module for Syllabus Reader"
                className="bg-[#121022] border border-[#2C2850] rounded-xl px-3 py-2 text-xs font-bold text-white"
              >
                {EXPANDED_228_NQF5_CATALOGUE.map((m) => (
                  <option key={m.moduleId} value={m.moduleId}>
                    M{m.moduleNumber} ({m.code}): {m.title}
                  </option>
                ))}
              </select>

              <button
                onClick={() =>
                  onOpenLessonInClassroom(currentModule.moduleId, activeUnitSummary.unitId)
                }
                className="px-3.5 py-2 rounded-xl bg-[#6D4AFF] text-white text-xs font-bold cursor-pointer"
              >
                Open in Classroom →
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {fullUnit.textbookBlueprint.map((sec, idx) => (
              <div
                key={idx}
                className="p-5 rounded-2xl bg-[#121022] border border-[#2C2850] space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-white">{sec.heading}</h3>
                  <span className="text-xs font-mono text-[#9A82FF]">{sec.textbookCitation}</span>
                </div>
                <p className="text-xs sm:text-sm text-[#F2F0FF] leading-relaxed">
                  {sec.corePrinciple}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =====================================================================
          VIEW 5: SA STATUTORY COMPENDIUM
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
