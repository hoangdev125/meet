import React, { useState, useEffect } from 'react';
import WelcomeScreen from './components/WelcomeScreen';
import JitsiMeeting from './components/JitsiMeeting';
import { Copy, Check, Clock, Award, User } from 'lucide-react';

export default function App() {
  // Trạng thái màn hình và phòng
  const [screen, setScreen] = useState('welcome'); // 'welcome' | 'room'
  const [roomId, setRoomId] = useState('');
  const [userName, setUserName] = useState('');
  const [role, setRole] = useState('student'); // 'teacher' | 'student'

  // Trạng thái bộ đếm giờ và sao chép mã phòng
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isCopied, setIsCopied] = useState(false);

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
  };

  const handleLeaveRoom = () => {
    if (window.confirm('Bạn có thực sự muốn rời lớp học này không?')) {
      setScreen('welcome');
      setRoomId('');
    }
  };

  const copyRoomId = () => {
    navigator.clipboard.writeText(roomId);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  if (screen === 'welcome') {
    return <WelcomeScreen onJoinRoom={handleJoinRoom} />;
  }

  // Tạo định dạng tên hiển thị để phân biệt Giáo viên / Học sinh trong Jitsi
  const jitsiDisplayName = role === 'teacher' ? `${userName} (Giáo viên)` : `${userName} (Học sinh)`;

  return (
    <div className="flex flex-col h-screen w-screen bg-[#060913] text-slate-100 overflow-hidden font-sans">
      
      {/* Top Header Bar */}
      <header className="h-16 border-b border-white/[0.05] bg-[#090d19] px-6 flex items-center justify-between z-10 shrink-0">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center h-9 w-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-500 text-white font-extrabold text-lg shadow-md shadow-indigo-600/10">
            E
          </div>
          <div className="hidden sm:block">
            <h1 className="text-sm font-bold tracking-tight text-slate-200">EduMeet 1-1 Classroom</h1>
            <p className="text-[10px] text-slate-500 font-semibold tracking-wider uppercase">Lớp học trực tuyến</p>
          </div>
        </div>

        {/* Meeting Information */}
        <div className="flex items-center gap-3">
          {/* Room ID Copy badge */}
          <div className="flex items-center bg-[#101524] border border-white/[0.05] rounded-xl pl-3.5 pr-2.5 py-1.5 gap-2">
            <span className="text-xs font-mono font-bold text-slate-300 tracking-wider select-all">{roomId}</span>
            <button
              onClick={copyRoomId}
              className="p-1 rounded-md text-slate-400 hover:text-slate-200 hover:bg-white/[0.04] transition"
              title="Sao chép liên kết phòng"
            >
              {isCopied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
            </button>
          </div>

          {/* Role Badge */}
          <div className="hidden xs:flex items-center gap-1.5 px-3 py-1.5 rounded-xl border bg-white/[0.02] border-white/[0.05] text-xs font-bold">
            {role === 'teacher' ? (
              <>
                <Award className="h-3.5 w-3.5 text-indigo-400 animate-pulse" />
                <span className="text-indigo-400">Giáo viên</span>
              </>
            ) : (
              <>
                <User className="h-3.5 w-3.5 text-slate-400" />
                <span className="text-slate-400">Học sinh</span>
              </>
            )}
          </div>
        </div>

        {/* Timer Display */}
        <div className="flex items-center gap-2 text-xs font-mono font-bold text-slate-300 bg-[#101524] px-3.5 py-1.5 rounded-xl border border-white/[0.05]">
          <Clock className="h-3.5 w-3.5 text-indigo-400 animate-spin" style={{ animationDuration: '6s' }} />
          <span>{formatTime(elapsedSeconds)}</span>
        </div>
      </header>

      {/* Main Workspace: Nhúng trọn gói Jitsi Meet */}
      <main className="grow flex overflow-hidden relative p-4 bg-[#060913]">
        <div className="grow h-full rounded-2xl overflow-hidden shadow-2xl relative">
          <JitsiMeeting
            roomName={roomId}
            userName={jitsiDisplayName}
            onLeave={handleLeaveRoom}
          />
        </div>
      </main>
    </div>
  );
}
