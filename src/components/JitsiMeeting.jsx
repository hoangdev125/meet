import React, { useEffect, useRef } from 'react';

const JitsiMeeting = ({ roomName, userName, onLeave }) => {
  const jitsiContainerRef = useRef(null);

  useEffect(() => {
    // Kiểm tra xem script Jitsi đã tải thành công chưa
    if (!window.JitsiMeetExternalAPI) {
      console.error('Jitsi Meet External API không khả dụng');
      return;
    }

    // Các tùy chọn cấu hình phòng họp
    const domain = 'meet.jit.si'; // Server Jitsi công cộng
    const options = {
      roomName: (roomName || '').toLowerCase().replace(/\s+/g, '-'), // Tên phòng (ép chữ thường, bỏ cách)
      width: '100%',
      height: '100%',
      parentNode: jitsiContainerRef.current, // Nhúng vào thẻ div local
      userInfo: {
        displayName: userName // Tên hiển thị
      },
      configOverwrite: {
        startWithAudioMuted: false,
        startWithVideoMuted: false,
        prejoinPageEnabled: false, // Bỏ qua màn hình chờ kiểm tra cam/mic của Jitsi để vào thẳng
      },
      interfaceConfigOverwrite: {
        TOOLBAR_BUTTONS: [
          'microphone', 'camera', 'desktop', 'fullscreen',
          'fodeviceselection', 'hangup', 'profile', 'chat',
          'raisehand', 'videoquality', 'tileview', 'shortcuts',
          'mute-everyone', 'select-background'
        ],
      }
    };

    // Khởi tạo phòng họp Jitsi
    const api = new window.JitsiMeetExternalAPI(domain, options);

    // Lắng nghe sự kiện khi người dùng bấm nút tắt cuộc gọi (gác máy)
    api.addEventListener('readyToClose', () => {
      if (onLeave) onLeave(); // Gọi hàm xử lý quay lại màn hình chính
    });

    // Dọn dẹp phòng họp khi component bị unmount (rời phòng)
    return () => {
      api.dispose();
    };
  }, [roomName, userName, onLeave]);

  return (
    <div 
      ref={jitsiContainerRef} 
      className="w-full h-full bg-[#101524] rounded-2xl overflow-hidden border border-white/[0.05]"
      style={{ minHeight: '600px' }}
    />
  );
};

export default JitsiMeeting;
