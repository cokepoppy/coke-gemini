import React, { useState, useRef, useEffect } from 'react';
import { CanvasInitData, UserProfile } from '../../../shared/types';
import { apiFetch, fetchPointsBalance, getApiBaseUrl } from '../services/api';
import { 
  Menu, 
  Mic, 
  Send, 
  Image as ImageIcon, 
  Plus, 
  ChevronDown, 
  Compass, 
  PenTool, 
  Layout, 
  BookOpen,
  Sparkles,
  Zap,
  Box,
  Code,
  Globe,
  Banana, 
  FileText,
  Sliders,
  Settings,
  Check,
  ThumbsUp,
  ThumbsDown,
  RotateCcw,
  Copy,
  MoreVertical, 
  ChevronRight,
  LogOut,
  User,
  Upload,
  FolderUp,
  Presentation,
  Feather,
  Loader2
} from 'lucide-react';

interface HomeViewProps {
  toggleSidebar: () => void;
  isSidebarOpen: boolean;
  onNavigate: (data?: CanvasInitData) => void;
  onNavigatePoints: () => void;
  onLogout: () => void;
  user: UserProfile;
}

interface Message {
    id: string;
    role: 'user' | 'model';
    content: string;
    timestamp: number;
}

const pptTemplates = [
    { id: 'business', name: '商业汇报', color: 'bg-[#e8f0fe]', bar: 'bg-[#1a73e8]' },
    { id: 'fintech', name: '金融科技', color: 'bg-[#fcf7f7]', bar: 'bg-[#A80000]' },
    { id: 'creative', name: '创意设计', color: 'bg-[#f3e8fd]', bar: 'bg-[#a142f4]' },
    { id: 'academic', name: '学术答辩', color: 'bg-[#e6f4ea]', bar: 'bg-[#1e8e3e]' },
    { id: 'simple', name: '极简风格', color: 'bg-[#f1f3f4]', bar: 'bg-[#5f6368]' },
    { id: 'red_grey_project', name: '红灰商务', color: 'bg-[#fce8e6]', bar: 'bg-[#d93025]' },
];

