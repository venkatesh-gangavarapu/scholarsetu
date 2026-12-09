import type { SchemeMatchResult, SupportedLanguage } from "../schemes/types";

export interface UiStrings {
  badge: string;
  heroTitle: string;
  heroSubtitle: string;
  startBtn: string;
  demoHeading: string;
  stepIntake: string;
  stepMatches: string;
  stepPreflight: string;
  stepParents: string;
  likelyEligible: string;
  needsInfo: string;
  notEligible: string;
  ruleMet: string;
  ruleNeedsInfo: string;
  ruleNotMet: string;
  officialSource: string;
  applyOnNsp: string;
  parentCardTitle: string;
  parentCardIntro: string;
  copyWhatsapp: string;
  copiedWhatsapp: string;
  shareWhatsapp: string;
  printChecklist: string;
  playVoiceBrief: string;
  downloadMp3: string;
  checklistTitle: string;
  checklistNote: string;
}

export const UI_STRINGS: Record<SupportedLanguage, UiStrings> = {
  en: {
    badge: "Deterministic NSP Rules · Zero PII Stored · First-Gen Co-Pilot",
    heroTitle: "Understand which scholarships you qualify for — and how to avoid rejection.",
    heroSubtitle:
      "Answer a few plain-language questions. Get rule-by-rule explanations linked to official National Scholarship Portal (NSP) sources, a rejection-proof document checklist, and a voice guide you can share with your parents.",
    startBtn: "Check My Scholarships",
    demoHeading: "Try a 1-click sample student profile (great for exploring)",
    stepIntake: "1. Your Profile",
    stepMatches: "2. Explained Matches",
    stepPreflight: "3. Rejection Pre-Check",
    stepParents: "4. Parent Guide & Checklist",
    likelyEligible: "Likely Eligible",
    needsInfo: "Needs 1–2 Answers",
    notEligible: "Not Eligible Right Now",
    ruleMet: "Rule Met",
    ruleNeedsInfo: "Unknown Yet",
    ruleNotMet: "Not Met",
    officialSource: "Official source",
    applyOnNsp: "Apply on Official NSP Portal",
    parentCardTitle: "Family Action Card (For Parents / Guardians)",
    parentCardIntro:
      "Share this simple checklist with your parents before visiting the Bank or CSC / Tehsildar office.",
    copyWhatsapp: "Copy for WhatsApp",
    copiedWhatsapp: "Copied for WhatsApp!",
    shareWhatsapp: "Open in WhatsApp",
    printChecklist: "Print Checklist",
    playVoiceBrief: "Play Spoken Parent Guide (Amazon Polly)",
    downloadMp3: "Download MP3 for WhatsApp",
    checklistTitle: "Step-by-Step Document & NSP Action Plan",
    checklistNote:
      "Check off items as you complete them. Sign in optionally to sync across devices.",
  },
  hi: {
    badge: "सटीक NSP नियम · कोई निजी डेटा सेव नहीं · फर्स्ट-जेन साथी",
    heroTitle: "जानें आप किन छात्रवृत्तियों के योग्य हैं — और फॉर्म रिजेक्ट होने से कैसे बचाएं।",
    heroSubtitle:
      "कुछ आसान सवालों के जवाब दें। हर नियम की सरल भाषा में व्याख्या, आधिकारिक NSP लिंक, ज़रूरी दस्तावेज़ों की चेकलिस्ट और माता-पिता के लिए ऑडियो गाइड पाएं।",
    startBtn: "मेरी छात्रवृत्ति जांचें",
    demoHeading: "1-क्लिक में छात्र उदाहरण देखें",
    stepIntake: "1. आपकी जानकारी",
    stepMatches: "2. नियम-वार परिणाम",
    stepPreflight: "3. रिजेक्शन प्री-चेक",
    stepParents: "4. माता-पिता गाइड व चेकलिस्ट",
    likelyEligible: "संभावित रूप से योग्य",
    needsInfo: "1–2 जानकारी बाकी",
    notEligible: "अभी योग्य नहीं",
    ruleMet: "नियम पूरा",
    ruleNeedsInfo: "जानकारी बाकी",
    ruleNotMet: "नियम पूरा नहीं",
    officialSource: "आधिकारिक स्रोत",
    applyOnNsp: "आधिकारिक NSP पोर्टल पर आवेदन करें",
    parentCardTitle: "माता-पिता / अभिभावक के लिए सरल कार्य सूची",
    parentCardIntro:
      "बैंक या CSC / तहसील कार्यालय जाने से पहले यह सरल संदेश माता-पिता को व्हाट्सएप पर भेजें।",
    copyWhatsapp: "व्हाट्सएप के लिए कॉपी करें",
    copiedWhatsapp: "कॉपी हो गया!",
    shareWhatsapp: "व्हाट्सएप में खोलें",
    printChecklist: "चेकलिस्ट प्रिंट करें",
    playVoiceBrief: "माता-पिता के लिए हिंदी ऑडियो सुनें (Amazon Polly)",
    downloadMp3: "व्हाट्सएप के लिए MP3 डाउनलोड करें",
    checklistTitle: "दस्तावेज़ और NSP आवेदन चरण-दर-चरण योजना",
    checklistNote:
      "हर काम पूरा होने पर टिक करें। दूसरे फोन पर सेव रखने के लिए चाहें तो साइन-इन करें।",
  },
  mr: {
    badge: "अचूक NSP नियम · वैयक्तिक माहिती साठवली जात नाही · फर्स्ट-जेन मार्गदर्शक",
    heroTitle: "तुम्ही कोणत्या शिष्यवृत्तीसाठी पात्र आहात — आणि अर्ज नामंजूर होणे कसे टाळाल.",
    heroSubtitle:
      "सोप्या प्रश्नांची उत्तरे द्या. अधिकृत NSP नियमांनुसार पात्रता, कागदपत्रांची यादी आणि पालकांसाठी व्हॉट्सॲप मार्गदर्शक मिळवा.",
    startBtn: "माझी शिष्यवृत्ती तपासा",
    demoHeading: "1-क्लिकमध्ये नमुना विद्यार्थी पहा",
    stepIntake: "1. तुमची माहिती",
    stepMatches: "2. नियम-निहाय पात्रता",
    stepPreflight: "3. अर्ज पूर्व-तपासणी",
    stepParents: "4. पालक मार्गदर्शक व यादी",
    likelyEligible: "पात्र असण्याची शक्यता",
    needsInfo: "अधिक माहिती हवी",
    notEligible: "सध्या पात्र नाही",
    ruleMet: "नियम पूर्ण",
    ruleNeedsInfo: "माहिती अपूर्ण",
    ruleNotMet: "नियम पूर्ण नाही",
    officialSource: "अधिकृत स्रोत",
    applyOnNsp: "अधिकृत NSP पोर्टलवर अर्ज करा",
    parentCardTitle: "पालकांसाठी सोपी कार्य यादी",
    parentCardIntro:
      "बँक किंवा सेतू / तहसील कार्यालयात जाण्यापूर्वी ही यादी पालकांना व्हॉट्सॲपवर पाठवा.",
    copyWhatsapp: "व्हॉट्सॲपसाठी कॉपी करा",
    copiedWhatsapp: "कॉपी झाले!",
    shareWhatsapp: "व्हॉट्सॲपमध्ये उघडा",
    printChecklist: "यादी प्रिंट करा",
    playVoiceBrief: "ऑडिओ मार्गदर्शक ऐका",
    downloadMp3: "MP3 डाउनलोड करा",
    checklistTitle: "कागदपत्रे व NSP अर्ज कृती आराखडा",
    checklistNote: "काम पूर्ण झाल्यावर टिक करा.",
  },
  ta: {
    badge: "துல்லியமான NSP விதிகள் · தனிப்பட்ட தரவு சேமிப்பில்லை · முதல் தலைமுறை வழிகாட்டி",
    heroTitle: "நீங்கள் எந்த கல்வி உதவித்தொகைக்கு தகுதியானவர் — நிராகரிப்பை தவிர்ப்பது எப்படி.",
    heroSubtitle:
      "எளிய கேள்விகளுக்கு பதிலளிக்கவும். அதிகாரப்பூர்வ NSP விதிகளின் அடிப்படையில் விளக்கம், ஆவணப் பட்டியல் மற்றும் பெற்றோருக்கான வழிகாட்டியைப் பெறுங்கள்.",
    startBtn: "எனது உதவித்தொகையை சரிபார்க்கவும்",
    demoHeading: "1-கிளிக் மாதிரி மாணவர் சுயவிவரத்தை முயற்சிக்கவும்",
    stepIntake: "1. உங்கள் விவரம்",
    stepMatches: "2. விதிவாரியான தகுதி",
    stepPreflight: "3. விண்ணப்ப முன்-சரிபார்ப்பு",
    stepParents: "4. பெற்றோர் வழிகாட்டி & பட்டியல்",
    likelyEligible: "தகுதியுள்ளதாகத் தெரிகிறது",
    needsInfo: "மேலும் 1–2 விவரம் தேவை",
    notEligible: "தற்போது தகுதியில்லை",
    ruleMet: "விதி பொருந்தியது",
    ruleNeedsInfo: "தகவல் தேவை",
    ruleNotMet: "விதி பொருந்தவில்லை",
    officialSource: "அதிகாரப்பூர்வ ஆதாரம்",
    applyOnNsp: "அதிகாரப்பூர்வ NSP இணையதளத்தில் விண்ணப்பிக்கவும்",
    parentCardTitle: "பெற்றோருக்கான எளிய செயல் பட்டியல்",
    parentCardIntro:
      "வங்கி அல்லது இ-சேவை / வட்டாட்சியர் அலுவலகம் செல்லும் முன் இதை பெற்றோருடன் வாட்ஸ்அப்பில் பகிரவும்.",
    copyWhatsapp: "வாட்ஸ்அப்பிற்கு நகலெடு",
    copiedWhatsapp: "நகலெடுக்கப்பட்டது!",
    shareWhatsapp: "வாட்ஸ்அப்பில் திற",
    printChecklist: "பட்டியலை அச்சிடு",
    playVoiceBrief: "குரல் வழிகாட்டியைக் கேளுங்கள்",
    downloadMp3: "MP3 பதிவிறக்கம்",
    checklistTitle: "ஆவணங்கள் & NSP விண்ணப்ப செயல் திட்டம்",
    checklistNote: "ஒவ்வொரு படியும் முடிந்ததும் டிக் செய்யவும்.",
  },
  te: {
    badge: "ఖచ్చితమైన NSP నియమాలు · వ్యక్తిగత డేటా సేవ్ చేయబడదు · ఫస్ట్-జెన్ గైడ్",
    heroTitle: "మీరు ఏ స్కాలర్‌షిప్‌లకు అర్హులో తెలుసుకోండి — దరఖాస్తు తిరస్కరణను నివారించండి.",
    heroSubtitle:
      "కొన్ని సులభమైన ప్రశ్నలకు సమాధానం ఇవ్వండి. అధికారిక NSP నియమాల వివరణ, డాక్యుమెంట్ చెక్‌లిస్ట్ మరియు తల్లిదండ్రుల కోసం గైడ్ పొందండి.",
    startBtn: "నా స్కాలర్‌షిప్‌లను తనిఖీ చేయండి",
    demoHeading: "1-క్లిక్ నమూనా విద్యార్థిని ప్రయత్నించండి",
    stepIntake: "1. మీ వివరాలు",
    stepMatches: "2. నియమాల వారీగా అర్హత",
    stepPreflight: "3. ప్రీ-ఫ్లైట్ తనిఖీ",
    stepParents: "4. తల్లిదండ్రుల గైడ్ & చెక్‌లిస్ట్",
    likelyEligible: "అర్హత ఉండే అవకాశం ఉంది",
    needsInfo: "1–2 వివరాలు అవసరం",
    notEligible: "ప్రస్తుతం అర్హత లేదు",
    ruleMet: "నియమం సరిపోయింది",
    ruleNeedsInfo: "వివరాలు అవసరం",
    ruleNotMet: "నియమం సరిపోలేదు",
    officialSource: "అధికారిక మూలం",
    applyOnNsp: "అధికారిక NSP పోర్టల్‌లో దరఖాస్తు చేయండి",
    parentCardTitle: "తల్లిదండ్రుల కోసం సులభమైన పనుల జాబితా",
    parentCardIntro:
      "బ్యాంక్ లేదా మీసేవ / తహసీల్దార్ కార్యాలయానికి వెళ్లే ముందు ఈ సందేశాన్ని తల్లిదండ్రులకు వాట్సాప్ చేయండి.",
    copyWhatsapp: "వాట్సాప్ కోసం కాపీ చేయండి",
    copiedWhatsapp: "కాపీ చేయబడింది!",
    shareWhatsapp: "వాట్సాప్‌లో తెరవండి",
    printChecklist: "చెక్‌లిస్ట్ ప్రింట్ చేయండి",
    playVoiceBrief: "వాయిస్ గైడ్ వినండి",
    downloadMp3: "MP3 డౌన్‌లోడ్ చేయండి",
    checklistTitle: "డాక్యుమెంట్లు & NSP దరఖాస్తు ప్రణాళిక",
    checklistNote: "ప్రతి పని పూర్తయిన తర్వాత టిక్ చేయండి.",
  },
  bn: {
    badge: "সঠিক NSP নিয়ম · ব্যক্তিগত তথ্য সংরক্ষিত নয় · ফার্স্ট-জেন সহায়িকা",
    heroTitle: "আপনি কোন বৃত্তির যোগ্য তা জানুন — এবং আবেদন বাতিল হওয়া এড়ান।",
    heroSubtitle:
      "কয়েকটি সহজ প্রশ্নের উত্তর দিন। অফিসিয়াল NSP নিয়ম অনুযায়ী ব্যাখ্যা, নথির তালিকা এবং অভিভাবকদের জন্য সহজ গাইড পান।",
    startBtn: "আমার বৃত্তি যাচাই করুন",
    demoHeading: "১-ক্লিকে নমুনা ছাত্র প্রোফাইল দেখুন",
    stepIntake: "১. আপনার তথ্য",
    stepMatches: "২. নিয়ম অনুযায়ী যোগ্যতা",
    stepPreflight: "৩. প্রি-ফ্লাইট যাচাই",
    stepParents: "৪. অভিভাবক গাইড ও তালিকা",
    likelyEligible: "যোগ্য হওয়ার সম্ভাবনা রয়েছে",
    needsInfo: "আরও ১–২টি তথ্য প্রয়োজন",
    notEligible: "বর্তমানে যোগ্য নয়",
    ruleMet: "নিয়ম পূরণ হয়েছে",
    ruleNeedsInfo: "তথ্য বাকি",
    ruleNotMet: "নিয়ম পূরণ হয়নি",
    officialSource: "অফিসিয়াল সূত্র",
    applyOnNsp: "অফিসিয়াল NSP পোর্টালে আবেদন করুন",
    parentCardTitle: "অভিভাবকদের জন্য সহজ করণীয় তালিকা",
    parentCardIntro:
      "ব্যাংক বা CSC / তহসিল অফিসে যাওয়ার আগে এই তালিকাটি মা-বাবাকে হোয়াটসঅ্যাপে পাঠান।",
    copyWhatsapp: "হোয়াটসঅ্যাপের জন্য কপি করুন",
    copiedWhatsapp: "কপি হয়েছে!",
    shareWhatsapp: "হোয়াটসঅ্যাপে খুলুন",
    printChecklist: "তালিকা প্রিন্ট করুন",
    playVoiceBrief: "ভয়েস গাইড শুনুন",
    downloadMp3: "MP3 ডাউনলোড করুন",
    checklistTitle: "নথিপত্র ও NSP আবেদন পরিকল্পনা",
    checklistNote: "প্রতিটি ধাপ শেষ হলে টিক দিন।",
  },
};

