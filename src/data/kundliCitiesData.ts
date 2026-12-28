export interface KundliCityRecord {
  id: string;
  city: string;
  cityHi: string;
  state: string;
  stateHi: string;
  country: string;
  countryHi: string;
  countryCode: string;
  lat: number;
  lon: number;
  timezone: string;
}

export const KUNDLI_TIMEZONE_OPTIONS: readonly { value: string; label: string }[] = [
  { value: 'Asia/Kolkata', label: 'India — IST (Asia/Kolkata, UTC+5:30)' },
  { value: 'Asia/Kathmandu', label: 'Nepal — NPT (Asia/Kathmandu, UTC+5:45)' },
  { value: 'Asia/Dubai', label: 'UAE — GST (Asia/Dubai, UTC+4:00)' },
  { value: 'Asia/Riyadh', label: 'Saudi Arabia — AST (Asia/Riyadh, UTC+3:00)' },
  { value: 'Asia/Qatar', label: 'Qatar — AST (Asia/Qatar, UTC+3:00)' },
  { value: 'Asia/Muscat', label: 'Oman — GST (Asia/Muscat, UTC+4:00)' },
  { value: 'Asia/Kuwait', label: 'Kuwait — AST (Asia/Kuwait, UTC+3:00)' },
  { value: 'Asia/Bahrain', label: 'Bahrain — AST (Asia/Bahrain, UTC+3:00)' },
  { value: 'Asia/Singapore', label: 'Singapore — SGT (Asia/Singapore, UTC+8:00)' },
  { value: 'Asia/Kuala_Lumpur', label: 'Malaysia — MYT (Asia/Kuala_Lumpur, UTC+8:00)' },
  { value: 'Asia/Hong_Kong', label: 'Hong Kong — HKT (Asia/Hong_Kong, UTC+8:00)' },
  { value: 'Asia/Tokyo', label: 'Japan — JST (Asia/Tokyo, UTC+9:00)' },
  { value: 'Asia/Bangkok', label: 'Thailand — ICT (Asia/Bangkok, UTC+7:00)' },
  { value: 'Europe/London', label: 'United Kingdom — GMT/BST (Europe/London)' },
  { value: 'Europe/Dublin', label: 'Ireland — GMT/IST (Europe/Dublin)' },
  { value: 'Europe/Berlin', label: 'Germany — CET/CEST (Europe/Berlin)' },
  { value: 'Europe/Amsterdam', label: 'Netherlands — CET/CEST (Europe/Amsterdam)' },
  { value: 'Europe/Zurich', label: 'Switzerland — CET/CEST (Europe/Zurich)' },
  { value: 'Europe/Paris', label: 'France — CET/CEST (Europe/Paris)' },
  { value: 'Europe/Stockholm', label: 'Sweden — CET/CEST (Europe/Stockholm)' },
  { value: 'America/New_York', label: 'USA/Canada Eastern — EST/EDT (America/New_York)' },
  { value: 'America/Toronto', label: 'Canada Eastern — EST/EDT (America/Toronto)' },
  { value: 'America/Chicago', label: 'USA/Canada Central — CST/CDT (America/Chicago)' },
  { value: 'America/Denver', label: 'USA/Canada Mountain — MST/MDT (America/Denver)' },
  { value: 'America/Los_Angeles', label: 'USA Pacific — PST/PDT (America/Los_Angeles)' },
  { value: 'America/Vancouver', label: 'Canada Pacific — PST/PDT (America/Vancouver)' },
  { value: 'America/Edmonton', label: 'Canada Mountain — MST/MDT (America/Edmonton)' },
  { value: 'Australia/Sydney', label: 'Australia — AEST/AEDT (Australia/Sydney)' },
  { value: 'Australia/Melbourne', label: 'Australia — AEST/AEDT (Australia/Melbourne)' },
  { value: 'Australia/Brisbane', label: 'Australia — AEST (Australia/Brisbane)' },
  { value: 'Australia/Perth', label: 'Australia — AWST (Australia/Perth)' },
  { value: 'Australia/Adelaide', label: 'Australia — ACST/ACDT (Australia/Adelaide)' },
  { value: 'Pacific/Auckland', label: 'New Zealand — NZST/NZDT (Pacific/Auckland)' },
  { value: 'Pacific/Fiji', label: 'Fiji — FJT (Pacific/Fiji)' },
  { value: 'Indian/Mauritius', label: 'Mauritius — MUT (Indian/Mauritius)' },
  { value: 'Africa/Johannesburg', label: 'South Africa — SAST (Africa/Johannesburg)' },
  { value: 'Africa/Nairobi', label: 'Kenya — EAT (Africa/Nairobi)' },
  { value: 'UTC', label: 'UTC / Coordinated Universal Time' },
];

type RawCity = [
  city: string,
  cityHi: string,
  state: string,
  stateHi: string,
  country: string,
  countryHi: string,
  countryCode: string,
  lat: number,
  lon: number,
  timezone: string,
];