export const HomeView: React.FC<HomeViewProps> = ({
  toggleSidebar,
  isSidebarOpen,
  onNavigate,
  onNavigatePoints,
  onLogout,
  user,
}) => {
  const [inputText, setInputText] = useState('');
  const [showTools, setShowTools] = useState(false); // Default closed
  const [showPlusMenu, setShowPlusMenu] = useState(false);
  const [showModelMenu, setShowModelMenu] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [selectedModel, setSelectedModel] = useState<'Pro' | 'Flash' | 'Lite'>('Pro');
  const [isFocused, setIsFocused] = useState(false);
  const [selectedTool, setSelectedTool] = useState<'default' | 'canvas' | 'ppt'>('default');
  const [selectedTemplate, setSelectedTemplate] = useState<string>('business');
  const [messages, setMessages] = useState<Message[]>([]);
  const [hasStarted, setHasStarted] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [pointsBalance, setPointsBalance] = useState<number | null>(null);
  const [pointsError, setPointsError] = useState<string | null>(null);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Auto scroll to bottom
  useEffect(() => {
      if (scrollRef.current) {
          scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
      }
  }, [messages, isThinking]);

  useEffect(() => {
    const loadBalance = async () => {
      try {
        const data = await fetchPointsBalance();
        setPointsBalance(data.balance);
      } catch (error) {
        console.error(error);
      }
    };
    loadBalance();
  }, []);

  // Click outside to close user menu
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey && inputText.trim()) {
        e.preventDefault();
        handleSend();
    }
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      try {
          setIsThinking(true);
          const formData = new FormData();
          formData.append('file', file);
          const response = await fetch(`${getApiBaseUrl()}/presentations/upload`, {
              method: 'POST',
              body: formData,
              credentials: 'include',
          });
          if (!response.ok) {
              throw new Error('上传失败，请稍后重试。');
          }
          const data = await response.json();
          onNavigate({
              type: 'ppt',
              prompt: data.title,
              htmlContent: data.contentHtml,
              templateId: data.templateId
          });
      } catch (error) {
          console.error(error);
      } finally {
          e.target.value = '';
          setShowPlusMenu(false);
          setIsThinking(false);
      }
  };

  const handleSend = async () => {
    if (!inputText.trim()) return;
    setPointsError(null);

    if (selectedTool === 'canvas') {
        onNavigate({ type: 'default' });
        return;
    }

    if (selectedTool === 'ppt') {
        setIsThinking(true);
        try {
            const data = await apiFetch('/presentations', {
                method: 'POST',
                body: JSON.stringify({
                    prompt: inputText,
                    templateId: selectedTemplate,
                    title: inputText.trim(),
                })
            });
            onNavigate({
                type: 'ppt',
                prompt: data.title,
                htmlContent: data.contentHtml,
                templateId: data.templateId
            });
            const balance = await fetchPointsBalance();
            setPointsBalance(balance.balance);
        } catch (error) {
            const status = (error as Error & { status?: number }).status;
            if (status === 402) {
              setPointsError('点数不足，请先购买点数。');
            } else {
              console.error(error);
              setPointsError('生成失败，请稍后再试。');
            }
        } finally {
            setIsThinking(false);
            setInputText('');
            setShowTools(false);
        }
        return;
    }

    const newUserMsg: Message = {
        id: Date.now().toString(),
        role: 'user',
        content: inputText,
        timestamp: Date.now()
    };

    setMessages(prev => [...prev, newUserMsg]);
    setHasStarted(true);
    setInputText('');
    setIsThinking(true);

    try {
        let activeConversationId = conversationId;
        if (!activeConversationId) {
            const conversation = await apiFetch('/conversations', {
                method: 'POST',
                body: JSON.stringify({ title: inputText.slice(0, 40) })
            });
            activeConversationId = conversation.id;
            setConversationId(conversation.id);
        }

        const model = selectedModel === 'Flash' ? 'flash' : selectedModel === 'Lite' ? 'lite' : 'pro';
        const response = await apiFetch(`/conversations/${activeConversationId}/messages`, {
            method: 'POST',
            body: JSON.stringify({
                content: inputText,
                model
            })
        });

        const newModelMsg: Message = {
            id: response.modelMessage.id,
            role: 'model',
            content: response.modelMessage.content,
            timestamp: Date.now()
        };
        setMessages(prev => [...prev, newModelMsg]);

    } catch (error) {
        console.error("Gemini API Error:", error);
        const errorMsg: Message = {
            id: Date.now().toString(),
            role: 'model',
            content: "对话服务暂时不可用，请稍后再试。",
            timestamp: Date.now()
        };
        setMessages(prev => [...prev, errorMsg]);
    } finally {
        setIsThinking(false);
    }
  }

  return (
    <div className="h-full w-full flex flex-col relative bg-white">
        {/* Top Right Header - Avatar & Upgrade (Fixed) */}
        <div className="absolute top-5 right-6 flex items-center space-x-3 z-20">
             <div className="rounded-full bg-white/90 px-4 py-2 text-[12px] font-medium text-[#1f1f1f] shadow-sm border border-[#e0e3e7]">
                点数 {pointsBalance ?? '—'}
             </div>
             <button className="bg-[#d3e3fd] hover:bg-[#c2d7fc] text-[#041e49] text-[13px] font-medium px-4 py-2 rounded-lg flex items-center transition-colors">
                <Sparkles className="w-3.5 h-3.5 mr-2 fill-current" />
                升级
             </button>
             
             <div className="relative" ref={userMenuRef}>
                 <button 
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    className="w-9 h-9 rounded-full bg-[#1a73e8] text-white flex items-center justify-center text-sm font-medium hover:ring-4 ring-[#f0f4f9] transition-all"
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
      
      {/* Scrollable Content Area */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto w-full custom-scrollbar scroll-smooth"
      >
        <div className={`flex flex-col items-center max-w-[800px] mx-auto w-full px-5 ${hasStarted ? 'pt-8 pb-40' : 'pt-[18vh]'}`}>
            
            {/* Initial Greeting (Only if no chat) */}
            {!hasStarted && (
                <div className="self-start w-full mb-8 pl-1 animate-in fade-in duration-500">
                    <div className="flex items-center space-x-3 mb-2">
                        <Sparkles className="w-8 h-8 text-transparent bg-clip-text bg-gradient-to-r from-blue-500 via-purple-500 to-red-500 fill-blue-500 animate-pulse" />
                        <span className="text-[32px] sm:text-[36px] font-normal text-[#1f1f1f] tracking-tight">
                            {user.displayName}，你好
                        </span>
                    </div>
                    <div className="text-[32px] sm:text-[36px] font-normal text-[#c4c7c5] tracking-tight leading-tight">
                        需要我为你做些什么？
                    </div>
                </div>
            )}

            {/* Chat History */}
            {hasStarted && (
                <div className="w-full space-y-8">
                    {messages.map((msg) => (
                        <div key={msg.id} className="w-full">
                            {msg.role === 'user' ? (
                                <div className="flex justify-end mb-6">
                                     <div className="bg-[#f0f4f9] px-5 py-3.5 rounded-[20px] rounded-tr-[4px] max-w-[80%] text-[16px] text-[#1f1f1f] leading-relaxed whitespace-pre-wrap">
                                        {msg.content}
                                     </div>
                                </div>
                            ) : (
                                <div className="flex gap-4 group">
                                    <div className="flex-shrink-0 mt-1">
                                         <Sparkles className="w-6 h-6 text-blue-500 fill-blue-500" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                         {/* Thinking Toggle */}
                                         <button className="flex items-center space-x-2 text-[13px] text-[#444746] hover:bg-[#f0f4f9] px-2 py-1 rounded-lg transition-colors mb-3">
                                            <span>显示思路</span>
                                            <ChevronDown className="w-4 h-4" />
                                         </button>
                                         
                                         {/* Content */}
                                         <div className="prose prose-p:my-2 prose-ul:my-2 max-w-none whitespace-pre-wrap">
                                            {msg.content}
                                         </div>

                                         {/* Action Bar */}
                                         <div className="flex items-center space-x-1 mt-4">
                                            <button className="p-1.5 hover:bg-[#f0f4f9] rounded-full text-[#444746] transition-colors" title="Good response">
                                                <ThumbsUp className="w-4 h-4" />
                                            </button>
                                            <button className="p-1.5 hover:bg-[#f0f4f9] rounded-full text-[#444746] transition-colors" title="Bad response">
                                                <ThumbsDown className="w-4 h-4" />
                                            </button>
                                            <button className="p-1.5 hover:bg-[#f0f4f9] rounded-full text-[#444746] transition-colors" title="Modify response">
                                                <RotateCcw className="w-4 h-4" />
                                            </button>
                                            <button className="p-1.5 hover:bg-[#f0f4f9] rounded-full text-[#444746] transition-colors" title="Copy">
                                                <Copy className="w-4 h-4" />
                                            </button>
                                            <button className="p-1.5 hover:bg-[#f0f4f9] rounded-full text-[#444746] transition-colors" title="More">
                                                <MoreVertical className="w-4 h-4" />
                                            </button>
                                         </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                    
                    {/* Thinking Indicator */}
                    {isThinking && (
                        <div className="flex gap-4 group w-full animate-in fade-in duration-300">
                            <div className="flex-shrink-0 mt-1">
                                 <Sparkles className="w-6 h-6 text-blue-500 fill-blue-500 animate-pulse" />
                            </div>
                            <div className="flex-1 min-w-0 space-y-3">
                                 <div className="h-4 bg-gradient-to-r from-gray-100 to-gray-200 rounded w-3/4 animate-pulse"></div>
                                 <div className="h-4 bg-gradient-to-r from-gray-100 to-gray-200 rounded w-1/2 animate-pulse"></div>
                                 <div className="h-4 bg-gradient-to-r from-gray-100 to-gray-200 rounded w-5/6 animate-pulse"></div>
                                 <div className="flex items-center space-x-2 pt-1">
                                    <Loader2 className="w-3.5 h-3.5 animate-spin text-gray-400" />
                                    <span className="text-xs text-gray-400 font-medium">Gemini 正在思考...</span>
                                 </div>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
      </div>

      {/* Input Area - Fixed at Bottom */}
      <div className="w-full bg-white pb-6 pt-2 px-5">
            <div className="max-w-[800px] mx-auto w-full relative">
                
                {/* PPT Templates Selection */}
                {selectedTool === 'ppt' && (
                    <div className="flex gap-4 mb-4 overflow-x-auto pb-1 no-scrollbar w-full justify-center animate-in slide-in-from-bottom-2 fade-in duration-300">
                        {pptTemplates.map((tpl) => (
                            <button
                                key={tpl.id}
                                onClick={() => setSelectedTemplate(tpl.id)}
                                className={`flex flex-col items-center p-3 rounded-xl border transition-all min-w-[100px] group ${
                                    selectedTemplate === tpl.id 
                                    ? 'bg-[#eef5fe] border-[#a8c7fa] ring-1 ring-[#a8c7fa]' 
                                    : 'bg-white border-[#e0e3e7] hover:border-[#c4c7c5] hover:bg-[#f0f4f9]'
                                }`}
                            >
                                <div className={`w-16 h-10 mb-2 rounded border shadow-sm relative overflow-hidden ${tpl.color} border-black/5`}>
                                    <div className={`absolute top-0 left-0 right-0 h-2 ${tpl.bar}`}></div>
                                    <div className="absolute top-3 left-1 w-1/2 h-1 bg-black/10 rounded-full"></div>
                                    <div className="absolute top-5 left-1 w-3/4 h-1 bg-black/10 rounded-full"></div>
                                </div>
                                <span className={`text-[12px] font-medium ${selectedTemplate === tpl.id ? 'text-[#0b57d0]' : 'text-[#444746]'}`}>
                                    {tpl.name}
                                </span>
                            </button>
                        ))}
                    </div>
                )}

                <div 
                  className={`w-full bg-[#f0f4f9] transition-all rounded-[28px] relative flex flex-col min-h-[56px] group border border-transparent ${isFocused ? 'bg-[#e1e5ea] shadow-sm' : ''}`}
                >
                    {/* Placeholder Label - Only show when empty and not focused */}
                    {!inputText && !isFocused && (
                        <div className="absolute top-4 left-4 text-[16px] text-[#444746] font-normal pointer-events-none truncate">
                            问问 Gemini 3
                        </div>
                    )}

                    <textarea
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        onKeyDown={handleKeyDown}
                        onFocus={() => setIsFocused(true)}
                        onBlur={() => setIsFocused(false)}
                        placeholder=""
                        className={`w-full flex-1 resize-none outline-none text-[16px] text-[#1f1f1f] bg-transparent px-4 py-3.5 font-normal leading-relaxed custom-scrollbar z-10 ${inputText ? 'min-h-[100px]' : 'min-h-[56px]'} max-h-[200px]`}
                        spellCheck={false}
                        style={{ height: inputText ? 'auto' : '56px' }}
                    />

                    {/* Bottom Toolbar inside Input */}
                    <div className="flex items-center justify-between px-2 pb-2 mt-auto">
                        <div className="flex items-center space-x-1 relative">
                            {/* Plus Button with Menu */}
                            <div className="relative">
                                <button 
                                    onClick={() => {
                                        setShowPlusMenu(!showPlusMenu);
                                        setShowTools(false);
                                        setShowModelMenu(false);
                                    }}
                                    className={`p-2 hover:bg-[#dce1e9] rounded-full transition-colors text-[#1f1f1f] ${showPlusMenu ? 'bg-[#dce1e9]' : ''}`}
                                >
                                    <Plus className="w-5 h-5" strokeWidth={2} />
                                </button>
                                
                                {showPlusMenu && (
                                     <div className="absolute bottom-full left-0 mb-2 bg-[#f0f4f9] rounded-2xl p-1.5 w-[200px] shadow-lg border border-white/50 z-30 flex flex-col gap-0.5 animate-in fade-in zoom-in-95 duration-200 origin-bottom-left">
                                        <button 
                                            onClick={() => fileInputRef.current?.click()}
                                            className="flex items-center px-3 py-2.5 hover:bg-[#dde3ea] rounded-xl text-left group w-full"
                                        >
                                            <Presentation className="w-4 h-4 mr-3 text-[#1f1f1f]" />
                                            <span className="text-[13px] text-[#1f1f1f]">Upload PPT File</span>
                                        </button>
                                        <button 
                                            onClick={() => setShowPlusMenu(false)}
                                            className="flex items-center px-3 py-2.5 hover:bg-[#dde3ea] rounded-xl text-left group w-full"
                                        >
                                            <Upload className="w-4 h-4 mr-3 text-[#1f1f1f]" />
                                            <span className="text-[13px] text-[#1f1f1f]">上传文件</span>
                                        </button>
                                         <button 
                                            onClick={() => setShowPlusMenu(false)}
                                            className="flex items-center px-3 py-2.5 hover:bg-[#dde3ea] rounded-xl text-left group w-full"
                                        >
                                            <ImageIcon className="w-4 h-4 mr-3 text-[#1f1f1f]" />
                                            <span className="text-[13px] text-[#1f1f1f]">上传图片</span>
                                        </button>
                                         <button 
                                            onClick={() => setShowPlusMenu(false)}
                                            className="flex items-center px-3 py-2.5 hover:bg-[#dde3ea] rounded-xl text-left group w-full"
                                        >
                                            <FolderUp className="w-4 h-4 mr-3 text-[#1f1f1f]" />
                                            <span className="text-[13px] text-[#1f1f1f]">上传文件夹</span>
                                        </button>
                                        {/* Hidden Input */}
                                        <input 
                                            type="file" 
                                            ref={fileInputRef} 
                                            className="hidden" 
                                            accept=".html" 
                                            onChange={handleFileUpload} 
                                        />
                                    </div>
                                )}
                            </div>

                            <div className="relative">
                                <button 
                                    className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-full transition-colors ${selectedTool !== 'default' ? 'bg-[#d3e3fd] text-[#041e49]' : 'hover:bg-[#dce1e9] text-[#444746]'}`}
                                    onClick={() => {
                                        setShowTools(!showTools);
                                        setShowModelMenu(false);
                                        setShowPlusMenu(false);
                                    }}
                                >
                                    {selectedTool === 'canvas' ? (
                                         <Layout className="w-4 h-4 text-[#041e49]" />
                                    ) : selectedTool === 'ppt' ? (
                                         <Presentation className="w-4 h-4 text-[#041e49]" />
                                    ) : (
                                         <Sliders className="w-4 h-4 text-[#444746]" />
                                    )}
                                    <span className={`text-[13px] font-medium ${selectedTool !== 'default' ? 'text-[#041e49]' : 'text-[#444746]'}`}>
                                        {selectedTool === 'canvas' ? 'Canvas' : selectedTool === 'ppt' ? 'PPT' : '工具'}
                                    </span>
                                </button>
                                
                                {/* Tools Dropdown */}
                                {showTools && (
                                    <div className="absolute bottom-full left-0 mb-2 bg-[#f0f4f9] rounded-2xl p-1.5 w-[180px] shadow-lg border border-white/50 z-30 flex flex-col gap-0.5">
                                        <button 
                                            onClick={() => { setSelectedTool('default'); setShowTools(false); }}
                                            className="flex items-center px-3 py-2.5 hover:bg-[#dde3ea] rounded-xl text-left group w-full"
                                        >
                                            <Globe className="w-4 h-4 mr-3 text-[#1f1f1f]" />
                                            <span className="text-[13px] text-[#1f1f1f]">Deep Research</span>
                                        </button>
                                        <button className="flex items-center px-3 py-2.5 hover:bg-[#dde3ea] rounded-xl text-left group w-full">
                                            <div className="w-4 h-4 mr-3 text-[#fdb540] flex items-center justify-center">
                                                <ImageIcon className="w-4 h-4 fill-current" />
                                            </div>
                                            <span className="text-[13px] text-[#1f1f1f]">生成图片</span>
                                        </button>
                                        <button 
                                            onClick={() => { 
                                                // Toggle logic: if already canvas, deselect it (go to default)
                                                setSelectedTool(prev => prev === 'canvas' ? 'default' : 'canvas'); 
                                                setShowTools(false); 
                                            }}
                                            className={`flex items-center px-3 py-2.5 hover:bg-[#dde3ea] rounded-xl text-left group w-full justify-between ${selectedTool === 'canvas' ? 'bg-[#e1e5ea]' : ''}`}
                                        >
                                            <div className="flex items-center">
                                                <Layout className="w-4 h-4 mr-3 text-[#1f1f1f]" />
                                                <span className="text-[13px] text-[#1f1f1f]">Canvas</span>
                                            </div>
                                            {selectedTool === 'canvas' && <Check className="w-3.5 h-3.5 text-[#1f1f1f]" />}
                                        </button>
                                        <button 
                                            onClick={() => { 
                                                // Toggle logic: if already ppt, deselect it (go to default)
                                                setSelectedTool(prev => prev === 'ppt' ? 'default' : 'ppt'); 
                                                setShowTools(false); 
                                            }}
                                            className={`flex items-center px-3 py-2.5 hover:bg-[#dde3ea] rounded-xl text-left group w-full justify-between ${selectedTool === 'ppt' ? 'bg-[#e1e5ea]' : ''}`}
                                        >
                                            <div className="flex items-center">
                                                <Presentation className="w-4 h-4 mr-3 text-[#1f1f1f]" />
                                                <span className="text-[13px] text-[#1f1f1f]">PPT</span>
                                            </div>
                                            {selectedTool === 'ppt' && <Check className="w-3.5 h-3.5 text-[#1f1f1f]" />}
                                        </button>
                                        <button className="flex items-center px-3 py-2.5 hover:bg-[#dde3ea] rounded-xl text-left group w-full">
                                            <BookOpen className="w-4 h-4 mr-3 text-[#1f1f1f]" />
                                            <span className="text-[13px] text-[#1f1f1f]">学习辅导</span>
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                        
                        <div className="flex items-center space-x-1">
                            <div className="relative">
                                <button 
                                    onClick={() => {
                                        setShowModelMenu(!showModelMenu);
                                        setShowTools(false);
                                        setShowPlusMenu(false);
                                    }}
                                    className={`flex items-center space-x-1 hover:bg-[#dce1e9] px-2 py-1 rounded-full transition-colors mr-1 ${showModelMenu ? 'bg-[#dce1e9]' : ''}`}
                                >
                                    <span className="text-[13px] font-medium text-[#444746]">{selectedModel}</span>
                                    <ChevronDown className={`w-3.5 h-3.5 text-[#444746] transition-transform duration-200 ${showModelMenu ? 'rotate-180' : ''}`} />
                                </button>

                                {/* Model Selector Menu */}
                                {showModelMenu && (
                                    <div className="absolute bottom-full right-0 mb-2 bg-[#f0f4f9] rounded-2xl p-1.5 w-[220px] shadow-lg border border-white/50 z-30 flex flex-col gap-0.5">
                                        <button 
                                            onClick={() => { setSelectedModel('Pro'); setShowModelMenu(false); }}
                                            className="flex items-center justify-between px-3 py-2.5 hover:bg-[#dde3ea] rounded-xl text-left group w-full"
                                        >
                                            <div className="flex flex-col">
                                                <span className="text-[13px] font-medium text-[#1f1f1f]">Gemini 3.0 Pro</span>
                                                <span className="text-[11px] text-[#444746]">最适合处理复杂任务</span>
                                            </div>
                                            {selectedModel === 'Pro' && <Check className="w-3.5 h-3.5 text-[#1f1f1f]" />}
                                        </button>
                                        <button 
                                            onClick={() => { setSelectedModel('Flash'); setShowModelMenu(false); }}
                                            className="flex items-center justify-between px-3 py-2.5 hover:bg-[#dde3ea] rounded-xl text-left group w-full"
                                        >
                                            <div className="flex flex-col">
                                                <div className="flex items-center">
                                                    <span className="text-[13px] font-medium text-[#1f1f1f]">Gemini 3.0 Flash</span>
                                                    <Zap className="w-3 h-3 ml-1 text-orange-500 fill-orange-500" />
                                                </div>
                                                <span className="text-[11px] text-[#444746]">响应速度更快</span>
                                            </div>
                                            {selectedModel === 'Flash' && <Check className="w-3.5 h-3.5 text-[#1f1f1f]" />}
                                        </button>
                                        <button 
                                            onClick={() => { setSelectedModel('Lite'); setShowModelMenu(false); }}
                                            className="flex items-center justify-between px-3 py-2.5 hover:bg-[#dde3ea] rounded-xl text-left group w-full"
                                        >
                                            <div className="flex flex-col">
                                                <div className="flex items-center">
                                                    <span className="text-[13px] font-medium text-[#1f1f1f]">Gemini 3.0 Flash-Lite</span>
                                                    <Feather className="w-3 h-3 ml-1 text-green-500" />
                                                </div>
                                                <span className="text-[11px] text-[#444746]">最具成本效益</span>
                                            </div>
                                            {selectedModel === 'Lite' && <Check className="w-3.5 h-3.5 text-[#1f1f1f]" />}
                                        </button>
                                    </div>
                                )}
                            </div>
                            
                             <button className="p-2 hover:bg-[#dce1e9] rounded-full transition-colors">
                                <Mic className="w-5 h-5 text-[#1f1f1f]" />
                            </button>

                            {inputText.trim() && (
                                <button 
                                    onClick={handleSend}
                                    className="p-2 bg-[#1f1f1f] text-white rounded-full transition-all hover:bg-[#333] ml-1"
                                >
                                    <Send className="w-4 h-4 ml-0.5" />
                                </button>
                            )}
                        </div>
                    </div>
                </div>
                {pointsError && (
                  <div className="mt-3 rounded-full bg-[#fce8e6] px-4 py-2 text-center text-xs text-[#d93025]">
                    {pointsError}
                  </div>
                )}
                <div className="text-center mt-2">
                     <p className="text-[11px] text-[#444746]">Gemini 的回答未必准确无误，请注意核查</p>
                </div>
            </div>
      </div>
    </div>
  );
};