export function buildDeterministicWhatsappCard(
  match: SchemeMatchResult,
  language: SupportedLanguage
): string {
  const { scheme } = match;
  const docLines = scheme.documents
    .map((doc, idx) => `${idx + 1}. ${doc.title} (${doc.issuingAuthority})`)
    .join("\n");

  switch (language) {
    case "hi":
      return [
        `🎓 *ScholarSetu — माता-पिता / परिवार कार्य योजना*`,
        `छात्रवृत्ति: *${scheme.shortName}*`,
        `संभावित लाभ: ${scheme.annualBenefitLabel}`,
        ``,
        `✅ *बैंक और CSC / तहसील कार्यालय में ये 3 ज़रूरी काम करवाएं:*`,
        `1. *आय प्रमाण पत्र (Income Certificate)*: तहसीलदार / राजस्व अधिकारी से बनवाएं (सरपंच या नोटरी का हलफनामा NSP पर रिजेक्ट हो जाता है)।`,
        `2. *बैंक में NPCI DBT आधार सीडिंग*: बैंक कर्मचारी से साफ कहें — "केवल KYC नहीं, NPCI DBT मैपर सीडिंग चालू करें।"`,
        `3. *नाम की स्पेलिंग*: आधार कार्ड, 10वीं की मार्कशीट और बैंक पासबुक में छात्र का नाम बिल्कुल एक जैसा होना चाहिए।`,
        ``,
        `📄 *ज़रूरी दस्तावेज़:*`,
        docLines,
        ``,
        `⚠️ *आखिरी ज़रूरी कदम:* ऑनलाइन फॉर्म भरने के बाद उसकी प्रिंट कॉपी कॉलेज/स्कूल के *Institute Nodal Officer (INO)* को जमा करना अनिवार्य है।`,
        `🔗 आधिकारिक पोर्टल: ${scheme.applyUrl}`,
      ].join("\n");
    case "mr":
      return [
        `🎓 *ScholarSetu — पालकांसाठी कृती आराखडा*`,
        `शिष्यवृत्ती: *${scheme.shortName}*`,
        `संभाव्य लाभ: ${scheme.annualBenefitLabel}`,
        ``,
        `✅ *बँक व तहसील/सेतू केंद्रात ही 3 महत्त्वाची कामे करा:*`,
        `1. *उत्पन्नाचा दाखला*: फक्त तहसीलदार / महसूल अधिकाऱ्याची सही असलेला ताजा दाखला घ्या.`,
        `2. *बँकेत NPCI DBT आधार सीडिंग*: बँकेत स्पष्ट सांगा — "केवळ आधार KYC नाही, NPCI DBT सीडिंग सुरू करा."`,
        `3. *नावाची अचूक स्पेलिंग*: आधार कार्ड, १०वी गुणपत्रिका आणि बँक पासबुकवरील नाव अगदी सारखे असावे.`,
        ``,
        `📄 *आवश्यक कागदपत्रे:*`,
        docLines,
        ``,
        `⚠️ *शेवटचा टप्पा:* ऑनलाइन अर्जाची प्रिंट कॉलेजच्या *Institute Nodal Officer (INO)* कडे जमा करणे बंधनकारक आहे.`,
        `🔗 अधिकृत पोर्टल: ${scheme.applyUrl}`,
      ].join("\n");
    case "ta":
      return [
        `🎓 *ScholarSetu — பெற்றோருக்கான செயல் திட்டம்*`,
        `உதவித்தொகை: *${scheme.shortName}*`,
        `மதிப்பிடப்பட்ட உதவி: ${scheme.annualBenefitLabel}`,
        ``,
        `✅ *வங்கி மற்றும் இ-சேவை / வட்டாட்சியர் அலுவலகத்தில் செய்ய வேண்டிய 3 முக்கிய படிகள்:*`,
        `1. *வருமானச் சான்றிதழ்*: வட்டாட்சியர் / வருவாய் அதிகாரியால் வழங்கப்பட்ட செல்லுபடியாகும் சான்றிதழ்.`,
        `2. *NPCI DBT ஆதார் சீடிங்*: வங்கியில் "ஆதார் KYC மட்டும் அல்ல, NPCI DBT மேப்பர் சீடிங் வேண்டும்" எனத் தெளிவாகக் கேட்கவும்.`,
        `3. *பெயர் பொருத்தம்*: ஆதார், 10ஆம் வகுப்பு மதிப்பெண் பட்டியல் மற்றும் வங்கி பாஸ்புக் பெயர் ஒரே மாதிரி இருக்க வேண்டும்.`,
        ``,
        `📄 *தேவையான ஆவணங்கள்:*`,
        docLines,
        ``,
        `⚠️ *முக்கியம்:* ஆன்லைன் விண்ணப்பப் பிரதியை கல்லூரி/பள்ளி *Institute Nodal Officer (INO)* இடம் சமர்ப்பிக்கவும்.`,
        `🔗 அதிகாரப்பூர்வ தளம்: ${scheme.applyUrl}`,
      ].join("\n");
    case "te":
      return [
        `🎓 *ScholarSetu — తల్లిదండ్రుల కార్యాచరణ ప్రణాళిక*`,
        `స్కాలర్‌షిప్: *${scheme.shortName}*`,
        `అంచనా ప్రయోజనం: ${scheme.annualBenefitLabel}`,
        ``,
        `✅ *బ్యాంక్ మరియు మీసేవ / తహసీల్దార్ కార్యాలయంలో చేయాల్సిన 3 ముఖ్యమైన పనులు:*`,
        `1. *ఆదాయ ధృవీకరణ పత్రం*: తహసీల్దార్ / రెవెన్యూ అధికారి జారీ చేసిన తాజా సర్టిఫికెట్ తీసుకోండి.`,
        `2. *బ్యాంక్ NPCI DBT ఆధార్ సీడింగ్*: బ్యాంకులో "కేవలం KYC కాదు, NPCI DBT మ్యాపర్ సీడింగ్ చేయండి" అని స్పష్టంగా అడగండి.`,
        `3. *పేరు సరిపోలిక*: ఆధార్, 10వ తరగతి మార్కుల మెమో మరియు బ్యాంక్ పాస్‌బుక్‌లో పేరు ఒకేలా ఉండాలి.`,
        ``,
        `📄 *అవసరమైన డాక్యుమెంట్లు:*`,
        docLines,
        ``,
        `⚠️ *చివరి దశ:* ఆన్‌లైన్ దరఖాస్తు ప్రింట్‌ను కాలేజ్/స్కూల్ *Institute Nodal Officer (INO)* కు తప్పకుండా ఇవ్వండి.`,
        `🔗 అధికారిక పోర్టల్: ${scheme.applyUrl}`,
      ].join("\n");
    case "bn":
      return [
        `🎓 *ScholarSetu — অভিভাবকদের করণীয় তালিকা*`,
        `বৃত্তি: *${scheme.shortName}*`,
        `সম্ভাব্য সহায়তা: ${scheme.annualBenefitLabel}`,
        ``,
        `✅ *ব্যাংক ও CSC / তহসিল অফিসে এই ৩টি জরুরি কাজ করুন:*`,
        `1. *আয়ের শংসাপত্র*: তহসিলদার / রাজস্ব কর্মকর্তার স্বাক্ষরিত বৈধ ইনকাম সার্টিফিকেট নিন।`,
        `2. *NPCI DBT আধার সিডিং*: ব্যাংকে স্পষ্ট বলুন — "শুধু আধার KYC নয়, NPCI DBT ম্যাপার সিডিং চালু করুন।"`,
        `3. *নামের বানান*: আধার কার্ড, মাধ্যমিক মার্কশিট ও ব্যাংক পাসবুকে শিক্ষার্থীর নাম হুবহু এক হতে হবে।`,
        ``,
        `📄 *প্রয়োজনীয় নথি:*`,
        docLines,
        ``,
        `⚠️ *গুরুত্বপূর্ণ:* অনলাইনে ফর্ম জমা দেওয়ার পর প্রিন্ট কপি কলেজ/স্কুলের *Institute Nodal Officer (INO)*-এর কাছে জমা দিন।`,
        `🔗 অফিসিয়াল পোর্টাল: ${scheme.applyUrl}`,
      ].join("\n");
    default:
      return [
        `🎓 *ScholarSetu — Family Action Plan*`,
        `Scholarship: *${scheme.shortName}*`,
        `Estimated Benefit: ${scheme.annualBenefitLabel}`,
        ``,
        `✅ *3 Key Things to Ask For at the Bank & CSC / Tehsildar Office:*`,
        `1. *Income Certificate*: Must be issued by a Tehsildar / Revenue Officer / SDM (within last 12 months).`,
        `2. *Bank NPCI DBT Aadhaar Seeding*: Tell the bank staff clearly — "Please enable NPCI DBT Mapper seeding, not just Aadhaar KYC."`,
        `3. *Exact Name Match*: Check that Aadhaar, Class 10 marksheet, and bank passbook have the exact same name spelling.`,
        ``,
        `📄 *Documents to Prepare:*`,
        docLines,
        ``,
        `⚠️ *Do Not Skip:* After online submission on NSP, hand a signed printout + fee receipt to your college/school's *Institute Nodal Officer (INO)* for verification.`,
        `🔗 Official Portal: ${scheme.applyUrl}`,
      ].join("\n");
  }
}

