import { useState, useEffect } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route, Link, useLocation } from "react-router-dom";
import axios from "axios";
import { Toaster } from "sonner";
import { Menu, X, Leaf, Wand2, Sparkles, Search, Filter, ChevronRight, Star, MessageCircle } from "lucide-react";
import { HomePage } from "@/pages/HomePage";
import { StrainsPage } from "@/pages/StrainsPage";
import { HashPage } from "@/pages/HashPage";
import { StrainDetailPage } from "@/pages/StrainDetailPage";
import { HashDetailPage } from "@/pages/HashDetailPage";
import { AdminPage } from "@/pages/AdminPage";
import { WizardChat } from "@/components/WizardChat";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const API = `${BACKEND_URL}/api`;

// Navigation Component
const Navigation = ({ onOpenChat }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();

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
              src="https://static.wixstatic.com/media/526a0d_f5319adb72704e7096b39b72763cecb0~mv2.png/v1/fill/w_200,h_50,al_c,q_85,enc_avif,quality_auto/weedwizard_pill_glow_amber.png" 
              alt="Weed Wizard"
              className="h-10 w-auto"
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
                    ? "text-yellow-400"
                    : "text-neutral-400 hover:text-white"
                }`}
                data-testid={`nav-${link.label.toLowerCase()}`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Wizard Button */}
          <div className="flex items-center gap-4">
            <button
              onClick={onOpenChat}
              className="hidden sm:flex items-center gap-2 bg-yellow-400 text-black px-4 py-2 rounded-full font-bold text-sm hover:bg-yellow-500 transition-colors shadow-lg hover:shadow-yellow-400/20"
              data-testid="ask-wizard-btn"
            >
              <Sparkles className="w-4 h-4" />
              Ask the Wizard
            </button>

            {/* Mobile Menu Button */}
            <button
              className="md:hidden p-2 text-neutral-400 hover:text-white"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              data-testid="mobile-menu-btn"
            >
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden py-4 border-t border-white/10 animate-fade-in">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`block py-3 font-manrope text-sm font-medium transition-colors ${
                  isActive(link.path)
                    ? "text-yellow-400"
                    : "text-neutral-400 hover:text-white"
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
              className="mt-4 w-full flex items-center justify-center gap-2 bg-yellow-400 text-black px-4 py-3 rounded-full font-bold text-sm hover:bg-yellow-500 transition-colors"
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
    className="fixed bottom-6 right-6 z-40 sm:hidden w-14 h-14 bg-yellow-400 rounded-full flex items-center justify-center shadow-lg animate-pulse-glow"
    data-testid="floating-wizard-btn"
  >
    <Wand2 className="w-6 h-6 text-black" />
  </button>
);

function App() {
  const [isChatOpen, setIsChatOpen] = useState(false);

  return (
    <div className="App min-h-screen bg-[#0A0A0A]">
      <BrowserRouter>
        <Navigation onOpenChat={() => setIsChatOpen(true)} />
        <main className="pt-16">
          <Routes>
            <Route path="/" element={<HomePage onOpenChat={() => setIsChatOpen(true)} />} />
            <Route path="/strains" element={<StrainsPage />} />
            <Route path="/strains/:id" element={<StrainDetailPage />} />
            <Route path="/hash" element={<HashPage />} />
            <Route path="/hash/:id" element={<HashDetailPage />} />
            <Route path="/admin" element={<AdminPage />} />
          </Routes>
        </main>
        <FloatingWizardButton onClick={() => setIsChatOpen(true)} />
        <WizardChat isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />
        <Toaster position="bottom-right" theme="dark" />
      </BrowserRouter>
    </div>
  );
}

export default App;
