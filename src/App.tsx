import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthGuard } from "./components/AuthGuard";
import { ThemeProvider } from "./contexts/ThemeContext";
import { LanguageProvider } from "./contexts/LanguageContext";
import { AnnouncementDialog } from "./components/AnnouncementDialog";
import { OnboardingTutorial } from "./components/OnboardingTutorial";
import Auth from "./pages/Auth";
import Home from "./pages/Home";
import Profile from "./pages/Profile";
import Settings from "./pages/Settings";
import PublicProfile from "./pages/PublicProfile";
import AddProduct from "./pages/AddProduct";
import ProductDetail from "./pages/ProductDetail";
import Categories from "./pages/Categories";
import CategoryDetail from "./pages/CategoryDetail";
import GreenRedValidation from "./pages/GreenRedValidation";
import Discover from "./pages/Discover";
import Followers from "./pages/Followers";
import AdminLogin from "./pages/AdminLogin";
import AdminPanel from "./pages/AdminPanel";
import ComingSoon from "./pages/ComingSoon";
import Stats from "./pages/Stats";
import Notifications from "./pages/Notifications";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider>
      <LanguageProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <AnnouncementDialog />
          <BrowserRouter>
        <OnboardingTutorial />
        <Routes>
          <Route path="/auth" element={<Auth />} />
          <Route
            path="/"
            element={
              <AuthGuard>
                <Home />
              </AuthGuard>
            }
          />
          <Route
            path="/profile"
            element={
              <AuthGuard>
                <Profile />
              </AuthGuard>
            }
          />
          <Route
            path="/settings"
            element={
              <AuthGuard>
                <Settings />
              </AuthGuard>
            }
          />
          <Route
            path="/profile/:id"
            element={
              <AuthGuard>
                <PublicProfile />
              </AuthGuard>
            }
          />
          <Route
            path="/add-product"
            element={
              <AuthGuard>
                <AddProduct />
              </AuthGuard>
            }
          />
          <Route
            path="/product/:id"
            element={
              <AuthGuard>
                <ProductDetail />
              </AuthGuard>
            }
          />
          <Route
            path="/categories"
            element={
              <AuthGuard>
                <Categories />
              </AuthGuard>
            }
          />
          <Route
            path="/category/:id"
            element={
              <AuthGuard>
                <CategoryDetail />
              </AuthGuard>
            }
          />
          <Route
            path="/validation"
            element={
              <AuthGuard>
                <GreenRedValidation />
              </AuthGuard>
            }
          />
          <Route
            path="/discover"
            element={
              <AuthGuard>
                <Discover />
              </AuthGuard>
            }
          />
          <Route
            path="/followers/:id"
            element={
              <AuthGuard>
                <Followers />
              </AuthGuard>
            }
          />
          <Route path="/admin-login" element={<AdminLogin />} />
          <Route path="/admin-panel" element={<AdminPanel />} />
          <Route path="/coming-soon" element={<ComingSoon />} />
          <Route
            path="/stats"
            element={
              <AuthGuard>
                <Stats />
              </AuthGuard>
            }
          />
          <Route
            path="/notifications"
            element={
              <AuthGuard>
                <Notifications />
              </AuthGuard>
            }
          />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
      </TooltipProvider>
      </LanguageProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
