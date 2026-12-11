import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, ChevronDown, Mail, MapPin, Phone } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { PageTransition, ScrollReveal } from '@/components/animations/MotionPrimitives';
import { useToast } from '@/context/ToastContext';
import { cn } from '@/utils/cn';

const contactSchema = z.object({
  name: z.string().min(2, 'Please enter your full name'),
  email: z.string().email('Please enter a valid email address'),
  category: z.string().min(1, 'Select a support category'),
  subject: z.string().min(4, 'Subject must be at least 4 characters'),
  message: z.string().min(15, 'Message must be at least 15 characters'),
});

type ContactFormValues = z.infer<typeof contactSchema>;

const FAQS = [
  {
    q: 'How are NGOs and food providers verified?',
    a: 'All organisations submit registration documents (FSSAI / 12A / 80G) reviewed by our operations team before receiving verified status.',
  },
  {
    q: 'Can NGOs reserve only part of a large food listing?',
    a: 'Yes. Partial food reservation allows NGOs to claim the exact weight or portion count they can safely store and distribute.',
  },
  {
    q: 'Does the AI assistant certify food safety?',
    a: 'No. The AI assistant only helps draft listing details from photos. Food safety compliance is always declared and confirmed by the provider.',
  },
  {
    q: 'How does QR pickup verification work?',
    a: 'Each confirmed reservation generates a unique QR token. Volunteers scan or enter the code at pickup to record an auditable chain of custody.',
  },
];

export const ContactPage: React.FC = () => {
  const { toast } = useToast();
  const [submitted, setSubmitted] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { category: 'General Inquiry' },
  });

  const onSubmit = async () => {
    await new Promise((r) => setTimeout(r, 600));
    setSubmitted(true);
    toast({
      title: 'Message received (Demo)',
      description: 'Our operations team will respond within 24 hours.',
      type: 'success',
    });
    reset();
  };

  return (
    <PageTransition>
      <section className="bg-ivory py-16 dark:bg-background lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ScrollReveal className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              Support &amp; Partnerships
            </span>
            <h1 className="mt-2 font-heading text-4xl font-extrabold text-forest dark:text-ivory">
              Get in Touch With FoodBridge
            </h1>
            <p className="mt-3 text-muted-foreground">
              Questions about onboarding your restaurant, NGO verification, or volunteer operations?
              Reach out below.
            </p>
          </ScrollReveal>

          <div className="mt-12 grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="rounded-2xl border border-border bg-card p-6 shadow-subtle sm:p-8">
                {submitted ? (
                  <div className="py-10 text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-mint text-emerald-700">
                      <CheckCircle2 className="h-7 w-7" />
                    </div>
                    <h2 className="mt-4 font-heading text-2xl font-bold">Thank You!</h2>
                    <p className="mt-2 text-sm text-muted-foreground">
                      Your inquiry has been logged in our frontend demo. We will get back to you
                      shortly.
                    </p>
                    <Button className="mt-6" onClick={() => setSubmitted(false)}>
                      Send Another Message
                    </Button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Full Name
                        </label>
                        <input
                          {...register('name')}
                          placeholder="Aarav Mehta"
                          className="mt-1.5 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm"
                        />
                        {errors.name && (
                          <p className="mt-1 text-xs text-coral-dark">{errors.name.message}</p>
                        )}
                      </div>
                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Email Address
                        </label>
                        <input
                          {...register('email')}
                          type="email"
                          placeholder="you@organisation.org"
                          className="mt-1.5 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm"
                        />
                        {errors.email && (
                          <p className="mt-1 text-xs text-coral-dark">{errors.email.message}</p>
                        )}
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Support Category
                        </label>
                        <select
                          {...register('category')}
                          className="mt-1.5 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm"
                        >
                          <option>General Inquiry</option>
                          <option>Food Provider Onboarding</option>
                          <option>NGO Verification</option>
                          <option>Volunteer Support</option>
                          <option>Food Safety Report</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Subject
                        </label>
                        <input
                          {...register('subject')}
                          placeholder="Partnership for weekend surplus"
                          className="mt-1.5 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm"
                        />
                        {errors.subject && (
                          <p className="mt-1 text-xs text-coral-dark">{errors.subject.message}</p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Message
                      </label>
                      <textarea
                        {...register('message')}
                        rows={4}
                        placeholder="Tell us about your kitchen, shelter capacity, or question..."
                        className="mt-1.5 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm"
                      />
                      {errors.message && (
                        <p className="mt-1 text-xs text-coral-dark">{errors.message.message}</p>
                      )}
                    </div>

                    <Button type="submit" size="lg" loading={isSubmitting} className="w-full sm:w-auto">
                      Send Message
                    </Button>
                  </form>
                )}
              </div>
            </div>

            <div className="space-y-6 lg:col-span-5">
              <div className="rounded-2xl border border-border bg-card p-6 shadow-subtle space-y-4">
                <h2 className="font-heading text-lg font-bold">Direct Contact</h2>
                <div className="space-y-3 text-sm text-muted-foreground">
                  <p className="flex items-center gap-3">
                    <Mail className="h-4 w-4 text-emerald" />
                    hello@foodbridge.demo
                  </p>
                  <p className="flex items-center gap-3">
                    <Phone className="h-4 w-4 text-emerald" />
                    +91 80 4123 9900 (Demo Helpline)
                  </p>
                  <p className="flex items-center gap-3">
                    <MapPin className="h-4 w-4 text-emerald" />
                    Indiranagar Operations Hub, Bengaluru 560038
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-border bg-card p-6 shadow-subtle">
                <h2 className="font-heading text-lg font-bold">Frequently Asked Questions</h2>
                <div className="mt-4 divide-y divide-border">
                  {FAQS.map((faq, idx) => {
                    const isOpen = openFaq === idx;
                    return (
                      <div key={faq.q} className="py-3">
                        <button
                          type="button"
                          onClick={() => setOpenFaq(isOpen ? null : idx)}
                          className="flex w-full items-center justify-between gap-2 text-left text-sm font-semibold text-foreground"
                        >
                          <span>{faq.q}</span>
                          <ChevronDown
                            className={cn(
                              'h-4 w-4 shrink-0 text-muted-foreground transition-transform',
                              isOpen && 'rotate-180'
                            )}
                          />
                        </button>
                        {isOpen && (
                          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                            {faq.a}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </PageTransition>
  );
};
