const app = document.querySelector('#app');
const toastRegion = document.querySelector('#toast-region');

const state = {
  view: 'home',
  listings: [],
  selectedCategory: 'All',
  selectedCategories: new Set(),
  priceMin: '',
  priceMax: '',
  search: '',
  saved: new Set(JSON.parse(localStorage.getItem('kalaa-saved') || '[]')),
  recentlyViewed: JSON.parse(localStorage.getItem('kalaa-recent') || '[]'),
  user: JSON.parse(localStorage.getItem('kalaa-user') || 'null'),
  token: localStorage.getItem('kalaa-token') || '',
  modal: null,
  authMode: 'login',
  authEmailStatus: null,
  authPasswordDraft: '',
  authPhoto: '',
  upload: { fileName: '', dataUrl: '', description: '', photoQualityChecked: false, photoQualityResult: null, photoEnhancing: false, photoEnhanced: false, originalDataUrl: '', imageEnhancementProvider: '', imageEnhancementModel: '', imageEnhancementRequestId: 0, imageEnhancementController: null, imageQualityRequestId: 0 },
  productImageDataUrls: [],
  pipeline: { step: 0, error: '' },
  draft: null,
  profile: null,
  insights: null,
  cart: { items: [], count: 0, total: 0 },
  orders: null,
  sellerDashboard: null,
  adminOverview: null,
  sellerAddOpen: false,
  profilePhotoDraft: null,
  profileEditOpen: false,
  profilePhotoMenuOpen: false,
  language: localStorage.getItem('kalaa-language') || 'en',
  selectedListing: null,
  productDetail: null,
  galleryImage: '',
  notifications: [],
  notificationOpen: false,
  editingProductId: null,
  config: null,
  returns: [],
  disputes: [],
  messageThreads: {},
  activeMessageOrderId: '',
  supportCase: null,
  wishlistLoaded: false,
  aiChat: { messages: [], busy: false, ownerId: null, conversationId: null },
  aiConversations: [],
  aiHistoryOpen: false,
  voiceRecorder: null,
  voiceChunks: [],
  aiRecommendations: null,
  voiceListening: false,
  voiceTarget: '',
  caseModal: null,
  voiceRecognition: null
};

const categories = ['All', 'Pottery', 'Textiles', 'Jewelry', 'Baskets', 'Home Storage & Organization', 'Home Decor', 'Kitchen & Dining', 'Bags & Pouches', 'Accessories', 'Gifts', 'Other'];
const categoryEmoji = { Pottery: '◒', Textiles: '✺', Jewelry: '◇', Baskets: '◌', 'Home Storage & Organization': '▦', 'Home Decor': '✦', 'Kitchen & Dining': '⌂', 'Bags & Pouches': '◍', 'Accessories': '⚿', 'Gifts': '✷', Other: '✺' };
function reviewCategoryOptions(draftCategory = '') {
  const baseCategories = categories.slice(1);
  const selectedCategory = String(draftCategory || '').trim();
  if (!selectedCategory) return baseCategories;
  return [...new Set([...baseCategories, ...(baseCategories.includes(selectedCategory) ? [] : [selectedCategory])])];
}
const orderStatuses = ['placed', 'confirmed', 'packed', 'shipped', 'delivered'];
const orderStatusLabels = { placed: 'Placed', confirmed: 'Confirmed', packed: 'Packed', shipped: 'Shipped', delivered: 'Delivered', cancelled: 'Cancelled' };
const sellerLanguages = [
  { code: 'en', label: 'English', nativeLabel: 'English' },
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिन्दी' },
  { code: 'mr', label: 'Marathi', nativeLabel: 'मराठी' },
  { code: 'bn', label: 'Bengali', nativeLabel: 'বাংলা' },
  { code: 'ta', label: 'Tamil', nativeLabel: 'தமிழ்' },
  { code: 'te', label: 'Telugu', nativeLabel: 'తెలుగు' },
  { code: 'gu', label: 'Gujarati', nativeLabel: 'ગુજરાતી' },
  { code: 'kn', label: 'Kannada', nativeLabel: 'ಕನ್ನಡ' },
  { code: 'ml', label: 'Malayalam', nativeLabel: 'മലയാളം' },
  { code: 'pa', label: 'Punjabi', nativeLabel: 'ਪੰਜਾਬੀ' },
  { code: 'or', label: 'Odia', nativeLabel: 'ଓଡ଼ିଆ' },
  { code: 'as', label: 'Assamese', nativeLabel: 'অসমীয়া' }
];
const pipelineSteps = [
  ['Caption the craft', 'Reading the product photo and your note'],
  ['Shape the listing', 'Writing a clear, buyer-friendly story'],
  ['Open the language door', 'Preparing all selected Indian-language versions'],
  ['Suggest a fair starting point', 'Using category and material signals']
];

const sellerCopy = {
  en: {
    discover: 'Discover', explore: 'Explore', insights: 'Market signals', dashboard: 'Seller dashboard', studio: 'Studio', language: 'Language',
    sellerWorkspace: 'Seller workspace', dashboardTitle: 'Make, manage,<br />meet your buyers.', addProduct: '+ Add product', closeProductForm: 'Close product form',
    products: 'Products', orders: 'Orders', grossValue: 'Gross value', buyers: 'Buyers', liveOnShelf: 'live on the shelf', journeys: 'maker-to-door journeys', beforeShipping: 'before shipping', peopleFoundYou: 'people who found you',
    yourShelf: 'Your shelf', catalogue: 'Products', keepCatalogueCurrent: 'Keep your public catalogue current.', buyerActivity: 'Buyer activity', incomingOrders: 'Incoming orders', updateStatus: 'Update status so buyers know what is happening.', peopleBehindOrders: 'People behind the orders', buyerDetails: 'Buyer details', contactBuyers: 'Contact information for buyers who ordered your products.',
    addProductDirectly: 'Add a product directly', quickInventory: 'For quick inventory updates outside the AI studio.', productTitle: 'Product title', category: 'Category', description: 'Description', priceInr: 'Price in INR', photoUrl: 'Photo URL', addToShelf: 'Add to my shelf',
    makerSpace: 'Your maker space', studioTitle: 'Turn a photo<br />into a doorway.', startOnePiece: 'Start with one piece', shapeDraft: "We'll help you shape the first draft.", dropPhoto: 'Drop your product photo here', photoHelp: 'A clear phone photo works beautifully. JPG, PNG, or WEBP up to 10 MB.', choosePhoto: 'Choose photo', differentPhoto: 'Choose a different photo', fewWords: 'A few words about it', buildListing: 'Build my listing', whatHappensNext: 'What happens next', transparentChain: 'A transparent, human-reviewable AI chain.', reviewControl: 'You stay in control. Review every field, adjust the price or language, and publish only when it sounds like you.', tip: 'Tip: your own words stay in the listing, even when कला हाट helps shape the first draft.', profileLanguage: 'Seller interface language', chooseLanguage: 'Choose the language for your seller workspace.'
  }
};

sellerLanguages.slice(1).forEach(({ code }) => { sellerCopy[code] = { ...sellerCopy.en }; });
Object.assign(sellerCopy.hi, {
  discover: 'खोजें', explore: 'अन्वेषण', insights: 'बाज़ार संकेत', dashboard: 'विक्रेता डैशबोर्ड', studio: 'स्टूडियो', language: 'भाषा', sellerWorkspace: 'विक्रेता कार्यक्षेत्र', dashboardTitle: 'बनाएँ, संभालें,<br />अपने खरीदारों से मिलें।', addProduct: '+ उत्पाद जोड़ें', closeProductForm: 'उत्पाद फ़ॉर्म बंद करें', products: 'उत्पाद', orders: 'ऑर्डर', grossValue: 'कुल मूल्य', buyers: 'खरीदार', liveOnShelf: 'शेल्फ पर उपलब्ध', journeys: 'मेकर से घर तक की यात्राएँ', beforeShipping: 'शिपिंग से पहले', peopleFoundYou: 'आप तक पहुँचे लोग', yourShelf: 'आपकी शेल्फ', catalogue: 'उत्पाद', keepCatalogueCurrent: 'अपना सार्वजनिक कैटलॉग अपडेट रखें।', buyerActivity: 'खरीदार गतिविधि', incomingOrders: 'आने वाले ऑर्डर', updateStatus: 'खरीदारों को स्थिति बताने के लिए अपडेट करें।', peopleBehindOrders: 'ऑर्डर के पीछे के लोग', buyerDetails: 'खरीदार विवरण', contactBuyers: 'आपके उत्पाद ऑर्डर करने वाले खरीदारों की संपर्क जानकारी।', addProductDirectly: 'सीधे उत्पाद जोड़ें', quickInventory: 'AI स्टूडियो के बाहर जल्दी इन्वेंटरी अपडेट करें।', productTitle: 'उत्पाद का नाम', category: 'श्रेणी', description: 'विवरण', priceInr: 'कीमत (INR)', photoUrl: 'फ़ोटो URL', addToShelf: 'मेरी शेल्फ पर जोड़ें', makerSpace: 'आपका मेकर स्पेस', studioTitle: 'फ़ोटो को<br />नई पहचान दें।', startOnePiece: 'एक उत्पाद से शुरू करें', shapeDraft: 'हम पहला ड्राफ्ट तैयार करने में मदद करेंगे।', dropPhoto: 'अपने उत्पाद की फ़ोटो यहाँ छोड़ें', photoHelp: 'साफ़ फ़ोन फ़ोटो अच्छी रहती है। JPG, PNG या WEBP, अधिकतम 10 MB।', choosePhoto: 'फ़ोटो चुनें', differentPhoto: 'दूसरी फ़ोटो चुनें', fewWords: 'इसके बारे में कुछ शब्द', buildListing: 'मेरी लिस्टिंग बनाएँ', whatHappensNext: 'आगे क्या होगा', transparentChain: 'पारदर्शी और मानव-समीक्षा योग्य AI प्रक्रिया।', reviewControl: 'नियंत्रण आपके हाथ में है। हर फ़ील्ड देखें, कीमत या भाषा बदलें और अपनी आवाज़ में प्रकाशित करें।', tip: 'सुझाव: कला हाट ड्राफ्ट बनाने में मदद करे, फिर भी आपकी भाषा लिस्टिंग में बनी रहती है।', profileLanguage: 'विक्रेता इंटरफ़ेस भाषा', chooseLanguage: 'अपने विक्रेता कार्यक्षेत्र की भाषा चुनें।'
});
Object.assign(sellerCopy.mr, { discover: 'शोधा', explore: 'अन्वेषण', insights: 'बाजार संकेत', dashboard: 'विक्रेता डॅशबोर्ड', studio: 'स्टुडिओ', language: 'भाषा', sellerWorkspace: 'विक्रेता कार्यक्षेत्र', dashboardTitle: 'बनवा, व्यवस्थापित करा,<br />तुमच्या खरेदीदारांना भेटा.', addProduct: '+ उत्पादन जोडा', closeProductForm: 'उत्पादन फॉर्म बंद करा', products: 'उत्पादने', orders: 'ऑर्डर्स', grossValue: 'एकूण मूल्य', buyers: 'खरेदीदार', yourShelf: 'तुमचा संग्रह', incomingOrders: 'आलेले ऑर्डर्स', buyerDetails: 'खरेदीदार तपशील', addProductDirectly: 'थेट उत्पादन जोडा', productTitle: 'उत्पादनाचे नाव', category: 'वर्ग', description: 'वर्णन', priceInr: 'किंमत (INR)', addToShelf: 'माझ्या संग्रहात जोडा', makerSpace: 'तुमची मेकर जागा', startOnePiece: 'एका उत्पादनापासून सुरुवात करा', choosePhoto: 'फोटो निवडा', differentPhoto: 'वेगळा फोटो निवडा', buildListing: 'माझी लिस्टिंग तयार करा', whatHappensNext: 'पुढे काय होईल', profileLanguage: 'विक्रेता इंटरफेस भाषा' });
Object.assign(sellerCopy.bn, { discover: 'আবিষ্কার', explore: 'অন্বেষণ', insights: 'বাজার সংকেত', dashboard: 'বিক্রেতা ড্যাশবোর্ড', studio: 'স্টুডিও', language: 'ভাষা', sellerWorkspace: 'বিক্রেতা কর্মক্ষেত্র', dashboardTitle: 'তৈরি করুন, পরিচালনা করুন,<br />আপনার ক্রেতাদের সাথে দেখা করুন।', addProduct: '+ পণ্য যোগ করুন', closeProductForm: 'পণ্য ফর্ম বন্ধ করুন', products: 'পণ্য', orders: 'অর্ডার', buyers: 'ক্রেতা', yourShelf: 'আপনার শেলফ', incomingOrders: 'আসা অর্ডার', buyerDetails: 'ক্রেতার বিবরণ', addProductDirectly: 'সরাসরি পণ্য যোগ করুন', productTitle: 'পণ্যের নাম', category: 'বিভাগ', description: 'বিবরণ', priceInr: 'দাম (INR)', addToShelf: 'আমার শেলফে যোগ করুন', makerSpace: 'আপনার মেকার স্পেস', startOnePiece: 'একটি পণ্য দিয়ে শুরু করুন', choosePhoto: 'ছবি বেছে নিন', differentPhoto: 'অন্য ছবি বেছে নিন', buildListing: 'আমার লিস্টিং তৈরি করুন', whatHappensNext: 'এরপর কী হবে', profileLanguage: 'বিক্রেতা ইন্টারফেসের ভাষা' });
Object.assign(sellerCopy.ta, { discover: 'கண்டறிய', explore: 'ஆராய்க', insights: 'சந்தை குறிப்புகள்', dashboard: 'விற்பனையாளர் டாஷ்போர்டு', studio: 'ஸ்டுடியோ', language: 'மொழி', sellerWorkspace: 'விற்பனையாளர் பணியகம்', dashboardTitle: 'உருவாக்கி, நிர்வகித்து,<br />வாங்குபவர்களை சந்தியுங்கள்.', addProduct: '+ பொருள் சேர்க்க', closeProductForm: 'பொருள் படிவத்தை மூடு', products: 'பொருட்கள்', orders: 'ஆர்டர்கள்', buyers: 'வாங்குபவர்கள்', yourShelf: 'உங்கள் அலமாரி', incomingOrders: 'வரும் ஆர்டர்கள்', buyerDetails: 'வாங்குபவர் விவரங்கள்', addProductDirectly: 'நேரடியாக பொருள் சேர்க்க', productTitle: 'பொருள் பெயர்', category: 'வகை', description: 'விளக்கம்', priceInr: 'விலை (INR)', addToShelf: 'என் அலமாரியில் சேர்க்க', makerSpace: 'உங்கள் மேக்கர் இடம்', startOnePiece: 'ஒரு பொருளுடன் தொடங்குங்கள்', choosePhoto: 'புகைப்படம் தேர்வு', differentPhoto: 'வேறு புகைப்படம் தேர்வு', buildListing: 'என் பட்டியலை உருவாக்கு', whatHappensNext: 'அடுத்து என்ன', profileLanguage: 'விற்பனையாளர் இடைமுக மொழி' });
Object.assign(sellerCopy.te, { discover: 'కనుగొనండి', explore: 'అన్వేషించండి', insights: 'మార్కెట్ సంకేతాలు', dashboard: 'విక్రేత డ్యాష్‌బోర్డ్', studio: 'స్టూడియో', language: 'భాష', sellerWorkspace: 'విక్రేత కార్యస్థలం', dashboardTitle: 'తయారు చేసి, నిర్వహించి,<br />కొనుగోలుదారులను కలవండి.', addProduct: '+ ఉత్పత్తి జోడించండి', closeProductForm: 'ఉత్పత్తి ఫారమ్ మూసివేయండి', products: 'ఉత్పత్తులు', orders: 'ఆర్డర్లు', buyers: 'కొనుగోలుదారులు', yourShelf: 'మీ షెల్ఫ్', incomingOrders: 'వచ్చిన ఆర్డర్లు', buyerDetails: 'కొనుగోలుదారు వివరాలు', addProductDirectly: 'నేరుగా ఉత్పత్తి జోడించండి', productTitle: 'ఉత్పత్తి పేరు', category: 'వర్గం', description: 'వివరణ', priceInr: 'ధర (INR)', addToShelf: 'నా షెల్ఫ్‌కు జోడించండి', makerSpace: 'మీ మేకర్ స్పేస్', startOnePiece: 'ఒక ఉత్పత్తితో ప్రారంభించండి', choosePhoto: 'ఫోటో ఎంచుకోండి', differentPhoto: 'వేరే ఫోటో ఎంచుకోండి', buildListing: 'నా లిస్టింగ్ రూపొందించండి', whatHappensNext: 'తర్వాత ఏమి జరుగుతుంది', profileLanguage: 'విక్రేత ఇంటర్‌ఫేస్ భాష' });
Object.assign(sellerCopy.gu, { discover: 'શોધો', explore: 'અન્વેષણ', insights: 'બજાર સંકેતો', dashboard: 'વિક્રેતા ડેશબોર્ડ', studio: 'સ્ટુડિયો', language: 'ભાષા', sellerWorkspace: 'વિક્રેતા કાર્યસ્થળ', dashboardTitle: 'બનાવો, સંભાળો,<br />તમારા ખરીદદારોને મળો.', addProduct: '+ ઉત્પાદન ઉમેરો', closeProductForm: 'ઉત્પાદન ફોર્મ બંધ કરો', products: 'ઉત્પાદનો', orders: 'ઓર્ડર', buyers: 'ખરીદદારો', yourShelf: 'તમારી શેલ્ફ', incomingOrders: 'આવેલા ઓર્ડર', buyerDetails: 'ખરીદદાર વિગતો', addProductDirectly: 'સીધું ઉત્પાદન ઉમેરો', productTitle: 'ઉત્પાદનનું નામ', category: 'શ્રેણી', description: 'વર્ણન', priceInr: 'કિંમત (INR)', addToShelf: 'મારી શેલ્ફમાં ઉમેરો', makerSpace: 'તમારી મેકર જગ્યા', startOnePiece: 'એક ઉત્પાદનથી શરૂઆત કરો', choosePhoto: 'ફોટો પસંદ કરો', differentPhoto: 'બીજો ફોટો પસંદ કરો', buildListing: 'મારી લિસ્ટિંગ બનાવો', whatHappensNext: 'આગળ શું થશે', profileLanguage: 'વિક્રેતા ઇન્ટરફેસ ભાષા' });
Object.assign(sellerCopy.kn, { discover: 'ಹುಡುಕಿ', explore: 'ಅನ್ವೇಷಿಸಿ', insights: 'ಮಾರುಕಟ್ಟೆ ಸೂಚನೆಗಳು', dashboard: 'ಮಾರಾಟಗಾರ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್', studio: 'ಸ್ಟುಡಿಯೋ', language: 'ಭಾಷೆ', sellerWorkspace: 'ಮಾರಾಟಗಾರ ಕಾರ್ಯಕ್ಷೇತ್ರ', dashboardTitle: 'ತಯಾರಿಸಿ, ನಿರ್ವಹಿಸಿ,<br />ನಿಮ್ಮ ಖರೀದಿದಾರರನ್ನು ಭೇಟಿ ಮಾಡಿ.', addProduct: '+ ಉತ್ಪನ್ನ ಸೇರಿಸಿ', closeProductForm: 'ಉತ್ಪನ್ನ ಫಾರ್ಮ್ ಮುಚ್ಚಿ', products: 'ಉತ್ಪನ್ನಗಳು', orders: 'ಆರ್ಡರ್‌ಗಳು', buyers: 'ಖರೀದಿದಾರರು', yourShelf: 'ನಿಮ್ಮ ಶೆಲ್ಫ್', incomingOrders: 'ಬಂದಿರುವ ಆರ್ಡರ್‌ಗಳು', buyerDetails: 'ಖರೀದಿದಾರರ ವಿವರಗಳು', addProductDirectly: 'ನೇರವಾಗಿ ಉತ್ಪನ್ನ ಸೇರಿಸಿ', productTitle: 'ಉತ್ಪನ್ನದ ಹೆಸರು', category: 'ವರ್ಗ', description: 'ವಿವರಣೆ', priceInr: 'ಬೆಲೆ (INR)', addToShelf: 'ನನ್ನ ಶೆಲ್ಫ್‌ಗೆ ಸೇರಿಸಿ', makerSpace: 'ನಿಮ್ಮ ಮೇಕರ್ ಸ್ಥಳ', startOnePiece: 'ಒಂದು ಉತ್ಪನ್ನದಿಂದ ಪ್ರಾರಂಭಿಸಿ', choosePhoto: 'ಫೋಟೋ ಆಯ್ಕೆ', differentPhoto: 'ಬೇರೆ ಫೋಟೋ ಆಯ್ಕೆ', buildListing: 'ನನ್ನ ಲಿಸ್ಟಿಂಗ್ ರಚಿಸಿ', whatHappensNext: 'ಮುಂದೇನು', profileLanguage: 'ಮಾರಾಟಗಾರ ಇಂಟರ್ಫೇಸ್ ಭಾಷೆ' });
Object.assign(sellerCopy.ml, { discover: 'കണ്ടെത്തുക', explore: 'പര്യവേക്ഷണം', insights: 'വിപണി സൂചനകൾ', dashboard: 'വിൽപ്പനക്കാരുടെ ഡാഷ്ബോർഡ്', studio: 'സ്റ്റുഡിയോ', language: 'ഭാഷ', sellerWorkspace: 'വിൽപ്പനക്കാരുടെ പ്രവർത്തനസ്ഥലം', dashboardTitle: 'നിർമ്മിച്ച്, നിയന്ത്രിച്ച്,<br />നിങ്ങളുടെ വാങ്ങുന്നവരെ കാണുക.', addProduct: '+ ഉൽപ്പന്നം ചേർക്കുക', closeProductForm: 'ഫോം അടയ്ക്കുക', products: 'ഉൽപ്പന്നങ്ങൾ', orders: 'ഓർഡറുകൾ', buyers: 'വാങ്ങുന്നവർ', yourShelf: 'നിങ്ങളുടെ ഷെൽഫ്', incomingOrders: 'വരുന്ന ഓർഡറുകൾ', buyerDetails: 'വാങ്ങുന്നവരുടെ വിവരങ്ങൾ', addProductDirectly: 'നേരിട്ട് ഉൽപ്പന്നം ചേർക്കുക', productTitle: 'ഉൽപ്പന്നത്തിന്റെ പേര്', category: 'വിഭാഗം', description: 'വിവരണം', priceInr: 'വില (INR)', addToShelf: 'എന്റെ ഷെൽഫിൽ ചേർക്കുക', makerSpace: 'നിങ്ങളുടെ മേക്കർ സ്പേസ്', startOnePiece: 'ഒരു ഉൽപ്പന്നത്തിൽ തുടങ്ങുക', choosePhoto: 'ഫോട്ടോ തിരഞ്ഞെടുക്കുക', differentPhoto: 'മറ്റൊരു ഫോട്ടോ തിരഞ്ഞെടുക്കുക', buildListing: 'എന്റെ ലിസ്റ്റിംഗ് തയ്യാറാക്കുക', whatHappensNext: 'അടുത്തത് എന്ത്', profileLanguage: 'വിൽപ്പനക്കാരുടെ ഇന്റർഫേസ് ഭാഷ' });
Object.assign(sellerCopy.pa, { discover: 'ਖੋਜੋ', explore: 'ਪੜਚੋਲ', insights: 'ਬਾਜ਼ਾਰ ਸੰਕੇਤ', dashboard: 'ਵਿਕਰੇਤਾ ਡੈਸ਼ਬੋਰਡ', studio: 'ਸਟੂਡੀਓ', language: 'ਭਾਸ਼ਾ', sellerWorkspace: 'ਵਿਕਰੇਤਾ ਕਾਰਜਸਥਾਨ', dashboardTitle: 'ਬਣਾਓ, ਸੰਭਾਲੋ,<br />ਆਪਣੇ ਖਰੀਦਦਾਰਾਂ ਨੂੰ ਮਿਲੋ।', addProduct: '+ ਉਤਪਾਦ ਜੋੜੋ', closeProductForm: 'ਉਤਪਾਦ ਫਾਰਮ ਬੰਦ ਕਰੋ', products: 'ਉਤਪਾਦ', orders: 'ਆਰਡਰ', buyers: 'ਖਰੀਦਦਾਰ', yourShelf: 'ਤੁਹਾਡੀ ਸ਼ੈਲਫ', incomingOrders: 'ਆਉਣ ਵਾਲੇ ਆਰਡਰ', buyerDetails: 'ਖਰੀਦਦਾਰ ਵੇਰਵੇ', addProductDirectly: 'ਸਿੱਧਾ ਉਤਪਾਦ ਜੋੜੋ', productTitle: 'ਉਤਪਾਦ ਦਾ ਨਾਮ', category: 'ਸ਼੍ਰੇਣੀ', description: 'ਵੇਰਵਾ', priceInr: 'ਕੀਮਤ (INR)', addToShelf: 'ਮੇਰੀ ਸ਼ੈਲਫ ਵਿੱਚ ਜੋੜੋ', makerSpace: 'ਤੁਹਾਡੀ ਮੇਕਰ ਥਾਂ', startOnePiece: 'ਇੱਕ ਉਤਪਾਦ ਨਾਲ ਸ਼ੁਰੂ ਕਰੋ', choosePhoto: 'ਫੋਟੋ ਚੁਣੋ', differentPhoto: 'ਵੱਖਰੀ ਫੋਟੋ ਚੁਣੋ', buildListing: 'ਮੇਰੀ ਲਿਸਟਿੰਗ ਬਣਾਓ', whatHappensNext: 'ਅੱਗੇ ਕੀ ਹੋਵੇਗਾ', profileLanguage: 'ਵਿਕਰੇਤਾ ਇੰਟਰਫੇਸ ਭਾਸ਼ਾ' });
Object.assign(sellerCopy.or, { discover: 'ଆବିଷ୍କାର', explore: 'ଅନୁସନ୍ଧାନ', insights: 'ବଜାର ସଙ୍କେତ', dashboard: 'ବିକ୍ରେତା ଡ୍ୟାସବୋର୍ଡ', studio: 'ଷ୍ଟୁଡିଓ', language: 'ଭାଷା', sellerWorkspace: 'ବିକ୍ରେତା କାର୍ଯ୍ୟସ୍ଥଳ', dashboardTitle: 'ତିଆରି କରନ୍ତୁ, ପରିଚାଳନା କରନ୍ତୁ,<br />ଆପଣଙ୍କ ଗ୍ରାହକଙ୍କୁ ଭେଟନ୍ତୁ।', addProduct: '+ ଉତ୍ପାଦ ଯୋଡନ୍ତୁ', closeProductForm: 'ଫର୍ମ ବନ୍ଦ କରନ୍ତୁ', products: 'ଉତ୍ପାଦ', orders: 'ଅର୍ଡର', buyers: 'କ୍ରେତା', yourShelf: 'ଆପଣଙ୍କ ଶେଲ୍ଫ', incomingOrders: 'ଆସୁଥିବା ଅର୍ଡର', buyerDetails: 'କ୍ରେତା ବିବରଣୀ', addProductDirectly: 'ସିଧାସଳଖ ଉତ୍ପାଦ ଯୋଡନ୍ତୁ', productTitle: 'ଉତ୍ପାଦ ନାମ', category: 'ବର୍ଗ', description: 'ବିବରଣୀ', priceInr: 'ମୂଲ୍ୟ (INR)', addToShelf: 'ମୋ ଶେଲ୍ଫରେ ଯୋଡନ୍ତୁ', makerSpace: 'ଆପଣଙ୍କ ମେକର ସ୍ଥାନ', startOnePiece: 'ଗୋଟିଏ ଉତ୍ପାଦରୁ ଆରମ୍ଭ କରନ୍ତୁ', choosePhoto: 'ଫଟୋ ବାଛନ୍ତୁ', differentPhoto: 'ଅନ୍ୟ ଫଟୋ ବାଛନ୍ତୁ', buildListing: 'ମୋ ଲିଷ୍ଟିଂ ତିଆରି କରନ୍ତୁ', whatHappensNext: 'ପରେ କଣ ହେବ', profileLanguage: 'ବିକ୍ରେତା ଇଣ୍ଟରଫେସ ଭାଷା' });
Object.assign(sellerCopy.as, { discover: 'আৱিষ্কাৰ', explore: 'অন্বেষণ', insights: 'বজাৰৰ সংকেত', dashboard: 'বিক্ৰেতা ডেশ্বব’ৰ্ড', studio: 'ষ্টুডিঅ’', language: 'ভাষা', sellerWorkspace: 'বিক্ৰেতাৰ কৰ্মক্ষেত্ৰ', dashboardTitle: 'বনাওক, পৰিচালনা কৰক,<br />ক্ৰেতাসকলক লগ পাওক।', addProduct: '+ সামগ্ৰী যোগ কৰক', closeProductForm: 'ফৰ্ম বন্ধ কৰক', products: 'সামগ্ৰী', orders: 'অৰ্ডাৰ', buyers: 'ক্ৰেতা', yourShelf: 'আপোনাৰ শেল্ফ', incomingOrders: 'অহা অৰ্ডাৰ', buyerDetails: 'ক্ৰেতাৰ বিৱৰণ', addProductDirectly: 'সামগ্ৰী পোনপটীয়াকৈ যোগ কৰক', productTitle: 'সামগ্ৰীৰ নাম', category: 'শ্ৰেণী', description: 'বিৱৰণ', priceInr: 'মূল্য (INR)', addToShelf: 'মোৰ শেল্ফত যোগ কৰক', makerSpace: 'আপোনাৰ মেকাৰ স্থান', startOnePiece: 'এটা সামগ্ৰীৰে আৰম্ভ কৰক', choosePhoto: 'ফটো বাছক', differentPhoto: 'বেলেগ ফটো বাছক', buildListing: 'মোৰ লিষ্টিং তৈয়াৰ কৰক', whatHappensNext: 'ইয়াৰ পিছত কি', profileLanguage: 'বিক্ৰেতা ইণ্টাৰফেচৰ ভাষা' });

const commonCopy = {
  en: {
    language: 'Language', chooseLanguage: 'Choose the language for your workspace.', interfaceLanguage: 'Website language', discover: 'Discover', explore: 'Explore', insights: 'Market signals', dashboard: 'Seller dashboard', studio: 'Studio', adminPortal: 'Admin portal', signIn: 'Sign in', signOut: 'Sign out', buyer: 'Buyer', seller: 'Seller', admin: 'Admin', humanMarketplace: 'A more human marketplace', madeByHand: 'Made by hand.', foundWithPurpose: 'Found with purpose.', findMeaningful: 'Find something meaningful', makeThings: 'I make things', freshWorkshop: 'Fresh from the workshop', piecesPulse: 'Pieces with a pulse', seeAllPieces: 'See all pieces', thisWeeksSignal: "This week's signal", exploreSignals: 'Explore market signals', forMakers: 'For makers', openStudio: 'Open your studio', choosePath: 'Choose your path', shoppingAs: 'Shopping as', openCart: 'Open cart', sellerWorkspace: 'Seller workspace', openDashboard: 'Open dashboard', openShelf: 'The open shelf', findStory: 'Find things with a story.', search: 'Search', piecesExplore: 'pieces to explore', noPieces: 'No pieces match that search yet.', continueBrowsing: 'Continue browsing', orderSummary: 'Order summary', items: 'Items', subtotal: 'Subtotal', shipping: 'Shipping', total: 'Total', placeOrder: 'Place order', browseMarketplace: 'Explore the marketplace', yourOrders: 'Your order trail', noOrders: 'No orders yet.', trackJourney: 'Track the maker-to-door journey in one place.', personalDetails: 'Personal details', editProfile: 'Edit profile', accountDetailsReadOnly: 'Your account details are read-only until you choose to edit them.', adminOperations: 'KALAA operations', wholeMarketplace: 'See the whole marketplace clearly.', fullVisibility: 'Full platform visibility and management for buyers, sellers, products, and orders.', registeredAccounts: 'registered accounts', makerAccounts: 'maker accounts', cataloguedItems: 'catalogued items', prototypeTotal: 'prototype total', peopleDirectory: 'People directory', allBuyersSellers: 'All buyers and sellers', viewFullDetails: 'View full details, change account roles, or remove an account.', inventory: 'Inventory', allProducts: 'All products', removeListings: 'Remove listings that should no longer appear on the marketplace.', platformActivity: 'Platform activity', updateAnyOrder: 'Update any order status from the admin portal.', adminOnlyView: 'Admin-only view', changeRole: 'Change role', removeAccount: 'Remove account'
  },
  hi: {
    language: 'भाषा', chooseLanguage: 'अपने कार्यक्षेत्र की भाषा चुनें।', interfaceLanguage: 'वेबसाइट की भाषा', discover: 'खोजें', explore: 'अन्वेषण', insights: 'बाज़ार संकेत', dashboard: 'विक्रेता डैशबोर्ड', studio: 'स्टूडियो', adminPortal: 'एडमिन पोर्टल', signIn: 'साइन इन', signOut: 'साइन आउट', buyer: 'खरीदार', seller: 'विक्रेता', admin: 'एडमिन', humanMarketplace: 'एक अधिक मानवीय बाज़ार', madeByHand: 'हाथों से बना।', foundWithPurpose: 'उद्देश्य के साथ खोजें।', findMeaningful: 'कुछ खास खोजें', makeThings: 'मैं चीज़ें बनाता हूँ', freshWorkshop: 'वर्कशॉप से ताज़ा', piecesPulse: 'कहानी वाली चीज़ें', seeAllPieces: 'सभी चीज़ें देखें', thisWeeksSignal: 'इस सप्ताह का संकेत', exploreSignals: 'बाज़ार संकेत देखें', forMakers: 'कारीगरों के लिए', openStudio: 'अपना स्टूडियो खोलें', choosePath: 'अपना रास्ता चुनें', shoppingAs: 'खरीदारी कर रहे हैं', openCart: 'कार्ट खोलें', sellerWorkspace: 'विक्रेता कार्यक्षेत्र', openDashboard: 'डैशबोर्ड खोलें', openShelf: 'खुली शेल्फ', findStory: 'कहानी वाली चीज़ें खोजें।', search: 'खोजें', piecesExplore: 'चीज़ें देखने के लिए', noPieces: 'इस खोज से कोई चीज़ नहीं मिली।', continueBrowsing: 'ब्राउज़ करना जारी रखें', orderSummary: 'ऑर्डर सारांश', items: 'चीज़ें', subtotal: 'उप-योग', shipping: 'शिपिंग', total: 'कुल', placeOrder: 'ऑर्डर दें', browseMarketplace: 'मार्केटप्लेस देखें', yourOrders: 'आपके ऑर्डर की यात्रा', noOrders: 'अभी कोई ऑर्डर नहीं।', trackJourney: 'मेकर से घर तक की यात्रा एक जगह देखें।', personalDetails: 'व्यक्तिगत विवरण', editProfile: 'प्रोफ़ाइल संपादित करें', accountDetailsReadOnly: 'आपके खाते का विवरण तब तक केवल पढ़ने योग्य है जब तक आप संपादित करना न चुनें।', adminOperations: 'कला हाट संचालन', wholeMarketplace: 'पूरे मार्केटप्लेस को साफ़ तौर पर देखें।', fullVisibility: 'खरीदारों, विक्रेताओं, उत्पादों और ऑर्डर का पूरा नियंत्रण।', registeredAccounts: 'पंजीकृत खाते', makerAccounts: 'कारीगर खाते', cataloguedItems: 'कैटलॉग की गई चीज़ें', prototypeTotal: 'प्रोटोटाइप कुल', peopleDirectory: 'लोगों की सूची', allBuyersSellers: 'सभी खरीदार और विक्रेता', viewFullDetails: 'पूरा विवरण देखें, भूमिकाएँ बदलें या खाता हटाएँ।', inventory: 'इन्वेंटरी', allProducts: 'सभी उत्पाद', removeListings: 'जो लिस्टिंग नहीं दिखनी चाहिए उन्हें हटाएँ।', platformActivity: 'प्लेटफ़ॉर्म गतिविधि', updateAnyOrder: 'एडमिन पोर्टल से किसी भी ऑर्डर की स्थिति बदलें।', adminOnlyView: 'केवल एडमिन दृश्य', changeRole: 'भूमिका बदलें', removeAccount: 'खाता हटाएँ'
  }
};

const commonLanguageLabels = {
  mr: { language: 'भाषा', chooseLanguage: 'तुमच्या कार्यक्षेत्रासाठी भाषा निवडा.', interfaceLanguage: 'वेबसाइटची भाषा', discover: 'शोधा', explore: 'अन्वेषण', insights: 'बाजार संकेत', dashboard: 'विक्रेता डॅशबोर्ड', studio: 'स्टुडिओ', adminPortal: 'अॅडमिन पोर्टल', signIn: 'साइन इन', signOut: 'साइन आउट', buyer: 'खरेदीदार', seller: 'विक्रेता', admin: 'अॅडमिन', findMeaningful: 'अर्थपूर्ण वस्तू शोधा', makeThings: 'मी वस्तू बनवतो', seeAllPieces: 'सर्व वस्तू पहा', search: 'शोधा', continueBrowsing: 'ब्राउझिंग सुरू ठेवा', placeOrder: 'ऑर्डर द्या', personalDetails: 'वैयक्तिक तपशील', editProfile: 'प्रोफाइल संपादित करा', allBuyersSellers: 'सर्व खरेदीदार आणि विक्रेते', allProducts: 'सर्व उत्पादने', inventory: 'साठा', removeAccount: 'खाते काढा' },
  bn: { language: 'ভাষা', chooseLanguage: 'আপনার কর্মক্ষেত্রের ভাষা বেছে নিন।', interfaceLanguage: 'ওয়েবসাইটের ভাষা', discover: 'আবিষ্কার', explore: 'অন্বেষণ', insights: 'বাজার সংকেত', dashboard: 'বিক্রেতা ড্যাশবোর্ড', studio: 'স্টুডিও', adminPortal: 'অ্যাডমিন পোর্টাল', signIn: 'সাইন ইন', signOut: 'সাইন আউট', buyer: 'ক্রেতা', seller: 'বিক্রেতা', admin: 'অ্যাডমিন', findMeaningful: 'অর্থপূর্ণ জিনিস খুঁজুন', makeThings: 'আমি জিনিস তৈরি করি', seeAllPieces: 'সব জিনিস দেখুন', search: 'অনুসন্ধান', continueBrowsing: 'ব্রাউজ করা চালিয়ে যান', placeOrder: 'অর্ডার করুন', personalDetails: 'ব্যক্তিগত বিবরণ', editProfile: 'প্রোফাইল সম্পাদনা', allBuyersSellers: 'সব ক্রেতা ও বিক্রেতা', allProducts: 'সব পণ্য', inventory: 'ইনভেন্টরি', removeAccount: 'অ্যাকাউন্ট সরান' },
  ta: { language: 'மொழி', chooseLanguage: 'உங்கள் பணியக மொழியைத் தேர்ந்தெடுக்கவும்.', interfaceLanguage: 'வலைத்தள மொழி', discover: 'கண்டறிய', explore: 'ஆராய்க', insights: 'சந்தை குறிப்புகள்', dashboard: 'விற்பனையாளர் டாஷ்போர்டு', studio: 'ஸ்டுடியோ', adminPortal: 'நிர்வாக போர்டல்', signIn: 'உள்நுழைக', signOut: 'வெளியேறு', buyer: 'வாங்குபவர்', seller: 'விற்பனையாளர்', admin: 'நிர்வாகி', findMeaningful: 'அர்த்தமுள்ள பொருளைக் கண்டறியுங்கள்', makeThings: 'நான் பொருட்களை உருவாக்குகிறேன்', seeAllPieces: 'அனைத்தையும் காண்க', search: 'தேடல்', continueBrowsing: 'தொடர்ந்து உலாவுக', placeOrder: 'ஆர்டர் செய்யுங்கள்', personalDetails: 'தனிப்பட்ட விவரங்கள்', editProfile: 'சுயவிவரத்தைத் திருத்து', allBuyersSellers: 'அனைத்து வாங்குபவர்கள் மற்றும் விற்பனையாளர்கள்', allProducts: 'அனைத்து பொருட்கள்', inventory: 'சரக்கு', removeAccount: 'கணக்கை அகற்று' },
  te: { language: 'భాష', chooseLanguage: 'మీ కార్యస్థల భాషను ఎంచుకోండి.', interfaceLanguage: 'వెబ్‌సైట్ భాష', discover: 'కనుగొనండి', explore: 'అన్వేషించండి', insights: 'మార్కెట్ సంకేతాలు', dashboard: 'విక్రేత డ్యాష్‌బోర్డ్', studio: 'స్టూడియో', adminPortal: 'అడ్మిన్ పోర్టల్', signIn: 'సైన్ ఇన్', signOut: 'సైన్ అవుట్', buyer: 'కొనుగోలుదారు', seller: 'విక్రేత', admin: 'అడ్మిన్', findMeaningful: 'అర్థవంతమైనదాన్ని కనుగొనండి', makeThings: 'నేను వస్తువులు తయారు చేస్తాను', seeAllPieces: 'అన్నీ చూడండి', search: 'వెతకండి', continueBrowsing: 'బ్రౌజింగ్ కొనసాగించండి', placeOrder: 'ఆర్డర్ చేయండి', personalDetails: 'వ్యక్తిగత వివరాలు', editProfile: 'ప్రొఫైల్‌ను మార్చండి', allBuyersSellers: 'అన్ని కొనుగోలుదారులు మరియు విక్రేతలు', allProducts: 'అన్ని ఉత్పత్తులు', inventory: 'ఇన్వెంటరీ', removeAccount: 'ఖాతాను తొలగించండి' },
  gu: { language: 'ભાષા', chooseLanguage: 'તમારા કાર્યક્ષેત્ર માટે ભાષા પસંદ કરો.', interfaceLanguage: 'વેબસાઇટની ભાષા', discover: 'શોધો', explore: 'અન્વેષણ', insights: 'બજાર સંકેતો', dashboard: 'વિક્રેતા ડેશબોર્ડ', studio: 'સ્ટુડિયો', adminPortal: 'એડમિન પોર્ટલ', signIn: 'સાઇન ઇન', signOut: 'સાઇન આઉટ', buyer: 'ખરીદદાર', seller: 'વિક્રેતા', admin: 'એડમિન', findMeaningful: 'અર્થપૂર્ણ વસ્તુ શોધો', makeThings: 'હું વસ્તુઓ બનાવું છું', seeAllPieces: 'બધી વસ્તુઓ જુઓ', search: 'શોધો', continueBrowsing: 'બ્રાઉઝ કરવાનું ચાલુ રાખો', placeOrder: 'ઓર્ડર આપો', personalDetails: 'વ્યક્તિગત વિગતો', editProfile: 'પ્રોફાઇલ સંપાદિત કરો', allBuyersSellers: 'બધા ખરીદદારો અને વિક્રેતાઓ', allProducts: 'બધા ઉત્પાદનો', inventory: 'ઇન્વેન્ટરી', removeAccount: 'ખાતું દૂર કરો' },
  kn: { language: 'ಭಾಷೆ', chooseLanguage: 'ನಿಮ್ಮ ಕಾರ್ಯಕ್ಷೇತ್ರದ ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ.', interfaceLanguage: 'ವೆಬ್‌ಸೈಟ್ ಭಾಷೆ', discover: 'ಹುಡುಕಿ', explore: 'ಅನ್ವೇಷಿಸಿ', insights: 'ಮಾರುಕಟ್ಟೆ ಸೂಚನೆಗಳು', dashboard: 'ಮಾರಾಟಗಾರ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್', studio: 'ಸ್ಟುಡಿಯೋ', adminPortal: 'ನಿರ್ವಾಹಕ ಪೋರ್ಟಲ್', signIn: 'ಸೈನ್ ಇನ್', signOut: 'ಸೈನ್ ಔಟ್', buyer: 'ಖರೀದಿದಾರ', seller: 'ಮಾರಾಟಗಾರ', admin: 'ನಿರ್ವಾಹಕ', findMeaningful: 'ಅರ್ಥಪೂರ್ಣವಾದುದನ್ನು ಹುಡುಕಿ', makeThings: 'ನಾನು ವಸ್ತುಗಳನ್ನು ತಯಾರಿಸುತ್ತೇನೆ', seeAllPieces: 'ಎಲ್ಲವನ್ನೂ ನೋಡಿ', search: 'ಹುಡುಕಿ', continueBrowsing: 'ಬ್ರೌಸಿಂಗ್ ಮುಂದುವರಿಸಿ', placeOrder: 'ಆರ್ಡರ್ ಮಾಡಿ', personalDetails: 'ವೈಯಕ್ತಿಕ ವಿವರಗಳು', editProfile: 'ಪ್ರೊಫೈಲ್ ಸಂಪಾದಿಸಿ', allBuyersSellers: 'ಎಲ್ಲಾ ಖರೀದಿದಾರರು ಮತ್ತು ಮಾರಾಟಗಾರರು', allProducts: 'ಎಲ್ಲಾ ಉತ್ಪನ್ನಗಳು', inventory: 'ದಾಸ್ತಾನು', removeAccount: 'ಖಾತೆ ತೆಗೆದುಹಾಕಿ' },
  ml: { language: 'ഭാഷ', chooseLanguage: 'നിങ്ങളുടെ പ്രവർത്തനസ്ഥലത്തിന്റെ ഭാഷ തിരഞ്ഞെടുക്കുക.', interfaceLanguage: 'വെബ്‌സൈറ്റ് ഭാഷ', discover: 'കണ്ടെത്തുക', explore: 'പര്യവേക്ഷണം', insights: 'വിപണി സൂചനകൾ', dashboard: 'വിൽപ്പനക്കാരുടെ ഡാഷ്ബോർഡ്', studio: 'സ്റ്റുഡിയോ', adminPortal: 'അഡ്മിൻ പോർട്ടൽ', signIn: 'സൈൻ ഇൻ', signOut: 'സൈൻ ഔട്ട്', buyer: 'വാങ്ങുന്നയാൾ', seller: 'വിൽപ്പനക്കാരൻ', admin: 'അഡ്മിൻ', findMeaningful: 'അർത്ഥവത്തായ ഒന്നുകണ്ടെത്തുക', makeThings: 'ഞാൻ വസ്തുക്കൾ നിർമ്മിക്കുന്നു', seeAllPieces: 'എല്ലാം കാണുക', search: 'തിരയുക', continueBrowsing: 'ബ്രൗസിംഗ് തുടരുക', placeOrder: 'ഓർഡർ നൽകുക', personalDetails: 'വ്യക്തിഗത വിവരങ്ങൾ', editProfile: 'പ്രൊഫൈൽ തിരുത്തുക', allBuyersSellers: 'എല്ലാ വാങ്ങുന്നവരും വിൽപ്പനക്കാരും', allProducts: 'എല്ലാ ഉൽപ്പന്നങ്ങളും', inventory: 'ഇൻവെന്ററി', removeAccount: 'അക്കൗണ്ട് നീക്കംചെയ്യുക' },
  pa: { language: 'ਭਾਸ਼ਾ', chooseLanguage: 'ਆਪਣੇ ਕਾਰਜ-ਸਥਾਨ ਦੀ ਭਾਸ਼ਾ ਚੁਣੋ।', interfaceLanguage: 'ਵੈੱਬਸਾਈਟ ਦੀ ਭਾਸ਼ਾ', discover: 'ਖੋਜੋ', explore: 'ਪੜਚੋਲ', insights: 'ਬਾਜ਼ਾਰ ਸੰਕੇਤ', dashboard: 'ਵਿਕਰੇਤਾ ਡੈਸ਼ਬੋਰਡ', studio: 'ਸਟੂਡੀਓ', adminPortal: 'ਐਡਮਿਨ ਪੋਰਟਲ', signIn: 'ਸਾਈਨ ਇਨ', signOut: 'ਸਾਈਨ ਆਊਟ', buyer: 'ਖਰੀਦਦਾਰ', seller: 'ਵਿਕਰੇਤਾ', admin: 'ਐਡਮਿਨ', findMeaningful: 'ਅਰਥਪੂਰਨ ਚੀਜ਼ ਲੱਭੋ', makeThings: 'ਮੈਂ ਚੀਜ਼ਾਂ ਬਣਾਉਂਦਾ ਹਾਂ', seeAllPieces: 'ਸਾਰੀਆਂ ਚੀਜ਼ਾਂ ਵੇਖੋ', search: 'ਖੋਜੋ', continueBrowsing: 'ਬ੍ਰਾਊਜ਼ ਕਰਨਾ ਜਾਰੀ ਰੱਖੋ', placeOrder: 'ਆਰਡਰ ਕਰੋ', personalDetails: 'ਨਿੱਜੀ ਵੇਰਵੇ', editProfile: 'ਪ੍ਰੋਫਾਈਲ ਸੋਧੋ', allBuyersSellers: 'ਸਾਰੇ ਖਰੀਦਦਾਰ ਅਤੇ ਵਿਕਰੇਤਾ', allProducts: 'ਸਾਰੇ ਉਤਪਾਦ', inventory: 'ਇਨਵੈਂਟਰੀ', removeAccount: 'ਖਾਤਾ ਹਟਾਓ' },
  or: { language: 'ଭାଷା', chooseLanguage: 'ଆପଣଙ୍କ କାର୍ଯ୍ୟସ୍ଥଳର ଭାଷା ବାଛନ୍ତୁ।', interfaceLanguage: 'ୱେବସାଇଟ ଭାଷା', discover: 'ଆବିଷ୍କାର', explore: 'ଅନୁସନ୍ଧାନ', insights: 'ବଜାର ସଙ୍କେତ', dashboard: 'ବିକ୍ରେତା ଡ୍ୟାସବୋର୍ଡ', studio: 'ଷ୍ଟୁଡିଓ', adminPortal: 'ଆଡମିନ ପୋର୍ଟାଲ', signIn: 'ସାଇନ ଇନ', signOut: 'ସାଇନ ଆଉଟ', buyer: 'କ୍ରେତା', seller: 'ବିକ୍ରେତା', admin: 'ଆଡମିନ', findMeaningful: 'ଅର୍ଥପୂର୍ଣ୍ଣ ଜିନିଷ ଖୋଜନ୍ତୁ', makeThings: 'ମୁଁ ଜିନିଷ ତିଆରି କରେ', seeAllPieces: 'ସବୁ ଦେଖନ୍ତୁ', search: 'ଖୋଜନ୍ତୁ', continueBrowsing: 'ବ୍ରାଉଜିଂ ଜାରି ରଖନ୍ତୁ', placeOrder: 'ଅର୍ଡର କରନ୍ତୁ', personalDetails: 'ବ୍ୟକ୍ତିଗତ ବିବରଣୀ', editProfile: 'ପ୍ରୋଫାଇଲ ସମ୍ପାଦନା', allBuyersSellers: 'ସମସ୍ତ କ୍ରେତା ଓ ବିକ୍ରେତା', allProducts: 'ସମସ୍ତ ଉତ୍ପାଦ', inventory: 'ଇନଭେଣ୍ଟୋରୀ', removeAccount: 'ଖାତା ହଟାନ୍ତୁ' },
  as: { language: 'ভাষা', chooseLanguage: 'আপোনাৰ কৰ্মক্ষেত্ৰৰ ভাষা বাছক।', interfaceLanguage: 'ৱেবছাইটৰ ভাষা', discover: 'আৱিষ্কাৰ', explore: 'অন্বেষণ', insights: 'বজাৰৰ সংকেত', dashboard: 'বিক্ৰেতা ডেশ্বব’ৰ্ড', studio: 'ষ্টুডিঅ’', adminPortal: 'এডমিন পৰ্টেল', signIn: 'ছাইন ইন', signOut: 'ছাইন আউট', buyer: 'ক্ৰেতা', seller: 'বিক্ৰেতা', admin: 'এডমিন', findMeaningful: 'অৰ্থপূৰ্ণ বস্তু বিচাৰক', makeThings: 'মই বস্তু বনাওঁ', seeAllPieces: 'সকলো চাওক', search: 'বিচাৰক', continueBrowsing: 'ব্ৰাউজিং চলাই যাওক', placeOrder: 'অৰ্ডাৰ দিয়ক', personalDetails: 'ব্যক্তিগত বিৱৰণ', editProfile: 'প্ৰফাইল সম্পাদনা', allBuyersSellers: 'সকলো ক্ৰেতা আৰু বিক্ৰেতা', allProducts: 'সকলো সামগ্ৰী', inventory: 'ইনভেণ্টৰী', removeAccount: 'একাউণ্ট আঁতৰাওক' }
};

Object.entries(commonLanguageLabels).forEach(([code, labels]) => { commonCopy[code] = { ...commonCopy.en, ...labels }; });

// Shared marketplace copy for languages that are also available in the picker.
// Keeping this block separate from the role copy prevents page text from silently
// falling back to English when a buyer opens a non-English route.
Object.assign(commonCopy.ta, {
  humanMarketplace: 'மனிதநேயமான சந்தை', madeByHand: 'கைகளால் உருவாக்கப்பட்டது.', foundWithPurpose: 'நோக்கத்துடன் கண்டறியப்பட்டது.', freshWorkshop: 'பணிமனையிலிருந்து புதிதாக', piecesPulse: 'உயிருள்ள படைப்புகள்', seeAllPieces: 'அனைத்து பொருட்களையும் காண்க', thisWeeksSignal: 'இந்த வாரத்தின் குறிப்பு', exploreSignals: 'சந்தை குறிப்புகளை ஆராய்க', forMakers: 'உருவாக்குபவர்களுக்கு', openStudio: 'உங்கள் ஸ்டுடியோவைத் திறக்கவும்', choosePath: 'உங்கள் பாதையைத் தேர்ந்தெடுக்கவும்', shoppingAs: 'வாங்குவது', openCart: 'வண்டியைத் திறக்கவும்', sellerWorkspace: 'விற்பனையாளர் பணியகம்', openDashboard: 'டாஷ்போர்டைத் திறக்கவும்', openShelf: 'திறந்த அலமாரி', findStory: 'கதை கொண்ட பொருட்களைக் கண்டறியுங்கள்.', search: 'தேடுங்கள்', piecesExplore: 'ஆராய வேண்டிய பொருட்கள்', noPieces: 'இந்தத் தேடலுக்கு பொருட்கள் இல்லை.', continueBrowsing: 'தொடர்ந்து உலாவுக', orderSummary: 'ஆர்டர் சுருக்கம்', items: 'பொருட்கள்', subtotal: 'கூட்டுத்தொகை', shipping: 'விநியோகம்', total: 'மொத்தம்', placeOrder: 'ஆர்டர் செய்யுங்கள்', browseMarketplace: 'சந்தையைப் பாருங்கள்', yourOrders: 'உங்கள் ஆர்டர் பயணம்', noOrders: 'இன்னும் ஆர்டர்கள் இல்லை.', trackJourney: 'உருவாக்குபவரிடமிருந்து உங்கள் வீடு வரை பயணத்தை ஒரே இடத்தில் பாருங்கள்.', personalDetails: 'தனிப்பட்ட விவரங்கள்', editProfile: 'சுயவிவரத்தைத் திருத்து', accountDetailsReadOnly: 'நீங்கள் திருத்தும் வரை உங்கள் கணக்கு விவரங்கள் வாசிக்க மட்டுமே.', adminOperations: 'கலா ஹாட் செயல்பாடுகள்', wholeMarketplace: 'முழு சந்தையையும் தெளிவாகப் பாருங்கள்.', fullVisibility: 'வாங்குபவர்கள், விற்பனையாளர்கள், பொருட்கள் மற்றும் ஆர்டர்களை நிர்வகிக்கவும்.', registeredAccounts: 'பதிவுசெய்யப்பட்ட கணக்குகள்', makerAccounts: 'உருவாக்குபவர் கணக்குகள்', cataloguedItems: 'பட்டியலிடப்பட்ட பொருட்கள்', prototypeTotal: 'முன்மாதிரி மொத்தம்', peopleDirectory: 'மக்கள் பட்டியல்', allBuyersSellers: 'அனைத்து வாங்குபவர்கள் மற்றும் விற்பனையாளர்கள்', viewFullDetails: 'முழு விவரங்களைப் பார்த்து, பாத்திரங்களை மாற்றவும் அல்லது கணக்கை நீக்கவும்.', inventory: 'சரக்கு', allProducts: 'அனைத்து பொருட்கள்', removeListings: 'சந்தையில் காட்ட வேண்டாத பட்டியல்களை நீக்கவும்.', platformActivity: 'தள செயல்பாடு', updateAnyOrder: 'நிர்வாக போர்டலில் இருந்து ஆர்டர் நிலையை மாற்றவும்.', adminOnlyView: 'நிர்வாகிக்கு மட்டும்', changeRole: 'பாத்திரத்தை மாற்று', removeAccount: 'கணக்கை அகற்று'
});
Object.assign(commonCopy.te, {
  humanMarketplace: 'మరింత మానవీయ మార్కెట్', madeByHand: 'చేతితో తయారు చేయబడింది.', foundWithPurpose: 'ఉద్దేశంతో కనుగొనబడింది.', freshWorkshop: 'వర్క్‌షాప్ నుండి తాజా', piecesPulse: 'ప్రాణమున్న వస్తువులు', seeAllPieces: 'అన్ని వస్తువులు చూడండి', thisWeeksSignal: 'ఈ వారం సంకేతం', exploreSignals: 'మార్కెట్ సంకేతాలను అన్వేషించండి', forMakers: 'తయారీదారుల కోసం', openStudio: 'మీ స్టూడియోను తెరవండి', choosePath: 'మీ మార్గాన్ని ఎంచుకోండి', shoppingAs: 'కొనుగోలు చేస్తున్నారు', openCart: 'కార్ట్ తెరవండి', sellerWorkspace: 'విక్రేత కార్యస్థలం', openDashboard: 'డ్యాష్‌బోర్డ్ తెరవండి', openShelf: 'తెరిచిన షెల్ఫ్', findStory: 'కథ ఉన్న వస్తువులను కనుగొనండి.', search: 'వెతకండి', piecesExplore: 'అన్వేషించాల్సిన వస్తువులు', noPieces: 'ఈ శోధనకు సరిపోలిన వస్తువులు లేవు.', continueBrowsing: 'బ్రౌజింగ్ కొనసాగించండి', orderSummary: 'ఆర్డర్ సారాంశం', items: 'వస్తువులు', subtotal: 'ఉప మొత్తం', shipping: 'షిప్పింగ్', total: 'మొత్తం', placeOrder: 'ఆర్డర్ చేయండి', browseMarketplace: 'మార్కెట్‌ను చూడండి', yourOrders: 'మీ ఆర్డర్ ప్రయాణం', noOrders: 'ఇంకా ఆర్డర్లు లేవు.', trackJourney: 'తయారీదారు నుండి మీ ఇంటి వరకు ప్రయాణాన్ని ఒకేచోట చూడండి.', personalDetails: 'వ్యక్తిగత వివరాలు', editProfile: 'ప్రొఫైల్‌ను సవరించండి', accountDetailsReadOnly: 'మీరు సవరించే వరకు మీ ఖాతా వివరాలు చదవడానికి మాత్రమే ఉంటాయి.', adminOperations: 'కళా హాట్ కార్యకలాపాలు', wholeMarketplace: 'మొత్తం మార్కెట్‌ను స్పష్టంగా చూడండి.', fullVisibility: 'కొనుగోలుదారులు, విక్రేతలు, వస్తువులు మరియు ఆర్డర్లను నిర్వహించండి.', registeredAccounts: 'నమోదైన ఖాతాలు', makerAccounts: 'తయారీదారు ఖాతాలు', cataloguedItems: 'కేటలాగ్ చేసిన వస్తువులు', prototypeTotal: 'ప్రోటోటైప్ మొత్తం', peopleDirectory: 'వ్యక్తుల జాబితా', allBuyersSellers: 'అన్ని కొనుగోలుదారులు మరియు విక్రేతలు', viewFullDetails: 'పూర్తి వివరాలను చూసి పాత్రలు మార్చండి లేదా ఖాతాను తొలగించండి.', inventory: 'ఇన్వెంటరీ', allProducts: 'అన్ని ఉత్పత్తులు', removeListings: 'మార్కెట్‌లో కనిపించకూడని జాబితాలను తొలగించండి.', platformActivity: 'ప్లాట్‌ఫారమ్ కార్యకలాపం', updateAnyOrder: 'అడ్మిన్ పోర్టల్ నుండి ఆర్డర్ స్థితిని మార్చండి.', adminOnlyView: 'అడ్మిన్‌కు మాత్రమే', changeRole: 'పాత్రను మార్చండి', removeAccount: 'ఖాతాను తొలగించండి'
});
Object.entries(commonCopy).forEach(([, copy]) => {
  copy.myAccount ||= 'My Account';
  copy.cart ||= 'Cart';
  copy.orders ||= 'Orders';
});
Object.assign(commonCopy.hi, { myAccount: 'मेरा खाता', cart: 'कार्ट', orders: 'ऑर्डर' });
Object.assign(commonCopy.ta, { myAccount: 'என் கணக்கு', cart: 'வண்டி', orders: 'ஆர்டர்கள்' });
Object.assign(commonCopy.te, { myAccount: 'నా ఖాతా', cart: 'కార్ట్', orders: 'ఆర్డర్లు' });
Object.assign(commonCopy.en, { cart: 'Cart', orders: 'My orders' });
Object.assign(commonCopy.hi, { cart: 'कार्ट', orders: 'मेरे ऑर्डर' });
Object.assign(commonCopy.mr, { cart: 'कार्ट', orders: 'माझे ऑर्डर्स' });
Object.assign(commonCopy.bn, { cart: 'কার্ট', orders: 'আমার অর্ডার' });
Object.assign(commonCopy.ta, { cart: 'வண்டி', orders: 'என் ஆர்டர்கள்' });
Object.assign(commonCopy.te, { cart: 'కార్ట్', orders: 'నా ఆర్డర్లు' });
Object.assign(commonCopy.gu, { cart: 'કાર્ટ', orders: 'મારા ઓર્ડર' });
Object.assign(commonCopy.kn, { cart: 'ಕಾರ್ಟ್', orders: 'ನನ್ನ ಆರ್ಡರ್‌ಗಳು' });
Object.assign(commonCopy.ml, { cart: 'കാർട്ട്', orders: 'എന്റെ ഓർഡറുകൾ' });
Object.assign(commonCopy.pa, { cart: 'ਕਾਰਟ', orders: 'ਮੇਰੇ ਆਰਡਰ' });
Object.assign(commonCopy.or, { cart: 'କାର୍ଟ', orders: 'ମୋ ଅର୍ଡର' });
Object.assign(commonCopy.as, { cart: 'কাৰ্ট', orders: 'মোৰ অৰ্ডাৰ' });
Object.assign(commonCopy.en, {
  cart: 'Cart', orders: 'My orders', cartDetails: 'Your cart, orders, and account details live here.', manageRelationships: 'Manage your products, orders, and buyer relationships.', madeByPeople: 'Made by real people, waiting for the right people.', signUpBuyer: 'Sign up as a buyer', chooseYourPath: 'Choose your path', makerStories: 'maker stories in motion', small: 'small', batch: 'batch', bigHeart: 'big heart', artisanCommunities: 'artisan communities', languagesOpeningDoors: 'languages opening doors', typicalSweetSpot: 'typical sweet spot', makerLedStories: 'maker-led stories', shelfNextFind: 'A shelf for your next find', smallBatchObjects: 'Small-batch objects, full of the people who made them.', oneWeekSignal: "This week's signal", textilesPeople: 'Textiles are finding their people.', textileSignal: "Searches for handwoven and embroidered pieces are up this month. Here's a small nudge for makers and mindful buyers.", sharePhotoWords: 'Share one photo and a few words.', readyReviewListing: 'Get a ready-to-review listing in seconds.', meetCaringBuyers: 'Meet buyers who care where things come from.', roleBasedAccess: 'Role-based access', theOpenShelf: 'The open shelf', findStory: 'Find things with a story.', piecesToExplore: 'pieces to explore', noPiecesMatch: 'No pieces match that search yet.', loadingStories: 'Loading the latest maker stories…', continueBrowsing: 'Continue browsing', yourShoppingBag: 'Your shopping bag', keepGoodThings: 'Keep good things close.', readyWhenYouAre: 'Ready when you are', makerConfirms: 'Maker confirms', deliverTo: 'Deliver to', noOrdersYet: 'No orders yet.', everyOrderStory: 'Every order has a story.', findAnotherPiece: 'Find another piece', trackJourney: 'Track the maker-to-door journey in one place.', personalDetails: 'Personal details', accountReadOnly: 'Your account details are read-only until you choose to edit them.', sellerTools: 'Seller tools', buyerTools: 'Buyer tools', keepShelfMoving: 'Keep your shelf moving.', buyerIdentity: 'Your buyer identity, delivery details, and order history.', sellerIdentity: 'Your seller identity, contact details, and workspace access.', signOut: 'Sign out', editProfile: 'Edit profile', sellerStudio: 'Seller studio', makerStory: 'The work', backToExplore: 'Back to explore', noBuyerRelationships: 'No buyer relationships yet.', noPlatformOrders: 'No platform orders yet.', adminOperations: 'KALAA operations', wholeMarketplace: 'See the whole marketplace clearly.', fullVisibility: 'Full platform visibility and management for buyers, sellers, products, and orders.', registeredAccounts: 'registered accounts', makerAccounts: 'maker accounts', cataloguedItems: 'catalogued items', prototypeTotal: 'prototype total', peopleDirectory: 'People directory', allBuyersSellers: 'All buyers and sellers', viewFullDetails: 'View full details, change account roles, or remove an account.', inventory: 'Inventory', allProducts: 'All products', removeListings: 'Remove listings that should no longer appear on the marketplace.', platformActivity: 'Platform activity', updateAnyOrder: 'Update any order status from the admin portal.', adminOnlyView: 'Admin-only view', changeRole: 'Change role', removeAccount: 'Remove account', openDashboard: 'Open dashboard'
});
Object.assign(commonCopy.hi, {
  cartDetails: 'आपका कार्ट, ऑर्डर और खाते का विवरण यहाँ है।', manageRelationships: 'अपने उत्पाद, ऑर्डर और खरीदार संबंध संभालें।', madeByPeople: 'असली लोगों द्वारा बनाया गया, सही लोगों की प्रतीक्षा में।', signUpBuyer: 'खरीदार के रूप में साइन अप करें', chooseYourPath: 'अपना रास्ता चुनें', makerStories: 'कारीगरों की कहानियाँ चल रही हैं', small: 'छोटा', batch: 'बैच', bigHeart: 'बड़ा दिल', artisanCommunities: 'कारीगर समुदाय', languagesOpeningDoors: 'भाषाएँ नए रास्ते खोलती हैं', typicalSweetSpot: 'सामान्य उचित कीमत', makerLedStories: 'कारीगरों की कहानियाँ', shelfNextFind: 'आपकी अगली खोज के लिए शेल्फ', smallBatchObjects: 'छोटे बैच की चीज़ें, बनाने वालों की कहानी के साथ।', oneWeekSignal: 'इस सप्ताह का संकेत', textilesPeople: 'टेक्सटाइल अपने खरीदारों तक पहुँच रहे हैं।', textileSignal: 'हाथ से बुनी और कढ़ाई वाली चीज़ों की खोज इस महीने बढ़ी है। कारीगरों और सजग खरीदारों के लिए एक छोटा संकेत।', sharePhotoWords: 'एक फ़ोटो और कुछ शब्द साझा करें।', readyReviewListing: 'कुछ सेकंड में समीक्षा के लिए लिस्टिंग पाएँ।', meetCaringBuyers: 'उन खरीदारों से मिलें जिन्हें चीज़ों की कहानी की परवाह है।', roleBasedAccess: 'भूमिका आधारित पहुँच', theOpenShelf: 'खुली शेल्फ', findStory: 'कहानी वाली चीज़ें खोजें।', piecesToExplore: 'चीज़ें देखने के लिए', noPiecesMatch: 'इस खोज से कोई चीज़ नहीं मिली।', loadingStories: 'नई कारीगर कहानियाँ लोड हो रही हैं…', trySearch: 'हाथ से बुनी या मिट्टी के बर्तन खोजें', yourShoppingBag: 'आपका शॉपिंग बैग', keepGoodThings: 'अच्छी चीज़ों को पास रखें।', readyWhenYouAre: 'जब आप तैयार हों', makerConfirms: 'कारीगर पुष्टि करेगा', deliverTo: 'यहाँ पहुँचाएँ', everyOrderStory: 'हर ऑर्डर की एक कहानी है।', findAnotherPiece: 'एक और चीज़ खोजें', personalDetails: 'व्यक्तिगत विवरण', accountReadOnly: 'आपके खाते का विवरण तब तक केवल पढ़ने योग्य है जब तक आप संपादित करना न चुनें।', sellerTools: 'विक्रेता उपकरण', buyerTools: 'खरीदार उपकरण', keepShelfMoving: 'अपनी शेल्फ को आगे बढ़ाते रहें।', buyerIdentity: 'आपकी खरीदार पहचान, डिलीवरी विवरण और ऑर्डर इतिहास।', sellerIdentity: 'आपकी विक्रेता पहचान, संपर्क विवरण और कार्यक्षेत्र।', sellerStudio: 'विक्रेता स्टूडियो', makerStory: 'काम', backToExplore: 'अन्वेषण पर लौटें', noBuyerRelationships: 'अभी कोई खरीदार संबंध नहीं हैं।', noPlatformOrders: 'अभी कोई प्लेटफ़ॉर्म ऑर्डर नहीं है।', adminOperations: 'कला हाट संचालन', wholeMarketplace: 'पूरे मार्केटप्लेस को साफ़ तौर पर देखें।', fullVisibility: 'खरीदारों, विक्रेताओं, उत्पादों और ऑर्डर का पूरा नियंत्रण।', registeredAccounts: 'पंजीकृत खाते', makerAccounts: 'कारीगर खाते', cataloguedItems: 'कैटलॉग की गई चीज़ें', prototypeTotal: 'प्रोटोटाइप कुल', peopleDirectory: 'लोगों की सूची', allBuyersSellers: 'सभी खरीदार और विक्रेता', viewFullDetails: 'पूरा विवरण देखें, भूमिकाएँ बदलें या खाता हटाएँ।', inventory: 'इन्वेंटरी', allProducts: 'सभी उत्पाद', removeListings: 'जो लिस्टिंग नहीं दिखनी चाहिए उन्हें हटाएँ।', platformActivity: 'प्लेटफ़ॉर्म गतिविधि', updateAnyOrder: 'एडमिन पोर्टल से किसी भी ऑर्डर की स्थिति बदलें।', adminOnlyView: 'केवल एडमिन दृश्य', changeRole: 'भूमिका बदलें', removeAccount: 'खाता हटाएँ', openDashboard: 'डैशबोर्ड खोलें'
});
Object.assign(commonCopy.en, { trySearch: 'Try “handwoven” or “pottery”', allCategory: 'All', pottery: 'Pottery', textiles: 'Textiles', jewelry: 'Jewelry', baskets: 'Baskets', addToCart: '+ Add to cart', save: 'Save', delete: 'Delete', by: 'by', placed: 'Placed', confirmed: 'Confirmed', packed: 'Packed', shipped: 'Shipped', delivered: 'Delivered' });
const catalogLanguageLabels = {
  hi: { trySearch: '“हाथ से बुना” या “मिट्टी के बर्तन” खोजें', allCategory: 'सभी', pottery: 'मिट्टी के बर्तन', textiles: 'टेक्सटाइल', jewelry: 'आभूषण', baskets: 'टोकरियाँ', addToCart: '+ कार्ट में जोड़ें', save: 'सहेजें', delete: 'हटाएँ', by: 'द्वारा', placed: 'दिया गया', confirmed: 'पुष्टि हुई', packed: 'पैक किया गया', shipped: 'भेजा गया', delivered: 'पहुँचा दिया गया' },
  mr: { trySearch: '“हातमाग” किंवा “मातीची भांडी” शोधा', allCategory: 'सर्व', pottery: 'मातीची भांडी', textiles: 'कापड', jewelry: 'दागिने', baskets: 'टोपल्या', addToCart: '+ कार्टमध्ये जोडा', save: 'जतन करा', delete: 'हटवा', by: 'द्वारे', placed: 'दिले', confirmed: 'निश्चित', packed: 'पॅक केले', shipped: 'पाठवले', delivered: 'पोहोचले' },
  bn: { trySearch: '“হাতে বোনা” বা “মৃৎপাত্র” খুঁজুন', allCategory: 'সব', pottery: 'মৃৎপাত্র', textiles: 'বস্ত্র', jewelry: 'গয়না', baskets: 'ঝুড়ি', addToCart: '+ কার্টে যোগ করুন', save: 'সংরক্ষণ', delete: 'মুছুন', by: 'দ্বারা', placed: 'দেওয়া হয়েছে', confirmed: 'নিশ্চিত', packed: 'প্যাক করা', shipped: 'পাঠানো', delivered: 'পৌঁছেছে' },
  ta: { trySearch: '“கைத்தறி” அல்லது “மண்பாண்டம்” தேடுங்கள்', allCategory: 'அனைத்தும்', pottery: 'மண்பாண்டம்', textiles: 'ஜவுளி', jewelry: 'நகைகள்', baskets: 'கூடைகள்', addToCart: '+ வண்டியில் சேர்க்க', save: 'சேமி', delete: 'நீக்கு', by: 'மூலம்', placed: 'வைக்கப்பட்டது', confirmed: 'உறுதி', packed: 'பொதியப்பட்டது', shipped: 'அனுப்பப்பட்டது', delivered: 'வழங்கப்பட்டது' },
  te: { trySearch: '“చేతితో నేసిన” లేదా “కుండలు” ప్రయత్నించండి', allCategory: 'అన్నీ', pottery: 'కుండలు', textiles: 'వస్త్రాలు', jewelry: 'ఆభరణాలు', baskets: 'బుట్టలు', addToCart: '+ కార్ట్‌కు జోడించండి', save: 'సేవ్ చేయండి', delete: 'తొలగించండి', by: 'ద్వారా', placed: 'ఉంచబడింది', confirmed: 'నిర్ధారించబడింది', packed: 'ప్యాక్ చేయబడింది', shipped: 'పంపబడింది', delivered: 'చేరింది' },
  gu: { trySearch: '“હાથથી વણેલું” અથવા “માટીકામ” અજમાવો', allCategory: 'બધા', pottery: 'માટીકામ', textiles: 'કાપડ', jewelry: 'આભૂષણ', baskets: 'ટોપલીઓ', addToCart: '+ કાર્ટમાં ઉમેરો', save: 'સાચવો', delete: 'કાઢી નાખો', by: 'દ્વારા', placed: 'મૂક્યું', confirmed: 'પુષ્ટિ', packed: 'પેક કર્યું', shipped: 'મોકલ્યું', delivered: 'પહોંચાડ્યું' },
  kn: { trySearch: '“ಕೈಮಗ್ಗ” ಅಥವಾ “ಮಣ್ಣಿನ ಪಾತ್ರೆ” ಹುಡುಕಿ', allCategory: 'ಎಲ್ಲಾ', pottery: 'ಮಣ್ಣಿನ ಪಾತ್ರೆ', textiles: 'ಜವಳಿ', jewelry: 'ಆಭರಣ', baskets: 'ಬುಟ್ಟಿಗಳು', addToCart: '+ ಕಾರ್ಟ್‌ಗೆ ಸೇರಿಸಿ', save: 'ಉಳಿಸಿ', delete: 'ಅಳಿಸಿ', by: 'ಮೂಲಕ', placed: 'ಇಡಲಾಗಿದೆ', confirmed: 'ದೃಢೀಕರಿಸಲಾಗಿದೆ', packed: 'ಪ್ಯಾಕ್ ಮಾಡಲಾಗಿದೆ', shipped: 'ಕಳುಹಿಸಲಾಗಿದೆ', delivered: 'ತಲುಪಿಸಲಾಗಿದೆ' },
  ml: { trySearch: '“കൈത്തറി” അല്ലെങ്കിൽ “മൺപാത്രം” തിരയുക', allCategory: 'എല്ലാം', pottery: 'മൺപാത്രം', textiles: 'തുണിത്തരങ്ങൾ', jewelry: 'ആഭരണങ്ങൾ', baskets: 'കൊട്ടകൾ', addToCart: '+ കാർട്ടിലേക്ക് ചേർക്കുക', save: 'സേവ് ചെയ്യുക', delete: 'ഇല്ലാതാക്കുക', by: 'നിർമ്മിച്ചത്', placed: 'നൽകി', confirmed: 'സ്ഥിരീകരിച്ചു', packed: 'പായ്ക്ക് ചെയ്തു', shipped: 'അയച്ചു', delivered: 'എത്തിച്ചു' },
  pa: { trySearch: '“ਹੱਥੀਂ ਬੁਣਿਆ” ਜਾਂ “ਮਿੱਟੀ ਦੇ ਭਾਂਡੇ” ਅਜ਼ਮਾਓ', allCategory: 'ਸਾਰੇ', pottery: 'ਮਿੱਟੀ ਦੇ ਭਾਂਡੇ', textiles: 'ਕੱਪੜੇ', jewelry: 'ਗਹਿਣੇ', baskets: 'ਟੋਕਰੀਆਂ', addToCart: '+ ਕਾਰਟ ਵਿੱਚ ਜੋੜੋ', save: 'ਸੰਭਾਲੋ', delete: 'ਮਿਟਾਓ', by: 'ਵੱਲੋਂ', placed: 'ਰੱਖਿਆ', confirmed: 'ਪੁਸ਼ਟੀ', packed: 'ਪੈਕ ਕੀਤਾ', shipped: 'ਭੇਜਿਆ', delivered: 'ਪਹੁੰਚਾਇਆ' },
  or: { trySearch: '“ହାତବୁଣା” କିମ୍ବା “ମାଟିପାତ୍ର” ଖୋଜନ୍ତୁ', allCategory: 'ସମସ୍ତ', pottery: 'ମାଟିପାତ୍ର', textiles: 'ବସ୍ତ୍ର', jewelry: 'ଅଳଙ୍କାର', baskets: 'ଟୋକେଇ', addToCart: '+ କାର୍ଟରେ ଯୋଡନ୍ତୁ', save: 'ସଞ୍ଚୟ କରନ୍ତୁ', delete: 'ହଟାନ୍ତୁ', by: 'ଦ୍ୱାରା', placed: 'ଦିଆଗଲା', confirmed: 'ନିଶ୍ଚିତ', packed: 'ପ୍ୟାକ୍', shipped: 'ପଠାଗଲା', delivered: 'ପହଞ୍ଚିଲା' },
  as: { trySearch: '“হাতে বোৱা” বা “মাটিৰ পাত্ৰ” বিচাৰক', allCategory: 'সকলো', pottery: 'মাটিৰ পাত্ৰ', textiles: 'বস্ত্ৰ', jewelry: 'অলংকাৰ', baskets: 'টোকাৰী', addToCart: '+ কাৰ্টত যোগ কৰক', save: 'সংৰক্ষণ', delete: 'মচক', by: 'দ্বাৰা', placed: 'দিয়া হ’ল', confirmed: 'নিশ্চিত', packed: 'পেক কৰা', shipped: 'পঠিওৱা হ’ল', delivered: 'পাই গ’ল' }
};
Object.entries(catalogLanguageLabels).forEach(([code, labels]) => { Object.assign(commonCopy[code], labels); });
Object.assign(commonCopy.en, { profileLanguage: 'Interface language', productsLabel: 'Products', ordersLabel: 'Orders', buyersLabel: 'Buyers', sellersLabel: 'Sellers', grossOrderValue: 'Gross order value', fullName: 'Full name', emailAddress: 'Email address', accountType: 'Account type', phoneNumber: 'Phone number', address: 'Address', communityCity: 'Community or city', shortBio: 'Short bio', cancel: 'Cancel', saveChanges: 'Save changes', changePhoto: 'Change photo', removePhoto: 'Remove photo', noPhone: 'Phone not added', noAddress: 'Address not added' });
Object.assign(commonCopy.hi, { profileLanguage: 'इंटरफ़ेस भाषा', productsLabel: 'उत्पाद', ordersLabel: 'ऑर्डर', buyersLabel: 'खरीदार', sellersLabel: 'विक्रेता', grossOrderValue: 'कुल ऑर्डर मूल्य', fullName: 'पूरा नाम', emailAddress: 'ईमेल पता', accountType: 'खाते का प्रकार', phoneNumber: 'फ़ोन नंबर', address: 'पता', communityCity: 'समुदाय या शहर', shortBio: 'संक्षिप्त परिचय', cancel: 'रद्द करें', saveChanges: 'बदलाव सहेजें', changePhoto: 'फ़ोटो बदलें', removePhoto: 'फ़ोटो हटाएँ', noPhone: 'फ़ोन नहीं जोड़ा गया', noAddress: 'पता नहीं जोड़ा गया' });
const profileLanguageLabels = {
  mr: { profileLanguage: 'इंटरफेस भाषा', productsLabel: 'उत्पादने', ordersLabel: 'ऑर्डर्स', buyersLabel: 'खरेदीदार', sellersLabel: 'विक्रेते', fullName: 'पूर्ण नाव', emailAddress: 'ईमेल पत्ता', accountType: 'खात्याचा प्रकार', phoneNumber: 'फोन नंबर', address: 'पत्ता', communityCity: 'समुदाय किंवा शहर', shortBio: 'संक्षिप्त परिचय', cancel: 'रद्द करा', saveChanges: 'बदल जतन करा' },
  bn: { profileLanguage: 'ইন্টারফেসের ভাষা', productsLabel: 'পণ্য', ordersLabel: 'অর্ডার', buyersLabel: 'ক্রেতা', sellersLabel: 'বিক্রেতা', fullName: 'পুরো নাম', emailAddress: 'ইমেল ঠিকানা', accountType: 'অ্যাকাউন্টের ধরন', phoneNumber: 'ফোন নম্বর', address: 'ঠিকানা', communityCity: 'সম্প্রদায় বা শহর', shortBio: 'সংক্ষিপ্ত পরিচয়', cancel: 'বাতিল', saveChanges: 'পরিবর্তন সংরক্ষণ' },
  ta: { profileLanguage: 'இடைமுக மொழி', productsLabel: 'பொருட்கள்', ordersLabel: 'ஆர்டர்கள்', buyersLabel: 'வாங்குபவர்கள்', sellersLabel: 'விற்பனையாளர்கள்', fullName: 'முழுப் பெயர்', emailAddress: 'மின்னஞ்சல் முகவரி', accountType: 'கணக்கு வகை', phoneNumber: 'தொலைபேசி எண்', address: 'முகவரி', communityCity: 'சமூகம் அல்லது நகரம்', shortBio: 'சுருக்கமான அறிமுகம்', cancel: 'ரத்து செய்', saveChanges: 'மாற்றங்களைச் சேமி' },
  te: { profileLanguage: 'ఇంటర్‌ఫేస్ భాష', productsLabel: 'ఉత్పత్తులు', ordersLabel: 'ఆర్డర్లు', buyersLabel: 'కొనుగోలుదారులు', sellersLabel: 'విక్రేతలు', fullName: 'పూర్తి పేరు', emailAddress: 'ఈమెయిల్ చిరునామా', accountType: 'ఖాతా రకం', phoneNumber: 'ఫోన్ నంబర్', address: 'చిరునామా', communityCity: 'సమాజం లేదా నగరం', shortBio: 'చిన్న పరిచయం', cancel: 'రద్దు', saveChanges: 'మార్పులను సేవ్ చేయండి' },
  gu: { profileLanguage: 'ઇન્ટરફેસ ભાષા', productsLabel: 'ઉત્પાદનો', ordersLabel: 'ઓર્ડર', buyersLabel: 'ખરીદદારો', sellersLabel: 'વિક્રેતાઓ', fullName: 'પૂરું નામ', emailAddress: 'ઇમેઇલ સરનામું', accountType: 'ખાતાનો પ્રકાર', phoneNumber: 'ફોન નંબર', address: 'સરનામું', communityCity: 'સમુદાય અથવા શહેર', shortBio: 'ટૂંકો પરિચય', cancel: 'રદ કરો', saveChanges: 'ફેરફારો સાચવો' },
  kn: { profileLanguage: 'ಇಂಟರ್ಫೇಸ್ ಭಾಷೆ', productsLabel: 'ಉತ್ಪನ್ನಗಳು', ordersLabel: 'ಆರ್ಡರ್‌ಗಳು', buyersLabel: 'ಖರೀದಿದಾರರು', sellersLabel: 'ಮಾರಾಟಗಾರರು', fullName: 'ಪೂರ್ಣ ಹೆಸರು', emailAddress: 'ಇಮೇಲ್ ವಿಳಾಸ', accountType: 'ಖಾತೆಯ ಪ್ರಕಾರ', phoneNumber: 'ದೂರವಾಣಿ ಸಂಖ್ಯೆ', address: 'ವಿಳಾಸ', communityCity: 'ಸಮುದಾಯ ಅಥವಾ ನಗರ', shortBio: 'ಸಣ್ಣ ಪರಿಚಯ', cancel: 'ರದ್ದುಮಾಡಿ', saveChanges: 'ಬದಲಾವಣೆಗಳನ್ನು ಉಳಿಸಿ' },
  ml: { profileLanguage: 'ഇന്റർഫേസ് ഭാഷ', productsLabel: 'ഉൽപ്പന്നങ്ങൾ', ordersLabel: 'ഓർഡറുകൾ', buyersLabel: 'വാങ്ങുന്നവർ', sellersLabel: 'വിൽപ്പനക്കാർ', fullName: 'പൂർണ്ണ പേര്', emailAddress: 'ഇമെയിൽ വിലാസം', accountType: 'അക്കൗണ്ട് തരം', phoneNumber: 'ഫോൺ നമ്പർ', address: 'വിലാസം', communityCity: 'സമൂഹം അല്ലെങ്കിൽ നഗരം', shortBio: 'ചെറിയ പരിചയം', cancel: 'റദ്ദാക്കുക', saveChanges: 'മാറ്റങ്ങൾ സേവ് ചെയ്യുക' },
  pa: { profileLanguage: 'ਇੰਟਰਫੇਸ ਭਾਸ਼ਾ', productsLabel: 'ਉਤਪਾਦ', ordersLabel: 'ਆਰਡਰ', buyersLabel: 'ਖਰੀਦਦਾਰ', sellersLabel: 'ਵਿਕਰੇਤਾ', fullName: 'ਪੂਰਾ ਨਾਮ', emailAddress: 'ਈਮੇਲ ਪਤਾ', accountType: 'ਖਾਤੇ ਦੀ ਕਿਸਮ', phoneNumber: 'ਫੋਨ ਨੰਬਰ', address: 'ਪਤਾ', communityCity: 'ਭਾਈਚਾਰਾ ਜਾਂ ਸ਼ਹਿਰ', shortBio: 'ਛੋਟਾ ਪਰਿਚਯ', cancel: 'ਰੱਦ ਕਰੋ', saveChanges: 'ਬਦਲਾਅ ਸੰਭਾਲੋ' },
  or: { profileLanguage: 'ଇଣ୍ଟରଫେସ ଭାଷା', productsLabel: 'ଉତ୍ପାଦ', ordersLabel: 'ଅର୍ଡର', buyersLabel: 'କ୍ରେତା', sellersLabel: 'ବିକ୍ରେତା', fullName: 'ପୂର୍ଣ୍ଣ ନାମ', emailAddress: 'ଇମେଲ ଠିକଣା', accountType: 'ଖାତା ପ୍ରକାର', phoneNumber: 'ଫୋନ ନମ୍ବର', address: 'ଠିକଣା', communityCity: 'ସମୁଦାୟ କିମ୍ବା ସହର', shortBio: 'ସଂକ୍ଷିପ୍ତ ପରିଚୟ', cancel: 'ବାତିଲ', saveChanges: 'ପରିବର୍ତ୍ତନ ସଞ୍ଚୟ' },
  as: { profileLanguage: 'ইণ্টাৰফেচৰ ভাষা', productsLabel: 'সামগ্ৰী', ordersLabel: 'অৰ্ডাৰ', buyersLabel: 'ক্ৰেতা', sellersLabel: 'বিক্ৰেতা', fullName: 'সম্পূৰ্ণ নাম', emailAddress: 'ইমেইল ঠিকনা', accountType: 'একাউণ্টৰ ধৰণ', phoneNumber: 'ফোন নম্বৰ', address: 'ঠিকনা', communityCity: 'সমাজ বা চহৰ', shortBio: 'চমু পৰিচয়', cancel: 'বাতিল', saveChanges: 'পৰিৱৰ্তন সংৰক্ষণ' }
};
Object.entries(profileLanguageLabels).forEach(([code, labels]) => { Object.assign(commonCopy[code], labels); });
Object.assign(commonCopy.en, { homePromise: "KALAA helps artisan communities turn their craft into a story buyers can discover — in the maker's own words, and in more than one language.", seeWhole: 'See the whole', marketplaceClearly: 'marketplace clearly.', signUpPath: 'Sign up as a buyer to save pieces and place orders, or as a seller to share your craft.', buyerRoleCopy: 'Your cart, orders, and account details live here.', sellerRoleCopy: 'Manage your products, orders, and buyer relationships.', noProducts: 'No products yet.', firstProduct: 'Add your first product or use the AI studio.', firstOrder: 'Your first order will appear here with buyer details.', keepCurrent: 'Keep your public catalogue current.', buyerActivity: 'Buyer activity', peopleBehind: 'People behind the orders', contactBuyerDetails: 'Contact information for buyers who ordered your products.', profileSummary: 'Your account details are read-only until you choose to edit them.', authWelcome: 'Welcome to KALAA', newToBrand: 'New to KALAA?', goodToSee: 'Good to see you again.', chooseSide: 'Choose your side of the story.', roleShapes: 'Your role shapes the tools and pages you see after sign up.', signInDescription: 'Sign in to your buyer account, seller workspace, or the admin portal.', createAccount: 'Create an account', alreadyAccount: 'Already have an account?', fullVisibility: 'Full platform visibility and management for buyers, sellers, products, and orders.' });
Object.assign(commonCopy.hi, { homePromise: 'कला हाट कारीगर समुदायों को उनकी कला की कहानी में बदलने में मदद करता है, ताकि खरीदार उसे अपनी भाषा में खोज सकें।', seeWhole: 'पूरे मार्केटप्लेस को', marketplaceClearly: 'साफ़ तौर पर देखें।', signUpPath: 'खरीदार के रूप में साइन अप करके चीज़ें सहेजें और ऑर्डर दें, या विक्रेता बनकर अपनी कला साझा करें।', buyerRoleCopy: 'आपका कार्ट, ऑर्डर और खाते का विवरण यहाँ है।', sellerRoleCopy: 'अपने उत्पाद, ऑर्डर और खरीदार संबंध संभालें।', noProducts: 'अभी कोई उत्पाद नहीं है।', firstProduct: 'अपना पहला उत्पाद जोड़ें या AI स्टूडियो का उपयोग करें।', firstOrder: 'आपका पहला ऑर्डर खरीदार के विवरण के साथ यहाँ दिखेगा।', keepCurrent: 'अपना सार्वजनिक कैटलॉग अपडेट रखें।', buyerActivity: 'खरीदार गतिविधि', peopleBehind: 'ऑर्डर के पीछे के लोग', contactBuyerDetails: 'आपके उत्पाद ऑर्डर करने वाले खरीदारों की संपर्क जानकारी।', profileSummary: 'आपके खाते का विवरण तब तक केवल पढ़ने योग्य है जब तक आप संपादित करना न चुनें।', authWelcome: 'कला हाट में आपका स्वागत है', newToBrand: 'कला हाट में नए हैं?', goodToSee: 'आपको फिर देखकर अच्छा लगा।', chooseSide: 'अपनी कहानी का रास्ता चुनें।', roleShapes: 'साइन अप के बाद आपकी भूमिका आपके टूल और पेज तय करती है।', signInDescription: 'अपने खरीदार खाते, विक्रेता कार्यक्षेत्र या एडमिन पोर्टल में साइन इन करें।', createAccount: 'खाता बनाएँ', alreadyAccount: 'क्या पहले से खाता है?' });
Object.assign(commonCopy.en, { studioMakingRoom: 'Making room for your story', thoughtfulStep: 'One thoughtful step at a time.', preparingDraft: 'KALAA is preparing a first draft. This usually takes a few seconds — you can see exactly where it is.', backToStudio: 'Back to studio', tryAgain: 'Try again', draftReady: 'Draft ready for your eyes', soundLikeYou: 'Make it sound', likeYou: 'like you.', startOver: 'Start over', reviewListing: 'Review your listing', everyField: 'Every field is editable before it goes live.', listingTitle: 'Listing title', suggestedPrice: 'Suggested price', ruleBased: 'Rule-based suggestion', publishPiece: 'Publish this piece', languageDoorways: 'Language doorways', startingPoint: 'Starting point', publishingNote: 'Publishing adds this listing to the public marketplace.', buyerCart: 'Buyer cart', buyerOrders: 'Buyer orders', pieceOnWay: 'A piece is making its way to you', placedOrder: 'Order placed', confirmedOrder: 'Maker confirmed', packedOrder: 'Packed with care', shippedOrder: 'On its way', deliveredOrder: 'Delivered', updateStatus: 'Update status', remove: 'Remove', phoneNotAdded: 'Phone not added', addressNotAdded: 'Address not added', profilePicture: 'Profile picture', optional: '(optional)', choosePhotoLabel: 'Choose a profile photo', chooseDifferentPhoto: 'Choose a different photo', password: 'Password', passwordStrength: 'Password strength', addProductForm: 'Add product', photoPreview: 'Profile preview' });
Object.assign(commonCopy.hi, { studioMakingRoom: 'आपकी कहानी के लिए जगह बन रही है', thoughtfulStep: 'एक-एक सोच-समझकर कदम।', preparingDraft: 'कला हाट पहला ड्राफ्ट तैयार कर रहा है। इसमें कुछ सेकंड लगते हैं और आप हर चरण देख सकते हैं।', backToStudio: 'स्टूडियो पर लौटें', tryAgain: 'फिर कोशिश करें', draftReady: 'ड्राफ्ट आपकी समीक्षा के लिए तैयार है', soundLikeYou: 'इसे अपनी आवाज़', likeYou: 'जैसा बनाएँ।', startOver: 'फिर से शुरू करें', reviewListing: 'अपनी लिस्टिंग देखें', everyField: 'लाइव होने से पहले हर फ़ील्ड संपादित की जा सकती है।', listingTitle: 'लिस्टिंग का नाम', suggestedPrice: 'सुझाई गई कीमत', ruleBased: 'नियम-आधारित सुझाव', publishPiece: 'इस चीज़ को प्रकाशित करें', languageDoorways: 'भाषा के रास्ते', startingPoint: 'शुरुआती बिंदु', publishingNote: 'प्रकाशित करने से यह लिस्टिंग सार्वजनिक मार्केटप्लेस पर आ जाएगी।', buyerCart: 'खरीदार कार्ट', buyerOrders: 'खरीदार ऑर्डर', pieceOnWay: 'एक चीज़ आपके पास आ रही है', placedOrder: 'ऑर्डर दिया गया', confirmedOrder: 'कारीगर ने पुष्टि की', packedOrder: 'सावधानी से पैक किया गया', shippedOrder: 'रास्ते में है', deliveredOrder: 'पहुँचा दिया गया', updateStatus: 'स्थिति अपडेट करें', remove: 'हटाएँ', phoneNotAdded: 'फ़ोन नहीं जोड़ा गया', addressNotAdded: 'पता नहीं जोड़ा गया', profilePicture: 'प्रोफ़ाइल तस्वीर', optional: '(वैकल्पिक)', choosePhotoLabel: 'प्रोफ़ाइल फ़ोटो चुनें', chooseDifferentPhoto: 'दूसरी फ़ोटो चुनें', password: 'पासवर्ड', passwordStrength: 'पासवर्ड की मज़बूती', addProductForm: 'उत्पाद जोड़ें', photoPreview: 'प्रोफ़ाइल का पूर्वावलोकन' });
Object.assign(commonCopy.en, { productDetails: 'Product details', viewDetails: 'View details', stock: 'Stock', available: 'available', outOfStock: 'Out of stock', editProduct: 'Edit product', saveProduct: 'Save product', productPending: 'Waiting for admin approval', productApproved: 'Approved', productRejected: 'Needs changes', priceRange: 'Suggested price range', sellerContact: 'Seller contact', simpleDescription: 'Simple description', cancelOrder: 'Cancel order', confirmOrder: 'Confirm order', orderCancelled: 'Order cancelled', orderHistory: 'Order history', addressBook: 'Address book', deliveryAddress: 'Delivery address', manageAddress: 'Manage address', notifications: 'Notifications', noNotifications: 'No new notifications.', markRead: 'Mark as read', imagePriceNote: 'Price range uses the image file signal and your product words.', pendingApproval: 'Pending approval', approveProduct: 'Approve product', rejectProduct: 'Reject product', lowStock: 'Low stock', imageSignal: 'Image signal', submittedForApproval: 'Submitted for admin approval' });
Object.assign(commonCopy.hi, { productDetails: 'उत्पाद विवरण', viewDetails: 'विवरण देखें', stock: 'स्टॉक', available: 'उपलब्ध', outOfStock: 'स्टॉक खत्म', editProduct: 'उत्पाद संपादित करें', saveProduct: 'उत्पाद सहेजें', productPending: 'एडमिन की मंज़ूरी बाकी है', productApproved: 'मंज़ूर', productRejected: 'बदलाव ज़रूरी', priceRange: 'सुझाई गई कीमत सीमा', sellerContact: 'विक्रेता का संपर्क', simpleDescription: 'सरल विवरण', cancelOrder: 'ऑर्डर रद्द करें', confirmOrder: 'ऑर्डर की पुष्टि करें', orderCancelled: 'ऑर्डर रद्द हुआ', orderHistory: 'ऑर्डर इतिहास', addressBook: 'पता पुस्तिका', deliveryAddress: 'डिलीवरी का पता', manageAddress: 'पता संभालें', notifications: 'सूचनाएँ', noNotifications: 'कोई नई सूचना नहीं है।', markRead: 'पढ़ा हुआ करें', imagePriceNote: 'कीमत सीमा फ़ोटो संकेत और आपके उत्पाद के शब्दों से बनती है।', pendingApproval: 'मंज़ूरी बाकी', approveProduct: 'उत्पाद मंज़ूर करें', rejectProduct: 'बदलाव माँगें', lowStock: 'कम स्टॉक', imageSignal: 'फ़ोटो संकेत', submittedForApproval: 'एडमिन की मंज़ूरी के लिए भेजा गया' });

const featureLanguageLabels = {
  mr: { productDetails: 'उत्पादन तपशील', viewDetails: 'तपशील पहा', stock: 'साठा', available: 'उपलब्ध', outOfStock: 'साठा संपला', editProduct: 'उत्पादन संपादित करा', saveProduct: 'उत्पादन जतन करा', productPending: 'प्रशासकाच्या मंजुरीची प्रतीक्षा', priceRange: 'सुचवलेली किंमत श्रेणी', sellerContact: 'विक्रेत्याचा संपर्क', simpleDescription: 'सोपे वर्णन', cancelOrder: 'ऑर्डर रद्द करा', confirmOrder: 'ऑर्डर निश्चित करा', orderCancelled: 'ऑर्डर रद्द झाली', addressBook: 'पत्ता पुस्तिका', deliveryAddress: 'डिलिव्हरीचा पत्ता', manageAddress: 'पत्ता व्यवस्थापित करा', notifications: 'सूचना', noNotifications: 'नवीन सूचना नाहीत.', markRead: 'वाचलेले म्हणून चिन्हांकित करा', pendingApproval: 'मंजुरी प्रलंबित', approveProduct: 'उत्पादन मंजूर करा', rejectProduct: 'बदल मागा', lowStock: 'कमी साठा', imageSignal: 'फोटो संकेत' },
  bn: { productDetails: 'পণ্যের বিবরণ', viewDetails: 'বিবরণ দেখুন', stock: 'স্টক', available: 'উপলব্ধ', outOfStock: 'স্টক শেষ', editProduct: 'পণ্য সম্পাদনা করুন', saveProduct: 'পণ্য সংরক্ষণ করুন', productPending: 'অ্যাডমিন অনুমোদনের অপেক্ষায়', priceRange: 'প্রস্তাবিত দামের সীমা', sellerContact: 'বিক্রেতার যোগাযোগ', simpleDescription: 'সহজ বিবরণ', cancelOrder: 'অর্ডার বাতিল করুন', confirmOrder: 'অর্ডার নিশ্চিত করুন', orderCancelled: 'অর্ডার বাতিল হয়েছে', addressBook: 'ঠিকানা বই', deliveryAddress: 'ডেলিভারির ঠিকানা', manageAddress: 'ঠিকানা পরিচালনা করুন', notifications: 'বিজ্ঞপ্তি', noNotifications: 'কোনও নতুন বিজ্ঞপ্তি নেই।', markRead: 'পঠিত হিসেবে চিহ্নিত করুন', pendingApproval: 'অনুমোদন বাকি', approveProduct: 'পণ্য অনুমোদন করুন', rejectProduct: 'পরিবর্তন চাইুন', lowStock: 'কম স্টক', imageSignal: 'ছবির সংকেত' },
  ta: { productDetails: 'பொருள் விவரங்கள்', viewDetails: 'விவரங்களைப் பார்க்க', stock: 'கையிருப்பு', available: 'கிடைக்கும்', outOfStock: 'கையிருப்பு இல்லை', editProduct: 'பொருளைத் திருத்து', saveProduct: 'பொருளைச் சேமி', productPending: 'நிர்வாகி ஒப்புதலுக்காக காத்திருக்கிறது', priceRange: 'பரிந்துரைக்கப்பட்ட விலை வரம்பு', sellerContact: 'விற்பனையாளர் தொடர்பு', simpleDescription: 'எளிய விளக்கம்', cancelOrder: 'ஆர்டரை ரத்து செய்', confirmOrder: 'ஆர்டரை உறுதிசெய்', orderCancelled: 'ஆர்டர் ரத்து செய்யப்பட்டது', addressBook: 'முகவரி புத்தகம்', deliveryAddress: 'டெலிவரி முகவரி', manageAddress: 'முகவரியை நிர்வகி', notifications: 'அறிவிப்புகள்', noNotifications: 'புதிய அறிவிப்புகள் இல்லை.', markRead: 'படித்ததாகக் குறி', pendingApproval: 'ஒப்புதல் நிலுவையில்', approveProduct: 'பொருளை ஒப்புதல் செய்', rejectProduct: 'மாற்றம் கேள்', lowStock: 'குறைந்த கையிருப்பு', imageSignal: 'படக் குறிப்பு' },
  te: { productDetails: 'ఉత్పత్తి వివరాలు', viewDetails: 'వివరాలు చూడండి', stock: 'స్టాక్', available: 'అందుబాటులో ఉంది', outOfStock: 'స్టాక్ లేదు', editProduct: 'ఉత్పత్తిని మార్చండి', saveProduct: 'ఉత్పత్తిని సేవ్ చేయండి', productPending: 'అడ్మిన్ ఆమోదం కోసం వేచి ఉంది', priceRange: 'సూచించిన ధర పరిధి', sellerContact: 'విక్రేత సంప్రదింపు', simpleDescription: 'సులభమైన వివరణ', cancelOrder: 'ఆర్డర్ రద్దు చేయండి', confirmOrder: 'ఆర్డర్ నిర్ధారించండి', orderCancelled: 'ఆర్డర్ రద్దు అయింది', addressBook: 'చిరునామా పుస్తకం', deliveryAddress: 'డెలివరీ చిరునామా', manageAddress: 'చిరునామా నిర్వహించండి', notifications: 'నోటిఫికేషన్లు', noNotifications: 'కొత్త నోటిఫికేషన్లు లేవు.', markRead: 'చదివినట్లు గుర్తించండి', pendingApproval: 'ఆమోదం పెండింగ్‌లో ఉంది', approveProduct: 'ఉత్పత్తిని ఆమోదించండి', rejectProduct: 'మార్పులు అడగండి', lowStock: 'తక్కువ స్టాక్', imageSignal: 'చిత్ర సంకేతం' },
  gu: { productDetails: 'ઉત્પાદન વિગતો', viewDetails: 'વિગતો જુઓ', stock: 'સ્ટોક', available: 'ઉપલબ્ધ', outOfStock: 'સ્ટોક સમાપ્ત', editProduct: 'ઉત્પાદન સંપાદિત કરો', saveProduct: 'ઉત્પાદન સાચવો', productPending: 'એડમિન મંજૂરીની રાહમાં', priceRange: 'સૂચવેલી કિંમત શ્રેણી', sellerContact: 'વિક્રેતાનો સંપર્ક', simpleDescription: 'સરળ વર્ણન', cancelOrder: 'ઓર્ડર રદ કરો', confirmOrder: 'ઓર્ડરની પુષ્ટિ કરો', orderCancelled: 'ઓર્ડર રદ થયો', addressBook: 'સરનામાંની પુસ્તિકા', deliveryAddress: 'ડિલિવરી સરનામું', manageAddress: 'સરનામું સંચાલિત કરો', notifications: 'સૂચનાઓ', noNotifications: 'નવી સૂચનાઓ નથી.', markRead: 'વાંચેલું કરો', pendingApproval: 'મંજૂરી બાકી', approveProduct: 'ઉત્પાદન મંજૂર કરો', rejectProduct: 'ફેરફાર માંગો', lowStock: 'ઓછો સ્ટોક', imageSignal: 'ફોટો સંકેત' },
  kn: { productDetails: 'ಉತ್ಪನ್ನದ ವಿವರಗಳು', viewDetails: 'ವಿವರಗಳನ್ನು ನೋಡಿ', stock: 'ಸಂಗ್ರಹ', available: 'ಲಭ್ಯವಿದೆ', outOfStock: 'ಸಂಗ್ರಹವಿಲ್ಲ', editProduct: 'ಉತ್ಪನ್ನ ಸಂಪಾದಿಸಿ', saveProduct: 'ಉತ್ಪನ್ನ ಉಳಿಸಿ', productPending: 'ನಿರ್ವಾಹಕರ ಅನುಮೋದನೆಗಾಗಿ ಕಾಯುತ್ತಿದೆ', priceRange: 'ಸೂಚಿಸಿದ ಬೆಲೆ ವ್ಯಾಪ್ತಿ', sellerContact: 'ಮಾರಾಟಗಾರರ ಸಂಪರ್ಕ', simpleDescription: 'ಸರಳ ವಿವರಣೆ', cancelOrder: 'ಆರ್ಡರ್ ರದ್ದುಮಾಡಿ', confirmOrder: 'ಆರ್ಡರ್ ದೃಢೀಕರಿಸಿ', orderCancelled: 'ಆರ್ಡರ್ ರದ್ದಾಗಿದೆ', addressBook: 'ವಿಳಾಸ ಪುಸ್ತಕ', deliveryAddress: 'ವಿತರಣೆ ವಿಳಾಸ', manageAddress: 'ವಿಳಾಸ ನಿರ್ವಹಿಸಿ', notifications: 'ಅಧಿಸೂಚನೆಗಳು', noNotifications: 'ಹೊಸ ಅಧಿಸೂಚನೆಗಳಿಲ್ಲ.', markRead: 'ಓದಿದಂತೆ ಗುರುತಿಸಿ', pendingApproval: 'ಅನುಮೋದನೆ ಬಾಕಿ', approveProduct: 'ಉತ್ಪನ್ನ ಅನುಮೋದಿಸಿ', rejectProduct: 'ಬದಲಾವಣೆ ಕೇಳಿ', lowStock: 'ಕಡಿಮೆ ಸಂಗ್ರಹ', imageSignal: 'ಚಿತ್ರ ಸಂಕೇತ' },
  ml: { productDetails: 'ഉൽപ്പന്നത്തിന്റെ വിശദാംശങ്ങൾ', viewDetails: 'വിശദാംശങ്ങൾ കാണുക', stock: 'ശേഖരം', available: 'ലഭ്യമാണ്', outOfStock: 'ശേഖരം തീർന്നു', editProduct: 'ഉൽപ്പന്നം തിരുത്തുക', saveProduct: 'ഉൽപ്പന്നം സേവ് ചെയ്യുക', productPending: 'അഡ്മിൻ അംഗീകാരത്തിനായി കാത്തിരിക്കുന്നു', priceRange: 'നിർദ്ദേശിച്ച വില പരിധി', sellerContact: 'വിൽപ്പനക്കാരന്റെ ബന്ധപ്പെടാനുള്ള വിവരം', simpleDescription: 'ലളിതമായ വിവരണം', cancelOrder: 'ഓർഡർ റദ്ദാക്കുക', confirmOrder: 'ഓർഡർ സ്ഥിരീകരിക്കുക', orderCancelled: 'ഓർഡർ റദ്ദാക്കി', addressBook: 'വിലാസ പുസ്തകം', deliveryAddress: 'ഡെലിവറി വിലാസം', manageAddress: 'വിലാസം നിയന്ത്രിക്കുക', notifications: 'അറിയിപ്പുകൾ', noNotifications: 'പുതിയ അറിയിപ്പുകളില്ല.', markRead: 'വായിച്ചതായി അടയാളപ്പെടുത്തുക', pendingApproval: 'അംഗീകാരം കാത്തിരിക്കുന്നു', approveProduct: 'ഉൽപ്പന്നം അംഗീകരിക്കുക', rejectProduct: 'മാറ്റം ആവശ്യപ്പെടുക', lowStock: 'കുറഞ്ഞ ശേഖരം', imageSignal: 'ചിത്ര സൂചന' },
  pa: { productDetails: 'ਉਤਪਾਦ ਵੇਰਵੇ', viewDetails: 'ਵੇਰਵੇ ਵੇਖੋ', stock: 'ਸਟਾਕ', available: 'ਉਪਲਬਧ', outOfStock: 'ਸਟਾਕ ਖਤਮ', editProduct: 'ਉਤਪਾਦ ਸੋਧੋ', saveProduct: 'ਉਤਪਾਦ ਸੰਭਾਲੋ', productPending: 'ਐਡਮਿਨ ਮਨਜ਼ੂਰੀ ਦੀ ਉਡੀਕ', priceRange: 'ਸੁਝਾਈ ਕੀਮਤ ਸੀਮਾ', sellerContact: 'ਵਿਕਰੇਤਾ ਸੰਪਰਕ', simpleDescription: 'ਸੌਖਾ ਵੇਰਵਾ', cancelOrder: 'ਆਰਡਰ ਰੱਦ ਕਰੋ', confirmOrder: 'ਆਰਡਰ ਦੀ ਪੁਸ਼ਟੀ ਕਰੋ', orderCancelled: 'ਆਰਡਰ ਰੱਦ ਹੋ ਗਿਆ', addressBook: 'ਪਤਾ ਕਿਤਾਬ', deliveryAddress: 'ਡਿਲੀਵਰੀ ਪਤਾ', manageAddress: 'ਪਤਾ ਸੰਭਾਲੋ', notifications: 'ਸੂਚਨਾਵਾਂ', noNotifications: 'ਕੋਈ ਨਵੀਂ ਸੂਚਨਾ ਨਹੀਂ।', markRead: 'ਪੜ੍ਹਿਆ ਨਿਸ਼ਾਨ ਲਗਾਓ', pendingApproval: 'ਮਨਜ਼ੂਰੀ ਬਾਕੀ', approveProduct: 'ਉਤਪਾਦ ਮਨਜ਼ੂਰ ਕਰੋ', rejectProduct: 'ਤਬਦੀਲੀ ਮੰਗੋ', lowStock: 'ਘੱਟ ਸਟਾਕ', imageSignal: 'ਤਸਵੀਰ ਸੰਕੇਤ' },
  or: { productDetails: 'ଉତ୍ପାଦ ବିବରଣୀ', viewDetails: 'ବିବରଣୀ ଦେଖନ୍ତୁ', stock: 'ଷ୍ଟକ୍', available: 'ଉପଲବ୍ଧ', outOfStock: 'ଷ୍ଟକ୍ ଶେଷ', editProduct: 'ଉତ୍ପାଦ ସମ୍ପାଦନା କରନ୍ତୁ', saveProduct: 'ଉତ୍ପାଦ ସଞ୍ଚୟ କରନ୍ତୁ', productPending: 'ଆଡମିନ୍ ଅନୁମୋଦନ ଅପେକ୍ଷାରେ', priceRange: 'ପ୍ରସ୍ତାବିତ ମୂଲ୍ୟ ସୀମା', sellerContact: 'ବିକ୍ରେତା ସମ୍ପର୍କ', simpleDescription: 'ସରଳ ବିବରଣୀ', cancelOrder: 'ଅର୍ଡର ବାତିଲ କରନ୍ତୁ', confirmOrder: 'ଅର୍ଡର ନିଶ୍ଚିତ କରନ୍ତୁ', orderCancelled: 'ଅର୍ଡର ବାତିଲ ହୋଇଛି', addressBook: 'ଠିକଣା ପୁସ୍ତକ', deliveryAddress: 'ଡେଲିଭରି ଠିକଣା', manageAddress: 'ଠିକଣା ପରିଚାଳନା କରନ୍ତୁ', notifications: 'ବିଜ୍ଞପ୍ତି', noNotifications: 'କୌଣସି ନୂଆ ବିଜ୍ଞପ୍ତି ନାହିଁ।', markRead: 'ପଢ଼ା ଭାବେ ଚିହ୍ନିତ କରନ୍ତୁ', pendingApproval: 'ଅନୁମୋଦନ ବାକି', approveProduct: 'ଉତ୍ପାଦ ଅନୁମୋଦନ କରନ୍ତୁ', rejectProduct: 'ପରିବର୍ତ୍ତନ ମାଗନ୍ତୁ', lowStock: 'କମ୍ ଷ୍ଟକ୍', imageSignal: 'ଚିତ୍ର ସଙ୍କେତ' },
  as: { productDetails: 'সামগ্ৰীৰ বিৱৰণ', viewDetails: 'বিৱৰণ চাওক', stock: 'মজুত', available: 'উপলব্ধ', outOfStock: 'মজুত শেষ', editProduct: 'সামগ্ৰী সম্পাদনা কৰক', saveProduct: 'সামগ্ৰী সংৰক্ষণ কৰক', productPending: 'এডমিন অনুমোদনৰ অপেক্ষাত', priceRange: 'প্ৰস্তাৱিত মূল্য পৰিসৰ', sellerContact: 'বিক্ৰেতাৰ যোগাযোগ', simpleDescription: 'সহজ বিৱৰণ', cancelOrder: 'অৰ্ডাৰ বাতিল কৰক', confirmOrder: 'অৰ্ডাৰ নিশ্চিত কৰক', orderCancelled: 'অৰ্ডাৰ বাতিল কৰা হৈছে', addressBook: 'ঠিকনা পুথি', deliveryAddress: 'ডেলিভাৰী ঠিকনা', manageAddress: 'ঠিকনা পৰিচালনা কৰক', notifications: 'জাননী', noNotifications: 'নতুন জাননী নাই।', markRead: 'পঢ়া বুলি চিহ্নিত কৰক', pendingApproval: 'অনুমোদন বাকী', approveProduct: 'সামগ্ৰী অনুমোদন কৰক', rejectProduct: 'পৰিৱৰ্তন বিচাৰক', lowStock: 'কম মজুত', imageSignal: 'চিত্ৰ সংকেত' }
};
Object.entries(featureLanguageLabels).forEach(([code, labels]) => { Object.assign(commonCopy[code], labels); });
Object.values(commonCopy).forEach((labels) => Object.assign(labels, { payment: 'Payment', paymentReady: 'Payment is ready', paymentProvider: 'Payment provider', trackingNumber: 'Tracking number', returnOrder: 'Request return', reportIssue: 'Report issue', messageSeller: 'Message seller', messageBuyer: 'Message buyer', sendMessage: 'Send message', adminCases: 'Cases to review', openReturns: 'Open returns', openDisputes: 'Open disputes', pendingOrders: 'Pending orders', paymentFailures: 'Payment failures', unitsSold: 'Units sold', averageOrderValue: 'Average order value', topProduct: 'Top product', auditLog: 'Recent activity', noCases: 'No cases to review.', demoPaymentNote: 'Demo payment is marked paid. Connect a payment provider before launch.' }));
Object.values(commonCopy).forEach((labels) => Object.assign(labels, {
  publishedPendingDraft: 'Published, pending, and draft products', buyerOrders: 'Buyer orders', excludingCancelled: 'Excluding cancelled orders', lowStockAlerts: 'Low-stock alerts',
  businessOverview: 'Business overview', clearBusinessSignals: 'Clear business signals', salesReviewsInventoryCases: 'Sales, reviews, inventory, and buyer cases in one view.',
  sellerRating: 'Seller rating', wholesaleCases: 'Wholesale cases', customerCases: 'Customer cases', returnRequests: 'Return requests', seeBuyerReturn: 'See buyer reason, details, and current return status.',
  noOpenReturns: 'No open return requests.', draftPublishMonitor: 'Draft, publish, edit, and monitor stock.', productsCount: 'products', wholesale: 'Wholesale', bulkOrderRequests: 'Bulk order requests', respondBulk: 'Respond to buyers who need ten or more items.', noWholesale: 'No wholesale requests yet.', buyerRelationships: 'No buyer relationships yet.', sellerVerification: 'Seller verification', verified: 'verified',
  signalsBetter: 'Signals for better decisions.', marketGrounded: 'The market, with its feet on the ground', marketDescription: 'A lightweight view of what people are browsing and the price bands that feel familiar. Useful direction — not a promise of demand.', illustrativeData: 'Illustrative, rule-based data', updatedNow: 'updated just now', whatNoticed: 'What is getting noticed', relativeCategory: 'Relative category activity on KALAA', fairStartingRange: 'A fair starting range', suggestedBands: 'Suggested bands by category, based on listing heuristics', estimatorNote: 'The estimator combines category base values with simple material and complexity signals. It is intentionally explainable, not a trained ML forecast.', noAdditionalDetails: 'No additional details provided.', noProductsYet: 'No products yet. Add your first product.', firstOrderHere: 'Your first order will appear here with buyer details.'
}));
const dashboardLanguageLabels = {
  hi: { publishedPendingDraft: 'प्रकाशित, लंबित और ड्राफ्ट उत्पाद', buyerOrders: 'खरीदारों के ऑर्डर', excludingCancelled: 'रद्द ऑर्डर छोड़कर', lowStockAlerts: 'कम स्टॉक अलर्ट', businessOverview: 'व्यवसाय का अवलोकन', clearBusinessSignals: 'व्यवसाय के स्पष्ट संकेत', salesReviewsInventoryCases: 'बिक्री, समीक्षाएँ, इन्वेंटरी और खरीदार मामले एक ही जगह।', sellerRating: 'विक्रेता रेटिंग', wholesaleCases: 'थोक मामले', customerCases: 'ग्राहक मामले', returnRequests: 'वापसी अनुरोध', seeBuyerReturn: 'खरीदार का कारण, विवरण और वर्तमान स्थिति देखें।', noOpenReturns: 'कोई खुला वापसी अनुरोध नहीं।', draftPublishMonitor: 'ड्राफ्ट, प्रकाशित करें, संपादित करें और स्टॉक देखें।', productsCount: 'उत्पाद', wholesale: 'थोक', bulkOrderRequests: 'थोक ऑर्डर अनुरोध', respondBulk: 'दस या अधिक वस्तुओं की जरूरत वाले खरीदारों को जवाब दें।', noWholesale: 'अभी कोई थोक अनुरोध नहीं।', buyerRelationships: 'अभी कोई खरीदार संबंध नहीं।', sellerVerification: 'विक्रेता सत्यापन', verified: 'सत्यापित', signalsBetter: 'बेहतर निर्णयों के लिए संकेत।', marketGrounded: 'जमीनी हकीकत वाला बाजार', marketDescription: 'लोग क्या देख रहे हैं और कौन-सी कीमतें परिचित लगती हैं, इसका सरल दृश्य। यह दिशा है, मांग का वादा नहीं।', illustrativeData: 'उदाहरणात्मक, नियम-आधारित डेटा', updatedNow: 'अभी अपडेट हुआ', whatNoticed: 'किस पर ध्यान दिया जा रहा है', relativeCategory: 'KALAA पर श्रेणी गतिविधि', fairStartingRange: 'उचित शुरुआती सीमा', suggestedBands: 'लिस्टिंग नियमों के आधार पर श्रेणीवार सुझाई गई सीमाएँ', estimatorNote: 'अनुमानक श्रेणी, सामग्री और जटिलता के संकेतों को मिलाता है। यह समझाने योग्य है, प्रशिक्षित ML पूर्वानुमान नहीं।' },
  mr: { publishedPendingDraft: 'प्रकाशित, प्रलंबित आणि मसुदा उत्पादने', buyerOrders: 'खरेदीदारांच्या ऑर्डर्स', excludingCancelled: 'रद्द केलेल्या ऑर्डर्स वगळून', lowStockAlerts: 'कमी साठ्याचे इशारे', businessOverview: 'व्यवसायाचा आढावा', clearBusinessSignals: 'व्यवसायाचे स्पष्ट संकेत', salesReviewsInventoryCases: 'विक्री, पुनरावलोकने, साठा आणि खरेदीदारांची प्रकरणे एका दृश्यात.', sellerRating: 'विक्रेता रेटिंग', wholesaleCases: 'घाऊक प्रकरणे', customerCases: 'ग्राहकांची प्रकरणे', returnRequests: 'परताव्याच्या विनंत्या', seeBuyerReturn: 'खरेदीदाराचे कारण, तपशील आणि सध्याची परतावा स्थिती पहा.', noOpenReturns: 'परताव्याच्या खुल्या विनंत्या नाहीत.', draftPublishMonitor: 'मसुदा, प्रकाशित, संपादित करा आणि साठ्यावर लक्ष ठेवा.', productsCount: 'उत्पादने', wholesale: 'घाऊक', bulkOrderRequests: 'मोठ्या ऑर्डरच्या विनंत्या', respondBulk: 'दहा किंवा अधिक वस्तू हव्या असलेल्या खरेदीदारांना उत्तर द्या.', noWholesale: 'घाऊक विनंत्या अद्याप नाहीत.', buyerRelationships: 'खरेदीदारांशी संबंध अद्याप नाहीत.', sellerVerification: 'विक्रेता पडताळणी', verified: 'पडताळलेले', signalsBetter: 'चांगल्या निर्णयांसाठी संकेत.', marketGrounded: 'जमिनीवर आधारित बाजारपेठ', marketDescription: 'लोक काय पाहत आहेत आणि कोणत्या किंमत पट्ट्या परिचित वाटतात याचे सोपे दृश्य. ही दिशा आहे, मागणीचे आश्वासन नाही.', illustrativeData: 'उदाहरणात्मक, नियमाधारित डेटा', updatedNow: 'आत्ताच अपडेट केले', whatNoticed: 'कशाकडे लक्ष दिले जात आहे', relativeCategory: 'KALAA वरील श्रेणी क्रियाकलाप', fairStartingRange: 'योग्य सुरुवातीची श्रेणी', suggestedBands: 'लिस्टिंग नियमांवर आधारित श्रेणीनुसार सुचवलेल्या पट्ट्या', estimatorNote: 'अंदाजक श्रेणी, साहित्य आणि गुंतागुंतीचे संकेत एकत्र करतो. हे समजण्यास सोपे आहे; प्रशिक्षित ML अंदाज नाही.' },
  ta: { publishedPendingDraft: 'வெளியிடப்பட்ட, நிலுவையில் உள்ள மற்றும் வரைவு பொருட்கள்', buyerOrders: 'வாங்குபவர் ஆர்டர்கள்', excludingCancelled: 'ரத்து செய்யப்பட்ட ஆர்டர்களைத் தவிர்த்து', lowStockAlerts: 'குறைந்த கையிருப்பு எச்சரிக்கைகள்', businessOverview: 'வணிக மேலோட்டம்', clearBusinessSignals: 'தெளிவான வணிகக் குறிப்புகள்', salesReviewsInventoryCases: 'விற்பனை, மதிப்புரைகள், கையிருப்பு மற்றும் வாங்குபவர் வழக்குகள் ஒரே இடத்தில்.', sellerRating: 'விற்பனையாளர் மதிப்பீடு', wholesaleCases: 'மொத்த விற்பனை வழக்குகள்', customerCases: 'வாடிக்கையாளர் வழக்குகள்', returnRequests: 'திரும்பப்பெறும் கோரிக்கைகள்', seeBuyerReturn: 'வாங்குபவர் காரணம், விவரங்கள் மற்றும் தற்போதைய நிலையைப் பாருங்கள்.', noOpenReturns: 'திறந்த திரும்பப்பெறும் கோரிக்கைகள் இல்லை.', draftPublishMonitor: 'வரைவு, வெளியீடு, திருத்தம் மற்றும் கையிருப்பைக் கண்காணிக்கவும்.', productsCount: 'பொருட்கள்', wholesale: 'மொத்த விற்பனை', bulkOrderRequests: 'மொத்த ஆர்டர் கோரிக்கைகள்', respondBulk: 'பத்து அல்லது அதற்கு மேற்பட்ட பொருட்கள் தேவைப்படும் வாங்குபவர்களுக்கு பதிலளிக்கவும்.', noWholesale: 'மொத்த கோரிக்கைகள் இன்னும் இல்லை.', buyerRelationships: 'வாங்குபவர் தொடர்புகள் இன்னும் இல்லை.', sellerVerification: 'விற்பனையாளர் சரிபார்ப்பு', verified: 'சரிபார்க்கப்பட்டது', signalsBetter: 'சிறந்த முடிவுகளுக்கான குறிப்புகள்.', marketGrounded: 'நிலத்தில் வேரூன்றிய சந்தை', marketDescription: 'மக்கள் எதைப் பார்க்கிறார்கள் மற்றும் பழக்கமான விலை வரம்புகளின் எளிய பார்வை. இது வழிகாட்டுதல் மட்டுமே; தேவைக்கான வாக்குறுதி அல்ல.', illustrativeData: 'எடுத்துக்காட்டு, விதி சார்ந்த தரவு', updatedNow: 'இப்போதே புதுப்பிக்கப்பட்டது', whatNoticed: 'எது கவனிக்கப்படுகிறது', relativeCategory: 'KALAA வகை செயல்பாடு', fairStartingRange: 'நியாயமான தொடக்க வரம்பு', suggestedBands: 'பட்டியல் விதிகளின் அடிப்படையில் வகை வாரியான வரம்புகள்', estimatorNote: 'மதிப்பீட்டாளர் வகை, பொருள் மற்றும் சிக்கலான தன்மை குறிப்புகளை இணைக்கிறது. இது விளக்கக்கூடியது; பயிற்சி பெற்ற ML கணிப்பு அல்ல.' },
  te: { publishedPendingDraft: 'ప్రచురించిన, పెండింగ్ మరియు డ్రాఫ్ట్ ఉత్పత్తులు', buyerOrders: 'కొనుగోలుదారుల ఆర్డర్లు', excludingCancelled: 'రద్దు చేసిన ఆర్డర్లను మినహాయించి', lowStockAlerts: 'తక్కువ స్టాక్ హెచ్చరికలు', businessOverview: 'వ్యాపార అవలోకనం', clearBusinessSignals: 'స్పష్టమైన వ్యాపార సంకేతాలు', salesReviewsInventoryCases: 'అమ్మకాలు, సమీక్షలు, ఇన్వెంటరీ మరియు కొనుగోలుదారు కేసులు ఒకే చోట.', sellerRating: 'విక్రేత రేటింగ్', wholesaleCases: 'హోల్‌సేల్ కేసులు', customerCases: 'కస్టమర్ కేసులు', returnRequests: 'రిటర్న్ అభ్యర్థనలు', seeBuyerReturn: 'కొనుగోలుదారు కారణం, వివరాలు మరియు ప్రస్తుత స్థితిని చూడండి.', noOpenReturns: 'తెరిచి ఉన్న రిటర్న్ అభ్యర్థనలు లేవు.', draftPublishMonitor: 'డ్రాఫ్ట్, ప్రచురణ, సవరణ మరియు స్టాక్‌ను పర్యవేక్షించండి.', productsCount: 'ఉత్పత్తులు', wholesale: 'హోల్‌సేల్', bulkOrderRequests: 'బల్క్ ఆర్డర్ అభ్యర్థనలు', respondBulk: 'పది లేదా అంతకంటే ఎక్కువ వస్తువులు కోరే కొనుగోలుదారులకు స్పందించండి.', noWholesale: 'ఇంకా హోల్‌సేల్ అభ్యర్థనలు లేవు.', buyerRelationships: 'ఇంకా కొనుగోలుదారు సంబంధాలు లేవు.', sellerVerification: 'విక్రేత ధృవీకరణ', verified: 'ధృవీకరించబడింది', signalsBetter: 'మెరుగైన నిర్ణయాల కోసం సంకేతాలు.', marketGrounded: 'వాస్తవాలపై నిలిచిన మార్కెట్', marketDescription: 'ప్రజలు ఏమి చూస్తున్నారు మరియు పరిచయమైన ధర పరిధుల సులభ దృశ్యం. ఇది మార్గదర్శకం మాత్రమే; డిమాండ్ హామీ కాదు.', illustrativeData: 'ఉదాహరణాత్మక, నియమ ఆధారిత డేటా', updatedNow: 'ఇప్పుడే నవీకరించబడింది', whatNoticed: 'ఏది గమనించబడుతోంది', relativeCategory: 'KALAA వర్గ కార్యకలాపం', fairStartingRange: 'న్యాయమైన ప్రారంభ పరిధి', suggestedBands: 'లిస్టింగ్ నియమాల ఆధారంగా వర్గాల వారీ ధర పరిధులు', estimatorNote: 'అంచనా వర్గం, పదార్థం మరియు క్లిష్టత సంకేతాలను కలుపుతుంది. ఇది వివరించగలిగేది; శిక్షణ పొందిన ML అంచనా కాదు.' }
};
Object.entries(dashboardLanguageLabels).forEach(([code, labels]) => Object.assign(commonCopy[code], labels));
Object.assign(commonCopy.hi, { noAdditionalDetails: 'कोई अतिरिक्त विवरण नहीं दिया गया।', noProductsYet: 'अभी कोई उत्पाद नहीं। अपना पहला उत्पाद जोड़ें।', firstOrderHere: 'आपका पहला ऑर्डर खरीदार के विवरण के साथ यहाँ दिखेगा।' });
Object.assign(commonCopy.mr, { noAdditionalDetails: 'अतिरिक्त तपशील दिलेला नाही.', noProductsYet: 'अद्याप उत्पादने नाहीत. तुमचे पहिले उत्पादन जोडा.', firstOrderHere: 'तुमची पहिली ऑर्डर खरेदीदारांच्या तपशीलांसह येथे दिसेल.' });
Object.assign(commonCopy.ta, { noAdditionalDetails: 'கூடுதல் விவரங்கள் வழங்கப்படவில்லை.', noProductsYet: 'இன்னும் பொருட்கள் இல்லை. உங்கள் முதல் பொருளைச் சேர்க்கவும்.', firstOrderHere: 'உங்கள் முதல் ஆர்டர் வாங்குபவர் விவரங்களுடன் இங்கே தோன்றும்.' });
Object.assign(commonCopy.te, { noAdditionalDetails: 'అదనపు వివరాలు అందించబడలేదు.', noProductsYet: 'ఇంకా ఉత్పత్తులు లేవు. మీ మొదటి ఉత్పత్తిని జోడించండి.', firstOrderHere: 'మీ మొదటి ఆర్డర్ కొనుగోలుదారు వివరాలతో ఇక్కడ కనిపిస్తుంది.' });

function sellerLanguage() {
  const language = state.user ? state.user.preferredLanguage || state.language : state.language || 'en';
  return sellerLanguages.some((item) => item.code === language) ? language : 'en';
}

function tr(key) { const language = sellerLanguage(); const roleCopy = state.user?.role === 'seller' ? sellerCopy[language]?.[key] : null; return roleCopy || commonCopy[language]?.[key] || commonCopy.en[key] || sellerCopy.en[key] || key; }

function languageOptions(selected) { return sellerLanguages.map((item) => `<option value="${item.code}" ${item.code === selected ? 'selected' : ''}>${item.nativeLabel} · ${item.label}</option>`).join(''); }

function languageName(code) { const item = sellerLanguages.find((language) => language.code === code); return item ? `${item.nativeLabel} · ${item.label}` : 'English'; }

function sellerLanguagePicker() {
  return `<label class="language-picker ${state.user ? '' : 'guest-language-picker'}"><span>${escapeHtml(tr('language'))}</span><select id="interfaceLanguageSelect" aria-label="${escapeHtml(tr('chooseLanguage'))}">${languageOptions(sellerLanguage())}</select></label>`;
}

function translateRenderedText(value) {
  const language = sellerLanguage();
  const source = commonCopy.en;
  const target = commonCopy[language] || source;
  return Object.entries(source).sort(([, first], [, second]) => second.length - first.length).reduce((result, [key, english]) => {
    const translated = target[key];
    return translated && translated !== english ? result.split(english).join(translated) : result;
  }, value);
}

function localizeRenderedApp() {
  const walker = document.createTreeWalker(app, NodeFilter.SHOW_TEXT);
  const textNodes = [];
  while (walker.nextNode()) textNodes.push(walker.currentNode);
  textNodes.forEach((node) => { node.nodeValue = translateRenderedText(node.nodeValue); });
  app.querySelectorAll('input[placeholder], textarea[placeholder], [aria-label]').forEach((element) => {
    if (element.placeholder) element.placeholder = translateRenderedText(element.placeholder);
    if (element.getAttribute('aria-label')) element.setAttribute('aria-label', translateRenderedText(element.getAttribute('aria-label')));
  });
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>'"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[character]));
}

function money(value) { return `₹${Number(value || 0).toLocaleString('en-IN')}`; }

function avatar(user, className = '') {
  const initials = user?.initials || String(user?.name || 'KA').split(' ').map((word) => word[0]).join('').slice(0, 2).toUpperCase();
  if (user?.profilePhoto) return `<span class="avatar avatar-photo ${escapeHtml(user?.accent || className)}"><img src="${escapeHtml(user.profilePhoto)}" alt="${escapeHtml(user.name || 'Profile picture')}" /></span>`;
  return `<span class="avatar ${escapeHtml(user?.accent || className)}">${escapeHtml(initials)}</span>`;
}

function profileAvatar(user, interactive = false) {
  const initials = user?.initials || String(user?.name || 'KA').split(' ').map((word) => word[0]).join('').slice(0, 2).toUpperCase();
  const content = user?.profilePhoto ? `<img src="${escapeHtml(user.profilePhoto)}" alt="${escapeHtml(user.name || 'Profile picture')}" />` : escapeHtml(initials);
  if (interactive) return `<button type="button" class="profile-avatar profile-avatar-button" data-action="toggle-photo-menu" aria-label="Edit profile photo">${content}<span class="profile-avatar-edit">✎</span></button>`;
  return user?.profilePhoto ? `<div class="profile-avatar profile-avatar-photo">${content}</div>` : `<div class="profile-avatar">${content}</div>`;
}

function currentView(view) { return state.view === view ? 'active' : ''; }

function roleLabel(role) { return ({ buyer: tr('buyer'), seller: tr('seller'), admin: tr('admin') }[role] || 'Guest'); }

function passwordStrength(value) {
  const password = String(value || '');
  const checks = [password.length >= 8, /[A-Z]/.test(password), /[a-z]/.test(password), /[0-9]/.test(password), /[^A-Za-z0-9]/.test(password)];
  const score = checks.filter(Boolean).length;
  return { checks, score, label: score < 3 ? 'Needs work' : score < 5 ? 'Getting stronger' : 'Strong password' };
}

function emailStatusMarkup() {
  const status = state.authEmailStatus;
  if (!status?.message) return '';
  const message = state.authMode === 'login' && status.valid ? (status.exists ? 'कला हाट account found. Enter your password.' : 'No कला हाट account found for this email. Create an account.') : status.message;
  return `<div id="authEmailStatus" class="auth-email-status ${status.exists ? 'exists' : status.valid ? 'available' : 'invalid'}" role="status">${escapeHtml(message)}</div>`;
}

function passwordStrengthMarkup() {
  if (state.authMode !== 'signup') return '';
  const strength = passwordStrength(state.authPasswordDraft);
  const labels = ['8+ characters', 'Uppercase letter', 'Lowercase letter', 'Number', 'Special character'];
  return `<div class="password-meter"><div class="password-meter-head"><span>Password strength</span><strong class="strength-${strength.score}">${strength.score ? strength.label : 'Start typing'}</strong></div><div class="password-bars">${strength.checks.map((passed) => `<span class="${passed ? 'passed' : ''}"></span>`).join('')}</div><div class="password-rules">${labels.map((label, index) => `<span class="${strength.checks[index] ? 'passed' : ''}">${strength.checks[index] ? '✓' : '○'} ${label}</span>`).join('')}</div></div>`;
}

function navItems() {
  const labels = {
    en: { discover: 'Home', explore: 'Find Crafts', insights: "What's Selling", dashboard: 'My Shop', studio: 'Make & Sell' },
    hi: { discover: 'होम', explore: 'शिल्प खोजें', insights: 'क्या बिक रहा है', dashboard: 'मेरी दुकान', studio: 'बनाएँ और बेचें' },
    ta: { discover: 'முகப்பு', explore: 'கைவினைப் பொருட்கள்', insights: 'எது விற்கிறது', dashboard: 'என் கடை', studio: 'உருவாக்கி விற்கவும்' },
    te: { discover: 'హోమ్', explore: 'కళాకృతులను కనుగొనండి', insights: 'ఏవి అమ్ముడవుతున్నాయి', dashboard: 'నా దుకాణం', studio: 'తయారు చేసి అమ్మండి' }
  };
  const localized = labels[sellerLanguage()] || labels.en;
  const label = (key, fallback) => localized[key] || tr(fallback);
  if (state.user?.role === 'admin') return [[label('discover', 'discover'), 'home', 'home'], [label('explore', 'explore'), 'explore', 'explore'], [tr('adminPortal'), 'admin', 'admin']];
  if (state.user?.role === 'seller') return [[label('discover', 'discover'), 'home', 'home'], [label('explore', 'explore'), 'explore', 'explore'], [label('insights', 'insights'), 'insights', 'insights'], [label('dashboard', 'dashboard'), 'seller-dashboard', 'seller'], [label('studio', 'studio'), 'studio', 'studio']];
  if (state.user?.role === 'buyer') return [[label('discover', 'discover'), 'home', 'home'], [label('explore', 'explore'), 'explore', 'explore'], [label('insights', 'insights'), 'insights', 'insights'], [tr('cart'), 'cart', 'cart'], [tr('orders'), 'orders', 'orders']];
  return [[label('discover', 'discover'), 'home', 'home'], [label('explore', 'explore'), 'explore', 'explore'], [label('insights', 'insights'), 'insights', 'insights']];
}

function notificationButton() {
  const unread = state.notifications.filter((notification) => !notification.read).length;
  return `<div class="notification-wrap"><button class="icon-button notification-button" type="button" data-action="toggle-notifications" aria-label="${escapeHtml(tr('notifications'))}">♢${unread ? `<span class="notification-count">${unread}</span>` : ''}</button>${state.notificationOpen ? renderNotificationCenter() : ''}</div>`;
}

function renderNotificationCenter() {
  return `<div class="notification-center"><div class="notification-head"><strong>${tr('notifications')}</strong><button class="text-link" data-action="mark-all-notifications">${tr('markRead')}</button></div>${state.notifications.length ? state.notifications.slice(0, 8).map((notification) => `<button type="button" class="notification-item ${notification.read ? '' : 'unread'}" data-action="mark-notification" data-id="${escapeHtml(notification.id)}"><span class="notification-dot ${escapeHtml(notification.type || 'info')}"></span><span><strong>${escapeHtml(notification.title)}</strong><small>${escapeHtml(notification.message)}</small><em>${new Date(notification.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</em></span></button>`).join('') : `<div class="notification-empty">${tr('noNotifications')}</div>`}</div>`;
}

function shell(content, viewChanged = false) {
  const userArea = state.user
    ? `<button class="user-chip account-chip" data-action="${state.user.role === 'admin' ? 'logout' : 'account'}">${avatar(state.user, state.user.accent)}<span>${tr('myAccount')}</span><small class="role-badge">${roleLabel(state.user.role)}</small></button>`
    : `<button class="btn btn-ghost btn-small sign-in-button" data-action="open-auth">${tr('signIn')}</button>`;
  const isHome = state.view === 'home';
  const editorialVideo = `<video class="bg-video ${isHome ? 'is-home-video' : 'bg-video-internal'}" src="https://zxdefgavgwfxastwmmjm.supabase.co/storage/v1/object/public/assets/stillwater.mp4" muted loop playsinline preload="auto" aria-hidden="true"></video>`;
  const homeBackdrop = isHome ? `${editorialVideo}<div class="scrim" aria-hidden="true"></div><div class="blur-mask" aria-hidden="true"></div>` : `<div class="internal-backdrop" aria-hidden="true">${editorialVideo}<div class="internal-scrim"></div><div class="internal-blur"></div><div class="internal-glow"></div></div>`;
  const homeFooter = isHome ? `<footer id="editorialFooter" class="editorial-footer"><span></span><small>कला हाट — CRAFT, DISCOVERED WITH PURPOSE</small><span></span></footer>` : '';
  return `<div class="app-shell ${isHome ? 'home-shell' : 'app-shell-inner'} ${viewChanged ? 'view-enter' : ''}">${homeBackdrop}<header class="topbar"><button class="brand" data-action="home" aria-label="कला हाट home"><span class="brand-mark" aria-hidden="true"></span><span class="brand-wordmark">कला हाट</span><span class="brand-note">INDIAN HANDICRAFT MARKETPLACE</span></button><nav class="main-nav" aria-label="Primary navigation">${navItems().map(([label, action, view], index) => `<button class="nav-link rise nav-rise-${index}" data-action="${action}">${label}</button>`).join('')}</nav><div class="top-actions">${sellerLanguagePicker()}${state.user ? notificationButton() : ''}${userArea}</div></header><main id="appMain" class="container ${isHome ? 'home-container' : ''}">${content}</main>${homeFooter}${state.modal ? renderAuthModal() : ''}${state.caseModal ? renderCaseModal() : ''}</div>`;
}

let stillwaterVideoRef = null;
let stillwaterStartTimer = null;

function scheduleStillwaterVideo() {
  const video = document.querySelector('.bg-video');
  if (!video) return;
  if (stillwaterVideoRef === video && video.dataset.stillwaterStarted === '1') {
    const retry = video.play();
    if (retry?.catch) retry.catch(() => {});
    return;
  }
  stillwaterVideoRef = video;
  video.dataset.stillwaterStarted = '1';
  video.muted = true;
  video.defaultMuted = true;
  video.playsInline = true;
  video.preload = 'auto';
  const ready = () => {
    video.classList.add('is-ready');
    document.documentElement.classList.remove('video-unavailable');
    const result = video.play();
    if (result?.catch) result.catch(() => {});
  };
  const recover = () => {
    document.documentElement.classList.remove('video-unavailable');
    try { video.load(); const result = video.play(); if (result?.catch) result.catch(() => {}); } catch {}
  };
  video.addEventListener('loadeddata', ready);
  video.addEventListener('canplay', ready);
  video.addEventListener('playing', () => document.documentElement.classList.remove('video-unavailable'));
  video.addEventListener('stalled', recover);
  video.addEventListener('waiting', () => { if (video.paused) { const result = video.play(); if (result?.catch) result.catch(() => {}); } });
  video.addEventListener('error', () => {
    document.documentElement.classList.remove('video-unavailable');
    // Keep the paper backdrop visible while retrying the remote media. A transient
    // network error must never permanently hide the video for the whole SPA.
    clearTimeout(stillwaterStartTimer);
    stillwaterStartTimer = setTimeout(recover, 1200);
  });
  clearTimeout(stillwaterStartTimer);
  const start = () => {
    if (!document.contains(video)) { stillwaterVideoRef = null; return; }
    try { video.load(); const result = video.play(); if (result?.catch) result.catch(() => {}); } catch {}
  };
  const idle = window.requestIdleCallback;
  if (typeof idle === 'function') idle(start, { timeout: 700 });
  else stillwaterStartTimer = setTimeout(start, 250);
}

let lastRenderedView = null;
let lastRenderedRole = null;

function render() {
  const views = { home: renderHomeEnhanced, explore: renderExplore, studio: renderStudio, pipeline: renderPipeline, review: renderReview, profile: renderProfileEnhanced, product: renderProductDetailEnhanced, insights: renderInsights, cart: renderCartWithPayment, orders: renderOrders, messages: renderMessages, account: renderAccountEnhanced, seller: renderSellerDashboardEnhanced, admin: renderAdmin };
  document.documentElement.lang = sellerLanguage();
  const viewChanged = lastRenderedView !== state.view;
  const roleChanged = lastRenderedRole !== (state.user?.role || 'guest');
  const content = (views[state.view] || renderHome)();
  let shellNode = app.querySelector('.app-shell');

  if (!shellNode || roleChanged) {
    app.innerHTML = shell(content, false);
    shellNode = app.querySelector('.app-shell');
  } else {
    shellNode.classList.toggle('home-shell', state.view === 'home');
    shellNode.classList.toggle('app-shell-inner', state.view !== 'home');
    const main = shellNode.querySelector('#appMain');
    if (main) {
      main.className = `container ${state.view === 'home' ? 'home-container' : ''}`;
      main.innerHTML = content;
    }
    const nav = shellNode.querySelector('.main-nav');
    if (nav) nav.innerHTML = navItems().map(([label, action], index) => `<button class="nav-link nav-rise-${index}" data-action="${action}">${label}</button>`).join('');
    const footer = shellNode.querySelector('#editorialFooter');
    if (footer) footer.style.display = state.view === 'home' ? 'flex' : 'none';
  }

  // One small entrance on route changes only. State updates never replay the motion.
  shellNode?.classList.remove('view-enter');
  if (viewChanged) shellNode?.classList.add('view-enter');

  const existingModal = shellNode?.querySelector('.modal-backdrop');
  const modalWanted = Boolean(state.modal || state.caseModal);
  if (existingModal && !modalWanted) existingModal.remove();
  if (modalWanted && shellNode && !existingModal) {
    shellNode.insertAdjacentHTML('beforeend', state.modal ? renderAuthModal() : renderCaseModal());
  }

  const video = shellNode?.querySelector('.bg-video');
  if (video) {
    video.classList.toggle('bg-video-internal', state.view !== 'home');
    video.classList.toggle('is-home-video', state.view === 'home');
  }

  lastRenderedView = state.view;
  lastRenderedRole = state.user?.role || 'guest';
  localizeRenderedApp();
  bindEvents();
  scheduleStillwaterVideo();
}

function renderRoleStrip() {
  if (state.user?.role === 'buyer') return `<div class="role-strip buyer-strip"><span class="strip-icon">◌</span><div><strong>${tr('shoppingAs')} ${escapeHtml(state.user.name.split(' ')[0])}</strong><span>${tr('cartDetails')}</span></div><button class="text-link" data-action="cart">${tr('openCart')} (${state.cart.count}) →</button></div>`;
  if (state.user?.role === 'seller') return `<div class="role-strip seller-strip"><span class="strip-icon">✦</span><div><strong>${tr('sellerWorkspace')}</strong><span>${tr('manageRelationships')}</span></div><button class="text-link" data-action="seller-dashboard">${tr('openDashboard')} →</button></div>`;
  return `<div class="role-strip guest-strip"><span class="strip-icon">◎</span><div><strong>${tr('madeByPeople')}</strong><span>Sign up as a buyer to save pieces and place orders, or as a seller to share your craft.</span></div><button class="text-link" data-action="open-auth">${tr('chooseYourPath')} →</button></div>`;
}



function aiStorageKey() { return `kalaa-ai-conversations:${state.user?.id || 'guest'}`; }
function persistAiConversations() {
  if (!state.user?.id) return;
  try { localStorage.setItem(aiStorageKey(), JSON.stringify(state.aiConversations.slice(0,20))); } catch {}
}
function loadAiConversations() {
  if (!state.user?.id) { state.aiConversations=[]; state.aiChat={messages:[],busy:false,ownerId:'guest',conversationId:null}; return; }
  try { state.aiConversations=JSON.parse(localStorage.getItem(aiStorageKey()) || '[]'); } catch { state.aiConversations=[]; }
  state.aiChat={messages:[],busy:false,ownerId:state.user.id,conversationId:null};
  state.aiHistoryOpen=false;
}
function deleteAiConversation(id) {
  if (!state.user?.id) return;
  state.aiConversations=state.aiConversations.filter(c=>c.id!==id);
  persistAiConversations();
  if(state.aiChat.conversationId===id) state.aiChat={messages:[],busy:false,ownerId:state.user.id,conversationId:null};
  render(); showToast('Conversation deleted.','success');
}
function saveCurrentAiConversation() {
  if (!state.user?.id) return;
  const messages=state.aiChat.messages || [];
  if (!messages.length) return;
  const id=state.aiChat.conversationId || `ai-${Date.now()}`;
  const firstUser=messages.find(m=>m.role==='user')?.text || 'New conversation';
  const conversation={id,title:firstUser.slice(0,52),messages,updatedAt:new Date().toISOString()};
  state.aiChat.conversationId=id;
  state.aiConversations=[conversation,...state.aiConversations.filter(c=>c.id!==id)].slice(0,20);
  persistAiConversations();
}
function startNewAiConversation() { saveCurrentAiConversation(); state.aiChat={messages:[],busy:false,ownerId:state.user?.id || 'guest',conversationId:null}; state.aiHistoryOpen=false; render(); }
function selectAiConversation(id) { const found=state.aiConversations.find(c=>c.id===id); if(!found) return; state.aiChat={messages:found.messages || [],busy:false,ownerId:state.user?.id || 'guest',conversationId:found.id}; state.aiHistoryOpen=false; render(); }

function renderAiHub() {
  const messages = state.aiChat.messages || [];
  const recommendations = state.aiRecommendations?.items || [];
  const recBusy = state.aiRecommendations?.busy;
  const history = state.aiConversations || [];
  return `<section class="studio-panel ai-hub" style="margin:28px 0">
    <div class="panel-heading ai-header"><div><div class="eyebrow">AI guide</div><h2>Ask कला हाट what fits.</h2><p>Ask a question, search the catalog, compare products, or add an item to your cart.</p></div><div class="ai-header-actions"><button class="btn btn-ghost btn-small" data-action="ai-new">＋ New chat</button><button class="btn btn-ghost btn-small" data-action="ai-history">History (${history.length})</button></div></div>
    ${state.aiHistoryOpen ? `<div class="ai-history-panel">${history.length ? history.map(c=>`<div class="ai-history-row ${c.id===state.aiChat.conversationId?'active':''}"><button class="ai-history-open" data-action="ai-select-history" data-id="${escapeHtml(c.id)}"><strong>${escapeHtml(c.title)}</strong><small>${new Date(c.updatedAt||Date.now()).toLocaleString('en-IN')}</small></button><button class="ai-history-delete" type="button" data-action="ai-delete-history" data-id="${escapeHtml(c.id)}" aria-label="Delete conversation">×</button></div>`).join('') : '<div class="muted">No saved conversations yet.</div>'}</div>` : ''}
    <div class="ai-hub-grid">
      <div>
        <div class="ai-chat-log" id="aiChatLog">${messages.length ? messages.map((item,index) => `<div class="ai-message ${item.role === 'user' ? 'user' : 'assistant'}"><div class="ai-message-head"><strong>${item.role === 'user' ? 'You' : 'कला हाट'}</strong>${item.role !== 'user' ? `<button class="text-link ai-speak" data-action="speak-ai" data-index="${index}">🔊 Listen</button>` : ''}</div><p>${escapeHtml(item.text)}</p>${item.role !== 'user' && item.showProducts && Array.isArray(item.productIds) && item.productIds.length ? `<div class="ai-inline-products">${item.productIds.slice(0,6).map(id => { const l=state.listings.find(x=>x.id===id); return l ? `<button class="ai-inline-product" data-action="product" data-id="${escapeHtml(l.id)}">${l.photoUrl ? `<img src="${escapeHtml(l.photoUrl)}" alt="">` : ''}<span><strong>${escapeHtml(l.aiTitle)}</strong><small>${money(l.suggestedPrice)}</small></span></button>` : ''; }).join('')}</div>` : ''}</div>`).join('') : `<div class="empty-state">Start a fresh conversation — try “show me gifts under ₹800”.</div>`}</div>
        <div class="ai-input-row"><input id="aiChatInput" maxlength="1200" placeholder="Ask about products, prices, gifts, or listings" /><button class="btn btn-ghost btn-small" data-action="voice-chat" ${state.voiceListening && state.voiceTarget === 'chat' ? '' : ''}>${state.voiceListening && state.voiceTarget === 'chat' ? '⏹ Stop' : '🎙 Voice'}</button><button class="btn btn-dark btn-small" data-action="ai-chat-send" ${state.aiChat.busy ? 'disabled' : ''}>${state.aiChat.busy ? 'Thinking…' : 'Ask'}</button></div>
      </div>
      <div>
        <label class="field-label" for="aiRecommendInput">Find something specific</label>
        <div class="ai-input-row"><input id="aiRecommendInput" maxlength="500" placeholder="e.g. bamboo storage for home" /><button class="btn btn-primary btn-small" data-action="ai-recommend" ${recBusy ? 'disabled' : ''}>${recBusy ? 'Finding…' : 'Find matches'}</button></div>
        ${recommendations.length ? `<div class="ai-recommendations">${recommendations.map((item) => `<div class="ai-rec-row"><div><strong>${escapeHtml(item.listing?.aiTitle || 'Product')}</strong><small>${escapeHtml(item.reason)}</small></div><button class="text-link" data-action="product" data-id="${escapeHtml(item.listing?.id || '')}">View →</button></div>`).join('')}</div>` : (state.aiRecommendations?.query && !recBusy ? `<div class="empty-state ai-empty">No catalog matches for “${escapeHtml(state.aiRecommendations.query)}”.</div>` : '')}
      </div>
    </div>
  </section>`;
}
function renderHome() {
  const products = state.user?.role === 'buyer' ? state.listings.slice(0, 4) : state.listings.filter((listing) => listing.featured).slice(0, 3);
  return `<section class="hero"><div class="hero-copy"><div class="eyebrow">A more human marketplace</div><h1 class="display">Made by hand.<br /><em>Found with purpose.</em></h1><p class="lede">KALAA helps artisan communities turn their craft into a story buyers can discover — in the maker's own words, and in more than one language.</p><div class="hero-actions"><button class="btn btn-primary" data-action="explore">Find something meaningful <span>↗</span></button><button class="btn btn-ghost" data-action="studio">I make things <span>→</span></button></div></div><div class="hero-art"><div class="hero-sprig"></div><img class="hero-photo" src="https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=700&q=85" alt="Handmade ceramic pieces" onerror="this.style.display='none'" /><div class="floating-note"><strong>3,200+</strong> maker stories in motion</div><div class="hero-sticker">small<br />batch<br />big heart</div></div></section>${renderRoleStrip()}<section class="stat-strip"><div class="stat"><div class="stat-number">84</div><div class="stat-label">artisan communities</div></div><div class="stat"><div class="stat-number">12</div><div class="stat-label">languages opening doors</div></div><div class="stat"><div class="stat-number">₹1.2k</div><div class="stat-label">typical sweet spot</div></div><div class="stat"><div class="stat-number">100%</div><div class="stat-label">maker-led stories</div></div></section><section class="section-heading"><div><div class="eyebrow">${state.user?.role === 'buyer' ? 'A shelf for your next find' : 'Fresh from the workshop'}</div><h2>Pieces with a pulse</h2><p>Small-batch objects, full of the people who made them.</p></div><button class="text-link" data-action="explore">See all pieces ↗</button></section><div class="content-grid"><div><div class="category-row" style="margin-bottom: 18px">${renderCategoryPills()}</div><div class="listing-grid">${products.length ? products.map(renderProductCard).join('') : '<div class="empty-state">Loading the latest maker stories…</div>'}</div></div>${renderInsightRail()}</div>`;
}

function renderHomeEnhanced() {
  const guest = !state.user;
  const products = state.user?.role === 'buyer' ? state.listings.slice(0, 4) : state.listings.filter((listing) => listing.featured).slice(0, 3);
  const recent = state.recentlyViewed.map((id) => state.listings.find((listing) => listing.id === id)).filter(Boolean).slice(0, 4);
  return `<section class="hero editorial-hero" aria-labelledby="homeHeroTitle">
    <div class="hero-copy hero-content">
      <div class="eyebrow"><span class="kicker-dot" aria-hidden="true"></span>${tr('humanMarketplace')}</div>
      <h1 id="homeHeroTitle" class="display editorial-title">${tr('madeByHand')}<br /><em>${tr('foundWithPurpose')}</em></h1>
      <p class="lede editorial-subline">${tr('homePromise')}</p>
      <div class="hero-actions editorial-actions">
        <button class="btn btn-primary editorial-primary" data-action="explore">${tr('findMeaningful')} <span aria-hidden="true">→</span></button>
        <button class="btn btn-ghost editorial-ghost" data-action="${guest ? 'insights' : 'explore'}">See how it works <span aria-hidden="true">→</span></button>
      </div>
      ${state.user ? `<div class="editorial-role-note"><span class="role-dot"></span>${escapeHtml(state.user.name.split(' ')[0])} · ${roleLabel(state.user.role)} workspace ready</div>` : `<div class="editorial-role-note"><span class="role-dot"></span>Buy thoughtfully · sell confidently · let AI handle the repetitive work</div>`}
    </div>
  </section>
  <section class="quick-start" aria-labelledby="quick-start-title"><div class="quick-start-heading"><div class="eyebrow">${tr('chooseYourPath')}</div><h2 id="quick-start-title">${tr('quickStartTitle')}</h2><p>${tr('quickStartHint')}</p></div><div class="quick-start-grid"><button class="quick-start-card" data-action="explore"><span class="quick-start-icon" aria-hidden="true">1</span><span><strong>${tr('quickFindTitle')}</strong><small>${tr('quickFindHint')}</small></span><span aria-hidden="true">→</span></button><button class="quick-start-card" data-action="studio"><span class="quick-start-icon" aria-hidden="true">2</span><span><strong>${tr('quickSellTitle')}</strong><small>${tr('quickSellHint')}</small></span><span aria-hidden="true">→</span></button><button class="quick-start-card" data-action="${state.user ? 'account' : 'open-auth'}"><span class="quick-start-icon" aria-hidden="true">3</span><span><strong>${tr('quickAccountTitle')}</strong><small>${tr('quickAccountHint')}</small></span><span aria-hidden="true">→</span></button></div></section>
  ${renderAiHub()}
  <section class="section-heading"><div><div class="eyebrow">${tr('freshWorkshop')}</div><h2>${tr('piecesPulse')}</h2><p>${tr('makersDescription')}</p></div><button class="text-link" data-action="explore">${tr('seeAllPieces')}</button></section>
  <div class="category-row" style="margin-bottom:18px">${renderCategoryPills()}</div>
  <div class="listing-grid">${products.length ? products.map(renderProductCard).join('') : '<div class="empty-state">Loading the latest maker stories…</div>'}</div>
  ${recent.length ? `<section class="recent-section"><div class="section-heading"><div><div class="eyebrow">${tr('recentlyViewed')}</div><h2>${tr('pickUp')}</h2></div></div><div class="listing-grid">${recent.map(renderProductCard).join('')}</div></section>` : ''}`;
}
function renderCategoryPills() { const selected = state.selectedCategories || new Set(); return categories.map((category) => { const active = category === 'All' ? selected.size === 0 : selected.has(category); return `<button class="pill ${active ? 'active' : ''}" data-action="category" data-category="${escapeHtml(category)}">${escapeHtml(category)}</button>`; }).join(''); }

function renderInsightRail() {
  return `<aside><div class="insight-card"><div class="eyebrow" style="color:#685b86">This week's signal</div><h3>Textiles are finding their people.</h3><p>Searches for handwoven and embroidered pieces are up this month. Here's a small nudge for makers and mindful buyers.</p><div class="insight-rows"><div class="insight-row"><span>Textiles</span><span class="bar-track"><span class="bar-fill" style="width:87%"></span></span><strong>87</strong></div><div class="insight-row"><span>Pottery</span><span class="bar-track"><span class="bar-fill" style="width:68%"></span></span><strong>68</strong></div><div class="insight-row"><span>Jewelry</span><span class="bar-track"><span class="bar-fill" style="width:53%"></span></span><strong>53</strong></div></div><button class="text-link" data-action="insights">Explore market signals →</button></div>${renderHowCard()}</aside>`;
}

function renderHowCard() {
  return `<div class="how-card"><div class="eyebrow" style="color:#57705e">For makers</div><h3>Your craft already has a story. We help it travel.</h3><div class="how-step"><span class="step-dot">1</span><p>Share one photo and a few words.</p></div><div class="how-step"><span class="step-dot">2</span><p>Get a ready-to-review listing in seconds.</p></div><div class="how-step"><span class="step-dot">3</span><p>Meet buyers who care where things come from.</p></div><button class="btn btn-dark btn-small" data-action="studio">Open your studio →</button></div>`;
}

function localizedListing(listing) {
  const translation = listing?.translations?.[sellerLanguage()];
  if (!translation) return listing;
  return { ...listing, aiTitle: translation.title || listing.aiTitle, aiDescription: translation.description || listing.aiDescription };
}

function listingImages(listing) {
  return [...new Set([...(Array.isArray(listing?.images) ? listing.images : []), listing?.photoUrl].filter(Boolean))];
}

function renderStars(rating = 0) {
  return `<span class="rating-stars" aria-label="${Number(rating).toFixed(1)} out of 5 stars">${[1, 2, 3, 4, 5].map((star) => star <= Math.round(rating) ? '★' : '☆').join('')}</span>`;
}

function itemVariantAvailable(variant) { return !Number.isInteger(variant.stock) || variant.stock > 0; }

function localizedOrder(order) {
  return { ...order, items: (order.items || []).map((item) => { const listing = state.listings.find((candidate) => candidate.id === item.listingId); const translation = listing?.translations?.[sellerLanguage()] || item.translations?.[sellerLanguage()]; return translation ? { ...item, title: translation.title || item.title } : item; }) };
}

function renderProductCard(listing, options = {}) {
  listing = localizedListing(listing);
  const cartItem = state.cart?.items?.find(item => item.listing?.id === listing.id);
  const buyerAction = state.user?.role === 'buyer' ? (cartItem ? `<div class="card-quantity-control"><button class="btn btn-ghost btn-small" data-action="quantity" data-id="${escapeHtml(listing.id)}" data-delta="-1" aria-label="Decrease quantity">−</button><strong>${cartItem.quantity}</strong><button class="btn btn-ghost btn-small" data-action="quantity" data-id="${escapeHtml(listing.id)}" data-delta="1" aria-label="Increase quantity">+</button></div>` : `<button class="btn btn-ghost btn-small add-cart" data-action="add-cart" data-id="${escapeHtml(listing.id)}" ${listing.stock < 1 ? 'disabled' : ''}>${listing.stock < 1 ? tr('outOfStock') : tr('addToCart')}</button>`) : '';
  const sellerAction = options.seller ? `<button class="btn btn-ghost btn-small" data-action="edit-product" data-id="${escapeHtml(listing.id)}">${tr('editProduct')}</button><button class="btn btn-ghost btn-small danger-button" data-action="delete-product" data-id="${escapeHtml(listing.id)}">${tr('delete')}</button>` : '';
  const rating = listing.reviewSummary || { average: 0, count: 0 };
  const approval = `${rating.count ? `<span class="card-rating">${renderStars(rating.average)} ${rating.average}</span>` : '<span class="card-rating muted-rating">No reviews</span>'}${options.seller && listing.approvalStatus !== 'approved' ? `<span class="product-status status-${escapeHtml(listing.approvalStatus || 'pending')}">${listing.approvalStatus === 'rejected' ? tr('productRejected') : tr('productPending')}</span>` : ''}`;
  return `<article class="product-card"><div class="product-image"><img src="${escapeHtml(listing.photoUrl || '')}" alt="${escapeHtml(listing.aiTitle)}" onerror="this.replaceWith(Object.assign(document.createElement('div'),{className:'image-fallback',textContent:'${categoryEmoji[listing.category] || '✺'}'}))" /><span class="product-badge">${escapeHtml(listing.category)}</span>${!options.seller ? `<button class="heart ${state.saved.has(listing.id) ? 'saved' : ''}" data-action="save" data-id="${escapeHtml(listing.id)}" aria-label="Save ${escapeHtml(listing.aiTitle)}">${state.saved.has(listing.id) ? '♥' : '♡'}</button>` : ''}</div><div class="product-body"><div class="product-meta"><span class="category-label">${escapeHtml(listing.category)}</span><span>${escapeHtml(listing.community || '')}</span></div><button class="product-title product-title-button" data-action="product" data-id="${escapeHtml(listing.id)}">${escapeHtml(listing.aiTitle)}</button><p class="product-description">${escapeHtml(listing.aiDescription)}</p><div class="product-footer"><span class="price">${money(listing.suggestedPrice)}</span><button class="artisan-link" data-action="profile" data-id="${escapeHtml(listing.artisanId)}">${tr('by')} ${escapeHtml(listing.artisanName)}</button></div><div class="stock-line"><span>${listing.stock > 0 ? `${listing.stock} ${tr('available')}` : tr('outOfStock')}</span>${approval}</div><div class="card-actions"><button class="btn btn-dark btn-small" data-action="product" data-id="${escapeHtml(listing.id)}">${tr('viewDetails')} <span>→</span></button>${buyerAction}${sellerAction}</div></div></article>`;
}

function renderProductDetail() {
  if (!state.productDetail) return renderLoadingCard(tr('productDetails'));
  const listing = localizedListing(state.productDetail.listing);
  const seller = state.productDetail.seller || { name: listing.artisanName, phone: '', community: listing.community };
  const isOwner = state.user?.role === 'seller' && state.user.id === listing.artisanId;
  const simpleDescription = listing.translations?.[sellerLanguage()]?.description || listing.aiDescription || 'A handmade product created by a local maker.';
  const approval = listing.approvalStatus && listing.approvalStatus !== 'approved' ? `<div class="detail-alert ${listing.approvalStatus}">${listing.approvalStatus === 'rejected' ? tr('productRejected') : tr('productPending')}</div>` : '';
  return `<section class="product-detail-head"><button class="text-link" data-action="explore">← ${tr('backToExplore')}</button><span class="detail-breadcrumb">${escapeHtml(listing.category)}</span></section><section class="product-detail-layout"><div class="product-detail-image"><div class="image-fallback">${categoryEmoji[listing.category] || '✺'}</div>${listing.photoUrl ? `<img src="${escapeHtml(listing.photoUrl)}" alt="${escapeHtml(listing.aiTitle)}" onerror="this.style.display='none'" />` : ''}</div><div class="product-detail-copy"><div class="eyebrow">${tr('productDetails')}</div><h1>${escapeHtml(listing.aiTitle)}</h1><p class="product-detail-byline">${tr('by')} ${escapeHtml(seller.name || listing.artisanName)} · ${escapeHtml(seller.community || listing.community || 'India')}</p><div class="detail-price-row"><strong>${money(listing.suggestedPrice)}</strong><span>${escapeHtml(listing.priceBand || '')}</span></div>${approval}<div class="detail-stock">${listing.stock > 0 ? `${listing.stock} ${tr('available')}` : tr('outOfStock')}</div><div class="detail-actions">${state.user?.role === 'buyer' ? `<button class="btn btn-primary" data-action="add-cart" data-id="${escapeHtml(listing.id)}" ${listing.stock < 1 ? 'disabled' : ''}>${listing.stock < 1 ? tr('outOfStock') : tr('addToCart')} <span>→</span></button>` : ''}${isOwner ? `<button class="btn btn-ghost" data-action="edit-product" data-id="${escapeHtml(listing.id)}">${tr('editProduct')}</button>` : ''}</div><div class="detail-block"><h2>${tr('simpleDescription')}</h2><p>${escapeHtml(simpleDescription)}</p></div><div class="seller-contact"><div class="eyebrow">${tr('sellerContact')}</div><strong>${escapeHtml(seller.name || listing.artisanName)}</strong><span>${escapeHtml(seller.phone || tr('noPhone'))}</span><span>${escapeHtml(seller.email || '')}</span></div></div></section>`;
}

function renderProductDetailEnhanced() {
  if (!state.productDetail) return renderLoadingCard(tr('productDetails'));
  const listing = localizedListing(state.productDetail.listing);
  const seller = state.productDetail.seller || { name: listing.artisanName, phone: '', community: listing.community };
  const images = listingImages(listing);
  const selectedImage = images.includes(state.galleryImage) ? state.galleryImage : images[0] || '';
  const summary = state.productDetail.reviewSummary || { average: 0, count: 0 };
  const reviews = state.productDetail.reviews || [];
  const variants = listing.variants || [];
  const similar = state.productDetail.similar || [];
  const imageMarkup = selectedImage ? `<img src="${escapeHtml(selectedImage)}" alt="${escapeHtml(listing.aiTitle)}" />` : `<div class="image-fallback">${categoryEmoji[listing.category] || '✺'}</div>`;
  const gallery = images.length > 1 ? `<div class="gallery-thumbs">${images.map((image, index) => `<button type="button" class="gallery-thumb ${image === selectedImage ? 'active' : ''}" data-action="gallery" data-image="${escapeHtml(image)}" aria-label="View product image ${index + 1}"><img src="${escapeHtml(image)}" alt="" /></button>`).join('')}</div>` : '';
  const variantMarkup = variants.length ? `<label class="field-label" for="variantSelect">Choose an option</label><select id="variantSelect">${variants.map((variant) => `<option value="${escapeHtml(variant.id)}" ${itemVariantAvailable(variant) ? '' : 'disabled'}>${escapeHtml(variant.name)}${variant.priceAdjustment ? ` · ${money(listing.suggestedPrice + variant.priceAdjustment)}` : ''}${Number.isInteger(variant.stock) ? ` · ${variant.stock} left` : ''}</option>`).join('')}</select>` : '';
  const reviewMarkup = reviews.length ? reviews.map((review) => `<article class="review-row"><div>${renderStars(review.rating)} <strong>${escapeHtml(review.buyerName)}</strong></div><p>${escapeHtml(review.comment)}</p>${Array.isArray(review.images) && review.images.length ? `<div class="review-images">${review.images.slice(0,3).map(src=>`<img src="${escapeHtml(src)}" alt="Customer review photo">`).join('')}</div>` : ''}</article>`).join('') : '<div class="empty-state">No reviews yet. Delivered buyers can share the first one.</div>';
  const similarMarkup = similar.length ? `<section class="detail-block"><div class="section-heading compact-heading"><div><div class="eyebrow">You may also like</div><h2>Similar products</h2></div></div><div class="listing-grid similar-grid">${similar.map(renderProductCard).join('')}</div></section>` : '';
  return `<section class="product-detail-head"><button class="text-link" data-action="explore">← ${tr('backToExplore')}</button><span class="detail-breadcrumb">${escapeHtml(listing.category)}</span></section><section class="product-detail-layout"><div><div class="product-detail-image">${imageMarkup}</div>${gallery}</div><div class="product-detail-copy"><div class="eyebrow">${tr('productDetails')}</div><h1>${escapeHtml(listing.aiTitle)}</h1><p class="product-detail-byline">${tr('by')} <button class="artisan-link" data-action="profile" data-id="${escapeHtml(listing.artisanId)}">${escapeHtml(seller.name || listing.artisanName)}</button> · ${escapeHtml(seller.community || listing.community || 'India')}</p><div class="rating-line detail-rating">${renderStars(summary.average)} <span>${summary.count ? `${summary.average} from ${summary.count} review${summary.count === 1 ? '' : 's'}` : 'No reviews yet'}</span></div><div class="detail-price-row"><strong>${money(listing.suggestedPrice)}</strong><span>${escapeHtml(listing.priceBand || '')}</span></div>${variantMarkup}<div class="detail-stock">${listing.stock > 0 ? `${listing.stock} ${tr('available')}` : tr('outOfStock')}</div><div class="detail-actions">${state.user?.role === 'buyer' ? (() => { const cartItem=state.cart?.items?.find(item=>item.listing?.id===listing.id); const cartControl=cartItem ? `<div class="detail-cart-quantity"><button class="btn btn-ghost" data-action="quantity" data-id="${escapeHtml(listing.id)}" data-delta="-1">−</button><strong>${cartItem.quantity}</strong><button class="btn btn-ghost" data-action="quantity" data-id="${escapeHtml(listing.id)}" data-delta="1" ${cartItem.quantity >= listing.stock ? 'disabled' : ''}>+</button></div>` : `<button class="btn btn-primary" data-action="add-cart" data-id="${escapeHtml(listing.id)}" ${listing.stock < 1 ? 'disabled' : ''}>${listing.stock < 1 ? tr('outOfStock') : tr('addToCart')} <span>→</span></button>`; return `${cartControl}<button class="btn btn-ghost" data-action="save" data-id="${escapeHtml(listing.id)}">${state.saved.has(listing.id) ? '♥ Saved' : '♡ Save'}</button>`; })() : ''}</div><div class="detail-block"><h2>${tr('simpleDescription')}</h2><p>${escapeHtml(listing.translations?.[sellerLanguage()]?.description || listing.aiDescription || '')}</p></div><div class="seller-contact"><div class="eyebrow">${tr('sellerContact')}</div><strong>${escapeHtml(seller.name || listing.artisanName)}</strong><span>${escapeHtml(seller.phone || tr('noPhone'))}</span><span>${escapeHtml(seller.email || '')}</span><button class="text-link" data-action="profile" data-id="${escapeHtml(listing.artisanId)}">View seller profile →</button></div>${state.user?.role === 'buyer' ? `<div class="wholesale-box"><h3>Need 10 or more?</h3><p>Ask the maker for a wholesale price.</p><form data-form="wholesale"><input name="quantity" type="number" min="10" value="10" aria-label="Wholesale quantity" required /><input name="message" placeholder="Tell the maker what you need" minlength="5" maxlength="1000" required /><button class="btn btn-dark btn-small" type="submit">Request wholesale</button></form></div>` : ''}</div></section><section class="detail-secondary"><section class="detail-block reviews-block"><div class="section-heading compact-heading"><div><div class="eyebrow">Customer voice</div><h2>Reviews and ratings</h2></div><strong>${summary.average ? `${summary.average}/5` : '—'}</strong></div>${reviewMarkup}${state.user?.role === 'buyer' ? `<form data-form="review" class="review-form"><select name="rating" aria-label="Rating"><option value="5">5 stars</option><option value="4">4 stars</option><option value="3">3 stars</option><option value="2">2 stars</option><option value="1">1 star</option></select><input name="comment" minlength="5" maxlength="1000" placeholder="Share a simple review" required /><input name="images" type="file" accept="image/jpeg,image/png,image/webp" multiple aria-label="Add review photos (optional)" /><button class="btn btn-primary btn-small" type="submit">Write review</button></form>` : ''}</section>${similarMarkup}</section>`;
}

function renderExplore() {
  const selected = state.selectedCategories || new Set();
  const min = state.priceMin === '' ? null : Number(state.priceMin);
  const max = state.priceMax === '' ? null : Number(state.priceMax);
  const search = state.search.toLowerCase().trim();
  const results = state.listings.filter((listing) => {
    const localized = localizedListing(listing);
    const inCategory = selected.size === 0 || selected.has(listing.category);
    const price = Number(listing.suggestedPrice || 0);
    const inPrice = (min == null || price >= min) && (max == null || price <= max);
    const haystack = [listing.aiTitle, listing.aiDescription, localized.aiTitle, localized.aiDescription, listing.category, listing.artisanName, listing.material, ...(listing.tags || [])].join(' ').toLowerCase();
    return inCategory && inPrice && (!search || haystack.includes(search));
  });
  const activeCategories = [...selected];
  return `<section class="page-header"><div><div class="eyebrow">The open shelf</div><h1>Find things with a story.</h1></div><div class="search-bar"><span>⌕</span><input id="searchInput" value="${escapeHtml(state.search)}" placeholder="Try “handwoven” or “pottery”" aria-label="Search listings" /><button class="btn btn-dark btn-small" data-action="search">Search</button></div></section>${renderAiHub()}<div class="filter-toolbar"><div><span class="filter-label">Categories</span><div class="category-row">${renderCategoryPills()}</div></div><div class="price-filter"><span class="filter-label">Price range</span><div class="price-range-fields"><input id="priceMin" type="number" min="0" step="50" value="${escapeHtml(state.priceMin)}" placeholder="Min ₹" aria-label="Minimum price" /><span>—</span><input id="priceMax" type="number" min="0" step="50" value="${escapeHtml(state.priceMax)}" placeholder="Max ₹" aria-label="Maximum price" /><button class="btn btn-dark btn-small" data-action="apply-price">Apply</button><button class="btn btn-ghost btn-small" data-action="clear-filters">Clear</button></div></div><span class="results-count">${results.length} pieces</span></div>${activeCategories.length ? `<div class="active-filter-note">Filtering by ${escapeHtml(activeCategories.join(', '))}${min != null || max != null ? ` · ${min != null ? money(min) : 'Any'} – ${max != null ? money(max) : 'Any'}` : ''}</div>` : ''}<div class="listing-grid">${results.length ? results.map(renderProductCard).join('') : '<div class="empty-state large-empty"><h2>No matching products</h2><p>Try another phrase, category, or price range.</p></div>'}</div>`;
}

function renderStudio() {
  if (!state.user || state.user.role !== 'seller') return renderRoleGate('Seller studio', 'The catalog studio is reserved for seller accounts. Choose Seller during sign up to create, review, and publish products.', 'open-auth', 'Sign up as a seller');
  if (state.draft) return renderReview();
  const hasPhoto = Boolean(state.upload.dataUrl);
  return `<section class="studio-head"><div><div class="eyebrow">${tr('makerSpace')}</div><h1>${tr('studioTitle')}</h1></div><div class="user-chip">${avatar(state.user, state.user.accent)}<span>${escapeHtml(state.user.name)}</span></div></section><div class="studio-layout"><section class="studio-panel"><div class="panel-heading"><div><h2>${tr('startOnePiece')}</h2><p>${tr('shapeDraft')}</p></div><span style="color:var(--coral);font-size:24px">✦</span></div><div class="upload-box ${hasPhoto ? 'has-photo' : ''}">${hasPhoto ? `<img src="${state.upload.dataUrl}" alt="Your product preview" /><div class="upload-overlay"><strong>${escapeHtml(state.upload.fileName || 'Product photo')}</strong><p>Looks good. You can swap it anytime.</p><label class="file-button">${tr('differentPhoto')}<input id="photoInput" type="file" accept="image/*" hidden /></label><button type="button" class="btn btn-ghost btn-small" data-action="check-photo-quality" ${state.upload.photoEnhancing ? 'disabled' : ''}>Check photo with AI</button><button type="button" class="btn btn-ghost btn-small" data-action="improve-photo" ${state.upload.photoEnhancing ? 'disabled' : ''}>${state.upload.photoEnhancing ? 'AI editing…' : 'Improve photo with AI'}</button></div>` : `<div class="upload-icon">↥</div><strong>${tr('dropPhoto')}</strong><p>${tr('photoHelp')}</p><label class="file-button">${tr('choosePhoto')}<input id="photoInput" type="file" accept="image/*" hidden /></label>`}</div><label class="field-label" for="descriptionInput">${tr('fewWords')} <span style="font-weight:400;color:var(--muted)">(optional)</span></label><div class="ai-input-row"><textarea id="descriptionInput" placeholder="What is it made from? Who is it for? What should a buyer notice first?">${escapeHtml(state.upload.description)}</textarea><button type="button" class="btn btn-ghost btn-small" data-action="voice-description" ${state.voiceListening && state.voiceTarget === 'description' ? 'disabled' : ''}>${state.voiceListening && state.voiceTarget === 'description' ? 'Listening…' : '🎙 Voice'}</button></div><div class="tip">✦ ${tr('tip')}</div><div class="form-actions"><button class="btn btn-primary" data-action="run-pipeline" ${hasPhoto || state.upload.description ? '' : 'disabled'}>${tr('buildListing')} <span>→</span></button></div></section><section class="studio-panel pipeline-panel"><div><div class="panel-heading"><div><h2>${tr('whatHappensNext')}</h2><p>${tr('transparentChain')}</p></div><span style="color:#f7bc9e;font-size:23px">◎</span></div><div class="pipeline-card">${pipelineSteps.map((step, index) => `<div class="pipeline-step"><span class="pipeline-step-icon">${index + 1}</span><div><strong>${step[0]}</strong><small>${step[1]}</small></div></div>`).join('')}</div></div><p class="pipeline-footnote">${tr('reviewControl')}</p></section></div>`;
}

function renderRoleGate(title, copy, action, label) { const authMode = label.toLowerCase().startsWith('sign up') ? 'signup' : 'login'; return `<section class="loading-screen"><div class="access-card"><div class="access-icon">◎</div><div><div class="eyebrow">Role-based access</div><h1>${escapeHtml(title)}</h1><p>${escapeHtml(copy)}</p></div><button class="btn btn-primary" data-action="${action}" data-auth-mode="${authMode}">${escapeHtml(label)} <span>→</span></button></div></section>`; }

function renderPipeline() {
  const step = state.pipeline.step;
  return `<section class="loading-screen"><div class="loading-card"><div class="eyebrow" style="color:#f7bc9e">Making room for your story</div><h1>One thoughtful step at a time.</h1><p>KALAA is preparing a first draft. This usually takes a few seconds — you can see exactly where it is.</p><div class="loading-progress"><span style="width:${Math.min(98, ((step + 1) / pipelineSteps.length) * 100)}%"></span></div>${pipelineSteps.map((item, index) => `<div class="loading-stage ${index < step ? 'done' : index === step ? 'active' : ''}"><span class="loading-stage-icon">${index < step ? '✓' : index + 1}</span><span>${item[0]}${index === step ? '…' : ''}</span></div>`).join('')}${state.pipeline.error ? `<div class="error-card">${escapeHtml(state.pipeline.error)}</div><div class="form-actions"><button class="btn btn-ghost" data-action="studio">Back to studio</button><button class="btn btn-primary" data-action="run-pipeline">Try again</button></div>` : ''}</div></section>`;
}

function renderReview() {
  const draft = state.draft;
  if (!draft) return renderStudio();
  const preview = localizedListing(draft);
  const selectedCategory = String(draft.category || draft.imageAnalysis?.categoryHint || 'Pottery').trim();
  const categoryOptions = reviewCategoryOptions(selectedCategory);
  const materialValue = String(draft.material || 'Unknown').trim() || 'Unknown';
  const tagsValue = Array.isArray(draft.tags) ? draft.tags : typeof draft.tags === 'string' ? draft.tags.split(',').map((tag) => tag.trim()).filter(Boolean) : [];
  const imageStatus = draft.imageEnhanced
    ? `<div class="analysis-note"><strong>AI photo improvement applied</strong><span>Hands/persons were removed when detected, the background was targeted to pure white, and presentation issues were corrected while preserving the product.</span></div>`
    : draft.imageEnhancementError
      ? `<div class="analysis-note"><strong>Original photo retained</strong><span>${escapeHtml(draft.imageEnhancementError)}</span></div>`
      : `<div class="analysis-note"><strong>Photo status</strong><span>${escapeHtml(draft.imageEnhancementProvider || 'AI photo review completed.')}</span></div>`;
  return `<section class="studio-head"><div><div class="eyebrow">Draft ready for your eyes</div><h1>Make it sound<br />like you.</h1></div><button class="btn btn-ghost" data-action="studio">← Start over</button></section><div class="review-layout"><section class="studio-panel"><div class="panel-heading"><div><h2>Review your listing</h2><p>Every field is editable before it goes live.</p></div><span style="color:var(--moss);font-size:23px">✓</span></div><label class="field-label" for="titleField">Listing title</label><input id="titleField" data-field="aiTitle" value="${escapeHtml(draft.aiTitle)}" /><label class="field-label" for="descriptionField">Description</label><textarea id="descriptionField" data-field="aiDescription">${escapeHtml(draft.aiDescription)}</textarea><label class="field-label" for="categoryField">Category</label><select id="categoryField" data-field="category">${categoryOptions.map((category) => `<option value="${escapeHtml(category)}" ${selectedCategory === category ? 'selected' : ''}>${escapeHtml(category)}</option>`).join('')}</select><label class="field-label" for="materialField">Material</label><input id="materialField" data-field="material" value="${escapeHtml(materialValue)}" /><label class="field-label" for="tagsField">Tags</label><input id="tagsField" data-field="tags" value="${escapeHtml(tagsValue.join(', '))}" /><label class="field-label" for="priceField">Suggested price</label><div class="price-edit-row" style="display:grid;grid-template-columns:1fr auto;gap:9px;align-items:center"><input id="priceField" data-field="suggestedPrice" type="number" min="1" value="${Number(draft.suggestedPrice || 0)}" /><span class="price-band">${escapeHtml(draft.priceBand || 'Rule-based suggestion')}</span></div><label class="field-label" for="draftStock">${tr('stock')}</label><input id="draftStock" data-field="stock" type="number" min="0" step="1" value="${Number(draft.stock ?? 5)}" /><p class="review-note">${tr('imagePriceNote')}</p>${imageStatus}<div class="analysis-note"><strong>${tr('imageSignal')}</strong><span>${escapeHtml(draft.imageAnalysis?.categoryHint || draft.category)} · ${escapeHtml(draft.imageAnalysis?.confidence || 'Seller words')}</span></div><div class="form-actions"><button class="btn btn-primary" data-action="publish">Publish this piece <span>↗</span></button></div><p class="review-note">Publishing adds this listing to the public marketplace. Admin approval is required before buyers can see it.</p></section><aside><div class="review-card"><div class="preview-image">${draft.photoUrl ? `<img src="${escapeHtml(draft.photoUrl)}" alt="Listing preview" />` : `<div class="image-fallback">${categoryEmoji[draft.category] || '✺'}</div>`}</div><div class="preview-copy"><div class="category-label">${escapeHtml(draft.category)}</div><h2>${escapeHtml(preview.aiTitle)}</h2><p>${escapeHtml(preview.aiDescription)}</p><div class="price-suggestion"><div><small>Starting point</small><strong>${money(draft.suggestedPrice)}</strong></div><span class="price-band">${escapeHtml(draft.priceBand || '')}</span></div></div></div><div class="translation-card"><h4>Language doorways</h4><div class="translation-line"><strong>हिन्दी · ${escapeHtml(draft.translations?.hi?.title || '')}</strong><p>${escapeHtml(draft.translations?.hi?.description || '')}</p></div><div class="translation-line"><strong>मराठी · ${escapeHtml(draft.translations?.mr?.title || '')}</strong><p>${escapeHtml(draft.translations?.mr?.description || '')}</p></div></div></aside></div>`;
}

function renderCart() {
  if (state.user?.role !== 'buyer') return renderRoleGate('Buyer cart', 'Your cart is connected to a buyer account so orders always have the right delivery details.', 'open-auth', 'Sign up as a buyer');
  if (!state.cart) return renderLoadingCard('Opening your cart…');
  const items = state.cart.items || [];
  const provider = state.config?.paymentProvider || 'demo';
  return `<section class="page-header"><div><div class="eyebrow">Your shopping bag</div><h1>Keep good things close.</h1><p class="page-subtitle">${items.length ? `${state.cart.count} item${state.cart.count === 1 ? '' : 's'} ready when you are.` : 'Your next meaningful find can start here.'}</p></div><button class="btn btn-ghost" data-action="explore">Continue browsing →</button></section>${items.length ? `<div class="cart-layout"><section class="cart-list">${items.map(renderCartItem).join('')}</section><aside class="checkout-card"><div class="eyebrow">Ready when you are</div><h2>${tr('orderSummary')}</h2><div class="summary-line"><span>${tr('items')}</span><strong>${state.cart.count}</strong></div><div class="summary-line"><span>${tr('subtotal')}</span><strong>${money(state.cart.total)}</strong></div><div class="summary-line muted"><span>${tr('shipping')}</span><span>Maker confirms</span></div><div class="summary-total"><span>${tr('total')}</span><strong>${money(state.cart.total)}</strong></div><div class="payment-summary"><strong>${tr('payment')}</strong><span>${tr('paymentProvider')}: ${escapeHtml(provider)}</span></div><form data-form="checkout"><label class="field-label" for="checkoutName">Deliver to</label><input id="checkoutName" name="name" value="${escapeHtml(state.user.name)}" maxlength="80" required /><label class="field-label" for="checkoutPhone">Phone</label><input id="checkoutPhone" name="phone" value="${escapeHtml(state.user.phone || '')}" maxlength="20" required /><label class="field-label" for="checkoutAddress">Address</label><textarea id="checkoutAddress" name="address" maxlength="500" required>${escapeHtml(state.user.address || '')}</textarea><button class="btn btn-primary full-button" type="submit">${tr('placeOrder')} <span>↗</span></button></form><p class="review-note">${provider === 'demo' ? tr('demoPaymentNote') : 'Payment is handed to the configured provider before the order is created.'}</p></aside></div>` : `<div class="empty-state large-empty"><div class="access-icon">◌</div><h2>Your cart is still dreaming.</h2><p>Browse the shelf and add a piece that feels like yours.</p><button class="btn btn-primary" data-action="explore">Explore the marketplace →</button></div>`}`;
}

function renderCartItem(item) {
  const listing = localizedListing(item.listing);
  return `<article class="cart-item"><div class="cart-item-image">${listing.photoUrl ? `<img src="${escapeHtml(listing.photoUrl)}" alt="${escapeHtml(listing.aiTitle)}" />` : `<div class="image-fallback">${categoryEmoji[listing.category] || '✺'}</div>`}</div><div class="cart-item-info"><div class="category-label">${escapeHtml(listing.category)}</div><h3>${escapeHtml(listing.aiTitle)}</h3><p>by ${escapeHtml(listing.artisanName)} · ${escapeHtml(listing.community || '')}</p><div class="cart-item-footer"><strong>${money(listing.suggestedPrice)}</strong><div class="quantity-control"><button data-action="quantity" data-id="${escapeHtml(listing.id)}" data-delta="-1" aria-label="Decrease quantity">−</button><span>${item.quantity}</span><button data-action="quantity" data-id="${escapeHtml(listing.id)}" data-delta="1" aria-label="Increase quantity">+</button></div><button class="text-link remove-link" data-action="remove-cart" data-id="${escapeHtml(listing.id)}">Remove</button></div></div></article>`;
}

function renderCartEnhanced() {
  if (state.user?.role !== 'buyer') return renderRoleGate('Buyer cart', 'Your cart is connected to a buyer account so orders always have the right delivery details.', 'open-auth', 'Sign up as a buyer');
  if (!state.cart) return renderLoadingCard('Opening your cart…');
  const items = state.cart.items || [];
  const methods = state.config?.shippingMethods || [{ id: 'standard', label: 'Standard delivery', charge: 80, estimate: '5–7 days' }, { id: 'express', label: 'Express delivery', charge: 180, estimate: '2–3 days' }];
  const standard = methods[0];
  return `<section class="page-header"><div><div class="eyebrow">Your shopping bag</div><h1>Keep good things close.</h1><p class="page-subtitle">${items.length ? `${state.cart.count} item${state.cart.count === 1 ? '' : 's'} ready when you are.` : 'Your next meaningful find can start here.'}</p></div><button class="btn btn-ghost" data-action="explore">Continue browsing →</button></section>${items.length ? `<div class="cart-layout"><section class="cart-list">${items.map((item) => { const listing = localizedListing(item.listing); return `<article class="cart-item"><div class="cart-item-image">${listing.photoUrl ? `<img src="${escapeHtml(listing.photoUrl)}" alt="${escapeHtml(listing.aiTitle)}" />` : `<div class="image-fallback">✺</div>`}</div><div class="cart-item-info"><div class="category-label">${escapeHtml(listing.category)}</div><h3>${escapeHtml(listing.aiTitle)}</h3><p>by ${escapeHtml(listing.artisanName)} · ${escapeHtml(item.selectedVariant?.name || 'Standard')}</p><div class="cart-item-footer"><strong>${money(item.unitPrice || listing.suggestedPrice)}</strong><div class="quantity-control"><button data-action="quantity" data-id="${escapeHtml(listing.id)}" data-delta="-1" aria-label="Decrease quantity">−</button><span>${item.quantity}</span><button data-action="quantity" data-id="${escapeHtml(listing.id)}" data-delta="1" aria-label="Increase quantity">+</button></div><button class="text-link remove-link" data-action="remove-cart" data-id="${escapeHtml(listing.id)}">Remove</button></div></div></article>`; }).join('')}</section><aside class="checkout-card"><div class="eyebrow">Ready when you are</div><h2>${tr('orderSummary')}</h2><div class="summary-line"><span>${tr('items')}</span><strong>${state.cart.count}</strong></div><div class="summary-line"><span>${tr('subtotal')}</span><strong>${money(state.cart.total)}</strong></div><label class="field-label" for="shippingMethod">Shipping method</label><select id="shippingMethod" name="shippingMethod">${methods.map((method) => `<option value="${method.id}">${escapeHtml(method.label)} · ${money(method.charge)} · ${escapeHtml(method.estimate)}</option>`).join('')}</select><div class="summary-line muted"><span>Delivery estimate</span><span>${escapeHtml(standard.estimate)}</span></div><div class="summary-total"><span>${tr('total')} from</span><strong>${money(state.cart.total + standard.charge)}</strong></div><div class="payment-summary"><strong>${tr('payment')}</strong><span>${tr('paymentProvider')}: ${escapeHtml(state.config?.paymentProvider || 'demo')}</span></div><form data-form="checkout"><label class="field-label" for="checkoutName">Deliver to</label><input id="checkoutName" name="name" value="${escapeHtml(state.user.name)}" maxlength="80" required /><label class="field-label" for="checkoutPhone">Phone</label><input id="checkoutPhone" name="phone" value="${escapeHtml(state.user.phone || '')}" maxlength="20" required /><label class="field-label" for="checkoutAddress">Address</label><textarea id="checkoutAddress" name="address" maxlength="500" required>${escapeHtml(state.user.address || '')}</textarea><button class="btn btn-primary full-button" type="submit">${tr('placeOrder')} <span>↗</span></button></form><p class="review-note">Payment and shipping are validated before the order is created.</p></aside>${wishlistRail}</div>` : `<div class="empty-state large-empty"><div class="access-icon">◌</div><h2>Your cart is still dreaming.</h2><p>Browse the shelf and add a piece that feels like yours.</p><button class="btn btn-primary" data-action="explore">Explore the marketplace →</button></div>`}`;
}

function renderPaymentFields(method = 'card') {
  if (method === 'upi') return `<div class="payment-fields" data-payment-fields="upi"><label class="field-label" for="upiId">UPI ID</label><input id="upiId" name="upiId" placeholder="yourname@bank" autocomplete="off" required /><small>Use a UPI ID such as name@oksbi or name@ybl.</small></div>`;
  if (method === 'cod') return `<div class="payment-fields cod-fields" data-payment-fields="cod"><strong>Pay when your order arrives</strong><p>No online payment is needed now. Please keep the exact amount ready for delivery.</p></div>`;
  return `<div class="payment-fields" data-payment-fields="card"><label class="field-label" for="cardNumber">Card number</label><input id="cardNumber" name="cardNumber" inputmode="numeric" autocomplete="cc-number" placeholder="1234 5678 9012 3456" maxlength="19" required /><div class="payment-inline-fields"><div><label class="field-label" for="cardExpiry">Expiry</label><input id="cardExpiry" name="cardExpiry" inputmode="numeric" autocomplete="cc-exp" placeholder="MM/YY" maxlength="5" required /></div><div><label class="field-label" for="cardCvv">CVV</label><input id="cardCvv" name="cardCvv" type="password" inputmode="numeric" autocomplete="cc-csc" placeholder="123" maxlength="4" required /></div></div><small>Your card details are used only for this payment request and are not saved by कला हाट.</small></div>`;
}

function renderCartWithPayment() {
  if (state.user?.role !== 'buyer') return renderRoleGate('Buyer cart', 'Your cart is connected to a buyer account so orders always have the right delivery details.', 'open-auth', 'Sign up as a buyer');
  if (!state.cart) return renderLoadingCard('Opening your cart…');
  const items = state.cart.items || [];
  const methods = state.config?.shippingMethods || [{ id: 'standard', label: 'Standard delivery', charge: 80, estimate: '5–7 days' }, { id: 'express', label: 'Express delivery', charge: 180, estimate: '2–3 days' }];
  const paymentMethods = state.config?.paymentMethods || [{ id: 'card', label: 'Credit / debit card', description: 'Visa, Mastercard, RuPay' }, { id: 'upi', label: 'UPI', description: 'Google Pay, PhonePe, Paytm, BHIM' }, { id: 'cod', label: 'Cash on delivery', description: 'Pay when the package arrives' }];
  const saved = state.listings.filter(l => state.saved.has(l.id));
  const wishlistRail = `<section class="wishlist-rail"><div class="section-heading compact-heading"><div><div class="eyebrow">Saved for later</div><h2>Wishlist</h2></div><span>${saved.length}</span></div>${saved.length ? saved.slice(0,5).map(l => `<article class="wishlist-mini"><img src="${escapeHtml(l.photoUrl || '')}" alt="${escapeHtml(l.aiTitle)}" /><div><strong>${escapeHtml(l.aiTitle)}</strong><span>${money(l.suggestedPrice)}</span><button class="text-link" data-action="add-cart-and-remove-save" data-id="${escapeHtml(l.id)}">Move to cart</button></div></article>`).join('') : `<p class="muted">No saved products yet.</p>`}</section>`;
  const defaultShipping = methods[0];
  const defaultPayment = paymentMethods[0];
  if (!items.length) return `<section class="page-header"><div><div class="eyebrow">Your shopping bag</div><h1>Keep good things close.</h1><p class="page-subtitle">Your next meaningful find can start here.</p></div><button class="btn btn-ghost" data-action="explore">Continue browsing →</button></section><div class="cart-empty-layout"><div class="empty-state large-empty"><div class="access-icon">◌</div><h2>Your cart is still dreaming.</h2><p>Browse the shelf and add a piece that feels like yours.</p><button class="btn btn-primary" data-action="explore">Explore the marketplace →</button></div>${wishlistRail}</div>`;
  return `<section class="page-header"><div><div class="eyebrow">Your shopping bag</div><h1>Keep good things close.</h1><p class="page-subtitle">${state.cart.count} item${state.cart.count === 1 ? '' : 's'} ready when you are.</p></div><button class="btn btn-ghost" data-action="explore">Continue browsing →</button></section><div class="cart-layout"><section class="cart-list">${items.map(renderCartItem).join('')}</section><aside class="checkout-card"><div class="eyebrow">Secure checkout</div><h2>${tr('orderSummary')}</h2><div class="summary-line"><span>${tr('items')}</span><strong>${state.cart.count}</strong></div><div class="summary-line"><span>${tr('subtotal')}</span><strong>${money(state.cart.total)}</strong></div><form data-form="checkout"><label class="field-label" for="shippingMethod">Shipping method</label><select id="shippingMethod" name="shippingMethod">${methods.map((method) => `<option value="${escapeHtml(method.id)}" data-charge="${method.charge}" data-estimate="${escapeHtml(method.estimate)}">${escapeHtml(method.label)} · ${money(method.charge)} · ${escapeHtml(method.estimate)}</option>`).join('')}</select><div class="summary-line muted"><span>Delivery estimate</span><span id="checkoutEstimate">${escapeHtml(defaultShipping.estimate)}</span></div><div class="summary-line"><span>Shipping charge</span><strong id="checkoutShippingCharge">${money(defaultShipping.charge)}</strong></div><div class="summary-total"><span>${tr('total')}</span><strong id="checkoutTotal">${money(state.cart.total + defaultShipping.charge)}</strong></div><div class="payment-interface"><div class="payment-interface-heading"><div><div class="eyebrow">Payment</div><h3>Choose how to pay</h3><p>All three options are available for this order.</p></div><span class="payment-lock">✓</span></div><label class="field-label" for="paymentMethod">Payment method</label><select id="paymentMethod" name="paymentMethod" aria-describedby="paymentProviderNote">${paymentMethods.map((method) => `<option value="${escapeHtml(method.id)}">${escapeHtml(method.label)} — ${escapeHtml(method.description)}</option>`).join('')}</select><div id="paymentFields">${renderPaymentFields(defaultPayment.id)}</div><p class="payment-provider-note" id="paymentProviderNote">${state.config?.paymentProvider === 'demo' ? 'Demo mode: card and UPI payments are simulated safely for testing.' : 'Your payment is sent to the configured payment provider.'}</p></div><label class="field-label" for="checkoutName">Deliver to</label><input id="checkoutName" name="name" value="${escapeHtml(state.user.name)}" maxlength="80" required /><label class="field-label" for="checkoutPhone">Phone</label><input id="checkoutPhone" name="phone" value="${escapeHtml(state.user.phone || '')}" maxlength="20" required /><label class="field-label" for="checkoutAddress">Address</label><textarea id="checkoutAddress" name="address" maxlength="500" required>${escapeHtml(state.user.address || '')}</textarea><button class="btn btn-primary full-button" type="submit">${tr('placeOrder')} <span>↗</span></button></form><p class="review-note">Payment, stock, address, and shipping are checked before the order is placed.</p></aside></div>`;
}

function refreshCheckoutTotals() {
  const shippingSelect = document.querySelector('#shippingMethod');
  if (!shippingSelect || !state.cart) return;
  const option = shippingSelect.options[shippingSelect.selectedIndex];
  const charge = Number(option?.dataset.charge || 0);
  const estimate = option?.dataset.estimate || '';
  const chargeElement = document.querySelector('#checkoutShippingCharge');
  const totalElement = document.querySelector('#checkoutTotal');
  const estimateElement = document.querySelector('#checkoutEstimate');
  if (chargeElement) chargeElement.textContent = money(charge);
  if (totalElement) totalElement.textContent = money(state.cart.total + charge);
  if (estimateElement) estimateElement.textContent = estimate;
}

function refreshPaymentFields() {
  const select = document.querySelector('#paymentMethod');
  const fields = document.querySelector('#paymentFields');
  if (!select || !fields) return;
  const method = select.value;
  fields.innerHTML = renderPaymentFields(method);
  fields.querySelectorAll('input').forEach((input) => { input.required = method !== 'cod'; });
}

function renderOrders() {
  if (state.user?.role !== 'buyer') return renderRoleGate('Buyer orders', 'Order tracking belongs to buyer accounts. Sellers can manage incoming orders from their seller dashboard.', 'open-auth', 'Sign up as a buyer');
  if (!state.orders) return renderLoadingCard('Finding your orders…');
  return `<section class="page-header"><div><div class="eyebrow">Your order trail</div><h1>Every order has a story.</h1><p class="page-subtitle">Track the maker-to-door journey in one place.</p></div><button class="btn btn-ghost" data-action="explore">Find another piece →</button></section><div class="orders-list">${state.orders.length ? state.orders.map((order) => renderOrderCard(order)).join('') : '<div class="empty-state large-empty"><div class="access-icon">◎</div><h2>No orders yet.</h2><p>When you find something meaningful, its journey will appear here.</p><button class="btn btn-primary" data-action="explore">Explore pieces →</button></div>'}</div>`;
}

function renderOrderCard(order, mode = 'buyer') {
  order = localizedOrder(order);
  const currentIndex = Math.max(0, orderStatuses.indexOf(order.status));
  const isManager = mode === 'seller' || mode === 'admin';
  const managerControls = isManager ? `<div class="order-manager"><div><span class="field-label">${tr('updateStatus')}</span><select data-action="update-order" data-id="${escapeHtml(order.id)}" ${order.status==='cancelled'?'disabled':''}>${orderStatuses.map((status) => `<option value="${status}" ${order.status === status ? 'selected' : ''}>${orderStatusLabels[status]}</option>`).join('')}</select>${order.status === 'placed' ? `<button type="button" class="btn btn-primary btn-small" data-action="confirm-order" data-id="${escapeHtml(order.id)}">${tr('confirmOrder')}</button>` : ''}${order.status !== 'cancelled' ? `<button type="button" class="text-link danger-link" data-action="cancel-order" data-id="${escapeHtml(order.id)}">Cancel order</button>` : ''}</div><div class="buyer-detail-mini"><strong>${escapeHtml(order.buyerName)}</strong><span>${escapeHtml(order.buyerPhone || tr('noPhone'))}</span><span>${escapeHtml(order.buyerEmail)}</span><span>${escapeHtml(order.shippingAddress || tr('noAddress'))}</span></div></div>` : '';
  const buyerControls = mode === 'buyer' ? `${['placed', 'confirmed', 'packed'].includes(order.status) ? `<button type="button" class="text-link danger-link cancel-order-link" data-action="cancel-order" data-id="${escapeHtml(order.id)}">${tr('cancelOrder')}</button>` : ''}` : '';
  const adminCodControl = mode === 'admin' && order.status === 'delivered' && order.paymentMethod === 'cod' && order.paymentStatus !== 'paid' ? `<button type="button" class="btn btn-primary btn-small" data-action="confirm-cod" data-id="${escapeHtml(order.id)}">Confirm COD paid</button>` : '';
  const history = (order.statusHistory || []).slice().reverse().slice(0, 4).map((entry) => `<span><strong>${escapeHtml(orderStatusLabels[entry.status] || entry.label || entry.status)}</strong><small>${new Date(entry.at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</small></span>`).join('');
  const tracking = order.status === 'cancelled' ? `<div class="tracking-cancelled">${tr('orderCancelled')}</div>` : `<div class="tracking"><div class="tracking-line">${orderStatuses.map((status, index) => `<div class="tracking-step ${index <= currentIndex ? 'done' : ''}"><span>${index <= currentIndex ? '✓' : index + 1}</span><small>${orderStatusLabels[status]}</small></div>`).join('')}</div><div class="tracking-history">${history}</div></div>`;
  const partnerId = mode === 'buyer' ? order.items[0]?.artisanId : order.buyerId;
  const partnerAction = mode === 'buyer' && partnerId ? `<button type="button" class="text-link" data-action="send-message" data-id="${escapeHtml(order.id)}" data-recipient="${escapeHtml(partnerId)}">${tr('messageSeller')}</button>` : mode === 'seller' ? `<button type="button" class="text-link" data-action="send-message" data-id="${escapeHtml(order.id)}" data-recipient="${escapeHtml(order.buyerId)}">${tr('messageBuyer')}</button>` : mode === 'admin' ? `<button type="button" class="text-link" data-action="open-admin-support" data-id="${escapeHtml(order.id)}">Message buyer</button>` : '';
  const caseActions = mode === 'buyer' ? `${order.status === 'delivered' ? `<button type="button" class="text-link" data-action="request-return" data-id="${escapeHtml(order.id)}">${tr('returnOrder')}</button>` : ''}<button type="button" class="text-link danger-link" data-action="open-dispute" data-id="${escapeHtml(order.id)}">${tr('reportIssue')}</button>` : '';
  const trackingNumber = order.shipping?.trackingNumber ? `<div class="tracking-number"><span>${tr('trackingNumber')}</span><strong>${escapeHtml(order.shipping.trackingNumber)}</strong></div>` : '';
  const paymentStatus = order.paymentStatus ? `<span class="order-payment-status">${tr('payment')}: ${escapeHtml(order.paymentMethodLabel || order.paymentMethod || '')} · ${escapeHtml(order.paymentStatus)}</span>` : '';
  const returnStatus = order.returnStatus ? `<div class="return-status-banner"><strong>Return: ${escapeHtml(returnStatusLabel(order.returnStatus))}</strong><span>${({approved:'Pack the item securely, then continue the return case.',packing:'Your return is packed. Mark it ready for handover.',ready_for_handover:'Your return is ready for handover.',handed_over:'Return handed over. Admin will confirm receipt.',received:'Returned item received; refund is next.',refunded:'Refund completed.',rejected:'Return request rejected.'})[order.returnStatus] || 'KALAA Support is reviewing the request.'}</span>${order.returnId?`<button type="button" class="text-link" data-action="open-support" data-id="${escapeHtml(order.id)}">Open return case →</button>`:''}</div>` : '';
  return `<article class="order-card"><div class="order-card-head"><div><span class="order-id">${escapeHtml(order.id)}</span><h3>${isManager ? `Order from ${escapeHtml(order.buyerName)}` : tr('pieceOnWay')}</h3><p>${new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })} · ${order.items.length} item${order.items.length === 1 ? '' : 's'} ${paymentStatus}</p></div><div class="order-total"><span>${orderStatusLabels[order.status] || order.status}</span><strong>${money(order.total)}</strong></div></div><div class="order-items">${order.items.map((item) => `<div class="order-item"><div class="order-item-image">${item.photoUrl ? `<img src="${escapeHtml(item.photoUrl)}" alt="${escapeHtml(item.title)}" />` : `<div class="image-fallback">✺</div>`}</div><div><strong>${escapeHtml(item.title)}</strong><span>${item.quantity} × ${money(item.price)} · ${escapeHtml(item.artisanName)}</span></div></div>`).join('')}</div>${tracking}${trackingNumber}${returnStatus}<div class="order-actions">${partnerAction}${buyerControls}${adminCodControl}${caseActions}</div>${managerControls}</article>`;
}

function profileDetail(label, value, emptyLabel = 'Not added yet') {
  return `<div class="profile-detail-row"><span>${escapeHtml(label)}</span><strong>${escapeHtml(value || emptyLabel)}</strong></div>`;
}

function renderProfileSummary(user) {
  return `<div class="profile-readonly">${profileDetail(tr('fullName'), user.name)}${profileDetail(tr('emailAddress'), user.email)}${profileDetail(tr('accountType'), roleLabel(user.role))}${user.role === 'seller' ? profileDetail('Seller interface language', languageName(user.preferredLanguage)) : ''}${profileDetail(tr('phoneNumber'), user.phone, tr('noPhone'))}${profileDetail(tr('address'), user.address, tr('noAddress'))}${profileDetail(tr('communityCity'), user.community)}${profileDetail(tr('shortBio'), user.bio, 'No bio added')}</div><div class="profile-edit-actions"><button class="btn btn-primary" type="button" data-action="edit-profile">${tr('editProfile')} <span>✎</span></button></div>`;
}

function renderProfileEditor(user) {
  const address = user.addresses?.find((item) => item.isDefault) || user.addresses?.[0];
  return `<form data-form="profile"><label class="field-label" for="profileName">${tr('fullName')}</label><input id="profileName" name="name" value="${escapeHtml(user.name)}" required /><label class="field-label" for="profileEmail">${tr('emailAddress')}</label><input id="profileEmail" value="${escapeHtml(user.email)}" disabled /><label class="field-label" for="profileRole">Continue as</label><select id="profileRole" name="role"><option value="buyer" ${user.role === 'buyer' ? 'selected' : ''}>Buyer — discover and order pieces</option><option value="seller" ${user.role === 'seller' ? 'selected' : ''}>Seller — share and manage my craft</option></select><label class="field-label" for="profileLanguage">${tr('profileLanguage')}</label><select id="profileLanguage" name="preferredLanguage">${languageOptions(user.preferredLanguage || 'en')}</select><small class="language-help">${tr('chooseLanguage')}</small><label class="field-label" for="profilePhone">${tr('phoneNumber')}</label><input id="profilePhone" name="phone" value="${escapeHtml(user.phone || '')}" placeholder="+91 98765 43210" /><label class="field-label" for="profileAddressLabel">Address name</label><input id="profileAddressLabel" name="addressLabel" value="${escapeHtml(address?.label || 'Primary address')}" placeholder="Home" /><label class="field-label" for="profileAddress">${tr('address')}</label><textarea id="profileAddress" name="address" placeholder="House, street, city, PIN">${escapeHtml(user.address || '')}</textarea><label class="field-label" for="profileCommunity">${tr('communityCity')}</label><input id="profileCommunity" name="community" value="${escapeHtml(user.community || '')}" /><label class="field-label" for="profileBio">${tr('shortBio')}</label><textarea id="profileBio" name="bio">${escapeHtml(user.bio || '')}</textarea><div class="profile-edit-actions"><button class="btn btn-ghost" type="button" data-action="cancel-profile-edit">${tr('cancel')}</button><button class="btn btn-primary" type="submit">${tr('saveChanges')} <span>✓</span></button></div></form>`;
}

function renderPhotoMenu(photo) {
  return `<div class="photo-menu" role="menu"><label class="file-button" role="menuitem">${tr('changePhoto')}<input id="profilePhotoInput" type="file" accept="image/jpeg,image/png,image/webp" hidden /></label>${photo ? `<button type="button" class="text-link" data-action="remove-profile-photo" role="menuitem">${tr('removePhoto')}</button>` : ''}</div>`;
}

function renderAddressBook(user) {
  const addresses = user.addresses?.length ? user.addresses : (user.address ? [{ label: 'Primary address', value: user.address, isDefault: true }] : []);
  return `<div class="account-shortcut address-book"><div class="eyebrow">${tr('addressBook')}</div><h3>${tr('deliveryAddress')}</h3>${addresses.length ? addresses.slice(0, 3).map((address) => `<div class="saved-address"><strong>${escapeHtml(address.label || 'Address')}</strong><span>${escapeHtml(address.value)}</span>${address.isDefault ? '<small>Default</small>' : ''}</div>`).join('') : `<p>${tr('noAddress')}</p>`}<button class="btn btn-dark btn-small" data-action="edit-profile">${tr('manageAddress')} →</button></div>`;
}

function renderAccount() {
  const isAdmin = state.user?.role === 'admin';
  if (!state.user) return renderRoleGate('Your कला हाट account', 'Sign in to manage your profile, cart, and orders.', 'open-auth', 'Sign in');
  if (isAdmin) return renderAdmin();
  const seller = state.user.role === 'seller';
  const photo = state.profilePhotoDraft === null ? state.user.profilePhoto || '' : state.profilePhotoDraft;
  const accountUser = { ...state.user, profilePhoto: photo };
  return `<section class="account-hero"><div class="profile-avatar-wrap">${profileAvatar(accountUser, true)}${state.profilePhotoMenuOpen ? renderPhotoMenu(photo) : ''}</div><div><div class="profile-community">${roleLabel(state.user.role)} account</div><h1>${escapeHtml(state.user.name)}</h1><p>${seller ? tr('sellerIdentity') : tr('buyerIdentity')}</p></div><button class="btn btn-ghost" data-action="logout">${tr('signOut')}</button></section><div class="account-layout"><section class="studio-panel"><div class="panel-heading"><div><h2>${tr('personalDetails')}</h2><p>${state.profileEditOpen ? 'Make changes to your identity, role, and contact details.' : tr('accountReadOnly')}</p></div><span style="color:var(--coral);font-size:23px">◎</span></div>${state.profileEditOpen ? renderProfileEditor(state.user) : renderProfileSummary(state.user)}</section><aside>${seller ? `<div class="account-shortcut seller-shortcut"><div class="eyebrow">${tr('sellerTools')}</div><h3>${tr('keepShelfMoving')}</h3><p>See products, buyer details, incoming orders, and revenue in one view.</p><button class="btn btn-dark btn-small" data-action="seller-dashboard">${tr('openDashboard')} →</button></div>` : `<div class="account-shortcut buyer-shortcut"><div class="eyebrow">${tr('buyerTools')}</div><h3>Everything you chose, together.</h3><div class="shortcut-row"><button data-action="cart"><strong>${state.cart.count}</strong><span>items in cart</span></button><button data-action="orders"><strong>${state.orders?.length || 0}</strong><span>orders placed</span></button></div><button class="btn btn-dark btn-small" data-action="explore">${tr('explore')} →</button></div>`}${renderAddressBook(state.user)}<div class="account-note">Click the pencil on your avatar to change or remove your profile photo. You can also switch between Buyer and Seller from Edit profile.</div></aside></div>`;
}

function renderAccountEnhanced() {
  const isAdmin = state.user?.role === 'admin';
  if (!state.user) return renderRoleGate('Your कला हाट account', 'Sign in to manage your profile, cart, and orders.', 'open-auth', 'Sign in');
  if (isAdmin) return renderAdmin();
  const seller = state.user.role === 'seller';
  const photo = state.profilePhotoDraft === null ? state.user.profilePhoto || '' : state.profilePhotoDraft;
  const addresses = state.user.addresses?.length ? state.user.addresses : (state.user.address ? [{ id: 'primary', label: 'Primary address', value: state.user.address, isDefault: true }] : []);
  return `<section class="account-hero"><div class="profile-avatar-wrap">${profileAvatar({ ...state.user, profilePhoto: photo }, true)}${state.profilePhotoMenuOpen ? renderPhotoMenu(photo) : ''}</div><div><div class="profile-community">${roleLabel(state.user.role)} account</div><h1>${escapeHtml(state.user.name)}</h1><p>${seller ? tr('sellerIdentity') : tr('buyerIdentity')}</p></div><button class="btn btn-ghost" data-action="logout">${tr('signOut')}</button></section><div class="account-layout"><section class="studio-panel"><div class="panel-heading"><div><h2>${tr('personalDetails')}</h2><p>${state.profileEditOpen ? 'Make changes to your identity, role, and contact details.' : tr('accountReadOnly')}</p></div><span style="color:var(--coral);font-size:23px">◎</span></div>${state.profileEditOpen ? renderProfileEditor(state.user) : renderProfileSummary(state.user)}${!state.profileEditOpen ? `<div class="account-security"><button class="btn btn-ghost btn-small" data-action="change-password">Change password</button><span>Password is protected and can be changed any time.</span></div>` : ''}</section><aside>${seller ? `<div class="account-shortcut seller-shortcut"><div class="eyebrow">${tr('sellerTools')}</div><h3>${tr('keepShelfMoving')}</h3><p>See products, buyer details, incoming orders, and revenue in one view.</p><button class="btn btn-dark btn-small" data-action="seller-dashboard">${tr('openDashboard')} →</button></div>` : `<div class="account-shortcut buyer-shortcut"><div class="eyebrow">${tr('buyerTools')}</div><h3>Everything you chose, together.</h3><div class="shortcut-row"><button data-action="cart"><strong>${state.cart.count}</strong><span>items in cart</span></button><button data-action="orders"><strong>${state.orders?.length || 0}</strong><span>orders placed</span></button></div><button class="btn btn-dark btn-small" data-action="explore">${tr('explore')} →</button></div>`}<div class="account-shortcut address-book"><div class="eyebrow">${tr('addressBook')}</div><h3>${tr('deliveryAddress')}</h3>${addresses.length ? addresses.map((address) => `<div class="saved-address"><strong>${escapeHtml(address.label || 'Address')}</strong><span>${escapeHtml(address.value)}</span>${address.isDefault ? '<small>Default</small>' : ''}<div><button class="text-link" data-action="default-address" data-id="${escapeHtml(address.id)}">${address.isDefault ? 'Default' : 'Make default'}</button><button class="text-link danger-link" data-action="delete-address" data-id="${escapeHtml(address.id)}">Remove</button></div></div>`).join('') : `<p>${tr('noAddress')}</p>`}<button class="btn btn-dark btn-small" data-action="add-address">Add delivery address →</button></div><div class="account-note">Click the pencil on your avatar to change or remove your profile photo. Edit profile also lets you switch between Buyer and Seller.</div></aside></div>`;
}

function renderSellerDashboard() {
  if (state.user?.role !== 'seller') return renderRoleGate('Seller dashboard', 'This workspace is visible only to seller accounts so buyer information stays separated from seller tools.', 'open-auth', 'Sign up as a seller');
  if (!state.sellerDashboard) return renderLoadingCard('Opening your seller dashboard…');
  const dashboard = state.sellerDashboard;
  return `<section class="dashboard-head"><div><div class="eyebrow">${tr('sellerWorkspace')}</div><h1>${tr('dashboardTitle')}</h1></div><button class="btn btn-primary" data-action="toggle-add-product">${state.sellerAddOpen ? tr('closeProductForm') : tr('addProduct')}</button></section><div class="dashboard-stats"><div><span>${tr('products')}</span><strong>${dashboard.stats.products}</strong><small>${tr('liveOnShelf')}</small></div><div><span>${tr('orders')}</span><strong>${dashboard.stats.orders}</strong><small>${tr('journeys')}</small></div><div><span>${tr('grossValue')}</span><strong>${money(dashboard.stats.revenue)}</strong><small>${tr('beforeShipping')}</small></div><div><span>${tr('lowStock')}</span><strong>${dashboard.stats.lowStock || 0}</strong><small>${dashboard.stats.pendingApprovals || 0} ${tr('pendingApproval')}</small></div></div><section class="dashboard-section seller-analytics"><div class="section-heading compact-heading"><div><div class="eyebrow">${tr('sellerWorkspace')}</div><h2>Clear business signals</h2><p>Sales exclude cancelled orders and update from the order database.</p></div></div><div class="summary-grid"><div class="summary-card"><div class="summary-label">${tr('unitsSold')}</div><div class="summary-value">${dashboard.stats.unitsSold || 0}</div></div><div class="summary-card"><div class="summary-label">${tr('averageOrderValue')}</div><div class="summary-value">${money(dashboard.stats.averageOrderValue || 0)}</div></div><div class="summary-card"><div class="summary-label">${tr('topProduct')}</div><div class="summary-value summary-value-small">${escapeHtml(dashboard.stats.topProduct || '—')}</div></div><div class="summary-card"><div class="summary-label">${tr('adminCases')}</div><div class="summary-value">${(dashboard.stats.openDisputes || 0) + (dashboard.stats.openReturns || 0)}</div></div></div></section>${state.sellerAddOpen ? renderAddProductForm() : ''}<section class="dashboard-section seller-return-section"><div class="section-heading compact-heading"><div><div class="eyebrow">Customer cases</div><h2>Return requests</h2><p>See return reasons and the current KALAA decision.</p></div></div><div class="case-list">${(dashboard.returns||[]).length ? (dashboard.returns||[]).map(item=>`<div class="case-row"><div><strong>${escapeHtml(item.orderId)} · ${escapeHtml(item.reason)}</strong><span>${escapeHtml(item.details||'No additional details provided.')}</span></div><span class="case-status">${escapeHtml(item.status)}</span></div>`).join('') : '<div class="empty-state">No open return requests.</div>'}</div></section><section class="dashboard-section"><div class="section-heading compact-heading"><div><div class="eyebrow">${tr('yourShelf')}</div><h2>${tr('catalogue')}</h2><p>${tr('keepCatalogueCurrent')}</p></div><span class="results-count">${dashboard.listings.length} ${tr('products').toLowerCase()}</span></div><div class="seller-products">${dashboard.listings.length ? dashboard.listings.map((listing) => renderProductCard(listing, { seller: true })).join('') : '<div class="empty-state">No products yet. Add your first product or use the AI studio.</div>'}</div></section><section class="dashboard-section"><div class="section-heading compact-heading"><div><div class="eyebrow">${tr('buyerActivity')}</div><h2>${tr('incomingOrders')}</h2><p>${tr('updateStatus')}</p></div></div><div class="orders-list">${dashboard.orders.length ? dashboard.orders.map((order) => renderOrderCard(order, 'seller')).join('') : '<div class="empty-state">Your first order will appear here with buyer details.</div>'}</div></section><section class="dashboard-section"><div class="section-heading compact-heading"><div><div class="eyebrow">${tr('peopleBehindOrders')}</div><h2>${tr('buyerDetails')}</h2><p>${tr('contactBuyers')}</p></div></div>${dashboard.buyers.length ? `<div class="people-table">${dashboard.buyers.map(renderPersonRow).join('')}</div>` : '<div class="empty-state">No buyer relationships yet.</div>'}</section>`;
}

function renderAddProductForm() {
  const editing = state.sellerDashboard?.listings?.find((listing) => listing.id === state.editingProductId) || state.productDetail?.listing;
  const isEditing = Boolean(editing && editing.id === state.editingProductId);
  return `<section class="studio-panel add-product-panel"><div class="panel-heading"><div><h2>${isEditing ? tr('editProduct') : tr('addProductDirectly')}</h2><p>${isEditing ? tr('productPending') : tr('quickInventory')}</p></div><span style="color:var(--coral);font-size:23px">✦</span></div><form data-form="product" class="product-form-grid"><div><label class="field-label" for="productTitle">${tr('productTitle')}</label><input id="productTitle" name="title" value="${escapeHtml(isEditing ? editing.aiTitle : '')}" placeholder="e.g. Hand-painted terracotta bowl" required /></div><div><label class="field-label" for="productCategory">${tr('category')}</label><select id="productCategory" name="category">${categories.slice(1).map((category) => `<option ${isEditing && editing.category === category ? 'selected' : ''}>${category}</option>`).join('')}</select></div><div class="full-span"><label class="field-label" for="productDescription">${tr('description')}</label><textarea id="productDescription" name="description" placeholder="What should buyers know?" required>${escapeHtml(isEditing ? editing.aiDescription : '')}</textarea></div><div><label class="field-label" for="productPrice">${tr('priceInr')}</label><input id="productPrice" name="price" type="number" min="1" value="${isEditing ? Number(editing.suggestedPrice || 0) : ''}" placeholder="1200" required /></div><div><label class="field-label" for="productStock">${tr('stock')}</label><input id="productStock" name="stock" type="number" min="0" step="1" value="${isEditing ? Number(editing.stock ?? 0) : 5}" required /></div><div><label class="field-label" for="productPhoto">${tr('photoUrl')} <span style="font-weight:400;color:var(--muted)">(optional)</span></label><input id="productPhoto" name="photoUrl" value="${escapeHtml(isEditing ? editing.photoUrl || '' : '')}" placeholder="https://…" /></div><div class="form-actions full-span"><button class="btn btn-ghost" type="button" data-action="cancel-edit-product">${tr('cancel')}</button><button class="btn btn-primary" type="submit">${isEditing ? tr('saveProduct') : tr('addToShelf')} <span>→</span></button></div></form></section>`;
}

function renderAddProductForm() {
  const editing = state.sellerDashboard?.listings?.find((listing) => listing.id === state.editingProductId) || state.productDetail?.listing;
  const isEditing = Boolean(editing && editing.id === state.editingProductId);
  const variants = (editing?.variants || []).map((variant) => `${variant.name} | ${variant.priceAdjustment || 0} | ${Number.isInteger(variant.stock) ? variant.stock : ''}`).join('\n');
  return `<section class="studio-panel add-product-panel"><div class="panel-heading"><div><h2>${isEditing ? tr('editProduct') : tr('addProductDirectly')}</h2><p>${isEditing ? tr('productPending') : tr('quickInventory')}</p></div><span style="color:var(--coral);font-size:23px">✦</span></div><form data-form="product" class="product-form-grid"><div><label class="field-label" for="productTitle">${tr('productTitle')}</label><input id="productTitle" name="title" value="${escapeHtml(isEditing ? editing.aiTitle : '')}" placeholder="e.g. Hand-painted terracotta bowl" required /></div><div><label class="field-label" for="productCategory">${tr('category')}</label><select id="productCategory" name="category">${categories.slice(1).map((category) => `<option ${isEditing && editing.category === category ? 'selected' : ''}>${category}</option>`).join('')}</select></div><div class="full-span"><label class="field-label" for="productDescription">${tr('description')}</label><textarea id="productDescription" name="description" minlength="10" maxlength="3000" placeholder="What should buyers know?" required>${escapeHtml(isEditing ? editing.aiDescription : '')}</textarea></div><div><label class="field-label" for="productPrice">${tr('priceInr')}</label><input id="productPrice" name="price" type="number" min="1" value="${isEditing ? Number(editing.suggestedPrice || 0) : ''}" placeholder="1200" required /></div><div><label class="field-label" for="productStock">${tr('stock')}</label><input id="productStock" name="stock" type="number" min="0" step="1" value="${isEditing ? Number(editing.stock ?? 0) : 5}" required /></div><div class="full-span"><label class="field-label" for="productVariants">Product options <span style="font-weight:400;color:var(--muted)">(one per line: name | extra price | stock)</span></label><textarea id="productVariants" name="variants" placeholder="Small | 0 | 3\nLarge | 200 | 2">${escapeHtml(variants)}</textarea></div><div class="full-span"><label class="field-label" for="productImageFiles">Product images <span style="font-weight:400;color:var(--muted)">(choose up to 8 files from your laptop)</span></label><input id="productImageFiles" type="file" accept="image/jpeg,image/png,image/webp" multiple /><div class="product-image-upload-note">${isEditing && (editing.images || []).length ? `Existing gallery: ${(editing.images || []).length} image${editing.images.length===1?'':'s'}. New files will be added to the gallery.` : 'You can select multiple images at once. No image URL is required.'}</div>${(isEditing ? (editing.images || []) : []).map(src=>`<img class="edit-image-thumb" src="${escapeHtml(src)}" alt="Existing product image" />`).join('')}</div><div class="form-actions full-span"><button class="btn btn-ghost" type="button" data-action="cancel-edit-product">${tr('cancel')}</button><button class="btn btn-primary" type="submit">${isEditing ? tr('saveProduct') : tr('addToShelf')} <span>→</span></button></div></form></section>`;
}

function renderSellerDashboardEnhanced() {
  if (state.user?.role !== 'seller') return renderRoleGate('Seller dashboard', 'This workspace is visible only to seller accounts.', 'open-auth', 'Sign up as a seller');
  if (!state.sellerDashboard) return renderLoadingCard('Opening your seller dashboard…');
  const dashboard = state.sellerDashboard;
  const bulk = dashboard.wholesaleRequests || [];
  const verification = dashboard.verificationStatus || 'pending';
  return `<section class="dashboard-head"><div><div class="eyebrow">${tr('sellerWorkspace')}</div><h1>${tr('dashboardTitle')}</h1><p class="page-subtitle">${tr('sellerVerification')}: <strong>${escapeHtml(verification === 'verified' ? tr('verified') : verification)}</strong></p></div><button class="btn btn-primary" data-action="toggle-add-product">${state.sellerAddOpen ? tr('closeProductForm') : tr('addProduct')}</button></section><div class="dashboard-stats"><div><span>${tr('products')}</span><strong>${dashboard.stats.products}</strong><small>${tr('publishedPendingDraft')}</small></div><div><span>${tr('orders')}</span><strong>${dashboard.stats.orders}</strong><small>${tr('buyerOrders')}</small></div><div><span>${tr('grossValue')}</span><strong>${money(dashboard.stats.revenue)}</strong><small>${tr('excludingCancelled')}</small></div><div><span>${tr('lowStock')}</span><strong>${dashboard.stats.lowStock || 0}</strong><small>${tr('lowStockAlerts')}</small></div></div><section class="dashboard-section seller-analytics"><div class="section-heading compact-heading"><div><div class="eyebrow">${tr('businessOverview')}</div><h2>${tr('clearBusinessSignals')}</h2><p>${tr('salesReviewsInventoryCases')}</p></div></div><div class="summary-grid"><div class="summary-card"><div class="summary-label">${tr('unitsSold')}</div><div class="summary-value">${dashboard.stats.unitsSold || 0}</div></div><div class="summary-card"><div class="summary-label">${tr('averageOrderValue')}</div><div class="summary-value">${money(dashboard.stats.averageOrderValue || 0)}</div></div><div class="summary-card"><div class="summary-label">${tr('sellerRating')}</div><div class="summary-value">${dashboard.stats.rating || '—'} / 5</div></div><div class="summary-card"><div class="summary-label">${tr('wholesaleCases')}</div><div class="summary-value">${dashboard.stats.wholesaleRequests || 0}</div></div></div></section>${state.sellerAddOpen ? renderAddProductForm() : ''}<section class="dashboard-section seller-return-section"><div class="section-heading compact-heading"><div><div class="eyebrow">${tr('customerCases')}</div><h2>${tr('returnRequests')}</h2><p>${tr('seeBuyerReturn')}</p></div></div><div class="case-list">${(dashboard.returns||[]).length ? (dashboard.returns||[]).map(item=>`<div class="case-row"><div><strong>${escapeHtml(item.orderId)} · ${escapeHtml(item.reason)}</strong><span>${escapeHtml(item.details||tr('noAdditionalDetails'))}</span></div><span class="case-status">${escapeHtml(item.status)}</span></div>`).join('') : `<div class="empty-state">${tr('noOpenReturns')}</div>`}</div></section><section class="dashboard-section"><div class="section-heading compact-heading"><div><div class="eyebrow">${tr('yourShelf')}</div><h2>${tr('catalogue')}</h2><p>${tr('draftPublishMonitor')}</p></div><span class="results-count">${dashboard.listings.length} ${tr('productsCount')}</span></div><div class="seller-products">${dashboard.listings.length ? dashboard.listings.map((listing) => renderProductCard(listing, { seller: true })).join('') : `<div class="empty-state">${tr('noProductsYet')}</div>`}</div></section><section class="dashboard-section"><div class="section-heading compact-heading"><div><div class="eyebrow">${tr('wholesale')}</div><h2>${tr('bulkOrderRequests')}</h2><p>${tr('respondBulk')}</p></div></div><div class="case-list">${bulk.length ? bulk.map((request) => `<div class="case-row"><div><strong>${escapeHtml(request.listingTitle)}</strong><span>${escapeHtml(request.buyerName)} · ${request.quantity} ${tr('unitsSold').toLowerCase()} · ${escapeHtml(request.message)}</span></div><select data-action="wholesale-status" data-id="${escapeHtml(request.id)}">${['requested', 'quoted', 'accepted', 'rejected', 'completed'].map((status) => `<option value="${status}" ${request.status === status ? 'selected' : ''}>${status}</option>`).join('')}</select></div>`).join('') : `<div class="empty-state">${tr('noWholesale')}</div>`}</div></section><section class="dashboard-section"><div class="section-heading compact-heading"><div><div class="eyebrow">${tr('buyerActivity')}</div><h2>${tr('incomingOrders')}</h2><p>${tr('updateStatus')}</p></div></div><div class="orders-list">${dashboard.orders.length ? dashboard.orders.map((order) => renderOrderCard(order, 'seller')).join('') : `<div class="empty-state">${tr('firstOrderHere')}</div>`}</div></section><section class="dashboard-section"><div class="section-heading compact-heading"><div><div class="eyebrow">${tr('peopleBehindOrders')}</div><h2>${tr('buyerDetails')}</h2></div></div>${dashboard.buyers.length ? `<div class="people-table">${dashboard.buyers.map(renderPersonRow).join('')}</div>` : `<div class="empty-state">${tr('buyerRelationships')}</div>`}</section>`;
}

function renderPersonRow(person, options = {}) {
  const verification = options.admin && person.role === 'seller' ? `<select data-action="admin-verification" data-id="${escapeHtml(person.id)}" aria-label="Seller verification"><option value="pending" ${person.verificationStatus === 'pending' ? 'selected' : ''}>Verification pending</option><option value="verified" ${person.verificationStatus === 'verified' ? 'selected' : ''}>Verified</option><option value="rejected" ${person.verificationStatus === 'rejected' ? 'selected' : ''}>Rejected</option></select>` : '';
  const adminControls = options.admin ? `<div class="admin-person-actions">${verification}<select data-action="admin-user-role" data-id="${escapeHtml(person.id)}" aria-label="Change ${escapeHtml(person.name)} role"><option value="buyer" ${person.role === 'buyer' ? 'selected' : ''}>Buyer</option><option value="seller" ${person.role === 'seller' ? 'selected' : ''}>Seller</option></select><button type="button" class="text-link danger-link" data-action="admin-remove-user" data-id="${escapeHtml(person.id)}">Remove account</button></div>` : '';
  return `<div class="person-row">${avatar(person, person.accent)}<div><strong>${escapeHtml(person.name)}</strong><span>${escapeHtml(roleLabel(person.role))} · ${escapeHtml(person.community || 'India')}</span></div><div><span>${escapeHtml(person.email)}</span><span>${escapeHtml(person.phone || 'Phone not added')}</span></div><div class="address-cell">${escapeHtml(person.address || 'Address not added')}</div>${adminControls}</div>`;
}

function renderAdminListingRow(listing) {
  const approval = listing.approvalStatus || 'pending';
  return `<div class="admin-list-row"><div class="mini-product-mark">${categoryEmoji[listing.category] || '✺'}</div><button type="button" class="admin-product-link" data-action="product" data-id="${escapeHtml(listing.id)}"><strong>${escapeHtml(listing.aiTitle)}</strong><span>${escapeHtml(listing.category)} · ${escapeHtml(listing.artisanName)}</span></button><div class="admin-stock"><strong>${listing.stock}</strong><span>${tr('stock')}</span></div><strong>${money(listing.suggestedPrice)}</strong><select data-action="admin-approval" data-id="${escapeHtml(listing.id)}" aria-label="${escapeHtml(tr('productDetails'))}"><option value="pending" ${approval === 'pending' ? 'selected' : ''}>${tr('pendingApproval')}</option><option value="approved" ${approval === 'approved' ? 'selected' : ''}>${tr('approveProduct')}</option><option value="rejected" ${approval === 'rejected' ? 'selected' : ''}>${tr('rejectProduct')}</option></select><button type="button" class="text-link danger-link" data-action="delete-product" data-id="${escapeHtml(listing.id)}">${tr('delete')}</button></div>`;
}

function renderAdminCases(data) {
  const returns = (data.returns || []).filter((item) => !['rejected', 'refunded'].includes(item.status)).map((item) => `<div class="case-row case-row-expanded"><div><strong>${tr('returnOrder')} · ${escapeHtml(item.orderId)}</strong><span><b>Reason:</b> ${escapeHtml(item.reason)}</span><span><b>Details:</b> ${escapeHtml(item.details || 'No additional details provided.')}</span><span><b>Buyer:</b> ${escapeHtml(item.buyerName || 'Buyer')}</span></div><select data-action="admin-return" data-id="${escapeHtml(item.id)}">${({requested:['requested','approved','rejected'],approved:['approved','rejected'],handed_over:['handed_over','received','rejected'],received:['received','refunded','rejected'],refunded:['refunded'],rejected:['rejected']})[item.status] .map((status) => `<option value="${status}" ${item.status === status ? 'selected' : ''}>${returnStatusLabel(status)}</option>`).join('')}</select></div>`);
  const disputes = (data.disputes || []).filter((item) => !['resolved', 'rejected'].includes(item.status)).map((item) => `<div class="case-row"><div><strong>${tr('reportIssue')}</strong><span>${escapeHtml(item.orderId)} · ${escapeHtml(item.reason)}</span></div><select data-action="admin-dispute" data-id="${escapeHtml(item.id)}">${['open', 'in_review', 'resolved', 'rejected'].map((status) => `<option value="${status}" ${item.status === status ? 'selected' : ''}>${status.replace('_', ' ')}</option>`).join('')}</select></div>`);
  const reports = (data.reports || []).filter((item) => !['resolved', 'rejected'].includes(item.status)).map((item) => `<div class="case-row"><div><strong>Account or product report</strong><span>${escapeHtml(item.reporterName)} · ${escapeHtml(item.reason)} · ${escapeHtml(item.details)}</span></div><select data-action="admin-report" data-id="${escapeHtml(item.id)}">${['open', 'in_review', 'resolved', 'rejected'].map((status) => `<option value="${status}" ${item.status === status ? 'selected' : ''}>${status.replace('_', ' ')}</option>`).join('')}</select></div>`);
  const wholesale = (data.wholesaleRequests || []).filter((item) => !['rejected', 'completed'].includes(item.status)).map((item) => `<div class="case-row"><div><strong>Wholesale request</strong><span>${escapeHtml(item.listingTitle)} · ${escapeHtml(item.buyerName)} · ${item.quantity} units</span></div><span class="case-status">${escapeHtml(item.status)}</span></div>`);
  const pendingReviews = (data.reviews || []).filter((item) => item.status !== 'rejected').map((item) => `<div class="case-row"><div><strong>Review moderation</strong><span>${escapeHtml(item.buyerName)} · ${escapeHtml(item.comment)}</span></div><select data-action="admin-review" data-id="${escapeHtml(item.id)}"><option value="${escapeHtml(item.status)}">${escapeHtml(item.status)}</option><option value="approved">approve</option><option value="rejected">reject</option><option value="hidden">hide</option></select></div>`);
  return `<section class="admin-panel"><div class="section-heading compact-heading"><div><div class="eyebrow">${tr('adminCases')}</div><h2>${tr('openReturns')} · ${tr('openDisputes')} · Reports</h2><p>Review customer cases, reports, wholesale requests, and product reviews.</p></div></div><div class="case-list">${returns.concat(disputes, reports, wholesale, pendingReviews).join('') || `<div class="empty-state">${tr('noCases')}</div>`}</div></section>`;
}

function renderAdmin() {
  if (state.user?.role !== 'admin') return renderRoleGate('Admin portal', 'The admin portal is a separate oversight view for the कला हाट team.', 'open-auth', 'Admin sign in');
  if (!state.adminOverview) return renderLoadingCard('Loading platform overview…');
  const data = state.adminOverview;
  const buyers = data.users.filter((user) => user.role === 'buyer');
  const sellers = data.users.filter((user) => user.role === 'seller');
  const overview = `<section class="dashboard-head admin-head"><div><div class="eyebrow">${tr('adminOperations')}</div><h1>${tr('wholeMarketplace')}</h1><p class="page-subtitle">${tr('fullVisibility')}</p></div><div class="admin-lock"><span>●</span> ${tr('adminOnlyView')}</div></section><div class="dashboard-stats admin-stats"><div><span>${tr('buyersLabel')}</span><strong>${data.stats.buyers}</strong><small>${tr('registeredAccounts')}</small></div><div><span>${tr('sellersLabel')}</span><strong>${data.stats.sellers}</strong><small>${tr('makerAccounts')}</small></div><div><span>${tr('productsLabel')}</span><strong>${data.stats.products}</strong><small>${data.stats.pendingApprovals || 0} ${tr('pendingApproval')}</small></div><div><span>${tr('grossOrderValue')}</span><strong>${money(data.stats.grossValue)}</strong><small>${tr('prototypeTotal')}</small></div><div><span>${tr('pendingOrders')}</span><strong>${data.stats.pendingOrders || 0}</strong><small>${tr('ordersLabel')}</small></div><div><span>${tr('openDisputes')}</span><strong>${data.stats.openDisputes || 0}</strong><small>${tr('openReturns')}: ${data.stats.openReturns || 0}</small></div></div><section class="admin-panel"><div class="section-heading compact-heading"><div><div class="eyebrow">${tr('peopleDirectory')}</div><h2>${tr('allBuyersSellers')}</h2><p>${tr('viewFullDetails')}</p></div><span class="results-count">${buyers.length} ${tr('buyersLabel').toLowerCase()} · ${sellers.length} ${tr('sellersLabel').toLowerCase()}</span></div><div class="people-table admin-people">${data.users.filter((user) => user.role !== 'admin').map((user) => renderPersonRow(user, { admin: true })).join('')}</div></section><div class="admin-two-column"><section class="admin-panel"><div class="section-heading compact-heading"><div><div class="eyebrow">${tr('inventory')}</div><h2>${tr('allProducts')}</h2><p>${tr('removeListings')}</p></div></div><div class="admin-list">${data.listings.map(renderAdminListingRow).join('')}</div></section><section class="admin-panel"><div class="section-heading compact-heading"><div><div class="eyebrow">${tr('ordersLabel')}</div><h2>${tr('platformActivity')}</h2><p>${tr('updateAnyOrder')}</p></div></div><div class="orders-list admin-orders">${data.orders.length ? data.orders.map((order) => renderOrderCard(order, 'admin')).join('') : `<div class="empty-state">${tr('noPlatformOrders')}</div>`}</div></section></div>`;
  return `${overview}${renderAdminCases(data)}<section class="admin-panel audit-panel"><div class="section-heading compact-heading"><div><div class="eyebrow">${tr('auditLog')}</div><h2>Recent changes</h2><p>Security history for account, listing, order, and case operations.</p></div></div><div class="audit-list">${(data.audit || []).slice(0, 12).map((event) => `<div class="audit-row"><strong>${escapeHtml(event.action)}</strong><span>${escapeHtml(event.actorName)} · ${escapeHtml(event.entityType)} ${escapeHtml(event.entityId)}</span><small>${new Date(event.createdAt).toLocaleString('en-IN')}</small></div>`).join('') || `<div class="empty-state">${tr('noCases')}</div>`}</div></section>`;
}

function renderLoadingCard(message) { return `<section class="loading-screen"><div class="access-card"><div class="loading-orb"></div><h1>${escapeHtml(message)}</h1></div></section>`; }

function renderProfile() {
  const profile = state.profile;
  if (!profile) return renderLoadingCard('Opening a maker story…');
  const { artisan, listings } = profile;
  return `<section class="profile-hero">${profileAvatar(artisan)}<div><div class="profile-community">${escapeHtml(artisan.community || 'India')}</div><h1>${escapeHtml(artisan.name)}</h1><p>${escapeHtml(artisan.bio)}</p></div><div class="profile-stat"><strong>${listings.length}</strong><span>pieces shared</span></div></section><section class="section-heading"><div><div class="eyebrow">The work</div><h2>Made by ${escapeHtml(artisan.name.split(' ')[0])}</h2><p>Objects that carry a little bit of home with them.</p></div><button class="text-link" data-action="explore">Back to explore ↗</button></section><div class="listing-grid">${listings.length ? listings.map(renderProductCard).join('') : '<div class="empty-state">This maker is just getting started. Check back soon.</div>'}</div>`;
}

function renderProfileEnhanced() {
  const profile = state.profile;
  if (!profile) return renderLoadingCard('Opening a maker story…');
  const { artisan, listings } = profile;
  const rating = profile.reviewSummary || { average: 0, count: 0 };
  return `<section class="profile-hero">${profileAvatar(artisan)}<div><div class="profile-community">${escapeHtml(artisan.community || 'India')}</div><h1>${escapeHtml(artisan.name)}</h1><p>${escapeHtml(artisan.bio || 'A local maker sharing useful, handmade work.')}</p><div class="rating-line">${renderStars(rating.average)} ${rating.count ? `${rating.average} from ${rating.count} reviews` : 'New seller'}</div><span class="verification-pill">Seller verification: ${escapeHtml(artisan.verificationStatus || 'pending')}</span></div><div class="profile-stat"><strong>${listings.length}</strong><span>pieces shared</span></div></section><section class="section-heading"><div><div class="eyebrow">The work</div><h2>Made by ${escapeHtml(artisan.name.split(' ')[0])}</h2><p>Objects that carry a little bit of home with them.</p></div><button class="text-link" data-action="explore">Back to explore ↗</button></section><div class="listing-grid">${listings.length ? listings.map(renderProductCard).join('') : '<div class="empty-state">This maker is just getting started. Check back soon.</div>'}</div>`;
}

function renderInsights() {
  const insights = state.insights;
  if (!insights) return renderLoadingCard('Gathering market signals…');
  const maxCount = Math.max(...insights.categories.map((item) => item.value), 1);
  const maxPrice = Math.max(...insights.priceBands.map((item) => item.max), 1);
  return `<section class="insights-hero"><div><div class="insights-label">${tr('marketGrounded')}</div><h1>${tr('signalsBetter')}</h1><p>${tr('marketDescription')}</p></div><div class="insights-disclaimer">${tr('illustrativeData')}<br />${tr('updatedNow')}</div></section><div class="summary-grid">${insights.summary.map((item) => `<div class="summary-card"><div class="summary-label">${escapeHtml(item.label)}</div><div class="summary-value">${escapeHtml(item.value)}</div><div class="summary-detail">${escapeHtml(item.detail)}</div></div>`).join('')}</div><div class="chart-grid"><section class="chart-card"><h3>${tr('whatNoticed')}</h3><p>${tr('relativeCategory')}</p><div class="vertical-chart">${insights.categories.map((item) => `<div class="chart-column"><span class="chart-value">${item.value}</span><div class="chart-bar" style="height:${Math.max(12, item.value / maxCount * 130)}px"></div><span class="chart-label">${escapeHtml(item.category)}</span></div>`).join('')}</div></section><section class="chart-card"><h3>${tr('fairStartingRange')}</h3><p>${tr('suggestedBands')}</p><div class="price-list">${insights.priceBands.map((item) => `<div class="price-row"><span>${escapeHtml(item.category)}</span><span class="price-track"><span class="price-fill" style="width:${Math.max(18, item.max / maxPrice * 100)}%"></span></span><strong>${money(item.min)} – ${money(item.max)}</strong></div>`).join('')}</div><div class="insight-method">${tr('estimatorNote')}</div></section></div>`;
}

function renderAuthModal() {
  const signup = state.authMode === 'signup';
  const photoPreview = signup && state.authPhoto ? `<div class="auth-photo-preview"><img src="${escapeHtml(state.authPhoto)}" alt="Profile preview" /><button type="button" class="text-link" data-action="remove-auth-photo">Remove photo</button></div>` : '';
  return `<div class="modal-backdrop" data-action="close-modal"><section class="modal auth-modal" role="dialog" aria-modal="true" aria-labelledby="authTitle" onclick="event.stopPropagation()"><button class="btn-icon modal-close" data-action="close-modal" aria-label="Close">×</button><div class="eyebrow">Welcome to KALAA</div><h2 id="authTitle">${signup ? 'Choose your side of the story.' : 'Good to see you again.'}</h2><p>${signup ? 'Your role shapes the tools and pages you see after sign up.' : 'Sign in to your buyer account, seller workspace, or the admin portal.'}</p><form data-form="auth">${signup ? `<label class="field-label" for="authRole">I am joining as</label><select id="authRole" name="role"><option value="buyer">Buyer — discover and order pieces</option><option value="seller">Seller — share and manage my craft</option></select><label class="field-label" for="authName">Full name</label><input id="authName" name="name" placeholder="e.g. Meera Devi" required />` : ''}<label class="field-label" for="authEmail">Email address</label><input id="authEmail" name="email" type="email" placeholder="you@example.com" required />${emailStatusMarkup()}<label class="field-label" for="authPhone">Phone number ${signup ? '<span style="font-weight:400;color:var(--muted)">(optional)</span>' : ''}</label><input id="authPhone" name="phone" placeholder="+91 98765 43210" ${signup ? '' : 'style="display:none"'} /><label class="field-label" for="authAddress" ${signup ? '' : 'style="display:none"'}>Address</label><textarea id="authAddress" name="address" placeholder="House, street, city, PIN" ${signup ? '' : 'style="display:none"'}></textarea>${signup ? `<label class="field-label" for="authPhotoInput">Profile picture <span style="font-weight:400;color:var(--muted)">(optional)</span></label><label class="file-button auth-photo-button">${state.authPhoto ? 'Choose a different photo' : 'Choose a profile photo'}<input id="authPhotoInput" type="file" accept="image/jpeg,image/png,image/webp" hidden /></label>${photoPreview}` : ''}<label class="field-label" for="authPassword">Password</label><input id="authPassword" name="password" type="password" placeholder="••••••••" required />${passwordStrengthMarkup()}<div class="form-actions"><button class="btn btn-primary" type="submit">${signup ? 'Create account' : 'Sign in'} <span>→</span></button></div></form>${!signup ? '<div class="demo-credentials">Demo access: buyer `ananya@kalaa.demo` / `demo` · seller `meera@kalaa.demo` / `demo` · admin credentials are configured separately.</div>' : '<div class="demo-credentials">Use a valid email, a strong password, and choose Buyer or Seller. You can change the role later from your profile.</div>'}<div class="modal-switch">${signup ? 'Already have an account?' : 'New to KALAA?'} <button data-action="toggle-auth">${signup ? 'Sign in' : 'Create an account'}</button></div></section></div>`;
}

function renderAuthModal() {
  const signup = state.authMode === 'signup';
  const photoPreview = signup && state.authPhoto ? `<div class="auth-photo-preview"><img src="${escapeHtml(state.authPhoto)}" alt="Profile preview" /><button type="button" class="text-link" data-action="remove-auth-photo">Remove photo</button></div>` : '';
  return `<div class="modal-backdrop" data-action="close-modal"><section class="modal auth-modal" role="dialog" aria-modal="true" aria-labelledby="authTitle" onclick="event.stopPropagation()"><button class="btn-icon modal-close" data-action="close-modal" aria-label="Close">×</button><div class="eyebrow">कला हाट</div><h2 id="authTitle">${signup ? 'Create your marketplace account.' : 'Welcome back.'}</h2><p>${signup ? 'Choose Buyer or Seller. You can change this later from Edit profile.' : 'Sign in to your buyer account, seller workspace, or admin portal.'}</p><form data-form="auth">${signup ? `<label class="field-label" for="authRole">I am joining as</label><select id="authRole" name="role"><option value="buyer">Buyer — discover and order pieces</option><option value="seller">Seller — share and manage my craft</option></select><label class="field-label" for="authName">Full name</label><input id="authName" name="name" placeholder="e.g. Meera Devi" required />` : ''}<label class="field-label" for="authEmail">Email address</label><input id="authEmail" name="email" type="email" placeholder="you@example.com" required />${emailStatusMarkup()}${signup ? `<label class="field-label" for="authPhone">Phone number <span style="font-weight:400;color:var(--muted)">(optional)</span></label><input id="authPhone" name="phone" placeholder="+91 98765 43210" /><label class="field-label" for="authAddress">Address</label><textarea id="authAddress" name="address" placeholder="House, street, city, PIN"></textarea><label class="field-label" for="authPhotoInput">Profile picture <span style="font-weight:400;color:var(--muted)">(optional)</span></label><label class="file-button auth-photo-button">${state.authPhoto ? 'Choose a different photo' : 'Choose a profile photo'}<input id="authPhotoInput" type="file" accept="image/jpeg,image/png,image/webp" hidden /></label>${photoPreview}` : ''}<label class="field-label" for="authPassword">Password</label><input id="authPassword" name="password" type="password" placeholder="••••••••" required />${passwordStrengthMarkup()}<div class="form-actions"><button class="btn btn-primary" type="submit">${signup ? 'Create account' : 'Sign in'} <span>→</span></button></div></form>${!signup ? '<button class="text-link auth-forgot" type="button" data-action="forgot-password">Forgot password?</button>' : ''}<div class="demo-credentials">${signup ? 'Use a strong password. Your role can be changed later.' : 'Demo: buyer `ananya@kalaa.demo` / `demo` · seller `meera@kalaa.demo` / `demo`'}</div><div class="modal-switch">${signup ? 'Already have an account?' : 'New to कला हाट?'} <button data-action="toggle-auth">${signup ? 'Sign in' : 'Create an account'}</button></div></section></div>`;
}

async function api(pathname, options = {}) {
  const { timeoutMs = 15000, signal: externalSignal, ...fetchOptions } = options;
  const headers = { 'Content-Type': 'application/json', ...(fetchOptions.headers || {}) };
  if (state.token) headers.Authorization = `Bearer ${state.token}`;
  const controller = new AbortController();
  const abortFromCaller = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) controller.abort();
    else externalSignal.addEventListener('abort', abortFromCaller, { once: true });
  }
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(pathname, { ...fetchOptions, headers, signal: controller.signal });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || `Request failed (${response.status}).`);
    return data;
  } catch (error) {
    if (error.name === 'AbortError') throw new Error('The request took too long. Please try again.');
    throw error;
  } finally {
    clearTimeout(timeout);
    externalSignal?.removeEventListener('abort', abortFromCaller);
  }
}

async function fetchEmailStatus(email) {
  const response = await fetch(`/api/auth/email-status?email=${encodeURIComponent(email)}`);
  return response.json();
}

async function checkAuthEmail() {
  const input = document.querySelector('#authEmail');
  const email = input?.value.trim() || '';
  if (!email) { state.authEmailStatus = null; document.querySelector('#authEmailStatus')?.remove(); return; }
  state.authEmailStatus = { email, valid: false, exists: false, message: 'Checking this email…' };
  updateEmailStatusDom();
  try {
    const status = await fetchEmailStatus(email);
    if (state.modal && document.querySelector('#authEmail')?.value.trim() === email) { state.authEmailStatus = status; updateEmailStatusDom(); }
  } catch { state.authEmailStatus = { email, valid: false, exists: false, message: 'Email status could not be checked yet.' }; updateEmailStatusDom(); }
}

function updateEmailStatusDom() {
  const input = document.querySelector('#authEmail');
  if (!input) return;
  const existing = document.querySelector('#authEmailStatus');
  const markup = emailStatusMarkup();
  if (existing) existing.outerHTML = markup;
  else if (markup) input.insertAdjacentHTML('afterend', markup);
}

function updatePasswordMeter() {
  const meter = document.querySelector('.password-meter');
  if (!meter) return;
  const strength = passwordStrength(state.authPasswordDraft);
  const labels = ['8+ characters', 'Uppercase letter', 'Lowercase letter', 'Number', 'Special character'];
  const heading = meter.querySelector('strong');
  if (heading) { heading.textContent = strength.score ? strength.label : 'Start typing'; heading.className = `strength-${strength.score}`; }
  meter.querySelectorAll('.password-bars span').forEach((bar, index) => { bar.className = strength.checks[index] ? 'passed' : ''; });
  meter.querySelectorAll('.password-rules span').forEach((rule, index) => { rule.className = strength.checks[index] ? 'passed' : ''; rule.textContent = `${strength.checks[index] ? '✓' : '○'} ${labels[index]}`; });
}

async function hydrateSession() {
  if (!state.token) return;
  try { const data = await api('/api/me'); if (!data.user) throw new Error('Session ended'); state.user = data.user.role === 'admin' ? { ...data.user, preferredLanguage: localStorage.getItem('kalaa-admin-language') || data.user.preferredLanguage || 'en' } : data.user; state.language = state.user.preferredLanguage || state.language || 'en'; localStorage.setItem('kalaa-user', JSON.stringify(state.user)); loadAiConversations(); await loadNotifications(false); if (state.user.role === 'buyer') { await loadCart(false); await loadWishlist(false); } } catch { state.user = null; state.token = ''; state.aiChat = { messages: [], busy: false, ownerId: null, conversationId: null }; state.aiConversations=[]; state.aiRecommendations = null; state.language = localStorage.getItem('kalaa-language') || 'en'; localStorage.removeItem('kalaa-user'); localStorage.removeItem('kalaa-token'); }
  render();
}

async function loadListings() {
  try { state.listings = (await api('/api/listings')).listings || []; state.listingsSignature = JSON.stringify(state.listings.map((listing) => [listing.id, listing.status, listing.approvalStatus, listing.updatedAt || listing.createdAt])); } catch { state.listings = []; }
  render();
}

async function refreshMarketplaceListings() {
  if (document.visibilityState === 'hidden') return;
  try {
    const listings = (await api('/api/listings')).listings || [];
    const signature = JSON.stringify(listings.map((listing) => [listing.id, listing.status, listing.approvalStatus, listing.updatedAt || listing.createdAt]));
    const changed = signature !== state.listingsSignature;
    state.listings = listings;
    state.listingsSignature = signature;
    if (changed && ['home', 'explore'].includes(state.view)) {
      render();
      showToast('Marketplace updated with the latest approved products.', 'success');
    }
  } catch {}
}

async function loadCart(shouldRender = true) {
  try { state.cart = await api('/api/cart'); } catch { state.cart = { items: [], count: 0, total: 0 }; }
  if (shouldRender) render();
}

async function loadWishlist(shouldRender = true) {
  if (state.user?.role !== 'buyer') return;
  try { const data = await api('/api/wishlist'); state.saved = new Set(data.listingIds || []); state.wishlistLoaded = true; persistSaved(); } catch { state.wishlistLoaded = false; }
  if (shouldRender) render();
}

async function loadConfig() {
  try { state.config = await api('/api/config'); } catch { state.config = { demoMode: false, paymentProvider: 'demo', shippingProvider: 'demo' }; }
}

async function loadNotifications(shouldRender = true) {
  if (!state.token) { state.notifications = []; return; }
  try { state.notifications = (await api('/api/notifications')).notifications || []; } catch { state.notifications = []; }
  if (shouldRender) render();
}

async function openNotification(id) {
  const notification = state.notifications.find(n => n.id === id);
  if (notification) notification.read = true;
  try { await api(`/api/notifications/${encodeURIComponent(id)}`, { method:'PATCH', body:JSON.stringify({read:true}) }); } catch {}
  state.notificationOpen = false;
  await loadNotifications(false);
  const meta = notification || {};
  if (meta.action === 'messages' && meta.orderId) { if (state.user?.role === 'admin' && (meta.threadType === 'support' || meta.caseType || meta.caseId)) { await openSupportChat(meta.orderId, meta.caseType || 'support', meta.caseId || meta.returnId || meta.reportId || ''); } else { await openMessages(meta.orderId, meta.recipientId || ''); } return; }
  if (meta.action === 'support' && meta.orderId) { await openSupportChat(meta.orderId, meta.caseType || 'support', meta.caseId || meta.returnId || meta.reportId || ''); return; }
  if ((meta.action === 'order' || notification?.type === 'order') && meta.orderId) { if(state.user?.role==='buyer') await openOrders(); else if(state.user?.role==='seller') await openSellerDashboard(); else await openAdmin(); return; }
  if (meta.action === 'review' && meta.listingId) { await openProduct(meta.listingId); return; }
  if (meta.action === 'returns' || meta.action === 'reports') { if(state.user?.role==='seller') { await openSellerDashboard(); return; } if(state.user?.role==='admin') { await openAdmin(); return; } if(meta.orderId) { await openSupportChat(meta.orderId, meta.action==='reports'?'report':'return'); return; } }
  if (meta.action === 'wholesale') { if(state.user?.role==='seller') await openSellerDashboard(); else if(state.user?.role==='admin') await openAdmin(); return; }
  if (meta.listingId) { await openProduct(meta.listingId); return; }
  render();
}
async function markNotificationRead(id) {
  try { await api(`/api/notifications/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify({ read: true }) }); await loadNotifications(); } catch (error) { showToast(error.message); }
}

async function markAllNotifications() {
  try { await Promise.all(state.notifications.filter((notification) => !notification.read).map((notification) => api(`/api/notifications/${encodeURIComponent(notification.id)}`, { method: 'PATCH', body: JSON.stringify({ read: true }) }))); state.notificationOpen = false; await loadNotifications(); } catch (error) { showToast(error.message); }
}

async function openProfile(id) {
  state.view = 'profile'; state.profile = null; render();
  try { state.profile = await api(`/api/artisans/${encodeURIComponent(id)}`); } catch { showToast('Could not open that maker story.'); }
  render();
}

async function openProduct(id) {
  state.view = 'product'; state.productDetail = null; state.galleryImage = ''; state.recentlyViewed = [id, ...state.recentlyViewed.filter((item) => item !== id)].slice(0, 6); localStorage.setItem('kalaa-recent', JSON.stringify(state.recentlyViewed)); render();
  try { state.productDetail = await api(`/api/listings/${encodeURIComponent(id)}`); } catch { showToast('Could not open that product.'); state.view = 'explore'; }
  render();
}

async function openInsights() {
  state.view = 'insights'; state.insights = null; render();
  try { state.insights = await api('/api/insights'); } catch { showToast('Market signals are taking a moment.'); }
  render();
}

async function openCart() { state.view = 'cart'; render(); await loadCart(); }

async function openMessages(orderId, recipientId = '') {
  state.view = 'messages'; state.activeMessageOrderId = orderId; state.messageThreads = { orderId, recipientId, messages: [] }; render();
  try {
    const data = await api(`/api/messages?orderId=${encodeURIComponent(orderId)}`);
    state.messageThreads.messages = data.messages || [];
    if (!state.messageThreads.recipientId && data.recipientId) state.messageThreads.recipientId = data.recipientId;
  } catch (error) { showToast(error.message); }
  render();
}
async function sendMessageFromThread(form) {
  const message = String(new FormData(form).get('message') || '').trim();
  const orderId = state.activeMessageOrderId;
  const recipientId = state.messageThreads?.recipientId;
  if (!message || !orderId || !recipientId) return;
  try {
    await api('/api/messages',{method:'POST',body:JSON.stringify({orderId,recipientId,message,threadType:state.messageThreads?.threadType || 'order',caseId:state.messageThreads?.caseId || ''})});
    await openMessages(orderId,recipientId); showToast('Message sent.','success');
  } catch(error){showToast(error.message);}
}

async function openSupportChat(orderId, caseType='return', caseId='') {
  state.view='messages'; state.activeMessageOrderId=orderId; state.messageThreads={orderId,recipientId:state.user?.role==='admin'?'':'admin',messages:[],threadType:'support',caseType,caseId}; state.supportCase=null; render();
  try {
    const [messagesData, casesData] = await Promise.all([
      api(`/api/messages?orderId=${encodeURIComponent(orderId)}&threadType=support${caseId?`&caseId=${encodeURIComponent(caseId)}`:''}`),
      caseId ? api(caseType==='return'?`/api/returns/${encodeURIComponent(caseId)}`:`/api/reports/${encodeURIComponent(caseId)}`) : (caseType==='return' ? api('/api/returns') : api('/api/reports'))
    ]);
    const cases=caseId ? [(caseType==='return'?casesData.returnRequest:casesData.report)].filter(Boolean) : (caseType==='return'?(casesData.returns||[]):(casesData.reports||[]));
    state.supportCase=cases.find(c=>c.id===caseId)||cases.find(c=>c.orderId===orderId)||null;
    const resolvedCaseId=state.supportCase?.id||caseId; state.messageThreads.caseId=resolvedCaseId;
    if(resolvedCaseId&&!caseId){const scoped=await api(`/api/messages?orderId=${encodeURIComponent(orderId)}&threadType=support&caseId=${encodeURIComponent(resolvedCaseId)}`);state.messageThreads.messages=scoped.messages||[];} else state.messageThreads.messages=messagesData.messages||[];
    if(!state.messageThreads.recipientId&&messagesData.recipientId)state.messageThreads.recipientId=messagesData.recipientId;
  }catch(error){showToast(error.message);} render();
}
function returnStatusLabel(status){return({requested:'Requested',approved:'Approved',packing:'Packing',ready_for_handover:'Ready for handover',handed_over:'Handed over',received:'Received',refunded:'Refunded',rejected:'Rejected'})[status]||status;}
function renderSupportCaseHeader(){
  const c=state.supportCase;if(!c)return '';const isReturn=state.messageThreads?.caseType==='return';
  const steps=isReturn?['requested','approved','packing','ready_for_handover','handed_over','received','refunded']:['open','in_review','resolved'];
  const idx=Math.max(0,steps.indexOf(c.status));
  const timeline=steps.map((st,i)=>`<span class="case-step ${i<=idx?'done':''}"><b>${i<=idx?'✓':i+1}</b><small>${escapeHtml(isReturn?returnStatusLabel(st):st.replace('_',' '))}</small></span>`).join('');
  let action='';if(isReturn&&state.user?.role==='buyer'){const next={approved:'packing',packing:'ready_for_handover',ready_for_handover:'handed_over'}[c.status];if(next)action=`<button class="btn btn-primary btn-small" data-action="return-action" data-id="${escapeHtml(c.id)}" data-status="${next}">${next==='packing'?'Pack item':next==='ready_for_handover'?'Mark ready for handover':'Mark handed over'} →</button>`;}
  return `<section class="case-detail-card"><div class="case-detail-head"><div><div class="eyebrow">${isReturn?'Return case':'Support case'}</div><h2>${isReturn?'Return request':'Reported issue'} · ${escapeHtml(c.orderId||'')}</h2><p><b>Reason:</b> ${escapeHtml(c.reason||'—')}</p><p>${escapeHtml(c.details||c.description||'')}</p></div><span class="case-status">${escapeHtml(isReturn?returnStatusLabel(c.status):String(c.status||'').replace('_',' '))}</span></div><div class="case-timeline">${timeline}</div>${c.nextStep?`<div class="case-next-step"><strong>Next step</strong><span>${escapeHtml(c.nextStep)}</span></div>`:''}${action?`<div class="form-actions">${action}</div>`:''}</section>`;
}
function renderMessages(){
  if(!state.user)return renderRoleGate('Messages','Sign in to use order conversations.','open-auth','Sign in');
  const messages=state.messageThreads?.messages||[],orderId=state.activeMessageOrderId;if(!orderId)return `<div class="empty-state large-empty"><h2>No conversation selected.</h2><p>Open a conversation from an order or support case.</p></div>`;
  const support=state.messageThreads?.threadType==='support';
  return `<section class="page-header"><div><div class="eyebrow">${support?'KALAA Support':'Order conversation'}</div><h1>${support?'Support case':'Messages'}</h1><p class="page-subtitle">${support?'Private case with KALAA Support.':'Private order conversation — buyer and seller only.'}</p></div><button class="btn btn-ghost" data-action="orders">Back to orders</button></section>${support?renderSupportCaseHeader():''}<section class="studio-panel message-thread"><div class="message-scroll">${messages.length?messages.map(m=>`<article class="thread-message ${m.senderId===state.user.id?'mine':''}"><strong>${escapeHtml(m.senderName)}</strong><p>${escapeHtml(m.message)}</p><small>${new Date(m.createdAt).toLocaleString('en-IN')}</small></article>`).join(''):`<div class="empty-state">No messages yet. Send the first message.</div>`}</div><form data-form="thread-message" class="ai-input-row"><input name="message" maxlength="1000" placeholder="Write a message…" required /><button class="btn btn-dark btn-small" type="submit">Send</button></form></section>`;
}
async function performReturnAction(id,status){try{await api(`/api/returns/${encodeURIComponent(id)}/action`,{method:'PATCH',body:JSON.stringify({status})});showToast(`Return updated to ${returnStatusLabel(status)}.`,'success');await openOrders();}catch(error){showToast(error.message);}}
async function openOrders() {
  state.view = 'orders'; state.orders = null; render();
  try { state.orders = (await api('/api/orders')).orders || []; } catch { state.orders = []; showToast('Could not load your orders.'); }
  render();
}

async function openSellerDashboard() {
  state.view = 'seller'; state.sellerDashboard = null; render();
  try { state.sellerDashboard = await api('/api/seller/dashboard'); } catch { showToast('Seller dashboard is taking a moment.'); }
  render();
}

async function openAdmin() {
  state.view = 'admin'; state.adminOverview = null; render();
  try { state.adminOverview = await api('/api/admin/overview'); } catch { showToast('Admin overview could not be loaded.'); }
  render();
}

function showToast(message, type = '') { const toast = document.createElement('div'); toast.className = `toast ${type}`; toast.textContent = message; toastRegion.appendChild(toast); setTimeout(() => toast.remove(), 3300); }

function persistSaved() { localStorage.setItem('kalaa-saved', JSON.stringify([...state.saved])); }

async function toggleSaved(id) {
  const saved = state.saved.has(id);
  if (saved) state.saved.delete(id); else state.saved.add(id);
  persistSaved();
  render();
  if (state.user?.role === 'buyer') {
    try { await api(saved ? `/api/wishlist/${encodeURIComponent(id)}` : '/api/wishlist', { method: saved ? 'DELETE' : 'POST', body: saved ? undefined : JSON.stringify({ listingId: id }) }); } catch (error) { if (saved) state.saved.add(id); else state.saved.delete(id); persistSaved(); render(); showToast(error.message); }
  }
}

async function normalizeImage(file) {
  if (file.size > 10 * 1024 * 1024) throw new Error('That photo is over 10 MB. Try a smaller image.');
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => { const image = new Image(); image.onload = () => { const max = 1400; const ratio = Math.min(1, max / Math.max(image.width, image.height)); const canvas = document.createElement('canvas'); canvas.width = Math.round(image.width * ratio); canvas.height = Math.round(image.height * ratio); canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height); resolve(canvas.toDataURL('image/jpeg', .84)); }; image.onerror = () => reject(new Error('That file could not be read as an image.')); image.src = reader.result; };
    reader.onerror = () => reject(new Error('That file could not be read.')); reader.readAsDataURL(file);
  });
}

async function startPipeline() {
  if (state.user?.role !== 'seller') { state.modal = true; state.authMode = 'signup'; render(); return; }
  state.upload.description = document.querySelector('#descriptionInput')?.value || state.upload.description;
  if (!state.upload.dataUrl && !state.upload.description) return;
  state.pipeline = { step: 0, error: '' }; state.draft = null; state.view = 'pipeline'; render();
  let timer;
  try {
    timer = setInterval(() => { if (state.pipeline.step < pipelineSteps.length - 1) { state.pipeline.step += 1; render(); } }, 500);
    // Build My Listing reuses an already-improved photo; otherwise the server improves it once before catalog generation.
    const draft = await api('/api/ai/pipeline', { method: 'POST', timeoutMs: 360000, body: JSON.stringify({ photoDataUrl: state.upload.dataUrl, fileName: state.upload.fileName, description: state.upload.description, photoAlreadyEnhanced: state.upload.photoEnhanced === true, originalPhotoDataUrl: state.upload.originalDataUrl || '', imageEnhancementProvider: state.upload.imageEnhancementProvider || '', imageEnhancementModel: state.upload.imageEnhancementModel || '' }) });
    clearInterval(timer);
    state.pipeline.step = pipelineSteps.length;
    state.draft = draft;
    state.view = 'review';
    render();
    if (draft?.aiError) showToast(`AI listing generation is unavailable: ${draft.aiError}`, 'warning');
    else if (draft?.aiAvailable) showToast('AI listing generated successfully.', 'success');

  } catch (error) { clearInterval(timer); state.pipeline.error = error.message; render(); }
}


async function publishDraft() {
  if (!state.draft) return;
  if (state.user?.role !== 'seller' || !state.token) { state.modal = true; state.authMode = 'signup'; render(); showToast('A seller account is needed to publish a product.'); return; }
  const category = document.querySelector('[data-field="category"]')?.value || state.draft.category || 'Pottery';
  const material = document.querySelector('[data-field="material"]')?.value || state.draft.material || 'Unknown';
  const tagsValue = document.querySelector('[data-field="tags"]')?.value || '';
  const tags = tagsValue.split(',').map((tag) => tag.trim()).filter(Boolean);
  const body = {
    ...state.draft,
    aiTitle: document.querySelector('[data-field="aiTitle"]')?.value || state.draft.aiTitle,
    aiDescription: document.querySelector('[data-field="aiDescription"]')?.value || state.draft.aiDescription,
    category,
    material,
    tags: tags.length ? tags : (Array.isArray(state.draft.tags) ? state.draft.tags : []),
    suggestedPrice: Number(document.querySelector('[data-field="suggestedPrice"]')?.value || state.draft.suggestedPrice)
  };
  state.draft.category = category;
  state.draft.material = material;
  state.draft.tags = tags.length ? tags : (Array.isArray(state.draft.tags) ? state.draft.tags : []);
  try { await api('/api/listings', { method: 'POST', body: JSON.stringify(body) }); state.draft = null; state.upload = { fileName: '', dataUrl: '', description: '', photoQualityChecked: false, photoQualityResult: null, photoEnhancing: false, photoEnhanced: false, originalDataUrl: '', imageEnhancementProvider: '', imageEnhancementModel: '', imageEnhancementRequestId: 0, imageEnhancementController: null, imageQualityRequestId: 0 }; state.view = 'seller'; showToast('Published — your story is now on the open shelf.', 'success'); state.sellerDashboard = null; await openSellerDashboard(); } catch (error) { showToast(error.message); }
}

async function addToCartAndRemoveSave(id) {
  await addToCart(id);
  if (state.user?.role === 'buyer' && state.saved.has(id)) { try { await api(`/api/wishlist/${encodeURIComponent(id)}`, { method: 'DELETE' }); state.saved.delete(id); persistSaved(); render(); } catch (error) { showToast(error.message); } }
}

async function addToCart(id) {
  if (state.user?.role !== 'buyer' || !state.token) { state.modal = true; state.authMode = 'signup'; render(); showToast('Choose Buyer during sign up to add products to a cart.'); return; }
  const variantId = document.querySelector('#variantSelect')?.value || '';
  try { state.cart = await api('/api/cart', { method: 'POST', body: JSON.stringify({ listingId: id, variantId, quantity: 1 }) }); render(); showToast('Added to your cart.', 'success'); } catch (error) { showToast(error.message); }
}

async function changeQuantity(id, delta) {
  const item = state.cart.items.find((candidate) => candidate.listing.id === id);
  if (!item) return;
  try { state.cart = await api(`/api/cart/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify({ quantity: item.quantity + delta }) }); render(); } catch (error) { showToast(error.message); }
}

async function removeFromCart(id) {
  try { state.cart = await api(`/api/cart/${encodeURIComponent(id)}`, { method: 'DELETE' }); render(); showToast('Removed from your cart.'); } catch (error) { showToast(error.message); }
}

async function checkout(form) {
  const payload = Object.fromEntries(new FormData(form).entries());
  payload.shippingMethod = document.querySelector('#shippingMethod')?.value || 'standard';
  payload.paymentMethod = payload.paymentMethod || 'card';
  try {
    const intent = await api('/api/payments/create-intent', { method: 'POST', body: JSON.stringify(payload) });
    let payment = intent.payment;
    if (payment.status === 'requires_confirmation') {
      const confirmed = window.confirm(`Confirm payment of ${money(payment.amount)} using ${payment.methodLabel}?`);
      if (!confirmed) { showToast('Payment was not confirmed. Your order was not placed.'); return; }
      const confirmation = await api(`/api/payments/${encodeURIComponent(payment.id)}/confirm`, { method: 'POST', body: JSON.stringify({ outcome: 'success', cardNumber: payload.cardNumber || '', upiId: payload.upiId || '' }) });
      payment = confirmation.payment;
    }
    if (payment.status !== 'paid' && payment.status !== 'cod_pending') throw new Error('Payment was not completed. Please retry the payment.');
    await api('/api/orders', { method: 'POST', body: JSON.stringify({ ...payload, paymentId: payment.id }) });
    state.orders = null; state.cart = { items: [], count: 0, total: 0 }; showToast(payment.status === 'cod_pending' ? 'Order placed — payment will be collected on delivery.' : 'Payment confirmed and order placed — you can track its journey now.', 'success'); await openOrders();
  } catch (error) { showToast(error.message); }
}

async function saveProfile(form) {
  const payload = Object.fromEntries(new FormData(form).entries());
  payload.profilePhoto = state.profilePhotoDraft === null ? state.user.profilePhoto || '' : state.profilePhotoDraft;
  try { const previousOwnerId = state.user?.id; const data = await api('/api/profile', { method: 'PUT', body: JSON.stringify(payload) }); state.user = data.user; state.language = state.user.preferredLanguage || 'en'; if (previousOwnerId !== state.user.id || payload.role) loadAiConversations(); state.profilePhotoDraft = null; state.profileEditOpen = false; state.profilePhotoMenuOpen = false; state.sellerDashboard = null; state.orders = null; localStorage.setItem('kalaa-user', JSON.stringify(state.user)); state.listings = (await api('/api/listings')).listings || []; showToast('Profile details saved.', 'success'); state.view = state.user.role === 'seller' ? 'seller' : 'home'; render(); if (state.user.role === 'buyer') await loadCart(); if (state.user.role === 'seller') await openSellerDashboard(); } catch (error) { showToast(error.message); }
}

let languageChangeRequest = 0;

async function changeInterfaceLanguage(language) {
  if (!sellerLanguages.some((item) => item.code === language)) return;
  const previous = sellerLanguage();
  const requestId = ++languageChangeRequest;
  if (previous === language && document.querySelector('#interfaceLanguageSelect')?.dataset.lastHandled === language) return;
  state.language = language;
  localStorage.setItem('kalaa-language', language);
  if (!state.user) { render(); document.querySelector('#interfaceLanguageSelect')?.setAttribute('data-last-handled', language); showToast(`Website language changed to ${languageName(language)}.`, 'success'); return; }
  state.user = { ...state.user, preferredLanguage: language };
  localStorage.setItem('kalaa-user', JSON.stringify(state.user));
  render();
  if (state.user.role === 'admin') {
    localStorage.setItem('kalaa-admin-language', language);
    if (requestId === languageChangeRequest) showToast(`Website language changed to ${languageName(language)}.`, 'success');
    return;
  }
  try {
    const data = await api('/api/profile', { method: 'PUT', body: JSON.stringify({ preferredLanguage: language }) });
    if (requestId !== languageChangeRequest) return;
    state.user = data.user;
    state.language = data.user.preferredLanguage || language;
    localStorage.setItem('kalaa-user', JSON.stringify(state.user));
    if (requestId === languageChangeRequest) showToast(`Website language changed to ${languageName(language)}.`, 'success');
    render();
  } catch (error) {
    state.language = previous;
    localStorage.setItem('kalaa-language', previous);
    state.user = { ...state.user, preferredLanguage: previous };
    localStorage.setItem('kalaa-user', JSON.stringify(state.user));
    render();
    showToast(error.message);
  }
}

async function saveProfilePhoto(photo) {
  try { const data = await api('/api/profile', { method: 'PUT', body: JSON.stringify({ profilePhoto: photo }) }); state.user = data.user; state.profilePhotoDraft = null; state.profilePhotoMenuOpen = false; localStorage.setItem('kalaa-user', JSON.stringify(state.user)); showToast(photo ? 'Profile picture updated.' : 'Profile picture removed.', 'success'); render(); } catch (error) { showToast(error.message); }
}

async function addProduct(form) {
  const payload = Object.fromEntries(new FormData(form).entries());
  const variants = String(payload.variants || '').split(/\r?\n/).map((line, index) => { const [name, priceAdjustment, stock] = line.split('|').map((part) => part.trim()); return name ? { id: `variant-${index + 1}`, name, priceAdjustment: Number(priceAdjustment || 0), ...(stock === '' || stock === undefined ? {} : { stock: Number(stock) }) } : null; }).filter(Boolean);
  const existing = state.sellerDashboard?.listings?.find((listing) => listing.id === state.editingProductId) || state.productDetail?.listing;
  const existingImages = Array.isArray(existing?.images) ? existing.images : (existing?.photoUrl ? [existing.photoUrl] : []);
  const images = [...new Set([...(state.productImageDataUrls || []), ...existingImages].filter(Boolean))].slice(0,8);
  const body = { title: payload.title, description: payload.description, category: payload.category, price: Number(payload.price), stock: Number(payload.stock), photoUrl: images[0] || '', images, variants };
  try {
    if (state.editingProductId) {
      await api(`/api/listings/${encodeURIComponent(state.editingProductId)}`, { method: 'PUT', body: JSON.stringify(body) });
      showToast('Product updated and sent for approval.', 'success');
    } else {
      await api('/api/listings', { method: 'POST', body: JSON.stringify(body) });
      showToast('Product added and sent for approval.', 'success');
    }
    state.editingProductId = null; state.productImageDataUrls=[]; state.sellerAddOpen = false; state.sellerDashboard = null; await openSellerDashboard();
  } catch (error) { showToast(error.message); }
}

function openEditProduct(id) {
  if (state.user?.role !== 'seller') return;
  state.editingProductId = id;
  state.productImageDataUrls = [];
  state.sellerAddOpen = true;
  state.view = 'seller';
  render();
}

function cancelEditProduct() {
  state.editingProductId = null;
  state.productImageDataUrls = [];
  state.sellerAddOpen = false;
  render();
}

async function deleteProduct(id) {
  try { await api(`/api/listings/${encodeURIComponent(id)}`, { method: 'DELETE' }); state.sellerDashboard = null; showToast(state.user.role === 'admin' ? 'Listing removed from the marketplace.' : 'Product removed from your shelf.'); if (state.user.role === 'admin') await openAdmin(); else await openSellerDashboard(); } catch (error) { showToast(error.message); }
}

async function changeAdminUserRole(id, role) {
  try { await api(`/api/admin/users/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify({ role }) }); state.adminOverview = null; showToast('Account role updated.', 'success'); await openAdmin(); } catch (error) { showToast(error.message); }
}

async function removeAdminUser(id) {
  if (!window.confirm('Remove this account from KALAA? Seller listings will also be removed, while order history is kept.')) return;
  try { await api(`/api/admin/users/${encodeURIComponent(id)}`, { method: 'DELETE' }); state.adminOverview = null; showToast('Account removed from KALAA.', 'success'); await openAdmin(); } catch (error) { showToast(error.message); }
}

async function changeAdminApproval(id, approvalStatus) {
  try { await api(`/api/admin/listings/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify({ approvalStatus }) }); state.adminOverview = null; showToast(approvalStatus === 'approved' ? 'Product approved.' : 'Product review updated.', 'success'); await openAdmin(); } catch (error) { showToast(error.message); }
}

async function changeAdminReturn(id, status) {
  try { await api(`/api/returns/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify({ status }) }); state.adminOverview = null; showToast('Return status updated.', 'success'); await openAdmin(); } catch (error) { showToast(error.message); }
}

async function changeAdminDispute(id, status) {
  try { await api(`/api/disputes/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify({ status }) }); state.adminOverview = null; showToast('Dispute status updated.', 'success'); await openAdmin(); } catch (error) { showToast(error.message); }
}

async function changeAdminReport(id, status) {
  try { await api(`/api/reports/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify({ status }) }); state.adminOverview = null; showToast('Report status updated.', 'success'); await openAdmin(); } catch (error) { showToast(error.message); }
}

async function changeAdminReview(id, status) {
  try { await api(`/api/admin/reviews/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify({ status }) }); state.adminOverview = null; showToast('Review moderation updated.', 'success'); await openAdmin(); } catch (error) { showToast(error.message); }
}

async function changeAdminVerification(id, verificationStatus) {
  try { await api(`/api/admin/users/${encodeURIComponent(id)}/verification`, { method: 'PATCH', body: JSON.stringify({ verificationStatus }) }); state.adminOverview = null; showToast('Seller verification updated.', 'success'); await openAdmin(); } catch (error) { showToast(error.message); }
}

async function updateOrder(id, status) {
  try { await api(`/api/orders/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify({ status }) }); showToast(`Order updated to ${orderStatusLabels[status]}.`, 'success'); if (state.user.role === 'seller') await openSellerDashboard(); else await openAdmin(); } catch (error) { showToast(error.message); }
}

async function confirmCodPayment(id) {
  if (!window.confirm('Confirm that the cash-on-delivery amount was paid when the order arrived?')) return;
  try { await api(`/api/orders/${encodeURIComponent(id)}/cod-payment`, { method: 'POST' }); showToast('COD payment confirmed.', 'success'); await openOrders(); } catch (error) { showToast(error.message); }
}

async function cancelOrder(id) {
  if (!window.confirm('Cancel this order? The available stock will be returned.')) return;
  try { await api(`/api/orders/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify({ status: 'cancelled' }) }); showToast('Order cancelled.', 'success'); if(state.user?.role==='buyer') await openOrders(); else if(state.user?.role==='seller') await openSellerDashboard(); else await openAdmin(); } catch (error) { showToast(error.message); }
}

async function sendOrderMessage(orderId, recipientId) {
  const message = window.prompt('Write a message for this order:');
  if (!message?.trim()) return;
  try { await api('/api/messages', { method: 'POST', body: JSON.stringify({ orderId, recipientId, message: message.trim() }) }); showToast('Message sent.', 'success'); await loadNotifications(false); } catch (error) { showToast(error.message); }
}

function renderCaseModal() {
  const c=state.caseModal || {};
  const isReturn=c.type==='return';
  return `<div class="modal-backdrop" data-action="close-case"><section class="modal case-modal" role="dialog" aria-modal="true" onclick="event.stopPropagation()"><button class="btn-icon modal-close" data-action="close-case" aria-label="Close">×</button><div class="eyebrow">KALAA Support</div><h2>${isReturn?'Request a return':'Report an issue'}</h2><p>${isReturn?'Tell admin why you want to return this delivered order.':'Describe the order issue. This opens a private case with KALAA admin.'}</p><form data-form="case"><label class="field-label" for="caseReason">Reason</label><input id="caseReason" name="reason" maxlength="120" value="${escapeHtml(c.reason||'')}" placeholder="e.g. damaged item / wrong product" required /><label class="field-label" for="caseDetails">Details</label><textarea id="caseDetails" name="details" minlength="5" maxlength="1000" placeholder="Explain what happened…" required>${escapeHtml(c.details||'')}</textarea><div class="form-actions"><button class="btn btn-ghost" type="button" data-action="close-case">Cancel</button><button class="btn btn-primary" type="submit">${isReturn?'Send return request':'Send to admin'} →</button></div></form></section></div>`;
}
async function submitCase(form){
  const data=Object.fromEntries(new FormData(form).entries()),c=state.caseModal;if(!c?.orderId)return;
  try{const payload={reason:String(data.reason||'').trim(),details:String(data.details||'').trim()};const created=c.type==='return'?await api(`/api/orders/${encodeURIComponent(c.orderId)}/return`,{method:'POST',body:JSON.stringify(payload)}):await api('/api/reports',{method:'POST',body:JSON.stringify(payload)});state.caseModal=null;const caseId=(created.returnRequest||created.report)?.id||'';showToast(c.type==='return'?'Return request sent to KALAA Support.':'Issue reported to KALAA Support.','success');await openSupportChat(c.orderId,c.type,caseId);}catch(error){showToast(error.message);}
}
async function requestReturn(id) { state.caseModal={type:'return',orderId:id,reason:'',details:''}; render(); }

async function openDispute(id) { state.caseModal={type:'report',orderId:id,reason:'',details:''}; render(); }

async function submitReview(form) {
  if (!state.productDetail?.listing?.id) return;
  const data = new FormData(form);
  const files = Array.from(form.querySelector('input[name="images"]')?.files || []).slice(0,3);
  try {
    const images = [];
    for (const file of files) images.push(await normalizeImage(file));
    await api(`/api/listings/${encodeURIComponent(state.productDetail.listing.id)}/reviews`, { method: 'POST', body: JSON.stringify({ rating: Number(data.get('rating')), comment: data.get('comment'), images }) });
    showToast('Thank you for sharing your review.', 'success'); await openProduct(state.productDetail.listing.id);
  } catch (error) { showToast(error.message); }
}

async function requestWholesale(form) {
  if (!state.productDetail?.listing?.id) return;
  const payload = Object.fromEntries(new FormData(form).entries());
  try { await api('/api/wholesale', { method: 'POST', body: JSON.stringify({ listingId: state.productDetail.listing.id, quantity: Number(payload.quantity), message: payload.message }) }); showToast('Wholesale request sent to the maker.', 'success'); form.reset(); } catch (error) { showToast(error.message); }
}

async function requestPasswordReset() {
  const email = window.prompt('Enter the email on your कला हाट account:');
  if (!email?.trim()) return;
  try {
    const data = await api('/api/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email: email.trim() }) });
    if (!data.resetToken) { showToast(data.message, 'success'); return; }
    const newPassword = window.prompt(`Demo reset token created. Choose a new strong password:`);
    if (!newPassword) return;
    await api('/api/auth/reset-password', { method: 'POST', body: JSON.stringify({ token: data.resetToken, newPassword }) });
    showToast('Password reset. Please sign in with the new password.', 'success');
  } catch (error) { showToast(error.message); }
}

async function changePassword() {
  const currentPassword = window.prompt('Enter your current password:');
  if (!currentPassword) return;
  const newPassword = window.prompt('Enter a new strong password (8+ chars, upper, lower, number, symbol):');
  if (!newPassword) return;
  try { const data = await api('/api/profile/password', { method: 'PUT', body: JSON.stringify({ currentPassword, newPassword }) }); state.token = data.token; state.user = data.user; localStorage.setItem('kalaa-token', state.token); localStorage.setItem('kalaa-user', JSON.stringify(state.user)); showToast('Password changed successfully.', 'success'); render(); } catch (error) { showToast(error.message); }
}

async function addAddress() {
  const label = window.prompt('Address name, for example Home or Work:');
  const value = window.prompt('Enter the full delivery address:');
  if (!label?.trim() || !value?.trim()) return;
  try { const data = await api('/api/addresses', { method: 'POST', body: JSON.stringify({ label: label.trim(), value: value.trim(), isDefault: !state.user.addresses?.length }) }); state.user = { ...state.user, addresses: data.addresses, address: data.addresses.find((item) => item.isDefault)?.value || data.addresses[0]?.value || '' }; localStorage.setItem('kalaa-user', JSON.stringify(state.user)); render(); showToast('Address saved.', 'success'); } catch (error) { showToast(error.message); }
}

async function updateAddress(id, changes) {
  try { const data = await api(`/api/addresses/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(changes) }); state.user = { ...state.user, addresses: data.addresses, address: data.addresses.find((item) => item.isDefault)?.value || data.addresses[0]?.value || '' }; localStorage.setItem('kalaa-user', JSON.stringify(state.user)); render(); } catch (error) { showToast(error.message); }
}

async function removeAddress(id) {
  if (!window.confirm('Remove this delivery address?')) return;
  try { const data = await api(`/api/addresses/${encodeURIComponent(id)}`, { method: 'DELETE' }); state.user = { ...state.user, addresses: data.addresses, address: data.addresses.find((item) => item.isDefault)?.value || data.addresses[0]?.value || '' }; localStorage.setItem('kalaa-user', JSON.stringify(state.user)); render(); showToast('Address removed.'); } catch (error) { showToast(error.message); }
}

async function updateWholesale(id, status) {
  try { await api(`/api/wholesale/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify({ status }) }); showToast('Wholesale request updated.', 'success'); await openSellerDashboard(); } catch (error) { showToast(error.message); }
}

async function authSubmit(form) {
  const payload = Object.fromEntries(new FormData(form).entries());
  const endpoint = state.authMode === 'signup' ? '/api/auth/signup' : '/api/auth/login';
  if (state.authMode === 'signup') {
    const strength = passwordStrength(payload.password);
    if (strength.score < 5) { showToast('Choose a password that meets every strength rule.'); updatePasswordMeter(); return; }
    const email = String(payload.email || '').trim().toLowerCase();
    const status = state.authEmailStatus?.email === email ? state.authEmailStatus : await fetchEmailStatus(email);
    state.authEmailStatus = status;
    if (!status.valid || status.exists) { updateEmailStatusDom(); showToast(status.message); return; }
    payload.profilePhoto = state.authPhoto;
  }
  try { const data = await api(endpoint, { method: 'POST', body: JSON.stringify(payload) }); state.token = data.token; state.user = data.user.role === 'admin' ? { ...data.user, preferredLanguage: localStorage.getItem('kalaa-admin-language') || data.user.preferredLanguage || 'en' } : data.user; state.language = state.user.preferredLanguage || state.language || 'en'; localStorage.setItem('kalaa-language', state.language); state.authPhoto = ''; state.authEmailStatus = null; state.authPasswordDraft = ''; state.profilePhotoDraft = null; state.search=''; state.priceMin=''; state.priceMax=''; state.selectedCategories=new Set(); state.selectedCategory='All'; localStorage.setItem('kalaa-token', state.token); localStorage.setItem('kalaa-user', JSON.stringify(state.user)); state.modal = null; loadAiConversations(); state.aiRecommendations = null; state.view = state.user.role === 'seller' ? 'seller' : state.user.role === 'admin' ? 'admin' : 'home'; await loadNotifications(false); showToast(`Welcome, ${state.user.name.split(' ')[0]}.`, 'success'); render(); if (state.user.role === 'buyer') await loadCart(); if (state.user.role === 'seller') await openSellerDashboard(); if (state.user.role === 'admin') await openAdmin(); } catch (error) { showToast(error.message); }
}

async function logout() { invalidateImageEnhancement({ resetBusy: true }); try { if (state.token) await api('/api/auth/logout', { method: 'POST' }); } catch {} state.user = null; state.token = ''; state.language = localStorage.getItem('kalaa-language') || 'en'; state.view = 'home'; state.orders = null; state.notifications = []; state.notificationOpen = false; state.cart = { items: [], count: 0, total: 0 }; state.authEmailStatus = null; state.authPasswordDraft = ''; state.authPhoto = ''; state.profilePhotoDraft = null; state.profileEditOpen = false; state.profilePhotoMenuOpen = false; state.search=''; state.priceMin=''; state.priceMax=''; state.selectedCategories=new Set(); state.selectedCategory='All'; state.productImageDataUrls=[]; state.aiChat={messages:[],busy:false,ownerId:null,conversationId:null}; state.aiConversations=[]; localStorage.removeItem('kalaa-token'); localStorage.removeItem('kalaa-user'); state.modal = null; showToast('You have been signed out.'); render(); }


async function sendAiChat() {
  const input = document.querySelector('#aiChatInput');
  const ownerId = state.user?.id || 'guest';
  if (state.aiChat.ownerId !== ownerId) loadAiConversations();
  const message = String(input?.value || '').trim();
  if (!message || state.aiChat.busy) return;
  state.aiChat.messages = [...(state.aiChat.messages || []), { role:'user', text:message }];
  state.aiChat.busy = true;
  if (input) input.value='';
  render();
  try {
    const data = await api('/api/ai/chat', { method:'POST', timeoutMs:50000, body:JSON.stringify({ message, listingId:state.productDetail?.listing?.id || '', history:state.aiChat.messages.slice(-12) }) });
    state.aiChat.messages=[...state.aiChat.messages,{role:'assistant',text:data.reply||'I could not answer that just now.',productIds:data.productIds||[],showProducts:Boolean(data.showProducts)}];
    if (data.action?.type==='add_to_cart' && data.action.listingId) {
      try {
        const qty=Math.max(1,Number(data.action.quantity||1));
        await api('/api/cart',{method:'POST',body:JSON.stringify({listingId:data.action.listingId,quantity:qty})});
        if(state.saved.has(data.action.listingId)){await api(`/api/wishlist/${encodeURIComponent(data.action.listingId)}`,{method:'DELETE'});state.saved.delete(data.action.listingId);persistSaved();}
        await loadCart(false);
        showToast(`${qty} item${qty===1?'':'s'} added to your cart.`,'success');
      } catch(error){ state.aiChat.messages=[...state.aiChat.messages,{role:'assistant',text:`I found the product, but I could not update your cart: ${error.message}`,productIds:[],showProducts:false}]; }
    } else if (data.action?.type==='remove_from_cart' && data.action.listingId) {
      try {
        const id=data.action.listingId; const qty=Math.max(1,Number(data.action.quantity||1));
        const item=state.cart?.items?.find(x=>x.listing?.id===id);
        if(!item) throw new Error('That product is not currently in your cart.');
        if(item.quantity<=qty) await api(`/api/cart/${encodeURIComponent(id)}`,{method:'DELETE'});
        else await api(`/api/cart/${encodeURIComponent(id)}`,{method:'PATCH',body:JSON.stringify({quantity:item.quantity-qty})});
        await loadCart(false);
        showToast(`${qty} item${qty===1?'':'s'} removed from your cart.`,'success');
      } catch(error){ state.aiChat.messages=[...state.aiChat.messages,{role:'assistant',text:`I understood the removal request, but I could not update your cart: ${error.message}`,productIds:[],showProducts:false}]; }
    }
    saveCurrentAiConversation();
  } catch(error) { state.aiChat.messages=[...state.aiChat.messages,{role:'assistant',text:error.message,productIds:[],showProducts:false}]; saveCurrentAiConversation(); }
  finally { state.aiChat.busy=false; render(); setTimeout(()=>{const log=document.querySelector('#aiChatLog'); if(log) log.scrollTop=log.scrollHeight;},0); }
}

async function loadAiRecommendations() {
  const input = document.querySelector('#aiRecommendInput');
  const query = String(input?.value || '').trim();
  if (!query || state.aiRecommendations?.busy) return;
  state.aiRecommendations = { busy: true, items: [], query };
  render();
  try {
    const data = await api('/api/ai/recommendations', { method: 'POST', timeoutMs: 20000, body: JSON.stringify({ query, limit: 6 }) });
    const byId = new Map(state.listings.map((listing) => [listing.id, listing]));
    let items = (data.recommendations || []).map((item) => ({ ...item, listing: byId.get(item.listingId) })).filter((item) => item.listing);
    if (!items.length) { const terms = query.toLowerCase().split(/\W+/).filter(Boolean); items = state.listings.map(listing => ({ listing, reason: 'Catalog match', score: terms.reduce((n,t) => n + ([listing.aiTitle, listing.aiDescription, listing.category, listing.material, ...(listing.tags || [])].join(' ').toLowerCase().includes(t) ? 1 : 0), 0) })).filter(x => x.score > 0).sort((a,b) => b.score - a.score).slice(0,6); }
    state.aiRecommendations = { busy: false, items, query };
  } catch (error) {
    state.aiRecommendations = { busy: false, items: [], query };
    showToast(error.message);
  }
  render();
}

async function startVoiceInput(target) {
  if (state.voiceListening && state.voiceRecognition) { try { state.voiceRecognition.stop(); } catch {} state.voiceListening=false; state.voiceRecognition=null; render(); return; }
  if (!navigator.mediaDevices?.getUserMedia) { showToast('Your browser does not expose microphone access. Use a current browser with microphone support.'); return; }
  const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SpeechRecognition){ showToast('Live voice input is not supported by this browser. Try Chrome or another browser with SpeechRecognition support.'); return; }
  let permissionStream=null;
  try { permissionStream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}}); }
  catch(error){ showToast(error?.name==='NotAllowedError' ? 'Microphone is blocked. Allow microphone access for this site in browser settings, then reload the page.' : `Microphone unavailable: ${error?.message||error?.name||'unknown error'}.`); return; }
  const stopStream=()=>{permissionStream?.getTracks().forEach(t=>t.stop());permissionStream=null;};
  try {
    const recognition=new SpeechRecognition();
    recognition.lang=document.documentElement.lang==='hi'?'hi-IN':(document.documentElement.lang||'en-IN');
    recognition.interimResults=false; recognition.continuous=false;
    let gotResult=false;
    state.voiceRecognition=recognition;state.voiceListening=true;state.voiceTarget=target;render();
    recognition.onresult=async(event)=>{
      gotResult=true; stopStream();
      const transcript=String(event.results?.[0]?.[0]?.transcript||'').trim();
      state.voiceListening=false;state.voiceTarget='';state.voiceRecognition=null;render();
      if(!transcript)return showToast('I could not understand that recording.');
      if(target==='description'){state.upload.description=`${state.upload.description?state.upload.description+' ':''}${transcript}`.trim();render();}
      else{const input=document.querySelector('#aiChatInput');if(input)input.value=transcript;await sendAiChat();}
    };
    recognition.onerror=(event)=>{stopStream();state.voiceRecognition=null;state.voiceListening=false;state.voiceTarget='';render();showToast(event.error==='not-allowed'?'Microphone permission was denied.':`Voice input failed: ${event.error||'unknown error'}.`);};
    recognition.onend=()=>{if(!gotResult){stopStream();state.voiceRecognition=null;state.voiceListening=false;state.voiceTarget='';render();}};
    recognition.start();
  } catch(error) {stopStream();state.voiceListening=false;state.voiceRecognition=null;render();showToast(`Voice input failed: ${error?.message||'unknown error'}.`);}
}

async function speakAiText(text) {
  if(!text) return;
  const value=String(text).slice(0,2500);
  // Free, local browser TTS first: no API credits and works even when OpenRouter audio
  // is unavailable. Prefer the user's current language, then an obvious Hindi fallback.
  if (window.speechSynthesis) {
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(value);
      const lang = document.documentElement.lang || 'en-IN';
      utterance.lang = lang === 'hi' ? 'hi-IN' : (lang.includes('-') ? lang : 'en-IN');
      const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
      const preferred = voices.find(v => v.lang?.toLowerCase() === utterance.lang.toLowerCase()) || voices.find(v => v.lang?.toLowerCase().startsWith(utterance.lang.slice(0,2).toLowerCase()));
      if (preferred) utterance.voice = preferred;
      utterance.rate = 1;
      utterance.pitch = 1;
      window.speechSynthesis.speak(utterance);
      return;
    } catch {}
  }
  try {
    const response=await fetch('/api/voice/speak',{method:'POST',headers:{'Content-Type':'application/json',...(state.token?{Authorization:`Bearer ${state.token}`}:{})},body:JSON.stringify({input:value})});
    if(!response.ok){const data=await response.json().catch(()=>({}));throw new Error(data.error||'Voice playback failed.');}
    const blob=await response.blob(); const url=URL.createObjectURL(blob); const audio=new Audio(url); audio.onended=()=>URL.revokeObjectURL(url); await audio.play();
  } catch(error){ showToast(error.message); }
}

function invalidateImageEnhancement({ resetBusy = false } = {}) {
  const upload = state.upload;
  upload.imageEnhancementRequestId = Number(upload.imageEnhancementRequestId || 0) + 1;
  upload.imageQualityRequestId = Number(upload.imageQualityRequestId || 0) + 1;
  if (upload.imageEnhancementController) {
    try { upload.imageEnhancementController.abort(); } catch {}
    upload.imageEnhancementController = null;
  }
  if (resetBusy) upload.photoEnhancing = false;
}

function imageEnhancementRequestIsCurrent(requestId, sourceDataUrl) {
  return Number(state.upload.imageEnhancementRequestId || 0) === requestId
    && state.upload.dataUrl === sourceDataUrl
    && state.view === 'studio';
}

async function improvePhotoWithAi() {
  if (!state.upload.dataUrl || state.user?.role !== 'seller' || state.upload.photoEnhancing) return;

  // Every Improve action owns a request generation. If the seller leaves Studio,
  // chooses another photo, or starts another image job, the old response is stale
  // and must never be allowed to overwrite the new photo.
  const sourceDataUrl = state.upload.dataUrl;
  const sourceFileName = state.upload.fileName || 'product.jpg';
  const qualityHints = state.upload.photoQualityResult || {};
  const requestId = Number(state.upload.imageEnhancementRequestId || 0) + 1;
  const controller = new AbortController();
  state.upload.imageEnhancementRequestId = requestId;
  state.upload.imageEnhancementController = controller;
  state.upload.photoEnhancing = true;
  render();

  try {
    showToast('AI is editing the product photo… this can take a few minutes.');
    const data = await api('/api/ai/image-enhance', {
      method: 'POST',
      timeoutMs: 360000,
      signal: controller.signal,
      body: JSON.stringify({
        photoDataUrl: sourceDataUrl,
        fileName: sourceFileName,
        qualityHints
      })
    });

    // The seller may have navigated away or selected a different photo while the
    // provider was processing. In that case silently discard the old result.
    if (!imageEnhancementRequestIsCurrent(requestId, sourceDataUrl)) return;
    if (!data?.dataUrl || data.dataUrl === sourceDataUrl) throw new Error('The image editor did not return a changed image.');

    state.upload.originalDataUrl = data.originalDataUrl || sourceDataUrl;
    state.upload.dataUrl = data.dataUrl;
    state.upload.photoEnhanced = true;
    state.upload.imageEnhancementProvider = data.provider || '';
    state.upload.imageEnhancementModel = data.model || '';
    state.upload.photoQualityChecked = true;
    state.upload.photoQualityResult = data.imageQualityAfter || null;
    showToast(`AI photo improvement applied using ${data.model || 'the image editor'}.`, 'success');
    render();
  } catch (error) {
    // Abort is expected when the seller changes photos/leaves Studio. Never show
    // an error or mutate the new photo in that case.
    if (!imageEnhancementRequestIsCurrent(requestId, sourceDataUrl)) return;
    state.upload.photoEnhancing = false;
    render();
    if (error?.name !== 'AbortError') showToast(`AI photo improvement failed: ${error.message}`, 'warning');
  } finally {
    if (Number(state.upload.imageEnhancementRequestId || 0) === requestId) {
      state.upload.imageEnhancementController = null;
      state.upload.photoEnhancing = false;
      if (state.view === 'studio') render();
    }
  }
}

async function checkPhotoQuality() {
  if (!state.upload.dataUrl || state.user?.role !== 'seller') return;
  const sourceDataUrl = state.upload.dataUrl;
  const requestId = Number(state.upload.imageQualityRequestId || 0) + 1;
  state.upload.imageQualityRequestId = requestId;
  try {
    showToast('AI is checking the photo…');
    const data = await api('/api/ai/image-quality', { method: 'POST', timeoutMs: 45000, body: JSON.stringify({ photoDataUrl: sourceDataUrl }) });
    if (Number(state.upload.imageQualityRequestId || 0) !== requestId || state.upload.dataUrl !== sourceDataUrl || state.view !== 'studio') return;
    state.upload.photoQualityResult = data;
    if (data?.available === false) {
      state.upload.photoQualityChecked = false;
      showToast(data.issues?.[0] || 'AI photo-quality check is temporarily unavailable. Try again.', 'warning');
      render();
      return;
    }
    state.upload.photoQualityChecked = true;
    const issues = (data.issues || []).length ? `Issues: ${data.issues.join(', ')}` : 'No major photo-quality issues were detected.';
    const suggestions = (data.suggestions || []).length ? ` Suggestions: ${data.suggestions.join(' ')}` : '';
    showToast(`${issues}${suggestions}`, data.usable === false ? 'warning' : 'success');
    render();
  } catch (error) {
    if (Number(state.upload.imageQualityRequestId || 0) !== requestId || state.upload.dataUrl !== sourceDataUrl || state.view !== 'studio') return;
    state.upload.photoQualityChecked = false;
    state.upload.photoQualityResult = null;
    showToast(error.message, 'warning');
  }
}

function bindEvents() {
  document.querySelectorAll('[data-action]').forEach((element) => element.addEventListener('click', async () => {
    const action = element.dataset.action;
    if (action === 'home') { invalidateImageEnhancement({ resetBusy: true }); state.view = 'home'; render(); }
    if (action === 'explore') { invalidateImageEnhancement({ resetBusy: true }); state.view = 'explore'; render(); }
    if (action === 'studio') { invalidateImageEnhancement({ resetBusy: true }); state.view = 'studio'; state.draft = null; render(); }
    if (action === 'insights') openInsights();
    if (action === 'cart') openCart();
    if (action === 'orders') openOrders();
    if (action === 'seller-dashboard') openSellerDashboard();
    if (action === 'admin') openAdmin();
    if (action === 'account') { state.view = 'account'; render(); }
    if (action === 'toggle-notifications') { state.notificationOpen = !state.notificationOpen; render(); }
    if (action === 'mark-notification') openNotification(element.dataset.id);
    if (action === 'mark-all-notifications') markAllNotifications();
    if (action === 'edit-profile') { state.profileEditOpen = true; state.profilePhotoMenuOpen = false; render(); }
    if (action === 'cancel-profile-edit') { state.profileEditOpen = false; state.profilePhotoDraft = null; render(); }
    if (action === 'toggle-photo-menu') { state.profilePhotoMenuOpen = !state.profilePhotoMenuOpen; render(); }
    if (action === 'profile') openProfile(element.dataset.id || 'u-demo');
    if (action === 'product') openProduct(element.dataset.id);
    if (action === 'category') { const category = element.dataset.category; if (!state.selectedCategories) state.selectedCategories = new Set(); if (category === 'All') state.selectedCategories.clear(); else { if (state.selectedCategories.has(category)) state.selectedCategories.delete(category); else state.selectedCategories.add(category); } state.selectedCategory = state.selectedCategories.size === 1 ? [...state.selectedCategories][0] : 'All'; if (state.view === 'home') { state.view = 'explore'; state.search = ''; } render(); }
    if (action === 'save') toggleSaved(element.dataset.id);
    if (action === 'gallery') { state.galleryImage = element.dataset.image || ''; render(); }
    if (action === 'add-cart') addToCart(element.dataset.id);
    if (action === 'add-cart-and-remove-save') addToCartAndRemoveSave(element.dataset.id);
    if (action === 'quantity') changeQuantity(element.dataset.id, Number(element.dataset.delta));
    if (action === 'remove-cart') removeFromCart(element.dataset.id);
    if (action === 'cancel-order') cancelOrder(element.dataset.id);
    if (action === 'confirm-cod') confirmCodPayment(element.dataset.id);
    if (action === 'send-message') openMessages(element.dataset.id, element.dataset.recipient);
    if (action === 'open-admin-support') openSupportChat(element.dataset.id, 'support', '');
    if (action === 'request-return') requestReturn(element.dataset.id);
    if (action === 'open-dispute') openDispute(element.dataset.id);
    if (action === 'confirm-order') updateOrder(element.dataset.id, 'confirmed');
    if (action === 'open-auth') { state.modal = true; state.authMode = element.dataset.authMode || 'login'; render(); }
    if (action === 'forgot-password') requestPasswordReset();
    if (action === 'change-password') changePassword();
    if (action === 'add-address') addAddress();
    if (action === 'default-address') updateAddress(element.dataset.id, { isDefault: true });
    if (action === 'delete-address') removeAddress(element.dataset.id);
    if (action === 'close-modal') { state.modal = null; render(); }
    if (action === 'close-case') { state.caseModal=null; render(); }
    if (action === 'return-action') performReturnAction(element.dataset.id, element.dataset.status);
    if (action === 'open-support') { const orderId=element.dataset.id; const rr=(state.orders||[]).find(o=>o.id===orderId); openSupportChat(orderId,'return',rr?.returnId||''); }
    if (action === 'toggle-auth') { state.authMode = state.authMode === 'login' ? 'signup' : 'login'; state.authEmailStatus = null; state.authPasswordDraft = ''; if (state.authMode === 'login') state.authPhoto = ''; render(); }
    if (action === 'remove-auth-photo') { state.authPhoto = ''; render(); }
    if (action === 'remove-profile-photo') saveProfilePhoto('');
    if (action === 'run-pipeline') startPipeline();
    if (action === 'publish') publishDraft();
    if (action === 'ai-chat-send') sendAiChat();
    if (action === 'ai-new') startNewAiConversation();
    if (action === 'ai-history') { state.aiHistoryOpen=!state.aiHistoryOpen; render(); }
    if (action === 'ai-select-history') selectAiConversation(element.dataset.id);
    if (action === 'ai-delete-history') { if (window.confirm('Delete this AI conversation?')) deleteAiConversation(element.dataset.id); }
    if (action === 'speak-ai') { const item=state.aiChat.messages[Number(element.dataset.index)]; if(item?.text) speakAiText(item.text); }
    if (action === 'ai-recommend') loadAiRecommendations();
    if (action === 'voice-chat') startVoiceInput('chat');
    if (action === 'voice-description') startVoiceInput('description');
    if (action === 'check-photo-quality') checkPhotoQuality();
    if (action === 'improve-photo') improvePhotoWithAi();
    if (action === 'apply-price') { state.priceMin=document.querySelector('#priceMin')?.value||''; state.priceMax=document.querySelector('#priceMax')?.value||''; if(state.priceMin!==''&&state.priceMax!==''&&Number(state.priceMin)>Number(state.priceMax)){showToast('Minimum price cannot be greater than maximum price.');return;} render(); }
    if (action === 'search') { state.search = document.querySelector('#searchInput')?.value || ''; state.priceMin = document.querySelector('#priceMin')?.value || ''; state.priceMax = document.querySelector('#priceMax')?.value || ''; if (state.priceMin !== '' && state.priceMax !== '' && Number(state.priceMin) > Number(state.priceMax)) { showToast('Minimum price cannot be greater than maximum price.'); return; } render(); }
    if (action === 'clear-filters') { state.search = ''; state.priceMin = ''; state.priceMax = ''; if (!state.selectedCategories) state.selectedCategories = new Set(); state.selectedCategories.clear(); state.selectedCategory = 'All'; render(); }
    if (action === 'logout') logout();
    if (action === 'toggle-add-product') { state.sellerAddOpen = !state.sellerAddOpen; if (state.sellerAddOpen) state.editingProductId = null; render(); }
    if (action === 'edit-product') openEditProduct(element.dataset.id);
    if (action === 'cancel-edit-product') cancelEditProduct();
    if (action === 'delete-product') deleteProduct(element.dataset.id);
    if (action === 'admin-remove-user') removeAdminUser(element.dataset.id);
  }));
  document.querySelectorAll('[data-action="update-order"]').forEach((element) => element.addEventListener('change', () => updateOrder(element.dataset.id, element.value)));
  document.querySelectorAll('[data-action="admin-user-role"]').forEach((element) => element.addEventListener('change', () => changeAdminUserRole(element.dataset.id, element.value)));
  document.querySelectorAll('[data-action="admin-approval"]').forEach((element) => element.addEventListener('change', () => changeAdminApproval(element.dataset.id, element.value)));
  document.querySelectorAll('[data-action="admin-return"]').forEach((element) => element.addEventListener('change', () => changeAdminReturn(element.dataset.id, element.value)));
  document.querySelectorAll('[data-action="admin-dispute"]').forEach((element) => element.addEventListener('change', () => changeAdminDispute(element.dataset.id, element.value)));
  document.querySelectorAll('[data-action="admin-report"]').forEach((element) => element.addEventListener('change', () => changeAdminReport(element.dataset.id, element.value)));
  document.querySelectorAll('[data-action="admin-review"]').forEach((element) => element.addEventListener('change', () => changeAdminReview(element.dataset.id, element.value)));
  document.querySelectorAll('[data-action="admin-verification"]').forEach((element) => element.addEventListener('change', () => changeAdminVerification(element.dataset.id, element.value)));
  document.querySelectorAll('[data-action="wholesale-status"]').forEach((element) => element.addEventListener('change', () => updateWholesale(element.dataset.id, element.value)));
  const languageSelect = document.querySelector('#interfaceLanguageSelect');
  // The Stillwater shell keeps the header/select DOM node alive across SPA renders.
  // Mark it after binding so repeated render() calls never stack change listeners.
  if (languageSelect && languageSelect.dataset.bound !== '1') {
    languageSelect.dataset.bound = '1';
    languageSelect.addEventListener('change', (event) => {
      const value = event.target.value;
      event.target.dataset.lastHandled = value;
      changeInterfaceLanguage(value);
    });
  }
  const photoInput = document.querySelector('#photoInput');
  if (photoInput) photoInput.addEventListener('change', async () => { const file = photoInput.files?.[0]; if (!file) return; const changeRequestId = (Number(state.upload.imageEnhancementRequestId || 0) + 1); invalidateImageEnhancement({ resetBusy: true }); try { const dataUrl = await normalizeImage(file); if (Number(state.upload.imageEnhancementRequestId || 0) !== changeRequestId) return; state.upload.dataUrl = dataUrl; state.upload.fileName = file.name; state.upload.photoEnhanced = false; state.upload.photoEnhancing = false; state.upload.photoQualityResult = null; state.upload.originalDataUrl = ''; state.upload.imageEnhancementProvider = ''; state.upload.imageEnhancementModel = ''; state.upload.photoQualityChecked = false; render(); } catch (error) { if (Number(state.upload.imageEnhancementRequestId || 0) === changeRequestId) showToast(error.message); } });
  const descriptionInput = document.querySelector('#descriptionInput');
  if (descriptionInput) descriptionInput.addEventListener('input', () => { state.upload.description = descriptionInput.value; const pipelineButton = document.querySelector('[data-action="run-pipeline"]'); if (pipelineButton) pipelineButton.disabled = !state.upload.dataUrl && !state.upload.description.trim(); });
  const authForm = document.querySelector('[data-form="auth"]');
  if (authForm) authForm.addEventListener('submit', (event) => { event.preventDefault(); authSubmit(authForm); });
  const threadForm = document.querySelector('[data-form="thread-message"]');
  if (threadForm) threadForm.addEventListener('submit', (event) => { event.preventDefault(); sendMessageFromThread(threadForm); });
  const caseForm=document.querySelector('[data-form="case"]'); if(caseForm) caseForm.addEventListener('submit',(event)=>{event.preventDefault();submitCase(caseForm);});
  const authEmail = document.querySelector('#authEmail');
  if (authEmail) { authEmail.addEventListener('input', () => { if (state.authEmailStatus?.email !== authEmail.value.trim().toLowerCase()) { state.authEmailStatus = null; document.querySelector('#authEmailStatus')?.remove(); } }); authEmail.addEventListener('blur', checkAuthEmail); }
  const authPassword = document.querySelector('#authPassword');
  if (authPassword) authPassword.addEventListener('input', () => { state.authPasswordDraft = authPassword.value; updatePasswordMeter(); });
  const authPhotoInput = document.querySelector('#authPhotoInput');
  if (authPhotoInput) authPhotoInput.addEventListener('change', async () => { const file = authPhotoInput.files?.[0]; if (!file) return; try { state.authPhoto = await normalizeImage(file); render(); } catch (error) { showToast(error.message); } });
  const checkoutForm = document.querySelector('[data-form="checkout"]');
  if (checkoutForm) checkoutForm.addEventListener('submit', (event) => { event.preventDefault(); checkout(checkoutForm); });
  ['#priceMin','#priceMax'].forEach((selector)=>{const field=document.querySelector(selector);if(field) field.addEventListener('change',()=>{state.priceMin=document.querySelector('#priceMin')?.value||'';state.priceMax=document.querySelector('#priceMax')?.value||'';});});
  const shippingMethod = document.querySelector('#shippingMethod');
  if (shippingMethod) shippingMethod.addEventListener('change', refreshCheckoutTotals);
  const paymentMethod = document.querySelector('#paymentMethod');
  if (paymentMethod) paymentMethod.addEventListener('change', refreshPaymentFields);
  const profileForm = document.querySelector('[data-form="profile"]');
  if (profileForm) profileForm.addEventListener('submit', (event) => { event.preventDefault(); saveProfile(profileForm); });
  const profilePhotoInput = document.querySelector('#profilePhotoInput');
  if (profilePhotoInput) profilePhotoInput.addEventListener('change', async () => { const file = profilePhotoInput.files?.[0]; if (!file) return; try { await saveProfilePhoto(await normalizeImage(file)); } catch (error) { showToast(error.message); } });
  const productForm = document.querySelector('[data-form="product"]');
  if (productForm) productForm.addEventListener('submit', (event) => { event.preventDefault(); addProduct(productForm); });
  const productImageFiles = document.querySelector('#productImageFiles');
  if (productImageFiles) productImageFiles.addEventListener('change', async () => { try { const files=Array.from(productImageFiles.files||[]).slice(0,8); state.productImageDataUrls=[]; for(const file of files) state.productImageDataUrls.push(await normalizeImage(file)); render(); } catch(error){ showToast(error.message); } });
  const reviewForm = document.querySelector('[data-form="review"]');
  if (reviewForm) reviewForm.addEventListener('submit', (event) => { event.preventDefault(); submitReview(reviewForm); });
  const wholesaleForm = document.querySelector('[data-form="wholesale"]');
  if (wholesaleForm) wholesaleForm.addEventListener('submit', (event) => { event.preventDefault(); requestWholesale(wholesaleForm); });
  document.querySelectorAll('[data-field]').forEach((field) => field.addEventListener('input', () => { if (!state.draft) return; if (field.dataset.field === 'tags') { state.draft.tags = field.value.split(',').map((tag) => tag.trim()).filter(Boolean); return; } state.draft[field.dataset.field] = field.type === 'number' ? Number(field.value) : field.value; }));
}

if (state.user?.id) loadAiConversations();
render();
(async () => { await loadConfig(); await hydrateSession(); await loadListings(); })();
setInterval(refreshMarketplaceListings, 3500);
window.addEventListener('focus', refreshMarketplaceListings);

// Editorial hero video: keep one resilient media element alive across SPA route changes.
function ensureEditorialVideoPlaying() {
  const video = document.querySelector('.bg-video');
  if (!video) { stillwaterVideoRef = null; return; }
  scheduleStillwaterVideo();
  video.muted = true;
  video.defaultMuted = true;
  video.playsInline = true;
  if (video.readyState >= 2) {
    const result = video.play();
    if (result?.catch) result.catch(() => {});
  }
}
window.addEventListener('load', ensureEditorialVideoPlaying);
window.addEventListener('pageshow', ensureEditorialVideoPlaying);
document.addEventListener('visibilitychange', () => { if (!document.hidden) ensureEditorialVideoPlaying(); });
window.addEventListener('focus', ensureEditorialVideoPlaying);
