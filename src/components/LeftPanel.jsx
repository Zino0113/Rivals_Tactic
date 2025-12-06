import React from 'react';
import { MousePointer2, Pencil, Eraser, Trash2, UserCog, Settings2 } from 'lucide-react';
import { MAPS, ASSETS } from '../utils/assetLoader';

const LeftPanel = React.memo(({ 
  selectedMap, setSelectedMap, tool, setTool, brushColor, setBrushColor, 
  onDragStart, onClearAll, selectedItem, onUpdateItem, onDeleteItem 
}) => {
  const weapons = ASSETS.filter(a => a.type === 'weapon');

  return (
    <div className="w-64 bg-gray-800 border-r border-gray-700 flex flex-col h-full shadow-lg select-none z-10 shrink-0">
      
      <div className="p-4 pb-2 text-center border-b border-gray-700/50">
        <h1 className="text-xl font-bold text-yellow-400 leading-tight break-words">
          Rivals_Tactics
        </h1>
      </div>
      
      <div className="flex-1 overflow-y-auto px-4 py-4 custom-scrollbar flex flex-col gap-5">
        
        {/* Map */}
        <div className="flex flex-col gap-1">
          <label className="text-[10px] text-gray-400 font-bold uppercase">Map</label>
          <select 
            className="w-full bg-gray-700 border border-gray-600 rounded p-2 text-xs text-white focus:outline-none focus:border-yellow-500"
            onChange={(e) => setSelectedMap(e.target.value)}
            value={selectedMap}
          >
            {MAPS.map((map) => (
              <option key={map.name} value={map.url}>{map.name}</option>
            ))}
          </select>
        </div>

        {/* Tools */}
        <div className="flex flex-col gap-1">
          <label className="text-[10px] text-gray-400 font-bold uppercase">Tools</label>
          <div className="grid grid-cols-3 gap-1">
            <button onClick={() => setTool('cursor')} className={`p-2 rounded flex flex-col items-center gap-1 text-[10px] ${tool === 'cursor' ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-400'}`}>
              <MousePointer2 size={16} /><span>Move</span>
            </button>
            <button onClick={() => setTool('brush')} className={`p-2 rounded flex flex-col items-center gap-1 text-[10px] ${tool === 'brush' ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-400'}`}>
              <Pencil size={16} /><span>Draw</span>
            </button>
            <button onClick={() => setTool('eraser')} className={`p-2 rounded flex flex-col items-center gap-1 text-[10px] ${tool === 'eraser' ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-400'}`}>
              <Eraser size={16} /><span>Erase</span>
            </button>
          </div>
          {tool === 'brush' && (
            <div className="flex gap-2 mt-1 justify-center bg-gray-900 p-2 rounded">
              {['#df4b26', '#4ade80', '#60a5fa', '#ffffff'].map(color => (
                <div key={color} onClick={() => setBrushColor(color)} className={`w-5 h-5 rounded-full cursor-pointer border-2 ${brushColor === color ? 'border-white' : 'border-transparent'}`} style={{ backgroundColor: color }} />
              ))}
            </div>
          )}
        </div>

        {/* Players */}
        <div className="flex flex-col gap-1">
          <label className="text-[10px] text-gray-400 font-bold uppercase">Players</label>
          <div className="grid grid-cols-2 gap-2">
            {ASSETS.filter(a => a.type === 'player').map((item) => (
              <div
                key={item.id}
                draggable="true"
                onDragStart={(e) => onDragStart(e, item)}
                className="bg-gray-700 p-2 rounded cursor-grab hover:bg-gray-600 flex flex-col items-center gap-1 border border-gray-600"
              >
                <div className="w-8 h-8 flex items-center justify-center">
                   <img src={item.imageUrl} className="max-w-full max-h-full object-contain" onError={(e) => e.target.style.display='none'} />
                </div>
                <span className="text-[10px] font-medium">{item.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Settings Panel */}
        {selectedItem && (
          <div className="flex flex-col gap-3 p-3 bg-gray-700/50 rounded border border-yellow-500/30">
            <div className="flex items-center gap-2 text-yellow-400 border-b border-gray-600 pb-1">
              {selectedItem.type === 'player' ? <UserCog size={14} /> : <Settings2 size={14} />}
              <span className="text-xs font-bold uppercase">
                {selectedItem.type === 'player' ? 'Character' : 'Object'} Settings
              </span>
            </div>

            {selectedItem.type === 'player' && (
              <>
                <div className="flex flex-col gap-1">
                  <label className="text-[9px] text-gray-400">NAME</label>
                  <input 
                    type="text" 
                    value={selectedItem.name || ''}
                    onChange={(e) => onUpdateItem(selectedItem.uid, { name: e.target.value })}
                    className="bg-gray-900 border border-gray-600 rounded p-1 text-xs text-white w-full"
                  />
                </div>
                
                <div className="flex flex-col gap-1">
                  <label className="text-[9px] text-gray-400">WEAPON</label>
                  <div className="grid grid-cols-4 gap-2">
                    {/* 무기 해제 버튼 (고정 크기 w-10 h-10) */}
                    <button 
                      onClick={() => onUpdateItem(selectedItem.uid, { weaponUrl: null })} 
                      className="h-10 w-10 bg-gray-800 border border-red-500/50 rounded text-[10px] text-red-400 hover:bg-gray-700 flex items-center justify-center"
                    >
                      X
                    </button>
                    {/* 무기 리스트 (고정 크기 w-10 h-10) */}
                    {weapons.map(w => (
                      <button 
                        key={w.id} 
                        onClick={() => onUpdateItem(selectedItem.uid, { weaponUrl: w.imageUrl })} 
                        className={`h-10 w-10 p-1 rounded border bg-gray-600 flex items-center justify-center ${selectedItem.weaponUrl === w.imageUrl ? 'border-yellow-500 ring-1 ring-yellow-500' : 'border-transparent hover:bg-gray-500'}`}
                        title={w.label}
                      >
                        {/* 이미지도 w-8 h-8로 강제 고정 */}
                        <img 
                          src={w.imageUrl} 
                          className="w-8 h-8 object-contain" 
                          alt={w.label} 
                          style={{ display: 'block' }} 
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                   <label className="text-[9px] text-gray-400">HP: {selectedItem.hp}</label>
                   <input type="range" min="0" max="150" value={selectedItem.hp || 150} onChange={(e) => onUpdateItem(selectedItem.uid, { hp: Number(e.target.value) })} className="w-full h-1 bg-gray-900 accent-green-500" />
                </div>
              </>
            )}

            <button onClick={onDeleteItem} className="w-full py-1.5 bg-red-900/80 text-red-100 text-xs rounded hover:bg-red-800 flex items-center justify-center gap-1">
              <Trash2 size={12} /> Delete
            </button>
          </div>
        )}
      </div>

      <div className="p-4 border-t border-gray-700 bg-gray-800">
        <button onClick={onClearAll} className="w-full p-2 bg-gray-700 text-gray-300 rounded text-xs hover:bg-gray-600">
           Clear All Map
        </button>
      </div>
    </div>
  );
});

export default LeftPanel;