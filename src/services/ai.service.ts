import { ApiResponse, isSupabaseConfigured, ok, supabase } from '@/lib/supabase';

export interface AiListingSuggestion {
  suggestedTitle: string;
  suggestedDescription: string;
  suggestedCategory: string;
  suggestedFoodType: string;
  suggestedTags: string[];
  source: 'gemini' | 'deterministic-fallback';
}

export const aiService = {
  async generateListingSuggestions(
    foodName: string,
    description: string
  ): Promise<ApiResponse<AiListingSuggestion>> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.functions.invoke('generate-ai-listing-suggestions', {
        body: { foodName, description },
      });
      if (!error && data?.success && data.data) {
        return ok(data.data as AiListingSuggestion, data.message);
      }
    }

    return ok(
      {
        suggestedTitle: foodName.trim() || 'Freshly Prepared Surplus Meal Batch',
        suggestedDescription:
          description.trim() ||
          'Hygienically prepared surplus batch stored in sealed food-grade containers. Provider must verify temperature and allergens.',
        suggestedCategory: 'cooked_meals',
        suggestedFoodType: 'vegetarian',
        suggestedTags: ['fresh-batch', 'sealed-containers', 'same-day-pickup'],
        source: 'deterministic-fallback',
      },
      'Rule-based fallback suggestions generated'
    );
  },
};
