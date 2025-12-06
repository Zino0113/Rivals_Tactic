import React, { useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { ASSETS } from '../utils/assetLoader';

const RightPanel = React.memo(({ onDragStart }) => {
  const [isExpanded, setIsExpanded] = useState(true);

  // 'util' 타입만 필터링
  const utilItems = ASSETS.filter(a => a.type === 'util');

  return (
    <div className="w-60 bg-gray-800 border-l border-gray-700 overflow-y-auto select-none">
      <div className="p-4 border-b border-gray-700">
        <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider">Armory</h2>
      </div>
      
      {/* Utilities 단일 섹션 */}
      <div className="border-b border-gray-700/50">
        <button 
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full flex items-center justify-between p-3 bg-gray-800 hover:bg-gray-750 transition-colors"
        >
          <h3 className="text-xs font-bold text-gray-300 capitalize flex items-center gap-2">
            💣 Utilities
            <span className="text-gray-500 text-[10px] font-normal">
              ({utilItems.length})
            </span>
          </h3>
          {isExpanded ? <ChevronDown size={14} className="text-gray-400"/> : <ChevronRight size={14} className="text-gray-400"/>}
        </button>

        {isExpanded && (
          <div className="p-2 bg-gray-900/30 grid grid-cols-1 gap-1 animate-in slide-in-from-top-2 duration-200">
            {utilItems.map((item) => (
              <div
                key={item.id}
                draggable="true"
                onDragStart={(e) => onDragStart(e, item)}
                className="group flex items-center gap-3 p-2 rounded hover:bg-gray-700 cursor-grab active:cursor-grabbing border border-transparent hover:border-gray-600 transition-all"
              >
                <div className="w-8 h-8 rounded bg-gray-800 flex items-center justify-center overflow-hidden border border-gray-700 group-hover:border-gray-500">
                    <img src={item.imageUrl} alt={item.label} className="w-full h-full object-contain pointer-events-none" />
                </div>
                <span className="text-sm text-gray-300 font-medium group-hover:text-white">{item.label}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
});

export default RightPanel;