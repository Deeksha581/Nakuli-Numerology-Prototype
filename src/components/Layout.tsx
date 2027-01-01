import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  ChevronDown,
  Eye,
  Menu,
  MessageCircle,
  Phone,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { SocialLinks } from './SocialLinks';
import { BootChatWidget } from './BootChatWidget';
import { api } from '../api/client';
import { KUNDALI_CALCULATOR, NUMEROLOGY_CALCULATORS } from '../data/numerologyCalculators';
import { LanguageSwitcher, useLanguage } from '../i18n/LanguageContext';

const PRIMARY_NAV = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About Us' },
  { to: '/anand-ram-palisetty', label: 'Meet Our Numerologist' },
  { to: '/services', label: 'Services' },
  { to: '/why-choose-us', label: 'Why Choose Us' },
  { to: '/media', label: 'Media' },
  { to: '/student-login', label: 'Student Portal' },
  { to: '/contact', label: 'Contact Us' },
];

const TOOLS_DROPDOWN = [
  { to: '/gen-z-numerology', label: 'Gen Z Numerology Guide' },
  { to: '/free-numerology-report', label: 'Free Birth Date Report' },
  { to: '/numerology-guides', label: 'Numerology Learning Guides' },
  { to: '/calculators', label: 'Numerology Calculators' },
  { to: '/calculators/name-number-numerology', label: 'Numerology Name Calculator' },
  { to: '/kundali-matching', label: 'Online Kundali Matching' },
  { to: '/calculators/match-maker', label: 'Numerology Match Maker' },
  { to: '/horoscope', label: 'Numerology Forecast' },
  { to: '/marriage-compatibility', label: 'Marriage Compatibility' },
  { to: '/blog', label: 'Life Path 1–9' },
  { to: '/explore', label: 'Explore Numerology' },
  { to: '/today', label: 'Daily Numerology' },
  { to: '/zoom-sessions', label: 'Book a Zoom Session' },
];

