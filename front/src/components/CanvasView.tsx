// ... (imports remain the same)
import React, { useState, useRef, useEffect } from 'react';
import { CanvasInitData, UserProfile } from '../../../shared/types';
import { apiFetch } from '../services/api';
import { 
  Sparkles, 
  ExternalLink, 
  ThumbsUp, 
  ThumbsDown, 
  Copy, 
  MoreVertical, 
  RotateCcw, 
  Share2,
  X,
  Code,
  Eye,
  LayoutTemplate,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  MessageSquare,
  History,
  Cloud,
  Plus,
  LogOut,
  User,
  Loader2,
  RefreshCw,
  Download,
  Trash2,
  Clock
} from 'lucide-react';

// ... (Interface definitions remain the same)
interface CanvasViewProps {
  toggleSidebar: () => void;
  isSidebarOpen: boolean;
  onLogout: () => void;
  onNavigatePoints: () => void;
  initialData?: CanvasInitData;
  user: UserProfile;
}

interface PPTHistoryItem {
  id: string;
  title: string;
  contentHtml: string;
  templateId: string;
  createdAt: string;
}

export const CanvasView: React.FC<CanvasViewProps> = ({
  toggleSidebar,
  isSidebarOpen,
  onLogout,
  onNavigatePoints,
  initialData,
  user,
}) => {
  // ... (State definitions remain the same)
  const [activeTab, setActiveTab] = useState<'code' | 'preview'>('preview');
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isRegeneratingSlide, setIsRegeneratingSlide] = useState(false);
  const [codeContent, setCodeContent] = useState<string>('');
  const [pointsError, setPointsError] = useState<string | null>(null);
  const [currentSlide, setCurrentSlide] = useState(1);
  const [totalSlides, setTotalSlides] = useState(0);
  
  // Regenerate Popover State
  const [showRegeneratePopover, setShowRegeneratePopover] = useState(false);
  const [regeneratePrompt, setRegeneratePrompt] = useState('');
  const regenerateButtonRef = useRef<HTMLDivElement>(null);

  // History State
  const [history, setHistory] = useState<PPTHistoryItem[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  
  // Title State
  const [docTitle, setDocTitle] = useState(() => {
     return (initialData?.type === 'ppt' && initialData?.prompt) ? initialData.prompt : 'Manus 被收购深度洞察报告';
  });

  const userMenuRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  
  const [isPPTMode, setIsPPTMode] = useState(initialData?.type === 'ppt');

  const promptText = initialData?.prompt || 'manus被收购的insight ppt，html格式';

  const loadHistory = async () => {
    try {
      const data = await apiFetch('/presentations');
      const mapped = data.map((item: { id: string; title: string; contentHtml: string; templateId: string; createdAt: string }) => ({
        id: item.id,
        title: item.title,
        contentHtml: item.contentHtml,
        templateId: item.templateId,
        createdAt: item.createdAt,
      }));
      setHistory(mapped);
    } catch (e) {
      console.error("Failed to load history", e);
    }
  };

  // ... (useEffect hooks remain the same)
  useEffect(() => {
    if (!codeContent) {
        setTotalSlides(0);
        return;
    }
    try {
        const parser = new DOMParser();
        const doc = parser.parseFromString(codeContent, 'text/html');
        const count = doc.querySelectorAll('.slide').length;
        setTotalSlides(count);
    } catch (e) {
        console.error("Error parsing slides:", e);
        const matches = codeContent.match(/class=["'][^"']*slide[^"']*["']/g);
        setTotalSlides(matches ? matches.length : 0);
    }
  }, [codeContent]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
      }
      if (regenerateButtonRef.current && !regenerateButtonRef.current.contains(event.target as Node)) {
        setShowRegeneratePopover(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
        if (event.data && typeof event.data === 'object') {
            if (event.data.type === 'slideChange' && typeof event.data.index === 'number') {
                setCurrentSlide(event.data.index + 1);
            }
        }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  useEffect(() => {
      loadHistory();
  }, []);

  useEffect(() => {
      if (initialData?.type === 'ppt' && initialData.prompt) {
          setDocTitle(initialData.prompt);
          setIsPPTMode(true);
      } else if (initialData?.type === 'default') {
          setDocTitle('Manus 被收购深度洞察报告');
          setIsPPTMode(false);
      }
  }, [initialData]);

  // Generate Content
  useEffect(() => {
    const loadContent = async () => {
        if (initialData?.htmlContent) {
            const finalCode = initialData.htmlContent;
            setCodeContent(finalCode);
            setCurrentSlide(1);
            loadHistory();
            return;
        }

        if (initialData?.type === 'ppt' && initialData.prompt) {
            setIsGenerating(true);
            try {
                setPointsError(null);
                const data = await apiFetch('/presentations', {
                    method: 'POST',
                    body: JSON.stringify({
                        prompt: initialData.prompt,
                        templateId: initialData.templateId || 'business',
                        title: initialData.prompt
                    })
                });

                const finalCode = data.contentHtml;
                setCodeContent(finalCode);
                setCurrentSlide(1);
                loadHistory();

            } catch (error) {
                const status = (error as Error & { status?: number }).status;
                if (status === 402) {
                    setPointsError('点数不足，请先购买点数。');
                    setCodeContent(`<div class="flex items-center justify-center h-screen text-red-500">点数不足，请先购买点数。</div>`);
                } else {
                    console.error("Generation error:", error);
                    setPointsError('生成失败，请稍后再试。');
                    setCodeContent(`<div class="flex items-center justify-center h-screen text-red-500">生成失败，请稍后再试。</div>`);
                }
            } finally {
                setIsGenerating(false);
            }
        } else {
             setCodeContent(`<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Manus 被收购洞察报告</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap');
        body { font-family: 'Inter', sans-serif; background-color: #0f172a; color: #f8fafc; overflow: hidden; }
        .slide { display: none; height: 100vh; width: 100vw; transition: all 0.5s ease-in-out; }
        .slide.active { display: flex; flex-direction: column; justify-content: center; align-items: center; }
        .gradient-text { background: linear-gradient(90deg, #60a5fa, #a78bfa); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
    </style>
</head>
<body>
    <div class="slide active p-10 text-center" id="slide-1">
        <h1 class="text-6xl font-bold mb-6 gradient-text">Manus 被收购深度洞察</h1>
        <p class="text-2xl text-slate-400 max-w-2xl">从“通用 AI 代理”到“超级效率平台”的价值重构</p>
    </div>
    <div class="slide p-10 text-center" id="slide-2">
        <h2 class="text-4xl font-bold mb-6 text-white">第二页：AI Agent 的崛起</h2>
        <p class="text-xl text-slate-400">大动作模型 (LAM) 将改变一切。</p>
    </div>
    <script>
        let slides = document.querySelectorAll('.slide');
        let activeIndex = 0;
        
        function updateSlide() {
            slides.forEach((s, i) => {
                s.classList.toggle('active', i === activeIndex);
            });
            window.parent.postMessage({type: 'slideChange', index: activeIndex}, '*');
        }

        window.addEventListener('message', (e) => {
            if (e.data === 'next') {
                if (activeIndex < slides.length - 1) activeIndex++;
                updateSlide();
            } else if (e.data === 'prev') {
                if (activeIndex > 0) activeIndex--;
                updateSlide();
            }
        });
    </script>
</body>
</html>`);
        }
    };
    loadContent();
  }, [initialData]);

  const handleSlideChange = (direction: 'next' | 'prev') => {
      if (iframeRef.current && iframeRef.current.contentWindow) {
          iframeRef.current.contentWindow.postMessage(direction, '*');
      }
  };

  const handleExport = () => {
    if (!codeContent) return;
    
    const parser = new DOMParser();
    const doc = parser.parseFromString(codeContent, 'text/html');
    
    const headContent = doc.head.innerHTML;
    const bodyContent = doc.body.innerHTML;
    const slideCount = doc.querySelectorAll('.slide').length;
    
    const exportHtml = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
    ${headContent}
    <style>
        /* Standalone Player Styles */
        body {
            margin: 0;
            padding: 0;
            background-color: #0f0f0f;
            height: 100vh;
            width: 100vw;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            overflow: hidden;
            font-family: 'Inter', system-ui, sans-serif;
        }
        
        #layout-root {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            /* No predefined size, content dictates size */
        }

        #ppt-container {
            /* This container will be resized by JS to simulate the scaled size */
            width: 1280px; 
            height: 720px;
            position: relative;
            margin-bottom: 20px;
            box-shadow: 0 20px 50px rgba(0,0,0,0.4);
        }

        #presentation-wrapper {
            width: 1280px;
            height: 720px;
            background-color: white;
            overflow: hidden;
            position: absolute;
            top: 0;
            left: 0;
            transform-origin: top left; /* Critical for layout flow */
        }

        /* Override generated slide styles to fit the 1280x720 wrapper strictly */
        .slide {
            width: 1280px !important;
            height: 720px !important;
            position: absolute !important;
            inset: auto !important;
            top: 0 !important;
            left: 0 !important;
        }

        #controls-bar {
            display: flex;
            align-items: center;
            gap: 12px;
            padding: 8px 16px;
            background: rgba(30, 30, 30, 0.8);
            backdrop-filter: blur(8px);
            border-radius: 99px;
            color: white;
            border: 1px solid rgba(255,255,255,0.08);
            transition: opacity 0.3s;
            height: 48px;
        }
        
        .control-btn {
            background: transparent;
            border: none;
            color: #d0d0d0;
            cursor: pointer;
            padding: 6px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: all 0.2s;
        }
        .control-btn:hover {
            background: rgba(255, 255, 255, 0.1);
            color: white;
        }
        .control-btn:disabled {
            opacity: 0.3;
            cursor: not-allowed;
        }
        .control-btn svg {
            width: 16px;
            height: 16px;
        }

        .page-info {
            font-variant-numeric: tabular-nums;
            font-size: 13px;
            font-weight: 500;
            color: #888;
            min-width: 45px;
            text-align: center;
            user-select: none;
        }
    </style>
</head>
<body>
    <div id="layout-root">
        <div id="ppt-container">
            <div id="presentation-wrapper">
                ${bodyContent}
            </div>
        </div>

        <div id="controls-bar">
            <button class="control-btn" id="dl-prev" onclick="dispatchPrev()" title="Previous Slide">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
            </button>
            <span class="page-info" id="dl-page-indicator">1 / ${slideCount}</span>
            <button class="control-btn" id="dl-next" onclick="dispatchNext()" title="Next Slide">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>
            </button>
        </div>
    </div>

    <script>
        function fitToScreen() {
            const pptContainer = document.getElementById('ppt-container');
            const wrapper = document.getElementById('presentation-wrapper');
            
            const targetW = 1280;
            const targetH = 720;
            
            // Layout padding + space for controls
            const paddingX = 40;
            const paddingY = 100; // 48px controls + gaps + padding
            
            const availableW = window.innerWidth - paddingX;
            const availableH = window.innerHeight - paddingY;

            let scale = Math.min(availableW / targetW, availableH / targetH);
            
            // Prevent it from disappearing on tiny screens, min reasonable scale
            if (scale < 0.2) scale = 0.2;

            // Apply scale
            wrapper.style.transform = 'scale(' + scale + ')';
            
            // Adjust the placeholder container size so flex layout flows correctly
            pptContainer.style.width = (targetW * scale) + 'px';
            pptContainer.style.height = (targetH * scale) + 'px';
        }

        window.addEventListener('resize', fitToScreen);
        fitToScreen();
        setTimeout(fitToScreen, 50);

        // Navigation Logic
        function dispatchNext() { window.postMessage('next', '*'); }
        function dispatchPrev() { window.postMessage('prev', '*'); }

        window.addEventListener('message', (e) => {
            if (e.data && e.data.type === 'slideChange') {
                const index = e.data.index;
                const total = ${slideCount};
                document.getElementById('dl-page-indicator').innerText = (index + 1) + ' / ' + total;
                document.getElementById('dl-prev').disabled = index <= 0;
                document.getElementById('dl-next').disabled = index >= total - 1;
            }
        });
        
        // Initial button state
        document.getElementById('dl-prev').disabled = true;
        if (${slideCount} <= 1) {
            document.getElementById('dl-next').disabled = true;
        }
    </script>
</body>
</html>`;

    const blob = new Blob([exportHtml], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const safeTitle = docTitle.replace(/[^a-z0-9\u4e00-\u9fa5]/gi, '_').slice(0, 50);
    a.download = `${safeTitle || 'presentation'}.html`; 
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleRegenerateSlide = async () => {
    if (!codeContent) return;
    setIsRegeneratingSlide(true);
    setShowRegeneratePopover(false); 
    
    try {
        setPointsError(null);
        const prompt = regeneratePrompt.trim() || docTitle;
        const data = await apiFetch('/presentations', {
            method: 'POST',
            body: JSON.stringify({
                prompt,
                templateId: initialData?.templateId || 'business',
                title: docTitle
            })
        });

        setCodeContent(data.contentHtml);
        setCurrentSlide(1);
        setRegeneratePrompt('');
    } catch (e) {
        const status = (e as Error & { status?: number }).status;
        if (status === 402) {
            setPointsError('点数不足，请先购买点数。');
        } else {
            console.error("Failed to regenerate slide", e);
            setPointsError('生成失败，请稍后再试。');
        }
    } finally {
        setIsRegeneratingSlide(false);
    }
  };
  
  const handleLoadHistoryItem = (item: PPTHistoryItem) => {
      setCodeContent(item.contentHtml);
      setDocTitle(item.title);
      setIsPPTMode(true);
      setCurrentSlide(1);
      setShowHistory(false);
      setActiveTab('preview');
  };

  const handleDeleteHistoryItem = (e: React.MouseEvent, id: string) => {
      e.stopPropagation();
      apiFetch(`/presentations/${id}`, { method: 'DELETE' })
        .then(() => loadHistory())
        .catch((error) => console.error(error));
  };

  const getTemplateName = (id?: string) => {
      switch(id) {
          case 'business': return '商业汇报';
          case 'creative': return '创意设计';
          case 'academic': return '学术答辩';
          case 'simple': return '极简风格';
          case 'red_grey_project': return '红灰商务';
          case 'fintech': return '金融科技';
          case 'uploaded': return '已上传文件';
          default: return id || '默认';
      }
  };

  return (
    <div className="flex h-full w-full bg-[#f0f4f9] relative">
       {/* Top Bar for Canvas context - Only visible in this view */}
       <div className="absolute top-0 left-0 right-0 h-16 flex items-center justify-between px-6 z-10">
          <div className="flex items-center space-x-2">
             {!isSidebarOpen && (
                 <button onClick={toggleSidebar} className="p-2 hover:bg-gray-200 rounded-full mr-2">
                     <LayoutTemplate className="w-5 h-5 text-gray-600" />
                 </button>
             )}
             <div className="text-sm font-medium text-gray-700 truncate max-w-[400px]">
                {isPPTMode ? (isGenerating ? '正在生成演示文稿...' : docTitle) : 'Manus 收购洞察与 AI Agent'}
             </div>
          </div>
          <div className="flex items-center space-x-3">
             <button className="bg-[#d3e3fd] hover:bg-[#c2d7fc] text-[#041e49] text-sm font-medium px-4 py-2 rounded-lg flex items-center transition-colors">
                <Sparkles className="w-3.5 h-3.5 mr-2 fill-current" />
                升级
             </button>
             
             <div className="relative" ref={userMenuRef}>
                 <button 
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    className="w-9 h-9 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold hover:ring-4 ring-[#f0f4f9] transition-all"
                 >
                    {user.displayName}
                 </button>

                 {/* User Menu Dropdown */}
                 {showUserMenu && (
                     <div className="absolute right-0 top-full mt-2 w-[350px] bg-[#e9eef6] rounded-[28px] shadow-lg overflow-hidden border border-[#c7c7c7] flex flex-col z-50 animate-in fade-in zoom-in-95 duration-200 origin-top-right text-[#1f1f1f]">
                        <div className="p-4 flex flex-col items-center">
                            <div className="relative mb-2">
                                <div className="w-16 h-16 rounded-full bg-[#1a73e8] text-white flex items-center justify-center text-2xl relative z-10">
                                    {user.displayName}
                                </div>
                            </div>
                            <div className="font-medium text-[16px]">{user.displayName}</div>
                            <div className="text-[14px] text-[#444746]">{user.email}</div>
                            <button className="mt-4 border border-[#747775] text-[#1f1f1f] px-6 py-2 rounded-full text-[14px] font-medium hover:bg-[#dde3ea] transition-colors bg-transparent">
                                Manage your Google Account
                            </button>
                        </div>
                        <div className="bg-white p-1.5 rounded-b-[28px]">
                            <button 
                                onClick={() => {
                                    setShowUserMenu(false);
                                    onLogout();
                                }}
                                className="w-full flex items-center px-4 py-3 hover:bg-[#f0f4f9] rounded-[24px] text-left transition-colors group"
                            >
                                <LogOut className="w-5 h-5 mr-4 text-[#444746] group-hover:text-[#1f1f1f]" />
                                <span className="flex-1 text-[14px] text-[#1f1f1f]">Sign out</span>
                            </button>
                            <button 
                                onClick={() => {
                                    setShowUserMenu(false);
                                    onNavigatePoints();
                                }}
                                className="w-full flex items-center px-4 py-3 hover:bg-[#f0f4f9] rounded-[24px] text-left transition-colors group"
                            >
                                <User className="w-5 h-5 mr-4 text-[#444746] group-hover:text-[#1f1f1f]" />
                                <span className="flex-1 text-[14px] text-[#1f1f1f]">点数与购买</span>
                            </button>
                            <div className="flex justify-center space-x-2 py-3">
                                <a href="#" className="text-[11px] text-[#444746] hover:bg-[#f0f4f9] px-2 py-1 rounded">Privacy Policy</a>
                                <span className="text-[11px] text-[#444746] py-1">•</span>
                                <a href="#" className="text-[11px] text-[#444746] hover:bg-[#f0f4f9] px-2 py-1 rounded">Terms of Service</a>
                            </div>
                        </div>
                     </div>
                 )}
             </div>
          </div>
       </div>

       {pointsError && (
         <div className="absolute top-20 right-6 rounded-full bg-[#fce8e6] px-4 py-2 text-xs text-[#d93025] z-20 shadow-sm">
           {pointsError}
         </div>
       )}

       {/* Split View Content */}
       <div className="flex-1 flex pt-16 h-full overflow-hidden">
          
          {/* LEFT: Chat Stream */}
          <div className="w-[40%] flex flex-col px-4 pb-4 overflow-y-auto custom-scrollbar">
              {/* User Message */}
              <div className="flex justify-end mb-6 mt-4">
                  <div className="bg-[#e9eef6] text-[#1f1f1f] px-5 py-3 rounded-2xl rounded-tr-none max-w-[85%] text-sm leading-relaxed whitespace-pre-wrap">
                      {promptText}
                  </div>
              </div>

              {/* System Message */}
              <div className="flex gap-4">
                  <div className="flex-shrink-0 mt-1">
                      <Sparkles className="w-6 h-6 text-blue-500 animate-pulse" />
                  </div>
                  <div className="flex-1 space-y-4">
                      <p className="text-[#1f1f1f] text-sm leading-relaxed">
                          {isPPTMode 
                            ? (isGenerating 
                                ? `正在为您生成关于 "${docTitle}" 的演示文稿...` 
                                : `已为您生成关于 "${docTitle}" 的演示文稿。我选择了适合该主题的幻灯片结构，并应用了${getTemplateName(initialData?.templateId)}模板。`)
                            : '我为你准备了一份关于 **Manus (Monica AI 母公司)** 被收购及相关行业洞察的演示文稿。这份 PPT 深入分析了收购背景、估值逻辑、技术路径（AI Agent）以及对个人效率工具市场的深远影响。'
                          }
                      </p>
                      
                      {/* Canvas Card Link */}
                      <div 
                        className={`bg-[#e9eef6] border border-transparent transition-colors rounded-xl p-4 flex items-center gap-4 cursor-pointer w-full group ${isGenerating ? 'opacity-70 pointer-events-none' : 'hover:bg-[#dfe4ec] hover:border-blue-200'}`}
                        onClick={() => !isGenerating && setActiveTab('preview')}
                      >
                          <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center border border-gray-200 text-gray-500">
                             {isGenerating ? <Loader2 className="w-5 h-5 animate-spin" /> : <LayoutTemplate className="w-5 h-5" />}
                          </div>
                          <div className="flex-1 min-w-0">
                              <div className="font-medium text-[#1f1f1f] text-sm truncate">{isGenerating ? 'Generating...' : docTitle}</div>
                              <div className="text-xs text-gray-500 mt-1">刚刚</div>
                          </div>
                      </div>
                      
                      <div className="text-xs text-blue-600 hover:underline cursor-pointer">
                          不使用 Canvas，再试一次
                      </div>

                      {!isPPTMode && (
                          <div className="space-y-3">
                              <h4 className="font-bold text-sm text-[#1f1f1f]">洞察摘要：</h4>
                              <ul className="list-decimal list-outside pl-4 text-sm text-[#1f1f1f] space-y-2">
                                 <li>
                                    <strong>工程化护城河：</strong> Manus (Monica) 不仅仅是接口封装，其自研的 Agent 调度和长上下文处理能力是其核心竞争力。
                                 </li>
                                 <li>
                                    <strong>数据飞轮：</strong> 作为侧边栏工具，它拥有极高的用户触达率，通过百万用户的真实反馈数据不断优化 Agent 的执行逻辑。
                                 </li>
                                 <li>
                                    <strong>行业转向：</strong> AI 行业正从“大语言模型 (LLM)”向“大动作模型 (LAM)”或“智能体 (Agent)”进化，Manus 正好卡住了这个关键生态位。
                                 </li>
                              </ul>
                              <p className="text-sm text-[#1f1f1f] mt-2">
                                  你可以通过页面底部的按钮或键盘左右方向键进行翻页预览。
                              </p>
                          </div>
                      )}

                       {/* Action Bar */}
                       <div className="flex items-center space-x-2 pt-2">
                           <button className="p-1.5 hover:bg-gray-200 rounded-full text-gray-500"><ThumbsUp className="w-4 h-4" /></button>
                           <button className="p-1.5 hover:bg-gray-200 rounded-full text-gray-500"><ThumbsDown className="w-4 h-4" /></button>
                           <button className="p-1.5 hover:bg-gray-200 rounded-full text-gray-500"><Copy className="w-4 h-4" /></button>
                           <button className="p-1.5 hover:bg-gray-200 rounded-full text-gray-500"><MoreVertical className="w-4 h-4" /></button>
                       </div>
                  </div>
              </div>
              
              <div className="h-20"></div> {/* Spacer for scrolling */}
          </div>

          {/* RIGHT: Canvas/Editor Area */}
          <div className="w-[60%] h-[calc(100%-1rem)] mr-4 rounded-2xl bg-white shadow-lg border border-gray-200 flex flex-col overflow-hidden relative">
              
              {/* Canvas Header */}
              <div className="h-14 bg-white border-b border-gray-100 flex items-center justify-between px-4 flex-shrink-0 relative z-20">
                  <div className="flex items-center space-x-3 text-sm text-gray-700 font-medium truncate max-w-[300px]">
                      <LayoutTemplate className="w-4 h-4 flex-shrink-0" />
                      <span className="truncate">{docTitle}</span>
                  </div>
                  
                  <div className="flex items-center space-x-2 flex-shrink-0">
                      <button 
                        onClick={() => setShowHistory(!showHistory)}
                        className={`p-2 hover:bg-gray-100 rounded-full transition-colors ${showHistory ? 'bg-blue-100 text-blue-600' : 'text-gray-500'}`}
                        title="历史记录"
                      >
                          <History className="w-4 h-4" />
                      </button>
                      
                      <button className="p-2 hover:bg-gray-100 rounded-full text-gray-500"><Cloud className="w-4 h-4" /></button>
                      <button className="p-2 hover:bg-gray-100 rounded-full text-gray-500"><RotateCcw className="w-4 h-4" /></button>
                      <div className="h-4 w-px bg-gray-300 mx-2"></div>
                      
                      {/* Toggle */}
                      <div className="flex bg-gray-100 rounded-lg p-0.5">
                          <button 
                            onClick={() => setActiveTab('code')}
                            className={`flex items-center px-3 py-1.5 rounded-md text-xs font-medium transition-all ${activeTab === 'code' ? 'bg-white shadow-sm text-blue-700' : 'text-gray-600 hover:text-gray-900'}`}
                          >
                              <Code className="w-3.5 h-3.5 mr-1.5" />
                              代码
                          </button>
                          <button 
                            onClick={() => setActiveTab('preview')}
                            className={`flex items-center px-3 py-1.5 rounded-md text-xs font-medium transition-all ${activeTab === 'preview' ? 'bg-white shadow-sm text-blue-700' : 'text-gray-600 hover:text-gray-900'}`}
                          >
                              <Eye className="w-3.5 h-3.5 mr-1.5" />
                              预览
                          </button>
                      </div>

                      {/* Export Button */}
                      {isPPTMode && (
                        <button 
                            onClick={handleExport}
                            className="p-2 hover:bg-gray-100 rounded-full text-gray-500 ml-2"
                            title="导出 HTML"
                        >
                            <Download className="w-4 h-4" />
                        </button>
                      )}

                      <button className="flex items-center bg-[#d3e3fd] hover:bg-[#c2d7fc] text-[#041e49] px-3 py-1.5 rounded-full text-xs font-medium transition-colors ml-2">
                          <Share2 className="w-3.5 h-3.5 mr-1.5" />
                          分享
                      </button>
                      <button className="p-2 hover:bg-gray-100 rounded-full text-gray-500"><X className="w-4 h-4" /></button>
                  </div>
              </div>

              {/* Canvas Body */}
              <div className="flex-1 relative overflow-hidden bg-gray-50 flex flex-col">
                  
                  {/* History Sidebar - Slide Over */}
                  <div className={`absolute top-0 right-0 h-full w-80 bg-white shadow-2xl z-40 transform transition-transform duration-300 ease-in-out border-l border-gray-100 flex flex-col ${showHistory ? 'translate-x-0' : 'translate-x-full'}`}>
                      <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
                          <h3 className="font-medium text-gray-700 text-sm flex items-center">
                              <History className="w-4 h-4 mr-2" /> 历史记录
                          </h3>
                          <button onClick={() => setShowHistory(false)} className="p-1 hover:bg-gray-200 rounded-full text-gray-500">
                              <X className="w-4 h-4" />
                          </button>
                      </div>
                      <div className="flex-1 overflow-y-auto p-3 space-y-2">
                          {history.length === 0 ? (
                              <div className="flex flex-col items-center justify-center h-40 text-gray-400 text-xs">
                                  <Clock className="w-8 h-8 mb-2 opacity-20" />
                                  暂无历史记录
                              </div>
                          ) : (
                              history.map((item) => (
                                  <div 
                                    key={item.id} 
                                    className="group relative bg-white border border-gray-100 hover:border-blue-200 hover:shadow-sm rounded-lg p-3 cursor-pointer transition-all"
                                    onClick={() => handleLoadHistoryItem(item)}
                                  >
                                      <div className="text-sm font-medium text-gray-800 line-clamp-2 mb-1 pr-6">
                                          {item.title}
                                      </div>
                                      <div className="flex items-center justify-between">
                                          <span className="text-[10px] text-gray-400 bg-gray-50 px-1.5 py-0.5 rounded">
                                              {getTemplateName(item.templateId)}
                                          </span>
                                          <span className="text-[10px] text-gray-400">
                                              {new Date(item.createdAt).toLocaleDateString()}
                                          </span>
                                      </div>
                                      
                                      <button 
                                        className="absolute top-2 right-2 p-1.5 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-md opacity-0 group-hover:opacity-100 transition-all"
                                        onClick={(e) => handleDeleteHistoryItem(e, item.id)}
                                        title="删除"
                                      >
                                          <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                  </div>
                              ))
                          )}
                      </div>
                  </div>

                  {activeTab === 'code' ? (
                      <div className="h-full w-full overflow-auto bg-white p-4 font-mono text-sm">
                          <div className="flex">
                              <div className="flex flex-col text-right pr-4 text-gray-300 select-none border-r border-gray-100 mr-4">
                                  {Array.from({length: 30}).map((_, i) => <span key={i} className="leading-6">{i+1}</span>)}
                              </div>
                              <pre className="text-gray-800 leading-6 whitespace-pre-wrap">
                                  <code dangerouslySetInnerHTML={{ __html: codeContent.replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/class=/g, '<span class="text-blue-600">class=</span>').replace(/id=/g, '<span class="text-blue-600">id=</span>') }}></code>
                              </pre>
                          </div>
                      </div>
                  ) : (
                      // Preview Mode with bottom bar
                      <div className={`flex-1 flex flex-col w-full relative transition-colors duration-500 overflow-hidden ${!isGenerating && isPPTMode && initialData?.templateId === 'creative' ? 'bg-[#2e1065]' : isPPTMode ? 'bg-white' : 'bg-[#0b1221]'}`}>
                           
                           {/* Iframe Container - Takes remaining space */}
                           <div className="flex-1 w-full relative overflow-hidden">
                               {isGenerating ? (
                                   <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/50 backdrop-blur-sm animate-in fade-in duration-700 z-10">
                                       <div className="relative mb-8">
                                           <div className="absolute inset-0 bg-gradient-to-tr from-blue-400 to-purple-400 blur-2xl opacity-20 rounded-full animate-pulse"></div>
                                           <div className="relative bg-white p-6 rounded-2xl shadow-xl border border-white/50 ring-1 ring-gray-100">
                                                <Loader2 className="w-10 h-10 text-blue-600 animate-spin" strokeWidth={1.5} />
                                           </div>
                                       </div>
                                       <h3 className="text-2xl font-semibold text-gray-800 mb-3">正在生成演示文稿</h3>
                                       <p className="text-gray-500 text-sm">正在应用 {getTemplateName(initialData?.templateId)} 风格</p>
                                   </div>
                               ) : isPPTMode ? (
                                   <>
                                     <iframe 
                                        ref={iframeRef}
                                        srcDoc={codeContent}
                                        className="w-full h-full border-0"
                                        title="Generated Presentation"
                                        sandbox="allow-scripts allow-same-origin"
                                     />
                                     {/* Regenerating Overlay */}
                                     {isRegeneratingSlide && (
                                         <div className="absolute inset-0 bg-white/30 backdrop-blur-[2px] z-20 flex items-center justify-center">
                                              <div className="bg-white px-6 py-3 rounded-full shadow-lg flex items-center gap-3">
                                                   <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
                                                   <span className="text-sm font-medium text-gray-700">正在优化当前页面...</span>
                                              </div>
                                         </div>
                                     )}
                                   </>
                               ) : (
                                   // Standard Default Content (Manus Demo)
                                   <div className="w-full h-full flex flex-col items-center justify-center p-8">
                                       <div className="uppercase tracking-[0.2em] text-blue-400 font-semibold text-xs mb-6">Strategic Acquisition Insight</div>
                                       <h1 className="text-5xl md:text-7xl font-bold mb-8 text-white text-center"><span className="text-blue-400">Manus</span> 被收购深度洞察</h1>
                                       <p className="text-xl text-slate-400 mb-12 font-light text-center max-w-2xl">从 “浏览器插件” 到 “AI Agent 执行层”：<br/>解构 Monica 母公司的商业闭环与收购价值</p>
                                   </div>
                               )}
                           </div>

                           {/* Bottom Toolbar - Always visible in preview (except generating) */}
                           {!isGenerating && isPPTMode && (
                               <div className="h-16 border-t border-gray-200 bg-white flex items-center justify-between px-6 flex-shrink-0 z-30 relative">
                                   
                                   {/* Left: Status / Info */}
                                   <div className="flex items-center space-x-4">
                                       <div className="text-sm font-medium text-gray-600">
                                           第 {currentSlide} / {totalSlides} 页
                                       </div>
                                       <div className="h-4 w-px bg-gray-300"></div>
                                        
                                        {/* Regenerate Button with Popover */}
                                        <div className="relative" ref={regenerateButtonRef}>
                                            {showRegeneratePopover && (
                                                <div className="absolute bottom-full left-0 mb-3 w-[320px] bg-white rounded-xl shadow-xl border border-gray-200 p-3 z-50 animate-in slide-in-from-bottom-2 fade-in duration-200 origin-bottom-left">
                                                    <div className="flex items-center justify-between mb-2">
                                                        <div className="text-sm font-medium text-gray-700">微调当前页面</div>
                                                        <button 
                                                            onClick={() => setShowRegeneratePopover(false)} 
                                                            className="text-gray-400 hover:text-gray-600"
                                                        >
                                                            <X className="w-3.5 h-3.5" />
                                                        </button>
                                                    </div>
                                                    <textarea 
                                                        className="w-full text-sm p-3 border border-gray-200 rounded-lg bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 mb-3 resize-none h-24 placeholder-gray-400 text-gray-700"
                                                        placeholder="例如：把背景改成深蓝色，或者把标题加大..."
                                                        value={regeneratePrompt}
                                                        onChange={(e) => setRegeneratePrompt(e.target.value)}
                                                        autoFocus
                                                    />
                                                    <div className="flex justify-end gap-2">
                                                        <button 
                                                            onClick={() => setShowRegeneratePopover(false)}
                                                            className="px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                                                        >
                                                            取消
                                                        </button>
                                                        <button 
                                                            onClick={handleRegenerateSlide}
                                                            className="px-3 py-1.5 text-xs font-medium bg-[#0b57d0] text-white hover:bg-[#0b57d0]/90 rounded-lg flex items-center shadow-sm transition-all active:scale-95"
                                                        >
                                                            <Sparkles className="w-3 h-3 mr-1.5" />
                                                            生成
                                                        </button>
                                                    </div>
                                                </div>
                                            )}
                                            <button 
                                              onClick={() => setShowRegeneratePopover(!showRegeneratePopover)}
                                              disabled={isRegeneratingSlide}
                                              className={`flex items-center gap-2 px-3 py-1.5 hover:bg-blue-50 text-blue-700 rounded-lg transition-colors text-xs font-medium border border-transparent hover:border-blue-100 disabled:opacity-50 disabled:cursor-not-allowed ${showRegeneratePopover ? 'bg-blue-50 border-blue-100' : ''}`}
                                            >
                                                <RefreshCw className={`w-3.5 h-3.5 ${isRegeneratingSlide ? 'animate-spin' : ''}`} />
                                                重新生成当前页
                                            </button>
                                        </div>
                                   </div>

                                   {/* Center: Pagination */}
                                   <div className="flex items-center space-x-2">
                                       <button 
                                          onClick={() => handleSlideChange('prev')}
                                          disabled={currentSlide <= 1}
                                          className="p-2 hover:bg-gray-100 rounded-full text-gray-600 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                                       >
                                           <ChevronLeft className="w-5 h-5" />
                                       </button>
                                       
                                       <div className="text-sm font-mono text-gray-400 w-16 text-center">
                                           {currentSlide}
                                       </div>

                                       <button 
                                          onClick={() => handleSlideChange('next')}
                                          disabled={currentSlide >= totalSlides}
                                          className="p-2 hover:bg-gray-100 rounded-full text-gray-600 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                                       >
                                           <ChevronRight className="w-5 h-5" />
                                       </button>
                                   </div>

                                   {/* Right: Zoom/View Controls */}
                                   <div className="flex items-center space-x-2">
                                        <button className="p-2 hover:bg-gray-100 rounded-full text-gray-500"><Maximize2 className="w-4 h-4" /></button>
                                   </div>
                               </div>
                           )}
                      </div>
                  )}
              </div>
          </div>
       </div>

       {/* Floating Input at bottom of Canvas View (Left side) */}
       <div className="absolute bottom-6 left-6 w-[35%] z-20">
          <div className="bg-white rounded-full shadow-lg border border-gray-100 flex items-center px-4 py-2">
              <button className="p-2 hover:bg-gray-100 rounded-full transition-colors mr-1">
                  <Plus className="w-5 h-5 text-gray-500" />
              </button>
              <input 
                 type="text" 
                 placeholder="一起开始创作吧" 
                 className="flex-1 outline-none text-sm text-gray-700 placeholder-gray-400"
              />
              <button className="flex items-center text-xs text-gray-500 hover:text-gray-700 mx-2">
                  <Cloud className="w-4 h-4 mr-1 text-blue-500" />
                  Canvas
                  <X className="w-3 h-3 ml-1 text-gray-400" />
              </button>
              <div className="h-6 w-px bg-gray-200 mx-2"></div>
              <button className="text-xs text-gray-500 font-medium px-2">快速</button>
          </div>
       </div>

    </div>
  );
};