const RAW_CITIES: readonly RawCity[] = [
  // India — Major cities & states (Asia/Kolkata)
  ['Haridwar', 'हरिद्वार', 'Uttarakhand', 'उत्तराखंड', 'India', 'भारत', 'IN', 29.9457, 78.1642, 'Asia/Kolkata'],
  ['Dehradun', 'देहरादून', 'Uttarakhand', 'उत्तराखंड', 'India', 'भारत', 'IN', 30.3165, 78.0322, 'Asia/Kolkata'],
  ['Rishikesh', 'ऋषिकेश', 'Uttarakhand', 'उत्तराखंड', 'India', 'भारत', 'IN', 30.0869, 78.2676, 'Asia/Kolkata'],
  ['Roorkee', 'रुड़की', 'Uttarakhand', 'उत्तराखंड', 'India', 'भारत', 'IN', 29.8543, 77.888, 'Asia/Kolkata'],
  ['Haldwani', 'हल्द्वानी', 'Uttarakhand', 'उत्तराखंड', 'India', 'भारत', 'IN', 29.2183, 79.513, 'Asia/Kolkata'],
  ['Nainital', 'नैनीताल', 'Uttarakhand', 'उत्तराखंड', 'India', 'भारत', 'IN', 29.3919, 79.4542, 'Asia/Kolkata'],
  ['New Delhi', 'नई दिल्ली', 'Delhi', 'दिल्ली', 'India', 'भारत', 'IN', 28.6139, 77.209, 'Asia/Kolkata'],
  ['Delhi', 'दिल्ली', 'Delhi', 'दिल्ली', 'India', 'भारत', 'IN', 28.7041, 77.1025, 'Asia/Kolkata'],
  ['Noida', 'नोएडा', 'Uttar Pradesh', 'उत्तर प्रदेश', 'India', 'भारत', 'IN', 28.5355, 77.391, 'Asia/Kolkata'],
  ['Ghaziabad', 'गाज़ियाबाद', 'Uttar Pradesh', 'उत्तर प्रदेश', 'India', 'भारत', 'IN', 28.6692, 77.4538, 'Asia/Kolkata'],
  ['Gurugram', 'गुरुग्राम', 'Haryana', 'हरियाणा', 'India', 'भारत', 'IN', 28.4595, 77.0266, 'Asia/Kolkata'],
  ['Faridabad', 'फ़रीदाबाद', 'Haryana', 'हरियाणा', 'India', 'भारत', 'IN', 28.4089, 77.3178, 'Asia/Kolkata'],
  ['Karnal', 'करनाल', 'Haryana', 'हरियाणा', 'India', 'भारत', 'IN', 29.6857, 76.9905, 'Asia/Kolkata'],
  ['Panipat', 'पानीपत', 'Haryana', 'हरियाणा', 'India', 'भारत', 'IN', 29.3909, 76.9635, 'Asia/Kolkata'],
  ['Ambala', 'अंबाला', 'Haryana', 'हरियाणा', 'India', 'भारत', 'IN', 30.3782, 76.7767, 'Asia/Kolkata'],
  ['Rohtak', 'रोहतक', 'Haryana', 'हरियाणा', 'India', 'भारत', 'IN', 28.8955, 76.6066, 'Asia/Kolkata'],
  ['Hisar', 'हिसार', 'Haryana', 'हरियाणा', 'India', 'भारत', 'IN', 29.1492, 75.7217, 'Asia/Kolkata'],
  ['Mumbai', 'मुंबई', 'Maharashtra', 'महाराष्ट्र', 'India', 'भारत', 'IN', 19.076, 72.8777, 'Asia/Kolkata'],
  ['Navi Mumbai', 'नवी मुंबई', 'Maharashtra', 'महाराष्ट्र', 'India', 'भारत', 'IN', 19.033, 73.0297, 'Asia/Kolkata'],
  ['Thane', 'ठाणे', 'Maharashtra', 'महाराष्ट्र', 'India', 'भारत', 'IN', 19.2183, 72.9781, 'Asia/Kolkata'],
  ['Pune', 'पुणे', 'Maharashtra', 'महाराष्ट्र', 'India', 'भारत', 'IN', 18.5204, 73.8567, 'Asia/Kolkata'],
  ['Nagpur', 'नागपुर', 'Maharashtra', 'महाराष्ट्र', 'India', 'भारत', 'IN', 21.1458, 79.0882, 'Asia/Kolkata'],
  ['Nashik', 'नासिक', 'Maharashtra', 'महाराष्ट्र', 'India', 'भारत', 'IN', 19.9975, 73.7898, 'Asia/Kolkata'],
  ['Chhatrapati Sambhajinagar', 'छत्रपति संभाजीनगर', 'Maharashtra', 'महाराष्ट्र', 'India', 'भारत', 'IN', 19.8762, 75.3433, 'Asia/Kolkata'],
  ['Kolhapur', 'कोल्हापुर', 'Maharashtra', 'महाराष्ट्र', 'India', 'भारत', 'IN', 16.705, 74.2433, 'Asia/Kolkata'],
  ['Bengaluru', 'बेंगलुरु', 'Karnataka', 'कर्नाटक', 'India', 'भारत', 'IN', 12.9716, 77.5946, 'Asia/Kolkata'],
  ['Mysuru', 'मैसूरु', 'Karnataka', 'कर्नाटक', 'India', 'भारत', 'IN', 12.2958, 76.6394, 'Asia/Kolkata'],
  ['Mangaluru', 'मंगलुरु', 'Karnataka', 'कर्नाटक', 'India', 'भारत', 'IN', 12.9141, 74.856, 'Asia/Kolkata'],
  ['Hubballi', 'हुब्बल्ली', 'Karnataka', 'कर्नाटक', 'India', 'भारत', 'IN', 15.3647, 75.124, 'Asia/Kolkata'],
  ['Jaipur', 'जयपुर', 'Rajasthan', 'राजस्थान', 'India', 'भारत', 'IN', 26.9124, 75.7873, 'Asia/Kolkata'],
  ['Jodhpur', 'जोधपुर', 'Rajasthan', 'राजस्थान', 'India', 'भारत', 'IN', 26.2389, 73.0243, 'Asia/Kolkata'],
  ['Udaipur', 'उदयपुर', 'Rajasthan', 'राजस्थान', 'India', 'भारत', 'IN', 24.5854, 73.7125, 'Asia/Kolkata'],
  ['Kota', 'कोटा', 'Rajasthan', 'राजस्थान', 'India', 'भारत', 'IN', 25.2138, 75.8648, 'Asia/Kolkata'],
  ['Ajmer', 'अजमेर', 'Rajasthan', 'राजस्थान', 'India', 'भारत', 'IN', 26.4499, 74.6399, 'Asia/Kolkata'],
  ['Bikaner', 'बीकानेर', 'Rajasthan', 'राजस्थान', 'India', 'भारत', 'IN', 28.0229, 73.3119, 'Asia/Kolkata'],
  ['Alwar', 'अलवर', 'Rajasthan', 'राजस्थान', 'India', 'भारत', 'IN', 27.553, 76.6346, 'Asia/Kolkata'],
  ['Lucknow', 'लखनऊ', 'Uttar Pradesh', 'उत्तर प्रदेश', 'India', 'भारत', 'IN', 26.8467, 80.9462, 'Asia/Kolkata'],
  ['Varanasi', 'वाराणसी', 'Uttar Pradesh', 'उत्तर प्रदेश', 'India', 'भारत', 'IN', 25.3176, 82.9739, 'Asia/Kolkata'],
  ['Kanpur', 'कानपुर', 'Uttar Pradesh', 'उत्तर प्रदेश', 'India', 'भारत', 'IN', 26.4499, 80.3319, 'Asia/Kolkata'],
  ['Prayagraj', 'प्रयागराज', 'Uttar Pradesh', 'उत्तर प्रदेश', 'India', 'भारत', 'IN', 25.4358, 81.8463, 'Asia/Kolkata'],
  ['Agra', 'आगरा', 'Uttar Pradesh', 'उत्तर प्रदेश', 'India', 'भारत', 'IN', 27.1767, 78.0081, 'Asia/Kolkata'],
  ['Meerut', 'मेरठ', 'Uttar Pradesh', 'उत्तर प्रदेश', 'India', 'भारत', 'IN', 28.9845, 77.7064, 'Asia/Kolkata'],
  ['Bareilly', 'बरेली', 'Uttar Pradesh', 'उत्तर प्रदेश', 'India', 'भारत', 'IN', 28.367, 79.4304, 'Asia/Kolkata'],
  ['Aligarh', 'अलीगढ़', 'Uttar Pradesh', 'उत्तर प्रदेश', 'India', 'भारत', 'IN', 27.8974, 78.088, 'Asia/Kolkata'],
  ['Gorakhpur', 'गोरखपुर', 'Uttar Pradesh', 'उत्तर प्रदेश', 'India', 'भारत', 'IN', 26.7606, 83.3732, 'Asia/Kolkata'],
  ['Mathura', 'मथुरा', 'Uttar Pradesh', 'उत्तर प्रदेश', 'India', 'भारत', 'IN', 27.4924, 77.6737, 'Asia/Kolkata'],
  ['Vrindavan', 'वृंदावन', 'Uttar Pradesh', 'उत्तर प्रदेश', 'India', 'भारत', 'IN', 27.5806, 77.7006, 'Asia/Kolkata'],
  ['Ayodhya', 'अयोध्या', 'Uttar Pradesh', 'उत्तर प्रदेश', 'India', 'भारत', 'IN', 26.7922, 82.1998, 'Asia/Kolkata'],
  ['Moradabad', 'मुरादाबाद', 'Uttar Pradesh', 'उत्तर प्रदेश', 'India', 'भारत', 'IN', 28.8386, 78.7733, 'Asia/Kolkata'],
  ['Saharanpur', 'सहारनपुर', 'Uttar Pradesh', 'उत्तर प्रदेश', 'India', 'भारत', 'IN', 29.968, 77.5552, 'Asia/Kolkata'],
  ['Jhansi', 'झाँसी', 'Uttar Pradesh', 'उत्तर प्रदेश', 'India', 'भारत', 'IN', 25.4484, 78.5685, 'Asia/Kolkata'],
  ['Chandigarh', 'चंडीगढ़', 'Chandigarh', 'चंडीगढ़', 'India', 'भारत', 'IN', 30.7333, 76.7794, 'Asia/Kolkata'],
  ['Amritsar', 'अमृतसर', 'Punjab', 'पंजाब', 'India', 'भारत', 'IN', 31.634, 74.8723, 'Asia/Kolkata'],
  ['Ludhiana', 'लुधियाना', 'Punjab', 'पंजाब', 'India', 'भारत', 'IN', 30.901, 75.8573, 'Asia/Kolkata'],
  ['Jalandhar', 'जालंधर', 'Punjab', 'पंजाब', 'India', 'भारत', 'IN', 31.326, 75.5762, 'Asia/Kolkata'],
  ['Patiala', 'पटियाला', 'Punjab', 'पंजाब', 'India', 'भारत', 'IN', 30.3398, 76.3869, 'Asia/Kolkata'],
  ['Bathinda', 'बठिंडा', 'Punjab', 'पंजाब', 'India', 'भारत', 'IN', 30.211, 74.9455, 'Asia/Kolkata'],
  ['Mohali', 'मोहाली', 'Punjab', 'पंजाब', 'India', 'भारत', 'IN', 30.7046, 76.7179, 'Asia/Kolkata'],
  ['Ahmedabad', 'अहमदाबाद', 'Gujarat', 'गुजरात', 'India', 'भारत', 'IN', 23.0225, 72.5714, 'Asia/Kolkata'],
  ['Surat', 'सूरत', 'Gujarat', 'गुजरात', 'India', 'भारत', 'IN', 21.1702, 72.8311, 'Asia/Kolkata'],
  ['Vadodara', 'वडोदरा', 'Gujarat', 'गुजरात', 'India', 'भारत', 'IN', 22.3072, 73.1812, 'Asia/Kolkata'],
  ['Rajkot', 'राजकोट', 'Gujarat', 'गुजरात', 'India', 'भारत', 'IN', 22.3039, 70.8022, 'Asia/Kolkata'],
  ['Gandhinagar', 'गांधीनगर', 'Gujarat', 'गुजरात', 'India', 'भारत', 'IN', 23.2156, 72.6369, 'Asia/Kolkata'],
  ['Bhavnagar', 'भावनगर', 'Gujarat', 'गुजरात', 'India', 'भारत', 'IN', 21.7645, 72.1519, 'Asia/Kolkata'],
  ['Jamnagar', 'जामनगर', 'Gujarat', 'गुजरात', 'India', 'भारत', 'IN', 22.4707, 70.0577, 'Asia/Kolkata'],
  ['Indore', 'इंदौर', 'Madhya Pradesh', 'मध्य प्रदेश', 'India', 'भारत', 'IN', 22.7196, 75.8577, 'Asia/Kolkata'],
  ['Bhopal', 'भोपाल', 'Madhya Pradesh', 'मध्य प्रदेश', 'India', 'भारत', 'IN', 23.2599, 77.4126, 'Asia/Kolkata'],
  ['Ujjain', 'उज्जैन', 'Madhya Pradesh', 'मध्य प्रदेश', 'India', 'भारत', 'IN', 23.1765, 75.7885, 'Asia/Kolkata'],
  ['Gwalior', 'ग्वालियर', 'Madhya Pradesh', 'मध्य प्रदेश', 'India', 'भारत', 'IN', 26.2183, 78.1828, 'Asia/Kolkata'],
  ['Jabalpur', 'जबलपुर', 'Madhya Pradesh', 'मध्य प्रदेश', 'India', 'भारत', 'IN', 23.1815, 79.9864, 'Asia/Kolkata'],
  ['Raipur', 'रायपुर', 'Chhattisgarh', 'छत्तीसगढ़', 'India', 'भारत', 'IN', 21.2514, 81.6296, 'Asia/Kolkata'],
  ['Bilaspur', 'बिलासपुर', 'Chhattisgarh', 'छत्तीसगढ़', 'India', 'भारत', 'IN', 22.0797, 82.1409, 'Asia/Kolkata'],
  ['Hyderabad', 'हैदराबाद', 'Telangana', 'तेलंगाना', 'India', 'भारत', 'IN', 17.385, 78.4867, 'Asia/Kolkata'],
  ['Warangal', 'वारंगल', 'Telangana', 'तेलंगाना', 'India', 'भारत', 'IN', 17.9689, 79.5941, 'Asia/Kolkata'],
  ['Visakhapatnam', 'विशाखापत्तनम', 'Andhra Pradesh', 'आंध्र प्रदेश', 'India', 'भारत', 'IN', 17.6868, 83.2185, 'Asia/Kolkata'],
  ['Vijayawada', 'विजयवाड़ा', 'Andhra Pradesh', 'आंध्र प्रदेश', 'India', 'भारत', 'IN', 16.5062, 80.648, 'Asia/Kolkata'],
  ['Tirupati', 'तिरुपति', 'Andhra Pradesh', 'आंध्र प्रदेश', 'India', 'भारत', 'IN', 13.6288, 79.4192, 'Asia/Kolkata'],
  ['Kolkata', 'कोलकाता', 'West Bengal', 'पश्चिम बंगाल', 'India', 'भारत', 'IN', 22.5726, 88.3639, 'Asia/Kolkata'],
  ['Siliguri', 'सिलीगुड़ी', 'West Bengal', 'पश्चिम बंगाल', 'India', 'भारत', 'IN', 26.7271, 88.3953, 'Asia/Kolkata'],
  ['Howrah', 'हावड़ा', 'West Bengal', 'पश्चिम बंगाल', 'India', 'भारत', 'IN', 22.5958, 88.2636, 'Asia/Kolkata'],
  ['Durgapur', 'दुर्गापुर', 'West Bengal', 'पश्चिम बंगाल', 'India', 'भारत', 'IN', 23.5204, 87.3119, 'Asia/Kolkata'],
  ['Patna', 'पटना', 'Bihar', 'बिहार', 'India', 'भारत', 'IN', 25.5941, 85.1376, 'Asia/Kolkata'],
  ['Gaya', 'गया', 'Bihar', 'बिहार', 'India', 'भारत', 'IN', 24.7914, 85.0002, 'Asia/Kolkata'],
  ['Muzaffarpur', 'मुज़फ्फ़रपुर', 'Bihar', 'बिहार', 'India', 'भारत', 'IN', 26.1209, 85.3647, 'Asia/Kolkata'],
  ['Bhagalpur', 'भागलपुर', 'Bihar', 'बिहार', 'India', 'भारत', 'IN', 25.2425, 86.9842, 'Asia/Kolkata'],
  ['Ranchi', 'रांची', 'Jharkhand', 'झारखंड', 'India', 'भारत', 'IN', 23.3441, 85.3096, 'Asia/Kolkata'],
  ['Jamshedpur', 'जमशेदपुर', 'Jharkhand', 'झारखंड', 'India', 'भारत', 'IN', 22.8046, 86.2029, 'Asia/Kolkata'],
  ['Dhanbad', 'धनबाद', 'Jharkhand', 'झारखंड', 'India', 'भारत', 'IN', 23.7957, 86.4304, 'Asia/Kolkata'],
  ['Bhubaneswar', 'भुवनेश्वर', 'Odisha', 'ओडिशा', 'India', 'भारत', 'IN', 20.2961, 85.8245, 'Asia/Kolkata'],
  ['Cuttack', 'कटक', 'Odisha', 'ओडिशा', 'India', 'भारत', 'IN', 20.4625, 85.883, 'Asia/Kolkata'],
  ['Puri', 'पुरी', 'Odisha', 'ओडिशा', 'India', 'भारत', 'IN', 19.8135, 85.8312, 'Asia/Kolkata'],
  ['Chennai', 'चेन्नई', 'Tamil Nadu', 'तमिलनाडु', 'India', 'भारत', 'IN', 13.0827, 80.2707, 'Asia/Kolkata'],
  ['Coimbatore', 'कोयंबटूर', 'Tamil Nadu', 'तमिलनाडु', 'India', 'भारत', 'IN', 11.0168, 76.9558, 'Asia/Kolkata'],
  ['Madurai', 'मदुरै', 'Tamil Nadu', 'तमिलनाडु', 'India', 'भारत', 'IN', 9.9252, 78.1198, 'Asia/Kolkata'],
  ['Tiruchirappalli', 'तिरुचिरापल्ली', 'Tamil Nadu', 'तमिलनाडु', 'India', 'भारत', 'IN', 10.7905, 78.7047, 'Asia/Kolkata'],
  ['Kochi', 'कोच्चि', 'Kerala', 'केरल', 'India', 'भारत', 'IN', 9.9312, 76.2673, 'Asia/Kolkata'],
  ['Thiruvananthapuram', 'तिरुवनंतपुरम', 'Kerala', 'केरल', 'India', 'भारत', 'IN', 8.5241, 76.9366, 'Asia/Kolkata'],
  ['Kozhikode', 'कोझिकोड', 'Kerala', 'केरल', 'India', 'भारत', 'IN', 11.2588, 75.7804, 'Asia/Kolkata'],
  ['Thrissur', 'त्रिशूर', 'Kerala', 'केरल', 'India', 'भारत', 'IN', 10.5276, 76.2144, 'Asia/Kolkata'],
  ['Shimla', 'शिमला', 'Himachal Pradesh', 'हिमाचल प्रदेश', 'India', 'भारत', 'IN', 31.1048, 77.1734, 'Asia/Kolkata'],
  ['Dharamshala', 'धर्मशाला', 'Himachal Pradesh', 'हिमाचल प्रदेश', 'India', 'भारत', 'IN', 32.219, 76.3234, 'Asia/Kolkata'],
  ['Manali', 'मनाली', 'Himachal Pradesh', 'हिमाचल प्रदेश', 'India', 'भारत', 'IN', 32.2432, 77.1892, 'Asia/Kolkata'],
  ['Jammu', 'जम्मू', 'Jammu & Kashmir', 'जम्मू और कश्मीर', 'India', 'भारत', 'IN', 32.7266, 74.857, 'Asia/Kolkata'],
  ['Srinagar', 'श्रीनगर', 'Jammu & Kashmir', 'जम्मू और कश्मीर', 'India', 'भारत', 'IN', 34.0837, 74.7973, 'Asia/Kolkata'],
  ['Guwahati', 'गुवाहाटी', 'Assam', 'असम', 'India', 'भारत', 'IN', 26.1445, 91.7362, 'Asia/Kolkata'],
  ['Shillong', 'शिलांग', 'Meghalaya', 'मेघालय', 'India', 'भारत', 'IN', 25.5788, 91.8933, 'Asia/Kolkata'],
  ['Imphal', 'इंफाल', 'Manipur', 'मणिपुर', 'India', 'भारत', 'IN', 24.817, 93.9368, 'Asia/Kolkata'],
  ['Agartala', 'अगरतला', 'Tripura', 'त्रिपुरा', 'India', 'भारत', 'IN', 23.8315, 91.2868, 'Asia/Kolkata'],
  ['Gangtok', 'गंगटोक', 'Sikkim', 'सिक्किम', 'India', 'भारत', 'IN', 27.3389, 88.6065, 'Asia/Kolkata'],
  ['Panaji', 'पणजी', 'Goa', 'गोवा', 'India', 'भारत', 'IN', 15.4909, 73.8278, 'Asia/Kolkata'],
  ['Puducherry', 'पुदुचेरी', 'Puducherry', 'पुदुचेरी', 'India', 'भारत', 'IN', 11.9416, 79.8083, 'Asia/Kolkata'],
  ['Port Blair', 'पोर्ट ब्लेयर', 'Andaman & Nicobar', 'अंडमान और निकोबार', 'India', 'भारत', 'IN', 11.6234, 92.7265, 'Asia/Kolkata'],

  // Nepal
  ['Kathmandu', 'काठमांडू', 'Bagmati', 'बागमती', 'Nepal', 'नेपाल', 'NP', 27.7172, 85.324, 'Asia/Kathmandu'],
  ['Pokhara', 'पोखरा', 'Gandaki', 'गंडकी', 'Nepal', 'नेपाल', 'NP', 28.2096, 83.9856, 'Asia/Kathmandu'],

  // Canada
  ['Toronto', 'टोरंटो', 'Ontario', 'ओंटारियो', 'Canada', 'कनाडा', 'CA', 43.6532, -79.3832, 'America/Toronto'],
  ['Brampton', 'ब्रैम्पटन', 'Ontario', 'ओंटारियो', 'Canada', 'कनाडा', 'CA', 43.7315, -79.7624, 'America/Toronto'],
  ['Mississauga', 'मिसिसॉगा', 'Ontario', 'ओंटारियो', 'Canada', 'कनाडा', 'CA', 43.589, -79.6441, 'America/Toronto'],
  ['Ottawa', 'ओटावा', 'Ontario', 'ओंटारियो', 'Canada', 'कनाडा', 'CA', 45.4215, -75.6972, 'America/Toronto'],
  ['Montreal', 'मॉन्ट्रियल', 'Quebec', 'क्यूबेक', 'Canada', 'कनाडा', 'CA', 45.5017, -73.5673, 'America/Toronto'],
  ['Vancouver', 'वैंकूवर', 'British Columbia', 'ब्रिटिश कोलंबिया', 'Canada', 'कनाडा', 'CA', 49.2827, -123.1207, 'America/Vancouver'],
  ['Surrey', 'सरे', 'British Columbia', 'ब्रिटिश कोलंबिया', 'Canada', 'कनाडा', 'CA', 49.1913, -122.849, 'America/Vancouver'],
  ['Calgary', 'कैलगरी', 'Alberta', 'अल्बर्टा', 'Canada', 'कनाडा', 'CA', 51.0447, -114.0719, 'America/Edmonton'],
  ['Edmonton', 'एडमंटन', 'Alberta', 'अल्बर्टा', 'Canada', 'कनाडा', 'CA', 53.5461, -113.4938, 'America/Edmonton'],
  ['Winnipeg', 'विनीपेग', 'Manitoba', 'मैनिटोबा', 'Canada', 'कनाडा', 'CA', 49.8951, -97.1384, 'America/Winnipeg'],

  // United States
  ['New York', 'न्यूयॉर्क', 'New York', 'न्यूयॉर्क', 'United States', 'अमेरिका', 'US', 40.7128, -74.006, 'America/New_York'],
  ['Jersey City', 'जर्सी सिटी', 'New Jersey', 'न्यू जर्सी', 'United States', 'अमेरिका', 'US', 40.7178, -74.0431, 'America/New_York'],
  ['Edison', 'एडिसन', 'New Jersey', 'न्यू जर्सी', 'United States', 'अमेरिका', 'US', 40.5187, -74.4121, 'America/New_York'],
  ['Atlanta', 'अटलांटा', 'Georgia', 'जॉर्जिया', 'United States', 'अमेरिका', 'US', 33.749, -84.388, 'America/New_York'],
  ['Boston', 'बोस्टन', 'Massachusetts', 'मैसाचुसेट्स', 'United States', 'अमेरिका', 'US', 42.3601, -71.0589, 'America/New_York'],
  ['Washington DC', 'वॉशिंगटन डीसी', 'District of Columbia', 'डीसी', 'United States', 'अमेरिका', 'US', 38.9072, -77.0369, 'America/New_York'],
  ['Chicago', 'शिकागो', 'Illinois', 'इलिनॉय', 'United States', 'अमेरिका', 'US', 41.8781, -87.6298, 'America/Chicago'],
  ['Dallas', 'डलास', 'Texas', 'टेक्सास', 'United States', 'अमेरिका', 'US', 32.7767, -96.797, 'America/Chicago'],
  ['Houston', 'ह्यूस्टन', 'Texas', 'टेक्सास', 'United States', 'अमेरिका', 'US', 29.7604, -95.3698, 'America/Chicago'],
  ['Austin', 'ऑस्टिन', 'Texas', 'टेक्सास', 'United States', 'अमेरिका', 'US', 30.2672, -97.7431, 'America/Chicago'],
  ['Denver', 'डेनवर', 'Colorado', 'कोलोराडो', 'United States', 'अमेरिका', 'US', 39.7392, -104.9903, 'America/Denver'],
  ['Phoenix', 'फ़ीनिक्स', 'Arizona', 'एरिज़ोना', 'United States', 'अमेरिका', 'US', 33.4484, -112.074, 'America/Phoenix'],
  ['San Jose', 'सैन होज़े', 'California', 'कैलिफ़ोर्निया', 'United States', 'अमेरिका', 'US', 37.3382, -121.8863, 'America/Los_Angeles'],
  ['San Francisco', 'सैन फ़्रांसिस्को', 'California', 'कैलिफ़ोर्निया', 'United States', 'अमेरिका', 'US', 37.7749, -122.4194, 'America/Los_Angeles'],
  ['Los Angeles', 'लॉस एंजिल्स', 'California', 'कैलिफ़ोर्निया', 'United States', 'अमेरिका', 'US', 34.0522, -118.2437, 'America/Los_Angeles'],
  ['Seattle', 'सिएटल', 'Washington', 'वॉशिंगटन', 'United States', 'अमेरिका', 'US', 47.6062, -122.3321, 'America/Los_Angeles'],

  // United Kingdom & Europe
  ['London', 'लंदन', 'England', 'इंग्लैंड', 'United Kingdom', 'यूनाइटेड किंगडम', 'GB', 51.5074, -0.1278, 'Europe/London'],
  ['Birmingham', 'बर्मिंघम', 'England', 'इंग्लैंड', 'United Kingdom', 'यूनाइटेड किंगडम', 'GB', 52.4862, -1.8904, 'Europe/London'],
  ['Manchester', 'मैनचेस्टर', 'England', 'इंग्लैंड', 'United Kingdom', 'यूनाइटेड किंगडम', 'GB', 53.4808, -2.2426, 'Europe/London'],
  ['Leicester', 'लेस्टर', 'England', 'इंग्लैंड', 'United Kingdom', 'यूनाइटेड किंगडम', 'GB', 52.6369, -1.1398, 'Europe/London'],
  ['Glasgow', 'ग्लासगो', 'Scotland', 'स्कॉटलैंड', 'United Kingdom', 'यूनाइटेड किंगडम', 'GB', 55.8642, -4.2518, 'Europe/London'],
  ['Dublin', 'डबलिन', 'Leinster', 'लेन्स्टर', 'Ireland', 'आयरलैंड', 'IE', 53.3498, -6.2603, 'Europe/Dublin'],
  ['Berlin', 'बर्लिन', 'Berlin', 'बर्लिन', 'Germany', 'जर्मनी', 'DE', 52.52, 13.405, 'Europe/Berlin'],
  ['Munich', 'म्यूनिख', 'Bavaria', 'बवेरिया', 'Germany', 'जर्मनी', 'DE', 48.1351, 11.582, 'Europe/Berlin'],
  ['Frankfurt', 'फ़्रैंकफ़र्ट', 'Hesse', 'हेस्से', 'Germany', 'जर्मनी', 'DE', 50.1109, 8.6821, 'Europe/Berlin'],
  ['Amsterdam', 'एम्स्टर्डम', 'North Holland', 'नॉर्थ हॉलैंड', 'Netherlands', 'नीदरलैंड्स', 'NL', 52.3676, 4.9041, 'Europe/Amsterdam'],
  ['Zurich', 'ज़्यूरिख', 'Zurich', 'ज़्यूरिख', 'Switzerland', 'स्विट्ज़रलैंड', 'CH', 47.3769, 8.5417, 'Europe/Zurich'],
  ['Paris', 'पेरिस', 'Île-de-France', 'इल-द-फ़्रांस', 'France', 'फ़्रांस', 'FR', 48.8566, 2.3522, 'Europe/Paris'],
  ['Stockholm', 'स्टॉकहोम', 'Stockholm', 'स्टॉकहोम', 'Sweden', 'स्वीडन', 'SE', 59.3293, 18.0686, 'Europe/Stockholm'],

  // Middle East
  ['Dubai', 'दुबई', 'Dubai', 'दुबई', 'United Arab Emirates', 'संयुक्त अरब अमीरात', 'AE', 25.2048, 55.2708, 'Asia/Dubai'],
  ['Abu Dhabi', 'अबू धाबी', 'Abu Dhabi', 'अबू धाबी', 'United Arab Emirates', 'संयुक्त अरब अमीरात', 'AE', 24.4539, 54.3773, 'Asia/Dubai'],
  ['Sharjah', 'शारजाह', 'Sharjah', 'शारजाह', 'United Arab Emirates', 'संयुक्त अरब अमीरात', 'AE', 25.3463, 55.4209, 'Asia/Dubai'],
  ['Riyadh', 'रियाद', 'Riyadh', 'रियाद', 'Saudi Arabia', 'सऊदी अरब', 'SA', 24.7136, 46.6753, 'Asia/Riyadh'],
  ['Jeddah', 'जेद्दाह', 'Makkah', 'मक्का', 'Saudi Arabia', 'सऊदी अरब', 'SA', 21.4858, 39.1925, 'Asia/Riyadh'],
  ['Doha', 'दोहा', 'Ad Dawhah', 'दोहा', 'Qatar', 'क़तर', 'QA', 25.2854, 51.531, 'Asia/Qatar'],
  ['Muscat', 'मस्कट', 'Muscat', 'मस्कट', 'Oman', 'ओमान', 'OM', 23.588, 58.3829, 'Asia/Muscat'],
  ['Kuwait City', 'कुवैत सिटी', 'Al Asimah', 'अल असीमा', 'Kuwait', 'कुवैत', 'KW', 29.3759, 47.9774, 'Asia/Kuwait'],
  ['Manama', 'मनामा', 'Capital', 'राजधानी', 'Bahrain', 'बहरीन', 'BH', 26.2285, 50.586, 'Asia/Bahrain'],

  // Oceania & Asia-Pacific
  ['Sydney', 'सिडनी', 'New South Wales', 'न्यू साउथ वेल्स', 'Australia', 'ऑस्ट्रेलिया', 'AU', -33.8688, 151.2093, 'Australia/Sydney'],
  ['Melbourne', 'मेलबर्न', 'Victoria', 'विक्टोरिया', 'Australia', 'ऑस्ट्रेलिया', 'AU', -37.8136, 144.9631, 'Australia/Melbourne'],
  ['Brisbane', 'ब्रिस्बेन', 'Queensland', 'क्वींसलैंड', 'Australia', 'ऑस्ट्रेलिया', 'AU', -27.4698, 153.0251, 'Australia/Brisbane'],
  ['Perth', 'पर्थ', 'Western Australia', 'वेस्टर्न ऑस्ट्रेलिया', 'Australia', 'ऑस्ट्रेलिया', 'AU', -31.9505, 115.8605, 'Australia/Perth'],
  ['Adelaide', 'एडिलेड', 'South Australia', 'साउथ ऑस्ट्रेलिया', 'Australia', 'ऑस्ट्रेलिया', 'AU', -34.9285, 138.6007, 'Australia/Adelaide'],
  ['Auckland', 'ऑकलैंड', 'Auckland', 'ऑकलैंड', 'New Zealand', 'न्यूज़ीलैंड', 'NZ', -36.8485, 174.7633, 'Pacific/Auckland'],
  ['Wellington', 'वेलिंगटन', 'Wellington', 'वेलिंगटन', 'New Zealand', 'न्यूज़ीलैंड', 'NZ', -41.2865, 174.7762, 'Pacific/Auckland'],
  ['Singapore', 'सिंगापुर', 'Singapore', 'सिंगापुर', 'Singapore', 'सिंगापुर', 'SG', 1.3521, 103.8198, 'Asia/Singapore'],
  ['Kuala Lumpur', 'कुआलालंपुर', 'Federal Territory', 'कुआलालंपुर', 'Malaysia', 'मलेशिया', 'MY', 3.139, 101.6869, 'Asia/Kuala_Lumpur'],
  ['Hong Kong', 'हांगकांग', 'Hong Kong', 'हांगकांग', 'Hong Kong', 'हांगकांग', 'HK', 22.3193, 114.1694, 'Asia/Hong_Kong'],
  ['Tokyo', 'टोक्यो', 'Tokyo', 'टोक्यो', 'Japan', 'जापान', 'JP', 35.6762, 139.6503, 'Asia/Tokyo'],
  ['Bangkok', 'बैंकॉक', 'Bangkok', 'बैंकॉक', 'Thailand', 'थाईलैंड', 'TH', 13.7563, 100.5018, 'Asia/Bangkok'],
  ['Suva', 'सुवा', 'Central', 'सेंट्रल', 'Fiji', 'फ़िजी', 'FJ', -18.1416, 178.4419, 'Pacific/Fiji'],
  ['Port Louis', 'पोर्ट लुइस', 'Port Louis', 'पोर्ट लुइस', 'Mauritius', 'मॉरीशस', 'MU', -20.1609, 57.5012, 'Indian/Mauritius'],

  // Africa
  ['Johannesburg', 'जोहान्सबर्ग', 'Gauteng', 'गौतेंग', 'South Africa', 'दक्षिण अफ़्रीका', 'ZA', -26.2041, 28.0473, 'Africa/Johannesburg'],
  ['Cape Town', 'केप टाउन', 'Western Cape', 'वेस्टर्न केप', 'South Africa', 'दक्षिण अफ़्रीका', 'ZA', -33.9249, 18.4241, 'Africa/Johannesburg'],
  ['Durban', 'डरबन', 'KwaZulu-Natal', 'क्वाज़ुलु-नटाल', 'South Africa', 'दक्षिण अफ़्रीका', 'ZA', -29.8587, 31.0218, 'Africa/Johannesburg'],
  ['Nairobi', 'नैरोबी', 'Nairobi', 'नैरोबी', 'Kenya', 'केन्या', 'KE', -1.2921, 36.8219, 'Africa/Nairobi'],
];

