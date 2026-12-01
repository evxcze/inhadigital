import { CampusChatMessage, Listing, SafeZone, StudentProfile } from '../types/market';

export const ONBOARDING_ILLUSTRATION_URL = '/src/assets/images/onboarding_campus_1796112681606.jpg';

export const MARKET_CATEGORIES = [
  '전체',
  '실습 기자재·공구',
  '전자·회로 키트',
  '항공·기계 유니폼',
  '전공서적·족보',
  '무료 나눔',
] as const;

export const INHATC_DEPARTMENTS = [
  '정보통신공학과',
  '항공정비과',
  '컴퓨터정보과',
  '기계과',
  '전자공학과',
  '조선해양과',
  '건축과',
  '화학생명공학과',
  '항공경영과',
] as const;

export const ITEM_CONDITIONS = [
  '새상품급',
  '실습 1학기 사용',
  '부품 일부 사용',
  '고장/부품용',
] as const;

export const CAMPUS_LOCATIONS = [
  '인하공전 7호관 앞 · 800m',
  '중앙도서관 앞 · 300m',
  '학생회관 라운지 · 500m',
  '본관 앞 잔디광장 · 650m',
] as const;

export const SAFE_ZONES: SafeZone[] = [
  {
    id: 'library',
    number: 1,
    label: '① 중앙도서관 1층 로비 쉼터',
    shortName: '도서관 로비',
    cctvNote: 'CCTV 4대 상시 녹화 · 경비데스크 인접',
    buildingCode: '도서관',
  },
  {
    id: 'student-hall',
    number: 2,
    label: '② 학생회관 라운지',
    shortName: '학생회관',
    cctvNote: '유동 학우 다수 · 1층 안심존',
    buildingCode: '학생회관',
  },
  {
    id: 'building-7',
    number: 3,
    label: '③ 7호관(종합실습관) 정문',
    shortName: '7호관 앞',
    cctvNote: '공학계열 실습 직거래 최다 구역',
    buildingCode: '7호관',
  },
  {
    id: 'main-lawn',
    number: 4,
    label: '④ 본관 앞 잔디광장',
    shortName: '본관 잔디광장',
    cctvNote: '야간 조명 및 캠퍼스 순찰 동선',
    buildingCode: '본관',
  },
];

export const LIVE_TRADE_TICKERS = [
  '방금 항공정비과 학우가 종합실습관 앞에서 토크렌치를 직거래했습니다! 🛠️',
  '전자공학과 학우가 중앙도서관 로비에서 아두이노 센서 키트 거래를 완료했어요 ⚡',
  '기계과 21학번 선배가 실습복 무료 나눔을 등록했습니다 🎓',
];

export const DEFAULT_STUDENT_PROFILE: StudentProfile = {
  email: '202245012@itc.ac.kr',
  studentId: '202245012',
  name: '김*하',
  department: '컴퓨터정보과',
  classYear: '22학번',
  displayName: '컴퓨터정보과 22학번 김*하',
  mannerTemp: 98.4,
  verifiedSemester: '2026-2학기 갱신됨',
  authMethod: 'webmail',
};

const now = Date.now();

