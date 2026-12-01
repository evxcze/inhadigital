import React, { useMemo, useState } from 'react';
import {
  ChevronRight,
  LogOut,
  Plane,
  QrCode,
  Settings,
  ShieldCheck,
  X,
} from 'lucide-react';
import { formatPriceKrw } from '../data/seedData';
import { Listing, StudentProfile } from '../types/market';
import { SmartImage } from './SmartImage';

interface ProfileScreenProps {
  profile: StudentProfile;
  listings: Listing[];
  likedIds: string[];
  onSelectListing: (listing: Listing) => void;
  onOpenEnroll: () => void;
  onReverifyOnboarding: () => void;
}

type ProfileTab = 'selling' | 'completed' | 'liked' | 'equipment';

const PEER_REVIEWS = [
  { text: '공강 시간 약속을 칼같이 지켜요 ⏱️', count: 52, highlight: true },
  { text: '실습 장비 관리가 새것 같아요 ✨', count: 41, highlight: false },
  { text: '실습 팁과 족보도 친절히 알려줘요 🎓', count: 28, highlight: false },
  { text: '부품 누락 없이 꼼꼼히 챙겨줘요 📦', count: 19, highlight: false },
];

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  profile,
  listings,
  likedIds,
  onSelectListing,
  onOpenEnroll,
  onReverifyOnboarding,
}) => {
  const [activeTab, setActiveTab] = useState<ProfileTab>('selling');
  const [showQrModal, setShowQrModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showSafetyGuide, setShowSafetyGuide] = useState(false);

  const myListings = useMemo(
    () => listings.filter((l) => l.seller_name === profile.displayName || l.id === 'listing-5' || l.id === 'listing-6'),
    [listings, profile.displayName]
  );

  const sellingItems = useMemo(
    () => myListings.filter((l) => l.status !== 'sold'),
    [myListings]
  );

  const completedItems = useMemo(
    () => listings.filter((l) => l.status === 'sold' || l.status === 'reserved'),
    [listings]
  );

  const likedItems = useMemo(
    () => listings.filter((l) => likedIds.includes(l.id)),
    [listings, likedIds]
  );

  const myEquipmentItems = useMemo(
    () =>
      listings.filter(
        (l) =>
          l.category === '실습 기자재·공구' ||
          l.category === '전자·회로 키트'
      ),
    [listings]
  );

  const currentTabItems = useMemo(() => {
    switch (activeTab) {
      case 'selling':
        return sellingItems;
      case 'completed':
        return completedItems;
      case 'liked':
        return likedItems;
      case 'equipment':
        return myEquipmentItems;
    }
  }, [activeTab, sellingItems, completedItems, likedItems, myEquipmentItems]);

  return (
    <div className="flex-1 bg-[#F7F9FF] pb-6">
      {/* Header */}
      <header className="px-4 pt-4 pb-3 flex items-center justify-between">
        <h1 className="text-[19px] font-extrabold text-[#0F172A] tracking-tight">
          마이 캠퍼스 프로필
        </h1>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowQrModal(true)}
            aria-label="모바일 학생증 QR"
            className="w-10 h-10 rounded-full bg-white border border-[#E5E9F2] flex items-center justify-center text-[#1E293B] shadow-xs cursor-pointer"
          >
            <QrCode className="w-[18px] h-[18px]" />
          </button>
          <button
            type="button"
            onClick={() => setShowSettingsModal(true)}
            aria-label="프로필 설정"
            className="w-10 h-10 rounded-full bg-white border border-[#E5E9F2] flex items-center justify-center text-[#1E293B] shadow-xs cursor-pointer"
          >
            <Settings className="w-[18px] h-[18px]" />
          </button>
        </div>
      </header>

      <div className="px-4 space-y-3.5">
        {/* Indigo Student ID Banner */}
        <section className="rounded-3xl bg-gradient-to-r from-[#4B3CE8] to-[#5D4FF2] p-4 text-white shadow-[0_10px_24px_rgba(75,60,232,0.28)] flex items-center gap-3.5">
          <div className="relative shrink-0">
            <div className="w-14 h-14 rounded-full bg-white/15 border-2 border-white flex items-center justify-center text-lg font-extrabold">
              {profile.name.slice(0, 1)}
            </div>
            <span className="w-6 h-6 rounded-full bg-[#F59E0B] border-2 border-[#4B3CE8] flex items-center justify-center absolute -bottom-0.5 -right-0.5">
              <Plane className="w-3 h-3 text-white -rotate-12" />
            </span>
          </div>
          <div className="min-w-0">
            <h2 className="text-[16px] font-extrabold truncate">
              {profile.displayName}
            </h2>
            <p className="text-xs text-white/90 font-medium mt-0.5 truncate">
              @itc.ac.kr 재학생 인증 완료 ({profile.verifiedSemester})
            </p>
          </div>
        </section>

        {/* Flight Trust Meter Card */}
        <section className="bg-white rounded-3xl p-4 border border-[#EAEEF8] shadow-[0_6px_16px_rgba(15,23,42,0.03)]">
          <div className="flex items-start justify-between mb-3">
            <div>
              <p className="text-xs font-bold text-[#64748B] mb-1">
                인하공전 캠퍼스 비행 신뢰도
              </p>
              <div className="flex items-center gap-2">
                <span className="text-[26px] font-extrabold text-[#D93814] tabular-nums leading-none">
                  {profile.mannerTemp.toFixed(1)}°C
                </span>
                <span className="px-2.5 py-1 rounded-full bg-[#FFF0EC] text-[#D93814] text-[11px] font-bold">
                  상위 2% 매너 학우
                </span>
              </div>
            </div>
            <div className="w-10 h-10 rounded-full bg-[#EEF2FF] text-[#4B3CE8] flex items-center justify-center shrink-0">
              <Plane className="w-5 h-5 -rotate-12" />
            </div>
          </div>

          <div className="w-full h-2.5 rounded-full bg-[#EEF2F7] overflow-hidden mb-4">
            <div
              className="h-full rounded-full bg-[#4B3CE8]"
              style={{ width: `${Math.min(100, profile.mannerTemp)}%` }}
            />
          </div>

          <div className="grid grid-cols-3 divide-x divide-[#F1F5F9] text-center">
            <div className="px-1">
              <p className="text-[15px] font-extrabold text-[#0F172A] tabular-nums">
                47회
              </p>
              <p className="text-[11px] text-[#64748B] mt-0.5">직거래 완료</p>
            </div>
            <div className="px-1">
              <p className="text-[15px] font-extrabold text-[#4B3CE8] tabular-nums">
                100%
              </p>
              <p className="text-[11px] text-[#64748B] mt-0.5">약속 준수율</p>
            </div>
            <div className="px-1">
              <p className="text-[15px] font-extrabold text-[#0F172A] tabular-nums">
                5분 이내
              </p>
              <p className="text-[11px] text-[#64748B] mt-0.5">응답 시간</p>
            </div>
          </div>
        </section>

        {/* Peer Reviews Card */}
        <section className="bg-white rounded-3xl p-4 border border-[#EAEEF8] shadow-[0_6px_16px_rgba(15,23,42,0.03)]">
          <h3 className="text-[14px] font-extrabold text-[#0F172A] mb-3">
            동료 학우들이 남긴 생생한 후기
          </h3>
          <div className="space-y-2">
            {PEER_REVIEWS.map((review) => (
              <div
                key={review.text}
                className={`px-3.5 py-2.5 rounded-2xl flex items-center justify-between text-xs font-bold ${
                  review.highlight
                    ? 'bg-[#EEF2FF] text-[#4B3CE8]'
                    : 'bg-[#F8FAFC] text-[#334155]'
                }`}
              >
                <span className="truncate pr-2">{review.text}</span>
                <span className="tabular-nums font-extrabold shrink-0">
                  {review.count}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Tabs & Menu Card */}
        <section className="bg-white rounded-3xl border border-[#EAEEF8] shadow-[0_6px_16px_rgba(15,23,42,0.03)] overflow-hidden">
          <div className="grid grid-cols-4 border-b border-[#F1F5F9]">
            {[
              { id: 'selling' as const, label: `판매중 ${sellingItems.length}` },
              { id: 'completed' as const, label: `거래완료 47` },
              { id: 'liked' as const, label: `찜목록 ${likedItems.length}` },
              { id: 'equipment' as const, label: `내 기자재 ${myEquipmentItems.length}` },
            ].map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`min-h-[44px] text-[12px] font-extrabold transition-colors border-b-2 whitespace-nowrap cursor-pointer ${
                    active
                      ? 'text-[#4B3CE8] border-[#4B3CE8]'
                      : 'text-[#64748B] border-transparent hover:text-[#1E293B]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Preview Items for Active Tab */}
          {currentTabItems.length > 0 && (
            <div className="p-3 border-b border-[#F1F5F9] space-y-2">
              {currentTabItems.slice(0, 3).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectListing(item)}
                  className="w-full flex items-center justify-between gap-2.5 p-2 rounded-2xl hover:bg-[#F8FAFC] text-left transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-11 h-11 rounded-xl overflow-hidden bg-[#F1F5F9] shrink-0">
                      <SmartImage
                        src={item.image_url}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#0F172A] truncate">
                        {item.title}
                      </p>
                      <p className="text-xs font-extrabold text-[#4B3CE8] tabular-nums">
                        {formatPriceKrw(item.price_krw, item.is_free_share)}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#94A3B8] shrink-0" />
                </button>
              ))}
            </div>
          )}

          {/* Bottom Menu Actions */}
          <div className="divide-y divide-[#F1F5F9]">
            <button
              type="button"
              onClick={onOpenEnroll}
              className="w-full px-4 py-3.5 flex items-center justify-between text-[13px] font-bold text-[#0F172A] hover:bg-[#F8FAFC] transition-colors cursor-pointer"
            >
              <span>내 실습 기자재 물려주기 등록</span>
              <ChevronRight className="w-4 h-4 text-[#94A3B8]" />
            </button>

            <button
              type="button"
              onClick={() => setShowQrModal(true)}
              className="w-full px-4 py-3.5 flex items-center justify-between text-[13px] font-bold text-[#0F172A] hover:bg-[#F8FAFC] transition-colors cursor-pointer"
            >
              <span>인하공전 모바일 학생증 재인증 관리</span>
              <ChevronRight className="w-4 h-4 text-[#94A3B8]" />
            </button>

            <button
              type="button"
              onClick={() => setShowSafetyGuide(true)}
              className="w-full px-4 py-3.5 flex items-center justify-between text-[13px] font-bold text-[#0F172A] hover:bg-[#F8FAFC] transition-colors cursor-pointer"
            >
              <span>캠퍼스 안전거래 가이드 및 신고 센터</span>
              <ChevronRight className="w-4 h-4 text-[#94A3B8]" />
            </button>
          </div>
        </section>
      </div>

      {/* Student QR Modal */}
      {showQrModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-[360px] bg-white rounded-3xl p-5 shadow-2xl text-center space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#0F172A]">
                모바일 학생증 인증
              </h3>
              <button
                type="button"
                onClick={() => setShowQrModal(false)}
                className="w-8 h-8 rounded-full bg-[#F1F5F9] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="w-36 h-36 mx-auto rounded-2xl bg-[#EEF2FF] flex items-center justify-center">
              <QrCode className="w-20 h-20 text-[#4B3CE8]" />
            </div>
            <div>
              <p className="text-sm font-extrabold text-[#0F172A]">
                {profile.displayName}
              </p>
              <p className="text-xs text-[#64748B] mt-0.5">
                {profile.email} · {profile.verifiedSemester}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setShowQrModal(false);
                onReverifyOnboarding();
              }}
              className="w-full h-11 rounded-2xl bg-[#EEF2FF] text-[#4B3CE8] text-xs font-extrabold cursor-pointer"
            >
              웹메일/QR 다시 인증하기
            </button>
          </div>
        </div>
      )}

      {/* Settings Modal */}
      {showSettingsModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-3">
          <div className="w-full max-w-[360px] bg-white rounded-3xl p-5 shadow-2xl space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#0F172A]">계정 설정</h3>
              <button
                type="button"
                onClick={() => setShowSettingsModal(false)}
                className="w-8 h-8 rounded-full bg-[#F1F5F9] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-3.5 rounded-2xl bg-[#F8FAFC] text-xs space-y-1">
              <p className="font-extrabold text-[#0F172A]">인증된 인하공전 계정</p>
              <p className="text-[#64748B]">{profile.email}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setShowSettingsModal(false);
                onReverifyOnboarding();
              }}
              className="w-full h-11 rounded-2xl bg-[#FFF1EE] text-[#D93814] text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              온보딩 재인증 화면으로 이동
            </button>
          </div>
        </div>
      )}

      {/* Safety Guide Modal */}
      {showSafetyGuide && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-[380px] bg-white rounded-3xl p-5 shadow-2xl space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-5 h-5 text-[#4B3CE8]" />
                <h3 className="text-base font-extrabold text-[#0F172A]">
                  캠퍼스 안전거래 3원칙
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowSafetyGuide(false)}
                className="w-8 h-8 rounded-full bg-[#F1F5F9] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <ul className="space-y-2 text-xs text-[#334155] leading-relaxed">
              <li className="p-3 rounded-2xl bg-[#F4F7FF]">
                <strong className="text-[#4B3CE8]">1. CCTV 안심존 직거래:</strong>{' '}
                중앙도서관 1층 로비, 7호관 정문, 학생회관 라운지 등 밝은 교내 구역에서 만나세요.
              </li>
              <li className="p-3 rounded-2xl bg-[#F4F7FF]">
                <strong className="text-[#4B3CE8]">2. 현장 작동 확인:</strong>{' '}
                실습 장비·회로 키트는 직거래 현장에서 전원 및 구성품을 반드시 확인하세요.
              </li>
              <li className="p-3 rounded-2xl bg-[#FFF4F1]">
                <strong className="text-[#D93814]">3. 외부 링크 주의:</strong>{' '}
                외부 메신저 유도나 선입금 요구 시 즉시 신고해 주세요.
              </li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};
