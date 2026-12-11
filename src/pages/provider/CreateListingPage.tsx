/**
 * 5-step Food Listing creation & editing wizard at "/provider/create".
 * Guides providers through Basic Info, Quantity, Preparation, Food Safety declarations, and Pickup,
 * alongside a simulated AI Listing Assistant sidebar and preview/publish modals.
 */
import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Eye,
  ImagePlus,
  MapPin,
  ShieldCheck,
  Sparkles,
  Trash2,
  Wand2,
} from 'lucide-react';
import { Button } from '@/components/common/Button';
import { PageTransition } from '@/components/animations/MotionPrimitives';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';
import { cloudinaryService } from '@/services/external/cloudinaryService';
import { mapService, GeocodedLocation } from '@/services/external/mapService';
import { DietaryType, FoodCategory } from '@/types';
import { cn } from '@/utils/cn';

const CATEGORIES: FoodCategory[] = [
  'Cooked Meals',
  'Bakery & Bread',
  'Fresh Produce',
  'Dairy & Chilled',
  'Packaged & Dry',
  'Beverages',
  'Banquet Surplus',
];

const STEPS = [
  { n: 1, label: 'Basic Info' },
  { n: 2, label: 'Quantity' },
  { n: 3, label: 'Preparation' },
  { n: 4, label: 'Food Safety' },
  { n: 5, label: 'Pickup' },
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

  const [step, setStep] = useState(1);
  const [title, setTitle] = useState(existing?.title || '');
  const [description, setDescription] = useState(existing?.description || '');
  const [category, setCategory] = useState<FoodCategory>(existing?.category || 'Cooked Meals');
  const [dietaryType, setDietaryType] = useState<DietaryType>(existing?.dietaryType || 'vegetarian');
  const [images, setImages] = useState<string[]>(
    existing?.images?.length
      ? existing.images
      : ['https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=900&q=80']
  );

  // Step 2: Quantity
  const [portions, setPortions] = useState(existing?.portions || 50);
  const [totalQuantityKg, setTotalQuantityKg] = useState(existing?.totalQuantityKg || 20);
  const [unit, setUnit] = useState<'kg' | 'portions' | 'boxes' | 'trays'>(existing?.unit || 'kg');
  const [quantityNotes, setQuantityNotes] = useState('Packed in 1000ml stackable trays');

  // Step 3: Preparation
  const [prepDate, setPrepDate] = useState(existing?.preparationDate || '2026-12-11');
  const [prepTime, setPrepTime] = useState(existing?.preparationTime || '13:00');
  const [availableTime, setAvailableTime] = useState('14:00');
  const [storageConditions, setStorageConditions] = useState(
    existing?.storageConditions || 'Hot-held at 65°C in insulated containers'
  );
  const [packagingCondition, setPackagingCondition] = useState(
    existing?.packagingCondition || 'Tamper-evident food-grade PP containers'
  );

  // Step 4: Food Safety
  const [ingredients, setIngredients] = useState(
    existing?.ingredients || 'Rice, lentils, seasonal vegetables, mild spices'
  );
  const [allergens, setAllergens] = useState(existing?.allergens.join(', ') || 'Dairy');
  const [storageInstructions, setStorageInstructions] = useState(
    'Keep covered; reheat above 74°C if consumed after 2 hours.'
  );
  const [packagingConfirmed, setPackagingConfirmed] = useState(true);
  const [safetyAccepted, setSafetyAccepted] = useState(existing?.safetyDeclarationAccepted ?? false);

  // Step 5: Pickup
  const [pickupStart, setPickupStart] = useState('15:00');
  const [pickupDeadlineHours, setPickupDeadlineHours] = useState(4);
  const [pickupAddress, setPickupAddress] = useState(
    existing?.pickupAddress || '100 Feet Road, Indiranagar, Bengaluru 560038'
  );
  const [zonePreset, setZonePreset] = useState('Indiranagar (12.9784, 77.6408)');
  const [specialInstructions, setSpecialInstructions] = useState(
    existing?.specialInstructions || 'Use service gate on 12th Main.'
  );
  const [contactPhone, setContactPhone] = useState(
    existing?.contactPhone || currentUser?.phone || '+91 98450 11223'
  );

  const [aiGenerating, setAiGenerating] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [geoResults, setGeoResults] = useState<GeocodedLocation[]>([]);
  const [selectedCoords, setSelectedCoords] = useState<{ lat: number; lng: number }>({
    lat: existing?.lat || 12.9784,
    lng: existing?.lng || 77.6408,
  });
  const [previewOpen, setPreviewOpen] = useState(false);
  const [publishedSuccess, setPublishedSuccess] = useState(false);

  useEffect(() => {
    if (existing) {
      setTitle(existing.title);
      setDescription(existing.description);
      return;
    }
    try {
      const rawDraft = sessionStorage.getItem('foodbridge_ai_listing_draft');
      if (rawDraft) {
        const draft = JSON.parse(rawDraft);
        if (draft.title) setTitle(draft.title);
        if (draft.description) setDescription(draft.description);
        if (draft.category) setCategory(draft.category);
        if (draft.dietaryType) setDietaryType(draft.dietaryType);
        if (draft.totalQuantityKg) setTotalQuantityKg(Number(draft.totalQuantityKg));
        if (draft.portions) setPortions(Number(draft.portions));
        if (draft.pickupDeadlineHours) setPickupDeadlineHours(Number(draft.pickupDeadlineHours));
        sessionStorage.removeItem('foodbridge_ai_listing_draft');
        toast({
          title: 'AI draft loaded into form',
          description: 'Review all details and complete food safety declarations.',
          type: 'info',
        });
      }
    } catch {
      // ignore storage errors
    }
  }, [existing, toast]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    for (const file of files) {
      try {
        setUploadProgress(5);
        const result = await cloudinaryService.uploadImage(file, (pct) => setUploadProgress(pct));
        setImages((prev) => [...prev, result.url]);
        toast({
          title:
            result.source === 'cloudinary'
              ? 'Uploaded to Cloudinary'
              : 'Local preview added (Cloudinary env not set)',
          type: 'success',
        });
      } catch (err) {
        toast({
          title: 'Image upload failed',
          description: (err as Error).message,
          type: 'error',
        });
      } finally {
        setUploadProgress(null);
      }
    }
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
        title: 'AI Demo Suggestions Applied',
        description: 'All fields remain editable. Please verify before publishing.',
        type: 'success',
      });
    }, 850);
  };

  const validateStep = (currentStep: number): boolean => {
    if (currentStep === 1 && (!title.trim() || !description.trim())) {
      toast({ title: 'Please enter food title and description', type: 'error' });
      return false;
    }
    if (currentStep === 2 && (portions <= 0 || totalQuantityKg <= 0)) {
      toast({ title: 'Quantity and portions must be greater than zero', type: 'error' });
      return false;
    }
    if (currentStep === 4 && (!safetyAccepted || !packagingConfirmed)) {
      toast({
        title: 'Safety & packaging declarations required',
        description: 'Confirm both declarations before proceeding.',
        type: 'warning',
      });
      return false;
    }
    return true;
  };

  const handleNextStep = () => {
    if (!validateStep(step)) return;
    setStep((s) => Math.min(5, s + 1));
  };

  const submitListing = (status: 'active' | 'draft') => {
    if (!title.trim() || !description.trim()) {
      toast({ title: 'Please complete Step 1 basic details', type: 'error' });
      setStep(1);
      return;
    }
    if (status === 'active' && (!safetyAccepted || !packagingConfirmed)) {
      toast({
        title: 'Food safety declaration required',
        description: 'Confirm hygiene & packaging declarations in Step 4.',
        type: 'warning',
      });
      setStep(4);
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
      images,
      portions: Number(portions),
      totalQuantityKg: Number(totalQuantityKg),
      unit,
      preparationDate: prepDate,
      preparationTime: prepTime,
      availableFrom: new Date().toISOString(),
      pickupStartTime: new Date().toISOString(),
      pickupDeadline: new Date(Date.now() + pickupDeadlineHours * 3600 * 1000).toISOString(),
      pickupAddress,
      lat: selectedCoords.lat,
      lng: selectedCoords.lng,
      distanceKm: 2.4,
      storageConditions: `${storageConditions} (${storageInstructions})`,
      packagingCondition: packagingCondition,
      allergens: allergens
        .split(',')
        .map((a) => a.trim())
        .filter(Boolean),
      ingredients,
      safetyDeclarationAccepted: safetyAccepted,
      specialInstructions: `${specialInstructions} | ${quantityNotes}`,
      contactPhone,
      status,
      aiSuggested: true,
    };

    if (existing) {
      updateListing(existing.id, payload);
      toast({ title: 'Listing updated', type: 'success' });
      navigate('/provider/listings');
    } else {
      createListing(payload);
      if (status === 'draft') {
        toast({ title: 'Saved as draft', type: 'info' });
        navigate('/provider/listings');
      } else {
        setPublishedSuccess(true);
      }
    }
  };

  return (
    <PageTransition className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">
            {existing ? 'Edit Food Listing' : 'Create Food Listing'}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            5-step surplus food workflow with AI-assisted drafting.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => setPreviewOpen(true)}>
            <Eye className="h-4 w-4" />
            Preview
          </Button>
          <Button variant="secondary" size="sm" onClick={() => submitListing('draft')}>
            Save Draft
          </Button>
          <Button size="sm" onClick={() => submitListing('active')}>
            {existing ? 'Save Changes' : 'Publish Listing'}
          </Button>
        </div>
      </div>

      {/* Step Progress Indicator */}
      <div className="rounded-2xl border border-border bg-card p-4 shadow-subtle">
        <div className="flex items-center justify-between gap-2 overflow-x-auto">
          {STEPS.map((s, idx) => (
            <React.Fragment key={s.n}>
              <button
                type="button"
                onClick={() => setStep(s.n)}
                className="flex shrink-0 items-center gap-2 text-left"
              >
                <span
                  className={cn(
                    'flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition',
                    step > s.n
                      ? 'bg-emerald text-white'
                      : step === s.n
                      ? 'bg-forest text-ivory'
                      : 'bg-muted text-muted-foreground'
                  )}
                >
                  {step > s.n ? <Check className="h-4 w-4" /> : s.n}
                </span>
                <span
                  className={cn(
                    'text-xs font-semibold',
                    step >= s.n ? 'text-foreground' : 'text-muted-foreground'
                  )}
                >
                  {s.label}
                </span>
              </button>
              {idx < STEPS.length - 1 && <div className="h-0.5 min-w-[20px] flex-1 bg-border" />}
            </React.Fragment>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Multi-Step Form */}
        <div className="lg:col-span-8">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-subtle">
            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div
                  key="s1"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="space-y-4"
                >
                  <h2 className="font-heading text-lg font-bold">Step 1 – Basic Food Information</h2>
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
                  <div>
                    <label className="text-xs font-semibold uppercase text-muted-foreground">
                      Multiple Image Preview ({images.length})
                    </label>
                    <div className="mt-2 grid grid-cols-3 gap-3 sm:grid-cols-4">
                      {images.map((src, i) => (
                        <div key={i} className="group relative overflow-hidden rounded-xl border border-border">
                          <img src={src} alt={`Food ${i + 1}`} className="h-20 w-full object-cover" />
                          {images.length > 1 && (
                            <button
                              type="button"
                              onClick={() => setImages((p) => p.filter((_, idx) => idx !== i))}
                              className="absolute right-1 top-1 rounded-full bg-black/65 p-1 text-white opacity-0 transition group-hover:opacity-100"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          )}
                        </div>
                      ))}
                      <label className="flex h-20 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-border text-xs text-muted-foreground hover:border-emerald">
                        <ImagePlus className="h-5 w-5 text-emerald" />
                        <span className="mt-1">Add</span>
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          onChange={handleImageUpload}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div
                  key="s2"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="space-y-4"
                >
                  <h2 className="font-heading text-lg font-bold">Step 2 – Quantity Details</h2>
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div>
                      <label className="text-xs font-semibold uppercase text-muted-foreground">
                        Total Quantity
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
                        Unit
                      </label>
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
                  <div>
                    <label className="text-xs font-semibold uppercase text-muted-foreground">
                      Quantity &amp; Container Breakdown
                    </label>
                    <input
                      value={quantityNotes}
                      onChange={(e) => setQuantityNotes(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm"
                    />
                  </div>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div
                  key="s3"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="space-y-4"
                >
                  <h2 className="font-heading text-lg font-bold">Step 3 – Preparation Details</h2>
                  <div className="grid gap-4 sm:grid-cols-3">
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
                    <div>
                      <label className="text-xs font-semibold uppercase text-muted-foreground">
                        Available From
                      </label>
                      <input
                        type="time"
                        value={availableTime}
                        onChange={(e) => setAvailableTime(e.target.value)}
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
                </motion.div>
              )}

              {step === 4 && (
                <motion.div
                  key="s4"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="space-y-4"
                >
                  <h2 className="font-heading text-lg font-bold">Step 4 – Food Safety Details</h2>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="text-xs font-semibold uppercase text-muted-foreground">
                        Ingredient Information
                      </label>
                      <input
                        value={ingredients}
                        onChange={(e) => setIngredients(e.target.value)}
                        className="mt-1.5 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm"
                      />
                    </div>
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
                  </div>
                  <div>
                    <label className="text-xs font-semibold uppercase text-muted-foreground">
                      Storage &amp; Reheating Instructions
                    </label>
                    <input
                      value={storageInstructions}
                      onChange={(e) => setStorageInstructions(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div className="rounded-xl border border-amber/35 bg-amber-soft/50 p-3.5 text-xs text-muted-foreground">
                    <strong className="text-foreground">Food Safety Reminder:</strong> FoodBridge
                    facilitates coordination only and does not inspect or certify food safety.
                    Providers are responsible for hygiene and temperature compliance.
                  </div>
                  <label className="flex items-start gap-3 rounded-xl border border-border p-3.5 text-xs">
                    <input
                      type="checkbox"
                      checked={packagingConfirmed}
                      onChange={(e) => setPackagingConfirmed(e.target.checked)}
                      className="mt-0.5 h-4 w-4 accent-forest"
                    />
                    <span>
                      <strong>Packaging Confirmation:</strong> Food is sealed in clean, leak-proof,
                      food-grade containers suitable for transit.
                    </span>
                  </label>
                  <label className="flex items-start gap-3 rounded-xl border border-emerald/35 bg-mint/35 p-3.5 text-xs">
                    <input
                      type="checkbox"
                      checked={safetyAccepted}
                      onChange={(e) => setSafetyAccepted(e.target.checked)}
                      className="mt-0.5 h-4 w-4 accent-forest"
                    />
                    <span>
                      <strong>Provider Food Safety Declaration:</strong> I confirm this food was
                      prepared hygienically, held at safe temperatures, and is fit for consumption.
                    </span>
                  </label>
                </motion.div>
              )}

              {step === 5 && (
                <motion.div
                  key="s5"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="space-y-4"
                >
                  <h2 className="font-heading text-lg font-bold">Step 5 – Pickup Details</h2>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="text-xs font-semibold uppercase text-muted-foreground">
                        Pickup Start Time
                      </label>
                      <input
                        type="time"
                        value={pickupStart}
                        onChange={(e) => setPickupStart(e.target.value)}
                        className="mt-1.5 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold uppercase text-muted-foreground">
                        Pickup Window (Hours)
                      </label>
                      <select
                        value={pickupDeadlineHours}
                        onChange={(e) => setPickupDeadlineHours(Number(e.target.value))}
                        className="mt-1.5 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm"
                      >
                        <option value={2}>Within 2 Hours</option>
                        <option value={4}>Within 4 Hours</option>
                        <option value={6}>Within 6 Hours</option>
                      </select>
                    </div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="text-xs font-semibold uppercase text-muted-foreground">
                        Pickup Address
                      </label>
                      <div className="mt-1.5 flex gap-2">
                        <input
                          value={pickupAddress}
                          onChange={(e) => setPickupAddress(e.target.value)}
                          className="flex-1 rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm"
                        />
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={async () => {
                            const results = await mapService.searchAddress(pickupAddress);
                            setGeoResults(results);
                            if (results.length === 0) {
                              toast({ title: 'No matching OpenStreetMap addresses found', type: 'info' });
                            }
                          }}
                        >
                          Search
                        </Button>
                      </div>
                      {geoResults.length > 0 && (
                        <div className="mt-1.5 max-h-32 overflow-y-auto rounded-lg border border-border bg-card p-1 text-xs">
                          {geoResults.map((g) => (
                            <button
                              key={g.displayName}
                              type="button"
                              onClick={() => {
                                setPickupAddress(g.displayName);
                                setSelectedCoords({ lat: g.lat, lng: g.lng });
                                setGeoResults([]);
                              }}
                              className="block w-full rounded px-2 py-1 text-left hover:bg-muted"
                            >
                              {g.displayName}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                    <div>
                      <label className="text-xs font-semibold uppercase text-muted-foreground">
                        Coordinates / Browser Geolocation
                      </label>
                      <div className="mt-1.5 flex items-center justify-between gap-2 rounded-lg border border-input bg-background px-3 py-2 text-xs">
                        <span className="inline-flex items-center gap-1.5 truncate">
                          <MapPin className="h-4 w-4 shrink-0 text-emerald" />
                          {selectedCoords.lat.toFixed(4)}, {selectedCoords.lng.toFixed(4)}
                        </span>
                        <Button
                          type="button"
                          size="sm"
                          variant="secondary"
                          onClick={async () => {
                            try {
                              const pos = await mapService.getCurrentPosition();
                              setSelectedCoords(pos);
                              setZonePreset(`${pos.lat}, ${pos.lng}`);
                              toast({ title: 'Current location captured', type: 'success' });
                            } catch (err) {
                              toast({
                                title: 'Geolocation unavailable',
                                description: (err as Error).message,
                                type: 'warning',
                              });
                            }
                          }}
                        >
                          Use My Location
                        </Button>
                      </div>
                    </div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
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
                </motion.div>
              )}
            </AnimatePresence>

            <div className="mt-8 flex items-center justify-between border-t border-border pt-4">
              <Button
                type="button"
                variant="outline"
                disabled={step === 1}
                onClick={() => setStep((s) => Math.max(1, s - 1))}
              >
                Previous
              </Button>
              {step < 5 ? (
                <Button type="button" onClick={handleNextStep}>
                  Next Step
                </Button>
              ) : (
                <Button type="button" variant="emerald" onClick={() => submitListing('active')}>
                  {existing ? 'Save Changes' : 'Publish Food Listing'}
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* AI Listing Assistant Sidebar */}
        <div className="lg:col-span-4">
          <div className="sticky top-24 rounded-2xl border border-emerald/30 bg-card p-6 shadow-card">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-mint text-forest">
                  <Sparkles className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-heading text-base font-bold text-foreground">
                    AI Listing Assistant
                  </h2>
                  <p className="text-[11px] text-muted-foreground">Demo AI Functionality</p>
                </div>
              </div>
              <span className="rounded-full bg-mint px-2 py-0.5 text-[10px] font-bold text-forest">
                DEMO
              </span>
            </div>

            <div className="mt-4 overflow-hidden rounded-xl border border-border bg-muted">
              <img src={images[0]} alt="Food upload preview" className="h-44 w-full object-cover" />
            </div>

            <label className="mt-3 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-background px-3 py-2.5 text-xs font-medium text-foreground hover:border-emerald">
              <ImagePlus className="h-4 w-4 text-emerald" />
              {uploadProgress !== null ? `Uploading (${uploadProgress}%)...` : 'Upload Food Photo'}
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
              {aiGenerating ? 'Generating Suggestions...' : 'Suggest Title, Category & Desc'}
            </Button>

            <div className="mt-4 rounded-xl border border-amber/30 bg-amber-soft/50 p-3 text-[11px] text-muted-foreground">
              <p className="flex items-center gap-1.5 font-semibold text-foreground">
                <AlertCircle className="h-3.5 w-3.5 text-amber-dark" />
                Simulated AI Notice
              </p>
              <p className="mt-1">
                Suggestions are simulated demo drafts and always editable. Image recognition never
                certifies food safety.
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
            <img src={images[0]} alt={title} className="mt-3 h-48 w-full rounded-xl object-cover" />
            <h3 className="mt-4 font-heading text-xl font-bold">{title || 'Untitled Dish'}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{description}</p>
            <div className="mt-4 flex flex-wrap gap-3 text-xs text-muted-foreground">
              <span>
                {totalQuantityKg} {unit} ({portions} portions)
              </span>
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

      {/* Published Success Modal */}
      {publishedSuccess && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md rounded-2xl border border-border bg-card p-6 text-center shadow-elevated"
          >
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-mint text-emerald-700">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <h3 className="mt-4 font-heading text-xl font-bold">Food Listing Published!</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              “{title}” ({totalQuantityKg} {unit}) is now live for nearby verified NGOs.
            </p>
            <div className="mt-6 flex gap-2">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => {
                  setPublishedSuccess(false);
                  navigate('/provider');
                }}
              >
                Overview
              </Button>
              <Button
                className="flex-1"
                onClick={() => {
                  setPublishedSuccess(false);
                  navigate('/provider/listings');
                }}
              >
                My Listings
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </PageTransition>
  );
};
