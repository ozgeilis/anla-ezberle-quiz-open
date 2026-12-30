// Türkiye 2027: 29 fasting days and a separate Eid finale.
// https://vakithesaplama.diyanet.gov.tr/dinigunler.php?yil=2027
export const eventDate = (index: number, hour = 0) =>
  new Date(2027, 1, 8 + index, hour);
export function eventIndex(now: Date) {
  const day =
    (Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) -
      Date.UTC(2027, 1, 8)) /
    86400000;
  return day >= 0 && day < 30 ? day : -1;
}
export type Words = [string, string, string, string];
// Verse, prompt, correct completion, alternative. TR / EN / AZ / AR.
// Checked against the cited verses in Quran JSON 3.1.2 (Sahih International).
export const questions: [string, Words, Words, Words][] = [
  [
    "2:185",
    [
      "Kur’an hangi ayda indirildi?",
      "Month of revelation?",
      "Quran hansı ayda nazil oldu?",
      "في أي شهر أنزل القرآن؟",
    ],
    ["Ramazan", "Ramadan", "Ramazan", "رمضان"],
    ["Şevval", "Shawwal", "Şəvval", "شوال"],
  ],
  [
    "2:183",
    [
      "Orucun amacı nedir?",
      "What does fasting cultivate?",
      "Orucun məqsədi nədir?",
      "ما غاية الصيام؟",
    ],
    ["Takva", "God-consciousness", "Təqva", "التقوى"],
    ["Sağlık", "Health", "Sağlamlıq", "الصحة"],
  ],
  [
    "2:183",
    [
      "Oruç daha önce kimlere de emredildi?",
      "To whom else was fasting prescribed before?",
      "Oruc daha əvvəl kimlərə də əmr edilmişdi?",
      "على من كتب الصيام من قبل؟",
    ],
    [
      "Önceki toplumlara",
      "Earlier peoples",
      "Əvvəlki ümmətlərə",
      "الأمم السابقة",
    ],
    [
      "Yalnız Mekkelilere",
      "Only the people of Makkah",
      "Yalnız məkkəlilərə",
      "أهل مكة فقط",
    ],
  ],
  [
    "2:184",
    [
      "Oruç süresi nasıl anlatılır?",
      "How is the fast described?",
      "Oruc müddəti necə təsvir edilir?",
      "كيف وصفت مدة الصيام؟",
    ],
    [
      "Sayılı günler",
      "A limited number of days",
      "Sayılı günlər",
      "أيام معدودة",
    ],
    ["Kırk gün", "Forty days", "Qırx gün", "أربعون يوما"],
  ],
  [
    "2:184",
    [
      "Fidye örneği nedir?",
      "Which example of fidya is given?",
      "Fidyəyə hansı nümunə verilir?",
      "ما مثال الفدية؟",
    ],
    [
      "Bir yoksulu doyurmak",
      "Feeding a poor person",
      "Bir yoxsulu doyurmaq",
      "إطعام مسكين",
    ],
    [
      "Bir köle azat etmek",
      "Freeing a slave",
      "Bir qul azad etmək",
      "عتق رقبة",
    ],
  ],
  [
    "2:185",
    [
      "Hangi iki durum birlikte anılır?",
      "Which pair is mentioned?",
      "Hansı iki hal birlikdə çəkilir?",
      "أي حالتين ذكرتا معا؟",
    ],
    [
      "Hastalık ve yolculuk",
      "Illness and travel",
      "Xəstəlik və səfər",
      "المرض والسفر",
    ],
    [
      "Ticaret ve eğitim",
      "Trade and study",
      "Ticarət və təhsil",
      "التجارة والدراسة",
    ],
  ],
  [
    "2:185",
    [
      "Yolculukta tutulmayan oruç kaç gün telafi edilir?",
      "How many days replace fasts missed during travel?",
      "Səfərdə buraxılan oruc neçə gün qəza edilir?",
      "كم يوما يقضي المسافر؟",
    ],
    ["Aynı sayıda", "The same number", "Eyni sayda", "نفس العدد"],
    ["İki katı", "Twice as many", "İkiqat", "ضعف العدد"],
  ],
  [
    "2:185",
    [
      "Allah bizim için ne ister?",
      "What does God intend for us?",
      "Allah bizim üçün nə istəyir?",
      "ماذا يريد الله بنا؟",
    ],
    ["Kolaylık", "Ease", "Asanlıq", "اليسر"],
    ["Zorluk", "Hardship", "Çətinlik", "العسر"],
  ],
  [
    "2:185",
    [
      "Kur’an kimler için rehberdir?",
      "Who is the Quran a guide for?",
      "Quran kimlərə yol göstərir?",
      "لمن أنزل القرآن هدى؟",
    ],
    ["İnsanlar", "Humankind", "İnsanlar", "للناس"],
    ["Yalnız âlimler", "Scholars alone", "Yalnız alimlər", "للعلماء فقط"],
  ],
  [
    "2:185",
    [
      "Ramazan ayına ulaşan kişiden ne istenir?",
      "What is asked of whoever reaches the month of Ramadan?",
      "Ramazan ayına çatan kəsdən nə istənilir?",
      "ماذا يطلب ممن شهد شهر رمضان؟",
    ],
    ["Oruç tutmak", "To fast", "Oruc tutmaq", "الصيام"],
    ["Hacca gitmek", "To go on Hajj", "Həccə getmək", "الحج"],
  ],
  [
    "2:186",
    [
      "Oruç ayetlerinin arasında hangi konu geçer?",
      "Which subject appears among the verses on fasting?",
      "Oruc ayələrinin arasında hansı mövzu keçir?",
      "أي موضوع يرد بين آيات الصيام؟",
    ],
    ["Dua", "Supplication", "Dua", "الدعاء"],
    ["Miras", "Inheritance", "Miras", "الميراث"],
  ],
  [
    "2:187",
    [
      "Eşler neye benzetilir?",
      "What are spouses compared to?",
      "Həyat yoldaşları nəyə bənzədilir?",
      "بم شبه الزوجان؟",
    ],
    ["Elbiseye", "Clothing", "Libasa", "باللباس"],
    ["Aynaya", "A mirror", "Güzgüyə", "بالمرآة"],
  ],
  [
    "2:187",
    [
      "Oruç ne zaman başlar?",
      "When does the fast begin?",
      "Oruc nə vaxt başlayır?",
      "متى يبدأ الصيام؟",
    ],
    ["Fecrin doğuşunda", "At dawn", "Dan yeri ağaranda", "عند الفجر"],
    ["Güneş doğunca", "At sunrise", "Günəş doğanda", "عند شروق الشمس"],
  ],
  [
    "2:187",
    [
      "İmsak anlatımındaki iplikler hangi renk?",
      "Colours of the threads in the dawn image?",
      "Sübh təsvirində iplər hansı rəngdədir?",
      "ما لونا الخيطين عند الفجر؟",
    ],
    ["Beyaz ve siyah", "White and black", "Ağ və qara", "الأبيض والأسود"],
    ["Kırmızı ve mavi", "Red and blue", "Qırmızı və mavi", "الأحمر والأزرق"],
  ],
  [
    "2:187",
    [
      "Oruç ne zaman biter?",
      "When does the fast end?",
      "Oruc nə vaxt bitir?",
      "متى ينتهي الصيام؟",
    ],
    ["Güneş batınca", "At sunset", "Günəş batanda", "عند غروب الشمس"],
    ["Gece yarısı", "At midnight", "Gecə yarısı", "منتصف الليل"],
  ],
  [
    "2:261",
    [
      "Allah yolunda harcama neye benzetilir?",
      "What illustrates spending for God’s sake?",
      "Allah yolunda xərc nəyə bənzədilir?",
      "بم شبه الإنفاق في سبيل الله؟",
    ],
    ["Bir tohuma", "A seed", "Toxuma", "بحبة"],
    ["Bir ırmağa", "A river", "Çaya", "بنهر"],
  ],
  [
    "2:261",
    [
      "Bir tohumdan kaç başak çıkar?",
      "How many ears grow from the seed in the parable?",
      "Misalda bir toxumdan neçə sünbül çıxır?",
      "كم سنبلة تنبت الحبة في المثل؟",
    ],
    ["7", "7", "7", "٧"],
    ["3", "3", "3", "٣"],
  ],
  [
    "2:261",
    [
      "Örnekte her başakta kaç tane var?",
      "How many grains per ear in the parable?",
      "Misalda hər sünbüldə neçə dən var?",
      "كم حبة في كل سنبلة في المثل؟",
    ],
    ["100", "100", "100", "١٠٠"],
    ["10", "10", "10", "١٠"],
  ],
  [
    "2:262",
    [
      "Yardımdan sonra neden kaçınmalı?",
      "What should we avoid after giving?",
      "Yardımdan sonra nədən çəkinməli?",
      "ماذا نتجنب بعد العطاء؟",
    ],
    [
      "Başa kakmaktan",
      "Reminding others of our favour",
      "Minnət qoymaqdan",
      "المنّ",
    ],
    ["Gizli vermekten", "Giving in secret", "Gizli verməkdən", "الإخفاء"],
  ],
  [
    "2:263",
    [
      "İnciten sadakadan daha hayırlı olan nedir?",
      "What is better than charity followed by hurt?",
      "İncidən sədəqədən daha xeyirli nədir?",
      "ما خير من صدقة يتبعها أذى؟",
    ],
    [
      "Güzel söz ve bağışlama",
      "Kind words and forgiveness",
      "Xoş söz və bağışlama",
      "قول معروف ومغفرة",
    ],
    [
      "Daha çok mal vermek",
      "Giving more wealth",
      "Daha çox mal vermək",
      "إعطاء مال أكثر",
    ],
  ],
  [
    "107:2",
    [
      "Kimi itip kakmak kınanır?",
      "Whom does the denier push away?",
      "Kimi qovmaq pislənir?",
      "من يدعّ المكذب بالدين؟",
    ],
    ["Yetimi", "The orphan", "Yetimi", "اليتيم"],
    ["Yolcuyu", "The traveller", "Yolçunu", "المسافر"],
  ],
  [
    "107:3",
    [
      "Kimin doyurulması teşvik edilir?",
      "Whose feeding should we encourage?",
      "Kimi yedirməyə təşviq etməliyik?",
      "على طعام من ينبغي أن نحض؟",
    ],
    ["Yoksulun", "The poor", "Yoxsulu", "المسكين"],
    ["Yolcunun", "The traveller", "Yolçunu", "المسافر"],
  ],
  [
    "107:6",
    [
      "Hangi davranış eleştirilir?",
      "Which behaviour is criticised?",
      "Hansı davranış pislənir?",
      "أي سلوك مذموم؟",
    ],
    ["Gösteriş", "Showing off", "Riyakarlıq", "الرياء"],
    ["Öfke", "Anger", "Qəzəb", "الغضب"],
  ],
  [
    "76:8",
    [
      "Yoksul ve yetimle birlikte kime yemek verilir?",
      "Who is fed alongside the poor and the orphan?",
      "Yoxsul və yetimlə yanaşı kimə yemək verilir?",
      "من يطعم مع المسكين واليتيم؟",
    ],
    ["Esire", "The captive", "Əsirə", "الأسير"],
    ["Komşuya", "The neighbour", "Qonşuya", "الجار"],
  ],
  [
    "97:1",
    [
      "Kur’an hangi gecede indirildi?",
      "On which night was the Quran revealed?",
      "Quran hansı gecə nazil oldu?",
      "في أي ليلة أنزل القرآن؟",
    ],
    ["Kadir Gecesi", "Night of Decree", "Qədr gecəsi", "ليلة القدر"],
    ["Bayram gecesi", "Eid night", "Bayram gecəsi", "ليلة العيد"],
  ],
  [
    "97:3",
    [
      "Kadir Gecesi kaç aydan hayırlıdır?",
      "The Night of Decree is better than how many months?",
      "Qədr gecəsi neçə aydan xeyirlidir?",
      "ليلة القدر خير من كم شهر؟",
    ],
    ["1000", "1000", "1000", "١٠٠٠"],
    ["100", "100", "100", "١٠٠"],
  ],
  [
    "97:4",
    [
      "Kadir Gecesi kimler iner?",
      "Who descends on the Night of Decree?",
      "Qədr gecəsi kimlər enir?",
      "من ينزل ليلة القدر؟",
    ],
    [
      "Melekler ve Ruh",
      "The angels and the Spirit",
      "Mələklər və Ruh",
      "الملائكة والروح",
    ],
    ["Peygamberler", "The prophets", "Peyğəmbərlər", "الأنبياء"],
  ],
  [
    "97:5",
    [
      "O gece esenlik ne zamana kadar sürer?",
      "How long does peace last that night?",
      "O gecə əmin-amanlıq nə vaxta qədərdir?",
      "حتى متى يستمر السلام تلك الليلة؟",
    ],
    [
      "Tan yeri ağarana kadar",
      "Until dawn",
      "Dan yeri ağaranadək",
      "حتى مطلع الفجر",
    ],
    [
      "Gece yarısına kadar",
      "Until midnight",
      "Gecə yarısınadək",
      "حتى منتصف الليل",
    ],
  ],
  [
    "76:9",
    [
      "İyiler yemek verirken kimden teşekkür bekler?",
      "Whose thanks do the righteous expect for feeding others?",
      "Yaxşılar yemək verəndə kimdən təşəkkür gözləyir?",
      "ممن ينتظر الأبرار الشكر عند الإطعام؟",
    ],
    ["Kimseden", "Nobody", "Heç kimdən", "لا أحد"],
    [
      "Yemek verdiklerinden",
      "Those they feed",
      "Yemək verdiklərindən",
      "ممن يطعمونهم",
    ],
  ],
  [
    "2:185",
    [
      "Ramazan ayetinin sonunda hangi tutum teşvik edilir?",
      "What does the end of the Ramadan verse encourage?",
      "Ramazan ayəsinin sonunda nə təşviq edilir?",
      "إلى ماذا تدعو خاتمة آية رمضان؟",
    ],
    ["Şükür", "Gratitude", "Şükür", "الشكر"],
    ["Sabır", "Patience", "Səbir", "الصبر"],
  ],
];
export const title = [
  "30 Gün 30 Soru",
  "30 Days 30 Questions",
  "30 Gün 30 Sual",
  "٣٠ يومًا ٣٠ سؤالًا",
];
export const localeIndex = { tr: 0, en: 1, az: 2, ar: 3 } as const;
