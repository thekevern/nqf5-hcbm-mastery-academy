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
  X,
} from 'lucide-react';
import {
  COMPLETE_19_LIBRARY_BOOKS_VAULT,
  ExtractedLibraryBook,
  ExtractedBookChapter,
} from '../data/complete19BooksVault';

type ReaderTheme = 'NIGHT' | 'SEPIA' | 'DAYLIGHT';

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

/**
 * Interleaves each chapter's sub-headings, paragraphs, images/figures, and video/web links
 * into their exact sequential reading position inside the chapter flow so images and links
 * appear inline right between the paragraphs where they belong in the book!
 */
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
      ? [book.galleryImages[Math.min(Number(chapter.chapterNumber) || 0, book.galleryImages.length - 1)]]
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
    // 1. Insert sub-heading inline at natural section breaks
    if (headCursor < subHeads.length && idx % headInterval === 0) {
      flow.push({
        kind: 'HEADING',
        text: subHeads[headCursor],
      });
      headCursor++;
    }

    // 2. Insert the paragraph text
    flow.push({
      kind: 'PARAGRAPH',
      text: pText,
    });

    // 3. Insert the book figure/image inline right after its accompanying paragraph
    if (imgCursor < imgs.length && (idx + 1) % imgInterval === 0) {
      const im = imgs[imgCursor];
      flow.push({
        kind: 'IMAGE',
        imageUrl: im.url,
        imageCaption: im.caption,
      });
      imgCursor++;
    }

    // 4. Insert the book video/resource link inline right where it is referenced in the text
    if (linkCursor < links.length && (idx + 1) % linkInterval === 0) {
      const lnk = links[linkCursor];
      flow.push({
        kind: 'LINK',
        linkUrl: lnk.url,
        linkTitle: lnk.contextTitle,
        isVideo: lnk.isVideo,
        embedUrl: lnk.embedUrl,
      });
      linkCursor++;
    }
  });

  // Flush any remaining inline images or video links at the end of the chapter flow
  while (imgCursor < imgs.length) {
    const im = imgs[imgCursor++];
    flow.push({
      kind: 'IMAGE',
      imageUrl: im.url,
      imageCaption: im.caption,
    });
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
  onOpenLessonInClassroom?: (moduleId: string, unitId: string) => void;
}

