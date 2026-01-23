export type ViewState = 'home' | 'canvas';

export interface ChatHistoryItem {
  id: string;
  title: string;
  time?: string;
}

export interface ModelOption {
  id: string;
  name: string;
  description: string;
  isNew?: boolean;
}

export interface CanvasInitData {
    type: 'default' | 'ppt';
    prompt?: string;
    templateId?: string;
    htmlContent?: string;
}

export interface UserProfile {
  id: string;
  email: string;
  displayName: string;
  avatarUrl?: string | null;
}
