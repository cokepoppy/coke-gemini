export type ViewState = 'home' | 'canvas' | 'points';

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

export interface PointsBalance {
  userId: string;
  balance: number;
  updatedAt: string;
}

export interface PointsTransaction {
  id: string;
  userId: string;
  delta: number;
  reason: string;
  referenceType?: string | null;
  referenceId?: string | null;
  createdAt: string;
}

export interface PointsPackage {
  id: string;
  name: string;
  points: number;
  priceCents: number;
  currency: string;
}

export interface PointsPurchaseResponse {
  purchaseId: string;
  checkoutUrl: string;
}
