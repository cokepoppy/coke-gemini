import React, { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { HomeView } from './components/HomeView';
import { CanvasView } from './components/CanvasView';
import { LoginView } from './components/LoginView';
import { ViewState, CanvasInitData } from './types';
import { Menu } from 'lucide-react';

export default function App() {
  const [currentView, setCurrentView] = useState<ViewState>('home');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [canvasData, setCanvasData] = useState<CanvasInitData | undefined>(undefined);

  const handleLogout = () => {
      setIsLoggedIn(false);
      // Optional: Reset view state if needed
      setCurrentView('home');
      setCanvasData(undefined);
  };

  const handleNavigateToCanvas = (data?: CanvasInitData) => {
      setCanvasData(data);
      setCurrentView('canvas');
  };

  if (!isLoggedIn) {
    return <LoginView onLogin={() => setIsLoggedIn(true)} />;
  }

  return (
    <div className="flex h-screen w-full bg-[#f0f4f9] text-[#1f1f1f] overflow-hidden font-sans">
      {/* Sidebar - Collapsible */}
      <div 
        className={`transition-all duration-300 ease-in-out h-full flex-shrink-0 ${
          isSidebarOpen ? 'w-[280px]' : 'w-0'
        } overflow-hidden bg-[#f0f4f9]`}
      >
        <Sidebar 
          onNavigate={(view, data) => {
              if (view === 'canvas' && data) {
                  handleNavigateToCanvas(data);
              } else {
                  setCurrentView(view);
                  if (view === 'home') setCanvasData(undefined);
              }
          }} 
          currentView={currentView}
          isCollapsed={!isSidebarOpen}
          toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
        />
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-full relative min-w-0 bg-[#f0f4f9]">
        
        {/* Mobile/Toggle Header (Visible when needed or part of top bar) */}
        <div className="absolute top-5 left-4 z-50">
             {!isSidebarOpen && (
                <button 
                onClick={() => setIsSidebarOpen(true)}
                className="p-2.5 hover:bg-[#e1e5ea] rounded-full transition-colors"
                >
                <Menu className="w-5 h-5 text-[#444746]" />
                </button>
             )}
        </div>

        {/* Dynamic View Render */}
        {currentView === 'home' ? (
           <HomeView 
             toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} 
             isSidebarOpen={isSidebarOpen}
             onNavigate={handleNavigateToCanvas}
             onLogout={handleLogout}
           />
        ) : (
           <CanvasView 
             toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
             isSidebarOpen={isSidebarOpen}
             onLogout={handleLogout}
             initialData={canvasData}
           />
        )}
      </div>
    </div>
  );
}