export const SEED_LISTINGS: Listing[] = [
  {
    id: 'listing-1',
    title: '디지털공학실습 풀세트 (작동 확인)',
    description:
      '전자공학과 2학년 디지털공학실습 과목에서 사용한 디지털 멀티미터 + 브레드보드 + 점퍼선/LED 풀세트입니다. 전원 및 도통 테스트 완료했고 바로 실습 투입 가능합니다.',
    price_krw: 28000,
    is_free_share: false,
    category: '전자·회로 키트',
    department: '전자공학과',
    course_tag: '디지털공학실습',
    item_condition: '실습 1학기 사용',
    seller_name: '전자공학 22학번 박*준',
    seller_badge: '학생증 인증 완료 · 거래 19회 무사고',
    seller_temp: 97.8,
    campus_zone: '도서관 앞',
    preferred_zones: ['도서관 로비', '7호관 앞'],
    urgency_badge: null,
    image_url: '/src/assets/images/item_multimeter_kit_1796112681402.jpg',
    image_urls: [
      '/src/assets/images/item_multimeter_kit_1796112681402.jpg',
      '/src/assets/images/item_oscilloscope_kit_1796112683161.jpg',
    ],
    is_direct_trade_priority: true,
    status: 'active',
    likes_count: 8,
    created_at: new Date(now - 1000 * 60 * 18).toISOString(),
  },
  {
    id: 'listing-2',
    title: '기계과 공식 돕바 L사이즈 (드라이 완료)',
    description:
      '기계과 공식 학과 돕바 L사이즈입니다. 173~180cm 학우분들께 여유 있게 맞습니다. 드라이클리닝 완료해서 바로 착용 가능하며 지퍼/보온 상태 최상입니다.',
    price_krw: 45000,
    is_free_share: false,
    category: '항공·기계 유니폼',
    department: '기계과',
    course_tag: '기계공작법실습',
    item_condition: '새상품급',
    seller_name: '기계과 21학번 정*훈',
    seller_badge: '학생증 인증 완료 · 거래 26회 무사고',
    seller_temp: 98.9,
    campus_zone: '7호관 앞',
    preferred_zones: ['7호관 앞', '학생회관'],
    urgency_badge: '오늘 직거래 가능',
    image_url: '/src/assets/images/item_dept_jacket_1796112682034.jpg',
    image_urls: ['/src/assets/images/item_dept_jacket_1796112682034.jpg'],
    is_direct_trade_priority: true,
    status: 'active',
    likes_count: 15,
    created_at: new Date(now - 1000 * 60 * 3).toISOString(),
  },
  {
    id: 'listing-3',
    title: '항공전자실습 오실로스코프 프로브 키트 + 실습교재',
    description:
      '지난 학기 A+ 받은 항공전자실습 수업에 사용했습니다.\n부품 누락 전혀 없고 리드선 모두 정상 작동합니다. 실습 필기 정리된 교재도 함께 드립니다.',
    price_krw: 35000,
    is_free_share: false,
    category: '실습 기자재·공구',
    department: '항공정비과',
    course_tag: '항공전자실습',
    item_condition: '실습 1학기 사용',
    seller_name: '항공정비과 21학번 최*우',
    seller_badge: '학생증 인증 완료 · 거래 34회 무사고',
    seller_temp: 98.6,
    campus_zone: '중앙도서관 1층 로비 쉼터',
    preferred_zones: ['도서관 로비', '7호관 앞', '학생회관'],
    urgency_badge: '오늘 직거래 가능',
    image_url: '/src/assets/images/item_oscilloscope_kit_1796112683161.jpg',
    image_urls: [
      '/src/assets/images/item_oscilloscope_kit_1796112683161.jpg',
      '/src/assets/images/item_multimeter_kit_1796112681402.jpg',
      '/src/assets/images/item_drafting_set_1796112682722.jpg',
      '/src/assets/images/item_dept_jacket_1796112682034.jpg',
    ],
    is_direct_trade_priority: true,
    status: 'active',
    likes_count: 14,
    created_at: new Date(now - 1000 * 60 * 45).toISOString(),
  },
  {
    id: 'listing-4',
    title: '선박설계제도용 삼각자 & 커팅매트!',
    description:
      '조선해양과 1~2학년 선박설계제도 실습 필수 세트입니다. A3 커팅매트, 대형 아크릴 삼각자 2종, 스테인리스 스케일자 모두 흠집 없이 깨끗합니다.',
    price_krw: 18000,
    is_free_share: false,
    category: '실습 기자재·공구',
    department: '조선해양과',
    course_tag: '선박설계제도',
    item_condition: '실습 1학기 사용',
    seller_name: '조선해양과 23학번 이*민',
    seller_badge: '학생증 인증 완료 · 거래 42회 무사고',
    seller_temp: 99.1,
    campus_zone: '도서관 로비',
    preferred_zones: ['도서관 로비', '학생회관'],
    urgency_badge: '예약중',
    image_url: '/src/assets/images/item_drafting_set_1796112682722.jpg',
    image_urls: ['/src/assets/images/item_drafting_set_1796112682722.jpg'],
    is_direct_trade_priority: true,
    status: 'reserved',
    likes_count: 11,
    created_at: new Date(now - 1000 * 60 * 90).toISOString(),
  },
  {
    id: 'listing-5',
    title: '마이크로프로세서응용실습 회로/센서 키트',
    description:
      '정보통신공학과 마이크로프로세서응용실습 1학기 사용 키트입니다. 예비 저항/점퍼선 넉넉하고 실습 코드 USB 백업 자료 팁도 공유해드려요.',
    price_krw: 32000,
    is_free_share: false,
    category: '전자·회로 키트',
    department: '정보통신공학과',
    course_tag: '마이크로프로세서응용실습',
    item_condition: '실습 1학기 사용',
    seller_name: '컴퓨터정보과 22학번 김*하',
    seller_badge: '학생증 인증 완료 · 거래 47회 무사고',
    seller_temp: 98.4,
    campus_zone: '7호관 앞',
    preferred_zones: ['7호관 앞', '도서관 로비'],
    urgency_badge: null,
    image_url: '/src/assets/images/item_multimeter_kit_1796112681402.jpg',
    image_urls: ['/src/assets/images/item_multimeter_kit_1796112681402.jpg'],
    is_direct_trade_priority: true,
    status: 'active',
    likes_count: 9,
    created_at: new Date(now - 1000 * 60 * 140).toISOString(),
  },
  {
    id: 'listing-6',
    title: '[물려주기 나눔] 선배가 남긴 제도용 스케일자 + 족보 노트',
    description:
      '졸업 전 후배 학우들에게 물려드립니다! 컴퓨터정보과·건축과·기계과 기초 설계 과목에 유용한 자와 핵심 요약 정리 노트 무료로 챙겨가세요.',
    price_krw: 0,
    is_free_share: true,
    category: '전공서적·족보',
    department: '컴퓨터정보과',
    course_tag: '자료구조와알고리즘',
    item_condition: '부품 일부 사용',
    seller_name: '컴퓨터정보과 22학번 김*하',
    seller_badge: '학생증 인증 완료 · 거래 47회 무사고',
    seller_temp: 98.4,
    campus_zone: '학생회관',
    preferred_zones: ['학생회관', '도서관 로비'],
    urgency_badge: '무료 나눔',
    image_url: '/src/assets/images/item_drafting_set_1796112682722.jpg',
    image_urls: ['/src/assets/images/item_drafting_set_1796112682722.jpg'],
    is_direct_trade_priority: true,
    status: 'active',
    likes_count: 23,
    created_at: new Date(now - 1000 * 60 * 210).toISOString(),
  },
];

