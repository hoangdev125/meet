import React, { useEffect, useRef, useState } from 'react';
import { 
  Mic, MicOff, Video, VideoOff, Monitor, MonitorUp,
  MessageSquare, Hand, LayoutGrid, Maximize, Minimize,
  PhoneOff
} from 'lucide-react';

/* ══════════════════════════════════════════════════════
   ÂM THANH THÔNG BÁO (Web Audio API — không cần file)
   ══════════════════════════════════════════════════════ */
let audioCtx = null;
const getAudioCtx = () => {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  return audioCtx;
};

// Tiếng "ting-ting" vui khi có người vào
const playJoinSound = () => {
  try {
    const ctx = getAudioCtx();
    const now = ctx.currentTime;

    // Nốt 1: C5 (523Hz)
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(523, now);
    gain1.gain.setValueAtTime(0.15, now);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    osc1.connect(gain1).connect(ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.3);

    // Nốt 2: E5 (659Hz) — cao hơn, tạo cảm giác vui
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(659, now + 0.12);
    gain2.gain.setValueAtTime(0, now);
    gain2.gain.setValueAtTime(0.15, now + 0.12);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
    osc2.connect(gain2).connect(ctx.destination);
    osc2.start(now + 0.12);
    osc2.stop(now + 0.45);
  } catch (e) { /* AudioContext chưa sẵn sàng */ }
};

// Tiếng "boop" nhẹ khi có người rời
const playLeaveSound = () => {
  try {
    const ctx = getAudioCtx();
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(440, now);
    osc.frequency.exponentialRampToValueAtTime(280, now + 0.25);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.3);
  } catch (e) { /* AudioContext chưa sẵn sàng */ }
};

/* ══════════════════════════════════════════════════════
   TOOLBAR BUTTON COMPONENTS
   ══════════════════════════════════════════════════════ */
const variantStyles = {
  danger:  'bg-red-500/15 text-red-400 ring-1 ring-red-500/25',
  info:    'bg-indigo-500/15 text-indigo-400 ring-1 ring-indigo-500/25',
  warning: 'bg-amber-500/15 text-amber-400 ring-1 ring-amber-500/25',
  success: 'bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/25',
};

