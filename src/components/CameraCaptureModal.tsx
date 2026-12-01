import React, { useEffect, useRef, useState } from 'react';
import { Camera, Check, Image as ImageIcon, RefreshCw, RotateCcw, X } from 'lucide-react';

interface CameraCaptureModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCaptureFile: (file: File) => void;
  onPickGallery: () => void;
}

export const CameraCaptureModal: React.FC<CameraCaptureModalProps> = ({
  isOpen,
  onClose,
  onCaptureFile,
  onPickGallery,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const nativeCameraInputRef = useRef<HTMLInputElement | null>(null);

  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [cameraReady, setCameraReady] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [capturedPreview, setCapturedPreview] = useState<string | null>(null);
  const [capturedFile, setCapturedFile] = useState<File | null>(null);

  const stopStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraReady(false);
  };

  const startCamera = async (mode: 'environment' | 'user') => {
    stopStream();
    setCameraError(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError('현재 브라우저에서 실시간 카메라 뷰파인더를 지원하지 않습니다. 아래 기기 카메라 호출 또는 사진첩을 이용해 주세요.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: mode },
          width: { ideal: 1280 },
          height: { ideal: 960 },
        },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraReady(true);
    } catch {
      setCameraError('카메라 권한이 거부되었거나 연결된 카메라가 없습니다. 기기 카메라 촬영 또는 앨범에서 사진을 선택할 수 있습니다.');
    }
  };

  useEffect(() => {
    if (!isOpen) {
      stopStream();
      setCapturedPreview(null);
      setCapturedFile(null);
      setCameraError(null);
      return;
    }
    if (!capturedPreview) {
      startCamera(facingMode);
    }
    return () => {
      stopStream();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, facingMode]);

  if (!isOpen) return null;

  const handleShutter = () => {
    const video = videoRef.current;
    if (!video || !cameraReady) return;
    const width = video.videoWidth || 1080;
    const height = video.videoHeight || 810;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, width, height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    canvas.toBlob(
      (blob) => {
        if (blob) {
          const file = new File([blob], `inhatc_camera_${Date.now()}.jpg`, {
            type: 'image/jpeg',
          });
          setCapturedFile(file);
          setCapturedPreview(dataUrl);
          stopStream();
        }
      },
      'image/jpeg',
      0.9
    );
  };

  const handleRetake = () => {
    setCapturedPreview(null);
    setCapturedFile(null);
    startCamera(facingMode);
  };

  const handleConfirmCapture = () => {
    if (capturedFile) {
      onCaptureFile(capturedFile);
      onClose();
    }
  };

  const handleNativeCameraChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onCaptureFile(file);
      onClose();
    }
    e.target.value = '';
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3">
      <div className="w-full max-w-[400px] bg-[#111827] text-white rounded-3xl overflow-hidden shadow-2xl border border-white/10">
        <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
          <div className="flex items-center gap-2">
            <Camera className="w-4 h-4 text-[#FF5A36]" />
            <span className="text-sm font-bold">물품 실물 촬영</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="카메라 닫기"
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="relative aspect-[4/3] bg-black flex items-center justify-center overflow-hidden">
          {capturedPreview ? (
            <img
              src={capturedPreview}
              alt="촬영된 물품 미리보기"
              className="w-full h-full object-cover"
            />
          ) : cameraError ? (
            <div className="px-6 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-white/10 mx-auto flex items-center justify-center">
                <Camera className="w-6 h-6 text-[#FF5A36]" />
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">{cameraError}</p>
              <div className="flex flex-col gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => nativeCameraInputRef.current?.click()}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#FF5A36] text-white text-xs font-semibold cursor-pointer"
                >
                  기본 카메라 앱으로 촬영하기
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onPickGallery();
                  }}
                  className="w-full py-2.5 px-4 rounded-xl bg-white/15 text-white text-xs font-semibold cursor-pointer"
                >
                  사진첩 / 파일에서 선택하기
                </button>
              </div>
            </div>
          ) : (
            <>
              <video
                ref={videoRef}
                playsInline
                muted
                autoPlay
                className="w-full h-full object-cover"
              />
              {!cameraReady && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/60 text-xs text-slate-300">
                  카메라 뷰파인더 연결 중...
                </div>
              )}
              <div className="pointer-events-none absolute inset-4 border border-white/25 rounded-2xl" />
            </>
          )}
        </div>

        <input
          ref={nativeCameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleNativeCameraChange}
          className="hidden"
        />

        <div className="px-5 py-4 bg-[#0B101B] flex items-center justify-between gap-3">
          {capturedPreview ? (
            <>
              <button
                type="button"
                onClick={handleRetake}
                className="flex-1 min-h-[44px] rounded-xl bg-white/10 hover:bg-white/15 text-sm font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                다시 찍기
              </button>
              <button
                type="button"
                onClick={handleConfirmCapture}
                className="flex-1 min-h-[44px] rounded-xl bg-[#FF5A36] hover:bg-[#EA4B28] text-sm font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                이 사진 사용
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onPickGallery();
                }}
                className="min-h-[44px] px-3 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-medium flex items-center gap-1.5 cursor-pointer"
              >
                <ImageIcon className="w-4 h-4" />
                앨범
              </button>

              <button
                type="button"
                onClick={handleShutter}
                disabled={!cameraReady}
                aria-label="사진 촬영"
                className="w-14 h-14 rounded-full border-4 border-white bg-[#FF5A36] disabled:opacity-40 active:scale-95 transition-transform flex items-center justify-center cursor-pointer"
              >
                <span className="w-10 h-10 rounded-full border border-white/40" />
              </button>

              <button
                type="button"
                onClick={() =>
                  setFacingMode((prev) => (prev === 'environment' ? 'user' : 'environment'))
                }
                className="min-h-[44px] px-3 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-medium flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                전환
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
