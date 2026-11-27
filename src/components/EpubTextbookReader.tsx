import React, { useState, useEffect, useRef } from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  List,
  Search,
  Volume2,
  Square,
  BookMarked,
  CheckCircle2,
  GraduationCap,
  Scale,
  Video,
  Image as ImageIcon,
  ExternalLink,
  Library,
  PlayCircle,
  Highlighter,
  StickyNote,
  Download,
  Upload,
  Trash2,
  X,
} from 'lucide-react';
import { EXPANDED_228_NQF5_CATALOGUE } from '../data/expanded220Curriculum';
import { SA_STATUTORY_CANON } from '../data/statutesAndTextbooks';
import {
  COMPLETE_19_LIBRARY_BOOKS_VAULT,
  ExtractedLibraryBook,
  ExtractedBookChapter,
} from '../data/complete19BooksVault';

type ReaderTheme = 'NIGHT_DARK' | 'AMOLED_BLACK' | 'WARM_SEPIA' | 'DAYLIGHT_WHITE';
type ReaderFont = 'SERIF' | 'SANS' | 'MONO';
type HighlightColor = 'YELLOW' | 'EMERALD' | 'VIOLET' | 'ROSE';

interface ReaderHighlightItem {
  id: string;
  bookId: string;
  chapterNumber: string;
  paragraphIndex: number;
  snippet: string;
  color: HighlightColor;
  note: string;
}

const STORAGE_KEY_EPUB_HIGHLIGHTS = 'locus_epub_highlights_v5';
const STORAGE_KEY_EPUB_BOOKMARKS = 'locus_epub_bookmarks_v5';

interface EpubTextbookReaderProps {
  initialModuleId?: string;
  initialBookId?: string;
  initialChapterIdx?: number;
  onOpenLessonInClassroom: (moduleId: string, unitId: string) => void;
}

