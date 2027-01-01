import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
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
import { HoroscopePage } from './pages/HoroscopePage';
import { StudentAuthPage } from './pages/StudentAuthPage';
import { StudentDashboardPage } from './pages/StudentDashboardPage';
import ExplorePage from './pages/ExplorePage';
import { TodayPage } from './pages/TodayPage';
import { ZoomSessionsPage } from './pages/ZoomSessionsPage';
import { AnandRamProfilePage } from './pages/AnandRamProfilePage';
import { FreeNumerologyReportPage } from './pages/FreeNumerologyReportPage';
import { NumerologyGuidesPage } from './pages/NumerologyGuidesPage';
import { KundaliMatchingPage } from './pages/KundaliMatchingPage';
import { CustomerWalletPage } from './pages/CustomerWalletPage';
import { CoreNumerologyToolPage } from './pages/CoreNumerologyToolPage';
import { GenZNumerologyPage } from './pages/GenZNumerologyPage';
import { LanguageProvider } from './i18n/LanguageContext';
import { LanguagePage } from './pages/LanguagePage';
// New Gen Z components
import { VibeCardGenerator } from './components/VibeCardGenerator';

export function App() {
  return (
    <LanguageProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/anand-ram-palisetty" element={<AnandRamProfilePage />} />
          <Route path="/free-numerology-report" element={<FreeNumerologyReportPage />} />
          <Route path="/numerology-guides" element={<NumerologyGuidesPage />} />
          <Route path="/gen-z-numerology" element={<GenZNumerologyPage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/marriage-compatibility" element={<MarriageCompatibilityPage />} />
          <Route path="/why-choose-us" element={<WhyChooseUsPage />} />
          <Route path="/blog" element={<BlogPage />} />
          <Route path="/media" element={<MediaPage />} />
          <Route path="/enquiry" element={<BookingPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/calculators" element={<CalculatorPage />} />
          <Route path="/calculators/name-number-numerology" element={<CoreNumerologyToolPage type="name" />} />
          <Route path="/calculators/match-maker" element={<CoreNumerologyToolPage type="compatibility" />} />
          <Route path="/keyword-planner" element={<Navigate to="/calculators" replace />} />
          <Route path="/kundali-matching" element={<KundaliMatchingPage />} />
          <Route path="/free-kundali" element={<Navigate to="/free-numerology-report" replace />} />
          <Route path="/vibe-card" element={<VibeCardGenerator />} />
          <Route path="/horoscope" element={<HoroscopePage />} />
          <Route path="/student-login" element={<StudentAuthPage />} />
          <Route path="/student-dashboard" element={<StudentDashboardPage />} />
          <Route path="/customer-wallet" element={<CustomerWalletPage />} />
          <Route path="/explore" element={<ExplorePage />} />
          <Route path="/today" element={<TodayPage />} />
          <Route path="/zoom-sessions" element={<ZoomSessionsPage />} />
          {/* Language-wise sub-pages for regional SEO */}
          <Route path="/:lang(hi|te|kn|ta|mr|gu|bn|ml)" element={<LanguagePage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </LanguageProvider>
  );
}

export default App;
