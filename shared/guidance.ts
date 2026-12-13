import type { Category, Localized, ResourceType, Urgency } from './incident'

type Guidance = { label: Localized; actions: [Localized, Localized, Localized]; questions: [Localized, Localized, Localized]; resources: ResourceType[] }
export const guidance: Record<Category, Guidance> = {
  road: {
    label: ['Road accident', 'सड़क दुर्घटना'],
    actions: [
      ['If anyone may be injured or in danger, call 112 from a safe place.', 'अगर कोई घायल या खतरे में है, सुरक्षित स्थान से 112 पर फ़ोन करें।'],
      ['Stay clear of moving traffic and damaged vehicles.', 'चलते यातायात और क्षतिग्रस्त वाहनों से दूर रहें।'],
      ['Give responders the road name, travel direction and nearest landmark.', 'बचावकर्मियों को सड़क का नाम, यात्रा की दिशा और निकटतम पहचान-चिह्न बताएं।'],
    ],
    questions: [['What road and travel direction?', 'कौन-सी सड़क और यात्रा की दिशा क्या है?'], ['How many people may need help?', 'कितने लोगों को मदद चाहिए हो सकती है?'], ['Which lanes are blocked?', 'कौन-सी लेन बंद हैं?']],
    resources: ['emergency', 'highway', 'ambulance'],
  },
  flood: {
    label: ['Flood', 'बाढ़'],
    actions: [
      ['If anyone is trapped or in immediate danger, call 112 from a safe place.', 'अगर कोई फँसा है या तत्काल खतरे में है, सुरक्षित स्थान से 112 पर फ़ोन करें।'],
      ['Stay out of floodwater. Move toward higher ground only along a safe route.', 'बाढ़ के पानी में न उतरें। सुरक्षित रास्ता होने पर ही ऊँची जगह की ओर जाएँ।'],
      ['Tell responders where people are, how many may need help and which approaches are blocked.', 'बचावकर्मियों को लोगों की जगह, अनुमानित संख्या और बंद रास्ते बताएं।'],
    ],
    questions: [['What is the exact landmark and district?', 'सटीक पहचान-चिह्न और ज़िला क्या है?'], ['How many people may be trapped?', 'कितने लोग फँसे हो सकते हैं?'], ['Which approach is clear, if known?', 'यदि पता हो तो कौन-सा रास्ता खुला है?']],
    resources: ['emergency', 'relief', 'shelter'],
  },
  medical: {
    label: ['Medical emergency', 'चिकित्सा आपातस्थिति'],
    actions: [
      ['Call 112 if urgent medical help may be needed. Follow the operator’s instructions.', 'तुरंत चिकित्सा सहायता की आशंका हो तो 112 पर फ़ोन करें। ऑपरेटर के निर्देश मानें।'],
      ['Tell the operator what you saw or heard and when it started.', 'ऑपरेटर को बताएं कि आपने क्या देखा या सुना और यह कब शुरू हुआ।'],
      ['Give the exact location and any access barriers to the responders.', 'बचावकर्मियों को सटीक जगह और पहुँच में रुकावटों की जानकारी दें।'],
    ],
    questions: [['What happened and when?', 'क्या हुआ और कब?'], ['Is the person responding, as reported?', 'रिपोर्ट के अनुसार क्या व्यक्ति प्रतिक्रिया दे रहा है?'], ['How can responders reach the person?', 'बचावकर्मी व्यक्ति तक कैसे पहुँच सकते हैं?']],
    resources: ['emergency', 'ambulance'],
  },
  missing: {
    label: ['Missing person', 'लापता व्यक्ति'],
    actions: [
      ['Report the disappearance to local police promptly. Call 112 for immediate danger.', 'लापता होने की जानकारी तुरंत स्थानीय पुलिस को दें। तत्काल खतरे में 112 पर फ़ोन करें।'],
      ['Share identifying information privately with authorities through an official channel.', 'पहचान की जानकारी अधिकारियों के साथ आधिकारिक माध्यम से निजी तौर पर साझा करें।'],
      ['Keep a private record of the last confirmed sighting and any later reports.', 'आखिरी पुष्टि वाली मुलाकात और बाद की सूचनाओं का निजी रिकॉर्ड रखें।'],
    ],
    questions: [['When and where were they last seen?', 'उन्हें आखिरी बार कब और कहाँ देखा गया?'], ['Who directly witnessed that sighting?', 'उन्हें सीधे किसने देखा था?'], ['Has a police report been made?', 'क्या पुलिस में रिपोर्ट दर्ज हुई है?']],
    resources: ['emergency', 'police', 'child'],
  },
  food: {
    label: ['Food shortage', 'भोजन की कमी'],
    actions: [
      ['If anyone is in immediate medical danger, call 112.', 'अगर किसी को तुरंत चिकित्सा सहायता चाहिए, 112 पर फ़ोन करें।'],
      ['Contact the local food and civil supplies office or an official relief organization.', 'स्थानीय खाद्य और नागरिक आपूर्ति कार्यालय या आधिकारिक राहत संगठन से संपर्क करें।'],
      ['Confirm collection point, hours and eligibility directly before travelling.', 'जाने से पहले वितरण स्थल, समय और पात्रता की सीधे पुष्टि करें।'],
    ],
    questions: [['Which locality needs supplies?', 'किस इलाके में आपूर्ति चाहिए?'], ['How many people need support and by when?', 'कितने लोगों को और कब तक मदद चाहिए?'], ['Can people safely reach a distribution point?', 'क्या लोग वितरण स्थल तक सुरक्षित पहुँच सकते हैं?']],
    resources: ['food', 'relief', 'shelter'],
  },
  safety: {
    label: ['Public safety threat', 'सार्वजनिक सुरक्षा का खतरा'],
    actions: [
      ['Get to a safer place if you can and call 112 in immediate danger.', 'यदि संभव हो तो सुरक्षित स्थान पर जाएँ और तत्काल खतरे में 112 पर फ़ोन करें।'],
      ['Keep your distance and avoid confrontation or recording at personal risk.', 'दूरी बनाए रखें। सामना करने या रिकॉर्डिंग के लिए जोखिम न लें।'],
      ['Give authorities the location and what you personally observed.', 'अधिकारियों को जगह और अपनी प्रत्यक्ष जानकारी बताएं।'],
    ],
    questions: [['Where and when did this happen?', 'यह कहाँ और कब हुआ?'], ['Is the threat ongoing?', 'क्या खतरा अभी भी जारी है?'], ['Which details came from a direct witness?', 'कौन-सी जानकारी प्रत्यक्ष गवाह से मिली है?']],
    resources: ['emergency', 'police'],
  },
  unknown: {
    label: ['Unclear situation', 'अस्पष्ट स्थिति'],
    actions: [
      ['If anyone is in immediate danger, call 112 from a safe place.', 'अगर कोई तत्काल खतरे में है, सुरक्षित स्थान से 112 पर फ़ोन करें।'],
      ['Stay clear of potential hazards and follow instructions from local authorities.', 'संभावित खतरों से दूर रहें और स्थानीय अधिकारियों के निर्देश मानें।'],
      ['Note what happened, when it happened and where help may be needed.', 'क्या हुआ, कब हुआ और कहाँ मदद चाहिए, इसे लिखें।'],
    ],
    questions: [['Where and when did this occur?', 'यह कहाँ और कब हुआ?'], ['Is anyone currently in danger?', 'क्या अभी कोई खतरे में है?'], ['Which details did you observe directly?', 'आपने कौन-सी जानकारी सीधे देखी?']],
    resources: ['emergency'],
  },
}
export const urgencyLabels: Record<Urgency, Localized> = {
  immediate: ['Possible immediate danger', 'तत्काल खतरे की आशंका'],
  prompt: ['Prompt attention may be needed', 'शीघ्र ध्यान देने की आवश्यकता हो सकती है'],
  unclear: ['Urgency unclear', 'तात्कालिकता स्पष्ट नहीं'],
}