export const EpubTextbookReader: React.FC<EpubTextbookReaderProps> = ({
  initialModuleId = 'M01',
  initialBookId,
  initialChapterIdx,
  onOpenLessonInClassroom,
}) => {
  const [viewMode, setViewMode] = useState<
    'EPUB_BOOK_READER' | 'BOOKSHELF_19' | 'MEDIA_GALLERY' | 'STATUTES'
  >('EPUB_BOOK_READER');

  const [customUploadedBooks, setCustomUploadedBooks] = useState<ExtractedLibraryBook[]>([]);
  const allAvailableBooks = [...customUploadedBooks, ...COMPLETE_19_LIBRARY_BOOKS_VAULT];

  const [moduleFilter, setModuleFilter] = useState<string>('ALL');
  const [selectedBookId, setSelectedBookId] = useState<string>(() => {
    if (initialBookId) return initialBookId;
    const match = COMPLETE_19_LIBRARY_BOOKS_VAULT.find(
      (b) => b.primaryModuleId === initialModuleId || b.relatedModuleIds.includes(initialModuleId)
    );
    return match?.bookId || COMPLETE_19_LIBRARY_BOOKS_VAULT[0].bookId;
  });

  // Default to first substantive chapter (skip Preface if Chapter 2 is Chapter 1)
  const [selectedBookChapIdx, setSelectedBookChapIdx] = useState<number>(() => {
    if (initialChapterIdx !== undefined) return initialChapterIdx;
    return 1;
  });

  const [tocModalOpen, setTocModalOpen] = useState<boolean>(false);
  const [notesModalOpen, setNotesModalOpen] = useState<boolean>(false);
  const [searchModalOpen, setSearchModalOpen] = useState<boolean>(false);
  const [readerTheme, setReaderTheme] = useState<ReaderTheme>('NIGHT_DARK');
  const [readerFont, setReaderFont] = useState<ReaderFont>('SERIF');
  const [fontSizePx, setFontSizePx] = useState<number>(19);
  const [activeHighlightColor, setActiveHighlightColor] = useState<HighlightColor>('YELLOW');
  const [activeNoteInputPara, setActiveNoteInputPara] = useState<number | null>(null);
  const [noteDraftText, setNoteDraftText] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isReadingAloud, setIsReadingAloud] = useState<boolean>(false);
  const [readingParaIdx, setReadingParaIdx] = useState<number | null>(null);
  const [activeVideoEmbedUrl, setActiveVideoEmbedUrl] = useState<string | null>(null);
  const [zoomedFigure, setZoomedFigure] = useState<{ url: string; caption: string } | null>(null);

  const readerTopRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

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

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_EPUB_BOOKMARKS, JSON.stringify(bookmarks));
  }, [bookmarks]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_EPUB_HIGHLIGHTS, JSON.stringify(highlights));
  }, [highlights]);

  // Whenever initialModuleId or initialBookId changes from parent, jump directly to that book & chapter
  useEffect(() => {
    if (initialBookId) {
      setSelectedBookId(initialBookId);
      setSelectedBookChapIdx(initialChapterIdx !== undefined ? initialChapterIdx : 0);
      setViewMode('EPUB_BOOK_READER');
      return;
    }
    const matchingBook = allAvailableBooks.find(
      (b) =>
        b.primaryModuleId === initialModuleId || b.relatedModuleIds.includes(initialModuleId)
    );
    if (matchingBook) {
      setSelectedBookId(matchingBook.bookId);
      setSelectedBookChapIdx(
        initialChapterIdx !== undefined
          ? initialChapterIdx
          : matchingBook.chapters.length > 1
          ? 1
          : 0
      );
      setViewMode('EPUB_BOOK_READER');
    }
  }, [initialModuleId, initialBookId, initialChapterIdx]);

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
    Math.max(0, selectedBookChapIdx),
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

  const allChapterParas =
    activeBookChapter.contentParagraphs.length > 0
      ? activeBookChapter.contentParagraphs
      : [
          `This section covers ${activeBookChapter.title} in ${currentBook.title}. Select any chapter from the Chapter Picker above or click Next Chapter below to read the full text.`,
        ];

  const handleSelectChapter = (chapIdx: number) => {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    setIsReadingAloud(false);
    setReadingParaIdx(null);
    setSelectedBookChapIdx(chapIdx);
    setTocModalOpen(false);
    setSearchModalOpen(false);
    // Scroll immediately to the top of the ePub chapter so the user sees the new chapter!
    setTimeout(() => {
      if (readerTopRef.current) {
        readerTopRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }, 30);
  };

  const handleSelectBook = (bookId: string, chapIdx?: number) => {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    setIsReadingAloud(false);
    setReadingParaIdx(null);
    setSelectedBookId(bookId);
    const targetBook = allAvailableBooks.find((b) => b.bookId === bookId) || allAvailableBooks[0];
    const defaultChap = chapIdx !== undefined ? chapIdx : targetBook.chapters.length > 1 ? 1 : 0;
    setSelectedBookChapIdx(defaultChap);
    setViewMode('EPUB_BOOK_READER');
    setTocModalOpen(false);
    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 30);
  };

  // Keyboard Left/Right Arrow support for Previous/Next Chapter
  useEffect(() => {
    if (viewMode !== 'EPUB_BOOK_READER') return;
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowRight' && safeBookChapIdx < currentBook.chapters.length - 1) {
        handleSelectChapter(safeBookChapIdx + 1);
      } else if (e.key === 'ArrowLeft' && safeBookChapIdx > 0) {
        handleSelectChapter(safeBookChapIdx - 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // Read-Aloud Audio Narrator
  const speakParagraphAt = (pIdx: number) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    if (pIdx >= allChapterParas.length) {
      setIsReadingAloud(false);
      setReadingParaIdx(null);
      return;
    }
    setReadingParaIdx(pIdx);
    const utterance = new SpeechSynthesisUtterance(allChapterParas[pIdx]);
    utterance.rate = 1.05;
    utterance.onend = () => speakParagraphAt(pIdx + 1);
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
    speakParagraphAt(0);
  };

  const handleToggleHighlight = (pIdx: number, text: string) => {
    const existing = highlights.find(
      (h) =>
        h.bookId === currentBook.bookId &&
        h.chapterNumber === activeBookChapter.chapterNumber &&
        h.paragraphIndex === pIdx
    );
    if (existing) {
      setHighlights((prev) => prev.filter((h) => h.id !== existing.id));
    } else {
      setHighlights((prev) => [
        {
          id: `HL_${currentBook.bookId}_${activeBookChapter.chapterNumber}_${pIdx}_${Date.now()}`,
          bookId: currentBook.bookId,
          chapterNumber: activeBookChapter.chapterNumber,
          paragraphIndex: pIdx,
          snippet: text.slice(0, 220),
          color: activeHighlightColor,
          note: '',
        },
        ...prev,
      ]);
    }
  };

  const handleSaveNote = (pIdx: number, text: string) => {
    if (!noteDraftText.trim()) {
      setActiveNoteInputPara(null);
      return;
    }
    const existing = highlights.find(
      (h) =>
        h.bookId === currentBook.bookId &&
        h.chapterNumber === activeBookChapter.chapterNumber &&
        h.paragraphIndex === pIdx
    );
    if (existing) {
      setHighlights((prev) =>
        prev.map((h) => (h.id === existing.id ? { ...h, note: noteDraftText.trim() } : h))
      );
    } else {
      setHighlights((prev) => [
        {
          id: `HL_${currentBook.bookId}_${activeBookChapter.chapterNumber}_${pIdx}_${Date.now()}`,
          bookId: currentBook.bookId,
          chapterNumber: activeBookChapter.chapterNumber,
          paragraphIndex: pIdx,
          snippet: text.slice(0, 220),
          color: activeHighlightColor,
          note: noteDraftText.trim(),
        },
        ...prev,
      ]);
    }
    setNoteDraftText('');
    setActiveNoteInputPara(null);
  };

  const handleExportNotesMarkdown = () => {
    const bookHighlights = highlights.filter((h) => h.bookId === currentBook.bookId);
    const lines = [
      `# Study Notes & Highlights — ${currentBook.title}`,
      ...bookHighlights.map(
        (h, i) =>
          `## ${i + 1}. Chapter ${h.chapterNumber} (¶ ${h.paragraphIndex + 1})\n> "${
            h.snippet
          }..."\n${h.note ? `\n**Note:** ${h.note}\n` : ''}`
      ),
    ];
    const blob = new Blob([lines.join('\n\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${currentBook.bookId}_Notes.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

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
      authors: 'Imported Local eBook',
      publisher: 'Local Device',
      format: 'EPUB',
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
    setViewMode('EPUB_BOOK_READER');
  };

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
    AMOLED_BLACK: {
      pageBg: 'bg-black',
      cardBg: 'bg-[#0E0E14]',
      textPrimary: 'text-white',
      textSecondary: 'text-[#8E8E93]',
      border: 'border-[#262636]',
      accentBg: 'bg-[#181824]',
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

  const highlightColorStyles: Record<HighlightColor, string> = {
    YELLOW: 'bg-amber-400/20 border-l-4 border-amber-400',
    EMERALD: 'bg-emerald-400/20 border-l-4 border-emerald-400',
    VIOLET: 'bg-[#6D4AFF]/20 border-l-4 border-[#9A82FF]',
    ROSE: 'bg-rose-500/20 border-l-4 border-rose-400',
  };

  const currentTheme = themeStyles[readerTheme];
  const fontClass =
    readerFont === 'SERIF'
      ? 'font-serif'
      : readerFont === 'MONO'
      ? 'font-mono'
      : 'font-sans';

  const currentBookmarkKey = `${currentBook.bookId}_CH_${safeBookChapIdx}`;
  const isChapterBookmarked = Boolean(bookmarks[currentBookmarkKey]);

  return (
    <div ref={readerTopRef} className="space-y-4">
      <input
        ref={fileInputRef}
        type="file"
        accept=".epub,.html,.xhtml,.txt,.md"
        onChange={handleUploadCustomFile}
        className="hidden"
      />

      {/* Figure Zoom Lightbox */}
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
                className="p-2 rounded-xl bg-[#121022] text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <img
              src={zoomedFigure.url}
              alt={zoomedFigure.caption}
              className="w-full max-h-[78vh] object-contain bg-white rounded-xl p-2"
            />
          </div>
        </div>
      )}

      {/* FULL-SCREEN SCROLLABLE TABLE OF CONTENTS MODAL (SO YOU CAN ALWAYS PICK ANY CHAPTER EASILY) */}
      {tocModalOpen && (
        <div
          onClick={() => setTocModalOpen(false)}
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-3 sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#1C1933] border border-[#2C2850] rounded-3xl max-w-2xl w-full max-h-[88vh] flex flex-col overflow-hidden shadow-2xl text-[#F2F0FF]"
          >
            <div className="p-5 border-b border-[#2C2850] flex items-center justify-between gap-3 shrink-0">
              <div>
                <div className="text-xs font-mono font-bold uppercase text-[#9A82FF]">
                  SELECT CHAPTER TO OPEN ({currentBook.chapters.length} CHAPTERS)
                </div>
                <h3 className="text-lg font-extrabold text-white mt-0.5">{currentBook.title}</h3>
              </div>
              <button
                onClick={() => setTocModalOpen(false)}
                className="p-2 rounded-xl bg-[#121022] border border-[#2C2850] text-white hover:border-[#9A82FF] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 overflow-y-auto space-y-2 flex-1">
              {currentBook.chapters.map((ch, idx) => {
                const isSelected = idx === safeBookChapIdx;
                return (
                  <button
                    key={idx}
                    onClick={() => handleSelectChapter(idx)}
                    className={`w-full text-left p-4 rounded-2xl border transition flex items-center justify-between gap-3 cursor-pointer ${
                      isSelected
                        ? 'bg-[#6D4AFF] text-white border-[#9A82FF] font-extrabold shadow-lg'
                        : 'bg-[#121022] border-[#2C2850] text-[#F2F0FF] hover:border-[#9A82FF]'
                    }`}
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="text-xs font-mono opacity-85">
                        Chapter {ch.chapterNumber} • {ch.contentParagraphs.length} Paragraphs •{' '}
                        {ch.images.length} Figures
                      </div>
                      <div className="text-sm sm:text-base font-bold leading-snug">{ch.title}</div>
                    </div>
                    <span className="px-3 py-1.5 rounded-xl bg-black/25 text-xs font-bold shrink-0">
                      {isSelected ? 'Reading Now' : 'Open →'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* FULL-BOOK SEARCH MODAL */}
      {searchModalOpen && (
        <div
          onClick={() => setSearchModalOpen(false)}
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-3 sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#1C1933] border border-[#2C2850] rounded-3xl max-w-2xl w-full max-h-[85vh] flex flex-col overflow-hidden shadow-2xl text-[#F2F0FF]"
          >
            <div className="p-5 border-b border-[#2C2850] flex items-center justify-between gap-3 shrink-0">
              <h3 className="text-base font-extrabold text-white">
                Search Inside {currentBook.title}
              </h3>
              <button
                onClick={() => setSearchModalOpen(false)}
                className="p-2 rounded-xl bg-[#121022] text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 border-b border-[#2C2850] shrink-0">
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Type any word, concept, or formula..."
                className="w-full bg-[#121022] border border-[#2C2850] rounded-2xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#9A82FF]"
              />
            </div>
            <div className="p-4 overflow-y-auto space-y-2 flex-1">
              {fullBookSearchResults.length === 0 ? (
                <p className="text-xs text-[#9A96B8]">
                  {searchQuery.trim()
                    ? 'No matching paragraphs found.'
                    : 'Enter a search term above to search all chapters.'}
                </p>
              ) : (
                fullBookSearchResults.slice(0, 50).map((res, i) => (
                  <button
                    key={i}
                    onClick={() => handleSelectChapter(res.cIdx)}
                    className="w-full text-left p-3.5 rounded-2xl bg-[#121022] border border-[#2C2850] hover:border-[#9A82FF] space-y-1 cursor-pointer"
                  >
                    <div className="text-xs font-mono font-bold text-[#9A82FF]">
                      Chapter {res.chNum}: {res.chTitle} (Paragraph {res.pIdx + 1})
                    </div>
                    <p className="text-xs text-[#F2F0FF] line-clamp-3">{res.p}</p>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* HIGHLIGHTS & STUDY NOTES MODAL */}
      {notesModalOpen && (
        <div
          onClick={() => setNotesModalOpen(false)}
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-3 sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#1C1933] border border-[#2C2850] rounded-3xl max-w-2xl w-full max-h-[85vh] flex flex-col overflow-hidden shadow-2xl text-[#F2F0FF]"
          >
            <div className="p-5 border-b border-[#2C2850] flex items-center justify-between gap-3 shrink-0">
              <h3 className="text-base font-extrabold text-white">
                Saved Highlights & Notes ({highlights.filter((h) => h.bookId === currentBook.bookId).length})
              </h3>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleExportNotesMarkdown}
                  className="px-3 py-1.5 rounded-xl bg-[#6D4AFF] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export .MD</span>
                </button>
                <button
                  onClick={() => setNotesModalOpen(false)}
                  className="p-2 rounded-xl bg-[#121022] text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="p-4 overflow-y-auto space-y-2.5 flex-1">
              {highlights.filter((h) => h.bookId === currentBook.bookId).length === 0 ? (
                <p className="text-xs text-[#9A96B8]">
                  No highlights or notes saved in this volume yet. Click "Highlight" or "Add Note" on
                  any paragraph while reading.
                </p>
              ) : (
                highlights
                  .filter((h) => h.bookId === currentBook.bookId)
                  .map((h) => (
                    <div
                      key={h.id}
                      className="p-4 rounded-2xl bg-[#121022] border border-[#2C2850] space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono font-bold text-[#9A82FF]">
                          Chapter {h.chapterNumber} • Paragraph {h.paragraphIndex + 1}
                        </span>
                        <button
                          onClick={() =>
                            setHighlights((prev) => prev.filter((item) => item.id !== h.id))
                          }
                          className="text-rose-400 hover:text-rose-300 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-xs italic text-[#F2F0FF]">"{h.snippet}..."</p>
                      {h.note && (
                        <div className="p-2.5 rounded-xl bg-[#1C1933] border border-[#9A82FF]/40 text-xs text-[#6EE7B0]">
                          <strong>Note:</strong> {h.note}
                        </div>
                      )}
                    </div>
                  ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* TOP MODE SWITCHER BAR (Clean, Simple, Uncluttered) */}
      <div className="bg-[#1C1933] border border-[#2C2850] rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setViewMode('EPUB_BOOK_READER')}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold flex items-center gap-2 transition cursor-pointer ${
              viewMode === 'EPUB_BOOK_READER'
                ? 'bg-[#6D4AFF] text-white shadow'
                : 'bg-[#121022] text-[#F2F0FF] border border-[#2C2850] hover:border-[#9A82FF]'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>ePub Book Reader</span>
          </button>

          <button
            onClick={() => setViewMode('BOOKSHELF_19')}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold flex items-center gap-2 transition cursor-pointer ${
              viewMode === 'BOOKSHELF_19'
                ? 'bg-[#6D4AFF] text-white shadow'
                : 'bg-[#121022] text-[#F2F0FF] border border-[#2C2850] hover:border-[#9A82FF]'
            }`}
          >
            <Library className="w-4 h-4" />
            <span>All 19 Books ({totalLibraryChapters} Chapters)</span>
          </button>

          <button
            onClick={() => setViewMode('MEDIA_GALLERY')}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold flex items-center gap-2 transition cursor-pointer ${
              viewMode === 'MEDIA_GALLERY'
                ? 'bg-[#6D4AFF] text-white shadow'
                : 'bg-[#121022] text-[#F2F0FF] border border-[#2C2850] hover:border-[#9A82FF]'
            }`}
          >
            <Video className="w-4 h-4 text-[#6EE7B0]" />
            <span>Videos ({totalLibraryVideos}) & Figures ({totalLibraryImages})</span>
          </button>

          <button
            onClick={() => setViewMode('STATUTES')}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold flex items-center gap-2 transition cursor-pointer ${
              viewMode === 'STATUTES'
                ? 'bg-[#6D4AFF] text-white shadow'
                : 'bg-[#121022] text-[#F2F0FF] border border-[#2C2850] hover:border-[#9A82FF]'
            }`}
          >
            <Scale className="w-4 h-4" />
            <span>SA Statutes (15 Acts)</span>
          </button>
        </div>

        <button
          onClick={() => fileInputRef.current?.click()}
          className="px-3.5 py-2.5 rounded-xl bg-[#121022] border border-[#2C2850] hover:border-[#6EE7B0] text-xs font-bold text-[#6EE7B0] flex items-center gap-1.5 cursor-pointer"
        >
          <Upload className="w-4 h-4" />
          <span>Open Local .ePub</span>
        </button>
      </div>

      {/* =====================================================================
          VIEW 1: CLEAN, DIRECT, FULL-SCROLL EPUB READER (ZERO TRAPPED MENUS!)
         ===================================================================== */}
      {viewMode === 'EPUB_BOOK_READER' && (
        <div
          className={`${currentTheme.pageBg} ${currentTheme.textPrimary} border ${currentTheme.border} rounded-3xl overflow-hidden shadow-2xl`}
        >
          {/* BAR 1: BOOK SELECTOR + DIRECT CHAPTER DROPDOWN + PREV/NEXT CHAPTER BUTTONS */}
          <div className="bg-[#1C1933] border-b border-[#2C2850] p-4 space-y-3 text-[#F2F0FF]">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">
              {/* 1. Select Book Dropdown */}
              <div className="lg:col-span-5">
                <label className="block text-[10px] font-mono uppercase text-[#9A82FF] font-bold mb-1">
                  1. Active Textbook Volume (19 Books)
                </label>
                <select
                  value={selectedBookId}
                  onChange={(e) => handleSelectBook(e.target.value)}
                  aria-label="Select Active Textbook"
                  className="w-full bg-[#121022] border border-[#2C2850] hover:border-[#9A82FF] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-bold text-white focus:outline-none focus:border-[#9A82FF] cursor-pointer"
                >
                  {allAvailableBooks.map((b, idx) => (
                    <option key={b.bookId} value={b.bookId}>
                      Book {idx + 1} ({b.primaryModuleId}): {b.title} ({b.chapters.length} Chapters)
                    </option>
                  ))}
                </select>
              </div>

              {/* 2. Select Chapter Dropdown (Instant 1-Click Jump to Any Chapter!) */}
              <div className="lg:col-span-5">
                <label className="block text-[10px] font-mono uppercase text-[#6EE7B0] font-bold mb-1">
                  2. Active Chapter (Tap to Jump Directly to Any Chapter)
                </label>
                <select
                  value={safeBookChapIdx}
                  onChange={(e) => handleSelectChapter(Number(e.target.value))}
                  aria-label="Select Active Chapter"
                  className="w-full bg-[#121022] border border-[#6D4AFF] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-bold text-white focus:outline-none focus:border-[#6EE7B0] cursor-pointer"
                >
                  {currentBook.chapters.map((ch, cIdx) => (
                    <option key={cIdx} value={cIdx}>
                      Ch {ch.chapterNumber}: {ch.title} ({ch.contentParagraphs.length} ¶)
                    </option>
                  ))}
                </select>
              </div>

              {/* 3. Full TOC Modal Button */}
              <div className="lg:col-span-2 flex flex-col justify-end">
                <span className="hidden lg:block text-[10px] font-mono uppercase text-transparent mb-1">
                  TOC
                </span>
                <button
                  onClick={() => setTocModalOpen(true)}
                  className="w-full py-2.5 px-3.5 rounded-xl bg-[#6D4AFF] hover:bg-[#7E5FFF] text-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer shadow"
                >
                  <List className="w-4 h-4" />
                  <span>All Chapters</span>
                </button>
              </div>
            </div>

            {/* BAR 2: READER TOOLS (Prev/Next Chapter, Audio Narrator, Theme, Font Size, Search, Notes) */}
            <div className="pt-2 border-t border-[#2C2850] flex flex-wrap items-center justify-between gap-2">
              {/* Prev / Next Chapter Buttons right at the top */}
              <div className="flex items-center gap-2">
                <button
                  disabled={safeBookChapIdx <= 0}
                  onClick={() => handleSelectChapter(Math.max(0, safeBookChapIdx - 1))}
                  className="px-3.5 py-2 rounded-xl bg-[#121022] border border-[#2C2850] hover:border-[#9A82FF] text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Prev Chapter</span>
                </button>

                <span className="px-3 py-1.5 rounded-xl bg-[#121022] border border-[#2C2850] text-xs font-mono font-bold text-[#9A82FF]">
                  Ch {safeBookChapIdx + 1} / {currentBook.chapters.length}
                </span>

                <button
                  disabled={safeBookChapIdx >= currentBook.chapters.length - 1}
                  onClick={() =>
                    handleSelectChapter(
                      Math.min(currentBook.chapters.length - 1, safeBookChapIdx + 1)
                    )
                  }
                  className="px-3.5 py-2 rounded-xl bg-[#6D4AFF] hover:bg-[#7E5FFF] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
                >
                  <span>Next Chapter</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {/* Audio, Search, Notes, Theme & Font Size */}
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  onClick={handleToggleReadAloud}
                  className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 border cursor-pointer ${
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

                <button
                  onClick={() => setSearchModalOpen(true)}
                  className="px-3 py-2 rounded-xl bg-[#121022] border border-[#2C2850] hover:border-[#9A82FF] text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer"
                >
                  <Search className="w-3.5 h-3.5 text-[#9A82FF]" />
                  <span>Search</span>
                </button>

                <button
                  onClick={() => setNotesModalOpen(true)}
                  className="px-3 py-2 rounded-xl bg-[#121022] border border-[#2C2850] hover:border-[#9A82FF] text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer"
                >
                  <Highlighter className="w-3.5 h-3.5 text-amber-400" />
                  <span>
                    Notes ({highlights.filter((h) => h.bookId === currentBook.bookId).length})
                  </span>
                </button>

                {/* Theme Switcher */}
                <div className="flex items-center bg-[#121022] border border-[#2C2850] rounded-xl p-1 gap-1">
                  {(
                    [
                      { id: 'NIGHT_DARK', label: 'Night' },
                      { id: 'WARM_SEPIA', label: 'Sepia' },
                      { id: 'DAYLIGHT_WHITE', label: 'Daylight' },
                    ] as { id: ReaderTheme; label: string }[]
                  ).map((th) => (
                    <button
                      key={th.id}
                      onClick={() => setReaderTheme(th.id)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                        readerTheme === th.id
                          ? 'bg-[#6D4AFF] text-white'
                          : 'text-[#9A96B8] hover:text-white'
                      }`}
                    >
                      {th.label}
                    </button>
                  ))}
                </div>

                {/* Font Size A- / A+ */}
                <div className="flex items-center bg-[#121022] border border-[#2C2850] rounded-xl p-1 gap-1">
                  <button
                    onClick={() => setFontSizePx((s) => Math.max(14, s - 1))}
                    className="px-2 py-1 text-xs font-bold text-[#9A96B8] hover:text-white cursor-pointer"
                  >
                    A-
                  </button>
                  <span className="text-[11px] font-mono px-1">{fontSizePx}px</span>
                  <button
                    onClick={() => setFontSizePx((s) => Math.min(26, s + 1))}
                    className="px-2 py-1 text-xs font-bold text-[#9A96B8] hover:text-white cursor-pointer"
                  >
                    A+
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* MAIN EPUB BOOK READING PAGE (Single Clean Column, Full Vertical Scroll, Zero Clipping) */}
          <div className="max-w-4xl mx-auto px-4 sm:px-8 lg:px-12 py-8 space-y-8">
            {/* Chapter Title Banner */}
            <div className={`pb-6 border-b ${currentTheme.border} space-y-3`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="px-3 py-1 rounded-lg bg-[#6D4AFF] text-white font-mono text-xs font-bold">
                  {currentBook.title} • CHAPTER {activeBookChapter.chapterNumber} OF{' '}
                  {currentBook.chapters.length}
                </span>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() =>
                      setBookmarks((prev) => ({
                        ...prev,
                        [currentBookmarkKey]: !prev[currentBookmarkKey],
                      }))
                    }
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${currentTheme.border} flex items-center gap-1.5 cursor-pointer`}
                  >
                    <BookMarked className="w-3.5 h-3.5 text-[#6D4AFF]" />
                    <span>{isChapterBookmarked ? 'Bookmarked ✓' : 'Bookmark Chapter'}</span>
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
                    <span>Module {currentBook.primaryModuleId} Classroom →</span>
                  </button>
                </div>
              </div>

              <h1 className="text-2xl sm:text-4xl font-extrabold leading-tight">
                {activeBookChapter.title}
              </h1>

              <p className={`text-xs ${currentTheme.textSecondary}`}>
                Authors: {currentBook.authors} • Publisher: {currentBook.publisher}
              </p>
            </div>

            {/* Chapter Sections Outline */}
            {activeBookChapter.subHeadings.length > 0 && (
              <div
                className={`p-5 rounded-2xl border ${currentTheme.border} ${currentTheme.accentBg} space-y-3`}
              >
                <div className="text-xs font-mono font-bold uppercase tracking-wider text-[#6D4AFF]">
                  SECTIONS IN THIS CHAPTER ({activeBookChapter.subHeadings.length})
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs sm:text-sm">
                  {activeBookChapter.subHeadings.map((sh, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#1B7F43] shrink-0 mt-0.5" />
                      <span className="font-semibold">{sh}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Chapter Visual Figures & Diagrams */}
            {(activeBookChapter.images.length > 0 ||
              currentBook.galleryImages.length > 0) && (
              <div
                className={`p-5 rounded-2xl border ${currentTheme.border} ${currentTheme.cardBg} space-y-4`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold uppercase text-[#6D4AFF] flex items-center gap-1.5">
                    <ImageIcon className="w-4 h-4" />
                    <span>CHAPTER VISUAL FIGURES & DIAGRAMS (CLICK ANY FIGURE TO ENLARGE)</span>
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {(activeBookChapter.images.length > 0
                    ? activeBookChapter.images
                    : currentBook.galleryImages.slice(0, 2)
                  ).map((img, idx) => (
                    <div
                      key={idx}
                      onClick={() => setZoomedFigure(img)}
                      className={`rounded-2xl border ${currentTheme.border} ${currentTheme.pageBg} overflow-hidden cursor-pointer hover:border-[#6D4AFF] transition flex flex-col justify-between shadow`}
                    >
                      <img
                        src={img.url}
                        alt={img.caption}
                        className="w-full max-h-72 object-contain bg-white p-2"
                      />
                      <div className="p-3 text-xs font-semibold border-t border-current/10">
                        {img.caption}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* FULL CHAPTER TEXT PARAGRAPHS (All Paragraphs Rendered Cleanly With Highlight & Note Controls) */}
            <div className={`space-y-5 ${fontClass}`}>
              {allChapterParas.map((paraText, pIdx) => {
                const hl = highlights.find(
                  (h) =>
                    h.bookId === currentBook.bookId &&
                    h.chapterNumber === activeBookChapter.chapterNumber &&
                    h.paragraphIndex === pIdx
                );
                const isBeingSpoken = isReadingAloud && readingParaIdx === pIdx;

                return (
                  <div
                    key={pIdx}
                    className={`p-5 rounded-2xl border ${currentTheme.border} ${
                      isBeingSpoken
                        ? 'ring-2 ring-[#6EE7B0] bg-[#6EE7B0]/15'
                        : hl
                        ? highlightColorStyles[hl.color]
                        : currentTheme.cardBg
                    } space-y-3 transition`}
                  >
                    <div className="flex items-center justify-between gap-2 font-sans border-b border-current/10 pb-2">
                      <span className="text-xs font-mono opacity-60">
                        Paragraph {pIdx + 1} of {allChapterParas.length}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleToggleHighlight(pIdx, paraText)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${currentTheme.border} flex items-center gap-1 cursor-pointer`}
                        >
                          <Highlighter className="w-3.5 h-3.5 text-amber-400" />
                          <span>{hl ? 'Highlighted ✓' : 'Highlight'}</span>
                        </button>
                        <button
                          onClick={() => {
                            setActiveNoteInputPara(activeNoteInputPara === pIdx ? null : pIdx);
                            setNoteDraftText(hl?.note || '');
                          }}
                          className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${currentTheme.border} flex items-center gap-1 cursor-pointer`}
                        >
                          <StickyNote className="w-3.5 h-3.5 text-[#9A82FF]" />
                          <span>{hl?.note ? 'Edit Note' : 'Add Note'}</span>
                        </button>
                        <button
                          onClick={() => {
                            setIsReadingAloud(true);
                            speakParagraphAt(pIdx);
                          }}
                          className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${currentTheme.border} flex items-center gap-1 cursor-pointer`}
                          title="Read Aloud from Here"
                        >
                          <Volume2 className="w-3.5 h-3.5 text-[#6EE7B0]" />
                          <span className="hidden sm:inline">Listen</span>
                        </button>
                      </div>
                    </div>

                    <p
                      className="leading-relaxed"
                      style={{ fontSize: `${fontSizePx}px`, lineHeight: 1.75 }}
                    >
                      {paraText}
                    </p>

                    {hl?.note && (
                      <div className="p-3 rounded-xl bg-[#6D4AFF]/15 border border-[#9A82FF]/40 text-xs font-sans">
                        <strong className="text-[#9A82FF]">My Study Note:</strong> {hl.note}
                      </div>
                    )}

                    {activeNoteInputPara === pIdx && (
                      <div className="p-3 rounded-xl bg-[#121022] border border-[#9A82FF] space-y-2 font-sans text-white">
                        <textarea
                          rows={2}
                          value={noteDraftText}
                          onChange={(e) => setNoteDraftText(e.target.value)}
                          placeholder="Write your study note for this paragraph..."
                          className="w-full bg-[#1C1933] border border-[#2C2850] rounded-lg p-2.5 text-xs text-white focus:outline-none"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => setActiveNoteInputPara(null)}
                            className="px-3 py-1 rounded-lg bg-[#2B2840] text-xs cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            onClick={() => handleSaveNote(pIdx, paraText)}
                            className="px-3.5 py-1 rounded-lg bg-[#6D4AFF] text-white text-xs font-bold cursor-pointer"
                          >
                            Save Note
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Chapter Video Lectures & Web Links */}
            {(activeBookChapter.links.length > 0 || currentBook.videoLinks.length > 0) && (
              <div
                className={`p-5 rounded-2xl border ${currentTheme.border} ${currentTheme.cardBg} space-y-4 font-sans`}
              >
                <div className="text-xs font-mono font-bold uppercase text-[#6D4AFF] flex items-center gap-1.5">
                  <Video className="w-4 h-4" />
                  <span>
                    EMBEDDED CHAPTER VIDEO LECTURES & MULTIMEDIA LINKS (
                    {activeBookChapter.links.length || currentBook.videoLinks.length})
                  </span>
                </div>

                {activeVideoEmbedUrl && (
                  <div className="aspect-video w-full rounded-2xl overflow-hidden border border-[#6D4AFF] bg-black">
                    <iframe
                      src={activeVideoEmbedUrl}
                      title="Embedded Chapter Video"
                      className="w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {(activeBookChapter.links.length > 0
                    ? activeBookChapter.links
                    : currentBook.videoLinks.slice(0, 6)
                  ).map((lnk, idx) => (
                    <div
                      key={idx}
                      className={`p-3.5 rounded-xl border ${currentTheme.border} ${currentTheme.pageBg} flex flex-col justify-between gap-2`}
                    >
                      <div className="space-y-1">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                            lnk.isVideo
                              ? 'bg-rose-500/20 text-rose-400'
                              : 'bg-[#6D4AFF]/20 text-[#6D4AFF]'
                          }`}
                        >
                          {lnk.isVideo ? 'VIDEO LECTURE' : 'WEB RESOURCE'}
                        </span>
                        <div className="text-xs font-bold line-clamp-2">{lnk.contextTitle}</div>
                        <div className="text-[11px] font-mono opacity-70 truncate">{lnk.url}</div>
                      </div>
                      <div className="flex items-center gap-2 pt-1">
                        {lnk.embedUrl && (
                          <button
                            onClick={() =>
                              setActiveVideoEmbedUrl(
                                activeVideoEmbedUrl === lnk.embedUrl ? null : lnk.embedUrl
                              )
                            }
                            className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                          >
                            <PlayCircle className="w-3.5 h-3.5" />
                            <span>Watch In-App</span>
                          </button>
                        )}
                        <a
                          href={lnk.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 rounded-lg bg-[#6D4AFF] text-white text-xs font-bold flex items-center gap-1"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>Open Link</span>
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Bottom Chapter Navigation Footer */}
            <div
              className={`pt-6 border-t ${currentTheme.border} flex flex-wrap items-center justify-between gap-3 font-sans`}
            >
              <button
                disabled={safeBookChapIdx <= 0}
                onClick={() => handleSelectChapter(Math.max(0, safeBookChapIdx - 1))}
                className={`px-5 py-3 rounded-2xl border ${currentTheme.border} font-extrabold text-xs sm:text-sm flex items-center gap-2 cursor-pointer disabled:opacity-40`}
              >
                <ChevronLeft className="w-4 h-4" />
                <span>
                  Previous Chapter (
                  {safeBookChapIdx > 0
                    ? currentBook.chapters[safeBookChapIdx - 1].chapterNumber
                    : 'Start'}
                  )
                </span>
              </button>

              <button
                onClick={() => setTocModalOpen(true)}
                className="px-4 py-3 rounded-2xl bg-[#1C1933] border border-[#2C2850] text-white font-bold text-xs sm:text-sm cursor-pointer"
              >
                View All {currentBook.chapters.length} Chapters
              </button>

              <button
                disabled={safeBookChapIdx >= currentBook.chapters.length - 1}
                onClick={() =>
                  handleSelectChapter(
                    Math.min(currentBook.chapters.length - 1, safeBookChapIdx + 1)
                  )
                }
                className="px-6 py-3 rounded-2xl bg-[#6D4AFF] hover:bg-[#7E5FFF] text-white font-extrabold text-xs sm:text-sm flex items-center gap-2 cursor-pointer disabled:opacity-40 shadow-lg"
              >
                <span>
                  Next Chapter (
                  {safeBookChapIdx < currentBook.chapters.length - 1
                    ? currentBook.chapters[safeBookChapIdx + 1].chapterNumber
                    : 'End'}
                  )
                </span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          VIEW 2: ALL 19 EBOOKS LIBRARY BOOKSHELF (WITH DIRECT CHAPTER BUTTONS!)
         ===================================================================== */}
      {viewMode === 'BOOKSHELF_19' && (
        <div className="space-y-4">
          <div className="bg-[#1C1933] border border-[#2C2850] rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1 max-w-3xl">
              <div className="text-xs font-mono font-bold uppercase tracking-wider text-[#9A82FF]">
                COMPLETE 19-BOOK LIBRARY
              </div>
              <h2 className="text-xl font-extrabold text-white">
                Click Any Book or Any Individual Chapter Chip Below to Open It Immediately
              </h2>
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

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {visibleBooks.map((book, idx) => (
              <div
                key={book.bookId}
                className="bg-[#1C1933] border border-[#2C2850] hover:border-[#9A82FF] rounded-2xl p-5 flex flex-col justify-between gap-4 transition shadow-lg"
              >
                <div className="space-y-3">
                  <div className="flex items-start gap-4">
                    {book.coverImageUrl ? (
                      <img
                        src={book.coverImageUrl}
                        alt={book.title}
                        onClick={() => handleSelectBook(book.bookId)}
                        className="w-20 h-28 object-cover rounded-xl border border-[#2C2850] shrink-0 bg-[#121022] cursor-pointer"
                      />
                    ) : (
                      <div
                        onClick={() => handleSelectBook(book.bookId)}
                        className="w-20 h-28 rounded-xl bg-[#121022] border border-[#2C2850] flex items-center justify-center text-[#9A82FF] font-mono text-xs font-bold shrink-0 cursor-pointer"
                      >
                        {book.format}
                      </div>
                    )}

                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded bg-[#6D4AFF] text-white text-[10px] font-mono font-bold">
                          BOOK {idx + 1} • {book.chapters.length} CHAPTERS
                        </span>
                        <span className="px-2 py-0.5 rounded bg-[#121022] border border-[#2C2850] text-[#6EE7B0] text-[10px] font-mono font-bold">
                          Modules: {book.relatedModuleIds.join(', ')}
                        </span>
                      </div>

                      <h3
                        onClick={() => handleSelectBook(book.bookId)}
                        className="text-base font-extrabold text-white hover:text-[#9A82FF] leading-snug cursor-pointer"
                      >
                        {book.title}
                      </h3>

                      <p className="text-xs text-[#9A96B8] line-clamp-1">
                        <strong>Authors:</strong> {book.authors}
                      </p>
                    </div>
                  </div>

                  {/* Direct Clickable Chapter Buttons */}
                  <div className="space-y-1.5 pt-2 border-t border-[#2C2850]">
                    <div className="text-[11px] font-mono font-bold text-[#9A82FF]">
                      TAP ANY CHAPTER TO OPEN DIRECTLY:
                    </div>
                    <div className="max-h-40 overflow-y-auto space-y-1 pr-1">
                      {book.chapters.map((ch, cIdx) => (
                        <button
                          key={cIdx}
                          onClick={() => handleSelectBook(book.bookId, cIdx)}
                          className="w-full text-left px-3 py-2 rounded-xl bg-[#121022] hover:bg-[#6D4AFF] border border-[#2C2850] text-xs text-[#F2F0FF] hover:text-white font-semibold flex items-center justify-between gap-2 transition cursor-pointer"
                        >
                          <span className="truncate">
                            <strong>Ch {ch.chapterNumber}:</strong> {ch.title}
                          </span>
                          <span className="text-[10px] font-mono shrink-0 opacity-80">
                            Open →
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#2C2850] flex items-center justify-between">
                  <span className="text-xs font-mono text-[#6EE7B0]">
                    {book.totalImages} Figures • {book.videoLinks.length} Videos
                  </span>
                  <button
                    onClick={() => handleSelectBook(book.bookId)}
                    className="px-4 py-2 rounded-xl bg-[#6D4AFF] hover:bg-[#7E5FFF] text-white font-extrabold text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Open Book in Reader →</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =====================================================================
          VIEW 3: ALL BOOK VIDEOS & VISUAL FIGURES GALLERY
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
                Diagrams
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
                    MODULES: {book.relatedModuleIds.join(', ')}
                  </span>
                  <h3 className="text-base font-extrabold text-white">{book.title}</h3>
                </div>
                <button
                  onClick={() => handleSelectBook(book.bookId)}
                  className="px-3.5 py-1.5 rounded-xl bg-[#6D4AFF] text-white text-xs font-bold cursor-pointer"
                >
                  Open Book in ePub Reader →
                </button>
              </div>

              {book.galleryImages.length > 0 && (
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
      )}
    </div>
  );
};
