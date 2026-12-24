import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { Skeleton } from '../components';
import { AuthLayout, MainLayout } from '../layouts';
import { ProtectedRoute, PublicOnlyRoute } from './ProtectedRoute';

// Route-based code splitting for fast initial page loads
const LoginPage = lazy(() => import('../pages/auth/LoginPage').then((m) => ({ default: m.LoginPage })));
const SignupPage = lazy(() => import('../pages/auth/SignupPage').then((m) => ({ default: m.SignupPage })));
const ForgotPasswordPage = lazy(() => import('../pages/auth/ForgotPasswordPage').then((m) => ({ default: m.ForgotPasswordPage })));
const ResetPasswordPage = lazy(() => import('../pages/auth/ResetPasswordPage').then((m) => ({ default: m.ResetPasswordPage })));

const HomePage = lazy(() => import('../pages/HomePage').then((m) => ({ default: m.HomePage })));
const NotFoundPage = lazy(() => import('../pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })));

const ScanHubPage = lazy(() => import('../pages/scanner/ScanHubPage').then((m) => ({ default: m.ScanHubPage })));
const CameraScanPage = lazy(() => import('../pages/scanner/CameraScanPage').then((m) => ({ default: m.CameraScanPage })));
const UploadSyllabusPage = lazy(() => import('../pages/scanner/UploadSyllabusPage').then((m) => ({ default: m.UploadSyllabusPage })));
const AnalyzePastPapersPage = lazy(() => import('../pages/scanner/AnalyzePastPapersPage').then((m) => ({ default: m.AnalyzePastPapersPage })));

const BlueprintsPage = lazy(() => import('../pages/blueprint/BlueprintsPage').then((m) => ({ default: m.BlueprintsPage })));
const GenerateBlueprintPage = lazy(() => import('../pages/blueprint/GenerateBlueprintPage').then((m) => ({ default: m.GenerateBlueprintPage })));
const BlueprintViewerPage = lazy(() => import('../pages/blueprint/BlueprintViewerPage').then((m) => ({ default: m.BlueprintViewerPage })));

const MlInsightsPage = lazy(() => import('../pages/ml/MlInsightsPage').then((m) => ({ default: m.MlInsightsPage })));

const ForumPage = lazy(() => import('../pages/forum/ForumPage').then((m) => ({ default: m.ForumPage })));
const NewDiscussionPage = lazy(() => import('../pages/forum/NewDiscussionPage').then((m) => ({ default: m.NewDiscussionPage })));
const DiscussionDetailPage = lazy(() => import('../pages/forum/DiscussionDetailPage').then((m) => ({ default: m.DiscussionDetailPage })));

const SplanPage = lazy(() => import('../pages/splan/SplanPage').then((m) => ({ default: m.SplanPage })));
const DaySchedulePage = lazy(() => import('../pages/splan/DaySchedulePage').then((m) => ({ default: m.DaySchedulePage })));

const SavedPage = lazy(() => import('../pages/saved/SavedPage').then((m) => ({ default: m.SavedPage })));

const ProfilePage = lazy(() => import('../pages/profile/ProfilePage').then((m) => ({ default: m.ProfilePage })));
const EditProfilePage = lazy(() => import('../pages/profile/EditProfilePage').then((m) => ({ default: m.EditProfilePage })));
const SubscriptionPage = lazy(() => import('../pages/profile/SubscriptionPage').then((m) => ({ default: m.SubscriptionPage })));
const PaymentMethodsPage = lazy(() => import('../pages/profile/PaymentMethodsPage').then((m) => ({ default: m.PaymentMethodsPage })));

const SettingsPage = lazy(() => import('../pages/settings/SettingsPage').then((m) => ({ default: m.SettingsPage })));
const ChangePasswordPage = lazy(() => import('../pages/settings/ChangePasswordPage').then((m) => ({ default: m.ChangePasswordPage })));
const DataManagementPage = lazy(() => import('../pages/settings/DataManagementPage').then((m) => ({ default: m.DataManagementPage })));
const PrivacyPolicyPage = lazy(() => import('../pages/settings/PrivacyPolicyPage').then((m) => ({ default: m.PrivacyPolicyPage })));
const HelpCenterPage = lazy(() => import('../pages/settings/HelpCenterPage').then((m) => ({ default: m.HelpCenterPage })));
const AboutPage = lazy(() => import('../pages/settings/AboutPage').then((m) => ({ default: m.AboutPage })));

function RouteFallback() {
  return (
    <div className="space-y-4 py-4" role="status" aria-label="Loading page">
      <Skeleton className="h-8 w-56 max-w-full" />
      <Skeleton className="h-4 w-80 max-w-full" />
      <div className="grid gap-4 pt-2 md:grid-cols-3">
        <Skeleton className="h-28 w-full rounded-2xl" />
        <Skeleton className="h-28 w-full rounded-2xl" />
        <Skeleton className="h-28 w-full rounded-2xl" />
      </div>
    </div>
  );
}

export function AppRoutes() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        {/* Public Auth Routes */}
        <Route element={<PublicOnlyRoute />}>
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
          </Route>
        </Route>

        {/* Protected Student Workspace (single verified role: student) */}
        <Route element={<ProtectedRoute enabled={true} allowedRoles={['student']} />}>
          <Route element={<MainLayout />}>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<HomePage />} />

            {/* Syllabus Scanner & Past Papers */}
            <Route path="/scan" element={<ScanHubPage />} />
            <Route path="/scan/camera" element={<CameraScanPage />} />
            <Route path="/scan/upload" element={<UploadSyllabusPage />} />
            <Route path="/analyze" element={<AnalyzePastPapersPage />} />

            {/* Blueprint Generation, CRUD Manager & Viewer */}
            <Route path="/blueprints" element={<BlueprintsPage />} />
            <Route path="/blueprint/generate" element={<GenerateBlueprintPage />} />
            <Route path="/blueprint/:id" element={<BlueprintViewerPage />} />

            {/* Existing PHP -> Django ML Bridge Endpoints */}
            <Route path="/ml-insights" element={<MlInsightsPage />} />

            {/* Community Forum */}
            <Route path="/forum" element={<ForumPage />} />
            <Route path="/forum/new" element={<NewDiscussionPage />} />
            <Route path="/forum/:id" element={<DiscussionDetailPage />} />

            {/* Study Planner (S.Plan) */}
            <Route path="/splan" element={<SplanPage />} />
            <Route path="/splan/:day" element={<DaySchedulePage />} />

            {/* Saved Library */}
            <Route path="/saved" element={<SavedPage />} />

            {/* Profile & Subscription */}
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/profile/edit" element={<EditProfilePage />} />
            <Route path="/subscription" element={<SubscriptionPage />} />
            <Route path="/payment-methods" element={<PaymentMethodsPage />} />

            {/* Settings & Support */}
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/settings/change-password" element={<ChangePasswordPage />} />
            <Route path="/settings/data-management" element={<DataManagementPage />} />
            <Route path="/settings/privacy-policy" element={<PrivacyPolicyPage />} />
            <Route path="/settings/help-center" element={<HelpCenterPage />} />
            <Route path="/settings/about" element={<AboutPage />} />

            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Route>
      </Routes>
    </Suspense>
  );
}
