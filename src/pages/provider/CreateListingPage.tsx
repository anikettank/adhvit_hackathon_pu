import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Eye,
  ImagePlus,
  ShieldCheck,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { Button } from '@/components/common/Button';
import { PageTransition } from '@/components/animations/MotionPrimitives';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';
import { DietaryType, FoodCategory } from '@/types';

const CATEGORIES: FoodCategory[] = [
  'Cooked Meals',
  'Bakery & Bread',
  'Fresh Produce',
  'Dairy & Chilled',
  'Packaged & Dry',
  'Beverages',
  'Banquet Surplus',
];

const AI_PRESETS = [
  {
    title: 'Surplus Paneer Makhani & Jeera Rice Trays',
    category: 'Cooked Meals' as FoodCategory,
    dietaryType: 'vegetarian' as DietaryType,
    description:
      'Freshly prepared banquet trays kept hot-held above 65°C. Unserved and packed in food-grade sealed containers.',
    allergens: 'Dairy (Cream, Butter), Cashews',
    storageConditions: 'Hot-held at 65°C in insulated gastronorm containers',
  },
  {
    title: 'Assorted Whole-Wheat Croissants & Baguettes',
    category: 'Bakery & Bread' as FoodCategory,
    dietaryType: 'vegetarian' as DietaryType,
    description:
      'Same-day artisan bakery items stored in dry, covered patisserie racks. Suitable for immediate distribution.',
    allergens: 'Gluten, Dairy',
    storageConditions: 'Cool dry ambient storage (20°C)',
  },
];

