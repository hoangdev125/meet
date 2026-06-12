import React, { useRef, useState, useEffect } from 'react';
import { Trash2, Edit2, Circle, Eraser, Download, HelpCircle } from 'lucide-react';
import { db } from '../firebase';
import { collection, addDoc, onSnapshot, query, orderBy } from 'firebase/firestore';

export default function Whiteboard({ roomId, currentUserId, onClose }) {
  const canvasRef = useRef(null);
  const contextRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [color, setColor] = useState('#4f46e5'); // Default Indigo
  const [brushSize, setBrushSize] = useState(5);
  const [isEraser, setIsEraser] = useState(false);

  // Lưu trữ toàn bộ nét vẽ để vẽ lại khi thay đổi kích thước cửa sổ
  const allStrokesRef = useRef([]);
  const localPointsRef = useRef([]);

  const colors = [
    { name: 'Red', hex: '#ef4444' },
    { name: 'Orange', hex: '#f97316' },
    { name: 'Green', hex: '#10b981' },
    { name: 'Blue', hex: '#3b82f6' },
    { name: 'Indigo', hex: '#4f46e5' },
    { name: 'Purple', hex: '#8b5cf6' },
    { name: 'White', hex: '#ffffff' },
    { name: 'Black', hex: '#0f172a' },
  ];

  // Hàm phụ trợ vẽ một nét vẽ cụ thể lên Canvas
  const drawStrokeOnCanvas = (stroke) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext('2d');
    const rect = canvas.getBoundingClientRect();
    
    const points = stroke.points;
    if (points.length < 2) return;

    context.save();
    context.beginPath();
    context.lineCap = 'round';
    context.lineJoin = 'round';
    context.strokeStyle = stroke.isEraser ? '#ffffff' : stroke.color;
    context.lineWidth = stroke.brushSize;

    // Bắt đầu vẽ từ điểm đầu tiên
    const startX = points[0].x * rect.width;
    const startY = points[0].y * rect.height;
    context.moveTo(startX, startY);

    // Đi qua từng điểm trong nét vẽ
    for (let i = 1; i < points.length; i++) {
      const x = points[i].x * rect.width;
      const y = points[i].y * rect.height;
      context.lineTo(x, y);
    }

    context.stroke();
    context.closePath();
    context.restore();
  };

  // Thiết lập Canvas ban đầu
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.parentElement.getBoundingClientRect();
    canvas.width = rect.width * 2;
    canvas.height = rect.height * 2;
    canvas.style.width = `${rect.width}px`;
    canvas.style.height = `${rect.height}px`;

    const context = canvas.getContext('2d');
    context.scale(2, 2);
    context.lineCap = 'round';
    context.lineJoin = 'round';
    context.strokeStyle = color;
    context.lineWidth = brushSize;
    contextRef.current = context;

    // Xử lý vẽ lại khi thay đổi kích thước
    const handleResize = () => {
      const parentRect = canvas.parentElement.getBoundingClientRect();
      
      canvas.width = parentRect.width * 2;
      canvas.height = parentRect.height * 2;
      canvas.style.width = `${parentRect.width}px`;
      canvas.style.height = `${parentRect.height}px`;

      context.scale(2, 2);
      context.lineCap = 'round';
      context.lineJoin = 'round';
      context.strokeStyle = color;
      context.lineWidth = brushSize;

      // Vẽ lại toàn bộ các nét vẽ đã lưu trữ
      allStrokesRef.current.forEach((stroke) => {
        drawStrokeOnCanvas(stroke);
      });
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Lắng nghe sự kiện vẽ từ Firestore
  useEffect(() => {
    if (!roomId) return;

    const whiteboardCol = collection(db, 'rooms', roomId, 'whiteboard');
    // Sắp xếp các nét vẽ theo trình tự thời gian
    const q = query(whiteboardCol, orderBy('timestamp', 'asc'));

    const drawnDocIds = new Set();

    const unsubscribe = onSnapshot(q, (snapshot) => {
      snapshot.docChanges().forEach((change) => {
        if (change.type === 'added') {
          const docId = change.id;
          if (drawnDocIds.has(docId)) return;
          drawnDocIds.add(docId);

          const data = change.doc.data();

          if (data.type === 'clear') {
            // Xóa bảng
            const canvas = canvasRef.current;
            if (canvas) {
              const context = canvas.getContext('2d');
              context.clearRect(0, 0, canvas.width, canvas.height);
            }
            allStrokesRef.current = [];
          } else if (data.type === 'stroke') {
            // Thêm nét vẽ vào mảng bộ nhớ đệm
            allStrokesRef.current.push(data);
            
            // Chỉ vẽ lên màn hình nếu nét vẽ này là của đối phương gửi tới
            if (data.senderId !== currentUserId) {
              drawStrokeOnCanvas(data);
            }
          }
        }
      });
    });

    return () => unsubscribe();
  }, [roomId, currentUserId]);

  // Cập nhật thuộc tính cọ vẽ cục bộ khi state thay đổi
  useEffect(() => {
    if (contextRef.current) {
      contextRef.current.strokeStyle = isEraser ? '#ffffff' : color;
      contextRef.current.lineWidth = brushSize;
    }
  }, [color, brushSize, isEraser]);

  // Bắt đầu vẽ cục bộ
  const startDrawing = ({ nativeEvent }) => {
    let clientX, clientY;
    if (nativeEvent.touches) {
      clientX = nativeEvent.touches[0].clientX;
      clientY = nativeEvent.touches[0].clientY;
    } else {
      clientX = nativeEvent.clientX;
      clientY = nativeEvent.clientY;
    }

    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    
    // Chuẩn hóa tọa độ từ 0 đến 1 để đồng bộ trên mọi tỷ lệ màn hình
    const x = (clientX - rect.left) / rect.width;
    const y = (clientY - rect.top) / rect.height;

    contextRef.current.beginPath();
    contextRef.current.moveTo(x * rect.width, y * rect.height);
    setIsDrawing(true);

    localPointsRef.current = [{ x, y }];
  };

  // Di chuyển cọ vẽ cục bộ
  const draw = ({ nativeEvent }) => {
    if (!isDrawing) return;

    let clientX, clientY;
    if (nativeEvent.touches) {
      clientX = nativeEvent.touches[0].clientX;
      clientY = nativeEvent.touches[0].clientY;
    } else {
      clientX = nativeEvent.clientX;
      clientY = nativeEvent.clientY;
    }

    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    
    const x = (clientX - rect.left) / rect.width;
    const y = (clientY - rect.top) / rect.height;

    contextRef.current.lineTo(x * rect.width, y * rect.height);
    contextRef.current.stroke();

    localPointsRef.current.push({ x, y });
    nativeEvent.preventDefault();
  };

  // Kết thúc vẽ và đẩy dữ liệu nét vẽ lên Firestore
  const stopDrawing = async () => {
    if (!isDrawing) return;
    contextRef.current.closePath();
    setIsDrawing(false);

    if (localPointsRef.current.length > 1) {
      const strokeData = {
        type: 'stroke',
        points: localPointsRef.current,
        color: isEraser ? '#ffffff' : color,
        brushSize: brushSize,
        isEraser: isEraser,
        senderId: currentUserId,
        timestamp: Date.now(),
      };

      // Đẩy nét vẽ của mình vào bộ đệm redraw
      allStrokesRef.current.push(strokeData);

      // Đẩy dữ liệu nét vẽ lên Firestore
      try {
        const whiteboardCol = collection(db, 'rooms', roomId, 'whiteboard');
        await addDoc(whiteboardCol, strokeData);
      } catch (err) {
        console.error('Không thể đồng bộ nét vẽ lên Firestore:', err);
      }
    }
    localPointsRef.current = [];
  };

  // Gửi lệnh xóa bảng vẽ lên Firestore
  const clearCanvas = async () => {
    if (window.confirm('Bạn có chắc chắn muốn xóa toàn bộ bảng vẽ cho cả lớp học?')) {
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');
      context.clearRect(0, 0, canvas.width, canvas.height);
      
      allStrokesRef.current = [];

      try {
        const whiteboardCol = collection(db, 'rooms', roomId, 'whiteboard');
        await addDoc(whiteboardCol, {
          type: 'clear',
          timestamp: Date.now(),
        });
      } catch (err) {
        console.error('Không thể đồng bộ lệnh xóa bảng vẽ:', err);
      }
    }
  };

  const downloadCanvas = () => {
    const canvas = canvasRef.current;
    const dataUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = `edumeet-whiteboard-${Date.now()}.png`;
    link.href = dataUrl;
    link.click();
  };

  return (
    <div className="w-full h-full flex flex-col bg-[#141b2c]/30 rounded-2xl border border-white/[0.06] overflow-hidden relative shadow-2xl backdrop-blur-md">
      {/* Tool Header */}
      <div className="flex flex-wrap items-center justify-between px-4 py-3 bg-[#111726]/90 border-b border-white/[0.06] gap-3">
        <div className="flex items-center gap-3">
          <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></div>
          <span className="text-sm font-semibold tracking-wider text-slate-200">BẢNG TRẮNG CHIA SẺ</span>
        </div>

        {/* Color Palette */}
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#0b0f19] border border-white/[0.05]">
          {colors.map((c) => (
            <button
              key={c.name}
              onClick={() => {
                setColor(c.hex);
                setIsEraser(false);
              }}
              style={{ backgroundColor: c.hex }}
              className={`h-6 w-6 rounded-full transition relative flex items-center justify-center border ${
                !isEraser && color === c.hex
                  ? 'border-white scale-110 shadow-lg'
                  : 'border-white/10 hover:scale-105'
              }`}
              title={c.name}
            >
              {!isEraser && color === c.hex && (
                <span className={`block h-1.5 w-1.5 rounded-full ${c.name === 'White' ? 'bg-slate-900' : 'bg-white'}`}></span>
              )}
            </button>
          ))}
        </div>

        {/* Brush Controls & Canvas Actions */}
        <div className="flex items-center gap-3">
          {/* Eraser */}
          <button
            onClick={() => setIsEraser(!isEraser)}
            className={`p-2 rounded-xl border transition flex items-center gap-1.5 text-xs font-semibold ${
              isEraser
                ? 'bg-indigo-600 border-indigo-500 text-white'
                : 'bg-[#0b0f19] border-white/[0.05] text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
            title="Tẩy xóa"
          >
            <Eraser className="h-4 w-4" />
            <span>Tẩy</span>
          </button>

          {/* Size Selector */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#0b0f19] border border-white/[0.05]">
            <span className="text-[10px] uppercase font-bold text-slate-500">Cỡ cọ:</span>
            <input
              type="range"
              min="2"
              max="30"
              value={brushSize}
              onChange={(e) => setBrushSize(parseInt(e.target.value))}
              className="w-16 accent-indigo-500 cursor-pointer h-1 rounded-lg bg-slate-800"
            />
            <span className="text-xs font-mono font-bold text-slate-300 min-w-[16px] text-center">{brushSize}</span>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-1.5">
            <button
              onClick={downloadCanvas}
              className="p-2 rounded-xl bg-[#0b0f19] border border-white/[0.05] text-slate-400 hover:text-slate-200 hover:bg-slate-900 transition"
              title="Tải về bản vẽ"
            >
              <Download className="h-4 w-4" />
            </button>
            <button
              onClick={clearCanvas}
              className="p-2 rounded-xl bg-[#0b0f19] border border-white/[0.05] text-red-400 hover:text-red-300 hover:bg-red-950/20 transition"
              title="Xóa toàn bộ bảng vẽ"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Canvas Area */}
      <div className="grow w-full bg-white relative cursor-crosshair">
        {/* Helper grid background lines */}
        <div 
          className="absolute inset-0 pointer-events-none opacity-[0.03]"
          style={{
            backgroundImage: 'radial-gradient(#000 10%, transparent 10%)',
            backgroundSize: '20px 20px'
          }}
        ></div>
        
        <canvas
          ref={canvasRef}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
          className="block absolute inset-0 w-full h-full bg-white"
        />
      </div>

      {/* Info Tips footer */}
      <div className="px-4 py-1.5 bg-slate-100 border-t border-slate-200 text-slate-500 text-[10px] flex items-center gap-1 justify-center">
        <HelpCircle className="h-3 w-3" />
        <span>Bảng vẽ Canvas vẽ tự do. Bạn có thể sử dụng chuột hoặc bút cảm ứng vẽ trực tiếp.</span>
      </div>
    </div>
  );
}
