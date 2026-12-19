'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import BottomTabBar, { TabType } from './BottomTabBar';
import TopHeaderBar, { UserProfileInfo } from './TopHeaderBar';
import ProfileDrawer, { GroupSpace } from './ProfileDrawer';
import PhoneFrame from './PhoneFrame';
import { DemoProvider } from './DemoContext';
import TrailTab from './tabs/TrailTab';
import SparkTab from './tabs/SparkTab';
import SomedayTab from './tabs/SomedayTab';
import PickTab from './tabs/PickTab';
import NudgeTab from './tabs/NudgeTab';
import { seedInitialDataIfEmpty, NudgeRecord } from '@/lib/db';
import { supabase } from '@/lib/supabase';
import { startGlobalPairSync } from '@/lib/pairSync';
import { DEMO_COUPLE } from '@/lib/demo-data';
import { clearDemoState, clearDemoTimers } from '@/lib/demo-store';

export interface NavigationShellProps {
  mode?: 'live' | 'demo';
}

export default function NavigationShell({ mode = 'live' }: NavigationShellProps) {
  const isDemo = mode === 'demo';
  const [activeTab, setActiveTab] = useState<TabType>('trail');
  const [profileOpen, setProfileOpen] = useState(false);
  const [nudgeToast, setNudgeToast] = useState<NudgeRecord | null>(null);

  // Couple space is the ONLY space - friends have their own separate space
  const [coupleSpace, setCoupleSpace] = useState<GroupSpace>(
    isDemo
      ? {
          id: DEMO_COUPLE.pairId,
          name: `💕 ${DEMO_COUPLE.spaceName}`,
          type: 'couple',
          memberCount: 2,
        }
      : {
          id: '',
          name: '💕 Your Private Space',
          type: 'couple',
          memberCount: 1,
        }
  );

  const [partnerNameState, setPartnerNameState] = useState<string>(
    isDemo ? DEMO_COUPLE.partner.name : 'your partner'
  );

  const [currentUser, setCurrentUser] = useState<UserProfileInfo>(
    isDemo
      ? {
          name: DEMO_COUPLE.user.name,
          email: DEMO_COUPLE.user.email,
          avatar: DEMO_COUPLE.user.avatar,
          role: DEMO_COUPLE.user.role,
          roleLabel: DEMO_COUPLE.user.roleLabel,
          isOnline: true,
        }
      : {
          name: 'You',
          email: '',
          avatar: '',
          role: 'creator',
          roleLabel: 'Creator / Admin 👑',
          isOnline: true,
        }
  );

  useEffect(() => {
    if (isDemo) {
      // In demo mode, never touch IndexedDB, Supabase Auth, or Realtime.
      const handleDemoNudge = (e: Event) => {
        const detail = (e as CustomEvent<NudgeRecord>).detail;
        if (!detail) return;
        setNudgeToast(detail);
        setTimeout(() => setNudgeToast(null), 4500);
      };

      window.addEventListener('u-demo-new-nudge', handleDemoNudge);
      return () => {
        window.removeEventListener('u-demo-new-nudge', handleDemoNudge);
        clearDemoTimers();
      };
    }

    seedInitialDataIfEmpty().catch((err) => console.log('Database seed skipped:', err));

    // Start global persistent Realtime synchronization for active pair
    let cleanupSync: (() => void) | undefined;
    startGlobalPairSync((nudge) => {
      setNudgeToast(nudge);
      setTimeout(() => setNudgeToast(null), 4000);
    }).then((unsub) => {
      cleanupSync = unsub;
    });

    // Fetch user and partner from Supabase Auth & DB
    const fetchUserData = async () => {
      const { data: authData } = await supabase.auth.getUser();
      if (!authData.user) return;

      const email = authData.user.email || '';
      const displayName =
        authData.user.user_metadata?.full_name ||
        authData.user.user_metadata?.name ||
        (email ? email.split('@')[0] : 'You');
      const avatarUrl = authData.user.user_metadata?.avatar_url || '';

      // Fetch user's Couple Pair ONLY - no friend spaces in main shell
      const { ensurePairForUser } = await import('@/lib/pairing');
      const couplePair = await ensurePairForUser(supabase, authData.user.id);

      // Determine if user is creator or partner
      const isCreatorInCouple = couplePair.created_by === authData.user.id;
      const partnerId = isCreatorInCouple ? couplePair.partner_id : couplePair.created_by;

      // Find partner name
      let partnerName: string | null = null;
      if (partnerId && partnerId !== authData.user.id) {
        const { data: partnerProfile } = await supabase
          .from('profiles')
          .select('display_name')
          .eq('id', partnerId)
          .maybeSingle();

        if (partnerProfile?.display_name) {
          partnerName = partnerProfile.display_name;
        }
      }

      if (partnerName) {
        setPartnerNameState(partnerName);
      }

      // Build Private Couple Space (STRICTLY 2 members max)
      const coupleSpaceTitle = partnerName
        ? `💕 ${displayName} & ${partnerName}`
        : `💕 Your Private Space`;

      const updatedCoupleSpace: GroupSpace = {
        id: couplePair.id,
        name: coupleSpaceTitle,
        type: 'couple',
        memberCount: partnerName ? 2 : 1,
      };

      setCoupleSpace(updatedCoupleSpace);

      // Determine user role
      const role: 'creator' | 'partner' = isCreatorInCouple ? 'creator' : 'partner';
      const roleLabel = isCreatorInCouple ? 'Creator / Admin 👑' : 'Partner 💖';

      setCurrentUser({
        name: displayName,
        email,
        avatar: avatarUrl,
        role,
        roleLabel,
        isOnline: true,
      });
    };

    fetchUserData().catch((e) => console.log('Error fetching user data:', e));

    const interval = setInterval(() => {
      fetchUserData().catch(() => {});
    }, 8000);

    return () => {
      clearInterval(interval);
      if (cleanupSync) cleanupSync();
    };
  }, [isDemo]);

  const handleExitDemo = () => {
    clearDemoState();
    window.location.href = '/login';
  };

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'trail':
        return <TrailTab key="trail" />;
      case 'spark':
        return <SparkTab key="spark" />;
      case 'someday':
        return <SomedayTab key="someday" />;
      case 'pick':
        return <PickTab key="pick" />;
      case 'nudge':
        return <NudgeTab key="nudge" />;
      default:
        return <TrailTab key="trail" />;
    }
  };

  return (
    <DemoProvider
      isDemo={isDemo}
      userName={currentUser.name}
      partnerName={partnerNameState}
    >
      <PhoneFrame
        caption={
          isDemo
            ? 'A private companion app for two — explore the live demo with sample data right inside.'
            : 'A private companion app for two, framed at mobile size on desktop.'
        }
      >
        <div className="relative h-full w-full bg-[#1F1324] text-[#F6EFE9] flex flex-col justify-between overflow-hidden">
        {/* Top Header Bar */}
        <TopHeaderBar
          user={currentUser}
          activeSpaceName={coupleSpace.name}
          onlineCount={coupleSpace.memberCount}
          onOpenProfile={() => setProfileOpen(true)}
          onOpenInvite={isDemo ? () => setProfileOpen(true) : undefined}
        />

        {/* Small persistent demo marker + obvious exit to sign in */}
        {isDemo && (
          <div className="z-30 max-w-md mx-auto w-full px-4 py-1.5 bg-[#2A1B30]/95 border-b border-[#FF8966]/25 flex items-center justify-between text-[11px]">
            <div className="flex items-center gap-2 text-[#C9B3D1]">
              <span className="px-1.5 py-0.5 rounded bg-[#FF8966]/20 border border-[#FF8966]/40 text-[#FF8966] text-[10px] font-bold uppercase tracking-wider">
                Demo
              </span>
              <span className="truncate">Interactive sample space · no writes saved</span>
            </div>
            <button
              onClick={handleExitDemo}
              className="shrink-0 ml-2 px-2.5 py-0.5 rounded-full bg-[#FF8966] text-[#1F1324] font-bold text-[10px] hover:brightness-110 active:scale-95 transition-all cursor-pointer"
            >
              Sign in
            </button>
          </div>
        )}

        {/* Floating Incoming Nudge Toast Banner */}
        <AnimatePresence>
          {nudgeToast && (
            <motion.div
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              className="absolute top-24 left-4 right-4 z-50 max-w-md mx-auto bg-gradient-to-r from-[#FF8966] to-[#E56F4A] text-[#1F1324] px-4 py-3 rounded-2xl shadow-2xl flex items-center justify-between border border-[#FFF0E6]/30"
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl animate-bounce">{nudgeToast.emoji}</span>
                <div>
                  <span className="text-[10px] uppercase tracking-wider font-extrabold text-[#1F1324]/80">Nudge Received</span>
                  <p className="text-xs font-bold text-[#1F1324] leading-tight">
                    {nudgeToast.sender}: {nudgeToast.label}
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  setActiveTab('nudge');
                  setNudgeToast(null);
                }}
                className="px-3 py-1 bg-[#1F1324] text-[#F6EFE9] text-[11px] font-bold rounded-full shadow hover:brightness-110 active:scale-95 transition-all cursor-pointer"
              >
                View
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Dynamic Tab View Container */}
        <main className="flex-1 relative w-full h-full overflow-hidden flex flex-col">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.02 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="flex-1 w-full h-full flex flex-col overflow-hidden"
            >
              {renderActiveTab()}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Bottom Tab Navigation Bar */}
        <BottomTabBar activeTab={activeTab} onTabChange={setActiveTab} />

        {/* Profile & Invite Drawer Modal */}
        <ProfileDrawer
          isOpen={profileOpen}
          onClose={() => setProfileOpen(false)}
          currentUser={currentUser}
          activeSpace={coupleSpace}
          allSpaces={[coupleSpace]}
          onSelectSpace={() => {
            // Only one space (couple space) - no switching
            setProfileOpen(false);
          }}
        />
        </div>
      </PhoneFrame>
    </DemoProvider>
  );
}
