import React, { useState, useEffect, useCallback } from 'react';
import WelcomeScreen from './components/WelcomeScreen';
import JitsiMeeting from './components/JitsiMeeting';
import QRCodeModal from './components/QRCodeModal';
import { Copy, Check, Clock, Award, User, LogOut, QrCode } from 'lucide-react';

export default function App() {
  // Trạng thái màn hình và phòng, khôi phục từ sessionStorage để tránh mất trạng thái khi F5
  const [screen, setScreen] = useState(() => sessionStorage.getItem('meet_screen') || 'welcome');
  const [roomId, setRoomId] = useState(() => sessionStorage.getItem('meet_roomId') || '');
  const [userName, setUserName] = useState(() => sessionStorage.getItem('meet_userName') || '');
  const [role, setRole] = useState(() => sessionStorage.getItem('meet_role') || 'student');

  // Trạng thái UI
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isCopied, setIsCopied] = useState(false);
  const [showQR, setShowQR] = useState(false);

  // Toast notifications
  const [toasts, setToasts] = useState([]);

  // Đồng bộ trạng thái phòng vào sessionStorage
  useEffect(() => {
    sessionStorage.setItem('meet_screen', screen);
    sessionStorage.setItem('meet_roomId', roomId);
    sessionStorage.setItem('meet_userName', userName);
    sessionStorage.setItem('meet_role', role);
  }, [screen, roomId, userName, role]);

  // Đọc mã phòng từ URL query parameter
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const urlRoomId = params.get('room');
    if (urlRoomId) {
      setRoomId(urlRoomId);
      if (sessionStorage.getItem('meet_screen') !== 'room') {
        setScreen('welcome');
      }
    }
  }, []);

  // Bộ đếm giờ học tập
  useEffect(() => {
    if (screen !== 'room') {
      setElapsedSeconds(0);
      return;
    }
    const timer = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [screen]);

  // Định dạng hiển thị giờ học (HH:MM:SS)
  const formatTime = (totalSeconds) => {
    const hrs = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    return [
      hrs > 0 ? String(hrs).padStart(2, '0') : null,
      String(mins).padStart(2, '0'),
      String(secs).padStart(2, '0'),
    ]
      .filter(Boolean)
      .join(':');
  };

  const handleJoinRoom = ({ name, roomId, role }) => {
    setUserName(name);
    setRoomId(roomId);
    setRole(role);
    setScreen('room');

    const newUrl = `${window.location.origin}${window.location.pathname}?room=${roomId}`;
    window.history.pushState({ path: newUrl }, '', newUrl);
  };

  const handleLeaveRoom = useCallback(() => {
    if (window.confirm('Bạn có thực sự muốn rời lớp học này không?')) {
      setScreen('welcome');
      setRoomId('');
      sessionStorage.removeItem('meet_screen');
      sessionStorage.removeItem('meet_roomId');
      sessionStorage.removeItem('meet_role');

      const cleanUrl = `${window.location.origin}${window.location.pathname}`;
      window.history.pushState({ path: cleanUrl }, '', cleanUrl);
    }
  }, []);

  const copyRoomId = () => {
    navigator.clipboard.writeText(roomId);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };


  // 🔊 Xử lý toast thông báo khi có người vào/ra
  const handleParticipantEvent = useCallback(({ type, name }) => {
    const id = Date.now() + Math.random();
    const toast = {
      id,
      type,
      name,
      emoji: type === 'joined' ? '👋' : '🚪',
      message: type === 'joined' ? 'đã tham gia lớp học' : 'đã rời lớp học',
    };

    setToasts(prev => [...prev.slice(-4), toast]); // Giữ tối đa 5 toast

    // Tự xóa toast sau 4 giây
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  }, []);

  if (screen === 'welcome') {
    return <WelcomeScreen onJoinRoom={handleJoinRoom} initialName={userName} initialRoomId={roomId} />;
  }

  const jitsiDisplayName = role === 'teacher' ? `${userName} (Giáo viên)` : `${userName} (Học sinh)`;

  return (
    <div className="flex flex-col h-screen w-screen bg-[#05070f] text-slate-100 overflow-hidden font-sans relative">

      {/* Decorative Background Ambient Glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-600/10 rounded-full blur-[130px] pointer-events-none z-0"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-600/10 rounded-full blur-[130px] pointer-events-none z-0"></div>

      {/* Top Header Bar */}
      <header className="h-16 border-b border-white/[0.06] bg-[#090d19]/80 backdrop-blur-md px-6 flex items-center justify-between z-10 shrink-0 shadow-lg shadow-black/20">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center h-9 w-9 rounded-xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 text-white font-extrabold text-lg shadow-md shadow-indigo-600/20 active:scale-95 transition-transform">
            E
          </div>
          <div className="hidden sm:block">
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-bold tracking-tight text-slate-200">HoangMeet 1-1 Classroom</h1>
              <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[9px] font-extrabold text-emerald-400 select-none shadow-[0_0_8px_rgba(16,185,129,0.1)]">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                LIVE
              </span>
            </div>
            <p className="text-[9px] text-slate-500 font-semibold tracking-wider uppercase">Lớp học trực tuyến</p>
          </div>
        </div>

        {/* Meeting Information */}
        <div className="flex items-center gap-3">
          {/* Room ID + QR button */}
          <div className="flex items-center bg-[#101524]/60 border border-white/[0.06] rounded-xl pl-3.5 pr-1.5 py-1.5 gap-1.5 shadow-inner hover:bg-[#101524]/80 transition">
            <span className="text-xs font-mono font-bold text-slate-300 tracking-wider select-all">{roomId}</span>
            <button
              onClick={copyRoomId}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-white/[0.04] transition cursor-pointer active:scale-95"
              title="Sao chép mã phòng"
            >
              {isCopied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
            </button>
            <button
              onClick={() => setShowQR(true)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-300 hover:bg-indigo-500/10 transition cursor-pointer active:scale-95"
              title="Hiện QR Code"
            >
              <QrCode className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Role Badge */}
          <div className="hidden xs:flex items-center gap-1.5 px-3 py-1.5 rounded-xl border bg-white/[0.02] border-white/[0.05] text-xs font-bold shadow-sm">
            {role === 'teacher' ? (
              <>
                <Award className="h-3.5 w-3.5 text-amber-400 animate-pulse" />
                <span className="bg-gradient-to-r from-amber-300 to-indigo-300 bg-clip-text text-transparent">Giáo viên</span>
              </>
            ) : (
              <>
                <User className="h-3.5 w-3.5 text-indigo-400" />
                <span className="text-indigo-400">Học sinh</span>
              </>
            )}
          </div>
        </div>

        {/* Time and Logout */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-xs font-mono font-bold text-slate-300 bg-[#101524]/60 border border-white/[0.06] px-3.5 py-1.5 rounded-xl shadow-inner">
            <Clock className="h-3.5 w-3.5 text-indigo-400 animate-spin" style={{ animationDuration: '6s' }} />
            <span className="bg-gradient-to-r from-slate-200 to-slate-400 bg-clip-text text-transparent">{formatTime(elapsedSeconds)}</span>
          </div>

          <button
            onClick={handleLeaveRoom}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border bg-red-500/10 border-red-500/25 hover:bg-red-500/20 hover:border-red-500/40 text-red-400 hover:text-red-300 text-xs font-bold transition cursor-pointer select-none active:scale-[0.96] shadow-sm"
            title="Rời phòng học"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Rời lớp</span>
          </button>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="grow flex overflow-hidden relative p-4 z-1 gap-4">

        {/* Jitsi Meeting Area */}
        <div className="grow h-full rounded-2xl overflow-hidden shadow-[0_8px_32px_rgba(0,0,0,0.4)] border border-white/[0.06] bg-[#0c1224]/30 backdrop-blur-xs relative transition-all duration-300">
          <JitsiMeeting
            roomName={roomId}
            userName={jitsiDisplayName}
            onLeave={handleLeaveRoom}
            onParticipantEvent={handleParticipantEvent}
          />
        </div>
      </main>

      {/* ═══ QR Code Modal ═══ */}
      {showQR && (
        <QRCodeModal
          roomId={roomId}
          onClose={() => setShowQR(false)}
        />
      )}

      {/* ═══ Toast Notifications ═══ */}
      <div className="fixed top-20 right-6 z-[90] flex flex-col gap-2 pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`
              pointer-events-auto
              flex items-center gap-2.5 
              px-4 py-2.5 rounded-xl 
              backdrop-blur-xl border 
              shadow-lg shadow-black/30
              animate-toast-in
              ${toast.type === 'joined' 
                ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300' 
                : 'bg-slate-500/10 border-slate-500/20 text-slate-300'
              }
            `}
          >
            <span className="text-base">{toast.emoji}</span>
            <span className="text-xs font-semibold">
              <span className="font-bold text-white">{toast.name}</span>{' '}
              {toast.message}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
