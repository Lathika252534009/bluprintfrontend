import React from 'react';
import {
  Bookmark,
  Bot,
  CalendarClock,
  Camera,
  FileSearch,
  FolderKanban,
  Layers,
  LayoutDashboard,
  MessageSquare,
  Settings,
  Sparkles,
  User,
} from 'lucide-react';

export interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  end?: boolean;
}

export const PRIMARY_NAV: NavItem[] = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/scan', label: 'Syllabus Scanner', icon: Camera },
  { to: '/analyze', label: 'Past Papers', icon: FileSearch },
  { to: '/blueprint/generate', label: 'Generate Blueprint', icon: Sparkles },
  { to: '/blueprints', label: 'My Blueprints', icon: FolderKanban },
  { to: '/ml-insights', label: 'ML Bridge', icon: Bot },
];

export const COMMUNITY_NAV: NavItem[] = [
  { to: '/forum', label: 'Forum', icon: MessageSquare },
  { to: '/splan', label: 'Study Plan', icon: CalendarClock },
  { to: '/saved', label: 'Saved Library', icon: Bookmark },
];

export const ACCOUNT_NAV: NavItem[] = [
  { to: '/profile', label: 'Profile', icon: User },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export const MOBILE_BOTTOM_NAV: NavItem[] = [
  { to: '/dashboard', label: 'Blueprint', icon: Layers, end: true },
  { to: '/forum', label: 'Forum', icon: MessageSquare },
  { to: '/splan', label: 'S.Plan', icon: CalendarClock },
  { to: '/saved', label: 'Saved', icon: Bookmark },
  { to: '/profile', label: 'Profile', icon: User },
];
