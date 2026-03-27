import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import App from './App.tsx';
import PageLayout from './components/PageLayout.tsx';
import FAQPage from './pages/FAQPage.tsx';
import TermsOfService from './pages/TermsOfService.tsx';
import PrivacyPolicy from './pages/PrivacyPolicy.tsx';
import Disclaimer from './pages/Disclaimer.tsx';
import LegalPolicy from './pages/LegalPolicy.tsx';
import Checkout from './pages/checkout/Checkout.tsx';
import SubscriptionSettings from './pages/dashboard/SubscriptionSettings.tsx';
import NotFound from './pages/NotFound.tsx';
import { AuthProvider } from './contexts/AuthContext';
import ScrollToTop from './components/ScrollToTop.tsx';
import './index.css';

// Admin imports
import AdminLayout from './layouts/AdminLayout.tsx';
import AdminLogin from './pages/admin/AdminLogin.tsx';
import Dashboard from './pages/admin/Dashboard.tsx';
import UsersPage from './pages/admin/Users.tsx';
import UserDetail from './pages/admin/UserDetail.tsx';
import OrdersPage from './pages/admin/Orders.tsx';
import SettingsPage from './pages/admin/Settings.tsx';

// Wrapper component for pages that need the simple layout
function PageWrapper({ children }: { children: React.ReactNode }) {
  return <PageLayout>{children}</PageLayout>;
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <ScrollToTop />
      <AuthProvider>
        <Routes>
          {/* Main Landing Page */}
          <Route path="/" element={<App />} />

          {/* Legal & Info Pages with Simple Layout */}
          <Route
            path="/faq"
            element={
              <PageWrapper>
                <FAQPage />
              </PageWrapper>
            }
          />
          <Route
            path="/terms"
            element={
              <PageWrapper>
                <TermsOfService />
              </PageWrapper>
            }
          />
          <Route
            path="/terms-of-service"
            element={
              <PageWrapper>
                <TermsOfService />
              </PageWrapper>
            }
          />
          <Route
            path="/privacy"
            element={
              <PageWrapper>
                <PrivacyPolicy />
              </PageWrapper>
            }
          />
          <Route
            path="/privacy-policy"
            element={
              <PageWrapper>
                <PrivacyPolicy />
              </PageWrapper>
            }
          />
          <Route
            path="/disclaimer"
            element={
              <PageWrapper>
                <Disclaimer />
              </PageWrapper>
            }
          />
          <Route
            path="/legal"
            element={
              <PageWrapper>
                <LegalPolicy />
              </PageWrapper>
            }
          />
          <Route
            path="/legal-policy"
            element={
              <PageWrapper>
                <LegalPolicy />
              </PageWrapper>
            }
          />

          {/* Checkout Flow */}
          <Route path="/checkout" element={<Checkout />} />

          {/* Dashboard Routes */}
          <Route path="/dashboard/subscriptions" element={<SubscriptionSettings />} />

          {/* Admin Routes */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="users" element={<UsersPage />} />
            <Route path="users/:id" element={<UserDetail />} />
            <Route path="orders" element={<OrdersPage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>

          {/* Catch all - 404 Page */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);
