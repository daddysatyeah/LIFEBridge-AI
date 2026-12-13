const notices = {
  format: ['Use a supported JPEG, PNG, WebP, WAV, MP3, WebM, OGG or M4A file.', 'समर्थित JPEG, PNG, WebP, WAV, MP3, WebM, OGG या M4A फ़ाइल इस्तेमाल करें।'],
  size: ['This file is over 2 MB.', 'यह फ़ाइल 2 MB से बड़ी है।'],
  dimensions: ['Choose a smaller image in a supported format.', 'समर्थित प्रारूप में छोटी तस्वीर चुनें।'],
  total: ['The combined attachments exceed 2.8 MB.', 'जोड़ी गई सभी फ़ाइलें 2.8 MB से ज़्यादा हैं।'],
  count: ['You can add up to four files. Remove one to add another.', 'चार फ़ाइलें जोड़ सकते हैं। नई फ़ाइल के लिए एक हटाएँ।'],
  duration: ['Choose playable audio no longer than 60 seconds.', '60 सेकंड तक का चलने योग्य ऑडियो चुनें।'],
  audio: ['This audio could not be read. Try a shorter export.', 'यह ऑडियो पढ़ा नहीं जा सका। छोटी फ़ाइल आज़माएँ।'],
  unsupported: ['Recording is unavailable here. Add an audio file or write a note.', 'यहाँ रिकॉर्डिंग उपलब्ध नहीं है। ऑडियो फ़ाइल या लिखित नोट जोड़ें।'],
  permission: ['Microphone access was unavailable. Check permission or attach an audio file.', 'माइक उपलब्ध नहीं था। अनुमति जाँचें या ऑडियो फ़ाइल जोड़ें।'],
  recording: ['The recording could not be saved. Try again or add an audio file.', 'रिकॉर्डिंग सहेजी नहीं जा सकी। फिर कोशिश करें या ऑडियो फ़ाइल जोड़ें।'],
  location: ['Device position was unavailable. You can type the incident location.', 'डिवाइस का स्थान उपलब्ध नहीं था। आप घटना का स्थान लिख सकते हैं।'],
  disabled: ['Gemini evaluation is unavailable. Your evidence is intact. You can build a plan with local guidance.', 'Gemini मूल्यांकन उपलब्ध नहीं है। आपका साक्ष्य मौजूद है। स्थानीय मार्गदर्शन से योजना बना सकते हैं।'],
  quota: ['Gemini is busy or has reached its quota. Retry later or use local guidance.', 'Gemini व्यस्त है या उसकी सीमा पूरी हो गई है। बाद में पुनः प्रयास करें या स्थानीय मार्गदर्शन लें।'],
  timeout: ['Analysis timed out. Your evidence is intact. Retry or use local guidance.', 'विश्लेषण का समय समाप्त हुआ। आपका साक्ष्य मौजूद है। फिर कोशिश करें या स्थानीय मार्गदर्शन लें।'],
  network: ['Gemini could not be reached. Retry when online or use local guidance.', 'Gemini से संपर्क नहीं हुआ। ऑनलाइन होने पर फिर कोशिश करें या स्थानीय मार्गदर्शन लें।'],
  cancelled: ['Analysis cancelled. Your evidence is still in this tab.', 'विश्लेषण रद्द हुआ। आपका साक्ष्य इस टैब में है।'],
  'invalid-response': ['The analysis did not pass validation. Retry or use local guidance.', 'विश्लेषण सत्यापन में सफल नहीं हुआ। फिर कोशिश करें या स्थानीय मार्गदर्शन लें।'],
  'too-large': ['This request is too large. Remove or replace an attachment.', 'यह अनुरोध बहुत बड़ा है। कोई फ़ाइल हटाएँ या बदलें।'],
  'invalid-media': ['An attachment could not be validated. Remove or replace it.', 'किसी फ़ाइल का सत्यापन नहीं हो सका। उसे हटाएँ या बदलें।'],
  'analysis-failed': ['Analysis was unavailable. Retry or build a plan with local guidance.', 'विश्लेषण उपलब्ध नहीं था। फिर कोशिश करें या स्थानीय मार्गदर्शन से योजना बनाएँ।'],
} as const

export type ReportNotice = keyof typeof notices

export function isReportNotice(value: unknown): value is ReportNotice {
  return typeof value === 'string' && Object.hasOwn(notices, value)
}

export function noticeText(notice: ReportNotice): readonly [string, string] {
  return notices[notice]
}
