import { kankotriContentSchema, type KankotriContent } from "./content";

/**
 * Demo texts of the traditional kankotri for the sample wedding (Kavya & Dhruv, sent by the bride's family), laid out like a
 * printed Gujarati card. Fictional people; used by /print/kankotri/demo only.
 */
export const sampleKankotri: KankotriContent = kankotriContentSchema.parse({
  side: "bride",
  // Demo photos (the Filmy template's couple shoot); a real project picks its own.
  photos: { cover: "/templates/filmy/couple/3.webp", closing: "/templates/filmy/couple/2.webp" },
  gallery: { photos: ["/templates/filmy/couple/1.webp", "/templates/filmy/couple/4.webp", "/templates/filmy/couple/6.webp"] },
  invocations: [
    { gu: "॥ શ્રી ગણેશાય નમઃ ॥", hi: "॥ श्री गणेशाय नमः ॥", en: "|| Shri Ganeshaya Namah ||" },
    { gu: "॥ શ્રીનાથજી બાવા સત્ય છે ॥", hi: "॥ श्रीनाथजी बावा सत्य है ॥", en: "|| Shrinathji Bava Satya Chhe ||" },
  ],
  guest_line: true,
  invitation: {
    lead: {
      gu: "સહર્ષ ખુશાલી સાથ જણાવવાનું કે, કુળદેવી આઈશ્રી ખોડિયાર માતાજી તથા શ્રીનાથજી બાવાની અસીમ કૃપાથી શ્રીમતી નિશાબેન તથા શ્રી રાજેશભાઈ ભીખાભાઈ પટેલની લાડલી સુપુત્રી",
      hi: "सहर्ष सूचित करते हैं कि कुलदेवी आईश्री खोडियार माताजी तथा श्रीनाथजी बावा की असीम कृपा से श्रीमती निशाबेन तथा श्री राजेशभाई भीखाभाई पटेल की लाडली सुपुत्री",
      en: "With the blessings of Kuldevi Aishri Khodiyar Mataji and Shrinathji Bava, Smt. Nishaben & Shri Rajeshbhai Bhikhabhai Patel joyfully announce the wedding of their beloved daughter",
    },
    connector: { en: "with" },
    after: {
      gu: "અમદાવાદ નિવાસી શ્રીમતી હેમાબેન તથા શ્રી મહેશભાઈ કાંતિલાલ શાહના લાડલા સુપુત્ર સાથે નિર્ધારેલ છે. તો આ શુભ અવસરે નવદંપતિને આશીર્વાદ આપવા પધારી અમારા પ્રસંગની શોભામાં અભિવૃદ્ધિ કરશોજી.",
      hi: "अहमदाबाद निवासी श्रीमती हेमाबेन तथा श्री महेशभाई कांतिलाल शाह के लाडले सुपुत्र के साथ होना निश्चित हुआ है। इस मंगल अवसर पर सपरिवार पधारकर नवदंपति को आशीर्वाद प्रदान करें, यही विनम्र प्रार्थना है।",
      en: "son of Smt. Hemaben & Shri Maheshbhai Kantilal Shah of Ahmedabad. We request the honour of your presence to bless the couple and grace the occasion.",
    },
  },
  inviter: { text: { gu: "પટેલ પરિવાર\nવડોદરા.", hi: "पटेल परिवार\nवडोदरा", en: "The Patel Family\nVadodara" } },
  family: {
    invocation: { gu: "આઈશ્રી ખોડિયાર માં", hi: "आईश्री खोडियार माँ", en: "Aishri Khodiyar Maa" },
    sections: [
      {
        title: { gu: "સ્વાગતાભિલાષી", hi: "स्वागताभिलाषी", en: "Eagerly Awaiting You" },
        members: {
          gu: "રિયા કરણભાઈ પટેલ\nઆરવ હિતેશભાઈ પટેલ\nમાહી કરણભાઈ પટેલ",
          hi: "रिया करणभाई पटेल\nआरव हितेशभाई पटेल\nमाही करणभाई पटेल",
          en: "Riya Karanbhai Patel\nAarav Hiteshbhai Patel\nMahi Karanbhai Patel",
        },
      },
      {
        title: { gu: "મોંઘેરા મહેમાન", hi: "विशेष अतिथि", en: "Honoured Guests" },
        members: {
          gu: "અ.સૌ. પારુલબેન વિજયકુમાર દેસાઈ\nશ્રી વિજયકુમાર કાંતિલાલ દેસાઈ",
          hi: "अ.सौ. पारुलबेन विजयकुमार देसाई\nश्री विजयकुमार कांतिलाल देसाई",
          en: "Smt. Parulben Vijaykumar Desai\nShri Vijaykumar Kantilal Desai",
        },
      },
      {
        title: { gu: "લી. સ્નેહાધિન", hi: "निवेदक", en: "With Love From" },
        members: {
          gu: "ગૌ.વા. ભીખાભાઈ ગોવિંદભાઈ પટેલ | ગૌ.વા. લીલાબેન ભીખાભાઈ પટેલ\nશ્રી રાજેશભાઈ ભીખાભાઈ પટેલ | અ.સૌ. નિશાબેન રાજેશભાઈ પટેલ\nશ્રી હિતેશભાઈ ભીખાભાઈ પટેલ | અ.સૌ. મીનાબેન હિતેશભાઈ પટેલ\nશ્રી કરણભાઈ રાજેશભાઈ પટેલ | અ.સૌ. રિયાબેન કરણભાઈ પટેલ\nશ્રી નીરવભાઈ હિતેશભાઈ પટેલ | અ.સૌ. ખુશ્બુબેન નીરવભાઈ પટેલ",
          hi: "गौ.वा. भीखाभाई गोविंदभाई पटेल | गौ.वा. लीलाबेन भीखाभाई पटेल\nश्री राजेशभाई भीखाभाई पटेल | अ.सौ. निशाबेन राजेशभाई पटेल\nश्री हितेशभाई भीखाभाई पटेल | अ.सौ. मीनाबेन हितेशभाई पटेल\nश्री करणभाई राजेशभाई पटेल | अ.सौ. रियाबेन करणभाई पटेल\nश्री नीरवभाई हितेशभाई पटेल | अ.सौ. खुश्बूबेन नीरवभाई पटेल",
          en: "Late Shri Bhikhabhai Govindbhai Patel | Late Smt. Lilaben Bhikhabhai Patel\nShri Rajeshbhai Bhikhabhai Patel | Smt. Nishaben Rajeshbhai Patel\nShri Hiteshbhai Bhikhabhai Patel | Smt. Meenaben Hiteshbhai Patel\nShri Karanbhai Rajeshbhai Patel | Smt. Riyaben Karanbhai Patel\nShri Niravbhai Hiteshbhai Patel | Smt. Khushbuben Niravbhai Patel",
        },
      },
      {
        title: { gu: "રૂડુ મોસાળ", hi: "ननिहाल", en: "Maternal Family (Mosal)" },
        members: {
          gu: "શ્રી અમૃતભાઈ ગોરધનભાઈ સરધારા | શ્રી અશોકભાઈ ગોરધનભાઈ સરધારા",
          hi: "श्री अमृतभाई गोरधनभाई सरधारा | श्री अशोकभाई गोरधनभाई सरधारा",
          en: "Shri Amrutbhai Gordhanbhai Sardhara | Shri Ashokbhai Gordhanbhai Sardhara",
        },
      },
    ],
  },
  pages: [
    {
      invocation: { gu: "॥ મહાપ્રભુજી ॥  ॥ શ્રીનાથજી ॥  ॥ યમુનાજી ॥", hi: "॥ महाप्रभुजी ॥  ॥ श्रीनाथजी ॥  ॥ यमुनाजी ॥", en: "|| Mahaprabhuji ||  || Shrinathji ||  || Yamunaji ||" },
      blocks: [
        {
          title: { gu: "છોટીસી અભિલાષા", hi: "छोटी सी अभिलाषा", en: "A Little Wish" },
          text: {
            gu: "માંડવો સજશે, મહેંદી મુકાશે, દુલ્હન બનશે અમારી દીદી...\nપાઘડી બાંધશે, ઘોડે ચડશે, વરરાજા બની આવશે અમારા જીજુ...\nતો અમારી દીદીના લગ્નમાં જરૂર ને જરૂર આવજો... રિયા, આરવ, માહી.",
            hi: "मंडप सजेगा, मेहंदी लगेगी, दुल्हन बनेगी हमारी दीदी...\nपगड़ी बाँधेंगे, घोड़ी चढ़ेंगे, दूल्हा बनकर आएँगे हमारे जीजू...\nतो हमारी दीदी की शादी में ज़रूर ज़रूर आना... रिया, आरव, माही।",
            en: "The mandap will be decorated, mehndi will be applied, our didi will be a bride...\nWith a turban and a mare, our jiju will come as the groom...\nSo please, please come to our didi's wedding! Riya, Aarav, Mahi.",
          },
        },
        {
          title: { gu: "ફર્મ", hi: "फर्म", en: "Our Firms" },
          text: { gu: "પટેલ ટેક્સટાઇલ્સ - વડોદરા.\nશ્રી ગણેશ ટ્રેડર્સ - વડોદરા.", hi: "पटेल टेक्सटाइल्स - वडोदरा\nश्री गणेश ट्रेडर्स - वडोदरा", en: "Patel Textiles, Vadodara\nShri Ganesh Traders, Vadodara" },
        },
        {
          title: { gu: "અવસરનું આંગણું", hi: "उत्सव स्थल (निवास)", en: "Our Home" },
          text: {
            gu: "શ્રી રાજેશભાઈ ભીખાભાઈ પટેલ\nશ્રી હિતેશભાઈ ભીખાભાઈ પટેલ\n૧૨, આનંદ બંગલોઝ, અલકાપુરી, વડોદરા-૩૯૦ ૦૦૭.\nમો. ૯૮૨૫૦ ૧૨૩૪૫ / ૯૯૨૫૦ ૬૭૮૯૦",
            hi: "श्री राजेशभाई भीखाभाई पटेल\nश्री हितेशभाई भीखाभाई पटेल\n१२, आनंद बंगलोज़, अलकापुरी, वडोदरा-३९० ००७\nमो. ९८२५० १२३४५ / ९९२५० ६७८९०",
            en: "Shri Rajeshbhai Bhikhabhai Patel\nShri Hiteshbhai Bhikhabhai Patel\n12, Anand Bungalows, Alkapuri, Vadodara 390 007\nMob. 98250 12345 / 99250 67890",
          },
        },
      ],
    },
    {
      invocation: { gu: "॥ શ્રી ગણેશાય નમઃ ॥", hi: "॥ श्री गणेशाय नमः ॥", en: "|| Shri Ganeshaya Namah ||" },
      blocks: [
        {
          title: { gu: "ચિ. કાવ્યા", hi: "चि. काव्या", en: "Kavya" },
          text: { gu: "ના શુભ લગ્ન પ્રસંગે આપ સ્નેહીશ્રીને સ્નેહ ભર્યું હાર્દિક આમંત્રણ...", hi: "के शुभ विवाह के अवसर पर आप स्नेहीजन को स्नेह भरा हार्दिक आमंत्रण...", en: "Our loving invitation to you for her wedding..." },
        },
        {
          title: { gu: "ક્ષમા યાચના", hi: "क्षमा याचना", en: "With Apologies" },
          text: {
            gu: "અમારું ભાવભર્યું આમંત્રણ મળતા\n“જય શ્રી કૃષ્ણ” એવો જવાબ આપશો...\nસ્નેહી સ્વજનશ્રી આ ડિજિટલ કંકોત્રીને રૂબરૂ મળ્યા તુલ્ય સમજી\nઅમારા આંગણે આવેલા શુભ લગ્ન પ્રસંગમાં હાજરી આપી અમારા પ્રસંગને શોભાવશો...",
            hi: "हमारा भावभरा आमंत्रण मिलने पर\n“जय श्री कृष्ण” लिखकर जवाब दीजिएगा...\nस्नेही स्वजन इस डिजिटल कंकोत्री को रूबरू मिलने के समान समझें\nऔर हमारे आँगन के शुभ विवाह में पधारकर हमारे उत्सव की शोभा बढ़ाएँ...",
            en: "When our invitation reaches you,\nplease reply with “Jai Shri Krishna”...\nKindly accept this digital kankotri as if we had come to invite you in person,\nand grace the wedding in our home with your presence...",
          },
        },
      ],
    },
    {
      blocks: [
        {
          title: { gu: "॥ દીકરી વ્હાલનો દરિયો ॥", hi: "॥ बेटी प्यार का सागर ॥", en: "A Daughter, an Ocean of Love" },
          text: {
            gu: "આંગણની તુલસી, ઘરનો દીવો, માના હૈયાનો હાર,\nપિતાની આંખનું રતન છે દીકરી, ઘરનો શણગાર.\n\nનાની આંગળી પકડી જેણે ચાલતાં શીખ્યું અહીં,\nઆજે એ જ દીકરી નવા ઘરનું અજવાળું બનવા ચાલી.\n\nચિ. કાવ્યા\nઅ.સૌ. હેમાબેન તથા શ્રી મહેશભાઈના પરિવારનો વ્હાલનો દરિયો થવા જઈ રહી છે...\n\nદાદા-દાદી, મમ્મી-પપ્પા, કાકા-કાકી તથા ભાઈ-ભાભીની સ્નેહભરી શુભેચ્છા...",
            hi: "आँगन की तुलसी, घर का दीपक, माँ के मन का हार,\nपिता की आँखों का रतन है बेटी, घर का श्रृंगार।\n\nनन्ही उँगली पकड़कर जिसने यहाँ चलना सीखा,\nआज वही बेटी नए घर का उजाला बनने चली।\n\nचि. काव्या\nअ.सौ. हेमाबेन तथा श्री महेशभाई के परिवार का प्यार बनने जा रही है...\n\nदादा-दादी, मम्मी-पापा, चाचा-चाची तथा भैया-भाभी की स्नेह भरी शुभकामनाएँ...",
            en: "The tulsi of our courtyard, the lamp of our home, the necklace of her mother's heart,\nthe jewel of her father's eyes: a daughter is the beauty of a home.\n\nShe who learnt to walk here holding our finger\ngoes today to become the light of a new home.\n\nKavya\nis about to become the beloved of Smt. Hemaben & Shri Maheshbhai's family...\n\nWith loving wishes from her grandparents, parents, uncles, aunts, brother and sister-in-law...",
          },
        },
      ],
    },
  ],
});

/** Demo second couple for /print/kankotri/demo?sajode=1: the bride's sister marries the same day. */
export const sampleSajode: KankotriContent["sajode"] = {
  enabled: true,
  bride: { name: { gu: "ઈશા", hi: "ईशा", en: "Isha" }, parents: {} },
  groom: { name: { gu: "કિશન", hi: "किशन", en: "Kishan" }, parents: { gu: "સુરત નિવાસી શ્રીમતી રેખાબેન તથા શ્રી જગદીશભાઈ ગોટી", hi: "सूरत निवासी श्रीमती रेखाबेन तथा श्री जगदीशभाई गोटी", en: "Smt. Rekhaben & Shri Jagdishbhai Goti of Surat" } },
  after: {},
};
