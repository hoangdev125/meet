import React, { useRef, useEffect } from 'react';
import { MicOff, CameraOff, MonitorUp, ScreenShare, Award, User, Volume2 } from 'lucide-react';

export default function VideoGrid({
  role,
  userName,
  partnerName,
  micActive,
  cameraActive,
  localStream,
  remoteStream,
  partnerCameraActive, // Trạng thái camera đối phương từ Firestore
  partnerMicActive,    // Trạng thái mic đối phương từ Firestore
  isScreenSharing,
  presenterRole,       // Vai trò người đang chia sẻ màn hình ('teacher' | 'student' | 'none')
  isWhiteboardOpen,
  children // This will be the whiteboard container if open
}) {
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);

  // Bind local webcam stream to the local PIP video element
  useEffect(() => {
    if (localVideoRef.current && localStream && cameraActive) {
      localVideoRef.current.srcObject = localStream;
    }
  }, [localStream, cameraActive]);

  // Bind remote stream to the main video element
  useEffect(() => {
    if (remoteVideoRef.current && remoteStream) {
      remoteVideoRef.current.srcObject = remoteStream;
    }
  }, [remoteStream]);

  // Xác định xem đối phương có bật camera và có stream hay không
  const hasRemoteVideo = remoteStream && partnerCameraActive;

  // Initials helper
  const getInitials = (name) => {
    if (!name) return 'U';
    return name.trim().split(' ').pop().slice(0, 2).toUpperCase();
  };

  return (
    <div className="grow relative w-full h-full p-4 flex gap-4 overflow-hidden bg-[#060913]">
      {/* Main Area (Main video or Whiteboard) */}
      <div className="grow h-full rounded-2xl relative overflow-hidden bg-[#101524] border border-white/[0.05] flex items-center justify-center transition-all duration-500 shadow-xl">
        {isWhiteboardOpen ? (
          /* Render Whiteboard if open */
          <div className="absolute inset-0 z-10 w-full h-full p-1 bg-[#0b0f19]">
            {children}
          </div>
        ) : isScreenSharing ? (
          /* Real Screen Share Mode */
          presenterRole === role ? (
            /* Tôi là người trình bày: Hiển thị giao diện thông báo để tránh lặp vô hạn (Infinite Mirror) */
            <div className="absolute inset-0 flex flex-col bg-[#080d1a] items-center justify-center p-6 text-center select-none">
              <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.015)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.015)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none"></div>
              
              <div className="z-10 space-y-5 max-w-md bg-[#0e172a]/80 p-8 rounded-3xl border border-indigo-500/20 shadow-2xl backdrop-blur-md">
                <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 animate-pulse">
                  <ScreenShare className="h-7 w-7" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-lg font-bold text-slate-100 tracking-tight">
                    Bạn đang chia sẻ màn hình của mình
                  </h3>
                  <p className="text-slate-400 text-xs leading-relaxed">
                    Hệ thống đang truyền tải nội dung màn hình được lựa chọn tới {partnerName} thời gian thực.
                  </p>
                </div>
              </div>
              
              <div className="absolute top-4 left-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/25 text-indigo-400 text-xs font-semibold">
                <MonitorUp className="h-3.5 w-3.5 animate-pulse" />
                <span>Đang trình bày</span>
              </div>
            </div>
          ) : (
            /* Đối phương trình bày: Hiển thị luồng video thực tế nhận được */
            <div className="absolute inset-0 w-full h-full bg-[#03060c] flex items-center justify-center">
              <video
                ref={remoteVideoRef}
                autoPlay
                playsInline
                className="w-full h-full object-contain"
              />
              <div className="absolute top-4 left-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-500/30 text-indigo-400 text-xs font-semibold z-10 shadow-lg backdrop-blur-sm">
                <MonitorUp className="h-3.5 w-3.5 animate-pulse" />
                <span>Đang xem màn hình của {partnerName}</span>
              </div>
            </div>
          )
        ) : (
          /* Live Peer Video Frame (Partner's Feed) or Fallback Avatar */
          <div className="absolute inset-0 w-full h-full bg-black flex items-center justify-center">
            {/* Always render remote video for audio/video stream playback */}
            <video
              ref={remoteVideoRef}
              autoPlay
              playsInline
              className={`w-full h-full object-contain ${hasRemoteVideo ? 'block' : 'hidden'}`}
            />

            {/* Fallback Avatar Frame if Partner's Camera is disabled or remoteStream not active */}
            {!hasRemoteVideo && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0d1222]">
                {/* Visual soundwave/mesh backdrop when remote is "talking" */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] bg-indigo-600/5 rounded-full blur-3xl pointer-events-none"></div>

                <div className="flex flex-col items-center space-y-4 z-10">
                  <div className="relative">
                    {/* pulsing glow boundary if active */}
                    <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 opacity-20 blur-xl scale-120 animate-pulse"></div>
                    
                    <div className="h-28 w-28 rounded-full bg-gradient-to-tr from-[#16223f] to-[#203460] border border-white/[0.1] flex items-center justify-center text-3xl font-extrabold text-indigo-300 relative shadow-2xl">
                      {getInitials(partnerName)}
                      
                      {/* Status Indicator bottom right */}
                      <span className={`absolute bottom-1 right-1 h-5 w-5 rounded-full border-2 border-[#0d1222] flex items-center justify-center ${
                        partnerMicActive ? 'bg-emerald-500' : 'bg-red-500'
                      }`}>
                        {partnerMicActive ? (
                          <span className="h-2 w-2 rounded-full bg-white animate-ping"></span>
                        ) : (
                          <MicOff className="h-2.5 w-2.5 text-white" />
                        )}
                      </span>
                    </div>
                  </div>

                  <div className="text-center space-y-1">
                    <h3 className="font-bold text-slate-200 tracking-wide text-sm flex items-center gap-1.5 justify-center">
                      {role === 'teacher' ? (
                        <>
                          <User className="h-4 w-4 text-slate-400" />
                          <span>Học sinh: {partnerName}</span>
                        </>
                      ) : (
                        <>
                          <Award className="h-4 w-4 text-indigo-400" />
                          <span>Giáo viên: {partnerName}</span>
                        </>
                      )}
                    </h3>
                    
                    <span className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider bg-slate-900/60 px-2.5 py-1 rounded-full border ${
                      partnerMicActive 
                        ? 'text-slate-400 border-white/[0.03]' 
                        : 'text-red-400 border-red-500/15 bg-red-500/5'
                    }`}>
                      {partnerMicActive ? (
                        <>
                          <Volume2 className="h-3 w-3 text-slate-400 animate-pulse" />
                          <span>Mic Đang Mở</span>
                        </>
                      ) : (
                        <>
                          <MicOff className="h-3 w-3 text-red-400" />
                          <span>Mic Đang Tắt</span>
                        </>
                      )}
                    </span>
                  </div>
                </div>
              </div>
            )}
            
            {/* Thẻ hiển thị Trạng thái tắt mic của đối phương */}
            {!partnerMicActive && (
              <div className="absolute top-4 right-4 p-2 rounded-xl bg-red-500/80 text-white border border-red-500/30 z-10 flex items-center gap-1.5 shadow-lg backdrop-blur-sm animate-pulse">
                <MicOff className="h-4 w-4 text-white" />
                <span className="text-[10px] font-bold uppercase tracking-wider hidden sm:inline">Đối phương tắt mic</span>
              </div>
            )}

            {/* Bottom info badge */}
            <div className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900/80 border border-white/[0.05] text-slate-400 text-xs z-10">
              <User className="h-3.5 w-3.5" />
              <span>{partnerName}</span>
            </div>
          </div>
        )}
      </div>

      {/* Picture-in-Picture Local Video (Corner Frame) */}
      <div 
        className={`absolute bottom-6 right-6 w-40 h-52 sm:w-48 sm:h-64 rounded-2xl overflow-hidden bg-[#161f35] border-2 shadow-2xl transition-all duration-300 z-20 ${
          cameraActive ? 'border-indigo-500/60' : 'border-white/[0.08]'
        }`}
      >
        {cameraActive && localStream ? (
          /* Actual local webcam stream */
          <div className="w-full h-full relative">
            <video
              ref={localVideoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover scale-x-[-1]" // mirror local camera
            />
            {/* Status overlay */}
            <div className="absolute top-2 right-2 flex gap-1">
              {!micActive && (
                <div className="p-1 rounded-lg bg-red-600/90 text-white border border-red-500/30">
                  <MicOff className="h-3 w-3" />
                </div>
              )}
            </div>
            <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-slate-900/70 border border-white/[0.05] text-[10px] text-slate-300 font-medium">
              Bạn (Tôi)
            </div>
          </div>
        ) : (
          /* Avatar fallback if camera is disabled */
          <div className="w-full h-full flex flex-col items-center justify-center bg-[#101526] relative p-4 select-none">
            <div className="h-16 w-16 rounded-full bg-[#18233c] border border-white/[0.05] flex items-center justify-center text-lg font-bold text-slate-300 shadow-inner relative">
              {getInitials(userName)}
              {/* Pulsing indicator */}
              <span className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-slate-500 border-2 border-[#101526]"></span>
            </div>
            
            <p className="text-[10px] text-slate-400 font-semibold mt-3 truncate max-w-full">{userName}</p>
            
            <div className="flex gap-1 mt-2">
              <span className="p-1.5 rounded-lg bg-slate-900 border border-white/[0.03] text-slate-500">
                <CameraOff className="h-3.5 w-3.5" />
              </span>
              {!micActive && (
                <span className="p-1.5 rounded-lg bg-red-500/15 border border-red-500/25 text-red-400">
                  <MicOff className="h-3.5 w-3.5" />
                </span>
              )}
            </div>

            <div className="absolute bottom-2 left-2 text-[9px] text-slate-500 uppercase font-bold tracking-wider">
              Camera Tắt
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
