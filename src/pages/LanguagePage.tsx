import { useParams, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Calculator,
  CalendarDays,
  Heart,
  Hash,
  MessageCircle,
  Phone,
  Video,
  BookOpen,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Clock,
  CheckCircle2,
  MessageSquarePlus,
  ShieldCheck,
  Search,
  Grid3X3,
  Share2,
  Globe,
} from 'lucide-react';
import { NumerologyPricingSection } from '../components/NumerologyPricingSection';
import { useLanguage } from '../i18n/LanguageContext';
import { api } from '../api/client';
import type { GalleryMediaItem } from '../types';

interface VisitorQueryComment {
  id: string;
  author: string;
  topic: string;
  comment: string;
  createdAt: string;
  adminReply?: string;
  repliedAt?: string;
}

const COMMENTS_STORAGE_KEY = 'nakuli_visitor_queries_v1';

const DEFAULT_QUERIES: VisitorQueryComment[] = [];
const SAMPLE_QUERY_IDS = new Set(['q-home-1', 'q-home-2']);

// Language-specific content
const LANGUAGE_CONTENT: Record<string, {
  hero: { title: string; subtitle: string; cta: string };
  recommendations: Array<{ title: string; description: string; href: string; icon: React.ComponentType<{ size?: number }> }>;
  categories: Array<{ title: string; description: string; href: string; icon: React.ComponentType<{ size?: number }> }>;
  featured: Array<{ title: string; description: string; href: string; icon: React.ComponentType<{ size?: number }> }>;
  footerCTA: string;
}> = {
  hi: {
    hero: {
      title: 'नक्षत्र अंकशास्त्र में आपका स्वागत है',
      subtitle: 'मुफ्त वाइब चेक: कोर वाइब (लाइफ पाथ), मेन कैरेक्टर कोड (नाम अंकशास्त्र), स्पिरिचुअल इक्स/ओपी स्टैट्स (लो-शु), कॉस्मिक विंक्स (1111/444/888), 36-गुण कुंडली मिलान, ग्रीन फ्लैग स्कैनर। कोई भविष्यवाणी नहीं — सिर्फ वाइब चेक।',
      cta: 'अपना वाइब चेक चलाएं',
    },
    recommendations: [
      { title: 'मेन कैरेक्टर कोड (नाम)', description: 'आपके नाम का वाइब्रेशन कोड। चाल्डियन (ओजी) बनाम पाइथागोरियन (स्टैंडर्ड) की तुलना करें। स्पेलिंग ट्वीक्स = ग्लो अप।', href: '/calculators/name-number-numerology', icon: Hash },
      { title: '36-गुण वाइब चेक (कुंडली)', description: 'पारंपरिक 36-पॉइंट अष्टकूटा। ग्रीन फ्लैग = अलाइन्ड। बेज = न्यूट्रल। रेड = फ्रिक्शन। कोई फैसला नहीं।', href: '/kundali-matching', icon: Heart },
      { title: 'ग्रीन फ्लैग स्कैनर (मैच मेकर)', description: 'दो कोर वाइब्स (लाइफ पाथ) की तुलना करें। ग्रीन/बेज/रेड फ्लैग। सिचुएशनशिप या सोलमेट?', href: '/calculators/match-maker', icon: MessageCircle },
      { title: 'कॉस्मिक विंक्स (1111/444/888)', description: 'ब्रह्मांड आपकी तरफ इशारा कर रहा है। 1111=मेन कैरेक्टर एरा, 444=प्रोटेक्शन, 888=मनी मैग्नेट। सिंबोलिक, प्रेडिक्टिव नहीं।', href: '/calculators?type=angel#working-calculator', icon: Sparkles },
      { title: 'स्पिरिचुअल इक्स / ओपी स्टैट्स (लो-शु)', description: 'जन्म तिथि के अंक 3×3 ग्रिड में। मिसिंग = स्पिरिचुअल इक्स (ग्रोथ एज)। रिपीटेड = ओपी स्टैट्स (स्ट्रेंथ)।', href: '/calculators?type=loshu#working-calculator', icon: Grid3X3 },
      { title: 'शेयर करने योग्य वाइब कार्ड', description: 'अपना पर्सनल वाइब कार्ड जनरेट करें कोर वाइब, ड्राइवर, लो-शु, और नेम नंबर्स के साथ। SVG डाउनलोड करें या टेक्स्ट शेयर करें।', href: '/vibe-card', icon: Share2 },
    ],
    categories: [
      { title: 'कोर वाइब चेक (लाइफ पाथ)', description: 'जन्म तिथि से अपना कोर वाइब (लाइफ पाथ नंबर), बर्थडे नंबर, ड्राइवर (मूलांक), और स्पिरिचुअल इक्स/ओपी स्टैट्स (लो-शु ग्रिड) पता करें।', href: '/free-numerology-report', icon: Calculator },
      { title: 'मेन कैरेक्टर कोड (नाम अंकशास्त्र)', description: 'चाल्डियन (ओजी वाइब्रेशन-बेस्ड) और पाइथागोरियन (स्टैंडर्ड सीक्वेंशियल) सिस्टम से अपना नेम नंबर कैलकुलेट करें। एक्सप्रेशन, सोल अर्ज, पर्सनैलिटी नंबर्स।', href: '/calculators/name-number-numerology', icon: Hash },
      { title: 'कॉस्मिक विंक्स (एंजेल नंबर्स)', description: 'रिपीटिंग नंबर सीक्वेंस (111, 222, 333, 444, 555, 777, 888, 999, 1111) और उनके ट्रेडिशनल सिंबोलिक थीम डिकोड करें।', href: '/calculators?type=angel#working-calculator', icon: Sparkles },
      { title: 'स्पिरिचुअल इक्स / ओपी स्टैट्स (लो-शु ग्रिड)', description: 'अपने जन्म तिथि के अंकों को 3×3 लो-शु ग्रिड में मैप करें। मिसिंग नंबर्स = स्पिरिचुअल इक्स (ग्रोथ एज)। रिपीटेड = ओपी स्टैट्स (स्ट्रेंथ)। वेल्थ कॉर्नर।', href: '/calculators?type=loshu#working-calculator', icon: Grid3X3 },
      { title: '36-गुण वाइब चेक (कुंडली मिलान)', description: 'विवाह के लिए पारंपरिक 36-पॉइंट अष्टकूटा गुण मिलान। दोनों पार्टनर के जन्म विवरण डालें।', href: '/kundali-matching', icon: Heart },
      { title: 'ग्रीन फ्लैग स्कैनर (मैच मेकर)', description: 'दो लाइफ पाथ नंबर्स की तुलना बर्थ डेट से करें। ग्रीन/बेज/रेड फ्लैग असेसमेंट के साथ कम्पैटिबिलिटी स्कोर।', href: '/calculators/match-maker', icon: MessageCircle },
    ],
    featured: [
      { title: 'लाइफ पाथ नंबर 1: सीईओ एनर्जी (द लीडर)', description: 'नेतृत्व, स्वतंत्रता, महत्वाकांक्षा। आपका कोर वाइब 1 आर्केटाइप: लीड करने, बिल्ड करने और इनिशिएट करने के लिए पैदा हुए।', href: '/blog#life-path-1', icon: Sparkles },
      { title: 'लाइफ पाथ नंबर 2: पूकी एनर्जी (द कनेक्टोर)', description: 'सहयोग, कूटनीति, संवेदनशीलता। आपका कोर वाइब 2 आर्केटाइप: पीसमेकर, सहयोगी, इमोशनल एंकर।', href: '/blog#life-path-2', icon: Heart },
      { title: 'लाइफ पाथ नंबर 3: क्रिएटिव जीनियस (द एक्सप्रेसर)', description: 'रचनात्मकता, संचार, खुशी। आपका कोर वाइब 3 आर्केटाइप: आर्टिस्ट, स्टोरीटेलर, वाइब क्यूरेटर।', href: '/blog#life-path-3', icon: Share2 },
      { title: 'लाइफ पाथ नंबर 4: बिल्ट डिफरेंट (द बिल्डर)', description: 'स्थिरता, अनुशासन, संरचना। आपका कोर वाइब 4 आर्केटाइप: आर्किटेक्ट, सिस्टम बिल्डर, फाउंडेशन लेयर।', href: '/blog#life-path-4', icon: ShieldCheck },
      { title: 'लाइफ पाथ नंबर 5: चाओटिक गुड (द एक्सप्लोरर)', description: 'आजादी, रोमांच, अनुकूलनशीलता। आपका कोर वाइब 5 आर्केटाइप: घुमक्कड़, चेंज एजेंट, एक्सपीरियंस कलेक्टर।', href: '/blog#life-path-5', icon: Clock },
      { title: 'लाइफ पाथ नंबर 6: ग्रीन फ्लैग (द नर्चरर)', description: 'देखभाल, परिवार, जिम्मेदारी। आपका कोर वाइब 6 आर्केटाइप: गार्जियन, हीलर, हार्ट-सेंटर्ड लीडर।', href: '/blog#life-path-6', icon: CheckCircle2 },
      { title: 'लाइफ पाथ नंबर 7: मिस्टीरियस/डीप (द सीकर)', description: 'ज्ञान, विश्लेषण, आत्मनिरीक्षण। आपका कोर वाइब 7 आर्केटाइप: मिस्टिक, रिसर्चर, ट्रुथ सीकर।', href: '/blog#life-path-7', icon: Search },
      { title: 'लाइफ पाथ नंबर 8: सिग्मा ग्राइंडसेट (द अचीवर)', description: 'महत्वाकांक्षा, प्रबंधन, उपलब्धि। आपका कोर वाइब 8 आर्केटाइप: एग्जीक्यूटिव, वेल्थ बिल्डर, पावर प्लेयर।', href: '/blog#life-path-8', icon: Calculator },
      { title: 'लाइफ पाथ नंबर 9: ओल्ड सोल (द ह्यूमैनिटेरियन)', description: 'करुणा, ज्ञान, उदारता। आपका कोर वाइब 9 आर्केटाइप: सेज, फिलैंथ्रोपिस्ट, यूनिवर्सल लवर।', href: '/blog#life-path-9', icon: Globe },
    ],
    footerCTA: 'अपना वाइब चेक शुरू करें',
  },
  te: {
    hero: {
      title: 'నక్షత్ర సంఖ్యాశాస్త్రకు స్వాగతం',
      subtitle: 'ఉచిత వైబ్ చెక్స్: కోర్ వైబ్ (లైఫ్ పాత్), మెయిన్ క్యారాక్టర్ కోడ్ (పేరు సంఖ్యాశాస్త్రం), స్పిరిటుఅల్ ఇక్స్/ఓపీ స్ట్యాట్స్ (లో-షు), కాస్మిక్ উইంక్స్ (1111/444/888), 36-గుణ కుండలి సరిపోలిక, గ్ర్రీన్ ఫ్లాగ్ స్కానర్। ఎన్ ప్రెడిక్షన్స్ — జస్ట్ వైబ్ చెక్స్।',
      cta: 'మీ వైబ్ చెక్ రన్ చేయండి',
    },
    recommendations: [
      { title: 'మెయిన్ క్యారెక్టర్ కోడ్ (పేరు)', description: 'మీ పేരു వైబ్రేషన్ కోడ్। చాల్డియాన్ (ఓజీ) అంతీస్ పైథాగోరియన్ (స్టాండర్డ్) ని పోల్చండి। స్పెల్లింగ్ ట్వీక్స్ = గ్లో అప్।', href: '/calculators/name-number-numerology', icon: Hash },
      { title: '36-గుణ వైబ్ చెక్ (కుండలి)', description: 'పారంపరిక 36-పాయింట్ అష్టకూటా। గ్ర్రీన్ ఫ్లాగ్ = అలైన్డ్। బేజ్ = న్యూట్రల్। రెడ్ = ఫ్రిక్షన్। తీర్పు లేదు।', href: '/kundali-matching', icon: Heart },
      { title: 'గ్రీన్ ఫ్లాగ్ స్కానర్ (మ్యాచ్ మేకర్)', description: 'రెండు కోర్ వైಬ్స్ (లైఫ్ పాత్స్) ని పోల్చండి। గ్రీన్/బేజ్/రెడు ఫ్లాగ్స్। సిటువేషన్షిప్ లేదా సౌల్‌మేట్?', href: '/calculators/match-maker', icon: MessageCircle },
      { title: 'కాస్మిక్ উইంక్స్ (1111/444/888)', description: 'బ్రహ్మాండం నీ దారిలో చిరునామా ఇస్తోంది। 1111=మెయిన్ క్యారెక్టర్ యెరా, 444=ప్రొటెక్షన్, 888=మనీ మ్యాగ్నెట్। సింబోలిక్, ప్రెడిక్టివ్ కాదు।', href: '/calculators?type=angel#working-calculator', icon: Sparkles },
      { title: 'స్పిరిటుఅల్ ఇక్స్ / ఓపీ స్టాట్స్ (లో-షు)', description: 'పుట్టిన తేదీ అంకెలు 3×3 గ్రిడ్లో। మిసింగ్ = స్పిరిటుఅల్ ఇక్స్ (ಗ್ರోత్ ఎడ్జ)। రిపీటెడ్ = ఓపీ స్టాట్స్ (స్ట్రెంగ్త్)।', href: '/calculators?type=loshu#working-calculator', icon: Grid3X3 },
      { title: 'షేర్ చేయదగిన వైబ్ కార్డ్', description: 'మీ వ్యక్తిగత వైబ్ కార్డ్ Telugu gênరేట్ చేయండి: కోర్ వైబ్, డ్రైవర్, లో-షు, మరియు నేమ్ నంబర్స్ తో. SVG డౌన్‌లోడ్ లేదా టెక্স్ట్ షేర్ చేయండి।', href: '/vibe-card', icon: Share2 },
    ],
    categories: [
      { title: 'కోర్ వైబ్ చెక్ (లైఫ్ పాత్)', description: 'పుట్టిన తేదీతో మీ కోర్ వైబ్ (లైఫ్ పాత్ నంబర్), బర్థ్డే నంబర్, డ్రైవర్ (మూలాంక్), మరియు స్పిరిటుఅల్ ఇక్స్/ఓపీ స్ట్యాట్స్ (లో-షు గ్రిడ్) తెలుసుకోండి।', href: '/free-numerology-report', icon: Calculator },
      { title: 'మెయిన్ క్యారెక్టర్ కోడ్ (పేరు సంఖ్యాశాస్త్రం)', description: 'చాల్డియాన్ (ఓజీ వైబ్రేషన్-బేస్‍డ్) మరియు పైథాగోరియన్ (స్టాండర్డ్ సీక్వెन्षియల్) సిస్టమ్స్ నుండి మీ నేమ్ నంబర్ లెక్కించండి।', href: '/calculators/name-number-numerology', icon: Hash },
      { title: 'కాస్మిక్ উইంక్స్ (ఎంజెల్ నంబర్స్)', description: 'రిపీటింగ్ నంబర్ సీక్వెన్స్ (111, 222, 333, 444, 555, 777, 888, 999, 1111) మరియు వాటి పారంపరిక సింబోలిక్ థీమ్స్ ని డీకోడ్ చేయండి।', href: '/calculators?type=angel#working-calculator', icon: Sparkles },
      { title: 'స్పిరిటుఅల్ ఇక్స్ / ఓపీ స్టాట్స్ (లో-షు గ్రిడ్)', description: 'మీ పుట్టిన తేదీ అంకెలను 3×3 లో-షు గ్రిడ్‌లో మ్యాప్ చేయండి। మిసింగ్ నంబర్స్ = స్పిరిటుఅల్ ఇక్స్ (ಗ್ರోత్ ఎడ్జ)। రిపీటెడ్ = ఓపీ స్టాట్స్ (స్ట్రెంగ్త్)। వెల్త్ కార్నర్।', href: '/calculators?type=loshu#working-calculator', icon: Grid3X3 },
      { title: '36-గుణ వైబ్ చెక్ (కుండలి సరిపోలిక)', description: 'పెళ్లి కొరకు పారంపరిక 36-పాయింట్ అష్టకూటా గుణ మిలాన్। రెండు పార్ట్నర్స్ యొక్క పుట్టిన వివరాలు నమోదు చేయండి।', href: '/kundali-matching', icon: Heart },
      { title: 'గ్రీన్ ఫ్లాగ్ స్కానర్ (మ్యాచ్ మేకర్)', description: 'జన్మ తేదీల నుండి రెండు లైఫ్ పాత్ నంబర్లను పోల్చండి। గ్రీసీన్/బేజ్/రెడు ఫ్లాగ్ అसेస్మెంట్ తో కంపాటిబిలిటీ స్కోర్।', href: '/calculators/match-maker', icon: MessageCircle },
    ],
    featured: [
      { title: 'లైఫ్ పాత్ నంబర్ 1: సీఈఓ ఎనర్జీ (ది లీడర్)', description: 'నიწులు, స్వాతంత్ర్యం, ఆకాంక్ష. మీ కోర్ వైబ్ 1 ఆర్కిటైప్: నీరు, బిల్డు, ఇనిషియేట్ చేయడానికి ծնివిత్తেডు. ', href: '/blog#life-path-1', icon: Sparkles },
      { title: 'లైఫ్ పాత్ నంబర్ 2: పూకీ ఎనర్జీ (ది కన్నెక్టర్)', description: 'సహకార్యము, డిప్లومی, సెంసిటివిటీ. మీ కోర్ వైబ్ 2 ఆర్కిటైప్: పీస్ మేకర్, సహకారి, ఇమోషనల్ అంగర్. ', href: '/blog#life-path-2', icon: Heart },
      { title: 'లైఫ్ పాత్ నంబర్ 3: క్రియేటివ్ జీనియస్ (ది ఎక్స్‌ప్రెసర్)', description: 'రచనాత్మకత, కమ్యూనికేషన్, సంతోషం. మీ కోర్ వైబ్ 3 ఆర్కిటైప్: ఆర్టిస్ట్, స్టోరీటెలర్, వైబ్ క్యూరేటర్. ', href: '/blog#life-path-3', icon: Share2 },
      { title: 'లైఫ్ పాత్ నంబర్ 4: బిల్ట్ డిఫరెంట్ (ది बिल్డర్)', description: 'স্টాబిలిటీ, డిసిప్లిన్, స్ట్రక్చర్. మీ కోర్ వైబ్ 4 ఆర్కిటైప్: ఆర్కిటెక్ట్, సిస్టమ్ Бил్డర్, ఫౌండేషన్ లేయర్. ', href: '/blog#life-path-4', icon: ShieldCheck },
      { title: 'లైఫ్ పాత్ నంబర్ 5: చაოటిక్ గుడ్ (ది ఎక్స్‌ప్లోరర్)', description: 'స్వేచ్ఛ, అడ్వెంచర్, అడాప్టబిలిటీ. మీ కోర్ వైబ్ 5 ఆర్కిటైప్: వాండరర్, చేంజ్ ఏజెంట్, ఎక్స్‌పీరియెన్స్ కలెక్టర్. ', href: '/blog#life-path-5', icon: Clock },
      { title: 'లైఫ్ పాత్ నంబర్ 6: గ్రీన్ ఫ్లాగ్ (ది నర్చర్)', description: 'కార్యాలు, కుటుంబం, బాధ్యత. మీ కోర్ వైబ్ 6 ఆర్కిటైప్: గార్డియన్, హీలర్, హార్ట్-సెంటర్‌డ్ లీడర్. ', href: '/blog#life-path-6', icon: CheckCircle2 },
      { title: 'లైఫ్ పాత్ నంబర్ 7: మిస్టీరియస్/డీప్ (ది సీకర్)', description: 'జ్ఞానం, విశ్లేషణ, ఆత్మచింతన. మీ కోర్ వైబ్ 7 ఆర్కిటైప్: మిస్టిక్, రీసెర్చర్, త్రుత్ సీకర్. ', href: '/blog#life-path-7', icon: Search },
      { title: 'లైఫ్ పాత్ నంబర్ 8: సిగ్మా గ్రైండ్‌సెట్ (ది అచివర్)', description: 'ఆకాంక్ష, మేనేజ్‌మెంట్, అచివ్‌మెంట్. మీ కోర్ వైబ్ 8 ఆర్కిటైప్: ఎగ్జిక్యూటివ్, వెల్త్ Бил్డర్, పవర్ ప్లేయర్. ', href: '/blog#life-path-8', icon: Calculator },
      { title: 'లైఫ్ పాత్ నంబర్ 9: ఓల్డ్ సౌల్ (ది హ్యూమానిటేറിയన్)', description: 'కరుణ, జ్ఞానం, దయాధ Guangdong. మీ కోర్ వైబ్ 9 ఆర్కిటైప్: సేజ్, ఫిలాంథ్రాపిస్ట్, యునివേര్సల్ లవర్. ', href: '/blog#life-path-9', icon: Globe },
    ],
    footerCTA: 'మీ వైబ్ చెక్ ప్రారంభించండి',
  },
  kn: {
    hero: {
      title: 'ನಕ್ಷತ್ರ ಸಂಖ್ಯಾಶಾಸ್ತ್ರಕ್ಕೆ ಸ್ವಾಗತ',
      subtitle: 'ಉಚಿತ ವೈಬ್ ಪರಿಶೀಲನೆ: ಕೊರ್ ವೈಬ್ (ಲೈಫ್ ಪಾತ್), ಮುಖ್ಯ ಪಾತ್ರಾಕೃತಿ کوಡ್ (ಹೆಸರು ಸಂಖ್ಯಾಶಾಸ್ತ್ರ), ಆಧ್ಯಾತ್ಮಿಕ ಇಕ್ಸ್/ಓಪಿ ಸ್ಟಾಟ್ಸ್ (ಲೋ-ಶು), ಕಾಸ್ಮಿಕ್ ವಿಂಕ್ಸ್ (1111/444/888), 36-ಗುಣ ಕುಂಡಲಿ ಹೊಂದಾಣಿಕೆ, ಗ್ರೀನ್ ಫ್ಲಾಗ್ ಸ್ಕ್ಯಾನರ್। ಯಾವುದೇ ಅಂದಾಜು ಇಲ್ಲ — únicamente ವೈಬ್ ಪರಿಶೀಲನೆ।',
      cta: 'ನಿಮ್ಮ ವೈಬ್ ಪರಿಶೀಲನೆಯನ್ನು ಚಾಲಿಸಿ',
    },
    recommendations: [
      { title: 'ಮುಖ್ಯ ಪಾತ್ರಾಕೃತಿ ಕೋಡ್ (ಹೆಸರು)', description: 'ನಿಮ್ಮ ಹೆಸರಿನ ವೈಬ್ರೇಷನ್ ಕೋಡ್. ಚಾಲ್ಡಿಯನ್ (ಓಜಿ) ವಿರುದ್ಧ ಪೈಥಾಗೋರಿಯನ್ (ಮಾನದಂಡ) పోలಿಸಿ. ಸ್ಪೆಲ್ಲಿಂಗ್ ಟ್ವೀಕ್‌ಗಳು = ಗ್ಲೋ ಅಪ್.', href: '/calculators/name-number-numerology', icon: Hash },
      { title: '36-ಗುಣ ವೈಬ್ ಪರಿಶೀಲನೆ (ಕುಂಡಲಿ)', description: 'ಪಾರಂಪರಿಕ 36-ಪಾಯಿಂಟ್ ಅಷ್ಟಕೂಟಾ. ಗ್ರೀನ್ ಫ್ಲಾಗ್ = ಹೊಂದike. ಬೈಜ್ = ತಟಸ್ಥ. ರೆಡ್ = ಘರ್ಷಣೆ. ಕೊನೆ ನಿರ್ಣಯ ಇಲ್ಲ.', href: '/kundali-matching', icon: Heart },
      { title: 'ಗ್ರೀನ್ ಫ್ಲಾಗ್ ಸ್ಕ್ಯಾನರ್ (ಮ್ಯಾಚ್ ಮೇಕರ್)', description: 'ಎರಡು ಕೊರ್ ವೈಬ್ಸ್ (ಲೈಫ್ ಪಾತ್‌ಗಳು) ಅನ್ನು ಹೋಲಿಸಿ. ಗ್ರೀನ್/ಬೈಜ್/ರೆಡ್ ಫ್ಲಾಗ್. ಸಿಟುವೇಷನ್‌ಷಿಪ್ ಅಥವಾ ಸೌಲ್‌ಮೇಟ್?', href: '/calculators/match-maker', icon: MessageCircle },
      { title: 'ಕಾಸ್ಮಿಕ್ ವಿಂಕ್ಸ್ (1111/444/888)', description: 'ಬ್ರಹ್ಮಾಂಡ ನಿಮ್ಮ ದಳದಲ್ಲಿ ನಿಮ್ಮನ್ನು ಸೂಚಿಸುತ್ತದೆ. 1111=ಮುಖ್ಯ ಪಾತ್ರಾ ಯುಗ, 444=ರಕ್ಷಣೆ, 888=ಧನ ಕ್ಯಾಟರ್ಪಿಲರ್. ಪ್ರತೀಕಾತ್ಮಕ, ಊಹೆಯಲ್ಲ.', href: '/calculators?type=angel#working-calculator', icon: Sparkles },
      { title: 'ಆಧ್ಯಾತ್ಮಿಕ ಇಕ್ಸ್ / ಓಪಿ ಸ್ಟಾಟ್ಸ್ (ಲೋ-ಶು)', description: 'ಜನ್ಮ ದಿನಾಂಕ ಅಂಕಗಳು 3×3 ಗრಿಡ್‌ನಲ್ಲಿ. Minnesota = ಆಧ್ಯಾತ್ಮಿಕ ಇಕ್ಸ್ (ವೃದ್ಧಿ]。 ಪುನರಾವೃತ್ತಿ = ಓಪಿ ಸ್ಟಾಟ್ಸ್ (ಬಲ)', href: '/calculators?type=loshu#working-calculator', icon: Grid3X3 },
      { title: 'ಹಂಚುವacet ಅರ್ಹ ವೈಬ್ ಕಾರ್ಡ್', description: 'ನಿಮ್ಮ ವೈಯಕ್ತಿಕ ವೈಬ್ ಕಾರ್ಡ್ ಆಗು 生成 ಮಾಡಿ: ಕೊರ್ ವೈಬ್, ಡ್ರೈವರ್, ಲೋ-ಶು, ಮತ್ತು ಹೆಸರು ಸಂಖ್ಯೆಗಳೊಂದಿಗೆ. SVG ಅನ್ನು ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ ಅಥವಾ ಪಠ್ಯವನ್ನು ಹಂಚಿಕೊಳ್ಳಿ.', href: '/vibe-card', icon: Share2 },
    ],
    categories: [
      { title: 'ಕೊರ್ ವೈಬ್ ಪರಿಶೀಲನೆ (ಲೈಫ್ ಪಾತ್)', description: 'ಜನ್ಮ ದಿನಾಂಕದಿಂದ ನಿಮ್ಮ ಕೊರ್ ವೈಬ್ (ಲೈಫ್ ಪಾತ್ ನಂಬರ್), ಜನ್ಮ ದಿನಾಂಕ ಸಂಖ್ಯೆ, ಡ್ರೈವರ್ (ಮೂಲಂಕ), ಮತ್ತು ಆಧ್ಯಾತ್ಮಿಕ ಇಕ್ಸ್/ಓಪಿ ಸ್ಟಾಟ್ಸ್ (ಲೋ-ಶು ಗ್ರಿಡ್) ಪಡೆಯಿರಿ.', href: '/free-numerology-report', icon: Calculator },
      { title: 'ಮುಖ್ಯ ಪಾತ್ರಾಕೃತಿ ಕೋಡ್ (ಹೆಸರು ಸಂಖ್ಯಾಶಾಸ್ತ್ರ)', description: 'ಚಾಲ್ಡಿಯನ್ (ಓಜಿ ವೈಬ್ರೇಷನ್-ಆಧಾರಿತ) ಮತ್ತು ಪೈಥಾಗೋರಿಯನ್ (ಮಾನದಂಡ ക്രಮಬದ್ದ) ವ್ಯವಸ್ಥೆಗಳಿಂದ ನಿಮ್ಮ ಹೆಸರು ಸಂಖ್ಯೆಯನ್ನು ಲೆಕ್ಕ唱 sobha. ', href: '/calculators/name-number-numerology', icon: Hash },
      { title: 'ಕಾಸ್ಮಿಕ್ ವಿಂಕ್ಸ್ (ದೇವತಾ ಸಂಖ್ಯೆಗಳು)', description: 'ಪುನರಾವೃತ್ತಿ ಸಂಖ್ಯೆ ಸರಣಿಗಳು (111, 222, 333, 444, 555, 777, 888, 999, 1111) ಮತ್ತು ಅವುಗಳ ಪಾರಂಪರಿಕ ಪ್ರತೀಕಾತ್ಮಕ थीಮ್‌ಗಳನ್ನು ವಿ البيئةಗೊಳಿಸಿ. ', href: '/calculators?type=angel#working-calculator', icon: Sparkles },
      { title: 'ಆಧ್ಯಾತ್ಮಿಕ ಇಕ್ಸ್ / ಓಪಿ ಸ್ಟಾಟ್ಸ್ (ಲೋ-ಶು ಗ್ರಿಡ್)', description: 'ನಿಮ್ಮ ಜನ್ಮ ದಿನಾಂಕ ಅಂಕಗಳನ್ನು 3×3 ಲೋ-ಶು ಗ್ರಿಡ್‌ನಲ್ಲಿ ನಕ್ಷೆ ಮಾಡಿ. Kannadagna = ಆಧ್ಯಾತ್ಮಿಕ ಇಕ್ಸ್ (ವೃದ್ಧಿ エッジ). ಪುನರಾವೃತ್ತಿ = ಓಪಿ ಸ್ಟಾಟ್ಸ್ (ಬಲ). ಸಂಪತ್ತು ಕೋನ. ', href: '/calculators?type=loshu#working-calculator', icon: Grid3X3 },
      { title: '36-ಗುಣ ವೈಬ್ ಪರಿಶೀಲನೆ (ಕುಂಡಲಿ ಹೊಂದಾಣಿಕೆ)', description: 'ವಿವಾಹಕ್ಕಾಗಿ ಪಾರಂಪರಿಕ 36-ಪಾಯಿಂಟ್ ಅಷ್ಟಕೂಟಾ ಗುಣ ಮಿಲಾನ್. ಎರಡೂ ಪಾಲ್ಗಳ日生まれ ವಿವರಗಳನ್ನು నమోదుಮಾಡಿ. ', href: '/kundali-matching', icon: Heart },
      { title: 'ಗ್ರೀನ್ ಫ್ಲಾಗ್ ಸ್ಕ್ಯಾನರ್ (ಮ್ಯಾಚ್ ಮೇಕರ್)', description: 'ಜನ್ಮ ತಾರೀಖುಗಳಿಂದ ಎರಡು ಲೈಫ್ ಪಾತ್ ನಂಬರ್‌ಗಳನ್ನು ಹೋಲಿಸಿ. ಗ್ರೀನ್/ಬೈಜ್/ರೆಡ್ ಫ್ಲಾಗ್ ಅसेಸ್ಮೆಂಟ್ ಜೊತೆಗೆ ಕಂಪಾಟಿಬಿಲಿಟಿ ಸ್ಕೋರ್. ', href: '/calculators/match-maker', icon: MessageCircle },
    ],
    featured: [
      { title: 'ಲೈಫ್ ಪಾತ್ ನಂಬರ್ 1: ಸೀಇಒ ಎನರ್ಜಿ (ದಿ ಲೀಡರ್)', description: 'ನirdesha, ಸ್ವಾತಂತ್ರ್ಯ, ಅಕಾಂಕ್ಷೆ. ನಿಮ್ಮ ಕೊರ್ ವೈಬ್ 1 ಆರ್ಕಿಟೈಪ್: নেতৃত್ವ, ನಿರ್ಮಾಣ, ಪ್ರಾರಂಭಿಸುವವರು. ', href: '/blog#life-path-1', icon: Sparkles },
      { title: 'ಲೈಫ್ ಪಾತ್ ನಂಬರ್ 2: ಪೂಕಿ ಎನರ್ಜಿ (ದಿ ಕನ್ನೆಕ್ಟರ್)', description: 'ಸಹಕಾರ, ಡಿಪ್ಲೋಮೆಸಿ, ಸೆನ್ಸಿಟಿವಿಟಿ. ನಿಮ್ಮ ಕೊರ್ ವೈಬ್ 2 ಆರ್ಕಿಟೈಪ್: ಶಾಂತಿ ಮಾಡುವವರು, ಸಹಕಾರಿ, ಭಾವನಾತ್ಮಕ ಅಂತ್ಯೇಶ. ', href: '/blog#life-path-2', icon: Heart },
      { title: 'ಲೈಫ್ ಪಾತ್ ನಂಬರ್ 3: ಕ್ರಿಯೇಟಿವ್ ಜೀನಿಯಸ್ (ದಿ ಎಕ್ಸ್‌ಪ್ರೆಸರ್)', description: 'ಸೃಜನಶೀಲತೆ, ಸಂವಹನ, ಸಂತೋಷ. ನಿಮ್ಮ ಕೊರ್ ವೈಬ್ 3 ಆರ್ಕಿಟೈಪ್: ಕಲಾವಿದ, ಕಥಾ ವಾಚಕ, ವೈಬ್ ಕ್ಯೂರೇಟರ್. ', href: '/blog#life-path-3', icon: Share2 },
      { title: 'ಲೈಫ್ ಪಾತ್ ನಂಬರ್ 4: ಬಿಲ್ಟ್ ಡಿಫರೆಂಟ್ (ದಿ ಬಿಲ್ಡರ್)', description: 'ಸ್ಥಿರತೆ, ಶಿಸ್ತು, Kane	k. ನಿಮ್ಮ ಕೊರ್ ವೈಬ್ 4 ಆರ್ಕಿಟೈಪ್: ವಾಸ್ತುಶಿಲ್ಪಿ, ಸಿಸ್ಟಮ್ ಬಿಲ್ಡರ್, ಅಡಿಸ್ಟಾಂಬ್ ಲೇಯರ್. ', href: '/blog#life-path-4', icon: ShieldCheck },
      { title: 'ಲೈಫ್ ಪಾತ್ ನಂಬರ್ 5: ಚಾಯೋಟಿಕ್ ಗುಡ್ (ದಿ ಎಕ್ಸ್‌ಪ್ಲೋರ್‌ರ್)', description: 'ಸ್ವಾತಂತ್ರ್ಯ, ಸಾಹಸ, ಅನುಕೂಲನೀಯತೆ. ನಿಮ್ಮ ಕೊರ್ ವೈಬ್ 5 ಆರ್ಕಿಟೈಪ್: ಬಿದ್ದיבור, ಬದಲಾವಣೆಯ ಏಜೆಂಟ್, ಅನುಭವ ಸಂಗ್ರಾಹಕ. ', href: '/blog#life-path-5', icon: Clock },
      { title: 'ಲೈಫ್ ಪಾತ್ ನಂಬರ್ 6: ಗ್ರೀನ್ ಫ್ಲಾಗ್ (ದಿ ನರ್ಚರ್)', description: 'ಕಾಳಜಿ, ಕುಟುಂಬ, ಜವಾಬ್ದಾರಿ. ನಿಮ್ಮ ಕೊರ್ ವೈಬ್ 6 ಆರ್ಕಿಟೈಪ್: ರಕ್ಷಕ, ಚಿಕಿತ್ಸಕ, ಹೃದಯ-ಕೇಂದ್ರೀಯ ನಾಯಕ. ', href: '/blog#life-path-6', icon: CheckCircle2 },
      { title: 'ಲೈಫ್ ಪಾತ್ ನಂಬರ್ 7: ಮಿಸ್ಟಿರಿಯಸ್/ಡೀಪ್ (ದಿ ಸೀಕಾರ್)', description: 'ಜ್ಞಾನ, ವಿಶ್ಲೇಷಣೆ, ಆತ್ಮಚಿಂತನೆ. ನಿಮ್ಮ ಕೊರ್ ವೈಬ್ 7 ಆರ್ಕಿಟೈಪ್: ಗುಹ್ಯಜ್ಞ,Sanshodhaka, ಸತ್ಯ ಅನ್ವೇಷಕ. ', href: '/blog#life-path-7', icon: Search },
      { title: 'ಲೈಫ್ ಪಾತ್ ನಂಬರ್ 8: ಸಿಗ್ಮಾ ಗ್ರೈಂಡ್ಸೆಟ್ (ದಿ ಅಚಿವರ್)', description: 'ಅಕಾಂಕ್ಷೆ, ನಿರ್ವಹಣೆ, ಸಾಧನೆ. ನಿಮ್ಮ ಕೊರ್ ವೈಬ್ 8 ಆರ್ಕಿಟೈಪ್: ಕಾರ್ಯನಿರ್ವಾಹಕ, ಸಂಪತ್ತು ನಿರ್ಮಾತ discul, ಶಕ್ತಿ ಖಿಲಾಡಿ. ', href: '/blog#life-path-8', icon: Calculator },
      { title: 'ಲೈಫ್ ಪಾತ್ ನಂಬರ್ 9: ಒಲ್ಡ್ ಸೋಲ್ (ದಿ ಹ್ಯೂಮ್ಯಾನಿಟೇರಿಯನ್)', description: 'ಕರುಣೆ, ಜ್ಞಾನ, ಉದಾರತೆ. ನಿಮ್ಮ ಕೊರ್ ವೈಬ್ 9 ಆರ್ಕಿಟೈಪ್:ज्ञानी, ಧರ್ಮպರಾಯಣ, ಸಾರ್ವಭೌಮಿಕ ಪ್ರೇಮಿ. ', href: '/blog#life-path-9', icon: Globe },
    ],
    footerCTA: 'ನಿಮ್ಮ ವೈಬ್ ಪರಿಶೀಲನೆಯನ್ನು ಪ್ರಾರಂಭಿಸಿ',
  },
  // Default fallback for other languages (ta, mr, gu, bn, ml)
  default: {
    hero: {
      title: 'Nakshatra Numerology - Free Vibe Checks',
      subtitle: 'Free vibe checks: Core Vibe (Life Path), Main Character Code (Name Numerology), Spiritual Icks/OP Stats (Lo Shu), Cosmic Winks (1111/444/888), 36-Guna Kundali Matching, Green Flag Scanner. No predictions — just vibe checks.',
      cta: 'Run Your Vibe Check',
    },
    recommendations: [
      { title: 'Main Character Code (Name)', description: 'Your name\'s vibration code. Compare Chaldean (OG) vs Pythagorean (Standard). Spelling tweaks = Glow Up.', href: '/calculators/name-number-numerology', icon: Hash },
      { title: '36-Guna Vibe Check (Kundali)', description: 'Traditional 36-point Ashtakoota. Green Flags = aligned. Beige = neutral. Red = friction. Not a verdict.', href: '/kundali-matching', icon: Heart },
      { title: 'Green Flag Scanner (Match Maker)', description: 'Compare two Core Vibes (Life Paths). Green Flag / Beige Flag / Red Flag. Situationship or soulmate?', href: '/calculators/match-maker', icon: MessageCircle },
      { title: 'Cosmic Winks (1111/444/888)', description: 'Universe winking at you. 1111=Main Character Era, 444=Protection, 888=Money Magnet. Symbolic, not predictive.', href: '/calculators?type=angel#working-calculator', icon: Sparkles },
      { title: 'Spiritual Icks / OP Stats (Lo Shu)', description: 'Birth date digits in 3×3 grid. Missing = Spiritual Icks (growth edges). Repeated = OP Stats (strengths).', href: '/calculators?type=loshu#working-calculator', icon: Grid3X3 },
      { title: 'Shareable Vibe Card', description: 'Generate your personal Vibe Card with Core Vibe, Driver, Lo Shu, and Name Numbers. Download SVG or share text.', href: '/vibe-card', icon: Share2 },
    ],
    categories: [
      { title: 'Core Vibe Check (Life Path)', description: 'Find your Core Vibe (Life Path number), Birthday Number, Driver (Mulank), and Spiritual Icks/OP Stats (Lo Shu grid) by date of birth.', href: '/free-numerology-report', icon: Calculator },
      { title: 'Main Character Code (Name Numerology)', description: 'Calculate your name number using Chaldean (OG vibration-based) and Pythagorean (Standard sequential) systems. Get Expression, Soul Urge, Personality numbers.', href: '/calculators/name-number-numerology', icon: Hash },
      { title: 'Cosmic Winks (Angel Numbers)', description: 'Decode repeating number sequences (111, 222, 333, 444, 555, 777, 888, 999, 1111) and their traditional symbolic themes.', href: '/calculators?type=angel#working-calculator', icon: Sparkles },
      { title: 'Spiritual Icks / OP Stats (Lo Shu Grid)', description: 'Map your birth date digits to the 3×3 Lo Shu grid. Missing numbers = Spiritual Icks (growth edges). Repeated = OP Stats (strengths). Wealth corner.', href: '/calculators?type=loshu#working-calculator', icon: Grid3X3 },
      { title: '36-Guna Vibe Check (Kundali Matching)', description: 'Traditional 36-point Ashtakoota Guna Milan for marriage. Enter birth details for both partners.', href: '/kundali-matching', icon: Heart },
      { title: 'Green Flag Scanner (Match Maker)', description: 'Compare two Life Path numbers from birth dates. Get compatibility score with Green Flag/Beige Flag/Red Flag assessment.', href: '/calculators/match-maker', icon: MessageCircle },
    ],
    featured: [
      { title: 'Life Path 1: CEO Energy (The Leader)', description: 'Leadership, independence, ambition. Your Core Vibe 1 archetype: born to lead, build, and initiate.', href: '/blog#life-path-1', icon: Sparkles },
      { title: 'Life Path 2: Pookie Energy (The Connector)', description: 'Cooperation, diplomacy, sensitivity. Your Core Vibe 2 archetype: peacemaker, collaborator, emotional anchor.', href: '/blog#life-path-2', icon: Heart },
      { title: 'Life Path 3: Creative Genius (The Expresser)', description: 'Creativity, communication, joy. Your Core Vibe 3 archetype: artist, storyteller, vibe curator.', href: '/blog#life-path-3', icon: Share2 },
      { title: 'Life Path 4: Built Different (The Builder)', description: 'Stability, discipline, structure. Your Core Vibe 4 archetype: architect, system builder, foundation layer.', href: '/blog#life-path-4', icon: ShieldCheck },
      { title: 'Life Path 5: Chaotic Good (The Explorer)', description: 'Freedom, adventure, adaptability. Your Core Vibe 5 archetype: wanderer, change agent, experience collector.', href: '/blog#life-path-5', icon: Clock },
      { title: 'Life Path 6: Green Flag (The Nurturer)', description: 'Care, family, responsibility. Your Core Vibe 6 archetype: guardian, healer, heart-centered leader.', href: '/blog#life-path-6', icon: CheckCircle2 },
      { title: 'Life Path 7: Mysterious/Deep (The Seeker)', description: 'Knowledge, analysis, introspection. Your Core Vibe 7 archetype: mystic, researcher, truth seeker.', href: '/blog#life-path-7', icon: Search },
      { title: 'Life Path 8: Sigma Grindset (The Achiever)', description: 'Ambition, management, achievement. Your Core Vibe 8 archetype: executive, wealth builder, power player.', href: '/blog#life-path-8', icon: Calculator },
      { title: 'Life Path 9: Old Soul (The Humanitarian)', description: 'Compassion, wisdom, generosity. Your Core Vibe 9 archetype: sage, philanthropist, universal lover.', href: '/blog#life-path-9', icon: Globe },
    ],
    footerCTA: 'Start Your Vibe Check',
  },
};