export const SEED_CHATS: CampusChatMessage[] = [
  {
    id: 'chat-1',
    listing_id: 'listing-4',
    listing_title: '선박설계제도용 삼각자 & 커팅매트!',
    listing_price_krw: 18000,
    listing_image_url: '/src/assets/images/item_drafting_set_1796112682722.jpg',
    sender_name: '컴퓨터정보과 22학번 김*하',
    receiver_name: '조선해양과 23학번 이*민',
    message: '안녕하세요 선배님! 혹시 오늘 4교시 끝나고 바로 직거래 가능할까요?',
    message_type: 'text',
    appointment_time: null,
    appointment_zone: null,
    created_at: new Date(now - 1000 * 60 * 14).toISOString(),
  },
  {
    id: 'chat-2',
    listing_id: 'listing-4',
    listing_title: '선박설계제도용 삼각자 & 커팅매트!',
    listing_price_krw: 18000,
    listing_image_url: '/src/assets/images/item_drafting_set_1796112682722.jpg',
    sender_name: '조선해양과 23학번 이*민',
    receiver_name: '컴퓨터정보과 22학번 김*하',
    message: '네 학우님! 공강 매칭된 대로 12시 20분에 도서관 로비 벤치에서 뵙겠습니다.',
    message_type: 'text',
    appointment_time: null,
    appointment_zone: null,
    created_at: new Date(now - 1000 * 60 * 12).toISOString(),
  },
  {
    id: 'chat-3',
    listing_id: 'listing-4',
    listing_title: '선박설계제도용 삼각자 & 커팅매트!',
    listing_price_krw: 18000,
    listing_image_url: '/src/assets/images/item_drafting_set_1796112682722.jpg',
    sender_name: '조선해양과 23학번 이*민',
    receiver_name: '컴퓨터정보과 22학번 김*하',
    message: '직거래 약속이 확정되었습니다: 화요일 12:20 (중앙도서관 1층 로비)',
    message_type: 'appointment_confirmed',
    appointment_time: '화요일 12:20',
    appointment_zone: '중앙도서관 1층 로비',
    created_at: new Date(now - 1000 * 60 * 11).toISOString(),
  },
];

export function formatPriceKrw(price: number, isFreeShare?: boolean): string {
  if (isFreeShare || price === 0) {
    return '무료 나눔';
  }
  return `₩${price.toLocaleString('ko-KR')}`;
}

export function formatRelativeTime(isoString: string): string {
  const diffMs = Date.now() - new Date(isoString).getTime();
  const mins = Math.max(0, Math.floor(diffMs / 60000));
  if (mins < 5) return '방금 전';
  if (mins < 60) return `${mins}분 전`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}시간 전`;
  const days = Math.floor(hours / 24);
  return `${days}일 전`;
}

export function formatTimeShort(isoString: string): string {
  const d = new Date(isoString);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function extractShortDeptTag(sellerName: string, department: string): string {
  const match = sellerName.match(/([가-힣]+과?)\s*(\d{2}학번)/);
  if (match) {
    return `${match[1]} ${match[2]}`;
  }
  return department;
}