export const CreateListingPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('edit');
  const { listings, createListing, updateListing, currentUser } = useApp();
  const { toast } = useToast();
  const navigate = useNavigate();

  const existing = editId ? listings.find((l) => l.id === editId) : undefined;

  const [title, setTitle] = useState(existing?.title || '');
  const [description, setDescription] = useState(existing?.description || '');
  const [category, setCategory] = useState<FoodCategory>(existing?.category || 'Cooked Meals');
  const [dietaryType, setDietaryType] = useState<DietaryType>(existing?.dietaryType || 'vegetarian');
  const [imageUrl, setImageUrl] = useState(
    existing?.images[0] ||
      'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=900&q=80'
  );
  const [portions, setPortions] = useState(existing?.portions || 50);
  const [totalQuantityKg, setTotalQuantityKg] = useState(existing?.totalQuantityKg || 20);
  const [unit, setUnit] = useState<'kg' | 'portions' | 'boxes' | 'trays'>(existing?.unit || 'kg');
  const [prepDate, setPrepDate] = useState(existing?.preparationDate || '2026-12-11');
  const [prepTime, setPrepTime] = useState(existing?.preparationTime || '13:00');
  const [pickupAddress, setPickupAddress] = useState(
    existing?.pickupAddress || '100 Feet Road, Indiranagar, Bengaluru 560038'
  );
  const [storageConditions, setStorageConditions] = useState(
    existing?.storageConditions || 'Hot-held at 65°C in insulated containers'
  );
  const [packagingCondition, setPackagingCondition] = useState(
    existing?.packagingCondition || 'Tamper-evident food-grade PP containers'
  );
  const [allergens, setAllergens] = useState(existing?.allergens.join(', ') || 'Dairy');
  const [ingredients, setIngredients] = useState(
    existing?.ingredients || 'Rice, lentils, seasonal vegetables, mild spices'
  );
  const [specialInstructions, setSpecialInstructions] = useState(
    existing?.specialInstructions || 'Use service gate on 12th Main.'
  );
  const [contactPhone, setContactPhone] = useState(
    existing?.contactPhone || currentUser?.phone || '+91 98450 11223'
  );
  const [safetyAccepted, setSafetyAccepted] = useState(existing?.safetyDeclarationAccepted ?? false);
  const [aiGenerating, setAiGenerating] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  useEffect(() => {
    if (existing) {
      setTitle(existing.title);
      setDescription(existing.description);
    }
  }, [existing]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageUrl(reader.result);
        toast({ title: 'Image preview updated', type: 'info' });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRunAiAssistant = () => {
    setAiGenerating(true);
    setTimeout(() => {
      const preset = AI_PRESETS[Math.floor(Math.random() * AI_PRESETS.length)];
      setTitle(preset.title);
      setCategory(preset.category);
      setDietaryType(preset.dietaryType);
      setDescription(preset.description);
      setAllergens(preset.allergens);
      setStorageConditions(preset.storageConditions);
      setAiGenerating(false);
      toast({
        title: 'AI suggestions applied',
        description: 'Review and edit all fields before publishing.',
        type: 'success',
      });
    }, 850);
  };

  const submitListing = (status: 'active' | 'draft') => {
    if (!title.trim() || !description.trim()) {
      toast({ title: 'Please enter food title and description', type: 'error' });
      return;
    }
    if (status === 'active' && !safetyAccepted) {
      toast({
        title: 'Food safety declaration required',
        description: 'Confirm the hygiene & storage declaration before publishing.',
        type: 'warning',
      });
      return;
    }

    const payload = {
      providerId: currentUser?.organisationId || 'org-prov-1',
      providerName: currentUser?.organisationName || 'The Green Leaf Bistro & Banquets',
      providerType: 'Restaurant',
      title,
      description,
      category,
      dietaryType,
      images: [imageUrl],
      portions: Number(portions),
      totalQuantityKg: Number(totalQuantityKg),
      unit,
      preparationDate: prepDate,
      preparationTime: prepTime,
      availableFrom: new Date().toISOString(),
      pickupStartTime: new Date().toISOString(),
      pickupDeadline: new Date(Date.now() + 4 * 3600 * 1000).toISOString(),
      pickupAddress,
      lat: 12.9784 + (Math.random() - 0.5) * 0.01,
      lng: 77.6408 + (Math.random() - 0.5) * 0.01,
      distanceKm: 2.4,
      storageConditions,
      packagingCondition,
      allergens: allergens
        .split(',')
        .map((a) => a.trim())
        .filter(Boolean),
      ingredients,
      safetyDeclarationAccepted: safetyAccepted,
      specialInstructions,
      contactPhone,
      status,
      aiSuggested: true,
    };

    if (existing) {
      updateListing(existing.id, payload);
      toast({ title: 'Listing updated', type: 'success' });
    } else {
      createListing(payload);
      toast({
        title: status === 'draft' ? 'Saved as draft' : 'Food listing published!',
        description: 'Verified NGOs nearby can now discover and reserve portions.',
        type: 'success',
      });
    }
    navigate('/provider/listings');
  };

  return (
    <PageTransition className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">
            {existing ? 'Edit Food Listing' : 'Create Food Listing'}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Provide accurate portion, collection, and safety details for verified NGOs.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => setPreviewOpen(true)}>
            <Eye className="h-4 w-4" />
            Preview
          </Button>
          <Button variant="secondary" onClick={() => submitListing('draft')}>
            Save Draft
          </Button>
          <Button onClick={() => submitListing('active')}>
            {existing ? 'Save Changes' : 'Publish Listing'}
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Main Form */}
        <div className="space-y-6 lg:col-span-8">
          <section className="rounded-2xl border border-border bg-card p-6 shadow-subtle space-y-4">
            <h2 className="font-heading text-base font-bold">1. Basic Information</h2>
            <div>
              <label className="text-xs font-semibold uppercase text-muted-foreground">
                Food Title *
              </label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Freshly Prepared Herb Pulao & Dal Tadka"
                className="mt-1.5 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="text-xs font-semibold uppercase text-muted-foreground">
                Food Description *
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                placeholder="Describe preparation batch, freshness, and serving state..."
                className="mt-1.5 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold uppercase text-muted-foreground">
                  Food Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as FoodCategory)}
                  className="mt-1.5 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold uppercase text-muted-foreground">
                  Dietary Type
                </label>
                <select
                  value={dietaryType}
                  onChange={(e) => setDietaryType(e.target.value as DietaryType)}
                  className="mt-1.5 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm"
                >
                  <option value="vegetarian">Vegetarian</option>
                  <option value="vegan">Vegan</option>
                  <option value="non-vegetarian">Non-Vegetarian</option>
                </select>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-border bg-card p-6 shadow-subtle space-y-4">
            <h2 className="font-heading text-base font-bold">2. Quantity &amp; Preparation</h2>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="text-xs font-semibold uppercase text-muted-foreground">
                  Meal Portions
                </label>
                <input
                  type="number"
                  min={1}
                  value={portions}
                  onChange={(e) => setPortions(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold uppercase text-muted-foreground">
                  Total Quantity (kg)
                </label>
                <input
                  type="number"
                  min={1}
                  value={totalQuantityKg}
                  onChange={(e) => setTotalQuantityKg(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold uppercase text-muted-foreground">Unit</label>
                <select
                  value={unit}
                  onChange={(e) => setUnit(e.target.value as typeof unit)}
                  className="mt-1.5 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm"
                >
                  <option value="kg">Kilograms (kg)</option>
                  <option value="portions">Portions</option>
                  <option value="boxes">Boxes</option>
                  <option value="trays">Trays</option>
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold uppercase text-muted-foreground">
                  Preparation Date
                </label>
                <input
                  type="date"
                  value={prepDate}
                  onChange={(e) => setPrepDate(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold uppercase text-muted-foreground">
                  Preparation Time
                </label>
                <input
                  type="time"
                  value={prepTime}
                  onChange={(e) => setPrepTime(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-border bg-card p-6 shadow-subtle space-y-4">
            <h2 className="font-heading text-base font-bold">3. Collection &amp; Food Safety</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold uppercase text-muted-foreground">
                  Pickup Address
                </label>
                <input
                  value={pickupAddress}
                  onChange={(e) => setPickupAddress(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold uppercase text-muted-foreground">
                  Contact Phone
                </label>
                <input
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold uppercase text-muted-foreground">
                  Storage Conditions
                </label>
                <input
                  value={storageConditions}
                  onChange={(e) => setStorageConditions(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold uppercase text-muted-foreground">
                  Packaging Condition
                </label>
                <input
                  value={packagingCondition}
                  onChange={(e) => setPackagingCondition(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold uppercase text-muted-foreground">
                  Allergens (comma separated)
                </label>
                <input
                  value={allergens}
                  onChange={(e) => setAllergens(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold uppercase text-muted-foreground">
                  Key Ingredients
                </label>
                <input
                  value={ingredients}
                  onChange={(e) => setIngredients(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold uppercase text-muted-foreground">
                Special Pickup Instructions
              </label>
              <input
                value={specialInstructions}
                onChange={(e) => setSpecialInstructions(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm"
              />
            </div>

            <label className="flex items-start gap-3 rounded-xl border border-emerald/30 bg-mint/35 p-4 text-xs">
              <input
                type="checkbox"
                checked={safetyAccepted}
                onChange={(e) => setSafetyAccepted(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-forest"
              />
              <span className="text-foreground">
                <strong>Provider Food Safety Declaration:</strong> I confirm this food was prepared
                in a hygienic kitchen, stored at safe temperature, and is fit for human consumption.
              </span>
            </label>
          </section>
        </div>

        {/* AI Listing Assistant Sidebar */}
        <div className="space-y-6 lg:col-span-4">
          <div className="sticky top-24 rounded-2xl border border-emerald/30 bg-card p-6 shadow-card">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-mint text-forest">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-heading text-base font-bold text-foreground">
                  AI Listing Assistant
                </h2>
                <p className="text-[11px] text-muted-foreground">Simulated draft helper</p>
              </div>
            </div>

            <div className="mt-4 overflow-hidden rounded-xl border border-border bg-muted">
              <img src={imageUrl} alt="Food upload preview" className="h-44 w-full object-cover" />
            </div>

            <label className="mt-3 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-background px-3 py-2.5 text-xs font-medium text-foreground hover:border-emerald">
              <ImagePlus className="h-4 w-4 text-emerald" />
              Upload Food Photo
              <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
            </label>

            <Button
              type="button"
              variant="emerald"
              loading={aiGenerating}
              onClick={handleRunAiAssistant}
              className="mt-3 w-full"
            >
              <Wand2 className="h-4 w-4" />
              {aiGenerating ? 'Analyzing Photo...' : 'Suggest Listing Details'}
            </Button>

            <div className="mt-4 rounded-xl border border-amber/30 bg-amber-soft/50 p-3 text-[11px] text-muted-foreground">
              <p className="flex items-center gap-1.5 font-semibold text-foreground">
                <AlertCircle className="h-3.5 w-3.5 text-amber-dark" />
                Safety Notice
              </p>
              <p className="mt-1">
                AI suggestions are editable drafts only. Image recognition cannot certify food
                safety or freshness.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Preview Modal */}
      {previewOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-elevated">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald">
                <ShieldCheck className="h-4 w-4" /> Listing Preview
              </span>
              <button
                onClick={() => setPreviewOpen(false)}
                className="text-xs font-semibold text-muted-foreground hover:text-foreground"
              >
                Close
              </button>
            </div>
            <img
              src={imageUrl}
              alt={title}
              className="mt-3 h-48 w-full rounded-xl object-cover"
            />
            <h3 className="mt-4 font-heading text-xl font-bold">{title || 'Untitled Dish'}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{description}</p>
            <div className="mt-4 flex flex-wrap gap-3 text-xs text-muted-foreground">
              <span>{totalQuantityKg} kg ({portions} portions)</span>
              <span>• {category}</span>
              <span>• {dietaryType}</span>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <Button variant="outline" onClick={() => setPreviewOpen(false)}>
                Keep Editing
              </Button>
              <Button onClick={() => submitListing('active')}>Publish Now</Button>
            </div>
          </div>
        </div>
      )}
    </PageTransition>
  );
};
