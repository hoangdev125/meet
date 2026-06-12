import React, { useState, useEffect, useRef } from 'react';
import WelcomeScreen from './components/WelcomeScreen';
import VideoGrid from './components/VideoGrid';
import Whiteboard from './components/Whiteboard';
import ChatSidebar from './components/ChatSidebar';
import ControlBar from './components/ControlBar';
import { Copy, Check, Clock, Award, User, ShieldAlert } from 'lucide-react';

// Import cấu hình Firebase Firestore
import { db } from './firebase';
import { doc, setDoc, getDoc, updateDoc, onSnapshot, collection, addDoc } from 'firebase/firestore';

// Cấu hình ICE Servers để thiết lập kết nối ngang hàng WebRTC
// STUN giúp tìm IP công cộng. TURN (Relay) giúp truyền tải video/audio qua internet khi hai bên ở khác mạng LAN, bị chặn bởi tường lửa của nhà mạng.
const servers = {
  iceServers: [
    {
      // STUN Server miễn phí của Google
      urls: [
        'stun:stun1.l.google.com:19302',
        'stun:stun2.l.google.com:19302',
      ],
    },
    // --- KHAI BÁO TURN SERVER ĐỂ KẾT NỐI KHÁC MẠNG LAN (METERED.CA) ---
    {
      urls: [
        'turn:openrelay.metered.ca:80',
        'turn:openrelay.metered.ca:443',
        'turn:openrelay.metered.ca:443?transport=tcp'
      ],
      username: 'c72609894d24ed96d41c1eb9',
      credential: 'Fc2Si5sHb3NY6lfz',
    }
  ],
  iceCandidatePoolSize: 10,
};

