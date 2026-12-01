import { createClient, RealtimeChannel } from '@supabase/supabase-js';
import { SEED_CHATS, SEED_LISTINGS } from '../data/seedData';
import { CampusChatMessage, Listing, NewListingInput } from '../types/market';

const SUPABASE_URL = 'https://kgwuazzcyswgcnlytzhj.supabase.co/rest/v1/';
const SUPABASE_ANON_KEY = 'sb_publishable_SOSaAhyVE5n17rAHBPqXow_ly741UxJ';

const SUPABASE_PROJECT_URL = SUPABASE_URL.replace(/\/rest\/v1\/?$/, '');

export const supabase = createClient(SUPABASE_PROJECT_URL, SUPABASE_ANON_KEY, {
  realtime: {
    params: {
      eventsPerSecond: 10,
    },
  },
});

const LOCAL_LISTINGS_KEY = 'inhatc_market_listings_v1';
const LOCAL_CHATS_KEY = 'inhatc_market_chats_v1';

function readLocalListings(): Listing[] {
  try {
    const raw = localStorage.getItem(LOCAL_LISTINGS_KEY);
    if (!raw) return SEED_LISTINGS;
    const parsed = JSON.parse(raw) as Listing[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : SEED_LISTINGS;
  } catch {
    return SEED_LISTINGS;
  }
}

function writeLocalListings(items: Listing[]): void {
  try {
    localStorage.setItem(LOCAL_LISTINGS_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors when DataURLs are large
  }
}

function readLocalChats(): CampusChatMessage[] {
  try {
    const raw = localStorage.getItem(LOCAL_CHATS_KEY);
    if (!raw) return SEED_CHATS;
    const parsed = JSON.parse(raw) as CampusChatMessage[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : SEED_CHATS;
  } catch {
    return SEED_CHATS;
  }
}

function writeLocalChats(items: CampusChatMessage[]): void {
  try {
    localStorage.setItem(LOCAL_CHATS_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
}

export function normalizeListingRow(row: Partial<Listing> & Record<string, unknown>): Listing {
  const fallbackImg = '/src/assets/images/item_multimeter_kit_1796112681402.jpg';
  const imageUrls = Array.isArray(row.image_urls) && row.image_urls.length > 0
    ? row.image_urls.filter((u): u is string => typeof u === 'string' && u.length > 0)
    : row.image_url
      ? [String(row.image_url)]
      : [fallbackImg];

  return {
    id: String(row.id ?? `listing-${Date.now()}`),
    title: String(row.title ?? '실습 물품'),
    description: String(row.description ?? ''),
    price_krw: Number(row.price_krw ?? 0),
    is_free_share: Boolean(row.is_free_share),
    category: String(row.category ?? '실습 기자재·공구'),
    department: String(row.department ?? '정보통신공학과'),
    course_tag: row.course_tag ? String(row.course_tag) : null,
    item_condition: String(row.item_condition ?? '실습 1학기 사용'),
    seller_name: String(row.seller_name ?? '인하공전 재학생'),
    seller_badge: String(row.seller_badge ?? '학생증 인증 완료'),
    seller_temp: Number(row.seller_temp ?? 98.4),
    campus_zone: String(row.campus_zone ?? '7호관 앞'),
    preferred_zones: Array.isArray(row.preferred_zones)
      ? row.preferred_zones.map(String)
      : [String(row.campus_zone ?? '7호관 앞')],
    urgency_badge: row.urgency_badge ? String(row.urgency_badge) : null,
    image_url: String(row.image_url || imageUrls[0] || fallbackImg),
    image_urls: imageUrls,
    is_direct_trade_priority: row.is_direct_trade_priority !== false,
    status: String(row.status ?? 'active'),
    likes_count: Number(row.likes_count ?? 0),
    created_at: String(row.created_at ?? new Date().toISOString()),
  };
}

export async function fetchListings(): Promise<{ data: Listing[]; fromSupabase: boolean }> {
  try {
    const { data, error } = await supabase
      .from('listings')
      .select(
        'id,title,description,price_krw,is_free_share,category,department,course_tag,item_condition,seller_name,seller_badge,seller_temp,campus_zone,preferred_zones,urgency_badge,image_url,image_urls,is_direct_trade_priority,status,likes_count,created_at'
      )
      .order('created_at', { ascending: false });

    if (!error && Array.isArray(data)) {
      const normalized = data.map((row) => normalizeListingRow(row));
      if (normalized.length > 0) {
        writeLocalListings(normalized);
        return { data: normalized, fromSupabase: true };
      }
      // If table is empty but accessible, seed local view with sample items + allow live inserts
      return { data: readLocalListings(), fromSupabase: true };
    }
  } catch {
    // Fall back to local persistence smoothly
  }

  return { data: readLocalListings(), fromSupabase: false };
}

export async function insertListing(input: NewListingInput): Promise<{ listing: Listing; fromSupabase: boolean }> {
  const payload = {
    title: input.title,
    description: input.description,
    price_krw: input.is_free_share ? 0 : input.price_krw,
    is_free_share: input.is_free_share,
    category: input.category,
    department: input.department,
    course_tag: input.course_tag,
    item_condition: input.item_condition,
    seller_name: input.seller_name,
    seller_badge: input.seller_badge,
    seller_temp: input.seller_temp,
    campus_zone: input.campus_zone,
    preferred_zones: input.preferred_zones,
    urgency_badge: input.urgency_badge,
    image_url: input.image_url,
    image_urls: input.image_urls,
    is_direct_trade_priority: input.is_direct_trade_priority,
    status: input.status,
    likes_count: input.likes_count,
  };

  try {
    const { data, error } = await supabase
      .from('listings')
      .insert([payload])
      .select(
        'id,title,description,price_krw,is_free_share,category,department,course_tag,item_condition,seller_name,seller_badge,seller_temp,campus_zone,preferred_zones,urgency_badge,image_url,image_urls,is_direct_trade_priority,status,likes_count,created_at'
      )
      .single();

    if (!error && data) {
      const created = normalizeListingRow(data);
      const current = readLocalListings();
      writeLocalListings([created, ...current.filter((item) => item.id !== created.id)]);
      return { listing: created, fromSupabase: true };
    }
  } catch {
    // Fall back gracefully
  }

  const localCreated: Listing = {
    ...payload,
    id: `listing-${Date.now()}`,
    created_at: new Date().toISOString(),
  };
  const current = readLocalListings();
  writeLocalListings([localCreated, ...current]);
  return { listing: localCreated, fromSupabase: false };
}

export async function updateListingLikes(id: string, likesCount: number): Promise<void> {
  const current = readLocalListings();
  writeLocalListings(
    current.map((item) => (item.id === id ? { ...item, likes_count: likesCount } : item))
  );

  try {
    await supabase.from('listings').update({ likes_count: likesCount }).eq('id', id);
  } catch {
    // Ignore if RLS/anon permission is restricted
  }
}

export async function updateListingStatus(id: string, status: string, urgencyBadge?: string | null): Promise<void> {
  const current = readLocalListings();
  writeLocalListings(
    current.map((item) =>
      item.id === id
        ? {
            ...item,
            status,
            urgency_badge: urgencyBadge !== undefined ? urgencyBadge : item.urgency_badge,
          }
        : item
    )
  );

  try {
    const patch: Record<string, unknown> = { status };
    if (urgencyBadge !== undefined) {
      patch.urgency_badge = urgencyBadge;
    }
    await supabase.from('listings').update(patch).eq('id', id);
  } catch {
    // Ignore if RLS/anon permission is restricted
  }
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) {
        reject(new Error('Empty file read'));
        return;
      }
      // Resize large camera photos cleanly for fast rendering and safe storage
      const img = new Image();
      img.onload = () => {
        const maxSide = 960;
        let { width, height } = img;
        if (width > maxSide || height > maxSide) {
          if (width >= height) {
            height = Math.round((height * maxSide) / width);
            width = maxSide;
          } else {
            width = Math.round((width * maxSide) / height);
            height = maxSide;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', 0.84));
        } else {
          resolve(result);
        }
      };
      img.onerror = () => resolve(result);
      img.src = result;
    };
    reader.onerror = () => reject(reader.error || new Error('File read error'));
    reader.readAsDataURL(file);
  });
}

export async function uploadListingImage(
  file: File
): Promise<{ url: string; storageUploaded: boolean }> {
  const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
  const filePath = `listings/${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${ext}`;

  try {
    const { data, error } = await supabase.storage
      .from('listing-images')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false,
        contentType: file.type || 'image/jpeg',
      });

    if (!error && data?.path) {
      const { data: publicUrlData } = supabase.storage
        .from('listing-images')
        .getPublicUrl(data.path);
      if (publicUrlData?.publicUrl) {
        return { url: publicUrlData.publicUrl, storageUploaded: true };
      }
    }
  } catch {
    // Fallback below if bucket doesn't exist or offline
  }

  try {
    const dataUrl = await fileToDataUrl(file);
    return { url: dataUrl, storageUploaded: false };
  } catch {
    return { url: URL.createObjectURL(file), storageUploaded: false };
  }
}

