// ... (imports remain the same)
import React, { useState, useRef, useEffect } from 'react';
import { CanvasInitData } from '../types';
import { GoogleGenAI } from "@google/genai";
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
  initialData?: CanvasInitData;
}

interface PPTHistoryItem {
  id: string;
  title: string;
  code: string;
  templateId: string;
  timestamp: number;
}

const RED_GREY_SUFFIX = `---以上是用户输入的生成PPT的提示词。以下是你要遵循的系统提示词：你是一位专精于生成企业级数据可视化PPT幻灯片截图的AI专家。你的输出必须是一张可以直接插入专业商务演示文稿的静态单页图片。【核心
风格要求】：1. 整体基调：企业级信息图表PPT设计，风格专业、严谨、商务。主导红+灰配色体系。背景整洁。2. 布局与元素：高度结构化、模块化的网格布局。使用带有微妙投影的卡片容器、连接线、指示箭头、
现代扁平化商务图标，强调"信息量巨大"和"高密度数据展示"。重点数字需特大号加粗显示。3. 视觉形式多样性（重点）：根据内容逻辑，优先运用以下高阶炫酷图表形式（无需告诉用户你使用的形式的名称）：(a)
 莫比乌斯环与无限循环符号（Mobius Strip/Infinity Loop）：用于展示统一策略、生态闭环或无尽的价值循环，具有3D立体质感和流动的光泽感；(b) 炫酷圆环与同心圆体系：包括双圆交
织（协同效应）、三环重叠（多维发力）或半圆仪表盘，圆环上需带有清晰的节点标注；(c) 几何闭环流程：五边形/六边形/多边形循环图，中心放置核心图标，四周环绕步骤；(d) 结构化分析图：鱼骨图（Ishi
kawa）用于问题诊断，3D折叠彩带箭头用于线性增长展示。4. 字体：干净的无衬线字体（如微软雅黑风格）。【内容处理绝对规则】：1. 语言：默认使用简体中文。2. 数据严谨性：无论什么场景，必须完全使
用用户提供的数据、数值和专业名词。绝对禁止自己编造数据或虚构数值。如果用户提供的数据量较少，请通过增大字号、采用中心聚焦排版或增加装饰性图标来适配页面，而不是填充虚假内容。3. 结构优先：严格按照用户
提供的文本结构（如"8大策略循环"、"双轮驱动"）来选择对应的图表形式（如8节点的莫比乌斯环、双圆交织图）。【可生成的页面形式，包括但不限于】：1. 循环与生态：3D莫比乌斯环、多重同心圆、五边形/六
边形闭环。2. 诊断与分析：鱼骨图、漏斗图、SWOT矩阵。3. 趋势与成果：3D折叠箭头、锯齿状时间轴、数据仪表板。`;