const ToolbarBtn = ({ icon: Icon, label, active, variant, onClick }) => {
  const baseClass = active && variant
    ? variantStyles[variant] || variantStyles.info
    : 'text-slate-400 hover:text-white hover:bg-white/[0.07]';

  return (
    <div className="relative group">
      <button
        onClick={onClick}
        className={`
          relative flex items-center justify-center w-12 h-12 rounded-2xl 
          transition-all duration-200 cursor-pointer active:scale-[0.85]
          ${baseClass}
        `}
      >
        <Icon className="h-[22px] w-[22px]" strokeWidth={1.8} />
        {active && variant === 'danger' && (
          <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-red-400 animate-pulse" />
        )}
      </button>
      <div className="
        absolute bottom-full left-1/2 -translate-x-1/2 mb-3 
        px-3 py-1.5 rounded-xl 
        bg-[#0a0e1a]/95 border border-white/[0.08] backdrop-blur-sm
        text-white text-[11px] font-semibold tracking-wide whitespace-nowrap 
        opacity-0 pointer-events-none group-hover:opacity-100 
        transition-all duration-200 translate-y-1 group-hover:translate-y-0
        shadow-xl shadow-black/40
      ">
        {label}
        <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-[3px] w-[6px] h-[6px] bg-[#0a0e1a]/95 border-r border-b border-white/[0.08] rotate-45" />
      </div>
    </div>
  );
};

const HangupBtn = ({ onClick }) => (
  <div className="relative group">
    <button
      onClick={onClick}
      className="
        flex items-center justify-center w-14 h-12 rounded-2xl 
        bg-gradient-to-b from-red-500 to-red-600 
        hover:from-red-400 hover:to-red-500 
        text-white shadow-lg shadow-red-600/30 hover:shadow-red-500/50
        transition-all duration-200 cursor-pointer active:scale-[0.88]
      "
    >
      <PhoneOff className="h-[22px] w-[22px]" strokeWidth={2} />
    </button>
    <div className="
      absolute bottom-full left-1/2 -translate-x-1/2 mb-3 
      px-3 py-1.5 rounded-xl bg-red-950/95 border border-red-500/20 backdrop-blur-sm
      text-red-200 text-[11px] font-semibold tracking-wide whitespace-nowrap 
      opacity-0 pointer-events-none group-hover:opacity-100 
      transition-all duration-200 translate-y-1 group-hover:translate-y-0 shadow-xl
    ">
      Rời lớp học
    </div>
  </div>
);

const Divider = () => (
  <div className="w-px h-9 bg-gradient-to-b from-transparent via-white/[0.08] to-transparent mx-1" />
);

/* ══════════════════════════════════════════════════════
   COMPONENT CHÍNH: JitsiMeeting
   ══════════════════════════════════════════════════════ */
const JitsiMeeting = ({ roomName, userName, onLeave, onParticipantEvent }) => {
  const jitsiContainerRef = useRef(null);
  const apiRef = useRef(null);
  const onLeaveRef = useRef(onLeave);

  // Trạng thái đồng bộ từ Jitsi API
  const [isReady, setIsReady] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [isHandRaised, setIsHandRaised] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isTileView, setIsTileView] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => { onLeaveRef.current = onLeave; }, [onLeave]);

  // ─── Khởi tạo Jitsi Meet ───
  useEffect(() => {
    if (!window.JitsiMeetExternalAPI) {
      console.error('[HoangMeet] Jitsi Meet External API không khả dụng');
      return;
    }

    const domain = 'meet.systemli.org';
    const options = {
      roomName: (roomName || '').toLowerCase().replace(/\s+/g, '-'),
      width: '100%',
      height: '100%',
      parentNode: jitsiContainerRef.current,
      userInfo: { displayName: userName },
      configOverwrite: {
        startWithAudioMuted: false,
        startWithVideoMuted: false,
        prejoinPageEnabled: false,
        desktopSharingChromeSources: ['screen', 'window', 'tab'],
        toolbarButtons: [],
        hideConferenceSubject: true,
        hideConferenceTimer: true,
      },
      interfaceConfigOverwrite: {
        TOOLBAR_BUTTONS: [],
        TOOLBAR_ALWAYS_VISIBLE: false,
        SHOW_CHROME_EXTENSION_BANNER: false,
        MOBILE_APP_PROMO: false,
        HIDE_INVITE_MORE_HEADER: true,
        DISABLE_JOIN_LEAVE_NOTIFICATIONS: false,
        filmStripOnly: false,
      }
    };

    const api = new window.JitsiMeetExternalAPI(domain, options);
    apiRef.current = api;

    // Khi vào phòng thành công
    api.addEventListener('videoConferenceJoined', () => {
      setIsReady(true);
      console.log('[HoangMeet] Đã kết nối vào phòng học');
    });

    // Đồng bộ trạng thái các nút
    api.addEventListener('audioMuteStatusChanged', ({ muted }) => setIsMuted(muted));
    api.addEventListener('videoMuteStatusChanged', ({ muted }) => setIsVideoOff(muted));
    api.addEventListener('screenSharingStatusChanged', ({ on }) => setIsScreenSharing(on));
    api.addEventListener('raiseHandUpdated', ({ handRaised }) => setIsHandRaised(!!handRaised));
    api.addEventListener('tileViewChanged', ({ enabled }) => setIsTileView(enabled));
    api.addEventListener('chatUpdated', ({ isOpen }) => setIsChatOpen(isOpen));

    // 🔊 Âm thanh khi có người tham gia
    api.addEventListener('participantJoined', (participant) => {
      playJoinSound();
      if (onParticipantEvent) {
        onParticipantEvent({ type: 'joined', name: participant.displayName || 'Ai đó' });
      }
    });

    // 🔊 Âm thanh khi có người rời
    api.addEventListener('participantLeft', (participant) => {
      playLeaveSound();
      if (onParticipantEvent) {
        onParticipantEvent({ type: 'left', name: participant.displayName || 'Ai đó' });
      }
    });

    // Khi người dùng bấm đóng (trong iframe Jitsi)
    api.addEventListener('readyToClose', () => {
      if (onLeaveRef.current) onLeaveRef.current();
    });

    return () => {
      api.dispose();
      apiRef.current = null;
    };
  }, [roomName, userName]);

  // ─── Theo dõi fullscreen ───
  useEffect(() => {
    const handleChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', handleChange);
    return () => document.removeEventListener('fullscreenchange', handleChange);
  }, []);

  // ─── Hàm điều khiển ───
  const exec = (cmd) => apiRef.current?.executeCommand(cmd);

  const toggleFullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen();
  };

  const handleHangup = () => {
    if (onLeaveRef.current) onLeaveRef.current();
  };

  // ─── Render ───
  return (
    <div className="relative w-full h-full">
      {/* Jitsi iframe */}
      <div 
        ref={jitsiContainerRef} 
        className="w-full h-full bg-[#080c18] rounded-2xl overflow-hidden"
        style={{ minHeight: '500px' }}
      />
      
      {/* ═══ THANH CÔNG CỤ TÙY CHỈNH ═══ */}
      {isReady && (
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-50">
          <div className="animate-toolbar-enter">
            <div className="
              flex items-center gap-1 
              px-3 py-2 
              rounded-[20px] 
              bg-[#0a0f1e]/80 backdrop-blur-2xl 
              border border-white/[0.07]
              shadow-[0_8px_40px_rgba(0,0,0,0.55),0_0_0_1px_rgba(255,255,255,0.03)]
            ">
              {/* Nhóm 1: Micro & Camera */}
              <ToolbarBtn 
                icon={isMuted ? MicOff : Mic} 
                label={isMuted ? 'Bật Micro' : 'Tắt Micro'} 
                active={isMuted} variant="danger"
                onClick={() => exec('toggleAudio')} 
              />
              <ToolbarBtn 
                icon={isVideoOff ? VideoOff : Video} 
                label={isVideoOff ? 'Bật Camera' : 'Tắt Camera'} 
                active={isVideoOff} variant="danger"
                onClick={() => exec('toggleVideo')} 
              />

              <Divider />

              {/* Nhóm 2: Chia sẻ & Tương tác */}
              <ToolbarBtn 
                icon={isScreenSharing ? MonitorUp : Monitor} 
                label={isScreenSharing ? 'Dừng chia sẻ' : 'Chia sẻ màn hình'} 
                active={isScreenSharing} variant="success"
                onClick={() => exec('toggleShareScreen')} 
              />
              <ToolbarBtn 
                icon={MessageSquare} 
                label={isChatOpen ? 'Đóng Chat' : 'Mở Chat'} 
                active={isChatOpen} variant="info"
                onClick={() => exec('toggleChat')} 
              />
              <ToolbarBtn 
                icon={Hand} 
                label={isHandRaised ? 'Hạ tay' : 'Giơ tay'} 
                active={isHandRaised} variant="warning"
                onClick={() => exec('toggleRaiseHand')} 
              />

              <Divider />

              {/* Nhóm 4: Bố cục */}
              <ToolbarBtn 
                icon={LayoutGrid} 
                label={isTileView ? 'Chế độ Speaker' : 'Chế độ Tile'} 
                active={isTileView} variant="info"
                onClick={() => exec('toggleTileView')} 
              />
              <ToolbarBtn 
                icon={isFullscreen ? Minimize : Maximize} 
                label={isFullscreen ? 'Thoát toàn màn hình' : 'Toàn màn hình'} 
                active={isFullscreen} variant="info"
                onClick={toggleFullscreen} 
              />

              <Divider />

              {/* Nút rời phòng */}
              <HangupBtn onClick={handleHangup} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default JitsiMeeting;
