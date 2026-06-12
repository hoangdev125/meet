import React, { useState, useEffect, useRef } from 'react';
import { 
  BookOpen, 
  FileText, 
  Sparkles, 
  X, 
  Save, 
  Trash2,
  Globe,
  Search,
  Play,
  ExternalLink,
  Bookmark,
  Compass,
  ArrowRight,
  HelpCircle
} from 'lucide-react';

const LESSON_TEMPLATES = {
  english: {
    title: 'Tiếng Anh: Hiện Tại Tiếp Diễn (Present Continuous)',
    content: `🎯 MỤC TIÊU BUỔI HỌC:
- Nắm vững cấu trúc thì Hiện tại tiếp diễn (S + am/is/are + V-ing).
- Thực hành phản xạ nói trôi chảy ít nhất 5 câu về các hành động đang xảy ra.

📖 NỘI DUNG LÝ THUYẾT:
1. Cấu trúc khẳng định: S + am/is/are + V-ing
   - I am studying.
   - He/She/It is studying.
2. Dấu hiệu nhận biết: now, right now, at the moment, look!, listen!
3. Cách thêm -ing:
   - Thông thường: study -> studying, read -> reading.
   - Kết thúc bằng 'e': write -> writing (bỏ e).
   - Một nguyên âm kẹp giữa hai phụ âm: run -> running, sit -> sitting (gấp đôi phụ âm).

✍️ BÀI TẬP THỰC HÀNH:
- Bài 1: Chia động từ trong ngoặc:
  a. Look! The bus (come) ___________.
  b. She (not watch) ___________ TV at the moment.

📝 NHẬN XÉT & BTVN:
- BTVN: Viết 5 câu kể về việc các thành viên trong gia đình đang làm tại thời điểm viết.`
  },
  math: {
    title: 'Toán học: Phương trình bậc hai & Hệ thức Vi-ét',
    content: `🎯 MỤC TIÊU BUỔI HỌC:
- Ghi nhớ biệt thức Delta (Δ) và công thức nghiệm của phương trình ax² + bx + c = 0 (a ≠ 0).
- Áp dụng hệ thức Vi-ét tính nhanh tổng và tích hai nghiệm.

📖 NỘI DUNG LÝ THUYẾT:
1. Xét phương trình ax² + bx + c = 0 (a ≠ 0)
   - Tính biệt thức: Δ = b² - 4ac
   - Nếu Δ > 0: Có 2 nghiệm phân biệt: x₁,₂ = (-b ± √Δ) / 2a
   - Nếu Δ = 0: Có nghiệm kép: x = -b / 2a
   - Nếu Δ < 0: Phương trình vô nghiệm
2. Định lý Vi-ét (Khi phương trình có nghiệm):
   - Tổng hai nghiệm: S = x₁ + x₂ = -b / a
   - Tích hai nghiệm: P = x₁ * x₂ = c / a

✍️ BÀI TẬP THỰC HÀNH:
- Bài 1: Giải phương trình x² - 5x + 6 = 0
- Bài 2: Tính tổng và tích nghiệm của: 3x² + 7x + 2 = 0

📝 NHẬN XÉT & BTVN:
- Bài tập: Xem và làm lại 3 bài tập cuối trang 48 sách giáo khoa.`
  },
  programming: {
    title: 'Lập trình: React Hooks & State Management',
    content: `🎯 MỤC TIÊU BUỔI HỌC:
- Hiểu nguyên lý hoạt động của Hook useState trong React.
- Biết cách quản lý state và xử lý sự kiện click để cập nhật giao diện.

📖 NỘI DUNG LÝ THUYẾT:
1. State là gì?
   - Là dữ liệu nội bộ của component, khi state thay đổi, React sẽ tự động render lại giao diện.
2. Cú pháp useState:
   const [state, setState] = useState(initialValue);
3. Quy tắc sử dụng Hooks:
   - Chỉ gọi Hooks ở cấp cao nhất (không gọi trong vòng lặp hoặc câu lệnh if).
   - Chỉ gọi Hooks từ React Function Components.

✍️ BÀI TẬP THỰC HÀNH:
- Bài 1: Viết Component Counter đơn giản có 2 nút [Tăng] và [Giảm].
- Bài 2: Thêm giới hạn không cho counter giảm xuống dưới 0.

📝 NHẬN XÉT & BTVN:
- Thử thách: Thêm input nhập tên và hiển thị lời chào "Xin chào, [tên]!" thời gian thực.`
  }
};

