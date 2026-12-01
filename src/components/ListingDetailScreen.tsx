import React, { useState } from 'react';
import {
  BadgeCheck,
  ChevronLeft,
  ChevronRight,
  Flag,
  Flame,
  Heart,
  Plane,
  Play,
  Share2,
  Shield,
  X,
} from 'lucide-react';
import { formatPriceKrw, SAFE_ZONES } from '../data/seedData';
import { Listing } from '../types/market';
import { SmartImage } from './SmartImage';

interface ListingDetailScreenProps {
  listing: Listing;
  isLiked: boolean;
  onBack: () => void;
  onToggleLike: (listing: Listing) => void;
  onReserveChat: (listing: Listing, selectedZoneLabel: string) => void;
}

export const ListingDetailScreen: React.FC<ListingDetailScreenProps> = ({
  listing,
  isLiked,
  onBack,
  onToggleLike,
  onReserveChat,
}) => {
  const images =
    listing.image_urls && listing.image_urls.length > 0
      ? listing.image_urls
      : [listing.image_url];

  const [slideIdx, setSlideIdx] = useState(0);
  const [selectedZoneId, setSelectedZoneId] = useState<string>(SAFE_ZONES[0].id);
  const [showVideoPreview, setShowVideoPreview] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const selectedZone =
    SAFE_ZONES.find((z) => z.id === selectedZoneId) || SAFE_ZONES[0];

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 2600);
  };

  const handleShare = async () => {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(window.location.href);
      }
    } catch {
      // Ignore clipboard failure
    }
    showToast('물품 링크를 복사했어요. 학우에게 바로 공유해 보세요!');
  };

  return (
    <div className="flex-1 bg-[#F7F9FF] flex flex-col relative">
      {/* Scrollable Body */}
      <div className="flex-1 pb-24">
        {/* Media Slider */}
        <div className="relative aspect-[4/3.6] bg-[#0F172A] overflow-hidden">
          <SmartImage
            src={images[slideIdx]}
            alt={listing.title}
            className="w-full h-full object-cover"
            fallbackLabel={listing.title}
          />

          {/* Top Floating Controls */}
          <div className="absolute top-3 left-3 right-3 flex items-center justify-between z-10">
            <button
              type="button"
              onClick={onBack}
              aria-label="뒤로 가기"
              className="w-10 h-10 rounded-full bg-white/95 backdrop-blur-sm shadow-md flex items-center justify-center text-[#0F172A] cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleShare}
                aria-label="공유하기"
                className="w-10 h-10 rounded-full bg-white/95 backdrop-blur-sm shadow-md flex items-center justify-center text-[#0F172A] cursor-pointer"
              >
                <Share2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setShowReportModal(true)}
                aria-label="신고하기"
                className="w-10 h-10 rounded-full bg-white/95 backdrop-blur-sm shadow-md flex items-center justify-center text-[#0F172A] cursor-pointer"
              >
                <Flag className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Left/Right Slider Tap Controls when multiple photos */}
          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={() =>
                  setSlideIdx((prev) => (prev - 1 + images.length) % images.length)
                }
                aria-label="이전 사진"
                className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/35 text-white flex items-center justify-center cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setSlideIdx((prev) => (prev + 1) % images.length)}
                aria-label="다음 사진"
                className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/35 text-white flex items-center justify-center cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </>
          )}

          {/* Bottom Overlays */}
          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setShowVideoPreview(true)}
              className="px-3 py-1.5 rounded-full bg-black/75 backdrop-blur-sm text-white text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span className="w-4 h-4 rounded-full bg-[#FF5A36] flex items-center justify-center">
                <Play className="w-2.5 h-2.5 fill-white text-white ml-0.5" />
              </span>
              실습 장비 전원 테스트 영상 (0:08)
            </button>

            <span className="px-2.5 py-1 rounded-full bg-black/70 text-white text-[11px] font-bold tabular-nums">
              {slideIdx + 1} / {images.length}
            </span>
          </div>
        </div>

        <div className="px-4 pt-3.5 space-y-3.5">
          {/* Seller Trust Card */}
          <div className="bg-white rounded-3xl p-4 border border-[#EAEEF8] shadow-[0_6px_16px_rgba(15,23,42,0.03)] flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative shrink-0">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#4B3CE8] to-[#7C6FF6] text-white font-extrabold text-sm flex items-center justify-center">
                  {listing.seller_name.slice(-3, -2) || '최'}
                </div>
                <BadgeCheck className="w-4 h-4 text-[#4B3CE8] fill-white absolute -bottom-0.5 -right-0.5" />
              </div>
              <div className="min-w-0">
                <p className="text-[14px] font-extrabold text-[#0F172A] truncate">
                  {listing.seller_name}
                </p>
                <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full bg-[#EEF2FF] text-[#4B3CE8] text-[11px] font-bold truncate max-w-full">
                  {listing.seller_badge}
                </span>
              </div>
            </div>

            <div className="text-right shrink-0">
              <div className="inline-flex items-center gap-1 text-[#FF5A36] font-extrabold text-sm tabular-nums">
                <Plane className="w-3.5 h-3.5 -rotate-12" />
                {listing.seller_temp.toFixed(1)}°C
              </div>
              <div className="w-16 h-1.5 rounded-full bg-[#F1F5F9] overflow-hidden my-1 ml-auto">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#FF5A36] to-[#FF876B]"
                  style={{ width: `${Math.min(100, listing.seller_temp)}%` }}
                />
              </div>
              <p className="text-[10px] font-semibold text-[#64748B]">비행 매너온도</p>
            </div>
          </div>

          {/* Listing Info Card */}
          <div className="bg-white rounded-3xl p-4 border border-[#EAEEF8] shadow-[0_6px_16px_rgba(15,23,42,0.03)]">
            <h1 className="text-[19px] leading-[1.35] font-extrabold text-[#0F172A] mb-1.5">
              {listing.title}
            </h1>
            <p className="text-[22px] font-extrabold text-[#0F172A] tabular-nums mb-3">
              {formatPriceKrw(listing.price_krw, listing.is_free_share)}
            </p>

            <div className="rounded-xl bg-[#FFF4F1] px-3.5 py-2.5 flex items-center gap-2 mb-3.5">
              <Flame className="w-4 h-4 text-[#FF5A36] fill-[#FF5A36] shrink-0" />
              <span className="text-xs font-bold text-[#D93814]">
                현재 같은 학과 학우 4명이 이 물품을 동시에 보고 있어요
              </span>
            </div>

            <p className="text-[13.5px] leading-[1.65] text-[#334155] whitespace-pre-line mb-3.5">
              {listing.description}
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-2.5 border-t border-[#F1F5F9] text-xs text-[#64748B]">
              <span>{listing.department}</span>
              <span aria-hidden="true">·</span>
              {listing.course_tag && (
                <>
                  <span className="font-semibold text-[#4B3CE8]">#{listing.course_tag}</span>
                  <span aria-hidden="true">·</span>
                </>
              )}
              <span>{listing.item_condition}</span>
            </div>
          </div>

          {/* Safe Trade Zone Campus Map */}
          <div className="bg-white rounded-3xl p-4 border border-[#EAEEF8] shadow-[0_6px_16px_rgba(15,23,42,0.03)]">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-1.5">
                <Shield className="w-4 h-4 text-[#4B3CE8]" />
                <h2 className="text-[14px] font-extrabold text-[#0F172A]">
                  안심거래 구역 (CCTV 집중)
                </h2>
              </div>
              <span className="text-[11px] font-bold text-[#4B3CE8]">인하공전 캠퍼스</span>
            </div>

            {/* Interactive Campus Map Schematic */}
            <div className="rounded-2xl bg-[#F4F7FC] border border-[#E5ECF8] p-3 mb-3 relative overflow-hidden">
              {/* Campus Roads */}
              <div className="absolute left-0 right-0 top-[56%] h-2.5 bg-[#E2E8F0]/80 -translate-y-1/2" />
              <div className="absolute top-0 bottom-0 left-[38%] w-2.5 bg-[#E2E8F0]/80" />
              <div className="absolute top-0 bottom-0 left-[66%] w-2.5 bg-[#E2E8F0]/80" />

              <div className="relative z-10 grid grid-cols-3 gap-2 pt-1 pb-2">
                {/* 7호관 */}
                <button
                  type="button"
                  onClick={() => setSelectedZoneId('building-7')}
                  className="flex flex-col items-center cursor-pointer"
                >
                  <div
                    className={`w-full py-2 px-1 rounded-xl border text-[11px] font-bold text-center transition-all ${
                      selectedZoneId === 'building-7'
                        ? 'bg-[#EEF2FF] border-[#4B3CE8] text-[#4B3CE8]'
                        : 'bg-white border-[#CBD5E1] text-[#475569]'
                    }`}
                  >
                    7호관
                  </div>
                  <span
                    className={`-mt-2 w-6 h-6 rounded-full text-[11px] font-extrabold flex items-center justify-center border shadow-xs ${
                      selectedZoneId === 'building-7'
                        ? 'bg-[#4B3CE8] text-white border-[#4B3CE8]'
                        : 'bg-white text-[#1E293B] border-[#64748B]'
                    }`}
                  >
                    3
                  </span>
                </button>

                {/* 중앙도서관 */}
                <button
                  type="button"
                  onClick={() => setSelectedZoneId('library')}
                  className="flex flex-col items-center cursor-pointer"
                >
                  <div
                    className={`w-full py-2 px-1 rounded-xl border text-[11px] font-bold text-center transition-all ${
                      selectedZoneId === 'library'
                        ? 'bg-[#EEF2FF] border-[#4B3CE8] text-[#4B3CE8]'
                        : 'bg-white border-[#CBD5E1] text-[#475569]'
                    }`}
                  >
                    중앙도서관
                  </div>
                  <span
                    className={`-mt-2 w-6 h-6 rounded-full text-[11px] font-extrabold flex items-center justify-center border shadow-xs ${
                      selectedZoneId === 'library'
                        ? 'bg-[#4B3CE8] text-white border-[#4B3CE8]'
                        : 'bg-white text-[#1E293B] border-[#64748B]'
                    }`}
                  >
                    1
                  </span>
                </button>

                {/* 학생회관 */}
                <button
                  type="button"
                  onClick={() => setSelectedZoneId('student-hall')}
                  className="flex flex-col items-center cursor-pointer"
                >
                  <div
                    className={`w-full py-2 px-1 rounded-xl border text-[11px] font-bold text-center transition-all ${
                      selectedZoneId === 'student-hall'
                        ? 'bg-[#EEF2FF] border-[#4B3CE8] text-[#4B3CE8]'
                        : 'bg-white border-[#CBD5E1] text-[#475569]'
                    }`}
                  >
                    학생회관
                  </div>
                  <span
                    className={`-mt-2 w-6 h-6 rounded-full text-[11px] font-extrabold flex items-center justify-center border shadow-xs ${
                      selectedZoneId === 'student-hall'
                        ? 'bg-[#4B3CE8] text-white border-[#4B3CE8]'
                        : 'bg-white text-[#1E293B] border-[#64748B]'
                    }`}
                  >
                    2
                  </span>
                </button>
              </div>

              {/* 본관 잔디광장 */}
              <div className="relative z-10 flex justify-center pt-1">
                <button
                  type="button"
                  onClick={() => setSelectedZoneId('main-lawn')}
                  className="inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <div
                    className={`px-4 py-1.5 rounded-full border text-[11px] font-bold transition-all ${
                      selectedZoneId === 'main-lawn'
                        ? 'bg-[#ECFDF5] border-[#10B981] text-[#047857]'
                        : 'bg-[#F0FDF4] border-[#86EFAC] text-[#15803D]'
                    }`}
                  >
                    본관 잔디광장
                  </div>
                  <span
                    className={`w-6 h-6 rounded-full text-[11px] font-extrabold flex items-center justify-center border shadow-xs ${
                      selectedZoneId === 'main-lawn'
                        ? 'bg-[#4B3CE8] text-white border-[#4B3CE8]'
                        : 'bg-white text-[#1E293B] border-[#64748B]'
                    }`}
                  >
                    4
                  </span>
                </button>
              </div>
            </div>

            {/* Zone Selection Buttons */}
            <div className="flex flex-wrap gap-2">
              {SAFE_ZONES.map((zone) => {
                const active = selectedZoneId === zone.id;
                return (
                  <button
                    key={zone.id}
                    type="button"
                    onClick={() => setSelectedZoneId(zone.id)}
                    className={`min-h-[38px] px-3.5 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                      active
                        ? 'bg-[#4B3CE8] text-white shadow-sm'
                        : 'bg-white border border-[#DCE2F0] text-[#334155] hover:border-[#4B3CE8]/50'
                    }`}
                  >
                    {active ? `[선택됨] ${zone.label}` : zone.label}
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-[#64748B] mt-2.5">
              선택 구역 안내: {selectedZone.cctvNote}
            </p>
          </div>
        </div>
      </div>

      {/* Sticky Bottom Action Bar */}
      <div className="sticky bottom-0 left-0 right-0 z-20 bg-white/95 backdrop-blur-md border-t border-[#E5E9F2] px-4 py-3 flex items-center gap-3">
        <button
          type="button"
          onClick={() => onToggleLike(listing)}
          aria-label="찜하기"
          className={`min-w-[54px] h-12 rounded-2xl border flex flex-col items-center justify-center transition-colors cursor-pointer ${
            isLiked
              ? 'border-[#FF5A36] bg-[#FFF4F1] text-[#FF5A36]'
              : 'border-[#FFD4CA] bg-white text-[#FF5A36]'
          }`}
        >
          <Heart className={`w-4 h-4 ${isLiked ? 'fill-[#FF5A36]' : ''}`} />
          <span className="text-[11px] font-extrabold tabular-nums mt-0.5">
            {listing.likes_count}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onReserveChat(listing, selectedZone.label)}
          className="flex-1 h-12 rounded-2xl bg-[#FF5A36] hover:bg-[#EA4B28] active:scale-[0.99] text-white text-[14px] font-extrabold shadow-[0_6px_18px_rgba(255,90,54,0.3)] transition-all cursor-pointer px-3 truncate"
        >
          공강 맞춤 안심 직거래 예약하기 ({formatPriceKrw(listing.price_krw, listing.is_free_share)})
        </button>
      </div>

      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-full bg-[#0F172A] text-white text-xs font-bold shadow-lg whitespace-nowrap">
          {toastMsg}
        </div>
      )}

      {/* Test Video Modal */}
      {showVideoPreview && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-[380px] bg-[#0F172A] text-white rounded-3xl overflow-hidden border border-white/15">
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
              <span className="text-xs font-bold">실습 장비 전원 테스트 (0:08)</span>
              <button
                type="button"
                onClick={() => setShowVideoPreview(false)}
                className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 text-center space-y-3">
              <div className="relative rounded-2xl overflow-hidden aspect-video bg-black">
                <SmartImage
                  src={images[0]}
                  alt="테스트 영상 프레임"
                  className="w-full h-full object-cover opacity-85"
                />
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/35">
                  <span className="px-3 py-1 rounded-full bg-[#10B981] text-white text-xs font-bold mb-1">
                    전원 인가 및 리드선 도통 정상 확인
                  </span>
                  <span className="text-[11px] text-white/80">
                    판매자 {listing.seller_name} 등록 영상
                  </span>
                </div>
              </div>
              <p className="text-xs text-slate-300">
                실제 직거래 현장에서 멀티미터/전원 작동 여부를 한 번 더 확인하실 수 있습니다.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Report Modal */}
      {showReportModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-3">
          <div className="w-full max-w-[380px] bg-white rounded-3xl p-5 shadow-2xl">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-extrabold text-[#0F172A]">캠퍼스 안전 신고</h3>
              <button
                type="button"
                onClick={() => setShowReportModal(false)}
                className="w-8 h-8 rounded-full bg-[#F1F5F9] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2 mb-4">
              {['외부인 거래 유도 의심', '실습 장비 고장/허위 상태', '과도한 가격/금지 품목'].map(
                (reason) => (
                  <button
                    key={reason}
                    type="button"
                    onClick={() => {
                      setShowReportModal(false);
                      showToast('학생지원 안전센터로 신고가 접수되었습니다.');
                    }}
                    className="w-full text-left px-4 py-3 rounded-2xl bg-[#F8FAFC] hover:bg-[#FFF1EE] text-xs font-bold text-[#1E293B] cursor-pointer"
                  >
                    {reason}
                  </button>
                )
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