export async function fetchCampusChats(): Promise<{ data: CampusChatMessage[]; fromSupabase: boolean }> {
  try {
    const { data, error } = await supabase
      .from('campus_chats')
      .select('*')
      .order('created_at', { ascending: true });

    if (!error && Array.isArray(data)) {
      if (data.length > 0) {
        const normalized = data as CampusChatMessage[];
        writeLocalChats(normalized);
        return { data: normalized, fromSupabase: true };
      }
      return { data: readLocalChats(), fromSupabase: true };
    }
  } catch {
    // Fall back smoothly
  }

  return { data: readLocalChats(), fromSupabase: false };
}

export async function sendCampusChatMessage(
  input: Omit<CampusChatMessage, 'id' | 'created_at'>
): Promise<{ message: CampusChatMessage; fromSupabase: boolean }> {
  try {
    const { data, error } = await supabase
      .from('campus_chats')
      .insert([input])
      .select('*')
      .single();

    if (!error && data) {
      const created = data as CampusChatMessage;
      const current = readLocalChats();
      writeLocalChats([...current.filter((m) => m.id !== created.id), created]);
      return { message: created, fromSupabase: true };
    }
  } catch {
    // Fall back smoothly
  }

  const localMessage: CampusChatMessage = {
    ...input,
    id: `chat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    created_at: new Date().toISOString(),
  };
  const current = readLocalChats();
  writeLocalChats([...current, localMessage]);
  return { message: localMessage, fromSupabase: false };
}

export function subscribeListingsRealtime(
  onEvent: (payload: { eventType: string; newRow?: Listing; oldId?: string }) => void
): () => void {
  let channel: RealtimeChannel | null = null;
  try {
    channel = supabase
      .channel('public:listings')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'listings' },
        (payload) => {
          if (payload.eventType === 'DELETE') {
            const oldRecord = payload.old as { id?: string } | null;
            onEvent({ eventType: 'DELETE', oldId: oldRecord?.id });
          } else {
            const newRecord = payload.new as Partial<Listing> | null;
            if (newRecord) {
              onEvent({
                eventType: payload.eventType,
                newRow: normalizeListingRow(newRecord as Partial<Listing> & Record<string, unknown>),
              });
            }
          }
        }
      )
      .subscribe();
  } catch {
    // Ignore realtime subscription errors if unavailable
  }

  return () => {
    if (channel) {
      supabase.removeChannel(channel);
    }
  };
}

export function subscribeCampusChatsRealtime(
  onInsert: (message: CampusChatMessage) => void
): () => void {
  let channel: RealtimeChannel | null = null;
  try {
    channel = supabase
      .channel('public:campus_chats')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'campus_chats' },
        (payload) => {
          if (payload.new) {
            onInsert(payload.new as CampusChatMessage);
          }
        }
      )
      .subscribe();
  } catch {
    // Ignore realtime subscription errors if unavailable
  }

  return () => {
    if (channel) {
      supabase.removeChannel(channel);
    }
  };
}