const BOOKMARKS = [
  { name: 'GeoGebra Toán', url: 'https://www.geogebra.org/calculator?embed', color: 'bg-indigo-500' },
  { name: 'PhET Vật Lý', url: 'https://phet.colorado.edu/sims/html/forces-and-motion-basics/latest/forces-and-motion-basics_all.html', color: 'bg-rose-500' },
  { name: 'PhET Hóa Học', url: 'https://phet.colorado.edu/sims/html/acid-base-solutions/latest/acid-base-solutions_all.html', color: 'bg-amber-500' },
  { name: 'Laban Dict (Tab)', url: 'https://dict.laban.vn/', external: true, color: 'bg-emerald-500' }
];

export default function TeacherPrivateWorkspace({ roomId, onClose }) {
  const [activeTab, setActiveTab] = useState('web'); // 'web' | 'wiki' | 'youtube' | 'notes'
  
  // States cho Tab Trình duyệt Web / Tài liệu
  const [webUrl, setWebUrl] = useState('https://www.geogebra.org/calculator?embed');
  const [loadedUrl, setLoadedUrl] = useState('https://www.geogebra.org/calculator?embed');

  // States cho Tab Wikipedia
  const [wikiQuery, setWikiQuery] = useState('');
  const [wikiResult, setWikiResult] = useState(null);
  const [wikiLoading, setWikiLoading] = useState(false);
  const [wikiError, setWikiError] = useState('');

  // States cho Tab YouTube Học liệu
  const [ytInput, setYtInput] = useState('');
  const [ytEmbedId, setYtEmbedId] = useState('');
  const [ytError, setYtError] = useState('');

  // States cho Notes
  const [noteTitle, setNoteTitle] = useState(() => {
    return localStorage.getItem(`meet_note_title_${roomId}`) || 'Giáo án hôm nay';
  });
  const [notes, setNotes] = useState(() => {
    return localStorage.getItem(`meet_notes_${roomId}`) || '';
  });
  const [autosaveMsg, setAutosaveMsg] = useState(false);
  const textareaRef = useRef(null);

  // Tự động lưu ghi chú khi thay đổi
  useEffect(() => {
    localStorage.setItem(`meet_notes_${roomId}`, notes);
    localStorage.setItem(`meet_note_title_${roomId}`, noteTitle);
    
    // Hiển thị thông báo "đang lưu"
    setAutosaveMsg(true);
    const timer = setTimeout(() => setAutosaveMsg(false), 800);
    return () => clearTimeout(timer);
  }, [notes, noteTitle, roomId]);

  // Xử lý nạp giáo án mẫu
  const handleLoadTemplate = (key) => {
    const template = LESSON_TEMPLATES[key];
    if (template) {
      if (notes.trim() && !window.confirm('Hành động này sẽ ghi đè ghi chú hiện tại của bạn. Bạn có muốn tiếp tục không?')) {
        return;
      }
      setNoteTitle(template.title);
      setNotes(template.content);
    }
  };

  // Chèn nhanh thẻ đánh dấu vào ghi chú
  const handleInsertTag = (tagText) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const startPos = textarea.selectionStart;
    const endPos = textarea.selectionEnd;
    const newText = notes.substring(0, startPos) + tagText + notes.substring(endPos, notes.length);
    
    setNotes(newText);
    
    setTimeout(() => {
      textarea.focus();
      textarea.selectionStart = startPos + tagText.length;
      textarea.selectionEnd = startPos + tagText.length;
    }, 50);
  };

  // Trình duyệt Web: Tải URL vào Iframe
  const handleLoadUrl = (e) => {
    e.preventDefault();
    let targetUrl = webUrl.trim();
    if (!targetUrl) return;

    // Tự động thêm protocol nếu thiếu
    if (!/^https?:\/\//i.test(targetUrl)) {
      targetUrl = 'https://' + targetUrl;
    }
    setWebUrl(targetUrl);
    setLoadedUrl(targetUrl);
  };

  // Mở URL trong tab Google mới
  const handleOpenExternal = () => {
    let targetUrl = webUrl.trim();
    if (!targetUrl) return;
    if (!/^https?:\/\//i.test(targetUrl)) {
      targetUrl = 'https://' + targetUrl;
    }
    window.open(targetUrl, '_blank');
  };

  // Click Bookmark
  const handleBookmarkClick = (bookmark) => {
    setWebUrl(bookmark.url);
    if (bookmark.external) {
      window.open(bookmark.url, '_blank');
    } else {
      setLoadedUrl(bookmark.url);
    }
  };

  // YouTube: Phân tích và nạp video ID
  const handleLoadYoutube = (e) => {
    e.preventDefault();
    setYtError('');
    setYtEmbedId('');

    const url = ytInput.trim();
    if (!url) return;

    // RegEx tìm YouTube Video ID
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    const videoId = (match && match[2].length === 11) ? match[2] : null;

    if (videoId) {
      setYtEmbedId(videoId);
    } else {
      setYtError('Đường dẫn video YouTube không hợp lệ. Vui lòng thử lại!');
    }
  };

  // Wikipedia: Tìm kiếm tóm tắt bằng REST API (tránh bị lỗi CSP / X-Frame-Options)
  const handleWikiSearch = async (e) => {
    e.preventDefault();
    const queryText = wikiQuery.trim();
    if (!queryText) return;

    setWikiLoading(true);
    setWikiError('');
    setWikiResult(null);

    try {
      // 1. Tìm kiếm tiêu đề bài viết gần đúng nhất trên Wikipedia tiếng Việt
      const searchUrl = `https://vi.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(queryText)}&format=json&origin=*`;
      const searchRes = await fetch(searchUrl);
      const searchData = await searchRes.json();
      
      if (searchData.query && searchData.query.search && searchData.query.search.length > 0) {
        const closestTitle = searchData.query.search[0].title;
        
        // 2. Gọi API lấy thông tin tóm tắt có sẵn ảnh của bài viết đó
        const summaryUrl = `https://vi.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(closestTitle)}`;
        const summaryRes = await fetch(summaryUrl);
        if (!summaryRes.ok) throw new Error('Không tìm thấy tóm tắt cho chủ đề này.');
        
        const summaryData = await summaryRes.json();
        setWikiResult(summaryData);
      } else {
        setWikiError('Không tìm thấy bài viết nào phù hợp với từ khóa này trên Wikipedia.');
      }
    } catch (err) {
      console.error(err);
      setWikiError('Có lỗi xảy ra khi tải dữ liệu từ Wikipedia. Vui lòng thử lại!');
    } finally {
      setWikiLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#090d19]/95 backdrop-blur-md text-slate-200">
      
      {/* Header Workspace */}
      <div className="h-14 px-4 border-b border-white/[0.05] flex items-center justify-between bg-white/[0.01]">
        <div className="flex items-center gap-2">
          <Globe className="h-4.5 w-4.5 text-indigo-400" />
          <span className="font-bold text-sm text-slate-200 tracking-tight">Trình duyệt Tra cứu Giáo viên</span>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 rounded-lg hover:bg-white/[0.05] text-slate-400 hover:text-slate-200 transition cursor-pointer"
          title="Đóng bảng tra cứu"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Tabs Selector */}
      <div className="flex px-2 pt-2.5 pb-1.5 border-b border-white/[0.04] bg-[#0c1224]/50 gap-1.5 shrink-0">
        <button
          onClick={() => setActiveTab('web')}
          className={`flex items-center gap-1.5 px-2.5 py-2 text-[10.5px] lg:text-xs font-bold rounded-xl transition duration-150 grow justify-center cursor-pointer whitespace-nowrap active:scale-95 ${
            activeTab === 'web'
              ? 'bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 shadow-[0_2px_8px_rgba(99,102,241,0.08)]'
              : 'hover:bg-white/[0.03] text-slate-400 border border-transparent hover:text-slate-200'
          }`}
        >
          <Compass className="h-3.5 w-3.5" />
          Trình duyệt
        </button>
        <button
          onClick={() => setActiveTab('wiki')}
          className={`flex items-center gap-1.5 px-2.5 py-2 text-[10.5px] lg:text-xs font-bold rounded-xl transition duration-150 grow justify-center cursor-pointer whitespace-nowrap active:scale-95 ${
            activeTab === 'wiki'
              ? 'bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 shadow-[0_2px_8px_rgba(99,102,241,0.08)]'
              : 'hover:bg-white/[0.03] text-slate-400 border border-transparent hover:text-slate-200'
          }`}
        >
          <Search className="h-3.5 w-3.5" />
          Wikipedia
        </button>
        <button
          onClick={() => setActiveTab('youtube')}
          className={`flex items-center gap-1.5 px-2.5 py-2 text-[10.5px] lg:text-xs font-bold rounded-xl transition duration-150 grow justify-center cursor-pointer whitespace-nowrap active:scale-95 ${
            activeTab === 'youtube'
              ? 'bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 shadow-[0_2px_8px_rgba(99,102,241,0.08)]'
              : 'hover:bg-white/[0.03] text-slate-400 border border-transparent hover:text-slate-200'
          }`}
        >
          <Play className="h-3.5 w-3.5" />
          YouTube
        </button>
        <button
          onClick={() => setActiveTab('notes')}
          className={`flex items-center gap-1.5 px-2.5 py-2 text-[10.5px] lg:text-xs font-bold rounded-xl transition duration-150 grow justify-center cursor-pointer whitespace-nowrap active:scale-95 ${
            activeTab === 'notes'
              ? 'bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 shadow-[0_2px_8px_rgba(99,102,241,0.08)]'
              : 'hover:bg-white/[0.03] text-slate-400 border border-transparent hover:text-slate-200'
          }`}
        >
          <FileText className="h-3.5 w-3.5" />
          Giáo án
        </button>
      </div>

      {/* Content Area */}
      <div className="grow overflow-hidden relative flex flex-col">
        
        {/* TAB 1: WEB BROWSER / IFRAME VIEW */}
        {activeTab === 'web' && (
          <div className="flex flex-col h-full overflow-hidden">
            {/* Address Bar */}
            <div className="p-3 bg-white/[0.01] border-b border-white/[0.04] flex flex-col gap-2 shrink-0">
              <form onSubmit={handleLoadUrl} className="flex gap-1.5">
                <div className="relative grow">
                  <span className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-slate-500">
                    <Globe className="h-3.5 w-3.5" />
                  </span>
                  <input
                    type="text"
                    value={webUrl}
                    onChange={(e) => setWebUrl(e.target.value)}
                    placeholder="Nhập link tài liệu, slide, pdf..."
                    spellCheck="false"
                    className="w-full bg-[#101524] border border-white/[0.08] focus:border-indigo-500/40 focus:ring-2 focus:ring-indigo-500/20 rounded-xl py-2 pl-8 pr-3 text-xs text-slate-200 outline-none transition"
                  />
                </div>
                <button
                  type="submit"
                  className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition flex items-center gap-1 active:scale-[0.96] cursor-pointer shadow-md shadow-indigo-600/10 shrink-0"
                >
                  Nhúng
                </button>
                <button
                  type="button"
                  onClick={handleOpenExternal}
                  className="p-2 bg-[#101524]/60 hover:bg-slate-800 border border-white/[0.06] text-slate-300 rounded-xl transition flex items-center justify-center active:scale-[0.96] cursor-pointer shrink-0"
                  title="Mở trong tab trình duyệt Chrome mới"
                >
                  <ExternalLink className="h-4 w-4" />
                </button>
              </form>

              {/* Bookmarks bar (scrollable, scrollbar hidden on all browsers) */}
              <div className="flex items-center gap-2 overflow-x-auto py-1 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                <span className="text-[10px] text-slate-500 font-extrabold uppercase tracking-wider shrink-0 flex items-center gap-1">
                  <Bookmark className="h-3 w-3 text-indigo-400" />
                  Bookmark:
                </span>
                {BOOKMARKS.map((bookmark, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleBookmarkClick(bookmark)}
                    className="flex items-center gap-1.5 px-2.5 py-1 bg-[#101524]/60 border border-white/[0.05] hover:border-white/[0.1] rounded-full text-[10px] text-slate-300 hover:text-white hover:bg-slate-800/80 transition shrink-0 cursor-pointer active:scale-95 shadow-sm"
                  >
                    {/* Color indicator dot */}
                    <span className={`h-1.5 w-1.5 rounded-full ${bookmark.color}`}></span>
                    {bookmark.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Browser frame */}
            <div className="grow bg-[#101524] relative flex flex-col overflow-hidden">
              <iframe
                src={loadedUrl}
                title="Browser View"
                className="w-full h-full border-none bg-[#101524]"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
              
              {/* Connection Note footer */}
              <div className="p-2 border-t border-white/[0.04] bg-[#0c1224] text-[10px] text-slate-500 flex items-center gap-1.5">
                <HelpCircle className="h-3.5 w-3.5 text-slate-500 shrink-0" />
                <span>
                  Nếu trang web chặn nhúng (trắng màn hình), vui lòng nhấn nút <strong className="text-indigo-400">↗</strong> trên thanh địa chỉ để mở tab Google độc lập.
                </span>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: WIKIPEDIA LOOKUP */}
        {activeTab === 'wiki' && (
          <div className="flex flex-col h-full overflow-hidden p-4 space-y-4">
            <form onSubmit={handleWikiSearch} className="flex gap-2 shrink-0">
              <div className="relative grow">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                  <Search className="h-4 w-4" />
                </span>
                <input
                  type="text"
                  value={wikiQuery}
                  onChange={(e) => setWikiQuery(e.target.value)}
                  placeholder="Tra cứu khoa học, lịch sử, địa lý..."
                  spellCheck="false"
                  className="w-full bg-[#101524] border border-white/[0.08] focus:border-indigo-500/40 focus:ring-2 focus:ring-indigo-500/20 rounded-xl py-2.5 pl-9 pr-3 text-xs text-slate-200 outline-none transition"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition flex items-center gap-1 active:scale-[0.98] cursor-pointer"
              >
                Tìm
              </button>
            </form>

            <div className="grow overflow-y-auto bg-[#101524] rounded-2xl border border-white/[0.05] p-4 scrollbar-thin">
              {wikiLoading && (
                <div className="h-full flex flex-col items-center justify-center text-slate-500 text-xs gap-3">
                  <div className="h-6 w-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                  <span>Đang tải kiến thức từ Wikipedia...</span>
                </div>
              )}

              {wikiError && (
                <div className="h-full flex items-center justify-center text-center p-4 text-xs text-red-400">
                  {wikiError}
                </div>
              )}

              {!wikiLoading && !wikiResult && !wikiError && (
                <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-500 text-xs space-y-2">
                  <Search className="h-10 w-10 text-slate-600 stroke-[1.5]" />
                  <p>Nhập từ khóa cần tra cứu vào thanh tìm kiếm phía trên.</p>
                  <p className="text-[10px] text-slate-600">Dữ liệu được truy xuất trực tiếp từ Wikipedia tiếng Việt.</p>
                </div>
              )}

              {wikiResult && (
                <div className="space-y-4 animate-fade-in transition-all duration-300">
                  <div className="flex items-start justify-between gap-3 border-b border-white/[0.06] pb-3">
                    <div>
                      <h3 className="font-extrabold text-slate-100 text-base bg-gradient-to-r from-indigo-200 to-indigo-100 bg-clip-text text-transparent">{wikiResult.title}</h3>
                      <p className="text-[9px] text-slate-500 font-bold uppercase tracking-wider mt-0.5">Wikipedia Bách khoa toàn thư</p>
                    </div>
                    {wikiResult.content_urls && wikiResult.content_urls.desktop && (
                      <a
                        href={wikiResult.content_urls.desktop.page}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[10px] text-indigo-400 hover:text-indigo-300 font-bold flex items-center gap-1 bg-indigo-500/10 px-2 py-1.5 rounded-lg border border-indigo-500/20 hover:bg-indigo-500/25 transition active:scale-95 shrink-0"
                      >
                        Đọc bản đầy đủ
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>

                  {wikiResult.thumbnail && (
                    <div className="max-w-[200px] mx-auto rounded-xl overflow-hidden border border-white/[0.05] shadow-lg">
                      <img 
                        src={wikiResult.thumbnail.source} 
                        alt={wikiResult.title}
                        className="w-full h-auto object-cover max-h-[150px]"
                      />
                    </div>
                  )}

                  <div className="text-xs leading-relaxed text-slate-300 space-y-2 text-justify">
                    <p dangerouslySetInnerHTML={{ __html: wikiResult.extract_html || wikiResult.extract }} />
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: YOUTUBE LEARNING PLAYER */}
        {activeTab === 'youtube' && (
          <div className="flex flex-col h-full overflow-hidden p-4 space-y-4">
            <form onSubmit={handleLoadYoutube} className="flex gap-2 shrink-0">
              <div className="relative grow">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                  <Play className="h-4 w-4" />
                </span>
                <input
                  type="text"
                  value={ytInput}
                  onChange={(e) => setYtInput(e.target.value)}
                  placeholder="Dán link video YouTube học liệu..."
                  spellCheck="false"
                  className="w-full bg-[#101524] border border-white/[0.08] focus:border-indigo-500/40 focus:ring-2 focus:ring-indigo-500/20 rounded-xl py-2.5 pl-9 pr-3 text-xs text-slate-200 outline-none transition"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition flex items-center gap-1 active:scale-[0.96] cursor-pointer"
              >
                Mở
              </button>
            </form>

            <div className="grow bg-[#101524] rounded-2xl border border-white/[0.05] overflow-hidden relative flex flex-col justify-center items-center">
              {ytEmbedId ? (
                <iframe
                  src={`https://www.youtube.com/embed/${ytEmbedId}`}
                  title="YouTube video player"
                  className="w-full h-full border-none"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              ) : (
                <div className="p-6 text-center text-xs text-slate-500 space-y-3">
                  <Play className="h-12 w-12 text-slate-700 mx-auto stroke-[1.5]" />
                  {ytError ? (
                    <p className="text-red-400">{ytError}</p>
                  ) : (
                    <>
                      <p>Dán liên kết video bài giảng vào khung phía trên để phát trực tiếp trong lớp học.</p>
                      <p className="text-[10px] text-slate-600">Định dạng hỗ trợ: youtube.com/watch?v=... hoặc youtu.be/...</p>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: LESSON PLAN & NOTES */}
        {activeTab === 'notes' && (
          <div className="flex flex-col h-full p-4 overflow-y-auto space-y-4">
            
            {/* Quick Templates Selector */}
            <div className="space-y-1.5 shrink-0">
              <label className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Bố cục bài dạy mẫu</label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => handleLoadTemplate('english')}
                  className="px-2 py-1.5 text-[11px] bg-slate-800/60 border border-white/[0.04] rounded-lg hover:bg-slate-700/80 text-left transition truncate cursor-pointer"
                  title="Giáo án tiếng Anh"
                >
                  🇬🇧 Tiếng Anh
                </button>
                <button
                  onClick={() => handleLoadTemplate('math')}
                  className="px-2 py-1.5 text-[11px] bg-slate-800/60 border border-white/[0.04] rounded-lg hover:bg-slate-700/80 text-left transition truncate cursor-pointer"
                  title="Giáo án Toán học"
                >
                  📐 Toán học
                </button>
                <button
                  onClick={() => handleLoadTemplate('programming')}
                  className="px-2 py-1.5 text-[11px] bg-slate-800/60 border border-white/[0.04] rounded-lg hover:bg-slate-700/80 text-left transition truncate cursor-pointer"
                  title="Giáo án Lập trình"
                >
                  💻 Lập trình
                </button>
              </div>
            </div>

            {/* Note Title Input */}
            <div className="space-y-1 shrink-0">
              <label className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Tiêu đề buổi dạy</label>
              <input
                type="text"
                value={noteTitle}
                onChange={(e) => setNoteTitle(e.target.value)}
                placeholder="Tiêu đề giáo án học tập..."
                spellCheck="false"
                className="w-full bg-[#101524] border border-white/[0.05] focus:border-indigo-500/40 focus:ring-2 focus:ring-indigo-500/20 rounded-xl py-2 px-3 text-xs font-bold text-slate-200 outline-none transition"
              />
            </div>

            {/* Formatting Help Tags */}
            <div className="space-y-1.5 shrink-0">
              <div className="flex justify-between items-center">
                <label className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Chèn nhanh thẻ</label>
                {/* Autosaved Notification */}
                <span className={`text-[10px] text-emerald-400 font-medium flex items-center gap-1 transition-opacity duration-300 ${autosaveMsg ? 'opacity-100' : 'opacity-0'}`}>
                  <Save className="h-3 w-3" />
                  Đã lưu tự động
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  onClick={() => handleInsertTag('🎯 MỤC TIÊU BUỔI HỌC:\n- \n')}
                  className="px-2 py-1 bg-[#101524] hover:bg-white/[0.03] text-[10px] font-semibold rounded-md text-slate-300 border border-white/[0.04] transition cursor-pointer"
                >
                  🎯 Mục tiêu
                </button>
                <button
                  onClick={() => handleInsertTag('📖 NỘI DUNG LÝ THUYẾT:\n- \n')}
                  className="px-2 py-1 bg-[#101524] hover:bg-white/[0.03] text-[10px] font-semibold rounded-md text-slate-300 border border-white/[0.04] transition cursor-pointer"
                >
                  📖 Lý thuyết
                </button>
                <button
                  onClick={() => handleInsertTag('✍️ BÀI TẬP THỰC HÀNH:\n- \n')}
                  className="px-2 py-1 bg-[#101524] hover:bg-white/[0.03] text-[10px] font-semibold rounded-md text-slate-300 border border-white/[0.04] transition cursor-pointer"
                >
                  ✍️ Thực hành
                </button>
                <button
                  onClick={() => handleInsertTag('📝 NHẬN XÉT & BTVN:\n- \n')}
                  className="px-2 py-1 bg-[#101524] hover:bg-white/[0.03] text-[10px] font-semibold rounded-md text-slate-300 border border-white/[0.04] transition cursor-pointer"
                >
                  📝 BTVN
                </button>
              </div>
            </div>

            {/* Note Content Textarea */}
            <div className="grow flex flex-col min-h-[180px]">
              <textarea
                ref={textareaRef}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Viết ghi chú bài học, lưu ý đặc biệt tại đây..."
                spellCheck="false"
                className="w-full grow bg-[#101524] border border-white/[0.05] rounded-2xl p-4 text-xs leading-relaxed text-slate-200 outline-none focus:border-indigo-500/40 focus:ring-2 focus:ring-indigo-500/20 resize-none font-mono placeholder-slate-600 transition"
              />
            </div>

            {/* Delete button */}
            <div className="flex justify-end gap-2 shrink-0">
              <button
                onClick={() => {
                  if (window.confirm('Bạn có muốn xóa sạch toàn bộ nội dung giáo án không?')) {
                    setNotes('');
                  }
                }}
                disabled={!notes}
                className="flex items-center gap-1.5 px-3 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs font-semibold rounded-xl border border-red-500/10 transition disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Xóa ghi chú
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
