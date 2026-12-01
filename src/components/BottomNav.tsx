import React from 'react';
import { Home, LayoutGrid, MessageSquare, Plus, User } from 'lucide-react';
import { ScreenId } from '../types/market';

interface BottomNavProps {
  activeScreen: ScreenId;
  onNavigate: (screen: ScreenId) => void;
  unreadChatCount?: number;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeScreen,
  onNavigate,
  unreadChatCount = 0,
}) => {
  const isHome = activeScreen === 'home';
  const isDept = activeScreen === 'departments';
  const isChat = activeScreen === 'chat';
  const isProfile = activeScreen === 'profile';

  return (
    <nav
      aria-label="주요 메뉴"
      className="sticky bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#E5E9F2] px-2 pb-2 pt-1.5"
    >
      <div className="grid grid-cols-5 items-end">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer"
        >
          <Home
            className={`w-[22px] h-[22px] ${
              isHome ? 'text-[#4B3CE8] fill-[#4B3CE8]/15' : 'text-[#64748B]'
            }`}
          />
          <span
            className={`text-[11px] whitespace-nowrap ${
              isHome ? 'font-bold text-[#4B3CE8]' : 'font-medium text-[#64748B]'
            }`}
          >
            홈
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('departments')}
          className="min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer"
        >
          <LayoutGrid
            className={`w-[22px] h-[22px] ${
              isDept ? 'text-[#4B3CE8] fill-[#4B3CE8]/15' : 'text-[#64748B]'
            }`}
          />
          <span
            className={`text-[11px] whitespace-nowrap ${
              isDept ? 'font-bold text-[#4B3CE8]' : 'font-medium text-[#64748B]'
            }`}
          >
            학과별탐색
          </span>
        </button>

        <div className="flex flex-col items-center justify-end -mt-6">
          <button
            type="button"
            onClick={() => onNavigate('enroll')}
            aria-label="물품등록"
            className="w-12 h-12 rounded-full bg-[#FF5A36] hover:bg-[#EA4B28] active:scale-95 text-white flex items-center justify-center shadow-[0_6px_16px_rgba(255,90,54,0.38)] transition-all cursor-pointer"
          >
            <Plus className="w-6 h-6 stroke-[2.5]" />
          </button>
          <span className="text-[11px] font-semibold text-[#FF5A36] mt-1 whitespace-nowrap">
            물품등록
          </span>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('chat')}
          className="relative min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer"
        >
          <div className="relative">
            <MessageSquare
              className={`w-[22px] h-[22px] ${
                isChat ? 'text-[#4B3CE8] fill-[#4B3CE8]/15' : 'text-[#64748B]'
              }`}
            />
            {unreadChatCount > 0 && (
              <span className="absolute -top-1 -right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-[#FF5A36] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                {unreadChatCount}
              </span>
            )}
          </div>
          <span
            className={`text-[11px] whitespace-nowrap ${
              isChat ? 'font-bold text-[#4B3CE8]' : 'font-medium text-[#64748B]'
            }`}
          >
            캠퍼스채팅
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('profile')}
          className="min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer"
        >
          <User
            className={`w-[22px] h-[22px] ${
              isProfile ? 'text-[#4B3CE8] fill-[#4B3CE8]/15' : 'text-[#64748B]'
            }`}
          />
          <span
            className={`text-[11px] whitespace-nowrap ${
              isProfile ? 'font-bold text-[#4B3CE8]' : 'font-medium text-[#64748B]'
            }`}
          >
            내프로필
          </span>
        </button>
      </div>
    </nav>
  );
};