export default function App() {
  // Trạng thái màn hình và phòng
  const [screen, setScreen] = useState('welcome'); // 'welcome' | 'room'
  const [roomId, setRoomId] = useState('');
  const [userName, setUserName] = useState('');
  const [role, setRole] = useState('student'); // 'teacher' | 'student'
  const [partnerName, setPartnerName] = useState('');

  // Trạng thái truyền thông (Media stream)
  const [micActive, setMicActive] = useState(true);
  const [cameraActive, setCameraActive] = useState(false);
  const [localStream, setLocalStream] = useState(null);
  const [remoteStream, setRemoteStream] = useState(null); // Luồng video/audio nhận được từ đối phương
  const [partnerCameraActive, setPartnerCameraActive] = useState(false); // Trạng thái camera đối phương
  const [partnerMicActive, setPartnerMicActive] = useState(true);     // Trạng thái mic đối phương
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [presenterRole, setPresenterRole] = useState('none');        // 'none' | 'teacher' | 'student'
  
  const screenStreamRef = useRef(null); // Ref để lưu trữ DisplayMedia stream

  // Trạng thái các tính năng tương tác
  const [isWhiteboardOpen, setIsWhiteboardOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isHandRaised, setIsHandRaised] = useState(false);
  const [messages, setMessages] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  // Trạng thái bộ đếm giờ và sao chép mã phòng
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isCopied, setIsCopied] = useState(false);
  const [mediaError, setMediaError] = useState('');

  // Sử dụng Refs để lưu trữ các thực thể không kích hoạt re-render
  const pcRef = useRef(null); // Lưu trữ đối tượng RTCPeerConnection
  const unsubscribersRef = useRef([]); // Lưu các hàm hủy lắng nghe Firestore để tránh rò rỉ bộ nhớ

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

  // LOGIC WEBRTC SIGNALING & MEDIA DEVICES
  useEffect(() => {
    if (screen !== 'room') {
      // Dọn dẹp WebRTC khi thoát phòng học
      if (pcRef.current) {
        pcRef.current.close();
        pcRef.current = null;
      }
      setRemoteStream(null);
      unsubscribersRef.current.forEach((unsub) => unsub());
      unsubscribersRef.current = [];
      return;
    }

    const startCall = async () => {
      let stream = null;
      
      // BƯỚC 1: Lấy Camera/Microphone của người dùng
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 640, height: 480 },
          audio: true,
        });
        setLocalStream(stream);
        setCameraActive(true);
        setMicActive(true);
        setMediaError('');
      } catch (err) {
        console.warn('Không thể xin quyền cả camera và mic, thử fallback chỉ xin micro:', err);
        try {
          stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          setLocalStream(stream);
          setCameraActive(false);
          setMicActive(true);
          setMediaError('Không phát hiện Camera. Đã tự động kích hoạt Microphone.');
        } catch (audioErr) {
          console.error('Không thể truy cập camera hoặc microphone:', audioErr);
          setLocalStream(null);
          setCameraActive(false);
          setMicActive(false);
          setMediaError('Không thể truy cập Camera & Mic. Vui lòng cấp quyền trong cài đặt trình duyệt.');
        }
      }

      // BƯỚC 2: Khởi tạo kết nối ngang hàng RTCPeerConnection
      const pc = new RTCPeerConnection(servers);
      pcRef.current = pc;

      // Đẩy các Track (Audio, Video) local của mình vào Peer Connection
      if (stream) {
        stream.getTracks().forEach((track) => {
          pc.addTrack(track, stream);
        });
      }

      // Nhận luồng dữ liệu Video/Audio từ đối phương (Remote Stream)
      const remoteStreamInstance = new MediaStream();
      pc.ontrack = (event) => {
        event.streams[0].getTracks().forEach((track) => {
          remoteStreamInstance.addTrack(track);
        });
        setRemoteStream(remoteStreamInstance);
      };

      const roomDocRef = doc(db, 'rooms', roomId);

      if (role === 'teacher') {
        // --- LOGIC CHO GIÁO VIÊN (HOST - NGƯỜI GỌI) ---
        const callerCandidatesCollection = collection(roomDocRef, 'callerCandidates');

        // Khi tìm thấy các ICE candidate của Giáo viên, lưu lên Firestore
        pc.onicecandidate = (event) => {
          if (event.candidate) {
            addDoc(callerCandidatesCollection, event.candidate.toJSON());
          }
        };

        // Tạo SDP Offer
        const offerDescription = await pc.createOffer();
        await pc.setLocalDescription(offerDescription);

        const roomWithOffer = {
          offer: {
            type: offerDescription.type,
            sdp: offerDescription.sdp,
          },
          isTeacherCamOn: cameraActive,
          isTeacherMicOn: micActive,
          isStudentCamOn: false,
          isStudentMicOn: true,
          screenSharingUser: 'none',
        };
        await setDoc(roomDocRef, roomWithOffer);

        // Lắng nghe xem khi nào Học sinh (Callee) gửi SDP Answer và thay đổi Media/Màn hình
        const unsubRoom = onSnapshot(roomDocRef, (snapshot) => {
          const data = snapshot.data();
          if (data) {
            if (data.answer && !pc.currentRemoteDescription) {
              const answerDescription = new RTCSessionDescription(data.answer);
              pc.setRemoteDescription(answerDescription);
            }
            if (data.isStudentCamOn !== undefined) setPartnerCameraActive(data.isStudentCamOn);
            if (data.isStudentMicOn !== undefined) setPartnerMicActive(data.isStudentMicOn);
            if (data.screenSharingUser !== undefined) {
              setPresenterRole(data.screenSharingUser);
              setIsScreenSharing(data.screenSharingUser !== 'none');
            }
          }
        });
        unsubscribersRef.current.push(unsubRoom);

        // Lắng nghe các ICE candidates gửi lên từ Học sinh
        const calleeCandidatesCollection = collection(roomDocRef, 'calleeCandidates');
        const unsubCalleeCandidates = onSnapshot(calleeCandidatesCollection, (snapshot) => {
          snapshot.docChanges().forEach((change) => {
            if (change.type === 'added') {
              const data = change.doc.data();
              const candidate = new RTCIceCandidate(data);
              pc.addIceCandidate(candidate);
            }
          });
        });
        unsubscribersRef.current.push(unsubCalleeCandidates);

      } else {
        // --- LOGIC CHO HỌC SINH (GUEST - NGƯỜI NHẬN) ---
        const calleeCandidatesCollection = collection(roomDocRef, 'calleeCandidates');

        // Khi tìm thấy các ICE candidate của Học sinh, lưu lên Firestore
        pc.onicecandidate = (event) => {
          if (event.candidate) {
            addDoc(calleeCandidatesCollection, event.candidate.toJSON());
          }
        };

        // Đọc thông tin SDP Offer từ Giáo viên đã tạo sẵn trên Firestore
        const roomSnapshot = await getDoc(roomDocRef);
        if (!roomSnapshot.exists()) {
          alert('Mã phòng học không hợp lệ hoặc không tồn tại!');
          setScreen('welcome');
          if (stream) stream.getTracks().forEach(t => t.stop());
          setLocalStream(null);
          return;
        }

        const roomData = roomSnapshot.data();
        if (!roomData?.offer) {
          alert('Giáo viên chưa khởi tạo lớp học. Vui lòng đợi trong giây lát.');
          setScreen('welcome');
          if (stream) stream.getTracks().forEach(t => t.stop());
          setLocalStream(null);
          return;
        }

        // Đặt Remote Description nhận được từ Giáo viên
        const offerDescription = new RTCSessionDescription(roomData.offer);
        await pc.setRemoteDescription(offerDescription);

        // Tạo SDP Answer và lưu ngược lại lên Firestore
        const answerDescription = await pc.createAnswer();
        await pc.setLocalDescription(answerDescription);

        const roomWithAnswer = {
          answer: {
            type: answerDescription.type,
            sdp: answerDescription.sdp,
          },
          isStudentCamOn: cameraActive,
          isStudentMicOn: micActive,
        };
        await updateDoc(roomDocRef, roomWithAnswer);

        // Lắng nghe trạng thái Media của Giáo viên và Chia sẻ màn hình
        const unsubRoom = onSnapshot(roomDocRef, (snapshot) => {
          const data = snapshot.data();
          if (data) {
            if (data.isTeacherCamOn !== undefined) setPartnerCameraActive(data.isTeacherCamOn);
            if (data.isTeacherMicOn !== undefined) setPartnerMicActive(data.isTeacherMicOn);
            if (data.screenSharingUser !== undefined) {
              setPresenterRole(data.screenSharingUser);
              setIsScreenSharing(data.screenSharingUser !== 'none');
            }
          }
        });
        unsubscribersRef.current.push(unsubRoom);

        // Lắng nghe các ICE candidates gửi lên từ Giáo viên
        const callerCandidatesCollection = collection(roomDocRef, 'callerCandidates');
        const unsubCallerCandidates = onSnapshot(callerCandidatesCollection, (snapshot) => {
          snapshot.docChanges().forEach((change) => {
            if (change.type === 'added') {
              const data = change.doc.data();
              const candidate = new RTCIceCandidate(data);
              pc.addIceCandidate(candidate);
            }
          });
        });
        unsubscribersRef.current.push(unsubCallerCandidates);
      }
    };

    startCall();

    // Cleanup khi thoát hoặc rời màn hình room
    return () => {
      if (pcRef.current) {
        pcRef.current.close();
        pcRef.current = null;
      }
      if (screenStreamRef.current) {
        screenStreamRef.current.getTracks().forEach((track) => track.stop());
        screenStreamRef.current = null;
      }
      setRemoteStream(null);
      setPartnerCameraActive(false);
      setPartnerMicActive(true);
      setPresenterRole('none');
      unsubscribersRef.current.forEach((unsub) => unsub());
      unsubscribersRef.current = [];
    };
  }, [screen]);

  // Đồng bộ trạng thái Mic/Cam local lên Firestore khi người dùng bấm Mute/Unmute
  useEffect(() => {
    if (screen !== 'room' || !roomId) return;

    const roomDocRef = doc(db, 'rooms', roomId);
    const updateData = {};

    if (role === 'teacher') {
      updateData.isTeacherCamOn = cameraActive;
      updateData.isTeacherMicOn = micActive;
    } else {
      updateData.isStudentCamOn = cameraActive;
      updateData.isStudentMicOn = micActive;
    }

    updateDoc(roomDocRef, updateData).catch((err) => {
      console.warn('Lỗi đồng bộ trạng thái Media lên Firestore:', err);
    });
  }, [cameraActive, micActive, screen, roomId, role]);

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

    // Xác định tên đối phương giả lập cho khung hiển thị metadata
    const partner = role === 'teacher' ? 'Học sinh Nguyễn Văn An' : 'Thầy Nguyễn Tiến Dũng';
    setPartnerName(partner);

    // Khởi tạo các tin nhắn hệ thống chào mừng ban đầu
    setMessages([
      {
        id: 'sys-1',
        text: `Lớp học trực tuyến đã được kết nối. Room ID: ${roomId}`,
        timestamp: Date.now(),
        senderId: 'system',
        senderName: 'Hệ thống',
        role: 'system',
      },
      {
        id: 'sys-2',
        text:
          role === 'teacher'
            ? `Bạn tham gia với vai trò GIÁO VIÊN. Đang thiết lập Signaling Server và đợi Học sinh tham gia...`
            : `Bạn tham gia với vai trò HỌC SINH. Đang đồng bộ WebRTC Offer và tham gia phòng...`,
        timestamp: Date.now() + 500,
        senderId: 'system',
        senderName: 'Hệ thống',
        role: 'system',
      },
    ]);

    setScreen('room');
  };

  // Bật/tắt camera bằng track.enabled để giữ nguyên trạng kết nối WebRTC Peer
  const handleToggleCamera = async () => {
    if (localStream) {
      const videoTracks = localStream.getVideoTracks();
      if (videoTracks.length > 0) {
        const nextState = !cameraActive;
        videoTracks.forEach((track) => {
          track.enabled = nextState;
        });
        setCameraActive(nextState);
      } else if (!cameraActive) {
        // Cố gắng xin thêm track video nếu ban đầu bị lỗi hoặc không có camera
        try {
          const newStream = await navigator.mediaDevices.getUserMedia({
            video: { width: 640, height: 480 },
          });
          const videoTrack = newStream.getVideoTracks()[0];
          localStream.addTrack(videoTrack);
          if (pcRef.current) {
            pcRef.current.addTrack(videoTrack, localStream);
          }
          setCameraActive(true);
          setMediaError('');
        } catch (err) {
          console.error('Không thể mở Camera:', err);
          alert('Không thể mở Camera. Vui lòng kiểm tra quyền camera trong cài đặt trình duyệt.');
        }
      }
    }
  };

  // Bật/tắt Microphone bằng track.enabled
  const handleToggleMic = () => {
    if (localStream) {
      const audioTracks = localStream.getAudioTracks();
      if (audioTracks.length > 0) {
        const nextState = !micActive;
        audioTracks.forEach((track) => {
          track.enabled = nextState;
        });
        setMicActive(nextState);
      }
    }
  };

  const handleToggleScreenShare = async () => {
    if (!isScreenSharing) {
      // BẮT ĐẦU CHIA SẺ MÀN HÌNH
      try {
        const stream = await navigator.mediaDevices.getDisplayMedia({
          video: true,
        });
        screenStreamRef.current = stream;
        const screenTrack = stream.getVideoTracks()[0];

        // Lưu trữ track camera ban đầu để khôi phục sau này
        const originalVideoTrack = localStream?.getVideoTracks()[0];

        // Thay thế track video trong Peer Connection bằng track màn hình
        if (pcRef.current) {
          const senders = pcRef.current.getSenders();
          const videoSender = senders.find((s) => s.track && s.track.kind === 'video');
          if (videoSender) {
            await videoSender.replaceTrack(screenTrack);
          } else {
            pcRef.current.addTrack(screenTrack, stream);
          }
        }

        setIsScreenSharing(true);
        setPresenterRole(role);
        setIsWhiteboardOpen(false);

        // Đồng bộ trạng thái trình bày lên Firestore
        const roomDocRef = doc(db, 'rooms', roomId);
        await updateDoc(roomDocRef, {
          screenSharingUser: role,
        });

        // Lắng nghe khi người dùng tắt chia sẻ bằng nút hệ thống/trình duyệt
        screenTrack.onended = async () => {
          await stopScreenSharing(originalVideoTrack);
        };
      } catch (err) {
        console.error('Lỗi khởi động chia sẻ màn hình:', err);
      }
    } else {
      // DỪNG CHIA SẺ MÀN HÌNH
      const originalVideoTrack = localStream?.getVideoTracks()[0];
      await stopScreenSharing(originalVideoTrack);
    }
  };

  const stopScreenSharing = async (originalVideoTrack) => {
    if (screenStreamRef.current) {
      screenStreamRef.current.getTracks().forEach((track) => track.stop());
      screenStreamRef.current = null;
    }

    // Khôi phục lại track camera ban đầu
    if (pcRef.current) {
      const senders = pcRef.current.getSenders();
      const videoSender = senders.find((s) => s.track && s.track.kind === 'video');
      if (videoSender) {
        await videoSender.replaceTrack(originalVideoTrack || null);
      }
    }

    setIsScreenSharing(false);
    setPresenterRole('none');

    // Đồng bộ lên Firestore để đối phương trở lại chế độ xem camera
    const roomDocRef = doc(db, 'rooms', roomId);
    await updateDoc(roomDocRef, {
      screenSharingUser: 'none',
    }).catch((err) => console.warn(err));
  };

  const handleToggleWhiteboard = () => {
    setIsWhiteboardOpen((prev) => !prev);
    if (!isWhiteboardOpen) {
      setIsScreenSharing(false);
    }
  };

  const handleToggleChat = () => {
    setIsChatOpen((prev) => !prev);
    if (!isChatOpen) {
      setUnreadCount(0);
    }
  };

  // Học sinh giơ tay
  const handleRaiseHand = () => {
    const nextHandState = !isHandRaised;
    setIsHandRaised(nextHandState);

    const handMsg = {
      id: `hand-${Date.now()}`,
      text: nextHandState ? '🙋‍♂️ Em muốn đặt câu hỏi ạ!' : 'Hạ tay.',
      timestamp: Date.now(),
      senderId: 'me',
      senderName: userName,
      role: role,
      isRaiseHand: nextHandState,
    };
    setMessages((prev) => [...prev, handMsg]);

    // Trình giả lập phản hồi của Giáo viên khi học sinh giơ tay
    if (nextHandState) {
      setTimeout(() => {
        setMessages((prev) => [
          ...prev,
          {
            id: `teach-ack-${Date.now()}`,
            text: `Thầy đã nhận được tín hiệu của ${userName}. Xin mời em phát biểu.`,
            timestamp: Date.now(),
            senderId: 'partner',
            senderName: partnerName,
            role: 'teacher',
          },
        ]);
        if (!isChatOpen) {
          setUnreadCount((c) => c + 1);
        }
      }, 1500);
    }
  };

  // Xuất file báo cáo điểm danh lớp học
  const handleExportAttendance = () => {
    const now = new Date();
    const duration = formatTime(elapsedSeconds);
    const content = `==================================================
BÁO CÁO ĐIỂM DANH LỚP HỌC TRỰC TUYẾN - EDUMEET
==================================================
Mã lớp học: ${roomId}
Thời gian xuất: ${now.toLocaleString('vi-VN')}
Thời lượng buổi học: ${duration}

DANH SÁCH THÀNH VIÊN HIỆN DIỆN:
1. ${userName} (Giáo viên) - Đã vào lớp - Đang kết nối
2. ${partnerName} (Học sinh) - Đã vào lớp - Đang kết nối

CHI TIẾT:
- Giáo viên bắt đầu lớp học lúc: ${new Date(now - elapsedSeconds * 1000).toLocaleTimeString('vi-VN')}
- Học sinh Nguyễn Văn An đã tham dự đúng giờ.
- Số lần học sinh phát biểu (Giơ tay): ${messages.filter((m) => m.isRaiseHand).length} lần.
==================================================
`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `edumeet-diem-danh-${roomId}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleSendMessage = (text) => {
    const userMsg = {
      id: `msg-user-${Date.now()}`,
      text,
      timestamp: Date.now(),
      senderId: 'me',
      senderName: userName,
      role: role,
    };
    setMessages((prev) => [...prev, userMsg]);

    // Giả lập bot phản hồi tin nhắn tự động
    setTimeout(() => {
      let replyText = '';
      if (role === 'teacher') {
        replyText = 'Dạ thưa thầy, em đã chép xong bài trên slide rồi ạ!';
      } else {
        replyText = 'Đúng rồi em, phần này rất quan trọng trong đề thi đại học đấy nhé.';
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `msg-partner-${Date.now()}`,
          text: replyText,
          timestamp: Date.now(),
          senderId: 'partner',
          senderName: partnerName,
          role: role === 'teacher' ? 'student' : 'teacher',
        },
      ]);

      if (!isChatOpen) {
        setUnreadCount((c) => c + 1);
      }
    }, 2000);
  };

  const handleLeaveRoom = () => {
    if (window.confirm('Bạn có thực sự muốn rời lớp học này không?')) {
      if (localStream) {
        localStream.getTracks().forEach((track) => track.stop());
      }
      if (screenStreamRef.current) {
        screenStreamRef.current.getTracks().forEach((track) => track.stop());
        screenStreamRef.current = null;
      }
      setLocalStream(null);
      setCameraActive(false);
      setMicActive(true);
      setIsScreenSharing(false);
      setPresenterRole('none');
      setIsWhiteboardOpen(false);
      setIsChatOpen(false);
      setIsHandRaised(false);
      setMessages([]);
      setUnreadCount(0);
      setMediaError('');
      setScreen('welcome');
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

      {/* Warning Banner for Device Permissions */}
      {mediaError && (
        <div className="bg-amber-500/15 border-b border-amber-500/30 px-6 py-2.5 flex items-center justify-between text-xs text-amber-400 gap-2 shrink-0 z-10">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 shrink-0 animate-bounce" />
            <span className="font-semibold">{mediaError}</span>
          </div>
          <button
            onClick={() => setMediaError('')}
            className="text-[10px] font-bold uppercase hover:text-white px-2.5 py-1 rounded bg-amber-500/20 border border-amber-500/30 transition hover:bg-amber-500/35"
          >
            Đóng
          </button>
        </div>
      )}

      {/* Main Workspace */}
      <main className="grow flex overflow-hidden relative">
        <VideoGrid
          role={role}
          userName={userName}
          partnerName={partnerName}
          micActive={micActive}
          cameraActive={cameraActive}
          localStream={localStream}
          remoteStream={remoteStream} // Truyền luồng video của đối phương
          partnerCameraActive={partnerCameraActive} // Nhận trạng thái camera đối phương
          partnerMicActive={partnerMicActive}       // Nhận trạng thái mic đối phương
          isScreenSharing={isScreenSharing}
          presenterRole={presenterRole}             // Nhận vai trò người trình bày màn hình
          isWhiteboardOpen={isWhiteboardOpen}
        >
          <Whiteboard roomId={roomId} currentUserId="me" onClose={() => setIsWhiteboardOpen(false)} />
        </VideoGrid>

        {/* Right Chat Sidebar */}
        {isChatOpen && (
          <div className="h-full z-20 transition duration-300">
            <ChatSidebar
              messages={messages}
              onSendMessage={handleSendMessage}
              onClose={handleToggleChat}
              currentUserId="me"
            />
          </div>
        )}
      </main>

      {/* Control Bar */}
      <ControlBar
        role={role}
        micActive={micActive}
        cameraActive={cameraActive}
        isScreenSharing={isScreenSharing}
        isWhiteboardOpen={isWhiteboardOpen}
        isChatOpen={isChatOpen}
        isHandRaised={isHandRaised}
        onToggleMic={handleToggleMic}
        onToggleCamera={handleToggleCamera}
        onToggleScreenShare={handleToggleScreenShare}
        onToggleWhiteboard={handleToggleWhiteboard}
        onToggleChat={handleToggleChat}
        onRaiseHand={handleRaiseHand}
        onExportAttendance={handleExportAttendance}
        onLeaveRoom={handleLeaveRoom}
        unreadCount={unreadCount}
      />
    </div>
  );
}
