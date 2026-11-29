import React, { useState, useRef, useEffect } from 'react';
import {
  Bell,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  ShieldCheck,
  User,
  X,
  CheckCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AppPage, UserRole } from '../types';

export const Navbar: React.FC = () => {
  const {
    currentPage,
    navigate,
    currentUser,
    openAuthModal,
    logout,
    loginAsDemoRole,
    userNotifications,
    unreadNotificationsCount,
    unreadMessagesCount,
    markNotificationRead,
    markAllNotificationsRead,
  } = useApp();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const profileRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileMenuOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navItems: { label: string; page: AppPage }[] = [
    { label: 'Home', page: 'home' },
    { label: 'Explore Food', page: 'explore' },
    { label: 'Donate Food', page: 'donate' },
    { label: 'How It Works', page: 'how-it-works' },
    { label: 'Community Impact', page: 'impact' },
  ];

  const handleNavClick = (page: AppPage) => {
    if (page === 'how-it-works') {
      if (currentPage !== 'home') {
        navigate('home');
        setTimeout(() => {
          document.getElementById('how-it-works-section')?.scrollIntoView({ behavior: 'smooth' });
        }, 120);
      } else {
        document.getElementById('how-it-works-section')?.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      navigate(page);
    }
    setMobileOpen(false);
  };

  const roleLabels: Record<UserRole, string> = {
    donor: 'Donor',
    recipient: 'Recipient',
    volunteer: 'NGO / Volunteer',
    admin: 'Admin',
  };

  return (
    <header className="sticky top-0 z-50 bg-[#FAF8F2]/95 backdrop-blur-md border-b border-[#E6E2D6]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6 lg:gap-8">
        {/* Zone 1: Brand Wordmark */}
        <button
          onClick={() => navigate('home')}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#215C45] rounded-lg py-1"
        >
          <span className="w-8 h-8 rounded-lg bg-[#215C45] text-[#C9E66B] flex items-center justify-center shrink-0">
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="8" />
              <path d="M12 8c2.2 0 4 1.8 4 4-2.2 0-4-1.8-4-4Z" fill="currentColor" stroke="none" />
              <path d="M8.5 14.5c1.5 1 4.5 1 7 0" strokeLinecap="round" />
            </svg>
          </span>
          <span className="font-display text-lg font-bold tracking-tight text-[#16241E]">
            Last Plate
          </span>
        </button>

        {/* Zone 2: Primary Navigation Links */}
        <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#52635B]">
          {navItems.map((item) => {
            const isActive =
              item.page === currentPage ||
              (item.page === 'home' && currentPage === 'how-it-works');
            return (
              <button
                key={item.page}
                onClick={() => handleNavClick(item.page)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#16241E] ${
                  isActive ? 'text-[#215C45] font-semibold' : ''
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute left-0 right-0 -bottom-0.5 h-0.5 bg-[#215C45] rounded-full" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Right Action / Profile Menu */}
        <div className="flex items-center gap-3 shrink-0">
          {!currentUser ? (
            <button
              onClick={openAuthModal}
              className="px-4 py-2 text-sm font-semibold rounded-lg bg-[#215C45] text-white hover:bg-[#184433] transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              Login / Sign Up
            </button>
          ) : (
            <div className="flex items-center gap-2">
              {/* Notification Bell */}
              <div className="relative" ref={notifRef}>
                <button
                  onClick={() => {
                    setNotifOpen((v) => !v);
                    setProfileMenuOpen(false);
                  }}
                  aria-label="Open notifications"
                  className="relative p-2 rounded-lg text-[#52635B] hover:text-[#16241E] hover:bg-[#EFECE3] transition-colors"
                >
                  <Bell className="w-5 h-5" />
                  {unreadNotificationsCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#D96B38] text-white text-[11px] font-semibold flex items-center justify-center tabular-nums">
                      {unreadNotificationsCount}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-[#E6E2D6] rounded-xl shadow-xl overflow-hidden z-50">
                    <div className="flex items-center justify-between px-4 py-3 border-b border-[#E6E2D6]">
                      <span className="text-sm font-semibold text-[#16241E]">
                        Notifications ({unreadNotificationsCount} unread)
                      </span>
                      <button
                        onClick={markAllNotificationsRead}
                        className="text-xs font-medium text-[#215C45] hover:underline flex items-center gap-1"
                      >
                        <CheckCheck className="w-3.5 h-3.5" />
                        Mark all read
                      </button>
                    </div>
                    <div className="max-h-80 overflow-y-auto divide-y divide-[#E6E2D6]">
                      {userNotifications.length === 0 ? (
                        <p className="p-6 text-center text-sm text-[#52635B]">
                          You are all caught up.
                        </p>
                      ) : (
                        userNotifications.slice(0, 6).map((n) => (
                          <button
                            key={n.id}
                            onClick={() => {
                              markNotificationRead(n.id);
                              setNotifOpen(false);
                              if (n.actionPage) {
                                navigate(n.actionPage, { tab: n.actionTab });
                              }
                            }}
                            className={`w-full text-left px-4 py-3 hover:bg-[#FAF8F2] transition-colors ${
                              !n.read ? 'bg-[#C9E66B]/15' : 'bg-white'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <p className="text-xs font-semibold text-[#16241E]">{n.title}</p>
                              {!n.read && (
                                <span className="text-[11px] font-medium text-[#215C45] shrink-0">
                                  New
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-[#52635B] mt-0.5 line-clamp-2">{n.body}</p>
                          </button>
                        ))
                      )}
                    </div>
                    <div className="px-4 py-2.5 bg-[#FAF8F2] border-t border-[#E6E2D6] flex justify-between items-center">
                      <button
                        onClick={() => {
                          setNotifOpen(false);
                          navigate('dashboard', { tab: 'notifications' });
                        }}
                        className="text-xs font-semibold text-[#215C45] hover:underline"
                      >
                        Open Notification Center
                      </button>
                      <button
                        onClick={() => {
                          setNotifOpen(false);
                          navigate('food-safety');
                        }}
                        className="text-xs text-[#52635B] hover:text-[#16241E]"
                      >
                        Food Safety
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Profile Menu Button */}
              <div className="relative" ref={profileRef}>
                <button
                  onClick={() => {
                    setProfileMenuOpen((v) => !v);
                    setNotifOpen(false);
                  }}
                  className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-lg bg-white border border-[#E6E2D6] hover:border-[#215C45]/40 transition-colors whitespace-nowrap shrink-0"
                >
                  <span className="w-7 h-7 rounded-md bg-[#215C45] text-[#C9E66B] text-xs font-bold flex items-center justify-center">
                    {currentUser.avatarInitials}
                  </span>
                  <span className="hidden sm:block text-sm font-medium text-[#16241E] max-w-[120px] truncate">
                    {currentUser.name.split(' ')[0]}
                  </span>
                  <ChevronDown className="w-4 h-4 text-[#52635B]" />
                </button>

                {profileMenuOpen && (
                  <div className="absolute right-0 mt-2 w-64 bg-white border border-[#E6E2D6] rounded-xl shadow-xl overflow-hidden z-50">
                    <div className="px-4 py-3 border-b border-[#E6E2D6] bg-[#FAF8F2]">
                      <p className="text-sm font-semibold text-[#16241E] truncate">
                        {currentUser.name}
                      </p>
                      <p className="text-xs text-[#52635B]">
                        {roleLabels[currentUser.role]} · {currentUser.location}
                      </p>
                    </div>

                    <div className="p-1.5 space-y-0.5">
                      <button
                        onClick={() => {
                          setProfileMenuOpen(false);
                          navigate('dashboard', { tab: 'overview' });
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-[#16241E] hover:bg-[#FAF8F2] rounded-lg transition-colors"
                      >
                        <LayoutDashboard className="w-4 h-4 text-[#215C45]" />
                        Dashboard
                      </button>
                      <button
                        onClick={() => {
                          setProfileMenuOpen(false);
                          navigate('messages');
                        }}
                        className="w-full flex items-center justify-between px-3 py-2 text-sm text-[#16241E] hover:bg-[#FAF8F2] rounded-lg transition-colors"
                      >
                        <span className="flex items-center gap-2.5">
                          <MessageSquare className="w-4 h-4 text-[#215C45]" />
                          Messages
                        </span>
                        {unreadMessagesCount > 0 && (
                          <span className="text-xs font-semibold text-[#D96B38] tabular-nums">
                            {unreadMessagesCount}
                          </span>
                        )}
                      </button>
                      <button
                        onClick={() => {
                          setProfileMenuOpen(false);
                          navigate('profile');
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-[#16241E] hover:bg-[#FAF8F2] rounded-lg transition-colors"
                      >
                        <User className="w-4 h-4 text-[#215C45]" />
                        Profile Settings
                      </button>
                      <button
                        onClick={() => {
                          setProfileMenuOpen(false);
                          navigate('food-safety');
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-[#16241E] hover:bg-[#FAF8F2] rounded-lg transition-colors"
                      >
                        <ShieldCheck className="w-4 h-4 text-[#215C45]" />
                        Food Safety Guidelines
                      </button>
                    </div>

                    <div className="px-3 py-2 border-t border-[#E6E2D6] bg-[#FAF8F2]">
                      <p className="text-[11px] font-medium text-[#52635B] mb-1.5">
                        Switch Demo Role
                      </p>
                      <div className="grid grid-cols-2 gap-1.5">
                        {(['donor', 'recipient', 'volunteer', 'admin'] as UserRole[]).map((r) => (
                          <button
                            key={r}
                            onClick={() => {
                              loginAsDemoRole(r);
                              setProfileMenuOpen(false);
                            }}
                            className={`px-2 py-1 text-xs font-medium rounded-md border transition-colors ${
                              currentUser.role === r
                                ? 'bg-[#215C45] text-white border-[#215C45]'
                                : 'bg-white text-[#52635B] border-[#E6E2D6] hover:text-[#16241E]'
                            }`}
                          >
                            {r === 'volunteer' ? 'NGO' : r.charAt(0).toUpperCase() + r.slice(1)}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="p-1.5 border-t border-[#E6E2D6]">
                      <button
                        onClick={() => {
                          setProfileMenuOpen(false);
                          logout();
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="lg:hidden p-2 rounded-lg text-[#16241E] hover:bg-[#EFECE3] transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-white border-t border-[#E6E2D6] px-4 py-4 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.page}
              onClick={() => handleNavClick(item.page)}
              className={`block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium ${
                currentPage === item.page
                  ? 'bg-[#215C45] text-white'
                  : 'text-[#16241E] hover:bg-[#FAF8F2]'
              }`}
            >
              {item.label}
            </button>
          ))}
          <button
            onClick={() => handleNavClick('food-safety')}
            className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#16241E] hover:bg-[#FAF8F2]"
          >
            Food Safety
          </button>
          {currentUser && (
            <button
              onClick={() => handleNavClick('dashboard')}
              className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#215C45] bg-[#C9E66B]/25"
            >
              Open Dashboard
            </button>
          )}
        </div>
      )}
    </header>
  );
};
