import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import Chatbot from "@/components/Chatbot";
import Index from "./pages/Index";
import PropertiesPage from "./pages/PropertiesPage";
import PropertiesRentPage from "./pages/PropertiesRentPage";
import PropertiesBuyPage from "./pages/PropertiesBuyPage";
import PropertiesSellPage from "./pages/PropertiesSellPage";
import PropertyDetailsPage from "./pages/PropertyDetailsPage";
import AboutPage from "./pages/AboutPage";
import ContactPage from "./pages/ContactPage";
import CareersPage from "./pages/CareersPage";
import JobDetails from "./pages/JobDetails";
import ArticlesPage from "./pages/ArticlesPage";
import NewsArticlesPage from "./pages/news/ArticlesPage";
import SingleArticle from "./pages/news/SingleArticle";
import LegalPage from "./pages/LegalPage";
import AnnouncementsPage from "./pages/AnnouncementsPage";
import FAQPage from "./pages/FAQPage";
import EventsPage from "./pages/EventsPage";
import HelpCenterPage from "./pages/HelpCenterPage";
import PageView from "./pages/PageView";
import NotFound from "./pages/NotFound";
import PropertySalesPage from "./pages/services/PropertySalesPage";
import PropertyRentalsPage from "./pages/services/PropertyRentalsPage";
import PropertyManagementPage from "./pages/services/PropertyManagementPage";
import RealEstateMarketingPage from "./pages/services/RealEstateMarketingPage";
import TenantPlacementPage from "./pages/services/TenantPlacementPage";
import PropertyAdvisoryPage from "./pages/services/PropertyAdvisoryPage";
import { AuthProvider } from "./dashboard/hooks/useAuth";
import { AuthGuard } from "./dashboard/components/AuthGuard";
import { DashboardLayout } from "./dashboard/components/DashboardLayout";
import { Login } from "./dashboard/pages/Login";
import { Dashboard } from "./dashboard/pages/Dashboard";
import { Analytics } from "./dashboard/pages/Analytics";
import { DashboardProperties } from "./dashboard/pages/DashboardProperties";
import { DashboardUsers } from "./dashboard/pages/DashboardUsers";
import { AddProperty } from "./dashboard/pages/AddProperty";
import { ViewPendingViewings } from "./dashboard/pages/ViewPendingViewings";
import { ManageAgents } from "./dashboard/pages/ManageAgents";
import { ViewContacts } from "./dashboard/pages/ViewContacts";
import { EditProperty } from "./dashboard/pages/EditProperty";
import { AddUser } from "./dashboard/pages/AddUser";
import { EditUser } from "./dashboard/pages/EditUser";
import { ChangePassword } from "./dashboard/pages/ChangePassword";
import { ManagePages } from "./dashboard/pages/ManagePages";
import { AddPage } from "./dashboard/pages/AddPage";
import { EditPage } from "./dashboard/pages/EditPage";
import { AddArticle } from "./dashboard/pages/AddArticle";
import { EditArticle } from "./dashboard/pages/EditArticle";
import { AgentDashboard } from "./dashboard/pages/AgentDashboard";
import { ManageCareers } from "./dashboard/pages/ManageCareers";
import { ManageArticles } from "./dashboard/pages/ManageArticles";
import { ManageLegal } from "./dashboard/pages/ManageLegal";
import { ManageAnnouncements } from "./dashboard/pages/ManageAnnouncements";
import { ManageTestimonials } from "./dashboard/pages/ManageTestimonials";
import { ManageEvents } from "./dashboard/pages/ManageEvents";

const queryClient = new QueryClient();

// Component to conditionally show Chatbot on non-admin routes
const AppContent = () => {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');
  
  return (
    <>
      <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/properties" element={<PropertiesPage />} />
            <Route path="/properties/rent" element={<PropertiesRentPage />} />
            <Route path="/properties/buy" element={<PropertiesBuyPage />} />
            <Route path="/properties/sell" element={<PropertiesSellPage />} />
            <Route path="/property/:id" element={<PropertyDetailsPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/careers" element={<CareersPage />} />
            <Route path="/careers/job/:id" element={<JobDetails />} />
            <Route path="/articles" element={<NewsArticlesPage />} />
            <Route path="/articles/:slug" element={<SingleArticle />} />
            <Route path="/articles-old" element={<ArticlesPage />} />
            <Route path="/legal" element={<LegalPage />} />
            <Route path="/announcements" element={<AnnouncementsPage />} />
            <Route path="/faq" element={<FAQPage />} />
            <Route path="/events" element={<EventsPage />} />
            <Route path="/help-center" element={<HelpCenterPage />} />
            <Route path="/page/:slug" element={<PageView />} />
            
            {/* Service Pages */}
            <Route path="/services/sales" element={<PropertySalesPage />} />
            <Route path="/services/rentals" element={<PropertyRentalsPage />} />
            <Route path="/services/management" element={<PropertyManagementPage />} />
            <Route path="/services/marketing" element={<RealEstateMarketingPage />} />
            <Route path="/services/tenant-placement" element={<TenantPlacementPage />} />
            <Route path="/services/advisory" element={<PropertyAdvisoryPage />} />
            
            {/* Admin Login */}
            <Route path="/admin/login" element={<Login />} />
            
            {/* Change Password Route */}
            <Route
              path="/admin/change-password"
              element={
                <AuthGuard>
                  <ChangePassword />
                </AuthGuard>
              }
            />
            
            {/* Protected Dashboard Routes */}
            <Route
              path="/admin"
              element={
                <AuthGuard>
                  <DashboardLayout />
                </AuthGuard>
              }
            >
              <Route index element={<Dashboard />} />
              <Route path="agent" element={<AgentDashboard />} />
              <Route path="analytics" element={<Analytics />} />
              <Route path="properties" element={<DashboardProperties />} />
              <Route path="properties/add" element={<AddProperty />} />
              <Route path="properties/edit/:id" element={<EditProperty />} />
              <Route path="viewings" element={<ViewPendingViewings />} />
              <Route path="agents" element={<ManageAgents />} />
              <Route path="contacts" element={<ViewContacts />} />
              <Route path="users" element={<DashboardUsers />} />
              <Route path="users/add" element={<AddUser />} />
              <Route path="users/edit/:id" element={<EditUser />} />
              <Route path="pages" element={<ManagePages />} />
              <Route path="pages/add" element={<AddPage />} />
              <Route path="pages/edit/:id" element={<EditPage />} />
              <Route path="careers" element={<ManageCareers />} />
              <Route path="articles" element={<ManageArticles />} />
              <Route path="articles/add" element={<AddArticle />} />
              <Route path="articles/edit/:id" element={<EditArticle />} />
              <Route path="legal" element={<ManageLegal />} />
              <Route path="announcements" element={<ManageAnnouncements />} />
              <Route path="testimonials" element={<ManageTestimonials />} />
              <Route path="events" element={<ManageEvents />} />
            </Route>
            
            {/* Redirect old dashboard routes to admin */}
            <Route path="/dashboard/*" element={<Navigate to="/admin" replace />} />
            
            <Route path="*" element={<NotFound />} />
      </Routes>
      {!isAdminRoute && <Chatbot />}
    </>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <AuthProvider>
        <BrowserRouter
          future={{
            v7_startTransition: true,
            v7_relativeSplatPath: true
          }}
        >
          <AppContent />
        </BrowserRouter>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
