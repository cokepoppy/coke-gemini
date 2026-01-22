import React, { useState, useRef, useEffect } from 'react';
import { ViewState, ChatHistoryItem, CanvasInitData } from '../types';
import { 
  Menu, 
  SquarePen,
  MessageSquare,
  MoreVertical,
  Gem,
  ChevronRight,
  Pin,
  Pencil,
  Trash2,
  Presentation
} from 'lucide-react';

interface SidebarProps {
  onNavigate: (view: ViewState, data?: CanvasInitData) => void;
  currentView: ViewState;
  isCollapsed: boolean;
  toggleSidebar: () => void;
}

const recentChats: ChatHistoryItem[] = [
  { id: '2', title: 'Cell.js: JavaScript 对象构建界面' },
  { id: '3', title: 'Meta 收购 Manus AI 报告' },
];

export const Sidebar: React.FC<SidebarProps> = ({ onNavigate, currentView, isCollapsed, toggleSidebar }) => {
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  const [menuPosition, setMenuPosition] = useState<{top: number, left: number} | null>(null);
  const [pptHistory, setPptHistory] = useState<any[]>([]);
  const menuRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const loadHistory = () => {
      try {
          const stored = localStorage.getItem('gemini_ppt_history');
          if (stored) {
              setPptHistory(JSON.parse(stored));
          }
      } catch(e) {
          console.error("Failed to load history", e);
      }
  }

  useEffect(() => {
      loadHistory();
      const handleUpdate = () => loadHistory();
      window.addEventListener('ppt_history_update', handleUpdate);
      return () => window.removeEventListener('ppt_history_update', handleUpdate);
  }, []);

  // Close menu when clicking outside or scrolling
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setActiveMenuId(null);
      }
    };

    const handleScroll = () => {
        if (activeMenuId) setActiveMenuId(null);
    };

    document.addEventListener('mousedown', handleClickOutside);
    const scrollContainer = scrollContainerRef.current;
    if (scrollContainer) {
        scrollContainer.addEventListener('scroll', handleScroll);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      if (scrollContainer) {
          scrollContainer.removeEventListener('scroll', handleScroll);
      }
    };
  }, [activeMenuId]);

  const handleMenuClick = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    e.preventDefault();
    
    if (activeMenuId === id) {
        setActiveMenuId(null);
        return;
    }

    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    setMenuPosition({
        top: rect.bottom + 5,
        left: Math.min(rect.left, window.innerWidth - 150) // Prevent overflow right
    });
    setActiveMenuId(id);
  };

  const handleOptionClick = (e: React.MouseEvent, action: string) => {
      e.stopPropagation();
      console.log(`Action: ${action} on chat: ${activeMenuId}`);
      if (action === 'delete') {
         // If it's a PPT item
         if (pptHistory.some(p => p.id === activeMenuId)) {
             const newHistory = pptHistory.filter(p => p.id !== activeMenuId);
             localStorage.setItem('gemini_ppt_history', JSON.stringify(newHistory));
             setPptHistory(newHistory);
             window.dispatchEvent(new Event('ppt_history_update'));
         }
      }
      setActiveMenuId(null);
  };

  return (
    <div className="flex flex-col h-full bg-[#f0f4f9] pt-3 pb-3 px-3 relative">
      {/* Top Header */}
      <div className="flex items-center justify-between mb-6 pl-1">
        <button 
          onClick={toggleSidebar}
          className="p-2.5 hover:bg-[#e1e5ea] rounded-full transition-colors text-[#444746]"
        >
          <Menu className="w-5 h-5" />
        </button>
      </div>

      {/* New Chat Button */}
      <div className="mb-6 pl-1">
        <button 
          onClick={() => onNavigate('home')}
          className="flex items-center space-x-3 bg-[#dde3ea] hover:bg-[#d0d7de] text-[#1f1f1f] py-3 px-4 rounded-full transition-colors min-w-[140px]"
        >
          <SquarePen className="w-4 h-4 text-[#444746]" />
          <span className="text-sm font-medium text-[#444746]">发起新对话</span>
        </button>
      </div>

      {/* Scrollable Content */}
      <div 
        ref={scrollContainerRef}
        className="flex-1 overflow-y-auto px-1 space-y-4 custom-scrollbar pr-1"
      >
        
        {/* My Content Section */}
        <div>
           <button className="flex items-center justify-between w-full text-left px-2 py-1 hover:bg-[#e1e5ea] rounded-lg group mb-2">
              <span className="text-[11px] font-medium text-[#444746]">我的内容</span>
              <ChevronRight className="w-3 h-3 text-[#444746] opacity-0 group-hover:opacity-100" />
           </button>
           <div className="grid grid-cols-4 gap-2 px-1 mb-4">
             {[1, 2, 3, 4].map((i) => (
               <div key={i} className="aspect-square bg-white rounded-lg border border-gray-200 overflow-hidden relative group cursor-pointer hover:shadow-sm">
                  <img src={`https://picsum.photos/100/100?random=${i}`} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" alt="content" />
               </div>
             ))}
           </div>
        </div>

        {/* Gem Section */}
        <div>
           <button className="flex items-center justify-between w-full px-3 py-2 text-[13px] text-[#1f1f1f] hover:bg-[#e1e5ea] rounded-full group">
              <div className="flex items-center">
                 <Gem className="w-4 h-4 mr-3 text-[#444746]" />
                 <span className="text-[#1f1f1f]">Gem</span>
              </div>
              <ChevronRight className="w-3 h-3 text-[#444746]" />
           </button>
        </div>

        {/* Recent Section */}
        <div>
           <div className="px-3 py-2">
              <h3 className="text-[11px] font-medium text-[#444746]">对话</h3>
           </div>
           <div className="space-y-0.5">
             
             {/* Saved PPTs */}
             {pptHistory.map((ppt) => (
                <button 
                  key={ppt.id}
                  onClick={() => onNavigate('canvas', {
                      type: 'ppt',
                      prompt: ppt.title,
                      htmlContent: ppt.code,
                      templateId: ppt.templateId
                  })}
                  className={`w-full text-left px-3 py-2 rounded-full text-[13px] truncate transition-colors flex items-center group relative
                    ${activeMenuId === ppt.id ? 'bg-[#e1e5ea]' : 'text-[#1f1f1f] hover:bg-[#e1e5ea]'}`}
                >
                  <Presentation className="w-4 h-4 mr-3 flex-shrink-0 text-blue-600" />
                  <span className="truncate pr-6">{ppt.title}</span>
                  
                  <div 
                      className={`absolute right-2 top-1/2 transform -translate-y-1/2 p-1.5 rounded-full hover:bg-[#d0d7de] transition-all z-10
                          ${activeMenuId === ppt.id ? 'opacity-100 bg-[#d0d7de]' : 'opacity-0 group-hover:opacity-100'}`}
                      onClick={(e) => handleMenuClick(e, ppt.id)}
                  >
                      <MoreVertical className="w-4 h-4 text-[#444746]" />
                  </div>
                </button>
             ))}

             {/* Static Demo Chats */}
             {recentChats.map((chat) => (
               <button 
                key={chat.id}
                onClick={() => onNavigate(chat.id === '3' ? 'canvas' : 'home')} 
                className={`w-full text-left px-3 py-2 rounded-full text-[13px] truncate transition-colors flex items-center group relative
                  ${(currentView === 'canvas' && chat.id === '3') 
                    ? 'bg-[#d3e3fd] text-[#041e49] font-medium' 
                    : 'text-[#1f1f1f] hover:bg-[#e1e5ea]'
                  } ${activeMenuId === chat.id ? 'bg-[#e1e5ea]' : ''}`}
               >
                 <MessageSquare className="w-4 h-4 mr-3 flex-shrink-0 text-[#444746]" />
                 <span className="truncate pr-6">{chat.title}</span>
                 
                 <div 
                    className={`absolute right-2 top-1/2 transform -translate-y-1/2 p-1.5 rounded-full hover:bg-[#d0d7de] transition-all z-10
                        ${activeMenuId === chat.id ? 'opacity-100 bg-[#d0d7de]' : 'opacity-0 group-hover:opacity-100'}`}
                    onClick={(e) => handleMenuClick(e, chat.id)}
                 >
                    <MoreVertical className="w-4 h-4 text-[#444746]" />
                 </div>
               </button>
             ))}
           </div>
        </div>
      </div>

      {/* Floating Menu - Rendered via Fixed Position */}
      {activeMenuId && menuPosition && (
          <div 
            ref={menuRef}
            className="fixed bg-[#f0f4f9] rounded-xl shadow-xl border border-gray-200 z-[60] py-1.5 min-w-[140px] flex flex-col"
            style={{ top: menuPosition.top, left: menuPosition.left }}
          >
             <button 
                className="px-4 py-2.5 hover:bg-[#e1e5ea] flex items-center text-[#1f1f1f] text-[13px] w-full text-left"
                onClick={(e) => handleOptionClick(e, 'pin')}
             >
                <Pin className="w-4 h-4 mr-3 text-[#444746]" />
                置顶
             </button>
             <button 
                className="px-4 py-2.5 hover:bg-[#e1e5ea] flex items-center text-[#1f1f1f] text-[13px] w-full text-left"
                onClick={(e) => handleOptionClick(e, 'rename')}
             >
                <Pencil className="w-4 h-4 mr-3 text-[#444746]" />
                重命名
             </button>
             <button 
                className="px-4 py-2.5 hover:bg-[#e1e5ea] flex items-center text-[#1f1f1f] text-[13px] w-full text-left"
                onClick={(e) => handleOptionClick(e, 'delete')}
             >
                <Trash2 className="w-4 h-4 mr-3 text-[#444746]" />
                删除
             </button>
          </div>
      )}
    </div>
  );
};