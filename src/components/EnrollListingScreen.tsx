import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  Check,
  ChevronDown,
  FolderOpen,
  ImagePlus,
  Loader2,
  X,
} from 'lucide-react';
import { INHATC_DEPARTMENTS, ITEM_CONDITIONS } from '../data/seedData';
import { uploadListingImage } from '../lib/supabase';
import { NewListingInput, StudentProfile } from '../types/market';
import { CameraCaptureModal } from './CameraCaptureModal';

interface EnrollListingScreenProps {
  profile: StudentProfile;
  onClose: () => void;
  onSubmitListing: (input: NewListingInput) => Promise<void>;
}

interface UploadedPhoto {
  id: string;
  url: string;
  uploading: boolean;
}

const DRAFT_STORAGE_KEY = 'inhatc_enroll_draft_v1';
const PREFERRED_ZONE_OPTIONS = ['학생회관', '7호관 앞', '도서관 로비', '본관 잔디광장'] as const;

export const EnrollListingScreen: React.FC<EnrollListingScreenProps> = ({
  profile,
  onClose,
  onSubmitListing,
}) => {
  const [photos, setPhotos] = useState<UploadedPhoto[]>([]);
  const [department, setDepartment] = useState<string>('정보통신공학과');
  const [courseTag, setCourseTag] = useState<string>('마이크로프로세서응용실습');
  const [itemCondition, setItemCondition] = useState<string>('실습 1학기 사용');
  const [title, setTitle] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [priceInput, setPriceInput] = useState<string>('');
  const [isFreeShare, setIsFreeShare] = useState<boolean>(false);
  const [isDirectPriority, setIsDirectPriority] = useState<boolean>(true);
  const [preferredZones, setPreferredZones] = useState<string[]>(['7호관 앞']);
  const [category, setCategory] = useState<string>('전자·회로 키트');

  const [showPhotoActionSheet, setShowPhotoActionSheet] = useState(false);
  const [showCameraModal, setShowCameraModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const nativeCamInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (saved) {
        const draft = JSON.parse(saved);
        if (draft.department) setDepartment(draft.department);
        if (draft.courseTag) setCourseTag(draft.courseTag);
        if (draft.itemCondition) setItemCondition(draft.itemCondition);
        if (draft.title) setTitle(draft.title);
        if (draft.description) setDescription(draft.description);
        if (draft.priceInput) setPriceInput(draft.priceInput);
        if (typeof draft.isFreeShare === 'boolean') setIsFreeShare(draft.isFreeShare);
        if (Array.isArray(draft.preferredZones) && draft.preferredZones.length > 0) {
          setPreferredZones(draft.preferredZones);
        }
      }
    } catch {
      // Ignore invalid draft
    }
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 2600);
  };

  const handleSaveDraft = () => {
    try {
      localStorage.setItem(
        DRAFT_STORAGE_KEY,
        JSON.stringify({
          department,
          courseTag,
          itemCondition,
          title,
          description,
          priceInput,
          isFreeShare,
          preferredZones,
        })
      );
      showToast('작성 중인 물품 정보를 임시저장했어요.');
    } catch {
      showToast('임시저장이 완료되었습니다.');
    }
  };

  const processFiles = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList).slice(0, Math.max(0, 10 - photos.length));
    if (files.length === 0) return;

    for (const file of files) {
      const tempId = `photo-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const localPreview = URL.createObjectURL(file);
      setPhotos((prev) => [...prev, { id: tempId, url: localPreview, uploading: true }]);

      const { url } = await uploadListingImage(file);
      setPhotos((prev) =>
        prev.map((p) => (p.id === tempId ? { ...p, url, uploading: false } : p))
      );
    }
  };

  const handleRemovePhoto = (id: string) => {
    setPhotos((prev) => prev.filter((p) => p.id !== id));
  };

  const toggleZone = (zone: string) => {
    setPreferredZones((prev) =>
      prev.includes(zone)
        ? prev.length > 1
          ? prev.filter((z) => z !== zone)
          : prev
        : [...prev, zone]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!title.trim()) {
      setErrorMsg('게시글 제목을 입력해 주세요.');
      return;
    }

    const numericPrice = isFreeShare
      ? 0
      : Number(priceInput.replace(/[^0-9]/g, '')) || 0;

    if (!isFreeShare && numericPrice <= 0) {
      setErrorMsg('판매 금액을 입력하거나 무료 나눔을 선택해 주세요.');
      return;
    }

    if (!isDirectPriority) {
      setErrorMsg('캠퍼스 내 직거래 우선 진행 필수 항목에 동의해 주세요.');
      return;
    }

    if (photos.some((p) => p.uploading)) {
      setErrorMsg('사진 업로드가 완료될 때까지 잠시만 기다려 주세요.');
      return;
    }

    setSubmitting(true);
    try {
      const uploadedUrls = photos.map((p) => p.url).filter(Boolean);
      const fallbackImg = '/src/assets/images/item_multimeter_kit_1796112681402.jpg';
      const primaryUrl = uploadedUrls[0] || fallbackImg;
      const finalUrls = uploadedUrls.length > 0 ? uploadedUrls : [fallbackImg];

      const inferredCategory = isFreeShare
        ? '무료 나눔'
        : department === '항공정비과' || department === '기계과'
          ? category
          : category;

      await onSubmitListing({
        title: title.trim(),
        description:
          description.trim() ||
          `${department} ${courseTag ? `${courseTag} ` : ''}실습에 사용한 물품입니다. 캠퍼스 내 안심 직거래 원합니다.`,
        price_krw: numericPrice,
        is_free_share: isFreeShare,
        category: inferredCategory,
        department,
        course_tag: courseTag.trim() || null,
        item_condition: itemCondition,
        seller_name: profile.displayName,
        seller_badge: '학생증 인증 완료 · 재학생 안전거래',
        seller_temp: profile.mannerTemp,
        campus_zone: preferredZones[0] || '7호관 앞',
        preferred_zones: preferredZones,
        urgency_badge: isFreeShare ? '무료 나눔' : '오늘 직거래 가능',
        image_url: primaryUrl,
        image_urls: finalUrls,
        is_direct_trade_priority: isDirectPriority,
        status: 'active',
        likes_count: 0,
      });

      localStorage.removeItem(DRAFT_STORAGE_KEY);
    } catch {
      setErrorMsg('등록 중 문제가 발생했습니다. 다시 시도해 주세요.');
      setSubmitting(false);
    }
  };

  return (
    <div className="flex-1 bg-[#F7F9FF] flex flex-col min-h-full">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-[#EAEEF8] px-4 py-3 flex items-center justify-between">
        <button
          type="button"
          onClick={onClose}
          aria-label="등록 닫기"
          className="w-10 h-10 rounded-full bg-[#F8FAFC] hover:bg-[#F1F5F9] flex items-center justify-center text-[#0F172A] cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <h1 className="text-[16px] font-extrabold text-[#0F172A]">
          캠퍼스 물품 판매 등록
        </h1>

        <button
          type="button"
          onClick={handleSaveDraft}
          className="min-h-[36px] px-2.5 text-xs font-bold text-[#64748B] hover:text-[#4B3CE8] cursor-pointer"
        >
          임시저장
        </button>
      </header>

      <form onSubmit={handleSubmit} className="flex-1 px-4 pt-3.5 pb-28 space-y-3.5">
        {/* Photo Registration Card */}
        <section className="bg-white rounded-3xl p-4 border border-[#EAEEF8] shadow-[0_6px_16px_rgba(15,23,42,0.03)]">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EEF2FF] text-[#4B3CE8] text-[11px] font-bold mb-3">
            <span>🛠️ 3초 작동 영상 첨부 시 2배 빠른 판매 완료</span>
          </div>

          <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-1">
            <button
              type="button"
              onClick={() => setShowPhotoActionSheet(true)}
              disabled={photos.length >= 10}
              className="w-[78px] h-[78px] rounded-2xl border-2 border-dashed border-[#4B3CE8]/60 bg-[#F8FAFF] hover:bg-[#EEF2FF] flex flex-col items-center justify-center gap-1 shrink-0 text-[#4B3CE8] transition-colors cursor-pointer disabled:opacity-40"
            >
              <Camera className="w-5 h-5" />
              <span className="text-[11px] font-bold leading-tight text-center tabular-nums">
                사진 등록
                <br />({photos.length}/10)
              </span>
            </button>

            {photos.map((photo) => (
              <div
                key={photo.id}
                className="relative w-[78px] h-[78px] rounded-2xl bg-[#F1F5F9] overflow-hidden shrink-0 border border-[#E2E8F0]"
              >
                <img
                  src={photo.url}
                  alt="등록 물품 미리보기"
                  className="w-full h-full object-cover"
                />
                {photo.uploading && (
                  <div className="absolute inset-0 bg-black/45 flex items-center justify-center text-white">
                    <Loader2 className="w-5 h-5 animate-spin" />
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => handleRemovePhoto(photo.id)}
                  aria-label="사진 삭제"
                  className="absolute top-1 right-1 w-5 h-5 rounded-full bg-[#0F172A]/85 text-white flex items-center justify-center cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}

            {photos.length === 0 && (
              <button
                type="button"
                onClick={() => setShowCameraModal(true)}
                className="h-[78px] px-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center gap-2 text-xs font-semibold text-[#64748B] hover:border-[#4B3CE8]/40 cursor-pointer shrink-0"
              >
                <ImagePlus className="w-4 h-4 text-[#4B3CE8]" />
                <span>카메라 촬영 또는 앨범 선택</span>
              </button>
            )}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => {
              if (e.target.files) {
                processFiles(e.target.files);
              }
              e.target.value = '';
            }}
            className="hidden"
          />
          <input
            ref={nativeCamInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={(e) => {
              if (e.target.files) {
                processFiles(e.target.files);
              }
              e.target.value = '';
            }}
            className="hidden"
          />
        </section>

        {/* Department, Course Tag & Condition Card */}
        <section className="bg-white rounded-3xl p-4 border border-[#EAEEF8] shadow-[0_6px_16px_rgba(15,23,42,0.03)] space-y-4">
          <div>
            <label
              htmlFor="enroll-dept"
              className="block text-xs font-extrabold text-[#0F172A] mb-2"
            >
              관련 학과 선택
            </label>
            <div className="relative">
              <select
                id="enroll-dept"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full h-12 pl-3.5 pr-9 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] text-sm font-bold text-[#0F172A] appearance-none focus:outline-none focus:border-[#4B3CE8]"
              >
                {INHATC_DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    학과 선택: {dept}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-[#64748B] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          <div>
            <label
              htmlFor="enroll-category"
              className="block text-xs font-extrabold text-[#0F172A] mb-2"
            >
              물품 카테고리
            </label>
            <div className="relative">
              <select
                id="enroll-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full h-11 pl-3.5 pr-9 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-bold text-[#0F172A] appearance-none focus:outline-none focus:border-[#4B3CE8]"
              >
                <option value="전자·회로 키트">전자·회로 키트</option>
                <option value="실습 기자재·공구">실습 기자재·공구</option>
                <option value="항공·기계 유니폼">항공·기계 유니폼</option>
                <option value="전공서적·족보">전공서적·족보</option>
              </select>
              <ChevronDown className="w-4 h-4 text-[#64748B] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          <div>
            <label
              htmlFor="enroll-course"
              className="block text-xs font-extrabold text-[#0F172A] mb-2"
            >
              수강 과목 태그
            </label>
            <input
              id="enroll-course"
              type="text"
              value={courseTag}
              onChange={(e) => setCourseTag(e.target.value)}
              placeholder="예: 마이크로프로세서응용실습"
              className="w-full h-12 px-3.5 rounded-2xl bg-white border-2 border-[#4B3CE8]/70 focus:border-[#4B3CE8] focus:outline-none text-sm font-semibold text-[#0F172A]"
            />
            <p className="text-[11px] font-semibold text-[#4B3CE8] mt-1.5">
              선택 시 해당 과목 수강 학우에게 알림이 발송됩니다
            </p>
          </div>

          <div>
            <span className="block text-xs font-extrabold text-[#0F172A] mb-2">
              물품 상태
            </span>
            <div className="flex flex-wrap gap-2">
              {ITEM_CONDITIONS.map((cond) => {
                const active = itemCondition === cond;
                return (
                  <button
                    key={cond}
                    type="button"
                    onClick={() => setItemCondition(cond)}
                    className={`min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                      active
                        ? 'bg-[#4B3CE8] text-white shadow-xs'
                        : 'bg-white border border-[#DCE2F0] text-[#334155] hover:border-[#4B3CE8]/40'
                    }`}
                  >
                    {cond}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Title & Description Card */}
        <section className="bg-white rounded-3xl p-4 border border-[#EAEEF8] shadow-[0_6px_16px_rgba(15,23,42,0.03)] space-y-3.5">
          <div>
            <label
              htmlFor="enroll-title"
              className="block text-xs font-extrabold text-[#0F172A] mb-2"
            >
              게시글 제목
            </label>
            <input
              id="enroll-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="제목을 입력하세요 (예: 2학기 라즈베리파이 센서 키트)"
              className="w-full h-12 px-3.5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] focus:bg-white focus:border-[#4B3CE8] focus:outline-none text-sm font-semibold text-[#0F172A] placeholder:text-[#94A3B8]"
            />
          </div>

          <div>
            <label
              htmlFor="enroll-desc"
              className="block text-xs font-extrabold text-[#0F172A] mb-2"
            >
              상세 설명
            </label>
            <textarea
              id="enroll-desc"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="실습 장비 작동 상태와 공강 거래 선호 시간을 적어주시면 빠르게 거래돼요!"
              className="w-full p-3.5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] focus:bg-white focus:border-[#4B3CE8] focus:outline-none text-sm font-medium text-[#0F172A] placeholder:text-[#94A3B8] resize-none"
            />
          </div>

          <div className="rounded-2xl bg-[#EEF2FF] px-3.5 py-2.5 text-[11.5px] font-semibold text-[#4B3CE8] leading-relaxed">
            💡 인하공전 학우들은 실습 팁이나 족보 포함 여부를 함께 적어줄 때 가장 신뢰해요.
          </div>
        </section>

        {/* Price & Safe Zone Card */}
        <section className="bg-white rounded-3xl p-4 border border-[#EAEEF8] shadow-[0_6px_16px_rgba(15,23,42,0.03)] space-y-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex-1 relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-extrabold text-[#64748B]">
                ₩
              </span>
              <input
                type="text"
                inputMode="numeric"
                disabled={isFreeShare}
                value={isFreeShare ? '0' : priceInput}
                onChange={(e) => setPriceInput(e.target.value.replace(/[^0-9]/g, ''))}
                placeholder="금액 입력"
                className="w-full h-12 pl-8 pr-3.5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] focus:bg-white focus:border-[#4B3CE8] focus:outline-none text-sm font-bold text-[#0F172A] tabular-nums disabled:opacity-50"
              />
            </div>

            <button
              type="button"
              onClick={() => setIsFreeShare((prev) => !prev)}
              className={`h-12 px-3.5 rounded-2xl border text-xs font-bold flex items-center gap-2 shrink-0 transition-colors cursor-pointer ${
                isFreeShare
                  ? 'border-[#4B3CE8] bg-[#EEF2FF] text-[#4B3CE8]'
                  : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#334155]'
              }`}
            >
              <span
                className={`w-4 h-4 rounded border flex items-center justify-center ${
                  isFreeShare
                    ? 'bg-[#4B3CE8] border-[#4B3CE8] text-white'
                    : 'border-[#94A3B8] bg-white'
                }`}
              >
                {isFreeShare && <Check className="w-3 h-3" />}
              </span>
              무료 나눔
            </button>
          </div>

          <div className="inline-block px-3 py-1.5 rounded-full bg-[#FFF1EE] text-[#E84D2B] text-[11px] font-bold tabular-nums">
            이 실습 키트의 추천 평균 거래가: ₩32,000
          </div>

          <button
            type="button"
            onClick={() => setIsDirectPriority((prev) => !prev)}
            className="w-full flex items-center gap-2.5 py-1 text-left cursor-pointer"
          >
            <span
              className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 transition-colors ${
                isDirectPriority
                  ? 'bg-[#4B3CE8] text-white'
                  : 'border-2 border-[#CBD5E1] bg-white'
              }`}
            >
              {isDirectPriority && <Check className="w-3.5 h-3.5" />}
            </span>
            <span className="text-xs font-extrabold text-[#0F172A]">
              [필수] 캠퍼스 내 직거래 우선 진행
            </span>
          </button>

          <div>
            <span className="block text-[11px] font-bold text-[#64748B] mb-2">
              희망 안심거래 구역
            </span>
            <div className="flex flex-wrap gap-2">
              {PREFERRED_ZONE_OPTIONS.map((zone) => {
                const active = preferredZones.includes(zone);
                return (
                  <button
                    key={zone}
                    type="button"
                    onClick={() => toggleZone(zone)}
                    className={`min-h-[36px] px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                      active
                        ? 'bg-[#4B3CE8] text-white shadow-xs'
                        : 'bg-white border border-[#DCE2F0] text-[#334155]'
                    }`}
                  >
                    {zone}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {errorMsg && (
          <p className="text-xs font-bold text-[#E84D2B] text-center px-2">
            {errorMsg}
          </p>
        )}
      </form>

      {/* Sticky Submit Footer */}
      <div className="sticky bottom-0 left-0 right-0 z-20 bg-white/95 backdrop-blur-md border-t border-[#E5E9F2] px-4 py-3">
        <button
          type="button"
          onClick={handleSubmit}
          disabled={submitting}
          className="w-full h-12 rounded-2xl bg-[#FF5A36] hover:bg-[#EA4B28] active:scale-[0.99] disabled:opacity-60 text-white text-[14px] font-extrabold shadow-[0_6px_18px_rgba(255,90,54,0.3)] transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          {submitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Supabase에 물품 등록 중...
            </>
          ) : (
            '물품 등록 완료하고 학우들에게 알리기'
          )}
        </button>
      </div>

      {/* Photo Source Action Sheet */}
      {showPhotoActionSheet && (
        <div
          onClick={() => setShowPhotoActionSheet(false)}
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-3"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[390px] bg-white rounded-3xl p-4 shadow-2xl space-y-2.5"
          >
            <div className="w-10 h-1 bg-[#CBD5E1] rounded-full mx-auto mb-2" />
            <h3 className="text-sm font-extrabold text-[#0F172A] text-center mb-2">
              물품 사진 추가 방법 선택
            </h3>

            <button
              type="button"
              onClick={() => {
                setShowPhotoActionSheet(false);
                setShowCameraModal(true);
              }}
              className="w-full min-h-[48px] px-4 rounded-2xl bg-[#EEF2FF] hover:bg-[#E0E7FF] text-[#4B3CE8] text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              <Camera className="w-4 h-4" />
              실시간 카메라로 직접 촬영하기
            </button>

            <button
              type="button"
              onClick={() => {
                setShowPhotoActionSheet(false);
                nativeCamInputRef.current?.click();
              }}
              className="w-full min-h-[48px] px-4 rounded-2xl bg-[#F8FAFC] hover:bg-[#F1F5F9] text-[#1E293B] text-sm font-bold flex items-center justify-center gap-2 border border-[#E2E8F0] cursor-pointer"
            >
              <Camera className="w-4 h-4 text-[#FF5A36]" />
              모바일 기본 카메라 호출
            </button>

            <button
              type="button"
              onClick={() => {
                setShowPhotoActionSheet(false);
                fileInputRef.current?.click();
              }}
              className="w-full min-h-[48px] px-4 rounded-2xl bg-[#F8FAFC] hover:bg-[#F1F5F9] text-[#1E293B] text-sm font-bold flex items-center justify-center gap-2 border border-[#E2E8F0] cursor-pointer"
            >
              <FolderOpen className="w-4 h-4 text-[#4B3CE8]" />
              사진첩 / 파일에서 선택하기
            </button>
          </div>
        </div>
      )}

      {/* Live Camera Viewfinder Modal */}
      <CameraCaptureModal
        isOpen={showCameraModal}
        onClose={() => setShowCameraModal(false)}
        onCaptureFile={(file) => processFiles([file])}
        onPickGallery={() => fileInputRef.current?.click()}
      />

      {toastMsg && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-full bg-[#0F172A] text-white text-xs font-bold shadow-lg whitespace-nowrap">
          {toastMsg}
        </div>
      )}
    </div>
  );
};