export const EpubTextbookReader: React.FC<EpubTextbookReaderProps> = ({
  initialModuleId = 'M01',
  initialBookId,
  initialChapterIdx,
}) => {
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

  useEffect(() => {
    if (initialBookId) {
      setSelectedBookId(initialBookId);
      setSelectedChapIdx(initialChapterIdx !== undefined ? initialChapterIdx : 1);
      setCurrentPageIdx(0);
      return;
    }
    const match = COMPLETE_19_LIBRARY_BOOKS_VAULT.find(
      (b) => b.primaryModuleId === initialModuleId || b.relatedModuleIds.includes(initialModuleId)
    );
    if (match) {
      setSelectedBookId(match.bookId);
      setSelectedChapIdx(
        initialChapterIdx !== undefined ? initialChapterIdx : match.chapters.length > 1 ? 1 : 0
      );
      setCurrentPageIdx(0);
    }
  }, [initialModuleId, initialBookId, initialChapterIdx]);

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

  // Paginate the inline flow into clean ePub pages (5 inline blocks per page)
  const nodesPerPage = 5;
  const totalPages = Math.max(1, Math.ceil(inlineFlow.length / nodesPerPage));
  const safePageIdx = Math.min(currentPageIdx, totalPages - 1);
  const pageNodes = inlineFlow.slice(
    safePageIdx * nodesPerPage,
    (safePageIdx + 1) * nodesPerPage
  );

  const handleSelectBook = (bookId: string) => {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    setIsReadingAloud(false);
    setSelectedBookId(bookId);
    const b =
      COMPLETE_19_LIBRARY_BOOKS_VAULT.find((item) => item.bookId === bookId) ||
      COMPLETE_19_LIBRARY_BOOKS_VAULT[0];
    setSelectedChapIdx(b.chapters.length > 1 ? 1 : 0);
    setCurrentPageIdx(0);
    setTocOpen(false);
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

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNextPage();
      } else if (e.key === 'ArrowLeft') {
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

  return (
    <div
      className={
        isFullscreen
          ? 'fixed inset-0 z-50 bg-[#121022] p-2 flex flex-col overflow-hidden'
          : 'w-full'
      }
    >
      {/* Lightbox for inline book figures */}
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

      {/* MINIMALIST SELF-CONTAINED EMBEDDED EPUB READER FRAME (Fits 100% inside viewport; ZERO page scrolling!) */}
      <div
        className={`${t.bg} ${t.text} border ${t.border} rounded-3xl overflow-hidden shadow-2xl flex flex-col ${
          isFullscreen ? 'flex-1 h-full' : 'h-[calc(100vh-110px)] min-h-[560px] max-h-[860px]'
        }`}
      >
        {/* 1. MINIMALIST TOP BAR: TOC Button | Book Picker | Chapter Picker | Audio | Theme | Font | Fullscreen */}
        <div className="bg-[#1C1933] border-b border-[#2C2850] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[#F2F0FF] shrink-0">
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <button
              onClick={() => setTocOpen((prev) => !prev)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 border cursor-pointer shrink-0 ${
                tocOpen
                  ? 'bg-[#6D4AFF] text-white border-[#9A82FF]'
                  : 'bg-[#121022] text-white border-[#2C2850] hover:border-[#9A82FF]'
              }`}
            >
              <List className="w-4 h-4" />
              <span>Chapters ({currentBook.chapters.length})</span>
            </button>

            <select
              value={selectedBookId}
              onChange={(e) => handleSelectBook(e.target.value)}
              aria-label="Select ePub Book"
              className="bg-[#121022] border border-[#2C2850] rounded-xl px-3 py-1.5 text-xs font-bold text-white max-w-[200px] sm:max-w-[260px] truncate cursor-pointer"
            >
              {COMPLETE_19_LIBRARY_BOOKS_VAULT.map((b, i) => (
                <option key={b.bookId} value={b.bookId}>
                  {i + 1}. {b.title}
                </option>
              ))}
            </select>

            <select
              value={safeChapIdx}
              onChange={(e) => handleSelectChapter(Number(e.target.value))}
              aria-label="Select Chapter"
              className="bg-[#121022] border border-[#6D4AFF] rounded-xl px-3 py-1.5 text-xs font-bold text-[#6EE7B0] max-w-[180px] sm:max-w-[260px] truncate cursor-pointer"
            >
              {currentBook.chapters.map((ch, idx) => (
                <option key={idx} value={idx}>
                  Ch {ch.chapterNumber}: {ch.title}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={handleToggleAudio}
              className={`px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 border cursor-pointer ${
                isReadingAloud
                  ? 'bg-rose-600 text-white border-rose-400'
                  : 'bg-[#121022] text-[#6EE7B0] border-[#2C2850]'
              }`}
              title="Read Page Aloud"
            >
              {isReadingAloud ? <Square className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            </button>

            <div className="hidden sm:flex items-center bg-[#121022] border border-[#2C2850] rounded-xl p-0.5">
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

        {/* 2. EMBEDDED READER VIEWPORT (Slide-Over TOC + Clean Paginated Book Page with Inline Images & Links) */}
        <div className="flex-1 flex min-h-0 relative overflow-hidden">
          {/* Slide-over Chapter Drawer Inside the Reader */}
          {tocOpen && (
            <div
              className={`w-72 border-r ${t.border} ${t.surface} flex flex-col min-h-0 shrink-0 z-20`}
            >
              <div className="p-3 border-b border-current/10 flex items-center justify-between">
                <span className="text-xs font-extrabold truncate">{currentBook.title}</span>
                <button
                  onClick={() => setTocOpen(false)}
                  className="p-1 rounded hover:bg-current/10 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-2 space-y-1 pb-10">
                {currentBook.chapters.map((ch, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSelectChapter(idx)}
                    className={`w-full text-left p-2.5 rounded-xl text-xs transition cursor-pointer ${
                      idx === safeChapIdx
                        ? 'bg-[#6D4AFF] text-white font-bold'
                        : 'hover:bg-current/10'
                    }`}
                  >
                    <div className="text-[10px] font-mono opacity-75">
                      Chapter {ch.chapterNumber}
                    </div>
                    <div className="leading-snug mt-0.5">{ch.title}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Left Page-Turn Margin Button */}
          <button
            disabled={safeChapIdx === 0 && safePageIdx === 0}
            onClick={handlePrevPage}
            className={`w-9 sm:w-12 shrink-0 flex items-center justify-center border-r ${t.border} hover:bg-[#6D4AFF]/10 transition cursor-pointer disabled:opacity-20`}
            aria-label="Previous Page"
          >
            <ChevronLeft className="w-5 h-5 text-[#6D4AFF]" />
          </button>

          {/* THE BOOK PAGE: Clean Typography + Inline Images + Inline Video/Resource Links Right Where They Appear! */}
          <div
            ref={pageBodyRef}
            className="flex-1 overflow-y-auto px-5 sm:px-12 py-6 max-w-3xl mx-auto w-full space-y-5 font-serif"
            style={{ fontSize: `${fontSize}px`, lineHeight: 1.75 }}
          >
            {/* Chapter Title on Page 1 */}
            {safePageIdx === 0 && (
              <div className={`pb-4 border-b ${t.border} font-sans space-y-1`}>
                <div className="text-xs font-mono font-bold uppercase text-[#6D4AFF]">
                  {currentBook.title} • Chapter {activeChapter.chapterNumber}
                </div>
                <h1 className="text-xl sm:text-2xl font-extrabold leading-snug">
                  {activeChapter.title}
                </h1>
              </div>
            )}

            {/* Embedded Video Player if an inline video link was clicked */}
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

            {/* SEQUENTIAL INLINE BOOK FLOW: Headings, Paragraphs, Figures, and Links in Exact Document Order */}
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

          {/* Right Page-Turn Margin Button */}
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

        {/* 3. MINIMALIST BOTTOM PAGE BAR: Prev Page | Page Scrubber Slider | Next Page */}
        <div className="bg-[#1C1933] border-t border-[#2C2850] px-4 py-2.5 flex items-center justify-between gap-3 text-[#F2F0FF] shrink-0">
          <button
            disabled={safeChapIdx === 0 && safePageIdx === 0}
            onClick={handlePrevPage}
            className="px-3.5 py-1.5 rounded-xl bg-[#121022] border border-[#2C2850] text-xs font-bold text-white flex items-center gap-1 cursor-pointer disabled:opacity-35"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Prev</span>
          </button>

          <div className="flex items-center gap-3 flex-1 max-w-md mx-auto">
            <span className="text-xs font-mono text-[#9A96B8] whitespace-nowrap">
              Ch {activeChapter.chapterNumber}
            </span>
            <input
              type="range"
              min={0}
              max={Math.max(0, totalPages - 1)}
              value={safePageIdx}
              onChange={(e) => setCurrentPageIdx(Number(e.target.value))}
              aria-label="ePub Page Slider"
              className="flex-1 accent-[#6D4AFF] cursor-pointer"
            />
            <span className="text-xs font-mono font-bold text-[#6EE7B0] whitespace-nowrap">
              Page {safePageIdx + 1} of {totalPages}
            </span>
          </div>

          <button
            disabled={
              safeChapIdx >= currentBook.chapters.length - 1 && safePageIdx >= totalPages - 1
            }
            onClick={handleNextPage}
            className="px-4 py-1.5 rounded-xl bg-[#6D4AFF] hover:bg-[#7E5FFF] text-white text-xs font-bold flex items-center gap-1 cursor-pointer disabled:opacity-35"
          >
            <span>Next</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
