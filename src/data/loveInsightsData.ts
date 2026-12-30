import { PLANET_META, type KundliResult } from '@/src/lib/kundliEngine';

export interface BilingualText {
  en: string;
  hi: string;
}

export interface LoveInsightBundle {
  tierTitle: BilingualText;
  summary: BilingualText;
  positives: BilingualText[];
  challenges: BilingualText[];
  advice: BilingualText[];
}

export function getNameMatchInsights(gunaScore: number): LoveInsightBundle {
  if (gunaScore >= 29) {
    return {
      tierTitle: {
        en: 'Deep Heart Harmony & Strong Potential',
        hi: 'गहरा आत्मिक जुड़ाव और मजबूत सामंजस्य',
      },
      summary: {
        en: 'This preview reflects rare emotional warmth, effortless comfort, and natural friendship. When both partners respect each other’s pace, this bond grows stronger with time.',
        hi: 'यह झलक गहरी भावनात्मक आत्मीयता, सहज समझ और मजबूत मित्रता का संकेत देती है। यदि दोनों एक-दूसरे की भावनाओं व समय का सम्मान करें, तो यह रिश्ता समय के साथ और गहरा होता है।',
      },
      positives: [
        {
          en: 'Natural emotional comfort—you often understand each other’s silence without long explanations.',
          hi: 'सहज भावनात्मक समझ—बिना लंबी बहस के भी एक-दूसरे की अनकही भावनाएँ समझ लेते हैं।',
        },
        {
          en: 'Strong loyalty and mutual care during stressful work or family phases.',
          hi: 'कठिन या तनावपूर्ण समय में भी एक-दूसरे का साथ और वफादारी बनी रहती है।',
        },
        {
          en: 'Encouraging mindset—both partners motivate each other toward stability and long-term goals.',
          hi: 'सकारात्मक सहयोग—दोनों एक-दूसरे को आगे बढ़ने और स्थिर भविष्य बनाने के लिए प्रेरित करते हैं।',
        },
        {
          en: 'Warm friendship foundation that keeps romance alive even after initial excitement settles.',
          hi: 'मजबूत दोस्ती की नींव—समय बीतने के बाद भी रिश्ते में अपनापन और प्रेम बना रहता है।',
        },
      ],
      challenges: [
        {
          en: 'Over-expectations can quietly hurt when one partner gets busy or emotionally tired.',
          hi: 'अधिक उम्मीदें—जब कोई एक व्यस्त या थका हो, तो छोटी अनदेखी भी मन को चुभ सकती है।',
        },
        {
          en: 'Avoiding hard conversations just to "keep the peace" may build hidden resentment.',
          hi: 'शांति बनाए रखने के लिए ज़रूरी बातों को टालने से मन में दबा हुआ तनाव बढ़ सकता है।',
        },
        {
          en: 'Outside opinions or family pressure can create temporary confusion if boundaries are unclear.',
          hi: 'बाहरी राय या पारिवारिक दबाव स्पष्ट सीमा न होने पर अस्थायी उलझन पैदा कर सकते हैं।',
        },
      ],
      advice: [
        {
          en: 'Discuss future timelines, family expectations, and emotional needs openly before big commitments.',
          hi: 'बड़े निर्णय से पहले भविष्य की योजनाओं, पारिवारिक अपेक्षाओं और भावनात्मक ज़रूरतों पर खुलकर बात करें।',
        },
        {
          en: 'Remember this name preview is for fun—check exact D1, D9 (Navamsha) & Dasha before marriage decisions.',
          hi: 'यह केवल मनोरंजक नाम झलक है—विवाह से पहले वास्तविक D1, नवांश (D9) और दशा मिलान ज़रूर कराएँ।',
        },
      ],
    };
  }

  if (gunaScore >= 24) {
    return {
      tierTitle: {
        en: 'Balanced Connection with Room to Grow',
        hi: 'संतुलित संबंध — समझ से और मजबूत',
      },
      summary: {
        en: 'There is genuine care and balanced energy here. The bond flourishes with honest communication, patience during misunderstandings, and clear shared goals.',
        hi: 'यहाँ सच्ची परवाह और संतुलित ऊर्जा है। स्पष्ट संवाद, धैर्य और साझा लक्ष्यों के साथ यह रिश्ता बहुत सुंदर व स्थिर रूप ले सकता है।',
      },
      positives: [
        {
          en: 'Healthy mix of affection and individuality—both can grow without feeling suffocated.',
          hi: 'स्नेह और व्यक्तिगत स्वतंत्रता का अच्छा संतुलन—दोनों बिना घुटन के आगे बढ़ सकते हैं।',
        },
        {
          en: 'Good ability to resolve fights when both speak calmly instead of reacting instantly.',
          hi: 'यदि तुरंत प्रतिक्रिया देने के बजाय शांत संवाद हो, तो मतभेद आसानी से सुलझ जाते हैं।',
        },
        {
          en: 'Practical partnership energy suitable for building long-term trust and stability.',
          hi: 'व्यावहारिक साथ—दीर्घकालिक विश्वास, जिम्मेदारी और स्थिरता बनाने की अच्छी क्षमता है।',
        },
      ],
      challenges: [
        {
          en: 'Differences in expressing love—one may need reassurance while the other prefers actions over words.',
          hi: 'प्रेम जताने के अलग तरीके—एक को शब्दों में भरोसा चाहिए, दूसरा सिर्फ कर्म से जताता है।',
        },
        {
          en: 'Ego clashes or silent treatment after minor arguments can stretch conflicts unnecessarily.',
          hi: 'छोटी बहस के बाद अहं या चुप हो जाना गलतफहमियों को बेवजह लंबा खींच सकता है।',
        },
        {
          en: 'Overthinking mixed signals can drain emotional peace when clarity is missing.',
          hi: 'अस्पष्ट संकेतों पर ज़्यादा सोचने (overthinking) से मानसिक शांति प्रभावित हो सकती है।',
        },
      ],
      advice: [
        {
          en: 'Agree on a calm "talk later, never sleep angry" habit during emotional disagreements.',
          hi: 'तनाव के समय गुस्से में निर्णय लेने की बजाय शांत होकर बात करने की आदत बनाएं।',
        },
        {
          en: 'Check a real 36-Guna Ashtakoota & Moon-Venus reading to understand marriage timing and compatibility.',
          hi: 'विवाह समय और वास्तविक सामंजस्य जानने के लिए जन्म विवरण से 36-गुण व शुक्र-चंद्र मिलान देखें।',
        },
      ],
    };
  }

  return {
    tierTitle: {
      en: 'Mixed & Growth-Oriented Energy',
      hi: 'मिश्रित ऊर्जा — धैर्य और स्पष्टता आवश्यक',
    },
    summary: {
      en: 'This pairing carries strong attraction alongside noticeable differences in mindset or emotional pace. It asks for maturity, honest boundaries, and real birth-chart clarity before big steps.',
      hi: 'इस युग्म में आकर्षण के साथ सोच और भावनाओं की गति में अंतर दिखता है। बड़े कदम से पहले परिपक्वता, स्पष्ट सीमाएँ और वास्तविक कुंडली मार्गदर्शन उपयोगी रहेगा।',
    },
    positives: [
      {
        en: 'Strong chemistry and learning—each partner mirrors strengths the other can develop.',
        hi: 'मजबूत आकर्षण और सीखने का अवसर—दोनों एक-दूसरे के जीवन में नया दृष्टिकोण लाते हैं।',
      },
      {
        en: 'Shared resilience can deepen the bond if both choose respect over stubbornness.',
        hi: 'यदि जिद की जगह सम्मान चुना जाए, तो कठिन दौर रिश्ते को और मजबूत बना सकता है।',
      },
      {
        en: 'Clear honesty emerges quickly—this pairing pushes you to understand what you truly need in love.',
        hi: 'सच्चाई जल्दी सामने आती है—यह संबंध आपको सिखाता है कि आपको प्रेम में वास्तव में क्या चाहिए।',
      },
    ],
    challenges: [
      {
        en: 'Communication gaps—the same sentence can easily be misunderstood during sensitive moods.',
        hi: 'संवाद की कमी—संवेदनशील समय में एक ही बात का गलत अर्थ निकल सकता है।',
      },
      {
        en: 'Hot-and-cold emotional cycles (deep closeness followed by sudden distance) may cause anxiety.',
        hi: 'उतार-चढ़ाव भरा व्यवहार (कभी बहुत नज़दीक, कभी अचानक दूरी) मन में बेचैनी बढ़ा सकता है।',
      },
      {
        en: 'Mismatch in timing, priorities, or family approval may need patient handling.',
        hi: 'समय, प्राथमिकताओं या पारिवारिक सहमति का अंतर धैर्यपूर्वक संभालना पड़ सकता है।',
      },
      {
        en: 'Giving too much while waiting for the other person to change can lead to emotional exhaustion.',
        hi: 'केवल सामने वाले के बदलने की उम्मीद में ज़्यादा झुकना भावनात्मक थकान दे सकता है।',
      },
    ],
    advice: [
      {
        en: 'Look closely at consistent actions over sweet promises before trusting long-term commitments.',
        hi: 'मीठे वादों से अधिक लगातार किए गए व्यवहार और सम्मान पर भरोसा करें।',
      },
      {
        en: 'Do not judge any relationship from a fun name preview alone—get a calm, honest birth-chart reading.',
        hi: 'सिर्फ नाम की झलक से किसी रिश्ते का फैसला न लें—शांत, ईमानदार जन्म कुंडली मिलान अवश्य कराएँ।',
      },
    ],
  };
}