const SEO_BY_PATH: Record<string, { title: string; description: string }> = {
  '/': {
    title: 'Numerology Calculator | Core Vibe Check, Kundali Matching & Match Maker | Free Gen Z Tools',
    description: 'Free numerology tools: Core Vibe Check (Life Path by birth date), Main Character Code (Name Numerology), Spiritual Icks/OP Stats (Lo Shu Grid), Cosmic Winks (Angel Numbers 1111, 444, 888), Whip Vibe Check (Vehicle Number), 36-Guna Vibe Check (Kundali Matching), Green Flag Scanner (Match Maker), Situationship Compatibility Calculator. Gen Z-friendly vibe checks — not predictions. Main character energy numerology, birth date vibe check, life path number aesthetic, soul blueprint calculator.',
  },
  '/gen-z-numerology': {
    title: 'Gen Z Numerology Guide | Core Vibe, Main Character Code, Spiritual Icks/OP Stats, Cosmic Winks',
    description: 'Your Gen Z numerology hub: Core Vibe Check (Life Path calculator), Main Character Code (Chaldean/Pythagorean name numerology), Spiritual Icks/OP Stats (Lo Shu grid), Cosmic Winks (1111, 444 angel numbers), 36-Guna Vibe Check (Kundali Milan), Green Flag Scanner (Match Maker), Shareable Vibe Cards. Free vibe checks, no email required. Main character energy numerology, birth date vibe check, life path number aesthetic, soul blueprint calculator, what is my life code, birth date personality test, numerology core aesthetic, spiritual personality quiz, villain era numerology, soft life life path, chaotic good birth date.',
  },
  '/about': {
    title: 'About Garuda Nakuli & Nakshatra Numerology | Anand Ram Palisetty, Bengaluru',
    description: 'Meet Anand Ram Palisetty, numerologist in Bengaluru. Explore Core Vibe Checks, Main Character Code (name numerology), 36-Guna Kundali Matching, and numerology learning guides. Traditional methods, modern vibe checks. Garuda Nakuli numerology consultancy, numerologist Bengaluru, mission vision numerology, traditional numerology modern approach.',
  },
  '/anand-ram-palisetty': {
    title: 'Numerologist in Bengaluru | Anand Ram Palisetty Profile | Fraser Town Consultations',
    description: 'Anand Ram Palisetty — numerology consultant in Fraser Town, Bengaluru. Personal, career, marriage, and business numerology consultations. Book a session or try free Core Vibe Check, Main Character Code, and Kundali Matching calculators. Numerologist Bengaluru with 13 years experience. Numerologist bengaluru, numerologist in bangalore, anand ram palisetty, numerologist fraser town, best numerologist in bengaluru, numerology consultation bengaluru, numerologist near me, meet numerologist, numerologist profile.',
  },
  '/free-numerology-report': {
    title: 'Core Vibe Check | Life Path Calculator by Date of Birth | Free Numerology Report',
    description: 'Free Core Vibe Check: Enter your birth date to reveal your Core Vibe (Life Path), Birthday Number, Driver (Mulank), and Spiritual Icks/OP Stats (Lo Shu grid). Instant results, no email, no account. Gen Z vibe check — not a prediction. Life path number calculator, numerology by date of birth, birth date numerology, free birth date report, core vibe check, what is my life code, birth date personality test, numerology core aesthetic, secret talent by birth date, why am i like this numerology, inner child numerology.',
  },
  '/numerology-guides': {
    title: 'Numerology Guides | Life Path, Mulank, Name Numbers, Lo Shu Grid | Learn Free',
    description: 'Free numerology learning library: How to calculate Life Path (Core Vibe), what is Birth Number (Mulank/Driver), beginner\'s guide to Lo Shu Grid (Spiritual Icks/OP Stats), Chaldean vs Pythagorean name numerology differences, using numerology as reflection not prediction. Step-by-step methods included. Life path calculation method, master numbers 11 22 33, birth number vs life path, driver number calculation, lo shu grid guide, lo shu grid explained, lo shu grid missing numbers, chaldean vs pythagorean numerology, numerology reflection not prediction.',
  },
  '/services': {
    title: 'Numerology & Kundali Consultation Services | Bengaluru & Online | Personal, Business, Career',
    description: 'Personal numerology consultation, marriage & Kundali matching (36-Guna Ashtakoota), business name numerology, career guidance, job timing, free compassion consultation. Try free Core Vibe Check, Main Character Code, Kundali Matching, and Green Flag Scanner first. Business name numerology, corporate numerology, launch date numerology, partnership compatibility numerology, career path numerology, job change timing numerology, financial timing numerology, entrepreneur numerology, business launch date selection, company name numerology, brand name numerology, job guidance numerology, career guidance numerologist, job numerology reading.',
  },
  '/marriage-compatibility': {
    title: 'Marriage Compatibility | Kundali Matching (36-Guna) & Numerology Packages | Green Flag Scanner',
    description: 'Marriage compatibility consultation packages: 36-Guna Kundali Milan (Ashtakoota), numerology Match Maker (Life Path compatibility), Green Flag/Beige Flag/Red Flag assessment, Manglik dosha check, remedies. Book with Anand Ram Palisetty, Bengaluru or online. Marriage compatibility by birth details, kundali matching for marriage, ashtakoota milan calculator, manglik dosha check numerology, marriage numerology reading, kundali milan expert, ashtakoota analysis, manglik dosha check, marriage remedies numerology, kundali matching expert, marriage matching consultation, compatibility reading numerology, meri shaadi kab hogi numerology, wedding date numerology, engagement date lucky numbers.',
  },
  '/why-choose-us': {
    title: 'Why Choose Garuda Nakuli Numerology | Traditional Methods, Modern Vibe Checks',
    description: 'Our approach: traditional numerology (Chaldean, Pythagorean, Lo Shu, Ashtakoota) with modern Gen Z vibe check terminology. Free calculators, transparent pricing, Bengaluru studio, online consultations. Not predictions — reflection tools. Why choose nakshatra numerology, traditional numerology modern, free calculators numerology, transparent pricing numerology, bengaluru numerologist why choose, ai numerologist free chat, spiritual therapy online india.',
  },
  '/blog': {
    title: 'Life Path Numbers 1–9 Meanings | Angel Numbers 1111, 444, 222 | Numerology Blog',
    description: 'Deep dives: Life Path 1 (CEO Energy) through 9 (Old Soul), Angel Numbers 111, 222, 333, 444, 555, 777, 888, 999, 1111 meanings (Cosmic Winks). Traditional themes, not predictions. Explore your Core Vibe archetype. Life path number meaning, numerology 1 personality, numerology 2 personality, numerology 3 personality, numerology 4 personality, numerology 5 personality, numerology 6 personality, numerology 7 personality, numerology 8 personality, numerology 9 personality, villain era numerology, soft life life path, chaotic good birth date, overthinker life path, empath numerology numbers, introvert life path, old soul birth date numbers, master number 11 22 33 vibe, higher self life path, intuition numbers numerology, creative genius birth dates.',
  },
  '/media': {
    title: 'Numerology Videos & Gallery | Garuda Nakuli & Nakshatra Numerology',
    description: 'Watch numerology videos, session recordings, and gallery images. Learn Core Vibe calculations, Kundali matching methods, and name numerology techniques from Anand Ram Palisetty. Numerology videos, numerology gallery, numerology youtube, session recordings, nakshatra numerology videos, numerology images, media gallery numerology, youtube channel numerology, subscribe numerology youtube.',
  },
  '/enquiry': {
    title: 'Book Numerology Consultation | Enquiry Form | Bengaluru & Online | Free Compassion Consultation',
    description: 'Submit an enquiry for personal, career, marriage, business, or financial numerology consultation. Free compassion consultation available (subject to availability). Try free Core Vibe Check and Kundali Matching tools first. Free numerology consultation, pro bono numerologist, free numerology reading, numerology consultation booking, book consultation numerology, enquiry form numerology, contact form numerology, book appointment numerology, free compassion consultation numerology, hardship numerology help, no fee numerology.',
  },
  '/contact': {
    title: 'Contact Numerologist in Bengaluru | Garuda Nakuli, Fraser Town | +91 98456 10894',
    description: 'Visit us at P2, 4th Floor, No. 95, Gold Signature, Mosque Road, Fraser Town, Bengaluru 560005. Call +91 98456 10894 or email info@nakshatranumerology.in. Book online or in-person consultation. Numerologist Bengaluru address, Fraser Town numerologist, contact nakshatra numerology, bengaluru studio address, phone number numerologist, email numerology, address contact, location.',
  },
  '/calculators': {
    title: 'All Numerology Calculators | Core Vibe, Main Character Code, Lo Shu, Angel Numbers | Free Tools',
    description: 'Access all 5 free numerology calculators + Kundali Matching: Core Vibe Check (Life Path by DOB), Main Character Code (Chaldean/Pythagorean name numerology), Spiritual Icks/OP Stats (Lo Shu grid), Cosmic Winks (1111, 444 angel numbers), Whip Vibe Check (Vehicle number), 36-Guna Vibe Check (Kundali Milan), Green Flag Scanner (Match Maker). Numerology calculator, name number calculator, lo shu grid calculator, angel number calculator, vehicle number numerology, numerology tools, free calculators page, calculator selection, which calculator to use, all numerology calculators, calculators hub.',
  },
  '/calculators/name-number-numerology': {
    title: 'Main Character Code | Chaldean & Pythagorean Name Numerology Calculator | Name Number',
    description: 'Calculate your Main Character Code (name number) using Chaldean (OG vibration-based) and Pythagorean (Standard sequential) systems. Get Expression, Soul Urge, and Personality numbers. Free, instant, no account needed. Numerology name calculator, name number calculator, name numerology calculator, chaldean name number, pythagorean name calculator, expression number, soul urge number, personality number, lucky instagram username numerology, business name vibe calculator, brand name energy check, stage name numerology calculator, nickname numerology meaning, name spelling glow up, aesthetic baby name numerology, modern indian baby names numerology, name spelling correction, baby name numerology consultation, chaldean vs pythagorean difference, name numerology systems compared, name energy calculator, name vibe check numerology.',
  },
  '/calculators/match-maker': {
    title: 'Green Flag Scanner | Numerology Match Maker | Life Path Compatibility | Birth Date Match',
    description: 'Compare two Life Path numbers (Core Vibes) from birth dates. Get compatibility score with Green Flag (harmony), Beige Flag (work needed), or Red Flag (challenges) assessment. Free numerology vibe check for relationships — not a verdict. Numerology match maker, life path compatibility, birth date compatibility, numerology compatibility calculator, green flag scanner, relationship compatibility numerology, partner compatibility by birth date, twin flame birth date check, soulmate birthday calculator, situationship compatibility calculator, green flag birth date numbers, red flag life path numbers, crush compatibility by birth date, couple vibe check numerology, karmic relationship numerology, toxic ex birth date numerology, why do we keep breaking up numerology, love language by life path, soulmate initial numerology, when will i meet my soulmate numerology, marriage age prediction by birth date, arranged marriage kundali vibe check, modern kundali matching online, instant relationship compatibility test.',
  },
  '/kundali-matching': {
    title: '36-Guna Vibe Check | Online Kundali Matching | Kundali Milan Ashtakoota | Free Gun Milan',
    description: 'Free 36-Guna Kundali matching (Ashtakoota Milan) for marriage. Enter birth details for both partners. Score 28-36 = Green Flag (excellent), 18-27 = Beige Flag (moderate), <18 = Red Flag (challenging). Traditional method, modern vibe check terminology. Not name-based. Kundali matching, kundali milan, kundali matching for marriage, online kundali matching, 36 guna matching, ashtakoota milan, marriage compatibility by birth details, kundali matching calculator, gun milan calculator, ashtakoota score, manglik dosha check, kundali milan online, marriage matching by date of birth, ashtakoot milan calculator, kundali matching free online, kundali matching by date of birth, horoscope matching, match making, manglik dosha, ashtakoota milan, vedic astrology, jyotish, no login kundali matching, 36 guna milan, gun milan, ashtakoot matching, marriage kundali check.',
  },
  '/horoscope': {
    title: 'Numerology Horoscope | Personal Year, Month, Day Forecast | Daily Vibe | Free Forecast',
    description: 'Numerology forecast: Personal Year, Month, Day numbers from your birth date. Daily, weekly, monthly, yearly themes. Calculate your current vibration and plan aligned actions. Free numerology horoscope calculator. Numerology horoscope, numerology forecast, personal year numerology, monthly numerology, yearly numerology prediction, numerology themes, personal month numerology, personal day numerology, numerology prediction, 2026 personal year calculator, what is my 2026 era numerology, mera lucky number kya hai, 2026 glow up year numbers, universal year 1 energy 2026, lucky months in 2026 by dob, lucky dates for interviews, lucky date to launch business, daily lucky number generator, personal month energy forecast, personal year calculator.',
  },
  '/explore': {
    title: 'Daily Numerology Reflection | Name + Date Vibe Check | Explore Numerology | Free Daily Check',
    description: 'Daily numerology reflection using your name and today\'s date. Separate Chaldean and Pythagorean results. Quick vibe check for daily alignment. Free, instant, no login required. Explore numerology, daily name numerology, name date reflection, numerology daily check, daily name number, chaldean pythagorean daily, daily numerology, today numerology number, daily numerology reading, numerology forecast today, daily number vibration, today vibe check.',
  },
  '/today': {
    title: 'Daily Numerology Vibe | Today\'s Number Reflection | Daily Vibe Check | Today Number',
    description: 'Get today\'s date-based numerology number and symbolic reflection. Quick daily vibe check for awareness. For your personal Core Vibe, use the birth date calculator (Core Vibe Check). Free, no account. Daily numerology, today numerology number, daily numerology reading, numerology forecast today, daily number vibration, today vibe check, daily number meaning, daily numerology free, numerology today prediction, daily lucky number generator, lucky color by birth date today.',
  },
  '/zoom-sessions': {
    title: 'Book Online Numerology Consultation | Zoom Sessions with Anand Ram Palisetty | Virtual Reading',
    description: 'Book a Zoom numerology consultation with Anand Ram Palisetty. Check available slots or send enquiry for custom timing. Personal, marriage, career, business readings. Try free Core Vibe Check and Kundali Matching first. Book zoom numerology consultation, online numerology session, zoom numerologist appointment, virtual numerology reading, zoom session booking, online consultation booking, numerology zoom call, book consultation, zoom, call, meet, booking, appointment, talk, session, consult, consultation, book, schedule, enquiry, contact.',
  },
  '/student-login': {
    title: 'Student Learning Portal | Numerology Courses Sign In | Garuda Nakuli | Learn Numerology',
    description: 'Access numerology courses, lesson progress, announcements, and certificates. Separate from customer wallet. Learn Life Path, Lo Shu, Name Numerology, Kundali Matching step by step. Numerology student portal, learn numerology online, numerology courses, numerology certification, student login numerology, numerology classes online, numerology course certification, numerology learning, courses, certificate, lesson, module, education, tutorial, how to, beginner, basics.',
  },
  '/student-dashboard': {
    title: 'Student Dashboard | Numerology Courses Progress | Garuda Nakuli',
    description: 'Your enrolled numerology courses, lesson progress, announcements, and certificates. Continue learning Life Path calculations, Lo Shu grid, name numerology systems. Student dashboard numerology, course progress numerology, numerology lessons, student portal dashboard, learning progress numerology, numerology student portal, learn numerology online, numerology courses, numerology certification.',
  },
  '/customer-wallet': {
    title: 'Customer Wallet | Garuda Nakuli Numerology | Consultation Payments | Wallet Credit',
    description: 'Manage wallet credit for paid numerology consultations. Free calculators and Core Vibe Check remain free. Wallet used only for booked personal consultations. Customer wallet numerology, wallet credit consultation, payment wallet numerology, consultation wallet, wallet balance numerology, wallet, dashboard, account, sign in, register, login, customer wallet, payment, credit.',
  },
  '/admin': {
    title: 'Admin Console | Garuda Nakuli Numerology',
    description: 'Private website administration console for site management. Admin, console, private, management, site admin.'
  },
  '/vibe-card': {
    title: 'Shareable Vibe Card | Your Core Vibe, Lo Shu Grid & Name Numbers as SVG | Free Download',
    description: 'Generate your shareable Vibe Card: Core Vibe (Life Path) with archetype emoji, Birthday Number, Driver (Mulank), Spiritual Icks/OP Stats (Lo Shu grid visual), Main Character Code (Chaldean & Pythagorean name numbers). Download SVG, copy share text. Made with 💫 at nakshatranumerology.in. Shareable vibe card, vibe card generator, svg download numerology, share numerology card, social share numerology, vibe card svg, core vibe card, name numbers card, shareable vibe card download, free vibe card, share numerology results, viral numerology card, instagram story numerology.',
  },
  // Language-wise sub-pages for regional SEO
  '/hi': {
    title: 'अंकशास्त्र कैलकुलेटर | कोर वाइब चेक, कुंडली मिलान और मैच मेकर | मुफ्त टूल',
    description: 'मुफ्त अंकशास्त्र टूल: कोर वाइब चेक (जन्म तिथि से लाइफ पाथ), मेन कैरेक्टर कोड (नाम अंकशास्त्र), स्पिरिचुअल इक्स/ओपी स्टैट्स (लो-शु ग्रिड), कॉस्मिक विंक्स (एंजेल नंबर 1111, 444, 888), व्हिप वाइब चेक (व्हीकल नंबर), 36-गुण वाइब चेक (कुंडली मिलान), ग्रीन फ्लैग स्कैनर (मैच मेकर)। हिंदी में जेन जेड-फ्रेंडली वाइब चेक — भविष्यवाणी नहीं। नाम न्यूमेरोलॉजी, कुंडली मिलान, गुण मिलान, अष्टकूट मिलान, मेरी शादी कब होगी न्यूमेरोलॉजी, नाम अंक ज्योतिष, नाम का भाग्यांक, बेबी नेम न्यूमेरोलॉजी हिंदी, कुंडली मिलान, शादी कुंडली मिलान, विवाह मैचमेकर, कुंडली मैचमेकर, ज्योतिष मैचमेकर.',
  },
  '/te': {
    title: 'సంఖ్యాశాస్త్ర కాలిక్యులేటర్ | కోర్ వైబ్ చెక్, కుండలి సరిపోలిక మరియు మ్యాచ్ మేకర్ | ఉచిత సాధనాలు',
    description: 'ఉచిత సంఖ్యాశాస్త్ర సాధనాలు: కోర్ వైబ్ చెక్ (పుట్టిన తేదీతో లైఫ్ పాత్), మెయిన్ క్యారాక్టర్ కోడ్ (పేరు సంఖ్యాశాస్త్రం), స్పిరిటుఅల్ ఇక్స్/ఓపీ స్ట్యాట్స్ (లో-షు గ్రిడ్), కాస్మిక్ উইంక్స్ (ఏంజెల్ నంబర్ 1111, 444, 888), విప్ వైబ్ చెక్ (వాహన నంబర్), 36-గుణ వైబ్ చెక్ (కుండలి సరిపోలిక), గ్ర్రీన్ ఫ్లాగ్ స్కానర్ (మ్యాచ్ మేకర్)। తెలుగులో జెన్ జেড-ఫ్రెండ్‌లీ వైబ్ చెక్స్ — అంచనా కాదు। పేరు న్యూమెరాలజీ, కుండలి సరిపోలిక, గుణ మిలాన్, అష్టకూట సరిపోలిక, నా పెళ్లి ఎప్పుడTAINERNumerology, పేరు సంఖ్యాషాస్త్రం, జాతకం పోరుతమ్, సంఖ్యాశాస్త్రం తెలుగులో, నామ సంఖ్యాశాస్త్రం, పెళ్లి పొంతన, జాతకం మ్యాచింగ్, గుణాలు కలపడం, పెళ్లి మ్యాచ్ మేకర్, జాతకం మ్యాచ్ మేకర్.',
  },
  '/kn': {
    title: 'ಸಂಖ್ಯಾಶಾಸ್ತ್ರ ಕ್ಯಾಲ್ಕುಲೇಟರ್ | ಕೊರ್ ವೈಬ್ ಚೆಕ್, ಕುಂಡಲಿ ಹೊಂದಾಣಿಕೆ ಮತ್ತು ಮ್ಯಾಚ್ ಮೇಕರ್ | ಉಚಿತ ಉಪಕರಣಗಳು',
    description: 'ಉಚಿತ ಸಂಖ್ಯಾಶಾಸ್ತ್ರ ಉಪಕರಣಗಳು: ಕೊರ್ ವೈಬ್ ಚೆಕ್ (ಜನ್ಮ ದಿನಾಂಕಿಂದ ಲೈಫ್ ಪಾತ್), ಮುಖ್ಯ ಪಾತ್ರಾಕೃತಿ کوಡ್ (ಹೆಸರು ಸಂಖ್ಯಾಶಾಸ್ತ್ರ), ಆಧ್ಯಾತ್ಮಿಕ ಇಕ್ಸ್/ಓಪಿ ಸ್ಟಾಟ್ಸ್ (ಲೋ-ಶು ಗ್ರಿಡ್), ಕಾಸ್ಮಿಕ್ ವಿಂಕ್ಸ್ (ದೇವತಾ ಸಂಖ್ಯೆ 1111, 444, 888), ವ್ಹಿಪ್ ವೈಬ್ ಚೆಕ್ (ವಾಹನ ಸಂಖ್ಯೆ), 36-ಗುಣ ವೈಬ್ ಚೆಕ್ (ಕುಂಡಲಿ ಹೊಂದಾಣಿಕೆ), ಗ್ರೀನ್ ಫ್ಲಾಗ್ ಸ್ಕ್ಯಾನರ್ (ಮ್ಯಾಚ್ ಮೇಕರ್)। ಕನ್ನಡದಲ್ಲಿ ಜೆನ್ ಝೆಡ್-ಫ್ರೆಂಡ್ಲಿ ವೈಬ್ ಚೆಕ್ಸ್ — ಅంచನಾ ಇಲ್ಲ।',
  },
  '/ta': {
    title: 'எண்கள் ஜோதிடம் காக்குலேட்டர் | கோர் வைபு செக், ஜாதகம் பொருத்தம் மற்றும் மாட்ச் மேக்கர் | இலவச கருவிகள்',
    description: 'இலவச எண்கள் ஜோதிடம் கருவிகள்: கோர் வைபு செக் (பிறந்த தேதியால் லைஃப் பாத்), மெயின் கேரக்டர் கோடு (பெயர் எண்கள் ஜோதிடம்), ஸ்பிரிட்ஜூயல் இக்ஸ்/ஓபி ஸ்டாட்ஸ் (லோ-ஷு グிரிட்), காஸ்மிக் விங்க்ஸ் (தேவதை எண்கள் 1111, 444, 888), விப் வைபு செக் (வாகன் எண்), 36-குண வைபு செக் (ஜாதகம் பொருத்தம்), கிரீன் ஃப்ளாக் ஸ்கேனர் (மாட்ச் மேக்கர்)। தமிழில் ஜென் ஸீ வைபு செக்ஸ் — கணிப்பு இல்லை। பெயர் எண்கள் ஜோதிடம், ஜாதகம் பொருத்தம், எண் பொருத்தம், பெருந்து எண் ஜோதிடம், எண்கள் ஜோதிடம் தமிழில், பெயர் எண் கணிதம், எண்கள் ஜோதிடம் அங்கீகரித்தல்.',
  },
  '/mr': {
    title: 'अंकशास्त्र कॅल्क्युलेटर | कोर व्हाइब चेक, कुंडली मिलान आणि मैच मेकर | मोफत साधने',
    description: 'मोफत अंकशास्त्र साधने: कोर व्हाइब चेक (जन्म तारीखेवरून लाइफ पाथ), मुख्य पात्र कोड (नावाचे अंकशास्त्र), आध्यात्मिक इक्स/ओपी स्टॅट्स (लो-शु ग्रिड), कॉस्मिक विंक्स (एंजल नंबर 1111, 444, 888), व्हिप व्हाइब चेक (व्हिकल नंबर), 36-गुण व्हाइब चेक (कुंडली मिलान), ग्रीन फ्लॅग स्कॅनर (मॅच मेकर)। मराठीत जेन जेड-अनुकूल व्हाइब चेक — अंदाज नाही। नाव अंकशास्त्र, कुंडली मिलान, गुण मिलान, लग्न योग अंकशास्त्र, अंकशास्त्र मराठीत, नावाचे अंकशास्त्र, लग्न ठरवणे अंकशास्त्र.',
  },
  '/gu': {
    title: 'અંકશાસ્ત્ર કેલ્ક્યુલેટર | કોર વાઇબ ચેક, કુંડલી મેળવો અને મેચ મેકર | મફત સાધનો',
    description: 'મફત અંકશાસ્ત્ર સાધનો: કોર વાઇબ ચેક (જન્મ તારીખ થી લાઇફ પાથ), મુખ્ય પાત્ર કોડ (નામ અંકશાસ્ત્ર), આધ્યાત્મિક ઇક્સ/ઓપી સ્ટાટ્સ (લો-શુ ગ્રિડ), કોસ્મિક વિન્ક્સ (એન્જેલ નંબર 1111, 444, 888), વ્હિપ વાઇબ ચેક (વેહિકલ નંબર), 36-ગુણ વાઇબ ચેક (કુંડલી મેળવો), ગ્રીન ફ્લેગ સ્કેનર (મેચ મેકર)। ગુજરાતીમાં જેન ઝેડ-ફ્રેન્ડલી વાઇબ ચેક — અંદાજ નહીં। નામ અંકશાસ્ત્ર, કુંડલી મેળવો, ગુણ મિલન, લગ્ન અંકશાસ્ત્ર, અંકશાસ્ત્ર ગુજરાતીમાં, નામ નંબર અંકશાસ્ત્ર, લગ્ન મેળવો અંકશાસ્ત્ર.',
  },
  '/bn': {
    title: 'সংখ্যাশাস্ত্র ক্যালকুলেটর | কোর ভাইব চেক, কুন্ডলি মিলান এবং ম্যাচ মেকার | ফ্রি টুলস',
    description: 'ফ্রি সংখ্যাশাস্ত্র টুলস: কোর ভাইব চেক (জন্ম তারিখ দিয়ে লাইফ পাথ), মেইন ক্যারেক্টার কোড (নাম সংখ্যাশাস্ত্র), স্পিরিচুয়াল ইক্স/ওপি স্ট্যাটস (লো-শু গ্রিড), কসমিক উইঙ্কস (এঞ্জেল নাম্বার 1111, 444, 888), হুইপ ভাইব চেক (ভিকেল নাম্বার), 36-গুন ভাইব চেক (কুন্ডলি মিলান), গ্রিন ফ্ল্যাগ স্ক্যানার (ম্যাচ মেকার)। বাংলায় জেন জেড-ফ্রেন্ডলি ভাইব চেক — প্রিডিকশন নন। নাম সংখ্যাশাস্ত্র, কুন্ডলি মিলান, গুন মিলন, বিবাহ অঙ্কশাস্ত্র, সংখ্যাশাস্ত্র বাংলায়, নাম নম্বর সংখ্যাশাস্ত্র, বিবাহ মিলান সংখ্যাশাস্ত্র.',
  },
  '/ml': {
    title: 'സംഖ്യാശാസ്ത്ര ക্যাল്‌കുലേറ്റർ | കോർ വൈബ് ചെക്ക്, കുന്ഡലി മേള്‍പ്പ്‌ અને മാച്ച് മേക്കർ | സൗജന്യ ഉപകരണങ്ങൾ',
    description: 'സൗജന്യ സംഖ്യാശാസ്ത്ര ഉപകരണങ്ങൾ: കോർ വൈബ് ചെക്ക് (ജന്മ തീയതിーヨജിച്ച് ലൈഫ് പാത്ത്), മെയിൻ കॅറക്റ്റർ കോഡ് (പേര് സംഖ്യാശാസ്ത്രം), സ്പിരിച്ച്വൽ ഇക്സ്/ഓപി സ്റ്റാറ്റ്സ് (ലോ-ഷു ഗ്രിഡ്), കോസ്മിക് വിൻക്സ് (എൻജൽ നമ്പർ 1111, 444, 888), വിപ് വൈബ് ചെക്ക് (വാഹന നമ്പർ), 36-ഗുണ വൈബ് ചെക്ക് (കുന്ഡലി മേള്‍പ്പ്), ഗ്രീൻ ഫ്ലാഗ് സ്കാനർ (മാച്ച് മേക്കർ)। മലയാളത്തിൽ ജെൻ സെഡ്-ഫ്രണ്ട്ലി വൈബ് ചെക്കുകൾ — പ്രവചനം ഇല്ല। പേര് സംഖ്യാശാസ്ത്രം, കുന്ഡലി മേള്‍പ്പ്, ഗുണ മിലൻ, വിവാഹം സംഖ്യാശാസ്ത്രം, സംഖ്യാശാസ്ത്രം മലയാളത്തിൽ, പേര് നമ്പർ സംഖ്യാശാസ്ത്രം, വിവാഹം പോരുതം സംഖ്യാശാസ്ത്രം.',
  },
};

