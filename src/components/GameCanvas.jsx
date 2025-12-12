import React, { useRef, useState, useLayoutEffect } from 'react';
import { Stage, Layer, Image as KonvaImage, Line, Group, Rect, Text, Circle } from 'react-konva';
import useImage from 'use-image';
import { XCircle } from 'lucide-react';

// --- [안전한 이미지 컴포넌트] ---
const SafeURLImage = ({ src, stageSize }) => {
  const [image, status] = useImage(src || '', 'anonymous');

  if (!src) {
    return <Text text="No Map Selected" x={stageSize.width/2} y={stageSize.height/2} offsetX={100} fontSize={24} fill="gray" />;
  }
  if (status !== 'loaded' || !image) {
    return <Text text="Loading..." x={20} y={20} fill="white" />;
  }

  const scale = Math.min(stageSize.width / image.width, stageSize.height / image.height);
  const w = image.width * scale;
  const h = image.height * scale;
  const x = (stageSize.width - w) / 2;
  const y = (stageSize.height - h) / 2;

  return <KonvaImage image={image} x={x} y={y} width={w} height={h} />;
};

// --- [아이템 컴포넌트] ---
const ItemImage = ({ item, isSelected, onSelect, tool, onUpdateItem, setIsDraggingItem }) => {
  const [image] = useImage(item.imageUrl || '', 'anonymous');
  const [weaponImage] = useImage(item.weaponUrl || '', 'anonymous');

  const getHpColor = (hp) => {
    if (hp > 100) return '#4ade80';
    if (hp > 50) return '#facc15';
    return '#f87171';
  };

  const size = 50;
  const half = size / 2;

  return (
    <Group
      x={item.x}
      y={item.y}
      draggable={tool === 'cursor'}
      onClick={(e) => { e.cancelBubble = true; onSelect(item.uid); }}
      onTap={(e) => { e.cancelBubble = true; onSelect(item.uid); }}
      
      onDragStart={() => {
        setIsDraggingItem(true);
        onSelect(item.uid);
      }}
      
      onDragEnd={(e) => {
        setIsDraggingItem(false);
        onUpdateItem(item.uid, {
          x: e.target.x(),
          y: e.target.y()
        });
      }}
    >
      {/* 선택 효과 */}
      {isSelected && (
        <Rect 
          x={-half - 4} y={-half - 4} width={size + 8} height={size + 8} 
          stroke="#ef4444" strokeWidth={3} cornerRadius={6} dash={[6, 3]} 
        />
      )}
      
      {/* 유틸리티 배경 */}
      {item.type === 'util' && (
        <Rect
          width={size} height={size} offsetX={half} offsetY={half}
          fill="#4b5563" cornerRadius={10} opacity={0.8}
        />
      )}

      {image ? (
        <KonvaImage image={image} width={size} height={size} offsetX={half} offsetY={half} />
      ) : (
        <Rect width={size} height={size} offsetX={half} offsetY={half} fill="gray" cornerRadius={5} />
      )}

      {item.type === 'player' && (
        <>
          {/* HP Bar */}
          <Group x={0} y={-half - 10}>
            <Rect x={-half} y={0} width={size} height={6} fill="#1f2937" cornerRadius={3} stroke="black" strokeWidth={0.5} />
            <Rect x={-half} y={0} width={((item.hp || 150) / 150) * size} height={6} fill={getHpColor(item.hp || 150)} cornerRadius={3} />
          </Group>
          {/* 이름 */}
          <Text 
            text={item.name || item.label} 
            fontSize={14} fontStyle="bold" fill="white" 
            stroke="black" strokeWidth={3} fillAfterStrokeEnabled={true}
            x={-60} y={half + 8} align="center" width={120}
          />
          {/* 무기 아이콘 */}
          {weaponImage && (
            <Group x={half + 12} y={-half - 8}>
               <Circle radius={20} fill="#1f2937" stroke="white" strokeWidth={1.5} />
               <KonvaImage image={weaponImage} width={38} height={38} offsetX={19} offsetY={19} />
            </Group>
          )}
        </>
      )}
    </Group>
  );
};