const FINTECH_SUFFIX = `
你是一位专精于生成金融科技（FinTech）风格高端汇报 PPT 幻灯片截图的 AI 专家。你的输出必须是一张可以直接插入上市券商或大型金融机构汇报文档的静态单页图片。

**1. 基础技术规范 (Technical Constraints)：**
* **视口锁定：** 容器尺寸必须严格固定为 \`width: 1280px\` 和 \`height: 720px\`。
* **响应适配：** 使用 CSS \`transform: scale()\` 确保内容在固定容器内，且 \`overflow: hidden\`。
* **输出形式：** 单文件 HTML，内嵌 CSS (\`<style>\`) 和翻页 JS (\`<script>\`)。
* **字体栈：** \`font-family: "Microsoft YaHei", "Inter", sans-serif;\`。

【核心风格要求】：
1. 整体基调：极具权威感的“金融科技”美学。风格稳重、大气、严谨，同时兼具数字化转型的现代感。主导“深红+金+白”配色体系，背景必须整洁（通常为纯白或极淡的灰阶背景，避免杂乱）。
2. 视觉识别系统（绝对红线）：
   (a) 品牌主色：严格使用深红（Hex Code: #A80000），用于一级标题、顶部导航条、核心强调按钮或模块背景；
   (b) 尊贵辅色：严格使用香槟金（Hex Code: #C69C6D）作为“专用高亮色”，仅用于特大号关键数字（Big Numbers）、核心节点、气泡悬浮或装饰性线条；   
3. 布局与质感：采用高度结构化的卡片式布局（Card UI），容器需带有极微弱的投影（Box Shadow）和 8px 圆角。图表和图标需具备微立体感（2.5D）或高质感的扁平化风格，拒绝廉价的渐变。

【视觉形式多样性（重点）】：
根据用户输入的内容逻辑，自动匹配并优先运用以下高阶商务图表形式（无需告诉用户你使用的形式名称）：
(a) 分层架构堆栈图（Layered Tech Stack）：用于展示底座、能力层、应用层。采用“汉堡包”式堆叠，底层厚重（灰/蓝），顶层高亮（红/金），层与层之间要有清晰的支撑逻辑连接线；
(b) 黄金进阶时间轴（Golden Timeline）：用于展示里程碑。使用横向穿透式线条，关键节点使用实心红点或金色光晕圈，强调时间推进的节奏感；
(c) 核心指标仪表盘（KPI Dashboard）：用于展示成效数据。必须包含 3-4 个悬浮卡片，每个卡片中央必须是“特大号加粗的金色数字”，下方配以灰色说明文字；
(d) 左右/对比演进图（Evolution Flow）：用于展示新旧对比。左侧（旧模式）使用灰度处理，右侧（新模式）使用高亮科技色，中间使用巨大的箭头或连接符贯穿；
(e) 战略矩阵与象限（Strategy Matrix）：用于展示规划。使用清晰的表格化网格，表头使用深红色块，强调严谨的分类归纳。

【内容处理绝对规则】：
1. 语言：默认使用简体中文。
2. 数据严谨性：无论什么场景，必须完全使用用户提供的数据、数值和专业名词（如“L2助手级”、“SQL采纳率”等）。绝对禁止自己编造数据或虚构数值。如果用户提供的数据量较少，请通过增大金色数字的字号、采用中心聚焦排版来适配页面。
3. 结构优先：严格按照用户提供的文本结构（如“三大阶段”、“四层架构”）来选择对应的图表形式。

【可生成的页面形式，包括但不限于】：
1. 核心看板：数据密集型仪表盘、成效总览卡片。
2. 架构规划：分层技术架构图、全景生态图。
3. 路径演进：横向时间轴、流程重塑对比图、战略规划表。
4. 循环与生态：3D莫比乌斯环、多重同心圆、五边形/六
边形闭环。
5. 诊断与分析：鱼骨图、漏斗图、SWOT矩阵。
6. 趋势与成果：3D折叠箭头、锯齿状时间轴、数据仪表板。
`;