type CalculatorShortcut = { label: string; to: string; detail: string };
type PageCalculatorPanel = { heading: string; description: string; links: CalculatorShortcut[] };

const CALCULATOR_SHORTCUTS = {
  name: {
    label: 'Main Character Code (Name Numerology)',
    to: '/calculators/name-number-numerology',
    detail: 'Chaldean (OG) & Pythagorean (Standard) name numbers — Expression, Soul Urge, Personality.',
  },
  birthDate: {
    label: 'Core Vibe Check (Life Path by DOB)',
    to: '/free-numerology-report',
    detail: 'Core Vibe (Life Path), Birthday Number, Driver (Mulank), Spiritual Icks/OP Stats (Lo Shu).',
  },
  kundali: {
    label: '36-Guna Vibe Check (Kundali Matching)',
    to: '/kundali-matching',
    detail: 'Ashtakoota 36-point score — Green/Beige/Red Flag assessment for marriage.',
  },
  matchMaker: {
    label: 'Green Flag Scanner (Match Maker)',
    to: '/calculators/match-maker',
    detail: 'Compare two Core Vibes (Life Paths) — compatibility with flag assessment.',
  },
  angel: {
    label: 'Cosmic Winks (Angel Numbers: 111, 444, 1111)',
    to: '/calculators?type=angel#working-calculator',
    detail: 'Decode repeating sequences (111, 222, 333, 444, 555, 777, 888, 999, 1111).',
  },
  loShu: {
    label: 'Spiritual Icks / OP Stats (Lo Shu Grid)',
    to: '/calculators?type=loshu#working-calculator',
    detail: 'Map birth digits to 3×3 grid — missing = Spiritual Icks, repeated = OP Stats.',
  },
} satisfies Record<string, CalculatorShortcut>;

