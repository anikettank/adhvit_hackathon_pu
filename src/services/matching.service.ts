import { ApiResponse, isSupabaseConfigured, ok, supabase } from '@/lib/supabase';

export interface NgoMatchResult {
  ngo_id: string;
  organisation_name: string;
  distance_km: number;
  match_score: number;
  explanation: string;
}

export const matchingService = {
  async getMatchesForListing(listingId: string): Promise<ApiResponse<NgoMatchResult[]>> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.rpc('calculate_food_matches', {
        p_listing_id: listingId,
      });
      if (!error && data) {
        return ok(data as NgoMatchResult[], 'Deterministic NGO matches computed');
      }
    }

    // Deterministic local fallback when offline or unconfigured
    return ok(
      [
        {
          ngo_id: 'org-ngo-1',
          organisation_name: 'HopeHands Community Kitchen',
          distance_km: 3.1,
          match_score: 94.5,
          explanation:
            'Recommended: 3.1 km away, verified NGO, 250 kg storage capacity, accepts cooked meals.',
        },
        {
          ngo_id: 'org-ngo-2',
          organisation_name: 'Asha Annapurna Shelter',
          distance_km: 5.4,
          match_score: 86.0,
          explanation:
            'Recommended: 5.4 km away, verified shelter, 180 kg capacity, active evening intake.',
        },
      ],
      'Fallback deterministic matches'
    );
  },
};
