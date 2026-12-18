import { useState, type ReactNode } from 'react';
import {
  BarChart3,
  BookOpen,
  Bot,
  CalendarDays,
  CheckSquare,
  ClipboardCheck,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import type { NavPage } from '../../types/isl';
import { Avatar } from '../Avatar';

export interface NavItem {
  id: NavPage;
  label: string;
  icon: typeof LayoutDashboard;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'my-classes', label: 'My Classes', icon: CalendarDays },
  { id: 'courses', label: 'Courses', icon: BookOpen },
  { id: 'assignments', label: 'Assignments', icon: ClipboardCheck },
  { id: 'quizzes', label: 'Quizzes', icon: CheckSquare },
  { id: 'ai-tutor', label: 'AI Tutor', icon: Bot },
  { id: 'my-progress', label: 'My Progress', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

interface AppShellProps {
  activePage: NavPage;
  onNavigate: (page: NavPage) => void;
  children: ReactNode;
}

export function AppShell({ activePage, onNavigate, children }: AppShellProps) {
  const { profile, user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const displayName =
    profile?.fullName || user?.displayName || user?.email?.split('@')[0] || 'Student';
  const currentTitle =
    NAV_ITEMS.find((item) => item.id === activePage)?.label ?? 'Dashboard';

  const handleSelectPage = (page: NavPage) => {
    onNavigate(page);
    setMobileMenuOpen(false);
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF9FC] flex">
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-white border-r border-[#EAE6F3] z-20">
        <div className="h-16 px-6 flex items-center gap-3 border-b border-[#EAE6F3]">
          <div className="w-9 h-9 rounded-xl bg-[#6D28D9] text-white flex items-center justify-center shrink-0">
            <GraduationCap className="w-5 h-5" aria-hidden="true" />
          </div>
          <span className="text-lg font-bold tracking-tight text-[#1E1B2E] whitespace-nowrap shrink-0">
            ISL Pathway
          </span>
        </div>

        <nav aria-label="Main navigation" className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => handleSelectPage(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap shrink-0 min-h-[42px] ${
                  isActive
                    ? 'bg-[#EDE9FE] text-[#5B21B6]'
                    : 'text-[#5B5470] hover:bg-[#F5F3FA] hover:text-[#1E1B2E]'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? 'text-[#6D28D9]' : 'text-[#7C7494]'
                  }`}
                  aria-hidden="true"
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#EAE6F3] space-y-3">
          <button
            type="button"
            onClick={() => handleSelectPage('settings')}
            className="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-[#F5F3FA] transition-colors text-left"
          >
            <Avatar name={displayName} color={profile?.avatarColor ?? 'violet'} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-[#1E1B2E] truncate">
                {displayName}
              </p>
              <p className="text-xs text-[#5B5470] truncate">
                {profile?.learningTrack ?? 'Beginner Foundations'}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl border border-[#EAE6F3] text-xs font-medium text-[#5B5470] hover:text-[#1E1B2E] hover:bg-[#F5F3FA] transition-colors min-h-[38px] whitespace-nowrap shrink-0"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{loggingOut ? 'Signing out...' : 'Sign Out'}</span>
          </button>
        </div>
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div
            className="fixed inset-0 bg-[#1E1B2E]/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] bg-white h-full flex flex-col border-r border-[#EAE6F3] z-50">
            <div className="h-16 px-5 flex items-center justify-between border-b border-[#EAE6F3]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-[#6D28D9] text-white flex items-center justify-center">
                  <GraduationCap className="w-4 h-4" aria-hidden="true" />
                </div>
                <span className="text-base font-bold text-[#1E1B2E] whitespace-nowrap shrink-0">
                  ISL Pathway
                </span>
              </div>
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded-lg text-[#5B5470] hover:bg-[#F5F3FA] min-w-[44px] min-h-[44px] flex items-center justify-center"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <nav aria-label="Mobile navigation links" className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => handleSelectPage(item.id)}
                    className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-medium transition-colors whitespace-nowrap shrink-0 min-h-[44px] ${
                      isActive
                        ? 'bg-[#EDE9FE] text-[#5B21B6]'
                        : 'text-[#5B5470] hover:bg-[#F5F3FA] hover:text-[#1E1B2E]'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? 'text-[#6D28D9]' : 'text-[#7C7494]'
                      }`}
                      aria-hidden="true"
                    />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="p-4 border-t border-[#EAE6F3]">
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#EAE6F3] text-sm font-medium text-[#5B5470] hover:text-[#1E1B2E] min-h-[44px] whitespace-nowrap shrink-0"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                <span>{loggingOut ? 'Signing out...' : 'Sign Out'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="sticky top-0 z-10 h-16 bg-white/95 backdrop-blur-sm border-b border-[#EAE6F3] px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-1 rounded-xl text-[#5B5470] hover:bg-[#F5F3FA] min-w-[44px] min-h-[44px] flex items-center justify-center shrink-0"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
            <h1 className="text-lg sm:text-xl font-semibold text-[#1E1B2E] truncate">
              {currentTitle}
            </h1>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleSelectPage('settings')}
              aria-label={`Open profile settings for ${displayName}`}
              className="flex items-center gap-2.5 py-1.5 px-2.5 rounded-xl hover:bg-[#F5F3FA] transition-colors min-h-[40px]"
            >
              <Avatar name={displayName} color={profile?.avatarColor ?? 'violet'} size="sm" />
              <span className="hidden sm:inline text-sm font-medium text-[#1E1B2E] max-w-[160px] truncate">
                {displayName}
              </span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-[1200px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