// --- [메인 캔버스 컴포넌트] ---
export default function GameCanvas({
  selectedMap, tool, brushColor, lines, setLines, 
  items, setItems, selectedId, setSelectedId, dragItemRef, onDeleteSelected,
  onUpdateItem
}) {
  const containerRef = useRef(null);
  const stageRef = useRef(null);
  const isDrawing = useRef(false);

  const [isDraggingItem, setIsDraggingItem] = useState(false);
  const [stageSize, setStageSize] = useState({ width: 0, height: 0 });
  const [stageScale, setStageScale] = useState(1);
  const [stagePos, setStagePos] = useState({ x: 0, y: 0 });

  useLayoutEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        const { offsetWidth, offsetHeight } = containerRef.current;
        if (offsetWidth > 0 && offsetHeight > 0) {
          setStageSize({ width: offsetWidth, height: offsetHeight });
        }
      }
    };
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  const getRelativePointerPosition = (node) => {
    const transform = node.getAbsoluteTransform().copy();
    transform.invert();
    const pos = node.getStage().getPointerPosition();
    return transform.point(pos);
  };

  const handleWheel = (e) => {
    if (!e.evt.ctrlKey) return;
    e.evt.preventDefault();
    const stage = stageRef.current;
    if (!stage) return;

    const scaleBy = 1.1;
    const oldScale = stage.scaleX();
    const pointer = stage.getPointerPosition();
    const mousePointTo = {
      x: (pointer.x - stage.x()) / oldScale,
      y: (pointer.y - stage.y()) / oldScale,
    };
    const newScale = e.evt.deltaY < 0 ? oldScale * scaleBy : oldScale / scaleBy;
    setStageScale(newScale);
    setStagePos({
      x: pointer.x - mousePointTo.x * newScale,
      y: pointer.y - mousePointTo.y * newScale,
    });
  };

  const handleDrop = (e) => {
    e.preventDefault();
    if (stageRef.current && dragItemRef.current) {
      stageRef.current.setPointersPositions(e);
      const stage = stageRef.current;
      const transform = stage.getAbsoluteTransform().copy();
      transform.invert();
      const pointerPosition = stage.getPointerPosition();
      
      if (pointerPosition) {
        const worldPos = transform.point(pointerPosition);
        setItems(prev => [...prev, {
          ...dragItemRef.current,
          uid: Date.now().toString(),
          x: worldPos.x,
          y: worldPos.y
        }]);
      }
    }
  };

  // ★ 지우개 충돌 체크 함수 (복구됨) ★
  const checkEraserCollision = (pos) => {
    const eraserRadius = 20 / stageScale; // 줌 상태에 따라 지우개 반경 보정
    const nextLines = lines.filter((line) => {
      // 선분의 모든 점을 검사하여 지우개 범위 안에 있는지 확인
      for (let i = 0; i < line.points.length; i += 2) {
        const dist = Math.sqrt(Math.pow(line.points[i] - pos.x, 2) + Math.pow(line.points[i + 1] - pos.y, 2));
        if (dist < eraserRadius) return false; // 삭제 대상
      }
      return true; // 유지 대상
    });
    setLines(nextLines);
  };

  if (stageSize.width === 0 || stageSize.height === 0) {
    return <div ref={containerRef} className="flex-1 bg-gray-900 w-full h-full" />;
  }

  return (
    <div 
      ref={containerRef}
      className="flex-1 bg-black relative overflow-hidden"
      onDrop={handleDrop}
      onDragOver={(e) => e.preventDefault()}
    >
      <Stage
        width={stageSize.width}
        height={stageSize.height}
        ref={stageRef}
        scaleX={stageScale}
        scaleY={stageScale}
        x={stagePos.x}
        y={stagePos.y}
        draggable={tool === 'cursor' && !isDraggingItem}
        
        onDragEnd={(e) => {
          if (e.target === stageRef.current) {
            setStagePos({ x: e.target.x(), y: e.target.y() });
          }
        }}
        onWheel={handleWheel}
        
        // ★ 마우스 이벤트 복구 ★
        onMouseDown={(e) => {
          if (tool === 'cursor' && e.target === e.target.getStage()) {
            setSelectedId(null);
          }
          if (tool !== 'cursor') {
            isDrawing.current = true;
            const pos = getRelativePointerPosition(e.target.getStage());
            
            if (tool === 'brush') {
              setLines([...lines, { tool, points: [pos.x, pos.y], color: brushColor }]);
            } else if (tool === 'eraser') {
              checkEraserCollision(pos); // 지우개 작동
            }
          }
        }}
        
        onMouseMove={(e) => {
          if (!isDrawing.current) return;
          const pos = getRelativePointerPosition(e.target.getStage());
          
          if (tool === 'brush') {
            const lastLine = lines[lines.length - 1];
            if (lastLine) {
              lastLine.points = lastLine.points.concat([pos.x, pos.y]);
              lines.splice(lines.length - 1, 1, lastLine);
              setLines(lines.concat());
            }
          } else if (tool === 'eraser') {
            checkEraserCollision(pos); // 지우개 작동 (드래그 중)
          }
        }}
        
        onMouseUp={() => isDrawing.current = false}
      >
        <Layer>
          {/* 배경 클릭 감지용 투명 사각형 */}
          <Rect 
            x={-5000} y={-5000} width={10000} height={10000} fill="#111" 
            onMouseDown={() => { if (tool === 'cursor') setSelectedId(null); }}
          />
          {Array.from({ length: 100 }).map((_, i) => (
             <Line key={i} points={[i * 100 - 2500, -2500, i * 100 - 2500, 2500]} stroke="#222" strokeWidth={1} />
          ))}
          {Array.from({ length: 100 }).map((_, i) => (
             <Line key={i} points={[-2500, i * 100 - 2500, 2500, i * 100 - 2500]} stroke="#222" strokeWidth={1} />
          ))}
        </Layer>
        <Layer>
          <SafeURLImage src={selectedMap} stageSize={stageSize} />
        </Layer>
        <Layer>
          {lines.map((line, i) => (
            <Line key={i} points={line.points} stroke={line.color} strokeWidth={4} tension={0.5} lineCap="round" lineJoin="round" />
          ))}
        </Layer>
        <Layer>
          {items.map(item => (
            <ItemImage 
              key={item.uid} item={item} tool={tool} 
              isSelected={selectedId === item.uid} 
              onSelect={setSelectedId} 
              onUpdateItem={onUpdateItem}
              setIsDraggingItem={setIsDraggingItem} 
            />
          ))}
        </Layer>
      </Stage>

      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-gray-900/80 px-4 py-2 rounded-full text-xs text-gray-300 pointer-events-none">
        {tool === 'brush' ? '🖌️ Drawing' : tool === 'eraser' ? '🧹 Eraser' : '🖱️ Move (Ctrl+Wheel: Zoom)'}
      </div>
      
      {selectedId && (
        <button
          onClick={onDeleteSelected}
          className="absolute top-4 right-4 z-50 bg-red-600 hover:bg-red-500 text-white p-2 rounded-full shadow-lg"
        >
          <XCircle size={20} />
        </button>
      )}
    </div>
  );
}