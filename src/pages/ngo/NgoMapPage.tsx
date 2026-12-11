import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FoodMap } from '@/components/maps/FoodMap';
import { PageTransition } from '@/components/animations/MotionPrimitives';
import { useApp } from '@/context/AppContext';

export const NgoMapPage: React.FC = () => {
  const { listings, organisations } = useApp();
  const navigate = useNavigate();

  const activeListings = listings.filter((l) => l.status === 'active');

  return (
    <PageTransition className="space-y-5">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">Interactive Food Map</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Click any green marker to inspect surplus food details and reserve portions directly.
        </p>
      </div>

      <FoodMap
        listings={activeListings}
        organisations={organisations}
        heightClass="h-[560px]"
        onSelectListing={(id) => navigate(`/ngo/food/${id}`)}
      />
    </PageTransition>
  );
};
