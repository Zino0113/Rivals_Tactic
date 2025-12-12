// npm run dev

import React, { useState, useRef, useCallback } from 'react';
import { MAPS } from './utils/assetLoader';
import LeftPanel from './components/LeftPanel';
import RightPanel from './components/RightPanel';
import GameCanvas from './components/GameCanvas';

export default function RivalStrategyBoard() {
  const [selectedMap, setSelectedMap] = useState(MAPS.length > 0 ? MAPS[0].url : '');
  const [tool, setTool] = useState('cursor');
  const [brushColor, setBrushColor] = useState('#df4b26');
  
  const [lines, setLines] = useState([]);
  const [items, setItems] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const dragItemRef = useRef();

  const handleDragStart = useCallback((e, item) => {
    dragItemRef.current = { ...item, hp: 150, name: item.label, weaponUrl: null };
  }, []);

  const handleUpdateItem = useCallback((id, newAttrs) => {
    setItems((prev) => prev.map((item) => item.uid === id ? { ...item, ...newAttrs } : item));
  }, []);

  const handleDeleteSelected = useCallback(() => {
    if (selectedId) {
      setItems((prev) => prev.filter((item) => item.uid !== selectedId));
      setSelectedId(null);
    }
  }, [selectedId]);

  const handleClearAll = useCallback(() => {
    setItems([]); setLines([]); setSelectedId(null);
  }, []);

  const selectedItem = items.find(i => i.uid === selectedId);

  return (
    <div className="flex h-screen w-screen bg-gray-900 text-white font-sans overflow-hidden">
      <LeftPanel 
        selectedMap={selectedMap} setSelectedMap={setSelectedMap}
        tool={tool} setTool={setTool}
        brushColor={brushColor} setBrushColor={setBrushColor}
        onDragStart={handleDragStart} onClearAll={handleClearAll}
        selectedItem={selectedItem} onUpdateItem={handleUpdateItem} onDeleteItem={handleDeleteSelected}
      />
      {/* ★ handleUpdateItem 전달 ★ */}
      <GameCanvas 
        selectedMap={selectedMap} tool={tool} brushColor={brushColor}
        lines={lines} setLines={setLines}
        items={items} setItems={setItems}
        selectedId={selectedId} setSelectedId={setSelectedId}
        dragItemRef={dragItemRef} onDeleteSelected={handleDeleteSelected}
        onUpdateItem={handleUpdateItem} 
      />
      <RightPanel onDragStart={handleDragStart} />
    </div>
  );
}