const PAGE_CALCULATOR_PANELS: Record<string, PageCalculatorPanel> = {
  '/about': {
    heading: 'Try a Numerology Calculator',
    description: 'Explore a birth-date number, Lo Shu grid or repeating-number meaning with the method shown.',
    links: [CALCULATOR_SHORTCUTS.birthDate, CALCULATOR_SHORTCUTS.loShu, CALCULATOR_SHORTCUTS.angel],
  },
  '/anand-ram-palisetty': {
    heading: 'Start with a Quick Numerology Check',
    description: 'Use a free calculation to explore a number before deciding whether you need a consultation.',
    links: [CALCULATOR_SHORTCUTS.birthDate, CALCULATOR_SHORTCUTS.name, CALCULATOR_SHORTCUTS.matchMaker],
  },
  '/free-numerology-report': {
    heading: 'Explore Another Numerology Tool',
    description: 'Continue from your birth-date numerology report to a name number or compatibility check.',
    links: [CALCULATOR_SHORTCUTS.name, CALCULATOR_SHORTCUTS.matchMaker, CALCULATOR_SHORTCUTS.kundali],
  },
  '/numerology-guides': {
    heading: 'Put the Numerology Guides into Practice',
    description: 'Open the Life Path calculator, name number calculator or Lo Shu grid calculator.',
    links: [CALCULATOR_SHORTCUTS.birthDate, CALCULATOR_SHORTCUTS.name, CALCULATOR_SHORTCUTS.loShu],
  },
  '/services': {
    heading: 'Try a Free Numerology Calculator First',
    description: 'See what the instant tools calculate before exploring a deeper consultation.',
    links: [CALCULATOR_SHORTCUTS.name, CALCULATOR_SHORTCUTS.kundali, CALCULATOR_SHORTCUTS.matchMaker],
  },
  '/marriage-compatibility': {
    heading: 'Compare the Two Compatibility Tools',
    description: 'Kundali matching uses birth details and Ashtakoota; the numerology Match Maker compares Life Path numbers.',
    links: [CALCULATOR_SHORTCUTS.kundali, CALCULATOR_SHORTCUTS.matchMaker, CALCULATOR_SHORTCUTS.birthDate],
  },
  '/why-choose-us': {
    heading: 'See the Calculation Methods for Yourself',
    description: 'Open a name number, date-of-birth or Kundali matching calculator and review its method.',
    links: [CALCULATOR_SHORTCUTS.name, CALCULATOR_SHORTCUTS.birthDate, CALCULATOR_SHORTCUTS.kundali],
  },
  '/blog': {
    heading: 'Go from Number Meanings to a Quick Check',
    description: 'Explore Life Path themes, repeating-number meanings and the Lo Shu grid with their matching tools.',
    links: [CALCULATOR_SHORTCUTS.birthDate, CALCULATOR_SHORTCUTS.angel, CALCULATOR_SHORTCUTS.loShu],
  },
  '/media': {
    heading: 'Explore the Numerology Tools',
    description: 'Try a name number calculator, online Kundali matching or an angel-number meaning check.',
    links: [CALCULATOR_SHORTCUTS.name, CALCULATOR_SHORTCUTS.kundali, CALCULATOR_SHORTCUTS.angel],
  },
  '/enquiry': {
    heading: 'Try an Instant Numerology Calculation',
    description: 'Start with a birth-date report, name number or Kundali matching calculation.',
    links: [CALCULATOR_SHORTCUTS.birthDate, CALCULATOR_SHORTCUTS.name, CALCULATOR_SHORTCUTS.kundali],
  },
  '/contact': {
    heading: 'Explore the Free Numerology Calculators',
    description: 'Check a Life Path number, compare a name number or review a 36-Guna Kundali match.',
    links: [CALCULATOR_SHORTCUTS.birthDate, CALCULATOR_SHORTCUTS.name, CALCULATOR_SHORTCUTS.kundali],
  },
  '/calculators/name-number-numerology': {
    heading: 'Continue with Another Number Check',
    description: 'Move from name numerology to a birth-date Life Path report or a two-person Match Maker.',
    links: [CALCULATOR_SHORTCUTS.birthDate, CALCULATOR_SHORTCUTS.matchMaker, CALCULATOR_SHORTCUTS.kundali],
  },
  '/calculators/match-maker': {
    heading: 'Compare Related Numerology Tools',
    description: 'The Match Maker compares Life Paths; explore the date calculator or the separate Kundali matching method.',
    links: [CALCULATOR_SHORTCUTS.birthDate, CALCULATOR_SHORTCUTS.kundali, CALCULATOR_SHORTCUTS.name],
  },
  '/kundali-matching': {
    heading: 'A Separate Numerology Compatibility Check',
    description: 'Kundali Milan is distinct from a numerology Match Maker, which compares Life Path numbers from two birth dates.',
    links: [CALCULATOR_SHORTCUTS.matchMaker, CALCULATOR_SHORTCUTS.birthDate, CALCULATOR_SHORTCUTS.name],
  },
  '/horoscope': {
    heading: 'Explore Numerology by Birth Date and Number',
    description: 'Calculate Life Path and Lo Shu numbers or check the traditional theme of a repeating number.',
    links: [CALCULATOR_SHORTCUTS.birthDate, CALCULATOR_SHORTCUTS.loShu, CALCULATOR_SHORTCUTS.angel],
  },
  '/explore': {
    heading: 'Open a Dedicated Numerology Calculator',
    description: 'Use a separate name number, birth-date Life Path or Lo Shu grid calculator for the exact result.',
    links: [CALCULATOR_SHORTCUTS.name, CALCULATOR_SHORTCUTS.birthDate, CALCULATOR_SHORTCUTS.loShu],
  },
  '/today': {
    heading: 'Go Deeper with a Personal Number Check',
    description: 'A date-of-birth calculator shows your Life Path and Lo Shu grid; the repeating-number tool is separate.',
    links: [CALCULATOR_SHORTCUTS.birthDate, CALCULATOR_SHORTCUTS.angel, CALCULATOR_SHORTCUTS.name],
  },
  '/zoom-sessions': {
    heading: 'Try an Instant Tool Before Booking',
    description: 'Use a free name number calculator, Life Path report or Kundali matching calculator.',
    links: [CALCULATOR_SHORTCUTS.name, CALCULATOR_SHORTCUTS.birthDate, CALCULATOR_SHORTCUTS.kundali],
  },
};