export const KUNDLI_CITIES: readonly KundliCityRecord[] = RAW_CITIES.map(
  ([city, cityHi, state, stateHi, country, countryHi, countryCode, lat, lon, timezone]) => ({
    id: `${countryCode}-${city.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
    city,
    cityHi,
    state,
    stateHi,
    country,
    countryHi,
    countryCode,
    lat,
    lon,
    timezone,
  })
);

export function searchKundliCities(query: string, limit = 10): KundliCityRecord[] {
  const q = query.trim().toLowerCase();
  if (!q) {
    return KUNDLI_CITIES.slice(0, limit);
  }
  const scored: { city: KundliCityRecord; score: number }[] = [];
  for (const item of KUNDLI_CITIES) {
    const cityL = item.city.toLowerCase();
    const cityHiL = item.cityHi.toLowerCase();
    const stateL = item.state.toLowerCase();
    const stateHiL = item.stateHi.toLowerCase();
    const countryL = item.country.toLowerCase();
    const countryHiL = item.countryHi.toLowerCase();

    let score = 0;
    if (cityL === q || cityHiL === q) score = 100;
    else if (cityL.startsWith(q) || cityHiL.startsWith(q)) score = 80;
    else if (cityL.includes(q) || cityHiL.includes(q)) score = 60;
    else if (stateL.startsWith(q) || stateHiL.startsWith(q)) score = 40;
    else if (countryL.startsWith(q) || countryHiL.startsWith(q)) score = 30;
    else if (stateL.includes(q) || countryL.includes(q)) score = 20;

    if (score > 0) scored.push({ city: item, score });
  }
  scored.sort((a, b) => b.score - a.score || a.city.city.localeCompare(b.city.city));
  return scored.slice(0, limit).map((s) => s.city);
}

/**
 * Returns timezone offset in minutes (UTC + offset = local time, e.g. IST = +330, EST = -300).
 * Uses built-in Intl.DateTimeFormat for historical & DST accuracy with zero external APIs.
 */
export function getTimezoneOffsetMinutes(utcDate: Date, timeZone: string): number {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour12: false,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
  const parts = formatter.formatToParts(utcDate);
  const map: Record<string, number> = {};
  for (const part of parts) {
    if (part.type !== 'literal') {
      map[part.type] = Number(part.value);
    }
  }
  const hour = map.hour === 24 ? 0 : map.hour;
  const asUtc = Date.UTC(map.year, map.month - 1, map.day, hour, map.minute, map.second);
  return Math.round((asUtc - utcDate.getTime()) / 60000);
}

export function formatOffsetLabel(offsetMinutes: number): string {
  const sign = offsetMinutes >= 0 ? '+' : '-';
  const abs = Math.abs(offsetMinutes);
  const hh = String(Math.floor(abs / 60)).padStart(2, '0');
  const mm = String(abs % 60).padStart(2, '0');
  return `UTC${sign}${hh}:${mm}`;
}

export function getTimezoneAbbr(utcDate: Date, timeZone: string): string {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone,
      timeZoneName: 'short',
    }).formatToParts(utcDate);
    return parts.find((p) => p.type === 'timeZoneName')?.value ?? timeZone;
  } catch {
    return timeZone;
  }
}

/**
 * Converts wall-clock date/time in an IANA timezone to the exact UTC Date (DST-safe two-pass).
 */
export function localDateTimeToUtc(
  dateStr: string,
  timeStr: string,
  timeZone: string
): { utcDate: Date; offsetMinutes: number; tzLabel: string } {
  const [y, m, d] = dateStr.split('-').map(Number);
  const [hh, mm, ss = 0] = timeStr.split(':').map(Number);
  if (!y || !m || !d || Number.isNaN(hh) || Number.isNaN(mm)) {
    throw new Error('Invalid date or time format');
  }
  const naiveUtcMs = Date.UTC(y, m - 1, d, hh, mm, ss);
  const safeZone = isValidTimeZone(timeZone) ? timeZone : 'UTC';
  const guessOffset = getTimezoneOffsetMinutes(new Date(naiveUtcMs), safeZone);
  let adjusted = new Date(naiveUtcMs - guessOffset * 60000);
  const refinedOffset = getTimezoneOffsetMinutes(adjusted, safeZone);
  if (refinedOffset !== guessOffset) {
    adjusted = new Date(naiveUtcMs - refinedOffset * 60000);
  }
  const finalOffset = getTimezoneOffsetMinutes(adjusted, safeZone);
  const tzAbbr = getTimezoneAbbr(adjusted, safeZone);
  return {
    utcDate: adjusted,
    offsetMinutes: finalOffset,
    tzLabel: `${tzAbbr} (${formatOffsetLabel(finalOffset)})`,
  };
}

export function isValidTimeZone(tz: string): boolean {
  try {
    Intl.DateTimeFormat(undefined, { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}