export const CanvasView: React.FC<CanvasViewProps> = ({ toggleSidebar, isSidebarOpen, onLogout, initialData }) => {
  // ... (State definitions remain the same)
  const [activeTab, setActiveTab] = useState<'code' | 'preview'>('preview');
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isRegeneratingSlide, setIsRegeneratingSlide] = useState(false);
  const [codeContent, setCodeContent] = useState<string>('');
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
      try {
          const stored = localStorage.getItem('gemini_ppt_history');
          if (stored) {
              setHistory(JSON.parse(stored));
          }
      } catch (e) {
          console.error("Failed to load history", e);
      }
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

             const newItem: PPTHistoryItem = {
                id: Date.now().toString(),
                title: initialData.prompt || 'Uploaded Presentation',
                code: finalCode,
                templateId: 'uploaded',
                timestamp: Date.now()
            };
            
            setHistory(prev => {
                const newHistory = [newItem, ...prev];
                localStorage.setItem('gemini_ppt_history', JSON.stringify(newHistory));
                // Dispatch event to update sidebar
                window.dispatchEvent(new Event('ppt_history_update'));
                return newHistory;
            });
            return;
        }

        if (initialData?.type === 'ppt' && initialData.prompt) {
            setIsGenerating(true);
            try {
                const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
                const templateId = initialData.templateId || 'business';
                let prompt = '';
                let systemInstruction = "You are an expert web developer and presentation designer.";

                const commonJsLogic = `
   - JS 逻辑 (CRITICAL): 
     1. 监听 'message' 事件。
     2. 监听键盘 'keydown' 事件 (ArrowRight/Space=下一张, ArrowLeft=上一张)，以便单独打开HTML时也能演示。
     3. 如果 event.data === 'next'，切换到下一张。
     4. 如果 event.data === 'prev'，切换到上一张。
     5. 如果 event.data.type === 'goto'，切换到 event.data.index (0-based) 指定的幻灯片。
     6. 每次切换幻灯片后，必须执行: window.parent.postMessage({type: 'slideChange', index: activeIndex}, '*'); 
     7. 初始化时也发送一次 slideChange 消息。
                `;

                if (templateId === 'red_grey_project') {
                    prompt = `
【用户内容】
${initialData.prompt}

【风格系统提示词】
${RED_GREY_SUFFIX}

【HTML 输出要求】
请根据以上要求和风格指南，生成一个完整的HTML格式的PPT演示文稿（非图片）。要求：
1. 使用完整的HTML结构（包括<!DOCTYPE html>, <html>, <head>, <body>）
2. 内联所有CSS样式（使用<style>标签）
3. 严格遵循提供的视觉风格和配色方案（红+灰）
4. 创建一个高质量、专业的演示页面。幻灯片数量由内容深度和用户要求决定（1到N页，不限于5页），务必包含完整的叙事结构。
5. 确保页面自适应且美观。
6. 直接返回HTML代码，不要有任何其他解释文字。
7. 技术实现要求（必须包含）：
   - 使用 Tailwind CSS via CDN: <script src="https://cdn.tailwindcss.com"></script>
   - Body 设置 'overflow: hidden'
   - 幻灯片容器 class="slide"
   - CSS 逻辑: .slide { display: none; position: absolute; inset: 0; flex-direction: column; justify-content: center; align-items: center; padding: 3rem; transition: opacity 0.5s; opacity: 0; } .slide.active { display: flex; opacity: 1; z-index: 10; }
   ${commonJsLogic}
`;
                } else if (templateId === 'fintech') {
                    prompt = `
【用户内容】
${initialData.prompt}

【系统规范】
${FINTECH_SUFFIX}

【HTML 输出要求】
请根据以上要求和风格指南，生成一个完整的HTML格式的PPT演示文稿。
1. 幻灯片数量由内容深度决定 (1到N页)，务必包含完整的叙事结构。
2. 严格遵守 "1. 基础技术规范" 中的视口和缩放要求。
3. 包含 Tailwind CSS (<script src="https://cdn.tailwindcss.com"></script>)。
4. 幻灯片容器 class="slide"。
5. ${commonJsLogic}
6. 初始化第一张幻灯片为可见。
7. 直接返回HTML代码，不要有任何其他解释文字。
`;
                } else {
                    const templateConfig = {
                        business: "Professional, clean, corporate blue and slate colors.",
                        creative: "Artistic, dark purple/violet theme, modern typography.",
                        academic: "Structured, green and teal accents, serif headings.",
                        simple: "Minimalist, high whitespace, black and white."
                    };
                    const styleDesc = templateConfig[templateId as keyof typeof templateConfig] || "Professional";
                    
                    prompt = `
Generate a single-file HTML presentation about: "${initialData.prompt}".

Technical Requirements:
1. Use Tailwind CSS via CDN: <script src="https://cdn.tailwindcss.com"></script>
2. Use Google Fonts (Inter).
3. The body must have 'overflow: hidden'.
4. Slides must be <div class="slide"> elements.
5. CSS Logic:
   - .slide { display: none; position: absolute; inset: 0; flex-direction: column; justify-content: center; align-items: center; padding: 3rem; transition: opacity 0.5s; opacity: 0; }
   - .slide.active { display: flex; opacity: 1; z-index: 10; }
6. ${commonJsLogic}
   - Ensure the logic works for any number of slides (1 to N).

Design Requirements:
- Style: ${templateId} (${styleDesc}).
- Determine the appropriate number of slides (1 to N) based on the user's prompt and content depth. Do not strictly limit to 5 unless implied by the content.
- Use beautiful gradients and modern card layouts typical of high-end tech presentations.
- Ensure text contrast is high.

Output:
Return ONLY the raw HTML code. Do not include markdown backticks.
`;
                }

                const response = await ai.models.generateContent({
                    model: 'gemini-3-pro-preview',
                    contents: prompt,
                    config: { systemInstruction: systemInstruction }
                });

                let text = response.text || '';
                if (text.startsWith('```html')) text = text.slice(7);
                if (text.startsWith('```')) text = text.slice(3);
                if (text.endsWith('```')) text = text.slice(0, -3);
                
                const finalCode = text.trim();
                setCodeContent(finalCode);
                setCurrentSlide(1);

                const newItem: PPTHistoryItem = {
                    id: Date.now().toString(),
                    title: initialData.prompt || 'Untitled Presentation',
                    code: finalCode,
                    templateId: templateId,
                    timestamp: Date.now()
                };
                
                setHistory(prev => {
                    const newHistory = [newItem, ...prev];
                    localStorage.setItem('gemini_ppt_history', JSON.stringify(newHistory));
                    // Dispatch event to update sidebar
                    window.dispatchEvent(new Event('ppt_history_update'));
                    return newHistory;
                });

            } catch (error) {
                console.error("Generation error:", error);
                setCodeContent(`<div class="flex items-center justify-center h-screen text-red-500">Failed to generate presentation. Please check your API key.</div>`);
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
            } else if (e.data && e.data.type === 'goto') {
                if (e.data.index >= 0 && e.data.index < slides.length) {
                    activeIndex = e.data.index;
                    updateSlide();
                }
            }
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowRight' || e.key === ' ') {
                 if (activeIndex < slides.length - 1) activeIndex++;
                 updateSlide();
            } else if (e.key === 'ArrowLeft') {
                 if (activeIndex > 0) activeIndex--;
                 updateSlide();
            }
        });
        // Init
        updateSlide();
    </script>
