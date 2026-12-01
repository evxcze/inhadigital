import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Lock, Plane, QrCode, ShieldCheck, Timer } from 'lucide-react';
import { DEFAULT_STUDENT_PROFILE, ONBOARDING_ILLUSTRATION_URL } from '../data/seedData';
import { StudentProfile } from '../types/market';
import { SmartImage } from './SmartImage';

interface OnboardingScreenProps {
  onComplete: (profile: StudentProfile) => void;
}

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({ onComplete }) => {
  const [authTab, setAuthTab] = useState<'webmail' | 'qr'>('webmail');
  const [email, setEmail] = useState('202245012@itc.ac.kr');
  const [otpDigits, setOtpDigits] = useState<string[]>(['4', '8', '2', '9', '', '']);
  const [secondsLeft, setSecondsLeft] = useState(179); // 02:59
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [resendNotice, setResendNotice] = useState<string | null>(null);
  const [qrScanned, setQrScanned] = useState(false);

  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const formatCountdown = (totalSec: number) => {
    const mm = String(Math.floor(totalSec / 60)).padStart(2, '0');
    const ss = String(totalSec % 60).padStart(2, '0');
    return `${mm}:${ss}`;
  };

  const handleOtpChange = (index: number, value: string) => {
    const cleaned = value.replace(/[^0-9]/g, '');
    if (!cleaned) {
      const next = [...otpDigits];
      next[index] = '';
      setOtpDigits(next);
      return;
    }

    if (cleaned.length > 1) {
      const next = [...otpDigits];
      cleaned
        .slice(0, 6 - index)
        .split('')
        .forEach((char, offset) => {
          next[index + offset] = char;
        });
      setOtpDigits(next);
      const focusTarget = Math.min(5, index + cleaned.length);
      inputRefs.current[focusTarget]?.focus();
      setErrorMsg(null);
      return;
    }

    const next = [...otpDigits];
    next[index] = cleaned;
    setOtpDigits(next);
    setErrorMsg(null);
    if (index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleResend = () => {
    setSecondsLeft(179);
    setOtpDigits(['4', '8', '2', '9', '1', '7']);
    setErrorMsg(null);
    setResendNotice('학교 웹메일로 새 인증번호 6자리를 발송했습니다.');
    window.setTimeout(() => setResendNotice(null), 3000);
  };

  const handleSubmit = () => {
    if (authTab === 'webmail') {
      const trimmed = email.trim().toLowerCase();
      if (!trimmed.endsWith('@itc.ac.kr')) {
        setErrorMsg('인하공업전문대학 공식 웹메일(@itc.ac.kr) 계정만 인증 가능합니다.');
        return;
      }
      const code = otpDigits.join('');
      if (code.length < 4) {
        setErrorMsg('인증번호 6자리를 입력해 주세요.');
        return;
      }
      const studentId = trimmed.split('@')[0] || DEFAULT_STUDENT_PROFILE.studentId;
      const yearPrefix = studentId.slice(2, 4) || '22';
      onComplete({
        ...DEFAULT_STUDENT_PROFILE,
        email: trimmed,
        studentId,
        classYear: `${yearPrefix}학번`,
        displayName: `컴퓨터정보과 ${yearPrefix}학번 김*하`,
        authMethod: 'webmail',
      });
      return;
    }

    onComplete({
      ...DEFAULT_STUDENT_PROFILE,
      authMethod: 'qr',
    });
  };

  return (
    <div className="min-h-full bg-gradient-to-b from-[#F4F7FF] via-[#F7F9FF] to-[#FFFFFF] flex flex-col justify-between px-5 pt-4 pb-6">
      <div>
        {/* Header Brand Bar */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#4B3CE8] flex items-center justify-center shadow-sm">
              <Plane className="w-5 h-5 text-white -rotate-12" />
            </div>
            <span className="text-[17px] font-extrabold text-[#4B3CE8] tracking-tight">
              인하공전 마켓
            </span>
          </div>
          <span className="px-3 py-1 rounded-full bg-[#E8ECFF] text-[#4B3CE8] text-xs font-bold">
            재학생 전용
          </span>
        </div>

        {/* Hero Copy */}
        <h1 className="text-[22px] leading-[1.35] font-extrabold text-[#0F172A] tracking-tight mb-2">
          외부인 0%, 오직 인하공전 학우들만의 안전한 실습·캠퍼스 장터
        </h1>
        <p className="text-[13px] text-[#64748B] font-medium mb-4">
          학교 웹메일(@itc.ac.kr) 또는 모바일 학생증으로 3초 만에 인증하세요
        </p>

        {/* Campus Illustration Card */}
        <div className="rounded-2xl overflow-hidden bg-white border border-[#E6ECFA] shadow-[0_6px_20px_rgba(75,60,232,0.06)] mb-4">
          <SmartImage
            src={ONBOARDING_ILLUSTRATION_URL}
            alt="인하공전 캠퍼스 직거래 일러스트"
            className="w-full h-[148px] object-cover object-center"
            fallbackLabel="인하공전 캠퍼스 직거래"
          />
        </div>

        {/* Auth Card */}
        <div className="bg-white rounded-3xl p-4 border border-[#E7ECF8] shadow-[0_10px_28px_rgba(15,23,42,0.05)] mb-3">
          {/* Tabs */}
          <div className="grid grid-cols-2 gap-1 p-1 rounded-2xl bg-[#F3F5FB] mb-4">
            <button
              type="button"
              onClick={() => {
                setAuthTab('webmail');
                setErrorMsg(null);
              }}
              className={`min-h-[40px] rounded-xl text-xs font-bold transition-all cursor-pointer ${
                authTab === 'webmail'
                  ? 'bg-white text-[#4B3CE8] shadow-sm'
                  : 'text-[#64748B] hover:text-[#1E293B]'
              }`}
            >
              웹메일 인증
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthTab('qr');
                setErrorMsg(null);
              }}
              className={`min-h-[40px] rounded-xl text-xs font-bold transition-all cursor-pointer ${
                authTab === 'qr'
                  ? 'bg-white text-[#4B3CE8] shadow-sm'
                  : 'text-[#64748B] hover:text-[#1E293B]'
              }`}
            >
              모바일 학생증 QR
            </button>
          </div>

          {authTab === 'webmail' ? (
            <div>
              <div className="flex items-center justify-between mb-2">
                <label
                  htmlFor="itc-email-input"
                  className="text-xs font-bold text-[#1E293B]"
                >
                  포털 이메일 인증
                </label>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FFF1EE] text-[#E84D2B] text-[11px] font-bold tabular-nums">
                  <Timer className="w-3 h-3" />
                  남은 시간 {formatCountdown(secondsLeft)}
                </span>
              </div>

              <input
                id="itc-email-input"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setErrorMsg(null);
                }}
                placeholder="학번@itc.ac.kr"
                className="w-full h-12 px-3.5 rounded-2xl border-2 border-[#4B3CE8]/70 focus:border-[#4B3CE8] focus:outline-none text-sm font-semibold text-[#0F172A] bg-white mb-3.5"
              />

              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-semibold text-[#64748B]">
                  인증번호 6자리 입력
                </span>
                <button
                  type="button"
                  onClick={handleResend}
                  className="text-[11px] font-bold text-[#4B3CE8] hover:underline cursor-pointer py-1 px-1"
                >
                  재전송
                </button>
              </div>

              <div className="grid grid-cols-6 gap-2 mb-3.5">
                {otpDigits.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={(el) => {
                      inputRefs.current[idx] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={digit}
                    aria-label={`인증번호 ${idx + 1}번째 자리`}
                    onChange={(e) => handleOtpChange(idx, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                    className={`h-12 rounded-2xl text-center text-base font-extrabold tabular-nums transition-colors focus:outline-none ${
                      digit
                        ? 'border-2 border-[#4B3CE8] bg-white text-[#0F172A]'
                        : 'border border-[#E2E8F0] bg-[#F5F7FC] text-[#64748B] focus:border-[#4B3CE8]'
                    }`}
                  />
                ))}
              </div>

              {resendNotice && (
                <p className="text-[11px] font-semibold text-[#4B3CE8] mb-2 text-center">
                  {resendNotice}
                </p>
              )}

              {errorMsg && (
                <p className="text-[11px] font-semibold text-[#E84D2B] mb-2 text-center">
                  {errorMsg}
                </p>
              )}

              <button
                type="button"
                onClick={() => setAuthTab('qr')}
                className="w-full min-h-[40px] flex items-center justify-center gap-1.5 text-xs font-bold text-[#4B3CE8] hover:bg-[#F4F6FF] rounded-xl transition-colors cursor-pointer"
              >
                <QrCode className="w-4 h-4" />
                스마트캠퍼스 모바일 학생증 QR 간편인증
              </button>
            </div>
          ) : (
            <div className="py-2 text-center">
              <div className="w-36 h-36 mx-auto rounded-2xl bg-[#F4F7FF] border-2 border-dashed border-[#4B3CE8]/40 flex flex-col items-center justify-center mb-3 relative overflow-hidden">
                <QrCode className="w-16 h-16 text-[#4B3CE8]" />
                {qrScanned && (
                  <div className="absolute inset-0 bg-[#4B3CE8]/90 text-white flex flex-col items-center justify-center gap-1">
                    <CheckCircle2 className="w-8 h-8" />
                    <span className="text-xs font-bold">재학생 확인 완료</span>
                  </div>
                )}
              </div>
              <p className="text-xs font-bold text-[#0F172A] mb-1">
                인하공전 스마트캠퍼스 모바일 학생증
              </p>
              <p className="text-[11px] text-[#64748B] mb-3">
                컴퓨터정보과 · 학번 202245012 · 2026-2학기 재학
              </p>
              <button
                type="button"
                onClick={() => setQrScanned(true)}
                className="px-4 py-2 rounded-xl bg-[#EEF1FF] text-[#4B3CE8] text-xs font-bold hover:bg-[#E2E7FF] transition-colors cursor-pointer"
              >
                {qrScanned ? 'QR 인증 스캔 완료됨' : '모바일 학생증 QR 불러오기'}
              </button>
            </div>
          )}
        </div>

        {/* Security Assurance Banner */}
        <div className="rounded-2xl bg-[#EEF1FF] px-4 py-3 flex items-center justify-center gap-2 mb-5">
          <Lock className="w-4 h-4 text-[#4B3CE8] shrink-0" />
          <span className="text-xs font-bold text-[#4B3CE8]">
            외부인 거래 시도 100% 원천 차단 / 재학생 신원 보증
          </span>
        </div>
      </div>

      {/* Bottom CTA */}
      <button
        type="button"
        onClick={handleSubmit}
        className="w-full min-h-[52px] rounded-2xl bg-[#FF5A36] hover:bg-[#EA4B28] active:scale-[0.99] text-white text-[15px] font-bold shadow-[0_8px_22px_rgba(255,90,54,0.32)] transition-all flex items-center justify-center gap-2 cursor-pointer"
      >
        <ShieldCheck className="w-5 h-5" />
        인하공전 학생 인증하고 시작하기
      </button>
    </div>
  );
};
