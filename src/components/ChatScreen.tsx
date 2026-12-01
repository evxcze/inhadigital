import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BadgeCheck,
  Calendar,
  CalendarCheck,
  ChevronLeft,
  Clock,
  MoreVertical,
  Phone,
  Plane,
  Plus,
  Send,
  ShieldCheck,
  X,
  Zap,
} from 'lucide-react';
import { formatPriceKrw, formatTimeShort, SAFE_ZONES } from '../data/seedData';
import { CampusChatMessage, Listing, StudentProfile } from '../types/market';
import { SmartImage } from './SmartImage';

interface ChatScreenProps {
  profile: StudentProfile;
  listings: Listing[];
  activeListing: Listing;
  chats: CampusChatMessage[];
  onBack: () => void;
  onSelectListingRoom: (listing: Listing) => void;
  onOpenListingDetail: (listing: Listing) => void;
  onSendMessage: (payload: Omit<CampusChatMessage, 'id' | 'created_at'>) => Promise<void>;
}

export const ChatScreen: React.FC<ChatScreenProps> = ({
  profile,
  listings,
  activeListing,
  chats,
  onBack,
  onSelectListingRoom,
  onOpenListingDetail,
  onSendMessage,
}) => {
  const [inputText, setInputText] = useState('');
  const [sending, setSending] = useState(false);
  const [showMapModal, setShowMapModal] = useState(false);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [showRoomMenu, setShowRoomMenu] = useState(false);
  const [customTime, setCustomTime] = useState('화요일 12:20');
  const [customZone, setCustomZone] = useState('중앙도서관 1층 로비');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const roomMessages = useMemo(() => {
    return chats.filter((c) => c.listing_id === activeListing.id);
  }, [chats, activeListing.id]);

  const chatRooms = useMemo(() => {
    const ids = Array.from(new Set(['listing-4', activeListing.id, ...chats.map((c) => c.listing_id)]));
    return ids
      .map((id) => listings.find((l) => l.id === id))
      .filter((l): l is Listing => Boolean(l));
  }, [chats, listings, activeListing.id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [roomMessages.length]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 2500);
  };

  const counterpartyName =
    activeListing.seller_name === profile.displayName
      ? '조선해양과 23학번 이*민'
      : activeListing.seller_name;

  const counterpartyTemp =
    activeListing.seller_name === profile.displayName ? 99.1 : activeListing.seller_temp;

  const handleSendText = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = inputText.trim();
    if (!trimmed || sending) return;

    setSending(true);
    setInputText('');
    await onSendMessage({
      listing_id: activeListing.id,
      listing_title: activeListing.title,
      listing_price_krw: activeListing.price_krw,
      listing_image_url: activeListing.image_url,
      sender_name: profile.displayName,
      receiver_name: counterpartyName,
      message: trimmed,
      message_type: 'text',
      appointment_time: null,
      appointment_zone: null,
    });
    setSending(false);
  };

  const handleSendTimetableProposal = async () => {
    if (sending) return;
    setSending(true);
    await onSendMessage({
      listing_id: activeListing.id,
      listing_title: activeListing.title,
      listing_price_krw: activeListing.price_krw,
      listing_image_url: activeListing.image_url,
      sender_name: profile.displayName,
      receiver_name: counterpartyName,
      message: '화 12:20 도서관 1층 로비에서 만나요! 공강 시간에 맞춰 직거래 제안드립니다.',
      message_type: 'appointment_proposal',
      appointment_time: '화요일 12:20',
      appointment_zone: '중앙도서관 1층 로비',
    });
    setSending(false);
  };

  const handleConfirmCustomAppointment = async () => {
    setShowScheduleModal(false);
    await onSendMessage({
      listing_id: activeListing.id,
      listing_title: activeListing.title,
      listing_price_krw: activeListing.price_krw,
      listing_image_url: activeListing.image_url,
      sender_name: profile.displayName,
      receiver_name: counterpartyName,
      message: `직거래 약속이 확정되었습니다: ${customTime} (${customZone})`,
      message_type: 'appointment_confirmed',
      appointment_time: customTime,
      appointment_zone: customZone,
    });
    showToast('캠퍼스 직거래 약속이 확정되었습니다!');
  };

  const handleSafePay = async () => {
    await onSendMessage({
      listing_id: activeListing.id,
      listing_title: activeListing.title,
      listing_price_krw: activeListing.price_krw,
      listing_image_url: activeListing.image_url,
      sender_name: profile.displayName,
      receiver_name: counterpartyName,
      message: `인하 안전페이 에스크로 결제를 요청했습니다 (${formatPriceKrw(
        activeListing.price_krw,
        activeListing.is_free_share
      )}). 직거래 확인 후 즉시 정산됩니다.`,
      message_type: 'safe_pay',
      appointment_time: null,
      appointment_zone: null,
    });
    showToast('인하 안전페이 에스크로 안심결제가 연결되었습니다.');
  };

  return (
    <div className="flex-1 bg-[#F7F9FF] flex flex-col min-h-full relative">
      {/* Top Chat Header */}
      <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-[#EAEEF8] px-3.5 py-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onBack}
            aria-label="뒤로 가기"
            className="w-9 h-9 rounded-full bg-[#F8FAFC] flex items-center justify-center text-[#0F172A] shrink-0 cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="relative shrink-0">
            <div className="w-10 h-10 rounded-full bg-[#EEF2FF] text-[#4B3CE8] font-extrabold text-sm flex items-center justify-center">
              {counterpartyName.slice(-3, -2) || '이'}
            </div>
            <BadgeCheck className="w-4 h-4 text-[#4B3CE8] fill-white absolute -bottom-0.5 -right-0.5" />
          </div>

          <div className="min-w-0">
            <h1 className="text-[14px] font-extrabold text-[#0F172A] truncate">
              {counterpartyName}
            </h1>
            <div className="flex items-center gap-1 text-[11px] font-bold text-[#FF5A36] tabular-nums">
              <Plane className="w-3 h-3 -rotate-12" />
              <span>{counterpartyTemp.toFixed(1)}°C</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => showToast('안심번호 캠퍼스 통화가 연결 준비 중입니다.')}
            aria-label="안심통화"
            className="w-9 h-9 rounded-full bg-[#F8FAFC] flex items-center justify-center text-[#334155] cursor-pointer"
          >
            <Phone className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setShowRoomMenu((prev) => !prev)}
            aria-label="채팅방 목록"
            className="w-9 h-9 rounded-full bg-[#F8FAFC] flex items-center justify-center text-[#334155] cursor-pointer"
          >
            <MoreVertical className="w-4 h-4" />
          </button>
        </div>

        {showRoomMenu && (
          <div className="absolute top-14 right-3 w-64 bg-white rounded-2xl shadow-xl border border-[#E5E9F2] p-2 z-30">
            <p className="px-2.5 py-1.5 text-[11px] font-bold text-[#64748B]">
              진행 중인 캠퍼스 직거래방
            </p>
            {chatRooms.map((room) => (
              <button
                key={room.id}
                type="button"
                onClick={() => {
                  onSelectListingRoom(room);
                  setShowRoomMenu(false);
                }}
                className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold truncate cursor-pointer ${
                  room.id === activeListing.id
                    ? 'bg-[#EEF2FF] text-[#4B3CE8]'
                    : 'text-[#1E293B] hover:bg-[#F8FAFC]'
                }`}
              >
                {room.title}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* Chat Body */}
      <div className="flex-1 px-4 pt-3 pb-24 space-y-3 overflow-y-auto">
        {/* Pinned Item Summary Card */}
        <button
          type="button"
          onClick={() => onOpenListingDetail(activeListing)}
          className="w-full text-left bg-white rounded-2xl p-3 border border-[#EAEEF8] shadow-xs flex items-center justify-between gap-3 cursor-pointer"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 rounded-xl overflow-hidden bg-[#F1F5F9] shrink-0">
              <SmartImage
                src={activeListing.image_url}
                alt={activeListing.title}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="min-w-0">
              <p className="text-[13px] font-extrabold text-[#0F172A] truncate">
                {activeListing.title}
              </p>
              <p className="text-[14px] font-extrabold text-[#0F172A] tabular-nums mt-0.5">
                {formatPriceKrw(activeListing.price_krw, activeListing.is_free_share)}
              </p>
            </div>
          </div>

          <span className="px-2.5 py-1 rounded-full bg-[#4B3CE8] text-white text-[11px] font-bold shrink-0">
            {activeListing.status === 'reserved' ? '예약진행중' : '거래가능'}
          </span>
        </button>

        {/* Timetable Overlap Card */}
        <div className="rounded-3xl bg-[#F4F6FF] border-2 border-[#7C71F5]/60 p-4 space-y-2.5">
          <div className="flex items-center gap-1.5 text-[13px] font-extrabold text-[#4B3CE8]">
            <span className="w-5 h-5 rounded-full bg-[#4B3CE8] text-white flex items-center justify-center">
              <Clock className="w-3 h-3" />
            </span>
            <Zap className="w-3.5 h-3.5 text-[#FF8A00] fill-[#FF8A00]" />
            <span>공강 시간표 겹침 자동 감지!</span>
          </div>

          <p className="text-[11.5px] font-semibold text-[#334155]">
            판매자: 화요일 3~4교시 공강 vs 구매자: 화요일 3교시 공강
          </p>

          <div className="rounded-xl bg-[#D93814] text-white px-3.5 py-2 text-xs font-bold text-center">
            화요일 12:15 ~ 12:50 사이에 35분 공강이 일치합니다!
          </div>

          <button
            type="button"
            onClick={handleSendTimetableProposal}
            className="w-full min-h-[42px] rounded-2xl bg-white hover:bg-[#EEF2FF] border border-[#C7D2FE] text-[#4B3CE8] text-xs font-extrabold transition-colors cursor-pointer px-3"
          >
            [화 12:20 도서관 1층 로비에서 만나요] 제안 전송
          </button>
        </div>

        {/* Real-time Message Stream */}
        <div className="space-y-3 pt-1">
          {roomMessages.map((msg) => {
            const isMine = msg.sender_name === profile.displayName;

            if (msg.message_type === 'appointment_confirmed') {
              return (
                <div
                  key={msg.id}
                  className="bg-white rounded-3xl p-4 border border-[#EAEEF8] shadow-[0_6px_16px_rgba(15,23,42,0.04)] space-y-2.5"
                >
                  <div className="flex items-start gap-2.5">
                    <div className="w-6 h-6 rounded-lg bg-[#EEF2FF] text-[#4B3CE8] flex items-center justify-center shrink-0 mt-0.5">
                      <CalendarCheck className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-[13px] font-extrabold text-[#0F172A] leading-snug">
                        🗓️ 직거래 약속이 확정되었습니다:{' '}
                        {msg.appointment_time || '화요일 12:20'} (
                        {msg.appointment_zone || '중앙도서관 1층 로비'})
                      </p>
                      <p className="text-[11px] text-[#64748B] mt-1">
                        알림: 거래 10분 전에 푸시 알림을 보내드립니다.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowMapModal(true)}
                    className="w-full min-h-[40px] rounded-xl bg-[#EEF2FF] hover:bg-[#E0E7FF] text-[#4B3CE8] text-xs font-extrabold transition-colors cursor-pointer"
                  >
                    캠퍼스 안심존 지도 보기
                  </button>
                </div>
              );
            }

            if (msg.message_type === 'safe_pay') {
              return (
                <div
                  key={msg.id}
                  className="bg-[#FFF4F1] rounded-2xl p-3.5 border border-[#FFD6CC] text-xs text-[#9A240B] space-y-1"
                >
                  <div className="flex items-center gap-1.5 font-extrabold">
                    <ShieldCheck className="w-4 h-4 text-[#FF5A36]" />
                    <span>인하 안전페이 에스크로</span>
                  </div>
                  <p className="leading-relaxed font-medium">{msg.message}</p>
                </div>
              );
            }

            return (
              <div
                key={msg.id}
                className={`flex items-end gap-1.5 ${
                  isMine ? 'justify-end' : 'justify-start'
                }`}
              >
                {isMine && (
                  <span className="text-[10px] text-[#94A3B8] tabular-nums pb-1">
                    {formatTimeShort(msg.created_at)}
                  </span>
                )}

                <div
                  className={`max-w-[78%] px-4 py-3 text-[13px] leading-relaxed font-medium shadow-xs ${
                    isMine
                      ? 'bg-[#4B3CE8] text-white rounded-2xl rounded-br-sm'
                      : 'bg-white text-[#1E293B] border border-[#EAEEF8] rounded-2xl rounded-bl-sm'
                  }`}
                >
                  {msg.message}
                </div>

                {!isMine && (
                  <span className="text-[10px] text-[#94A3B8] tabular-nums pb-1">
                    {formatTimeShort(msg.created_at)}
                  </span>
                )}
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Bottom Composer */}
      <form
        onSubmit={handleSendText}
        className="sticky bottom-0 left-0 right-0 z-20 bg-white border-t border-[#EAEEF8] px-3 py-2.5 flex items-center gap-1.5"
      >
        <button
          type="button"
          onClick={() =>
            setInputText('혹시 공강 시간에 7호관 앞에서도 직거래 가능하신가요?')
          }
          aria-label="빠른 문구 넣기"
          className="w-9 h-9 rounded-full bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#475569] flex items-center justify-center shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => setShowScheduleModal(true)}
          aria-label="직거래 일정 잡기"
          className="w-9 h-9 rounded-full bg-[#EEF2FF] hover:bg-[#E0E7FF] text-[#4B3CE8] flex items-center justify-center shrink-0 cursor-pointer"
        >
          <Calendar className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={handleSafePay}
          className="h-9 px-2.5 rounded-full bg-[#EEF2FF] hover:bg-[#E0E7FF] text-[#4B3CE8] text-[11px] font-extrabold whitespace-nowrap shrink-0 cursor-pointer"
        >
          인하 안전페이
        </button>

        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="메시지를 입력하세요..."
          className="flex-1 min-w-0 h-10 px-3.5 rounded-full bg-[#F4F6FB] text-[13px] font-medium text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#4B3CE8]/30"
        />

        <button
          type="submit"
          disabled={!inputText.trim() || sending}
          aria-label="메시지 전송"
          className="w-10 h-10 rounded-full bg-[#FF5A36] hover:bg-[#EA4B28] disabled:opacity-45 text-white flex items-center justify-center shrink-0 shadow-sm cursor-pointer"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>

      {/* Campus Safe Zone Map Modal */}
      {showMapModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-[380px] bg-white rounded-3xl p-5 shadow-2xl space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#0F172A]">
                인하공전 캠퍼스 안심존 지도
              </h3>
              <button
                type="button"
                onClick={() => setShowMapModal(false)}
                className="w-8 h-8 rounded-full bg-[#F1F5F9] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2">
              {SAFE_ZONES.map((z) => (
                <div
                  key={z.id}
                  className="p-3 rounded-2xl bg-[#F4F7FF] border border-[#E2E8F8]"
                >
                  <p className="text-xs font-extrabold text-[#4B3CE8]">{z.label}</p>
                  <p className="text-[11px] text-[#475569] mt-0.5">{z.cctvNote}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Custom Appointment Picker Modal */}
      {showScheduleModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-3">
          <div className="w-full max-w-[380px] bg-white rounded-3xl p-5 shadow-2xl space-y-3.5">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#0F172A]">
                공강 직거래 약속 확정하기
              </h3>
              <button
                type="button"
                onClick={() => setShowScheduleModal(false)}
                className="w-8 h-8 rounded-full bg-[#F1F5F9] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#334155] mb-1.5">
                만날 시간
              </label>
              <input
                type="text"
                value={customTime}
                onChange={(e) => setCustomTime(e.target.value)}
                className="w-full h-11 px-3.5 rounded-2xl border border-[#DCE2F0] text-sm font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#334155] mb-1.5">
                안심 직거래 구역
              </label>
              <div className="flex flex-wrap gap-1.5">
                {SAFE_ZONES.map((z) => (
                  <button
                    key={z.id}
                    type="button"
                    onClick={() => setCustomZone(z.shortName)}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                      customZone === z.shortName
                        ? 'bg-[#4B3CE8] text-white'
                        : 'bg-[#F1F5F9] text-[#334155]'
                    }`}
                  >
                    {z.shortName}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={handleConfirmCustomAppointment}
              className="w-full h-12 rounded-2xl bg-[#FF5A36] text-white text-sm font-extrabold cursor-pointer"
            >
              직거래 약속 확정 전송
            </button>
          </div>
        </div>
      )}

      {toastMsg && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-full bg-[#0F172A] text-white text-xs font-bold shadow-lg whitespace-nowrap">
          {toastMsg}
        </div>
      )}
    </div>
  );
};
