import React, { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  ChevronDown,
  Clock,
  GraduationCap,
  Heart,
  HeartHandshake,
  MapPin,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import {
  CAMPUS_LOCATIONS,
  extractShortDeptTag,
  formatPriceKrw,
  formatRelativeTime,
  INHATC_DEPARTMENTS,
  LIVE_TRADE_TICKERS,
  MARKET_CATEGORIES,
} from '../data/seedData';
import { Listing } from '../types/market';
import { SmartImage } from './SmartImage';

interface HomeMarketplaceScreenProps {
  mode: 'home' | 'departments';
  listings: Listing[];
  likedIds: string[];
  onToggleLike: (listing: Listing) => void;
  onSelectListing: (listing: Listing) => void;
  onOpenEnroll: () => void;
}

export const HomeMarketplaceScreen: React.FC<HomeMarketplaceScreenProps> = ({
  mode,
  listings,
  likedIds,
  onToggleLike,
  onSelectListing,
  onOpenEnroll,
}) => {
  const [selectedLocation, setSelectedLocation] = useState<string>(CAMPUS_LOCATIONS[0]);
  const [showLocationMenu, setShowLocationMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('전체');
  const [selectedDepartment, setSelectedDepartment] = useState<string>('전체');
  const [tickerIndex, setTickerIndex] = useState(0);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setTickerIndex((prev) => (prev + 1) % LIVE_TRADE_TICKERS.length);
    }, 4500);
    return () => window.clearInterval(interval);
  }, []);

  const departmentCounts = useMemo(() => {
    const map: Record<string, number> = {};
    listings.forEach((item) => {
      map[item.department] = (map[item.department] || 0) + 1;
    });
    return map;
  }, [listings]);

  const filteredListings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return listings.filter((item) => {
      if (mode === 'home') {
        if (selectedCategory === '무료 나눔' && !item.is_free_share) return false;
        if (
          selectedCategory !== '전체' &&
          selectedCategory !== '무료 나눔' &&
          item.category !== selectedCategory
        ) {
          return false;
        }
      } else if (selectedDepartment !== '전체' && item.department !== selectedDepartment) {
        return false;
      }

      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.department.toLowerCase().includes(q) ||
        (item.course_tag || '').toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.campus_zone.toLowerCase().includes(q)
      );
    });
  }, [listings, mode, selectedCategory, selectedDepartment, searchQuery]);

  const popularCourseTags = useMemo(() => {
    const tags = listings
      .map((l) => l.course_tag)
      .filter((t): t is string => Boolean(t && t.trim()));
    return Array.from(new Set(tags)).slice(0, 6);
  }, [listings]);

  return (
    <div className="flex-1 bg-[#F7F9FF] pb-6">
      {/* Top Location & Notification Header */}
      <header className="sticky top-0 z-20 bg-[#F7F9FF]/95 backdrop-blur-md px-4 pt-3 pb-2.5">
        <div className="flex items-center justify-between gap-2 mb-3 relative">
          <button
            type="button"
            onClick={() => setShowLocationMenu((prev) => !prev)}
            className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-[#EEF2FF] hover:bg-[#E4E9FF] text-[#4B3CE8] text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <MapPin className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate max-w-[210px]">{selectedLocation}</span>
            <ChevronDown className="w-3.5 h-3.5 shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => setShowNotifications(true)}
            aria-label="캠퍼스 알림"
            className="relative w-10 h-10 rounded-full bg-white border border-[#E5E9F2] flex items-center justify-center text-[#1E293B] shadow-xs cursor-pointer"
          >
            <Bell className="w-[18px] h-[18px]" />
            <span className="absolute top-2 right-2.5 w-2 h-2 rounded-full bg-[#FF5A36]" />
          </button>

          {showLocationMenu && (
            <div className="absolute top-12 left-0 w-64 bg-white rounded-2xl shadow-xl border border-[#E5E9F2] py-1.5 z-30">
              {CAMPUS_LOCATIONS.map((loc) => (
                <button
                  key={loc}
                  type="button"
                  onClick={() => {
                    setSelectedLocation(loc);
                    setShowLocationMenu(false);
                  }}
                  className={`w-full text-left px-4 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                    selectedLocation === loc
                      ? 'bg-[#EEF2FF] text-[#4B3CE8] font-bold'
                      : 'text-[#334155] hover:bg-[#F8FAFC]'
                  }`}
                >
                  {loc}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="실습 장비, 공구, 전공서적, 학과 돕바 검색"
            className="w-full h-11 pl-10 pr-9 rounded-2xl bg-white border border-[#E6EAF4] text-[13px] font-medium text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#4B3CE8] shadow-[0_2px_8px_rgba(15,23,42,0.03)]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="검색어 지우기"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-[#F1F5F9] text-[#64748B] flex items-center justify-center cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </header>

      <div className="px-4 space-y-3.5">
        {mode === 'home' ? (
          <>
            {/* Live Trade Ticker */}
            <div className="rounded-2xl bg-[#EEF2FF] px-3.5 py-2.5 flex items-center gap-2.5">
              <span className="w-2 h-2 rounded-full bg-[#4B3CE8] shrink-0" />
              <p className="text-[12px] leading-snug font-semibold text-[#312E81]">
                {LIVE_TRADE_TICKERS[tickerIndex]}
              </p>
            </div>

            {/* Category Filter Chips */}
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
              {MARKET_CATEGORIES.map((category) => {
                const active = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    className={`min-h-[36px] px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                      active
                        ? 'bg-[#4B3CE8] text-white shadow-[0_4px_12px_rgba(75,60,232,0.28)]'
                        : 'bg-white text-[#475569] border border-[#E5E9F2] hover:border-[#CBD5E1]'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>

            {/* Campus Hand-me-down Campaign Card */}
            <button
              type="button"
              onClick={() => setSelectedCategory('무료 나눔')}
              className="w-full text-left rounded-3xl bg-white p-4 border border-[#EAEEF8] shadow-[0_6px_18px_rgba(15,23,42,0.04)] flex items-center justify-between gap-3 hover:border-[#4B3CE8]/30 transition-colors cursor-pointer"
            >
              <div className="flex-1 min-w-0">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#FFF0EC] text-[#FF5A36] text-[11px] font-bold mb-1.5">
                  캠퍼스 순환 캠페인
                </span>
                <p className="text-[14px] leading-[1.4] font-extrabold text-[#0F172A]">
                  선배들의 실습장비 물려받기 캠페인: 재학생 89%가 실습비 평균 35만 원을 절약 중!
                </p>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-[#EEF2FF] text-[#4B3CE8] flex items-center justify-center shrink-0">
                <HeartHandshake className="w-6 h-6" />
              </div>
            </button>
          </>
        ) : (
          /* Departments Explore View Header */
          <div className="space-y-3">
            <div className="rounded-3xl bg-gradient-to-r from-[#4B3CE8] to-[#6356F0] p-4 text-white">
              <div className="flex items-center gap-2 mb-1">
                <GraduationCap className="w-5 h-5" />
                <h2 className="text-base font-extrabold">학과 · 과목별 실습장터</h2>
              </div>
              <p className="text-xs text-white/85">
                내 학과와 수강 과목에 딱 맞는 실습 키트·교재를 바로 찾아보세요.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setSelectedDepartment('전체')}
                className={`p-2.5 rounded-2xl border text-left transition-all cursor-pointer ${
                  selectedDepartment === '전체'
                    ? 'bg-[#4B3CE8] border-[#4B3CE8] text-white'
                    : 'bg-white border-[#E5E9F2] text-[#1E293B]'
                }`}
              >
                <p className="text-xs font-bold truncate">전체 학과</p>
                <p
                  className={`text-[11px] tabular-nums mt-0.5 ${
                    selectedDepartment === '전체' ? 'text-white/80' : 'text-[#64748B]'
                  }`}
                >
                  {listings.length}개 물품
                </p>
              </button>
              {INHATC_DEPARTMENTS.slice(0, 8).map((dept) => {
                const active = selectedDepartment === dept;
                const count = departmentCounts[dept] || 0;
                return (
                  <button
                    key={dept}
                    type="button"
                    onClick={() => setSelectedDepartment(dept)}
                    className={`p-2.5 rounded-2xl border text-left transition-all cursor-pointer ${
                      active
                        ? 'bg-[#4B3CE8] border-[#4B3CE8] text-white'
                        : 'bg-white border-[#E5E9F2] text-[#1E293B] hover:border-[#4B3CE8]/40'
                    }`}
                  >
                    <p className="text-xs font-bold truncate">{dept}</p>
                    <p
                      className={`text-[11px] tabular-nums mt-0.5 ${
                        active ? 'text-white/80' : 'text-[#64748B]'
                      }`}
                    >
                      {count}개 등록
                    </p>
                  </button>
                );
              })}
            </div>

            {popularCourseTags.length > 0 && (
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                {popularCourseTags.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setSearchQuery(tag)}
                    className="px-3 py-1.5 rounded-full bg-white border border-[#E5E9F2] text-[11px] font-bold text-[#4B3CE8] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    #{tag}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 2-Column Listing Grid */}
        {filteredListings.length === 0 ? (
          <div className="bg-white rounded-3xl p-8 text-center border border-[#E6EAF4]">
            <Sparkles className="w-8 h-8 text-[#4B3CE8] mx-auto mb-2" />
            <p className="text-sm font-bold text-[#0F172A] mb-1">
              조건에 맞는 캠퍼스 물품이 아직 없어요
            </p>
            <p className="text-xs text-[#64748B] mb-4">
              다른 카테고리를 보거나 첫 물품을 등록해 보세요.
            </p>
            <button
              type="button"
              onClick={onOpenEnroll}
              className="px-4 py-2.5 rounded-xl bg-[#FF5A36] text-white text-xs font-bold cursor-pointer"
            >
              물품 등록하기
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {filteredListings.map((item) => {
              const isLiked = likedIds.includes(item.id);
              const badgeText =
                item.urgency_badge ||
                (item.status === 'reserved'
                  ? '예약중'
                  : item.is_free_share
                    ? '무료 나눔'
                    : null);

              return (
                <article
                  key={item.id}
                  onClick={() => onSelectListing(item)}
                  className="bg-white rounded-[20px] overflow-hidden border border-[#EAEEF8] shadow-[0_6px_16px_rgba(15,23,42,0.04)] flex flex-col cursor-pointer hover:translate-y-[-1px] transition-transform"
                >
                  <div className="relative aspect-[4/3.6] bg-[#F1F5F9] overflow-hidden">
                    <SmartImage
                      src={item.image_url}
                      alt={item.title}
                      className="w-full h-full object-cover"
                      fallbackLabel={item.title}
                    />
                    {badgeText && (
                      <span
                        className={`absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full text-[10px] font-extrabold text-white shadow-sm ${
                          badgeText === '예약중'
                            ? 'bg-[#4B3CE8]'
                            : badgeText === '무료 나눔'
                              ? 'bg-[#0EA5E9]'
                              : 'bg-[#D93814]'
                        }`}
                      >
                        {badgeText}
                      </span>
                    )}
                  </div>

                  <div className="p-3 flex-1 flex flex-col justify-between">
                    <div>
                      <span className="inline-block px-2 py-0.5 rounded-full bg-[#EEF2FF] text-[#4B3CE8] text-[10px] font-bold mb-1.5 max-w-full truncate">
                        {extractShortDeptTag(item.seller_name, item.department)}
                      </span>
                      <h3 className="text-[13px] leading-[1.35] font-bold text-[#0F172A] line-clamp-2 mb-1.5">
                        {item.title}
                      </h3>
                    </div>

                    <div>
                      <p className="text-[15px] font-extrabold text-[#0F172A] tabular-nums mb-2">
                        {formatPriceKrw(item.price_krw, item.is_free_share)}
                      </p>
                      <div className="flex items-center justify-between text-[11px] text-[#64748B]">
                        <span className="inline-flex items-center gap-1 truncate max-w-[92px]">
                          {item.urgency_badge === '오늘 직거래 가능' ? (
                            <Clock className="w-3 h-3 shrink-0" />
                          ) : (
                            <MapPin className="w-3 h-3 shrink-0" />
                          )}
                          <span className="truncate">
                            {item.urgency_badge === '오늘 직거래 가능'
                              ? formatRelativeTime(item.created_at)
                              : item.campus_zone}
                          </span>
                        </span>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleLike(item);
                          }}
                          aria-label={`찜하기 ${item.likes_count}`}
                          className="inline-flex items-center gap-1 py-1 px-1.5 -mr-1.5 rounded-lg hover:bg-[#FFF1EE] transition-colors cursor-pointer"
                        >
                          <Heart
                            className={`w-3.5 h-3.5 ${
                              isLiked
                                ? 'text-[#FF5A36] fill-[#FF5A36]'
                                : 'text-[#94A3B8]'
                            }`}
                          />
                          <span className="tabular-nums font-semibold">
                            {item.likes_count}
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Campus Notifications Modal */}
      {showNotifications && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-3">
          <div className="w-full max-w-[400px] bg-white rounded-3xl p-5 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-extrabold text-[#0F172A]">캠퍼스 거래 알림</h3>
              <button
                type="button"
                onClick={() => setShowNotifications(false)}
                className="w-9 h-9 rounded-full bg-[#F1F5F9] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2.5">
              <div className="p-3.5 rounded-2xl bg-[#F4F7FF]">
                <p className="text-xs font-bold text-[#4B3CE8] mb-0.5">
                  수강과목 키워드 알림 · 마이크로프로세서응용실습
                </p>
                <p className="text-xs text-[#334155]">
                  정보통신공학과 학우가 새 실습 회로 키트를 등록했습니다.
                </p>
              </div>
              <div className="p-3.5 rounded-2xl bg-[#FFF4F1]">
                <p className="text-xs font-bold text-[#FF5A36] mb-0.5">
                  공강 매칭 리마인드
                </p>
                <p className="text-xs text-[#334155]">
                  화요일 12:20 중앙도서관 1층 로비 직거래 약속이 예정되어 있습니다.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
