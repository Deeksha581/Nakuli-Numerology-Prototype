import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { api } from './api/client';
import { Layout } from './components/Layout';
import { AboutPage } from './pages/AboutPage';
import { AdminPage } from './pages/AdminPage';
import { BlogPage } from './pages/BlogPage';
import { BookingPage } from './pages/BookingPage';
import { ContactPage } from './pages/ContactPage';
import { HomePage } from './pages/HomePage';
import { MediaPage } from './pages/MediaPage';
import { MarriageCompatibilityPage } from './pages/MarriageCompatibilityPage';
import { ServicesPage } from './pages/ServicesPage';
import { WhyChooseUsPage } from './pages/WhyChooseUsPage';
import { CalculatorPage } from './pages/CalculatorPage';
import { FreeKundaliPage } from './pages/FreeKundaliPage';
import { HoroscopePage } from './pages/HoroscopePage';
import { StudentAuthPage } from './pages/StudentAuthPage';
import ExplorePage from './pages/ExplorePage';
import { TodayPage } from './pages/TodayPage';
import { ZoomSessionsPage } from './pages/ZoomSessionsPage';

function PageViewTracker() {
  const { pathname } = useLocation();

  useEffect(() => {
    let visitorKey = '';
    try {
      visitorKey = localStorage.getItem('nakuli_visitor_key') || '';
      if (!visitorKey) {
        visitorKey = `v-${Math.random().toString(36).slice(2, 11)}`;
        localStorage.setItem('nakuli_visitor_key', visitorKey);
      }
    } catch {
      visitorKey = 'guest';
    }

    api.logSiteEvent('page_view', pathname, visitorKey).catch(() => {});
  }, [pathname]);

  return null;
}

export function App() {
  return (
    <BrowserRouter>
      <PageViewTracker />
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/marriage-compatibility" element={<MarriageCompatibilityPage />} />
          <Route path="/why-choose-us" element={<WhyChooseUsPage />} />
          <Route path="/blog" element={<BlogPage />} />
          <Route path="/media" element={<MediaPage />} />
          <Route path="/enquiry" element={<BookingPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/calculators" element={<CalculatorPage />} />
          <Route path="/free-kundali" element={<FreeKundaliPage />} />
          <Route path="/horoscope" element={<HoroscopePage />} />
          <Route path="/student-login" element={<StudentAuthPage />} />
          <Route path="/explore" element={<ExplorePage />} />
          <Route path="/today" element={<TodayPage />} />
          <Route path="/zoom-sessions" element={<ZoomSessionsPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;