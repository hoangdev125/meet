import React, { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { X, Copy, Check, Download, QrCode, ExternalLink } from 'lucide-react';

export default function QRCodeModal({ roomId, onClose }) {
  const canvasRef = useRef(null);
  const [isCopied, setIsCopied] = useState(false);

  // URL phòng học đầy đủ
  const roomUrl = `${window.location.origin}${window.location.pathname}?room=${roomId}`;

  // Tạo QR Code khi modal mở
  useEffect(() => {
    if (!canvasRef.current) return;

    QRCode.toCanvas(canvasRef.current, roomUrl, {
      width: 240,
      margin: 2,
      color: {
        dark: '#1e1b4b',  // Indigo-950
        light: '#ffffff',
      },
      errorCorrectionLevel: 'H',
    });
  }, [roomUrl]);

  // Copy link
  const copyLink = () => {
    navigator.clipboard.writeText(roomUrl);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  // Tải QR Code về dạng ảnh PNG
  const downloadQR = () => {
    if (!canvasRef.current) return;
    const dataUrl = canvasRef.current.toDataURL('image/png');
    const a = document.createElement('a');
    a.download = `HoangMeet-QR-${roomId}.png`;
    a.href = dataUrl;
    a.click();
  };

  // Đóng modal khi bấm vào overlay
  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in"
      onClick={handleOverlayClick}
    >
      <div className="
        relative w-full max-w-sm mx-4 
        bg-[#0c1224]/95 backdrop-blur-xl 
        border border-white/[0.08] 
        rounded-3xl shadow-2xl shadow-black/50
        animate-modal-enter overflow-hidden
      ">
        {/* Decorative glow */}
        <div className="absolute -top-20 -right-20 w-40 h-40 bg-indigo-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-6 pb-2 relative z-10">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-indigo-500/15 border border-indigo-500/20 flex items-center justify-center">
              <QrCode className="h-5 w-5 text-indigo-400" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-100">Chia sẻ phòng học</h3>
              <p className="text-[11px] text-slate-500 font-medium">Quét QR hoặc copy đường link</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/[0.06] transition cursor-pointer active:scale-90"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* QR Code */}
        <div className="flex flex-col items-center px-6 py-6 relative z-10">
          <div className="p-4 bg-white rounded-2xl shadow-lg shadow-black/20 mb-5">
            <canvas ref={canvasRef} className="block rounded-lg" />
          </div>

          {/* Room ID badge */}
          <div className="flex items-center gap-2 mb-5 px-4 py-2 rounded-xl bg-[#101524]/80 border border-white/[0.06]">
            <span className="text-sm font-mono font-bold text-indigo-300 tracking-widest">{roomId}</span>
          </div>

          {/* Action buttons */}
          <div className="w-full space-y-2.5">
            <button
              onClick={copyLink}
              className="
                w-full flex items-center justify-center gap-2 
                px-4 py-3 rounded-xl 
                bg-indigo-600 hover:bg-indigo-500 
                text-white text-sm font-semibold 
                transition active:scale-[0.97] 
                shadow-lg shadow-indigo-600/20
              "
            >
              {isCopied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {isCopied ? 'Đã sao chép!' : 'Sao chép đường link'}
            </button>

            <div className="flex gap-2.5">
              <button
                onClick={downloadQR}
                className="
                  flex-1 flex items-center justify-center gap-2 
                  px-4 py-2.5 rounded-xl 
                  bg-white/[0.04] border border-white/[0.06] 
                  hover:bg-white/[0.08] 
                  text-slate-300 text-sm font-medium 
                  transition active:scale-[0.97]
                "
              >
                <Download className="h-4 w-4" />
                Tải QR
              </button>
              <button
                onClick={() => window.open(roomUrl, '_blank')}
                className="
                  flex-1 flex items-center justify-center gap-2 
                  px-4 py-2.5 rounded-xl 
                  bg-white/[0.04] border border-white/[0.06] 
                  hover:bg-white/[0.08] 
                  text-slate-300 text-sm font-medium 
                  transition active:scale-[0.97]
                "
              >
                <ExternalLink className="h-4 w-4" />
                Mở link
              </button>
            </div>
          </div>
        </div>

        {/* Footer hint */}
        <div className="px-6 pb-5 relative z-10">
          <p className="text-center text-[11px] text-slate-500">
            Học sinh quét mã QR bằng camera điện thoại để vào phòng nhanh
          </p>
        </div>
      </div>
    </div>
  );
}
