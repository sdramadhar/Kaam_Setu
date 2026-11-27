# Kaam Setu (काम सेतु) — Participant Informed Consent Protocol

**Compliance Standard:** Digital Personal Data Protection Act (DPDP) 2023, ICMR Ethical Guidelines for Human Participant Research  
**Supported Languages:** English, हिन्दी (Hindi), ಕನ್ನಡ (Kannada)  

---

## 1. Consent Philosophy & Core Rights

Participation in the Kaam Setu Community Pilot is **entirely voluntary**. Refusing to participate in research surveys or feedback sessions **does not restrict or degrade access** to ordinary job discovery and marketplace features.

### Core Rights of Every Participant:
1. **Right to Withdraw:** A participant may withdraw their consent at any time via `POST /api/v1/pilot/consent/revoke` or by notifying the field coordinator.
2. **Right to Privacy:** Exact home coordinates are never displayed publicly.
3. **Right to Pseudonymity:** Research exports and academic reports use anonymous IDs (`PARTICIPANT_W01`, `PARTICIPANT_E02`) with all personal telephone numbers and names stripped.
4. **Right to Explanation:** Any automated recommendation (AI match score or route guidance) must provide an understandable plain-language rationale.

---

## 2. Granular Consent Matrix

| Consent Type | Purpose | Mandatory for Pilot? | Retention / Revocation |
| :--- | :--- | :---: | :--- |
| **Account Creation** | Profile creation & phone OTP verification | Yes | Active until account deletion |
| **Worksite Geolocation** | Verify presence at worksite during check-in | Yes (during shift) | Ceases immediately upon check-out |
| **Active Journey Sharing** | Enable employer to see ETA while traveling to site | Optional | Revocable at any moment with 1 tap |
| **Voice Audio Processing** | Transcribe spoken job searches & wage queries | Optional | Audio buffer discarded post-inference |
| **Research Survey & Feedback** | Collect usability ratings and income feedback | Optional | Pseudonymized; exportable |
| **Emergency Contact Alerting** | Notify designated contacts in event of SOS | Optional | Retained until contact removed |

---

## 3. Multilingual Consent Statements (Plain Language)

### English:
> *"I agree to participate in the Kaam Setu usability trial. I understand that my location is shared only during active work journeys and worksite attendance, and never when I am off-duty. I understand that all payment records in this trial are simulated sandbox records and not real banking transactions. I can withdraw at any time."*

### हिन्दी (Hindi):
> *"मैं काम सेतु के उपयोग परीक्षण में भाग लेने के लिए सहमत हूँ। मैं समझता/समझती हूँ कि मेरा स्थान (लोकेशन) केवल काम पर जाने की यात्रा और कार्यस्थल पर उपस्थिति के दौरान ही साझा किया जाएगा, ड्यूटी के बाद कभी नहीं। मैं समझता/समझती हूँ कि इस परीक्षण में सभी भुगतान रिकॉर्ड सिमुलेटेड सैंडबॉक्स रिकॉर्ड हैं, वास्तविक बैंक लेनदेन नहीं। मैं किसी भी समय अपनी सहमति वापस ले सकता/सकती हूँ।"*

### ಕನ್ನಡ (Kannada):
> *"ನಾನು ಕಾಮ್ ಸೇತು ಪೈಲಟ್ ಪರೀಕ್ಷೆಯಲ್ಲಿ ಭಾಗವಹಿಸಲು ಒಪ್ಪುತ್ತೇನೆ. ನಾನು ಕೆಲಸದ ಸ್ಥಳಕ್ಕೆ ಪ್ರಯಾಣಿಸುವಾಗ ಮತ್ತು ಹಾಜರಾತಿ ಸಮಯದಲ್ಲಿ ಮಾತ್ರ ನನ್ನ ಸ್ಥಳವನ್ನು ಹಂಚಿಕೊಳ್ಳಲಾಗುತ್ತದೆ ಮತ್ತು ಕೆಲಸದ ನಂತರ ಎಂದಿಗೂ ಹಂಚಿಕೊಳ್ಳಲಾಗುವುದಿಲ್ಲ ಎಂದು ನಾನು ಅರ್ಥಮಾಡಿಕೊಂಡಿದ್ದೇನೆ. ಈ ಪರೀಕ್ಷೆಯಲ್ಲಿನ ಎಲ್ಲಾ ಪಾವತಿಗಳು ಸಿಮ್ಯುಲೇಟೆಡ್ ಸ್ಯಾಂಡ್‌ಬಾಕ್ಸ್ ರೆಕಾರ್ಡ್‌ಗಳಾಗಿವೆ ಎಂದು ನಾನು ಅರ್ಥಮಾಡಿಕೊಂಡಿದ್ದೇನೆ. ನಾನು ಯಾವುದೇ ಸಮಯದಲ್ಲಿ ನನ್ನ ಒಪ್ಪಿಗೆಯನ್ನು ಹಿಂಪಡೆಯಬಹುದು."*
