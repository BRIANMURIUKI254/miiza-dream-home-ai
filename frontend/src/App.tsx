import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Index from "./pages/Index";
import PropertiesPage from "./pages/PropertiesPage";
import PropertyDetailsPage from "./pages/PropertyDetailsPage";
import AboutPage from "./pages/AboutPage";
import ContactPage from "./pages/ContactPage";
import NotFound from "./pages/NotFound";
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

const queryClient = new QueryClient();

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
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/properties" element={<PropertiesPage />} />
            <Route path="/property/:id" element={<PropertyDetailsPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            
            {/* Admin Login */}
            <Route path="/admin/login" element={<Login />} />
            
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
              <Route path="analytics" element={<Analytics />} />
              <Route path="properties" element={<DashboardProperties />} />
              <Route path="properties/add" element={<AddProperty />} />
              <Route path="properties/edit/:id" element={<EditProperty />} />
              <Route path="viewings" element={<ViewPendingViewings />} />
              <Route path="agents" element={<ManageAgents />} />
              <Route path="contacts" element={<ViewContacts />} />
              <Route path="users" element={<DashboardUsers />} />
            </Route>
            
            {/* Redirect old dashboard routes to admin */}
            <Route path="/dashboard/*" element={<Navigate to="/admin" replace />} />
            
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
