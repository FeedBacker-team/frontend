'use client';

import {
  HomeGrowthCard,
  HomeGrowthCardSkeleton,
} from '@/components/domain/home/sidebar/HomeGrowthCard';
import { HomeWelcomeCard } from '@/components/domain/home/sidebar/HomeWelcomeCard';
import { useAuthStore } from '@/stores/authStore';

function HomeAccountCard() {
  const status = useAuthStore((state) => state.status);

  if (status === 'initializing') return <HomeGrowthCardSkeleton />;
  if (status === 'authenticated') return <HomeGrowthCard />;
  return <HomeWelcomeCard />;
}

export { HomeAccountCard };
