import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { MyShadeProvider } from './context/MyShadeContext';
import { BrandsDirectoryPage } from './pages/BrandsDirectoryPage';
import { CompareChartPage } from './pages/CompareChartPage';
import { HomePage } from './pages/HomePage';
import {
  DisclaimerPage,
  MethodologyPage,
  PrivacyPolicyPage,
} from './pages/LegalPages';
import { MatchDetailPage } from './pages/MatchDetailPage';
import { MyShadePage } from './pages/MyShadePage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <MyShadeProvider>
      <BrowserRouter>
        <ScrollToTop />
        <div className="flex min-h-screen flex-col bg-[#FAF9F7] text-[#1A1816]">
          <Navbar />
          <div className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/compare/:pair" element={<CompareChartPage />} />
              <Route path="/match/:slug" element={<MatchDetailPage />} />
              <Route path="/brands" element={<BrandsDirectoryPage />} />
              <Route path="/my-shade" element={<MyShadePage />} />
              <Route path="/methodology" element={<MethodologyPage />} />
              <Route path="/privacy" element={<PrivacyPolicyPage />} />
              <Route path="/disclaimer" element={<DisclaimerPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
          <Footer />
        </div>
      </BrowserRouter>
    </MyShadeProvider>
  );
}