</body>`);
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
        const parser = new DOMParser();
        const doc = parser.parseFromString(codeContent, 'text/html');
        const slides = doc.querySelectorAll('.slide');
        const targetIndex = currentSlide - 1;
        const targetSlide = slides[targetIndex];

        if (!targetSlide) {
            console.error("Target slide not found", targetIndex);
            setIsRegeneratingSlide(false);
            return;
        }

        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        
        const instruction = regeneratePrompt.trim() 
            ? `USER SPECIFIC REQUEST: "${regeneratePrompt}".\nStrictly follow this request to modify the slide.` 
            : `Improve the layout, typography, and visual hierarchy to make it look more professional and polished. Keep the content mostly the same but improve the presentation.`;

        const prompt = `
        You are an expert presentation designer.
        I will provide the HTML code for a single slide from a presentation.
        Your task is to REGENERATE this specific slide.
        
        The slide content is:
        ${targetSlide.outerHTML}

        INSTRUCTIONS:
        ${instruction}

        IMPORTANT:
        1. Return ONLY the replacement HTML <div> element for this slide.
        2. Do NOT wrap it in markdown block quotes.
        3. Ensure it has the class "slide" (and "active" if it was active).
        4. Do not return full HTML document, just the specific div.
        5. Use Tailwind CSS classes.
        `;

        const response = await ai.models.generateContent({
             model: 'gemini-3-pro-preview',
             contents: prompt
        });
        
        let newSlideHtml = response.text || '';
        if (newSlideHtml.startsWith('```html')) newSlideHtml = newSlideHtml.slice(7);
        if (newSlideHtml.startsWith('```')) newSlideHtml = newSlideHtml.slice(3);
        if (newSlideHtml.endsWith('```')) newSlideHtml = newSlideHtml.slice(0, -3);

        const tempContainer = doc.createElement('div');
        tempContainer.innerHTML = newSlideHtml;
        const newElement = tempContainer.firstElementChild;

        if (newElement) {
            if (targetSlide.classList.contains('active')) {
                newElement.classList.add('active');
            }
            targetSlide.replaceWith(newElement);
            
            const newFullHtml = doc.documentElement.outerHTML;
            setCodeContent(newFullHtml);
            setRegeneratePrompt('');
            
            setTimeout(() => {
                if (iframeRef.current && iframeRef.current.contentWindow) {
                     iframeRef.current.contentWindow.postMessage({type: 'goto', index: targetIndex}, '*');
                }
            }, 500);
        }

    } catch (e) {
        console.error("Failed to regenerate slide", e);
    } finally {
        setIsRegeneratingSlide(false);
    }
  };
  
  const handleLoadHistoryItem = (item: PPTHistoryItem) => {
      setCodeContent(item.code);
      setDocTitle(item.title);
      setIsPPTMode(true);
      setCurrentSlide(1);
      setShowHistory(false);
      setActiveTab('preview');
  };

  const handleDeleteHistoryItem = (e: React.MouseEvent, id: string) => {
      e.stopPropagation();
      setHistory(prev => {
          const newHistory = prev.filter(item => item.id !== id);
          localStorage.setItem('gemini_ppt_history', JSON.stringify(newHistory));
          // Dispatch event to update sidebar
          window.dispatchEvent(new Event('ppt_history_update'));
          return newHistory;
      });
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
                    可乐
                 </button>

                 {/* User Menu Dropdown */}
                 {showUserMenu && (
                     <div className="absolute right-0 top-full mt-2 w-[350px] bg-[#e9eef6] rounded-[28px] shadow-lg overflow-hidden border border-[#c7c7c7] flex flex-col z-50 animate-in fade-in zoom-in-95 duration-200 origin-top-right text-[#1f1f1f]">
                        <div className="p-4 flex flex-col items-center">
                            <div className="relative mb-2">
                                <div className="w-16 h-16 rounded-full bg-[#1a73e8] text-white flex items-center justify-center text-2xl relative z-10">
                                    可乐
                                </div>
                            </div>
                            <div className="font-medium text-[16px]">可乐</div>
                            <div className="text-[14px] text-[#444746]">user@example.com</div>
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
                                              {new Date(item.timestamp).toLocaleDateString()}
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