export function getMoolankMatchInsights(score: number, numA: number, numB: number): LoveInsightBundle {
  if (score >= 90) {
    return {
      tierTitle: {
        en: `Supportive Moolank Flow (${numA} & ${numB})`,
        hi: `सहयोगी मूलांक ऊर्जा (${numA} व ${numB})`,
      },
      summary: {
        en: 'Your ruling birth-date numbers naturally complement each other. This brings emotional warmth, strong friendship, and shared momentum toward long-term happiness.',
        hi: 'आप दोनों की जन्मतिथि के ग्रह स्वामी स्वाभाविक रूप से एक-दूसरे का समर्थन करते हैं। इससे प्रेम, मित्रता और दीर्घकालिक सुख में अच्छा सहयोग मिलता है।',
      },
      positives: [
        {
          en: 'Natural respect for each other’s personality, dreams, and daily rhythm.',
          hi: 'एक-दूसरे के स्वभाव, सपनों और दिनचर्या के प्रति स्वाभाविक सम्मान।',
        },
        {
          en: 'High friendship compatibility—enjoying simple everyday moments together comes easily.',
          hi: 'उत्कृष्ट मित्रता—छोटे-छोटे पलों में भी साथ खुशी और सुकून महसूस होता है।',
        },
        {
          en: 'Balanced decision-making when both combine logic and intuition.',
          hi: 'तर्क और भावना के सही तालमेल से जीवन के बड़े निर्णय बेहतर तरीके से लेते हैं।',
        },
      ],
      challenges: [
        {
          en: 'Taking the bond for granted during busy career phases can slowly reduce emotional warmth.',
          hi: 'व्यस्त करियर दौर में रिश्ते को हल्के में लेना धीरे-धीरे भावनात्मक जुड़ाव कम कर सकता है।',
        },
        {
          en: 'High sensitivity to tone of voice—gentle words matter even during quick discussions.',
          hi: 'बोलने के लहजे के प्रति संवेदनशीलता—तेज़ बहस में भी कोमल शब्दों का ध्यान रखना ज़रूरी है।',
        },
        {
          en: 'Family expectations or timing delays can test patience before stability arrives.',
          hi: 'पारिवारिक उम्मीदें या समय में देरी स्थिरता आने से पहले धैर्य की परीक्षा ले सकती हैं।',
        },
      ],
      advice: [
        {
          en: 'Protect dedicated weekly time together with phones away to keep the emotional spark strong.',
          hi: 'हफ़्ते में कम से कम एक बार बिना मोबाइल/तनाव के केवल एक-दूसरे के लिए समय निकालें।',
        },
        {
          en: 'Combine Moolank with full Janam Kundli (D9 Navamsha & Dashas) for marriage and life-timing clarity.',
          hi: 'विवाह और सही समय की स्पष्टता के लिए मूलांक के साथ संपूर्ण जन्म कुंडली (D9 नवांश व दशा) अवश्य देखें।',
        },
      ],
    };
  }

  if (score >= 82) {
    return {
      tierTitle: {
        en: `Mirror Soul Pairing (${numA} & ${numB})`,
        hi: `समान स्वभाव युग्म (${numA} व ${numB})`,
      },
      summary: {
        en: 'Sharing the same Moolank creates instant understanding—you feel seen quickly. The key is balancing similar moods so neither partner stubbornly holds on during disagreements.',
        hi: 'समान मूलांक होने से तुरंत अपनापन और समझ बनती है। बस ध्यान रहे कि समान स्वभाव के कारण बहस में दोनों एक साथ जिद पर न अड़ें।',
      },
      positives: [
        {
          en: 'Instant familiarity—you share similar core values, instincts, and emotional reactions.',
          hi: 'तुरंत अपनापन—दोनों के मूल विचार, संवेदनाएँ और जीवन मूल्य काफी मिलते हैं।',
        },
        {
          en: 'Deep empathy for what truly hurts or motivates the other person.',
          hi: 'एक-दूसरे की तकलीफ़ और प्रेरणा को गहराई से समझने की शक्ति।',
        },
        {
          en: 'Strong team spirit when pursuing shared family or financial goals.',
          hi: 'परिवार या भविष्य के लक्ष्यों पर एक मजबूत टीम की तरह साथ चलते हैं।',
        },
      ],
      challenges: [
        {
          en: 'Twin ego clashes—when both feel "I am right," small topics escalate fast.',
          hi: 'समान अहं का टकराव—जब दोनों खुद को सही मानें, तो छोटी बात बड़ी बन सकती है।',
        },
        {
          en: 'Both can carry the same blind spot (overthinking, anger, or stubborn silence) at the same time.',
          hi: 'एक ही कमज़ोरी (ज़्यादा सोचना, क्रोध या चुप्पी) दोनों में एक साथ उभर सकती है।',
        },
        {
          en: 'Mood mirroring—when one feels low, both may feel emotionally drained together.',
          hi: 'मूड का असर—जब एक उदास हो, तो दूसरा भी तुरंत भारी मन महसूस कर सकता है।',
        },
      ],
      advice: [
        {
          en: 'Take turns being the calmer voice—one pauses while the other speaks freely.',
          hi: 'बारी-बारी से शांत रहें—जब एक अपनी बात कह रहा हो, दूसरा ध्यान से सुने।',
        },
        {
          en: 'Verify Moon sign, Venus placement, and current Mahadasha to see how this mirror energy plays out long-term.',
          hi: 'यह समान ऊर्जा लंबे समय में कैसी रहेगी, यह जानने के लिए चंद्र राशि, शुक्र और वर्तमान दशा जाँचें।',
        },
      ],
    };
  }

  return {
    tierTitle: {
      en: `Growth & Balance Pairing (${numA} & ${numB})`,
      hi: `संतुलन व विकास युग्म (${numA} व ${numB})`,
    },
    summary: {
      en: 'Different ruling numbers mean you see life from distinct angles. This creates strong curiosity and growth, as long as patience replaces the urge to control the other person’s pace.',
      hi: 'अलग मूलांक का अर्थ है कि आप दोनों जीवन को अलग नज़रिए से देखते हैं। यदि नियंत्रण की जगह धैर्य और सम्मान हो, तो यह रिश्ता बहुत संतुलित व परिपक्व बनता है।',
    },
    positives: [
      {
        en: 'Complementary skills—one partner’s strength naturally balances the other’s weak spot.',
        hi: 'पूरक क्षमताएँ—एक की ताकत दूसरे की कमी को संतुलित करती है।',
      },
      {
        en: 'Fresh perspective—the relationship never feels boring or predictable.',
        hi: 'नया दृष्टिकोण—रिश्ते में हमेशा कुछ नया सीखने और समझने का अवसर रहता है।',
      },
      {
        en: 'Deep maturity over time when both learn to celebrate differences.',
        hi: 'अंतर का सम्मान करने पर समय के साथ रिश्ते में गहरी परिपक्वता आती है।',
      },
    ],
    challenges: [
      {
        en: 'Different emotional speeds—one opens up quickly while the other takes time to trust.',
        hi: 'भावनात्मक गति में अंतर—एक जल्दी खुलता है, दूसरे को भरोसा करने में समय लगता है।',
      },
      {
        en: 'Misunderstandings around freedom vs. reassurance can spark repeated debates.',
        hi: 'स्वतंत्रता और भावनात्मक सुरक्षा के संतुलन को लेकर बार-बार बहस हो सकती है।',
      },
      {
        en: 'Practical priorities (career, money, family duties) may occasionally pull in opposite directions.',
        hi: 'व्यावहारिक प्राथमिकताएँ (करियर, धन, परिवार) कभी-कभी अलग दिशा में खींच सकती हैं।',
      },
    ],
    advice: [
      {
        en: 'Focus on "understanding before fixing"—ask what your partner actually needs in that moment.',
        hi: 'तुरंत समाधान देने के बजाय पहले यह पूछें कि उस पल साथी को आपसे वास्तव में क्या चाहिए।',
      },
      {
        en: 'A real D1/D9 Kundli & Dasha check gives accurate timing and remedies beyond numerology alone.',
        hi: 'सटीक समय और समाधान के लिए अंकज्योतिष के साथ वास्तविक D1/D9 कुंडली और दशा का विश्लेषण कराएँ।',
      },
    ],
  };
}

