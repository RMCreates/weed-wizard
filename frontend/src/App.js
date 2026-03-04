import { useState } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route, Link, useLocation } from "react-router-dom";
import { Toaster } from "sonner";
import { Menu, X, Wand2, Sparkles, User, LogOut, Heart } from "lucide-react";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { HomePage } from "@/pages/HomePage";
import { StrainsPage } from "@/pages/StrainsPage";
import { HashPage } from "@/pages/HashPage";
import { StrainDetailPage } from "@/pages/StrainDetailPage";
import { HashDetailPage } from "@/pages/HashDetailPage";
import { AdminPage } from "@/pages/AdminPage";
import { ProfilePage } from "@/pages/ProfilePage";
import { WizardChat } from "@/components/WizardChat";
import { AuthModal } from "@/components/AuthModal";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const API = `${BACKEND_URL}/api`;

// Navigation Component
const Navigation = ({ onOpenChat, onOpenAuth }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();
  const { user, isAuthenticated, logout } = useAuth();

  const navLinks = [
    { path: "/", label: "Home" },
    { path: "/strains", label: "Strains" },
    { path: "/hash", label: "Hash" },
    { path: "/admin", label: "Admin" },
  ];

  const isActive = (path) => {
    if (path === "/") return location.pathname === "/";
    return location.pathname.startsWith(path);
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass-strong" data-testid="main-navigation">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group" data-testid="logo-link">
            <img 
              src="https://customer-assets.emergentagent.com/job_weedwizard-review/artifacts/n6ssgx71__edited%20%282%29.png" 
              alt="Weed Wizard"
              className="h-12 w-auto"
            />
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`font-manrope text-sm font-medium transition-colors ${
                  isActive(link.path)
                    ? "text-amber"
                    : "text-deep-olive/70 hover:text-deep-olive"
                }`}
                data-testid={`nav-${link.label.toLowerCase()}`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Right Side */}
          <div className="flex items-center gap-3">
            <button
              onClick={onOpenChat}
              className="hidden sm:flex items-center gap-2 bg-deep-moss text-cream px-4 py-2 rounded-full font-medium text-sm hover:bg-deep-olive transition-colors"
              data-testid="ask-wizard-btn"
            >
              <Sparkles className="w-4 h-4" />
              Ask Wizard
            </button>

            {isAuthenticated ? (
              <div className="flex items-center gap-2">
                <Link
                  to="/profile"
                  className="flex items-center gap-2 px-3 py-2 rounded-full hover:bg-sage-light/30 transition-colors"
                  data-testid="profile-link"
                >
                  <div className="w-8 h-8 rounded-full bg-amber/20 flex items-center justify-center">
                    <User className="w-4 h-4 text-amber" />
                  </div>
                  <span className="hidden sm:inline text-sm font-medium text-deep-olive">
                    {user?.username}
                  </span>
                </Link>
                <button
                  onClick={logout}
                  className="p-2 text-deep-olive/60 hover:text-deep-olive transition-colors"
                  title="Sign out"
                  data-testid="logout-btn"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={onOpenAuth}
                className="flex items-center gap-2 px-4 py-2 border border-deep-olive/20 rounded-full text-sm font-medium text-deep-olive hover:bg-sage-light/20 transition-colors"
                data-testid="sign-in-btn"
              >
                <User className="w-4 h-4" />
                Sign In
              </button>
            )}

            {/* Mobile Menu Button */}
            <button
              className="md:hidden p-2 text-deep-olive/70 hover:text-deep-olive"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              data-testid="mobile-menu-btn"
            >
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden py-4 border-t border-deep-olive/10 animate-fade-in">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`block py-3 font-manrope text-sm font-medium transition-colors ${
                  isActive(link.path)
                    ? "text-amber"
                    : "text-deep-olive/70 hover:text-deep-olive"
                }`}
                onClick={() => setIsMenuOpen(false)}
                data-testid={`mobile-nav-${link.label.toLowerCase()}`}
              >
                {link.label}
              </Link>
            ))}
            <button
              onClick={() => {
                setIsMenuOpen(false);
                onOpenChat();
              }}
              className="mt-4 w-full flex items-center justify-center gap-2 bg-deep-moss text-cream px-4 py-3 rounded-full font-medium text-sm hover:bg-deep-olive transition-colors"
              data-testid="mobile-ask-wizard-btn"
            >
              <Sparkles className="w-4 h-4" />
              Ask the Wizard
            </button>
          </div>
        )}
      </div>
    </nav>
  );
};

// Floating Wizard Button (mobile)
const FloatingWizardButton = ({ onClick }) => (
  <button
    onClick={onClick}
    className="fixed bottom-6 right-6 z-40 sm:hidden w-14 h-14 bg-deep-moss rounded-full flex items-center justify-center shadow-lg animate-pulse-glow"
    data-testid="floating-wizard-btn"
  >
    <Wand2 className="w-6 h-6 text-cream" />
  </button>
);

function AppContent() {
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  return (
    <div className="App min-h-screen bg-cream">
      <BrowserRouter>
        <Navigation 
          onOpenChat={() => setIsChatOpen(true)} 
          onOpenAuth={() => setIsAuthOpen(true)}
        />
        <main className="pt-16">
          <Routes>
            <Route path="/" element={<HomePage onOpenChat={() => setIsChatOpen(true)} />} />
            <Route path="/strains" element={<StrainsPage />} />
            <Route path="/strains/:id" element={<StrainDetailPage onOpenAuth={() => setIsAuthOpen(true)} />} />
            <Route path="/hash" element={<HashPage />} />
            <Route path="/hash/:id" element={<HashDetailPage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="/profile" element={<ProfilePage />} />
          </Routes>
        </main>
        <FloatingWizardButton onClick={() => setIsChatOpen(true)} />
        <WizardChat isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />
        <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />
        <Toaster position="bottom-right" theme="light" />
      </BrowserRouter>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
