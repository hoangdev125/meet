import React, { useState } from 'react';
import { Video, User, Hash, Presentation, ClipboardCheck, MessageSquare, ShieldAlert, ArrowRight } from 'lucide-react';

export default function WelcomeScreen({ onJoinRoom, initialName = '', initialRoomId = '' }) {
  const [name, setName] = useState(initialName);
  const [roomId, setRoomId] = useState(initialRoomId);
  const [error, setError] = useState('');

  // Auto-format Room ID to xxx-yyyy-zzz
  const handleRoomIdChange = (e) => {
    const rawVal = e.target.value.toLowerCase().replace(/[^a-z0-9]/g, '');
    let formatted = rawVal;
    if (rawVal.length > 3 && rawVal.length <= 7) {
      formatted = `${rawVal.slice(0, 3)}-${rawVal.slice(3)}`;
    } else if (rawVal.length > 7) {
      formatted = `${rawVal.slice(0, 3)}-${rawVal.slice(3, 7)}-${rawVal.slice(7, 10)}`;
    }
    setRoomId(formatted.slice(0, 12)); // Cap at 12 chars (3-4-3 formatting)
  };

  const handleAction = (role) => {
    if (!name.trim()) {
      setError('Vui lòng nhập tên của bạn để tiếp tục');
      return;
    }

    if (role === 'teacher') {
      // Generate a random room ID for the teacher
      const chars = 'abcdefghijklmnopqrstuvwxyz';
      const randPart = (len) => Array.from({ length: len }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
      const generatedRoomId = `${randPart(3)}-${randPart(4)}-${randPart(3)}`;
      setError('');
      onJoinRoom({ name, roomId: generatedRoomId, role: 'teacher' });
    } else {
      // Student needs a valid room ID
      const cleanedRoom = roomId.replace(/-/g, '');
      if (cleanedRoom.length < 6) {
        setError('Mã phòng học phải chứa ít nhất 6 ký tự');
        return;
      }
      setError('');
      onJoinRoom({ name, roomId, role: 'student' });
    }
  };

  return (
    <div className="min-h-screen w-full relative flex flex-col items-center justify-center bg-[#050814] text-slate-100 overflow-y-auto px-4 py-8">
      {/* Decorative Blur Blobs */}
      <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-indigo-600/20 rounded-full blur-[100px] animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-violet-600/15 rounded-full blur-[120px] animate-pulse delay-700"></div>

      <div className="w-full max-w-5xl z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mt-4">
        {/* Left Side: Brand and Features */}
        <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-sm font-semibold tracking-wide mb-2">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
            </span>
            NỀN TẢNG DẠY HỌC THẾ HỆ MỚI
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
            HoangMeet <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent"></span>
          </h1>
          <p className="text-slate-400 text-base sm:text-lg max-w-xl mx-auto lg:mx-0">
            Học tập tương tác trực tiếp với giáo viên qua âm thanh chất lượng cao, camera HD, bảng vẽ kỹ thuật số và báo cáo điểm danh tự động.
          </p>

          {/* Features grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-8 pt-4">
            <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/[0.04] flex gap-3 text-left hover:border-indigo-500/20 transition duration-300">
              <div className="h-10 w-10 shrink-0 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                <Presentation className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-200 text-sm sm:text-base">Bảng tương tác Whiteboard</h3>
                <p className="text-slate-400 text-xs sm:text-sm mt-0.5">Giáo viên & Học sinh vẽ, viết công thức thời gian thực.</p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/[0.04] flex gap-3 text-left hover:border-indigo-500/20 transition duration-300">
              <div className="h-10 w-10 shrink-0 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
                <ClipboardCheck className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-200 text-sm sm:text-base">Điểm danh thông minh</h3>
                <p className="text-slate-400 text-xs sm:text-sm mt-0.5">Ghi nhận chi tiết thời gian ra/vào và xuất báo cáo tự động.</p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/[0.04] flex gap-3 text-left hover:border-indigo-500/20 transition duration-300">
              <div className="h-10 w-10 shrink-0 rounded-xl bg-pink-500/10 border border-pink-500/20 flex items-center justify-center text-pink-400">
                <MessageSquare className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-200 text-sm sm:text-base">Hộp chat & Giơ tay</h3>
                <p className="text-slate-400 text-xs sm:text-sm mt-0.5">Học sinh dễ dàng tương tác đặt câu hỏi không gây ồn ào.</p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/[0.04] flex gap-3 text-left hover:border-indigo-500/20 transition duration-300">
              <div className="h-10 w-10 shrink-0 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                <Video className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-200 text-sm sm:text-base">WebRTC Truyền Tải Cao</h3>
                <p className="text-slate-400 text-xs sm:text-sm mt-0.5">Video/Audio kết nối trực tiếp siêu mượt, độ trễ cực thấp.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Join/Create Card */}
        <div className="lg:col-span-5">
          <div className="w-full glassmorphism rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
            {/* Background highlight inside card */}
            <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/10 rounded-full blur-2xl"></div>

            <h2 className="text-2xl font-bold text-slate-100 tracking-tight flex items-center gap-2 mb-2">
              <Video className="h-6 w-6 text-indigo-400" />
              Vào lớp học ngay
            </h2>
            <p className="text-slate-400 text-sm mb-6">Điền thông tin của bạn bên dưới để kết nối.</p>

            <div className="space-y-5">
              {/* Name Input */}
              <div className="space-y-2">
                <label className="text-xs sm:text-sm font-medium text-slate-300 block">Tên hiển thị</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                    <User className="h-5 w-5" />
                  </span>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Nhập tên của bạn..."
                    className="w-full bg-[#101524]/80 border border-white/[0.08] focus:border-indigo-500/60 rounded-xl py-3 pl-10 pr-4 text-slate-100 placeholder-slate-500 outline-none transition focus:ring-1 focus:ring-indigo-500/40 text-sm"
                  />
                </div>
              </div>

              {/* Separator line */}
              <div className="h-px bg-white/[0.06] my-6"></div>

              {/* Option A: Teacher Creates Room */}
              <div className="space-y-2">
                <button
                  onClick={() => handleAction('teacher')}
                  className="w-full bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white rounded-xl py-3 px-4 font-semibold text-sm transition shadow-lg shadow-indigo-600/20 hover:shadow-indigo-600/30 flex items-center justify-center gap-2 active:scale-[0.98]"
                >
                  Tạo phòng học mới (Giáo viên)
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>

              {/* OR Label */}
              <div className="flex items-center gap-3 my-4">
                <div className="h-px bg-white/[0.05] grow"></div>
                <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">Hoặc tham gia</span>
                <div className="h-px bg-white/[0.05] grow"></div>
              </div>

              {/* Option B: Student enters room code */}
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs sm:text-sm font-medium text-slate-300 block">Nhập mã lớp học (Room ID)</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                      <Hash className="h-5 w-5" />
                    </span>
                    <input
                      type="text"
                      value={roomId}
                      onChange={handleRoomIdChange}
                      placeholder="ví dụ: abc-defg-hij"
                      className="w-full bg-[#101524]/80 border border-white/[0.08] focus:border-indigo-500/60 rounded-xl py-3 pl-10 pr-4 text-slate-100 placeholder-slate-500 outline-none transition focus:ring-1 focus:ring-indigo-500/40 text-sm font-mono tracking-wider"
                    />
                  </div>
                </div>

                <button
                  onClick={() => handleAction('student')}
                  disabled={!roomId}
                  className={`w-full text-slate-100 rounded-xl py-3 px-4 font-semibold text-sm transition flex items-center justify-center gap-2 border ${roomId
                    ? 'bg-slate-800 border-white/[0.08] hover:bg-slate-700/80 active:scale-[0.98]'
                    : 'bg-slate-900/40 border-white/[0.02] text-slate-600 cursor-not-allowed'
                    }`}
                >
                  Tham gia lớp học (Học sinh)
                </button>
              </div>

              {/* Error Message */}
              {error && (
                <div className="mt-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-start gap-2 animate-shake">
                  <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Footer footer-text */}
      <div className="mt-16 text-center text-slate-600 text-xs z-10 space-y-1">
        <p>© 2026 HoangMeet Inc. All rights reserved.</p>
        <p>Hỗ trợ WebRTC chất lượng cao, bảng vẽ Canvas và xuất báo cáo tự động.</p>
      </div>
    </div>
  );
}
