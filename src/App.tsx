/**
 * Main router for FoodBridge.
 * Connects public pages, auth screens, and all 4 role dashboards (Provider, NGO, Volunteer, Admin).
 * Also handles scroll-to-top on route changes and renders the 404 fallback page.
 */
import React, { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { AppProvider } from '@/context/AppContext';
import { ToastProvider } from '@/context/ToastContext';
import { PublicLayout } from '@/layouts/PublicLayout';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { NotificationsView } from '@/components/common/NotificationsView';
import { AIChatbot } from '@/components/ai/AIChatbot';

// Public Pages
import { LandingPage } from '@/pages/public/LandingPage';
import { AboutPage } from '@/pages/public/AboutPage';
import { HowItWorksPage } from '@/pages/public/HowItWorksPage';
import { ContactPage } from '@/pages/public/ContactPage';
import { NotFoundPage } from '@/pages/public/NotFoundPage';
import { AccessStatusPage } from '@/pages/public/AccessStatusPage';
import { RolePortalPage } from '@/pages/public/RolePortalPage';
import { GlobalImpactAnalyticsPage } from '@/components/analytics/ImpactAnalyticsModule';

// Auth Pages
import { LoginPage } from '@/pages/auth/LoginPage';
import { RegisterPage } from '@/pages/auth/RegisterPage';

// Provider Pages
import { ProviderOverview } from '@/pages/provider/ProviderOverview';
import { ProviderListingsPage } from '@/pages/provider/ProviderListingsPage';
import { CreateListingPage } from '@/pages/provider/CreateListingPage';
import { ProviderListingDetailPage } from '@/pages/provider/ProviderListingDetailPage';
import { ProviderReservationsPage } from '@/pages/provider/ProviderReservationsPage';
import { ProviderPickupsPage } from '@/pages/provider/ProviderPickupsPage';
import { ProviderHistoryPage } from '@/pages/provider/ProviderHistoryPage';
import { ProviderAnalyticsPage } from '@/pages/provider/ProviderAnalyticsPage';
import { ProviderProfilePage } from '@/pages/provider/ProviderProfilePage';

// NGO Pages
import { NgoOverview } from '@/pages/ngo/NgoOverview';
import { DiscoverFoodPage } from '@/pages/ngo/DiscoverFoodPage';
import { NgoMapPage } from '@/pages/ngo/NgoMapPage';
import { NgoFoodDetailPage } from '@/pages/ngo/NgoFoodDetailPage';
import { NgoReservationsPage } from '@/pages/ngo/NgoReservationsPage';
import { NgoTrackingPage } from '@/pages/ngo/NgoTrackingPage';
import { NgoVolunteersPage } from '@/pages/ngo/NgoVolunteersPage';
import { NgoReceivedPage } from '@/pages/ngo/NgoReceivedPage';
import { NgoImpactPage } from '@/pages/ngo/NgoImpactPage';
import { NgoProfilePage } from '@/pages/ngo/NgoProfilePage';

// Volunteer Pages
import { VolunteerOverview } from '@/pages/volunteer/VolunteerOverview';
import { VolunteerTasksPage } from '@/pages/volunteer/VolunteerTasksPage';
import { VolunteerAssignmentsPage } from '@/pages/volunteer/VolunteerAssignmentsPage';
import { VolunteerActivePickupPage } from '@/pages/volunteer/VolunteerActivePickupPage';
import { VolunteerHistoryPage } from '@/pages/volunteer/VolunteerHistoryPage';
import { VolunteerContributionsPage } from '@/pages/volunteer/VolunteerContributionsPage';
import { VolunteerProfilePage } from '@/pages/volunteer/VolunteerProfilePage';
import { VolunteerSettingsPage } from '@/pages/volunteer/VolunteerSettingsPage';

// Admin Pages
import { AdminOverview } from '@/pages/admin/AdminOverview';
import { AdminUsersPage } from '@/pages/admin/AdminUsersPage';
import { AdminVerificationPage } from '@/pages/admin/AdminVerificationPage';
import { AdminListingsPage } from '@/pages/admin/AdminListingsPage';
import { AdminPickupsPage } from '@/pages/admin/AdminPickupsPage';
import { AdminComplaintsPage } from '@/pages/admin/AdminComplaintsPage';
import { AdminAnalyticsPage } from '@/pages/admin/AdminAnalyticsPage';
import { AdminSettingsPage } from '@/pages/admin/AdminSettingsPage';
import { AdminVolunteersPage } from '@/pages/admin/AdminVolunteersPage';
import { AdminFoodSafetyPage } from '@/pages/admin/AdminFoodSafetyPage';
import { AdminAuditLogsPage } from '@/pages/admin/AdminAuditLogsPage';

const ScrollToTop: React.FC = () => {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash]);
  return null;
};

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AppProvider>
        <ToastProvider>
          <BrowserRouter>
            <ScrollToTop />
            <Routes>
              {/* Public Website */}
              <Route element={<PublicLayout />}>
                <Route path="/" element={<LandingPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/how-it-works" element={<HowItWorksPage />} />
                <Route path="/for-providers" element={<RolePortalPage role="provider" />} />
                <Route path="/for-ngos" element={<RolePortalPage role="ngo" />} />
                <Route path="/for-volunteers" element={<RolePortalPage role="volunteer" />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/access/unauthorized" element={<AccessStatusPage variant="unauthorized" />} />
                <Route path="/access/session-expired" element={<AccessStatusPage variant="session-expired" />} />
                <Route path="/access/permission-denied" element={<AccessStatusPage variant="permission-denied" />} />
              </Route>

              {/* Auth (Role-Specific & General Entry Points) */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/auth/provider/login" element={<LoginPage fixedRole="provider" />} />
              <Route path="/auth/provider/register" element={<RegisterPage fixedRole="provider" />} />
              <Route path="/auth/ngo/login" element={<LoginPage fixedRole="ngo" />} />
              <Route path="/auth/ngo/register" element={<RegisterPage fixedRole="ngo" />} />
              <Route path="/auth/volunteer/login" element={<LoginPage fixedRole="volunteer" />} />
              <Route path="/auth/volunteer/register" element={<RegisterPage fixedRole="volunteer" />} />
              <Route path="/admin/login" element={<LoginPage fixedRole="admin" />} />

              {/* Food Provider Dashboard */}
              <Route path="/provider" element={<DashboardLayout role="provider" />}>
                <Route index element={<ProviderOverview />} />
                <Route path="listings" element={<ProviderListingsPage />} />
                <Route path="listings/:id" element={<ProviderListingDetailPage />} />
                <Route path="create" element={<CreateListingPage />} />
                <Route path="reservations" element={<ProviderReservationsPage />} />
                <Route path="pickups" element={<ProviderPickupsPage />} />
                <Route path="history" element={<ProviderHistoryPage />} />
                <Route path="analytics" element={<ProviderAnalyticsPage />} />
                <Route path="impact-report" element={<GlobalImpactAnalyticsPage role="provider" />} />
                <Route path="notifications" element={<NotificationsView role="provider" />} />
                <Route path="profile" element={<ProviderProfilePage />} />
                <Route path="settings" element={<ProviderProfilePage />} />
              </Route>

              {/* NGO Dashboard */}
              <Route path="/ngo" element={<DashboardLayout role="ngo" />}>
                <Route index element={<NgoOverview />} />
                <Route path="discover" element={<DiscoverFoodPage />} />
                <Route path="map" element={<NgoMapPage />} />
                <Route path="food/:id" element={<NgoFoodDetailPage />} />
                <Route path="reservations" element={<NgoReservationsPage />} />
                <Route path="tracking" element={<NgoTrackingPage />} />
                <Route path="volunteers" element={<NgoVolunteersPage />} />
                <Route path="received" element={<NgoReceivedPage />} />
                <Route path="impact" element={<NgoImpactPage />} />
                <Route path="impact-report" element={<GlobalImpactAnalyticsPage role="ngo" />} />
                <Route path="notifications" element={<NotificationsView role="ngo" />} />
                <Route path="profile" element={<NgoProfilePage />} />
                <Route path="settings" element={<NgoProfilePage />} />
              </Route>

              {/* Volunteer Dashboard */}
              <Route path="/volunteer" element={<DashboardLayout role="volunteer" />}>
                <Route index element={<VolunteerOverview />} />
                <Route path="tasks" element={<VolunteerTasksPage />} />
                <Route path="assignments" element={<VolunteerAssignmentsPage />} />
                <Route path="active-pickup" element={<VolunteerActivePickupPage />} />
                <Route path="history" element={<VolunteerHistoryPage />} />
                <Route path="contributions" element={<VolunteerContributionsPage />} />
                <Route path="impact-report" element={<GlobalImpactAnalyticsPage role="volunteer" />} />
                <Route path="notifications" element={<NotificationsView role="volunteer" />} />
                <Route path="profile" element={<VolunteerProfilePage />} />
                <Route path="settings" element={<VolunteerSettingsPage />} />
              </Route>

              {/* Admin Dashboard */}
              <Route path="/admin" element={<DashboardLayout role="admin" />}>
                <Route index element={<AdminOverview />} />
                <Route path="users" element={<AdminUsersPage defaultRole="all" title="User Management" />} />
                <Route
                  path="providers"
                  element={<AdminUsersPage defaultRole="provider" title="Food Providers" />}
                />
                <Route path="ngos" element={<AdminUsersPage defaultRole="ngo" title="Verified NGOs" />} />
                <Route path="volunteers" element={<AdminVolunteersPage />} />
                <Route path="verification" element={<AdminVerificationPage />} />
                <Route path="listings" element={<AdminListingsPage />} />
                <Route path="reservations" element={<AdminPickupsPage />} />
                <Route path="pickups" element={<AdminPickupsPage />} />
                <Route path="complaints" element={<AdminComplaintsPage />} />
                <Route path="food-safety" element={<AdminFoodSafetyPage />} />
                <Route path="analytics" element={<GlobalImpactAnalyticsPage role="admin" />} />
                <Route path="reports" element={<AdminAnalyticsPage />} />
                <Route path="audit-logs" element={<AdminAuditLogsPage />} />
                <Route path="notifications" element={<NotificationsView role="admin" />} />
                <Route path="settings" element={<AdminSettingsPage />} />
              </Route>

              <Route element={<PublicLayout />}>
                <Route path="*" element={<NotFoundPage />} />
              </Route>
            </Routes>
            <AIChatbot />
          </BrowserRouter>
        </ToastProvider>
      </AppProvider>
    </MotionConfig>
  );
}

export default App;
