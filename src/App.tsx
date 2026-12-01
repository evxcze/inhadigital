import { useCallback, useEffect, useMemo, useState } from 'react';
import { BottomNav } from './components/BottomNav';
import { ChatScreen } from './components/ChatScreen';
import { EnrollListingScreen } from './components/EnrollListingScreen';
import { HomeMarketplaceScreen } from './components/HomeMarketplaceScreen';
import { ListingDetailScreen } from './components/ListingDetailScreen';
import { OnboardingScreen } from './components/OnboardingScreen';
import { ProfileScreen } from './components/ProfileScreen';
import { DEFAULT_STUDENT_PROFILE, SEED_CHATS, SEED_LISTINGS } from './data/seedData';
import {
  fetchCampusChats,
  fetchListings,
  insertListing,
  sendCampusChatMessage,
  subscribeCampusChatsRealtime,
  subscribeListingsRealtime,
  updateListingLikes,
  updateListingStatus,
} from './lib/supabase';
import {
  CampusChatMessage,
  Listing,
  NewListingInput,
  ScreenId,
  StudentProfile,
} from './types/market';

const LIKED_STORAGE_KEY = 'inhatc_liked_ids_v1';

export default function App() {
  const [screen, setScreen] = useState<ScreenId>('onboarding');
  const [profile, setProfile] = useState<StudentProfile>(DEFAULT_STUDENT_PROFILE);
  const [listings, setListings] = useState<Listing[]>(SEED_LISTINGS);
  const [chats, setChats] = useState<CampusChatMessage[]>(SEED_CHATS);
  const [selectedListingId, setSelectedListingId] = useState<string>('listing-3');
  const [activeChatListingId, setActiveChatListingId] = useState<string>('listing-4');
  const [likedIds, setLikedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(LIKED_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as string[]) : ['listing-2', 'listing-3'];
    } catch {
      return ['listing-2', 'listing-3'];
    }
  });
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 2600);
  }, []);

  useEffect(() => {
    let active = true;

    const loadInitial = async () => {
      const [listingsRes, chatsRes] = await Promise.all([
        fetchListings(),
        fetchCampusChats(),
      ]);
      if (!active) return;
      if (listingsRes.data.length > 0) {
        setListings(listingsRes.data);
      }
      if (chatsRes.data.length > 0) {
        setChats(chatsRes.data);
      }
    };

    loadInitial();

    const unsubListings = subscribeListingsRealtime(({ eventType, newRow, oldId }) => {
      if (!active) return;
      if (eventType === 'INSERT' && newRow) {
        setListings((prev) => [newRow, ...prev.filter((i) => i.id !== newRow.id)]);
      } else if (eventType === 'UPDATE' && newRow) {
        setListings((prev) =>
          prev.map((i) => (i.id === newRow.id ? newRow : i))
        );
      } else if (eventType === 'DELETE' && oldId) {
        setListings((prev) => prev.filter((i) => i.id !== oldId));
      }
    });

    const unsubChats = subscribeCampusChatsRealtime((newMsg) => {
      if (!active) return;
      setChats((prev) => {
        if (prev.some((m) => m.id === newMsg.id)) return prev;
        return [...prev, newMsg];
      });
    });

    return () => {
      active = false;
      unsubListings();
      unsubChats();
    };
  }, []);

  const selectedListing = useMemo(
    () => listings.find((l) => l.id === selectedListingId) || listings[0] || SEED_LISTINGS[0],
    [listings, selectedListingId]
  );

  const activeChatListing = useMemo(
    () =>
      listings.find((l) => l.id === activeChatListingId) ||
      listings.find((l) => l.id === 'listing-4') ||
      listings[0] ||
      SEED_LISTINGS[0],
    [listings, activeChatListingId]
  );

  const handleCompleteOnboarding = (verifiedProfile: StudentProfile) => {
    setProfile(verifiedProfile);
    setScreen('home');
    showToast(`${verifiedProfile.displayName}님, 인하공전 재학생 인증이 완료되었습니다.`);
  };

  const handleToggleLike = async (listing: Listing) => {
    const isLiked = likedIds.includes(listing.id);
    const nextLikedIds = isLiked
      ? likedIds.filter((id) => id !== listing.id)
      : [...likedIds, listing.id];
    const nextLikesCount = Math.max(0, listing.likes_count + (isLiked ? -1 : 1));

    setLikedIds(nextLikedIds);
    try {
      localStorage.setItem(LIKED_STORAGE_KEY, JSON.stringify(nextLikedIds));
    } catch {
      // Ignore storage errors
    }

    setListings((prev) =>
      prev.map((item) =>
        item.id === listing.id ? { ...item, likes_count: nextLikesCount } : item
      )
    );

    await updateListingLikes(listing.id, nextLikesCount);
  };

  const handleSelectListing = (listing: Listing) => {
    setSelectedListingId(listing.id);
    setScreen('detail');
  };

  const handleSubmitListing = async (input: NewListingInput) => {
    const { listing } = await insertListing(input);
    setListings((prev) => [listing, ...prev.filter((i) => i.id !== listing.id)]);
    setSelectedListingId(listing.id);
    setScreen('home');
    showToast('물품이 등록되어 인하공전 마켓 피드에 반영되었습니다!');
  };

  const handleReserveChat = async (listing: Listing, selectedZoneLabel: string) => {
    setActiveChatListingId(listing.id);
    setListings((prev) =>
      prev.map((i) =>
        i.id === listing.id
          ? { ...i, status: 'reserved', urgency_badge: '예약중' }
          : i
      )
    );
    await updateListingStatus(listing.id, 'reserved', '예약중');

    const hasExisting = chats.some((c) => c.listing_id === listing.id);
    if (!hasExisting) {
      const { message } = await sendCampusChatMessage({
        listing_id: listing.id,
        listing_title: listing.title,
        listing_price_krw: listing.price_krw,
        listing_image_url: listing.image_url,
        sender_name: profile.displayName,
        receiver_name: listing.seller_name,
        message: `안녕하세요! '${listing.title}' ${selectedZoneLabel}에서 공강 맞춤 안심 직거래 예약하고 싶습니다.`,
        message_type: 'text',
        appointment_time: null,
        appointment_zone: selectedZoneLabel,
      });
      setChats((prev) => [...prev.filter((m) => m.id !== message.id), message]);
    }

    setScreen('chat');
  };

  const handleSendChatMessage = async (
    payload: Omit<CampusChatMessage, 'id' | 'created_at'>
  ) => {
    const { message } = await sendCampusChatMessage(payload);
    setChats((prev) => {
      if (prev.some((m) => m.id === message.id)) return prev;
      return [...prev, message];
    });
  };

  const showBottomNav =
    screen === 'home' || screen === 'departments' || screen === 'profile';

  return (
    <div className="min-h-dvh w-full bg-gradient-to-br from-[#EAEFFB] via-[#F4F7FF] to-[#E3EAFC] flex items-center justify-center sm:py-6 sm:px-4">
      {/* Mobile App Frame */}
      <div className="w-full max-w-[430px] h-dvh sm:h-[852px] bg-[#F7F9FF] sm:rounded-[38px] sm:border-[6px] sm:border-white sm:shadow-[0_24px_64px_rgba(15,23,42,0.14)] overflow-hidden flex flex-col relative">
        <div className="flex-1 overflow-y-auto no-scrollbar flex flex-col">
          {screen === 'onboarding' && (
            <OnboardingScreen onComplete={handleCompleteOnboarding} />
          )}

          {(screen === 'home' || screen === 'departments') && (
            <HomeMarketplaceScreen
              mode={screen}
              listings={listings}
              likedIds={likedIds}
              onToggleLike={handleToggleLike}
              onSelectListing={handleSelectListing}
              onOpenEnroll={() => setScreen('enroll')}
            />
          )}

          {screen === 'detail' && (
            <ListingDetailScreen
              listing={selectedListing}
              isLiked={likedIds.includes(selectedListing.id)}
              onBack={() => setScreen('home')}
              onToggleLike={handleToggleLike}
              onReserveChat={handleReserveChat}
            />
          )}

          {screen === 'enroll' && (
            <EnrollListingScreen
              profile={profile}
              onClose={() => setScreen('home')}
              onSubmitListing={handleSubmitListing}
            />
          )}

          {screen === 'chat' && (
            <ChatScreen
              profile={profile}
              listings={listings}
              activeListing={activeChatListing}
              chats={chats}
              onBack={() => setScreen('home')}
              onSelectListingRoom={(listing) => setActiveChatListingId(listing.id)}
              onOpenListingDetail={(listing) => {
                setSelectedListingId(listing.id);
                setScreen('detail');
              }}
              onSendMessage={handleSendChatMessage}
            />
          )}

          {screen === 'profile' && (
            <ProfileScreen
              profile={profile}
              listings={listings}
              likedIds={likedIds}
              onSelectListing={handleSelectListing}
              onOpenEnroll={() => setScreen('enroll')}
              onReverifyOnboarding={() => setScreen('onboarding')}
            />
          )}
        </div>

        {showBottomNav && (
          <BottomNav
            activeScreen={screen}
            onNavigate={(nextScreen) => setScreen(nextScreen)}
            unreadChatCount={1}
          />
        )}

        {toastMsg && (
          <div className="absolute bottom-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-full bg-[#0F172A]/95 text-white text-xs font-bold shadow-lg whitespace-nowrap max-w-[90%] truncate">
            {toastMsg}
          </div>
        )}
      </div>
    </div>
  );
}
