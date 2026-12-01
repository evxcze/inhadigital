export type ScreenId =
  | 'onboarding'
  | 'home'
  | 'departments'
  | 'enroll'
  | 'detail'
  | 'chat'
  | 'profile';

export interface Listing {
  id: string;
  title: string;
  description: string;
  price_krw: number;
  is_free_share: boolean;
  category: string;
  department: string;
  course_tag: string | null;
  item_condition: string;
  seller_name: string;
  seller_badge: string;
  seller_temp: number;
  campus_zone: string;
  preferred_zones: string[];
  urgency_badge: string | null;
  image_url: string;
  image_urls: string[];
  is_direct_trade_priority: boolean;
  status: string;
  likes_count: number;
  created_at: string;
}

export type NewListingInput = Omit<Listing, 'id' | 'created_at'>;

export interface CampusChatMessage {
  id: string;
  listing_id: string;
  listing_title?: string | null;
  listing_price_krw?: number | null;
  listing_image_url?: string | null;
  sender_name: string;
  receiver_name?: string | null;
  message: string;
  message_type?: 'text' | 'appointment_proposal' | 'appointment_confirmed' | 'safe_pay' | string | null;
  appointment_time?: string | null;
  appointment_zone?: string | null;
  created_at: string;
}

export interface StudentProfile {
  email: string;
  studentId: string;
  name: string;
  department: string;
  classYear: string;
  displayName: string;
  mannerTemp: number;
  verifiedSemester: string;
  authMethod: 'webmail' | 'qr';
}

export interface SafeZone {
  id: string;
  number: number;
  label: string;
  shortName: string;
  cctvNote: string;
  buildingCode: string;
}