export function getKundliSummaryInsights(result: KundliResult): {
  positives: BilingualText[];
  challenges: BilingualText[];
  advice: BilingualText[];
} {
  const lagnaEn = result.lagna.rashi.en;
  const lagnaHi = result.lagna.rashi.hi;
  const moonEn = result.rashi.en;
  const moonHi = result.rashi.hi;
  const nakEn = result.moonNakshatra.nakshatra.en;
  const nakHi = result.moonNakshatra.nakshatra.hi;

  const activeMaha = result.currentMahadasha;
  const mahaLabelEn = activeMaha ? PLANET_META[activeMaha.planet].en : 'your current';
  const mahaLabelHi = activeMaha ? PLANET_META[activeMaha.planet].hi : 'वर्तमान';

  return {
    positives: [
      {
        en: `${lagnaEn} Lagna gives distinct life direction, resilience, and personal presence when aligned with calm planning.`,
        hi: `${lagnaHi} लग्न आपको स्पष्ट जीवन दिशा, आत्मबल और कठिन परिस्थितियों से उबरने की शक्ति प्रदान करता है।`,
      },
      {
        en: `${moonEn} Moon (${nakEn} Nakshatra) shapes deep intuition—trusting your calm inner voice brings wiser emotional choices.`,
        hi: `${moonHi} राशि (${nakHi} नक्षत्र) आपकी गहरी अंतर्ज्ञान शक्ति को दर्शाती है—शांत मन से लिए गए निर्णय अधिक शुभ होते हैं।`,
      },
      {
        en: `Your D9 (Navamsha) chart adds maturity and clarity around long-term partnership, dharma, and inner stability.`,
        hi: `आपकी नवांश (D9) कुंडली विवाह, जीवनसाथी के स्वभाव और आंतरिक स्थिरता की गहराई को स्पष्ट करती है।`,
      },
    ],
    challenges: [
      {
        en: `During sensitive phases of ${mahaLabelEn} Mahadasha, overthinking or impatience can temporarily cloud judgment.`,
        hi: `${mahaLabelHi} महादशा के संवेदनशील समय में अधिक सोचना या जल्दबाज़ी सही निर्णय को प्रभावित कर सकती है।`,
      },
      {
        en: `Emotional fatigue may appear when you carry others’ expectations without setting clear, kind boundaries.`,
        hi: 'बिना स्पष्ट सीमा बनाए दूसरों की उम्मीदों का बोझ उठाने से मानसिक थकान हो सकती है।',
      },
      {
        en: `Avoid making major marriage or career shifts purely out of pressure, fear, or short-term planetary transits.`,
        hi: 'केवल दबाव, भय या अस्थायी गोचर को देखकर विवाह या करियर से जुड़े बड़े निर्णय न लें।',
      },
    ],
    advice: [
      {
        en: 'Always read planetary placements alongside exact Mahadasha/Antardasha timing and D9 strength—never one single label alone.',
        hi: 'किसी भी योग या दोष को अकेले न देखें—हमेशा महादशा/अंतर्दशा समय और नवांश (D9) शक्ति के साथ समझें।',
      },
      {
        en: 'For exact marriage timing, breakup clarity, career path, or abroad yogas, book a private 1-on-1 reading with Astro Aaradhya.',
        hi: 'विवाह समय, संबंध स्पष्टता, करियर दिशा या विदेश योग की सटीक जानकारी के लिए एस्ट्रो आराध्या से गोपनीय परामर्श लें।',
      },
    ],
  };
}