export function LanguagePage() {
  const { lang } = useParams<{ lang: string }>();
  const { setLanguage } = useLanguage();
  const content = LANGUAGE_CONTENT[lang as keyof typeof LANGUAGE_CONTENT] || LANGUAGE_CONTENT.default;

  // Set the language context when page loads
  useEffect(() => {
    const langMap: Record<string, 'en' | 'hi' | 'te' | 'kn'> = {
      hi: 'hi',
      te: 'te',
      kn: 'kn',
      ta: 'hi', // fallback
      mr: 'hi',
      gu: 'hi',
      bn: 'hi',
      ml: 'hi',
    };
    if (lang && langMap[lang]) {
      setLanguage(langMap[lang]);
    }
  }, [lang, setLanguage]);

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl border border-[#C59B27]/40 bg-gradient-to-br from-[#17233A] via-[#111B2D] to-[#0B1020]">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-from)_0%,_transparent_70%)] from-[#C59B27]/10 via-transparent to-transparent" />
        <div className="relative px-6 py-16 sm:px-10 sm:py-24 lg:px-16 lg:py-32 text-center">
          <p className="flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-[#E6C76B]">
            <Sparkles size={16} /> {lang?.toUpperCase()} / NUMEROLOGY
          </p>
          <h1 className="mt-4 font-display text-4xl font-bold text-white sm:text-5xl lg:text-6xl">
            {content.hero.title}
          </h1>
          <p className="mt-6 max-w-3xl mx-auto text-lg text-slate-300 sm:text-xl">
            {content.hero.subtitle}
          </p>
          <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <Link
              to={content.recommendations[0].href}
              className="rounded-xl bg-gradient-to-r from-[#C59B27] to-[#E6C76B] px-8 py-4 font-bold text-slate-950 transition hover:brightness-110 text-lg"
            >
              <Sparkles className="inline h-5 w-5 mr-2" />
              {content.hero.cta}
            </Link>
            <Link to="/gen-z-numerology" className="inline-flex items-center gap-2 rounded-xl border border-slate-600 bg-transparent px-8 py-4 font-semibold text-slate-300 transition hover:bg-slate-800 hover:text-white text-lg">
              Explore All Vibe Checks
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* Quick Access Recommendations */}
      <section className="mt-12" aria-labelledby="quick-access-heading">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#E6C76B]">
              <Sparkles size={16} /> Quick Access
            </p>
            <h2 id="quick-access-heading" className="mt-2 font-display text-3xl font-bold text-white">
              Start Your Vibe Check
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">
              Five quick checks + 36-Guna Kundali. Each tool shows its method and where it stops. No destiny verdicts.
            </p>
          </div>
        </header>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {content.recommendations.map((item) => (
            <Link
              key={item.href}
              to={item.href}
              className="group overflow-hidden rounded-2xl border border-slate-700 bg-[#111B2D] p-5 transition hover:border-[#C59B27]/50 hover:bg-[#17233A]"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#C59B27]/10 text-[#E6C76B] group-hover:bg-[#C59B27]/20 transition">
                  <item.icon size={22} aria-hidden="true" />
                </div>
                <h3 className="font-semibold text-white group-hover:text-[#E6C76B] transition">{item.title}</h3>
              </div>
              <p className="mt-3 text-sm leading-6 text-slate-400">{item.description}</p>
              <div className="mt-4 flex items-center justify-end">
                <ArrowRight className="h-4 w-4 text-slate-500 group-hover:text-[#E6C76B] transition" aria-hidden="true" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Browse by Category */}
      <section className="mt-16" aria-labelledby="browse-categories-heading">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#E6C76B]">
              <Calculator size={16} /> All Tools
            </p>
            <h2 id="browse-categories-heading" className="mt-2 font-display text-3xl font-bold text-white">
              Browse by Category
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">
              Each calculator shows its method and limits. Traditional systems, modern vibe check terminology.
            </p>
          </div>
        </header>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {content.categories.map((item) => (
            <Link
              key={item.href}
              to={item.href}
              className="group overflow-hidden rounded-2xl border border-slate-700 bg-[#111B2D] p-6 transition hover:border-[#C59B27]/50 hover:bg-[#17233A]"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#C59B27]/10 text-[#E6C76B] group-hover:bg-[#C59B27]/20 transition">
                  <item.icon size={22} aria-hidden="true" />
                </div>
                <h3 className="font-semibold text-white group-hover:text-[#E6C76B] transition">{item.title}</h3>
              </div>
              <p className="mt-4 text-sm leading-6 text-slate-400">{item.description}</p>
              <div className="mt-4 flex items-center justify-end">
                <ArrowRight className="h-4 w-4 text-slate-500 group-hover:text-[#E6C76B] transition" aria-hidden="true" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Numerology Deep Dives */}
      <section className="mt-16" aria-labelledby="featured-heading">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#E6C76B]">
              <BookOpen size={16} /> Deep Dives
            </p>
            <h2 id="featured-heading" className="mt-2 font-display text-3xl font-bold text-white">
              Core Vibe Numbers 1–9
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">
              Each number = a Main Character archetype. Read your Core Vibe deep dive.
            </p>
          </div>
          <Link to="/blog" className="inline-flex items-center gap-2 text-sm font-semibold text-[#E6C76B] hover:text-white">
            View All Life Paths
            <ArrowRight size={16} />
          </Link>
        </header>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {content.featured.map((item) => (
            <Link
              key={item.href}
              to={item.href}
              className="group overflow-hidden rounded-2xl border border-slate-700 bg-[#111B2D] p-5 transition hover:border-[#C59B27]/50 hover:bg-[#17233A]"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#C59B27]/10 text-[#E6C76B] group-hover:bg-[#C59B27]/20 transition">
                  <item.icon size={20} aria-hidden="true" />
                </div>
                <h3 className="font-semibold text-white group-hover:text-[#E6C76B] transition truncate">{item.title}</h3>
              </div>
              <p className="mt-3 text-sm leading-6 text-slate-400 line-clamp-3">{item.description}</p>
              <div className="mt-4 flex items-center justify-end">
                <ArrowRight className="h-4 w-4 text-slate-500 group-hover:text-[#E6C76B] transition" aria-hidden="true" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Footer CTA */}
      <section className="mt-16 rounded-3xl border border-[#C59B27]/30 bg-gradient-to-r from-[#17233A] via-[#111B2D] to-[#0B1020] p-8 text-center">
        <h2 className="font-display text-3xl font-bold text-white sm:text-4xl">
          Ready for Your Personal Vibe Reading?
        </h2>
        <p className="mt-3 max-w-2xl mx-auto text-slate-300">
          Name glow-up, relationship green flags, career era timing, business CEO energy.
          One-to-one on Zoom, WhatsApp, or phone. No scripts — just your numbers.
        </p>
        <div className="mt-6 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
          <Link to="/enquiry" className="rounded-xl bg-gradient-to-r from-[#C59B27] to-[#E6C76B] px-8 py-4 font-bold text-slate-950 transition hover:brightness-110 text-lg">
            Book Your Reading
          </Link>
          <Link to="/gen-z-numerology" className="inline-flex items-center gap-2 rounded-xl border border-slate-600 bg-transparent px-8 py-4 font-semibold text-slate-300 transition hover:bg-slate-800 hover:text-white text-lg">
            Try Free Vibe Checks First
          </Link>
        </div>
      </section>

      <p className="mx-auto mt-6 max-w-4xl text-center text-xs leading-5 text-slate-500">
        Numerology and astrology are traditional belief systems. Consultations are for education and personal reflection
        and do not replace qualified medical, legal, financial, or mental-health advice.
      </p>
    </main>
  );
}

export default LanguagePage;