export function buildDeterministicParentVoiceScript(
  match: SchemeMatchResult,
  language: "en" | "hi"
): string {
  const { scheme } = match;
  if (language === "hi") {
    return (
      `नमस्ते! यह स्कॉलरसेतु की तरफ से माता-पिता के लिए एक छोटा और ज़रूरी संदेश है। ` +
      `आपका बच्चा ${scheme.shortName} छात्रवृत्ति के लिए पात्र दिख रहा है, जिसका लाभ ${scheme.annualBenefitLabel} तक हो सकता है। ` +
      `आवेदन रिजेक्ट न हो, इसके लिए तीन आसान काम पहले कर लें। ` +
      `पहला: तहसीलदार या राजस्व अधिकारी से नया आय प्रमाण पत्र बनवा लें; सरपंच या नोटरी का कागज़ मान्य नहीं होता। ` +
      `दूसरा: छात्र के बैंक खाते में जाकर कहें कि एनपीसीआई डीबीटी आधार सीडिंग चालू करें, केवल आधार केवाईसी काफी नहीं है। ` +
      `तीसरा: आधार कार्ड, दसवीं की मार्कशीट और बैंक पासबुक में नाम की स्पेलिंग बिल्कुल एक जैसी होनी चाहिए। ` +
      `ऑनलाइन फॉर्म भरने के बाद उसकी कॉपी कॉलेज या स्कूल के इंस्टीट्यूट नोडल ऑफिसर को ज़रूर जमा कर दें। धन्यवाद!`
    );
  }

  return (
    `Hello! This is a short guide from ScholarSetu for parents and guardians. ` +
    `Your student appears eligible for the ${scheme.shortName} scholarship on the National Scholarship Portal, with an estimated benefit of ${scheme.annualBenefitLabel}. ` +
    `To prevent common application rejections, please help complete three important steps first. ` +
    `First, get a fresh family income certificate issued by a Tehsildar, Revenue Officer, or SDM—not a notary or local letter. ` +
    `Second, visit the student's bank branch and ask specifically for NPCI DBT Aadhaar seeding, because ordinary Aadhaar KYC linking is not enough for scholarship transfers. ` +
    `Third, check that the student's name spelling is identical on their Aadhaar card, Class 10 marksheet, and bank passbook. ` +
    `Finally, after submitting the form online at scholarships dot gov dot in, remember to submit a printed copy to the college or school Institute Nodal Officer. Thank you!`
  );
}
