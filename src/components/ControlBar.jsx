import React from 'react';
import {
  Mic, MicOff,
  Video, VideoOff,
  ScreenShare,
  Presentation,
  MessageSquare,
  Hand,
  LogOut,
  FileSpreadsheet,
  Users
} from 'lucide-react';

export default function ControlBar({
  role,
  micActive,
  cameraActive,
  isScreenSharing,
  isWhiteboardOpen,
  isChatOpen,
  isHandRaised,
  onToggleMic,
  onToggleCamera,
  onToggleScreenShare,
  onToggleWhiteboard,
  onToggleChat,
  onRaiseHand,
  onExportAttendance,
  onLeaveRoom,
  unreadCount = 0
}) {
  return (
    <div className="w-full bg-[#0a0d17] border-t border-white/[0.05] py-4 px-6 flex flex-col md:flex-row items-center justify-between gap-4 z-30 shadow-2xl select-none">
      
      {/* Left: Meeting Info / Participant Count */}
      <div className="flex items-center gap-3 w-full md:w-auto justify-center md:justify-start">
        <div className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-ping"></div>
        <div className="text-xs font-semibold tracking-wide text-slate-300 flex items-center gap-2">
          <span>ĐANG KẾT NỐI</span>
          <span className="h-4 w-px bg-white/[0.08]"></span>
          <span className="flex items-center gap-1 text-slate-400 bg-white/[0.03] px-2 py-0.5 rounded-full border border-white/[0.03]">
            <Users className="h-3 w-3 text-indigo-400" />
            <span>2 thành viên</span>
          </span>
        </div>
      </div>

      {/* Middle: Media & Share Controls */}
      <div className="flex items-center gap-2.5 flex-wrap justify-center">
        {/* Toggle Mic */}
        <button
          onClick={onToggleMic}
          className={`h-11 w-11 rounded-xl flex items-center justify-center transition active:scale-95 border ${
            micActive
              ? 'bg-[#161f32] text-slate-200 border-white/[0.06] hover:bg-slate-800'
              : 'bg-red-500/10 text-red-400 border-red-500/20 hover:bg-red-500/20'
          }`}
          title={micActive ? 'Tắt Microphone' : 'Bật Microphone'}
        >
          {micActive ? <Mic className="h-5 w-5" /> : <MicOff className="h-5 w-5" />}
        </button>

        {/* Toggle Camera */}
        <button
          onClick={onToggleCamera}
          className={`h-11 w-11 rounded-xl flex items-center justify-center transition active:scale-95 border ${
            cameraActive
              ? 'bg-[#161f32] text-slate-200 border-white/[0.06] hover:bg-slate-800'
              : 'bg-red-500/10 text-red-400 border-red-500/20 hover:bg-red-500/20'
          }`}
          title={cameraActive ? 'Tắt Camera' : 'Bật Camera'}
        >
          {cameraActive ? <Video className="h-5 w-5" /> : <VideoOff className="h-5 w-5" />}
        </button>

        <span className="h-6 w-px bg-white/[0.08] mx-1"></span>

        {/* Toggle Screen Share */}
        <button
          onClick={onToggleScreenShare}
          className={`h-11 w-11 rounded-xl flex items-center justify-center transition active:scale-95 border ${
            isScreenSharing
              ? 'bg-indigo-600 text-white border-indigo-500 hover:bg-indigo-500'
              : 'bg-[#161f32] text-slate-200 border-white/[0.06] hover:bg-slate-800'
          }`}
          title={isScreenSharing ? 'Dừng chia sẻ màn hình' : 'Chia sẻ màn hình'}
        >
          <ScreenShare className="h-5 w-5" />
        </button>

        {/* Toggle Whiteboard */}
        <button
          onClick={onToggleWhiteboard}
          className={`h-11 w-11 rounded-xl flex items-center justify-center transition active:scale-95 border ${
            isWhiteboardOpen
              ? 'bg-indigo-600 text-white border-indigo-500 hover:bg-indigo-500'
              : 'bg-[#161f32] text-slate-200 border-white/[0.06] hover:bg-slate-800'
          }`}
          title={isWhiteboardOpen ? 'Đóng bảng vẽ' : 'Mở bảng vẽ tương tác'}
        >
          <Presentation className="h-5 w-5" />
        </button>

        {/* STUDENT ONLY: Raise Hand */}
        {role === 'student' && (
          <button
            onClick={onRaiseHand}
            className={`h-11 px-4 rounded-xl flex items-center justify-center gap-1.5 transition active:scale-95 border text-xs font-bold ${
              isHandRaised
                ? 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                : 'bg-[#161f32] text-slate-200 border-white/[0.06] hover:bg-slate-800'
            }`}
            title={isHandRaised ? 'Hạ tay xuống' : 'Giơ tay phát biểu'}
          >
            <Hand className={`h-5 w-5 ${isHandRaised ? 'animate-bounce' : ''}`} />
            <span className="hidden sm:inline">Phát biểu</span>
          </button>
        )}

        {/* TEACHER ONLY: Attendance Export */}
        {role === 'teacher' && (
          <button
            onClick={onExportAttendance}
            className="h-11 px-4 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20 flex items-center justify-center gap-1.5 transition active:scale-95 text-xs font-bold"
            title="Xuất file báo cáo điểm danh"
          >
            <FileSpreadsheet className="h-5 w-5" />
            <span className="hidden sm:inline">Điểm danh</span>
          </button>
        )}
      </div>

      {/* Right: Toggle Chat & Leave */}
      <div className="flex items-center gap-3 w-full md:w-auto justify-center md:justify-end">
        {/* Toggle Chatbox */}
        <button
          onClick={onToggleChat}
          className={`h-11 px-4 rounded-xl flex items-center justify-center gap-2 transition active:scale-95 border text-xs font-bold relative ${
            isChatOpen
              ? 'bg-[#161f32] text-indigo-400 border-indigo-500/40 hover:bg-slate-800'
              : 'bg-[#161f32] text-slate-200 border-white/[0.06] hover:bg-slate-800'
          }`}
          title="Trò chuyện"
        >
          <MessageSquare className="h-5 w-5" />
          <span className="hidden sm:inline">Trò chuyện</span>
          {unreadCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 h-5 w-5 rounded-full bg-indigo-600 text-white flex items-center justify-center text-[10px] font-bold border-2 border-[#0a0d17] animate-pulse">
              {unreadCount}
            </span>
          )}
        </button>

        {/* Leave Room Button */}
        <button
          onClick={onLeaveRoom}
          className="h-11 px-4 rounded-xl bg-red-600 hover:bg-red-500 text-white flex items-center justify-center gap-2 transition shadow-lg shadow-red-600/15 active:scale-95 text-xs font-bold"
          title="Rời lớp học"
        >
          <LogOut className="h-4 w-4" />
          <span>Rời lớp</span>
        </button>
      </div>

    </div>
  );
}
