import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { HomeView } from './components/HomeView';
import { CanvasView } from './components/CanvasView';
import { LoginView } from './components/LoginView';
import { PointsView } from './components/PointsView';
import { ViewState, CanvasInitData, UserProfile } from '../../shared/types';
import { Menu } from 'lucide-react';
import { apiFetch, getApiBaseUrl } from './services/api';

export default function App() {
  const [currentView, setCurrentView] = useState<ViewState>('home');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [canvasData, setCanvasData] = useState<CanvasInitData | undefined>(undefined);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const profile = await apiFetch('/me');
        setUser(profile as UserProfile);
      } catch {
        setUser(null);
      } finally {
        setIsAuthLoading(false);
      }
    };

    loadUser();
  }, []);

  const handleLogout = async () => {
    try {
      await apiFetch('/auth/logout', { method: 'POST' });
    } finally {
      setUser(null);
      setCurrentView('home');
      setCanvasData(undefined);
    }
  };

  const handleNavigateToCanvas = (data?: CanvasInitData) => {
    setCanvasData(data);
    setCurrentView('canvas');
  };

  if (isAuthLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-[#f0f4f9] text-[#444746] font-sans">
        正在加载账户信息...
      </div>
    );
  }

  if (!user) {
    return <LoginView loginUrl={`${getApiBaseUrl()}/auth/google/start`} />;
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
            onNavigatePoints={() => setCurrentView('points')}
            onLogout={handleLogout}
            user={user}
          />
        ) : currentView === 'canvas' ? (
          <CanvasView
            toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
            isSidebarOpen={isSidebarOpen}
            onLogout={handleLogout}
            onNavigatePoints={() => setCurrentView('points')}
            user={user}
            initialData={canvasData}
          />
        ) : (
          <PointsView />
        )}
      </div>
    </div>
  );
}
