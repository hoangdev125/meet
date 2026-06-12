import React, { useState, useRef, useEffect } from 'react';
import { Send, X, MessageSquare, Hand, Award } from 'lucide-react';

export default function ChatSidebar({ messages, onSendMessage, onClose, currentUserId }) {
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef(null);

  const handleSend = (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    onSendMessage(inputText.trim());
    setInputText('');
  };

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="w-80 h-full flex flex-col bg-[#0b0f19]/90 border-l border-white/[0.06] shadow-2xl relative">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-4 border-b border-white/[0.06] bg-[#0c111e]">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-5 w-5 text-indigo-400" />
          <h3 className="font-bold text-slate-200 text-sm tracking-wide">Trò chuyện lớp học</h3>
        </div>
        <button
          onClick={onClose}
          className="p-1 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-white/[0.04] transition"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Messages List */}
      <div className="grow overflow-y-auto px-4 py-4 space-y-4">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center px-4">
            <div className="h-12 w-12 rounded-full bg-white/[0.02] border border-white/[0.05] flex items-center justify-center text-slate-500 mb-3">
              <MessageSquare className="h-6 w-6" />
            </div>
            <p className="text-slate-400 text-sm font-semibold">Chưa có tin nhắn</p>
            <p className="text-slate-500 text-xs mt-1">Hãy gửi tin nhắn đầu tiên để bắt đầu thảo luận bài học.</p>
          </div>
        ) : (
          messages.map((msg) => {
            const isMe = msg.senderId === currentUserId;
            const isTeacher = msg.role === 'teacher';
            
            return (
              <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                {/* Sender metadata */}
                <div className="flex items-center gap-1.5 mb-1 px-1">
                  <span className="text-[10px] font-bold text-slate-400">{msg.senderName}</span>
                  {isTeacher && (
                    <span className="inline-flex items-center gap-0.5 px-1 py-0.25 rounded bg-indigo-500/10 border border-indigo-500/25 text-indigo-400 text-[9px] font-bold uppercase tracking-wider scale-90 origin-left">
                      <Award className="h-2.5 w-2.5" />
                      Giáo viên
                    </span>
                  )}
                  {msg.isRaiseHand && (
                    <span className="inline-flex items-center gap-0.5 px-1 py-0.25 rounded bg-amber-500/10 border border-amber-500/25 text-amber-400 text-[9px] font-bold uppercase tracking-wider scale-90 origin-left animate-bounce">
                      <Hand className="h-2.5 w-2.5" />
                      Giơ tay
                    </span>
                  )}
                </div>

                {/* Message bubble */}
                <div
                  className={`max-w-[85%] px-3.5 py-2 rounded-2xl text-xs leading-relaxed shadow-sm ${
                    isMe
                      ? 'bg-indigo-600 text-slate-100 rounded-tr-none'
                      : 'bg-[#161f32] text-slate-200 border border-white/[0.04] rounded-tl-none'
                  }`}
                >
                  <p className="whitespace-pre-wrap break-words">{msg.text}</p>
                </div>
                
                {/* Timestamp */}
                <span className="text-[9px] text-slate-500 mt-0.5 px-1 font-mono">
                  {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Message Form */}
      <form onSubmit={handleSend} className="p-3 border-t border-white/[0.06] bg-[#0c111e] flex gap-2 items-center">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Nhập tin nhắn..."
          className="grow bg-[#101524] border border-white/[0.06] focus:border-indigo-500/60 rounded-xl py-2 px-3 text-xs text-slate-100 placeholder-slate-500 outline-none transition focus:ring-1 focus:ring-indigo-500/30"
        />
        <button
          type="submit"
          disabled={!inputText.trim()}
          className={`p-2.5 rounded-xl transition ${
            inputText.trim()
              ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg active:scale-95'
              : 'bg-white/[0.02] border border-white/[0.04] text-slate-500 cursor-not-allowed'
          }`}
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