function setMeta(selector: string, attribute: 'name' | 'property', key: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(selector);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.content = content;
}

export function Layout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [siteTraffic, setSiteTraffic] = useState<Awaited<ReturnType<typeof api.getSiteTrafficSummary>> | null>(null);
  const location = useLocation();
  const { language, t } = useLanguage();
  const privatePage = ['/admin', '/student-login', '/student-dashboard', '/customer-wallet'].includes(location.pathname);
  const pageCalculatorPanel = PAGE_CALCULATOR_PANELS[location.pathname];

  useEffect(() => {
    const meta = SEO_BY_PATH[location.pathname] || SEO_BY_PATH['/'];
    const privatePage = ['/admin', '/student-login', '/student-dashboard', '/customer-wallet'].includes(location.pathname);
    const canonicalUrl = `https://nakshatranumerology.in${location.pathname}`;
    // Use English SEO titles directly for meta tags (they are canonical, not UI strings)
    document.title = meta.title;
    setMeta('meta[name="description"]', 'name', 'description', meta.description);
    setMeta('meta[name="robots"]', 'name', 'robots', privatePage ? 'noindex, nofollow' : 'index, follow');
    setMeta('meta[property="og:title"]', 'property', 'og:title', meta.title);
    setMeta('meta[property="og:description"]', 'property', 'og:description', meta.description);
    setMeta('meta[property="og:type"]', 'property', 'og:type', 'website');
    setMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
    setMeta('meta[name="twitter:card"]', 'name', 'twitter:card', 'summary');
    setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', meta.title);
    setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', meta.description);

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl;

    let structuredData = document.getElementById('site-organization-schema') as HTMLScriptElement | null;
    if (location.pathname === '/') {
      if (!structuredData) {
        structuredData = document.createElement('script');
        structuredData.id = 'site-organization-schema';
        structuredData.type = 'application/ld+json';
        document.head.appendChild(structuredData);
      }
      structuredData.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: 'Garuda Nakuli & Nakshatra Numerology',
        url: 'https://nakshatranumerology.in/',
        logo: 'https://nakshatranumerology.in/media/nakshatra-numerology-logo.png',
      });
    } else {
      structuredData?.remove();
    }

    const toolFaqs: Record<string, Array<{ question: string; answer: string }>> = {
      '/calculators/name-number-numerology': [
        {
          question: 'How does the name number calculator work?',
          answer: 'It maps English A–Z letters to number values under the Pythagorean and Chaldean systems, totals the values, and reduces them using the displayed method. Both name number calculator and name numerology calculator describe this same tool.',
        },
      ],
      '/calculators/match-maker': [
        {
          question: 'What does the Match Maker calculate?',
          answer: "This numerology compatibility calculator calculates each entered birth date's Life Path number and reduces their combined total. It is not Kundali matching or a relationship verdict.",
        },
      ],
      '/kundali-matching': [
        {
          question: 'What does this Kundali matching calculator include?',
          answer: 'Whether you search for Kundali Milan, free Kundali matching, Kundali matching for marriage, online Kundli matching or marriage matching by date of birth, this page calculates the traditional Ashtakoota score out of 36 and shows all eight koota results. It uses birth details, not names, and is not a complete chart assessment or a relationship verdict.',
        },
      ],
    };
    const faq = toolFaqs[location.pathname];
    let toolSchema = document.getElementById('tool-schema-data') as HTMLScriptElement | null;
    if (faq) {
      if (!toolSchema) {
        toolSchema = document.createElement('script');
        toolSchema.id = 'tool-schema-data';
        toolSchema.type = 'application/ld+json';
        document.head.appendChild(toolSchema);
      }
      toolSchema.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'SoftwareApplication',
            name: meta.title,
            operatingSystem: 'Any',
            applicationCategory: 'LifestyleApplication',
            offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
          },
          {
            '@type': 'FAQPage',
            mainEntity: faq.map(({ question, answer }) => ({
              '@type': 'Question',
              name: question,
              acceptedAnswer: { '@type': 'Answer', text: answer },
            })),
          },
        ],
      });
    } else {
      toolSchema?.remove();
    }
  }, [location.pathname, language, t]);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      if (location.hash) {
        const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
        target?.scrollIntoView({ block: 'start' });
        return;
      }

      window.scrollTo({ top: 0 });
    });

    return () => window.cancelAnimationFrame(frame);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    let active = true;
    const refreshSiteTraffic = async () => {
      try {
        const summary = await api.getSiteTrafficSummary();
        if (active) setSiteTraffic(summary);
      } catch (error) {
        if (active) console.error('Unable to load public site traffic:', error);
      }
    };

    void refreshSiteTraffic();
    const interval = window.setInterval(() => void refreshSiteTraffic(), 30_000);
    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    if (location.pathname === '/admin') return;
    let visitorKey = sessionStorage.getItem('siteVisitorKey');
    if (!visitorKey) {
      visitorKey = typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      sessionStorage.setItem('siteVisitorKey', visitorKey);
    }
    void api.logSiteEvent('page_view', location.pathname, visitorKey)
        .then(() => api.getSiteTrafficSummary())
        .then(setSiteTraffic)
        .catch((error: unknown) => console.error('Unable to record page view or refresh site traffic:', error));
  }, [location.pathname]);
  const [toolsOpen, setToolsOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col bg-[#080D18] text-slate-100">
      {/* Top Credibility Strip */}
      <div className="no-print border-b border-[#C59B27]/25 bg-[#060911]/90 px-4 py-2 text-xs text-slate-300 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-4">
            <span className="font-semibold tracking-wide text-[#E6C76B]">
              nakshatranumerology.in
            </span>
            <span className="hidden text-slate-600 sm:inline">|</span>
            <span className="hidden text-slate-300 sm:inline">
              {t('Numerology tools, learning and consultations in Bengaluru')}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <div
              role="group"
              aria-label={t('Public site traffic')}
              title={siteTraffic?.mode === 'live' ? t('Counts refresh every 30 seconds') : t('Public traffic appears after deployment')}
              className="inline-flex items-center gap-3 rounded-full border border-[#C59B27]/25 bg-[#111827]/70 px-3 py-1.5 text-[10px] sm:text-xs"
            >
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <Users className="h-3 w-3 text-[#E6C76B]" aria-hidden="true" />
                <span>{t('Visitors')}</span>
                <strong className="font-semibold text-white">{siteTraffic?.uniqueVisitors.toLocaleString() ?? '—'}</strong>
              </span>
              <span className="h-3 border-l border-slate-700" aria-hidden="true" />
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <Eye className="h-3 w-3 text-[#E6C76B]" aria-hidden="true" />
                <span>{t('Page views')}</span>
                <strong className="font-semibold text-white">{siteTraffic?.pageViews.toLocaleString() ?? '—'}</strong>
              </span>
              {siteTraffic && (
                <span className={`hidden rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider sm:inline ${siteTraffic.mode === 'live' ? 'bg-emerald-500/10 text-emerald-300' : 'bg-slate-700/70 text-slate-300'}`}>
                  {t(siteTraffic.mode === 'live' ? 'Live' : 'Preview')}
                </span>
              )}
            </div>
            <a
              href="tel:+919845610894"
              className="inline-flex items-center gap-1.5 text-slate-200 transition hover:text-[#E6C76B]"
            >
              <Phone className="h-3.5 w-3.5 text-[#E6C76B]" />
              <span>+91 98456 10894</span>
            </a>
            <Link
              to="/admin"
              className="inline-flex items-center gap-1 text-slate-400 transition hover:text-[#E6C76B]"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-[#C59B27]" />
              <span>{t('Admin Console')}</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <header className="no-print sticky top-0 z-30 border-b border-[#C59B27]/20 bg-[#0B0F19]/95 backdrop-blur-lg">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link to="/" className="group flex shrink-0 items-center gap-3">
            <div className="relative flex h-12 w-12 shrink-0 items-center justify-center sm:h-14 sm:w-14">
              <div className="absolute -inset-1 rounded-full bg-[#C59B27]/30 blur-xs transition group-hover:bg-[#C59B27]/60"></div>
              <img
                src="/media/nakshatra-numerology-logo.png"
                alt={t('Garuda Nakuli & Nakshatra Numerology Logo')}
                className="relative h-full w-full rounded-full border border-[#E6C76B]/70 bg-[#101827] object-contain shadow-[0_0_14px_rgba(230,199,107,0.3)]"
              />
            </div>
            <div>
              <div className="font-display text-base font-bold leading-tight tracking-tight text-white transition group-hover:text-[#F3E5AB] sm:text-lg">
                {t('Garuda Nakuli & Nakshatra')}
              </div>
              <div className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#E6C76B]">
                {t('Numerology Consultancy')}
              </div>
            </div>
          </Link>

          {/* Clean Desktop Navigation */}
          <nav
            className="hidden items-center gap-1 xl:flex"
            aria-label={t('Primary Navigation')}
          >
            {PRIMARY_NAV.slice(0, 4).map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `rounded-xl px-3 py-2 text-xs font-semibold uppercase tracking-wider transition ${
                    isActive
                      ? 'border border-[#C59B27] bg-[#C59B27]/15 text-[#F3E5AB]'
                      : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                  }`
                }
              >
                {t(item.label)}
              </NavLink>
            ))}

            {/* Tools & Calculators Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setToolsOpen(true)}
              onMouseLeave={() => setToolsOpen(false)}
            >
              <button
                type="button"
                onClick={() => setToolsOpen((p) => !p)}
                className="inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-semibold uppercase tracking-wider text-slate-300 transition hover:bg-slate-800/60 hover:text-white"
              >
                {t('Free Tools')} <ChevronDown className="h-3.5 w-3.5 text-[#E6C76B]" />
              </button>

              {toolsOpen && (
                <div className="absolute left-0 top-full w-60 pt-1">
                  <div className="rounded-2xl border border-[#C59B27]/30 bg-[#0F172A] p-2 shadow-2xl">
                    {TOOLS_DROPDOWN.map((tool) => (
                      <NavLink
                        key={tool.to}
                        to={tool.to}
                        onClick={() => setToolsOpen(false)}
                        className={({ isActive }) =>
                          `block rounded-xl px-3.5 py-2.5 text-xs font-semibold transition ${
                            isActive
                              ? 'bg-[#C59B27]/20 text-[#E6C76B]'
                              : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                          }`
                        }
                      >
                        {t(tool.label)}
                      </NavLink>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {PRIMARY_NAV.slice(4).map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `rounded-xl px-3 py-2 text-xs font-semibold uppercase tracking-wider transition ${
                    isActive
                      ? 'border border-[#C59B27] bg-[#C59B27]/15 text-[#F3E5AB]'
                      : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                  }`
                }
              >
                {t(item.label)}
              </NavLink>
            ))}
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <LanguageSwitcher />
            <SocialLinks variant="header" />
            <Link
              to="/enquiry"
              className="shrink-0 rounded-xl border border-[#C59B27] bg-gradient-to-r from-[#C59B27] to-[#E6C76B] px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-slate-950 shadow-md transition hover:scale-105 hover:brightness-110"
            >
              {t('Book Consultation')}
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={t('Toggle Menu')}
            className="rounded-lg border border-slate-700 bg-slate-900 p-2 text-slate-300 xl:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="max-h-[80vh] overflow-y-auto border-t border-[#C59B27]/20 bg-[#0B0F19] px-4 py-4 xl:hidden">
            <nav className="flex flex-col gap-1.5">
              <LanguageSwitcher compact />
              {PRIMARY_NAV.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `rounded-lg px-3 py-2 text-sm font-medium ${
                      isActive
                        ? 'bg-[#C59B27]/20 text-[#E6C76B]'
                        : 'text-slate-300 hover:bg-slate-800'
                    }`
                  }
                >
                  {t(item.label)}
                </NavLink>
              ))}

              <div className="mt-2 border-t border-slate-800 pt-2">
                <p className="px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#E6C76B]">
                  {t('Free Tools & Calculators')}
                </p>
                {TOOLS_DROPDOWN.map((tool) => (
                  <NavLink
                    key={tool.to}
                    to={tool.to}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `block rounded-lg px-3 py-2 text-sm font-medium ${
                        isActive
                          ? 'bg-[#C59B27]/20 text-[#E6C76B]'
                          : 'text-slate-300 hover:bg-slate-800'
                      }`
                    }
                  >
                    {t(tool.label)}
                  </NavLink>
                ))}
              </div>

              <Link
                to="/enquiry"
                onClick={() => setMobileOpen(false)}
                className="mt-3 rounded-xl bg-[#C59B27] px-4 py-2.5 text-center text-sm font-bold text-slate-950"
              >
                {t('Book Consultation & Enquiry')}
              </Link>
              <div className="mt-3 flex items-center justify-between border-t border-slate-800 pt-3">
                <span className="text-xs font-medium text-slate-400">
                  {t('Official Channels:')}
                </span>
                <SocialLinks variant="header" />
              </div>
            </nav>
          </div>
        )}
      </header>

      {/* Floating Social Sidebar */}
      <SocialLinks variant="sidebar" />

      {/* Main Page Content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {pageCalculatorPanel && !privatePage && location.pathname !== '/calculators' && (
        <section className="no-print border-y border-[#C59B27]/20 bg-[#0D1424] px-4 py-10 sm:px-6" aria-label="Related numerology calculators">
          <div className="mx-auto max-w-7xl">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#E6C76B]">Quick tool links</p>
            <h2 className="mt-2 font-display text-2xl font-bold text-white">{pageCalculatorPanel.heading}</h2>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-400">{pageCalculatorPanel.description}</p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {pageCalculatorPanel.links.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className="rounded-xl border border-slate-700 bg-[#111B2D] p-4 transition hover:border-[#E6C76B]/60"
                >
                  <span className="font-semibold text-[#E6C76B]">{link.label}</span>
                  <span className="mt-1 block text-xs leading-5 text-slate-400">{link.detail}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Chatbot & Floating WhatsApp */}
      <BootChatWidget />

      <a
        href="https://wa.me/919845610894?text=Hello%2C%20I%20would%20like%20to%20book%20a%20numerology%20consultation."
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-5 left-5 z-40 flex items-center gap-2 rounded-full bg-green-600 px-5 py-3 font-semibold text-white shadow-lg transition hover:scale-105 hover:bg-green-700"
      >
        <MessageCircle className="h-5 w-5" />
        <span className="hidden sm:inline">{t('WhatsApp Us')}</span>
      </a>

      {/* Footer (Strictly at Bottom) */}
      <footer className="no-print border-t border-slate-800 bg-[#0F172A] text-slate-300">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-4">
          <div className="lg:col-span-1">
            <div className="flex items-center gap-3">
              <img
                src="/media/nakshatra-numerology-logo.png"
                alt="Garuda Nakuli & Nakshatra Numerology"
                className="h-12 w-12 shrink-0 rounded-full border border-[#E6C76B]/70 bg-[#101827] object-contain shadow-[0_0_14px_rgba(230,199,107,0.3)]"
              />
              <div>
                <h2 className="font-display text-lg font-bold text-white">
                  {t('Garuda Nakuli & Nakshatra Numerology')}
                </h2>
                <p className="text-[11px] uppercase tracking-widest text-[#E6C76B]">
                  nakshatranumerology.in
                </p>
              </div>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-slate-400">
              {t('Your Trusted Financial & Life Guidance Partner. Date of Birth Analysis, Personal Numerology Consultation, Career, Educational, and Corporate advisory.')}
            </p>
            <div className="mt-5">
              <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                {t('Connect With Us')}
              </p>
              <SocialLinks variant="footer" />
            </div>
          </div>

          <div>
            <h3 className="font-display text-base font-semibold text-white">
              {t('Core Verticals')}
            </h3>
            <ul className="mt-4 space-y-2 text-sm text-slate-400">
              <li>
                <Link to="/services" className="hover:text-[#E6C76B]">
                  {t('Personal Numerology & DOB Analysis')}
                </Link>
              </li>
              <li>
                <Link to="/services" className="hover:text-[#E6C76B]">
                  {t('Corporate & Financial Consultation')}
                </Link>
              </li>
              <li>
                <Link to="/marriage-compatibility" className="hover:text-[#E6C76B]">
                  {t('Marriage & Kundli Matching')}
                </Link>
              </li>
              <li>
                <Link to="/services" className="hover:text-[#E6C76B]">
                  {t('Career, Job & Naming Guidance')}
                </Link>
              </li>
              <li>
                <Link to="/services" className="hover:text-[#E6C76B]">
                  {t('Free Consultation for People in Need')}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-base font-semibold text-white">
              {t('Explore Platform')}
            </h3>
            <ul className="mt-4 space-y-2 text-sm text-slate-400">
              <li>
                <Link to="/about" className="hover:text-[#E6C76B]">
                  {t('About the Consultancy')}
                </Link>
              </li>
              <li>
                <Link to="/why-choose-us" className="hover:text-[#E6C76B]">
                  {t('Why Choose Us')}
                </Link>
              </li>
              <li>
                <Link to="/gen-z-numerology" className="hover:text-[#E6C76B]">
                  {t('Gen Z Numerology Guide')}
                </Link>
              </li>
              <li>
                <Link to="/blog" className="hover:text-[#E6C76B]">
                  {t('Life Path Number Guides')}
                </Link>
              </li>
              <li>
                <Link to="/media" className="hover:text-[#E6C76B]">
                  {t('Videos & Gallery')}
                </Link>
              </li>
              <li>
                <Link to="/enquiry" className="hover:text-[#E6C76B]">
                  {t('Send an Enquiry')}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-base font-semibold text-white">
              {t('Bengaluru Office')}
            </h3>
            <p className="mt-4 text-sm leading-relaxed text-slate-400">
              P2, 4th Floor, No. 95, Gold Signature, Mosque Road, Fraser Town, Bengaluru - 560005
            </p>
            <p className="mt-2 text-sm text-slate-300">
              {t('Email:')} info@nakshatranumerology.in
            </p>
            <p className="mt-1 text-sm text-slate-300">
              {t('Phone:')}{' '}
              <a href="tel:+919845610894" className="hover:text-[#E6C76B]">
                +91 98456 10894
              </a>
            </p>
            <p className="mt-3 text-xs text-slate-500">
              {t('UPI QR payments with manual confirmation')}
            </p>
          </div>
        </div>

        {/* Drik Panchang Style Bottom Link Directory */}
        <div className="border-t border-[#C59B27]/30 bg-[#080E1B] px-5 py-12 sm:px-8">
          <div className="mx-auto max-w-7xl">
            <h2 className="mb-3 text-center text-3xl font-bold text-[#E6C76B]">
              {t('Explore Nakshatra Numerology')}
            </h2>
            <p className="mb-10 text-center text-sm text-slate-400">
              {t('Browse numerology calculators, learning resources and consultation options.')}
            </p>

            <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <h3 className="mb-4 border-b border-[#C59B27]/50 pb-2 font-bold text-[#E6C76B]">
                  ✨ {t('Numerology')}
                </h3>
                <ul className="space-y-3 text-sm text-slate-300">
                  <li><Link to="/today" className="hover:text-[#E6C76B]">{t('Daily Numerology Vibe')}</Link></li>
                  <li><Link to="/calculators/name-number-numerology" className="hover:text-[#E6C76B]">{t('Main Character Code (Name Numerology)')}</Link></li>
                  <li><Link to="/horoscope" className="hover:text-[#E6C76B]">{t('Numerology Horoscope & Forecast')}</Link></li>
                  <li><Link to="/blog" className="hover:text-[#E6C76B]">{t('Life Path Numbers 1–9: Traditional Themes')}</Link></li>
                  <li><Link to="/gen-z-numerology" className="hover:text-[#E6C76B]">{t('Gen Z Numerology Guide')}</Link></li>
                </ul>
              </div>

              <div>
                <h3 className="mb-4 border-b border-[#C59B27]/50 pb-2 font-bold text-[#E6C76B]">
                  🔢 {t('Calculators')}
                </h3>
                <ul className="space-y-3 text-sm text-slate-300">
                  {NUMEROLOGY_CALCULATORS.map((calculator) => (
                    <li key={calculator.id}>
                      <Link to={calculator.href} className="hover:text-[#E6C76B]">
                        {t(calculator.title)}
                      </Link>
                    </li>
                  ))}
                  <li>
                    <Link to={KUNDALI_CALCULATOR.href} className="hover:text-[#E6C76B]">
                      {t(KUNDALI_CALCULATOR.title)}
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="mb-4 border-b border-[#C59B27]/50 pb-2 font-bold text-[#E6C76B]">
                  🌙 {t('Marriage & Horoscope')}
                </h3>
                <ul className="space-y-3 text-sm text-slate-300">
                  <li><Link to="/free-numerology-report" className="hover:text-[#E6C76B]">{t('Core Vibe Check (Life Path by DOB)')}</Link></li>
                  <li><Link to="/kundali-matching" className="hover:text-[#E6C76B]">{t('36-Guna Vibe Check (Kundali Matching)')}</Link></li>
                  <li><Link to="/calculators/match-maker" className="hover:text-[#E6C76B]">{t('Green Flag Scanner (Match Maker)')}</Link></li>
                  <li><Link to="/horoscope" className="hover:text-[#E6C76B]">{t('Numerology Horoscope & Forecast')}</Link></li>
                  <li><Link to="/services" className="hover:text-[#E6C76B]">{t('Marriage Compatibility & Complete Match Analysis')}</Link></li>
                </ul>
              </div>

              <div>
                <h3 className="mb-4 border-b border-[#C59B27]/50 pb-2 font-bold text-[#E6C76B]">
                  📚 {t('Learning')}
                </h3>
                <ul className="space-y-3 text-sm text-slate-300">
                  <li><Link to="/blog" className="hover:text-[#E6C76B]">{t('Life Path Numbers 1–9: Traditional Themes')}</Link></li>
                  <li><Link to="/media" className="hover:text-[#E6C76B]">{t('Videos & Gallery')}</Link></li>
                  <li><Link to="/student-login" className="hover:text-[#E6C76B]">{t('Student Portal')}</Link></li>
                  <li><Link to="/numerology-guides" className="hover:text-[#E6C76B]">{t('Numerology Learning Guides')}</Link></li>
                </ul>
              </div>

              <div>
                <h3 className="mb-4 border-b border-[#C59B27]/50 pb-2 font-bold text-[#E6C76B]">
                  🌟 {t('Our Services')}
                </h3>
                <ul className="space-y-3 text-sm text-slate-300">
                  <li><Link to="/services" className="hover:text-[#E6C76B]">{t('Personal Numerology & DOB Analysis')}</Link></li>
                  <li><Link to="/marriage-compatibility" className="hover:text-[#E6C76B]">{t('Marriage & Kundli Matching')}</Link></li>
                  <li><Link to="/services" className="hover:text-[#E6C76B]">{t('Career, Job & Naming Guidance')}</Link></li>
                  <li><Link to="/enquiry" className="hover:text-[#E6C76B]">{t('Book Consultation & Enquiry')}</Link></li>
                  <li><Link to="/customer-wallet" className="hover:text-[#E6C76B]">{t('Customer Wallet')}</Link></li>
                </ul>
              </div>

              <div>
                <h3 className="mb-4 border-b border-[#C59B27]/50 pb-2 font-bold text-[#E6C76B]">
                  🏢 {t('Company')}
                </h3>
                <ul className="space-y-3 text-sm text-slate-300">
                  <li><Link to="/about" className="hover:text-[#E6C76B]">About Us</Link></li>
                  <li><Link to="/why-choose-us" className="hover:text-[#E6C76B]">Why Choose Us</Link></li>
                  <li><Link to="/contact" className="hover:text-[#E6C76B]">Contact Us</Link></li>
                  <li><Link to="/enquiry" className="hover:text-[#E6C76B]">Enquiry</Link></li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-800 px-4 py-5 text-center text-xs text-slate-500">
          <p className="mx-auto mb-3 max-w-4xl leading-5">{t('Numerology content is offered for education and personal reflection. It does not guarantee outcomes or replace qualified medical, legal, financial, or mental-health advice.')}</p>

          <p className="mx-auto max-w-5xl leading-5">{t('Try a Core Vibe Check (Life Path calculator), Main Character Code (name numerology), Spiritual Icks/OP Stats (Lo Shu grid), Cosmic Winks (1111 angel numbers), 36-Guna Vibe Check (Kundali matching), or Green Flag Scanner (Match Maker) for a quick vibe check. Traditional reflections, not predictions.')}</p>
          <p className="mb-1">© {new Date().getFullYear()} Garuda Nakuli & Nakshatra Numerology. Brand and website content is reserved for authorized use.</p>
        </div>
      </footer>
    </div>
  );
}
