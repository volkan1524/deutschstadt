// DeutschStadt — TAU Müfredatı & Drive Kaynaklarından Derlenmiş Almanca Veri Havuzu
import { EXTRA_WORDS_BY_BUILDING } from './vocabExtra.js';

export const ARTICLE_COLORS = {
  der: '#3b82f6',
  die: '#ef4444',
  das: '#22c55e',
};

export const LEVEL_ORDER = ['A1', 'A2', 'B1', 'B2', 'C1'];

export const LEVEL_REQS = {
  A1: { prevLevel: null, label: 'A1 Başlangıç' },
  A2: { prevLevel: 'A1', label: 'A2 Temel+' },
  B1: { prevLevel: 'A2', label: 'B1 Orta' },
  B2: { prevLevel: 'B1', label: 'B2 / TestDaF' },
  C1: { prevLevel: 'B2', label: 'C1 Zirve' }
};

export const BUILDINGS = [
  {
    id: 'baeckerei',
    name: 'Restaurant',
    article: 'das',
    level: 'A1',
    theme: 'Essen, Trinken & Restaurant',
    cost: 0,
    buildCost: 250,
    managerCost: 450,
    managerMinMastery: 8,
    basePassive: 1.2,
    workReward: 12,
    decayPerMin: 8,
    arch: 'bakery',
    colors: { left: '#e2e8f0', right: '#cbd5e1', roof: '#c2410c', accent: '#f97316', glass: '#38bdf8' },
    words: [
      { id: 'b1', german: 'Brot', article: 'das', turkish: 'ekmek', type: 'noun', example: 'Ich kaufe ein frisches Brot.' },
      { id: 'b2', german: 'Brötchen', article: 'das', turkish: 'sandviç ekmeği', type: 'noun', example: 'Morgens esse ich zwei Brötchen.' },
      { id: 'b3', german: 'Kuchen', article: 'der', turkish: 'kek / pasta', type: 'noun', example: 'Hier riecht es nach Kuchen.' },
      { id: 'b4', german: 'Käse', article: 'der', turkish: 'peynir', type: 'noun', example: 'Möchtest du Brot mit Käse?' },
      { id: 'b5', german: 'Milch', article: 'die', turkish: 'süt', type: 'noun', example: 'Die Milch steht im Kühlschrank.' },
      { id: 'b6', german: 'Apfel', article: 'der', turkish: 'elma', type: 'noun', example: 'Ein Apfel am Tag ist gesund.' },
      { id: 'b7', german: 'Besteck', article: 'das', turkish: 'çatal bıçak takımı', type: 'noun', example: 'Das Besteck liegt auf dem Tisch.' },
      { id: 'b8', german: 'Geschmack', article: 'der', turkish: 'tat / lezzet', type: 'noun', example: 'Die Suppe hat einen guten Geschmack.' },
      { id: 'b9', german: 'probieren', article: null, turkish: 'denemek / tadına bakmak', type: 'verb', example: 'Möchtest du den Kuchen probieren?' },
      { id: 'b10', german: 'satt', article: null, turkish: 'tok', type: 'adj', example: 'Danke, ich bin schon satt.' }
    ]
  },
  {
    id: 'wohnhaus',
    name: 'Wohnhaus',
    article: 'das',
    level: 'A1',
    theme: 'Wohnen, Alltag & Familie',
    buildCost: 320,
    managerCost: 780,
    managerMinMastery: 8,
    basePassive: 2.2,
    workReward: 16,
    decayPerMin: 8,
    arch: 'residential',
    colors: { left: '#cbd5e1', right: '#94a3b8', roof: '#334155', accent: '#22c55e', glass: '#7dd3fc' },
    words: [
      { id: 'w1', german: 'Wohnung', article: 'die', turkish: 'daire / ev', type: 'noun', example: 'Unsere Wohnung hat drei Zimmer.' },
      { id: 'w2', german: 'Schlüssel', article: 'der', turkish: 'anahtar', type: 'noun', example: 'Wo ist mein Schlüssel?' },
      { id: 'w3', german: 'Schublade', article: 'die', turkish: 'çekmece', type: 'noun', example: 'Der Pass liegt in der Schublade.' },
      { id: 'w4', german: 'Dachboden', article: 'der', turkish: 'çatı katı', type: 'noun', example: 'Alte Kisten stehen auf dem Dachboden.' },
      { id: 'w5', german: 'Klimaanlage', article: 'die', turkish: 'klima', type: 'noun', example: 'Im Sommer brauchen wir die Klimaanlage.' },
      { id: 'w6', german: 'Fernbedienung', article: 'die', turkish: 'uzaktan kumanda', type: 'noun', example: 'Gib mir bitte die Fernbedienung.' },
      { id: 'w7', german: 'aufschließen', article: null, turkish: 'kilidini açmak', type: 'verb', example: 'Kannst du bitte die Tür aufschließen?' },
      { id: 'w8', german: 'ausschlafen', article: null, turkish: 'uykusunu almak', type: 'verb', example: 'Am Sonntag möchte ich ausschlafen.' },
      { id: 'w9', german: 'heizen', article: null, turkish: 'ısıtmak (kalorifer)', type: 'verb', example: 'Im Winter müssen wir viel heizen.' },
      { id: 'w10', german: 'gemütlich', article: null, turkish: 'rahat / sıcak ortam', type: 'adj', example: 'Das Wohnzimmer ist sehr gemütlich.' }
    ]
  },
  {
    id: 'bahnhof',
    name: 'Bahnhof',
    article: 'der',
    level: 'A2',
    theme: 'Verkehr, Reise & Unterwegs',
    buildCost: 1850,
    managerCost: 2800,
    managerMinMastery: 10,
    basePassive: 4.0,
    workReward: 22,
    decayPerMin: 7,
    arch: 'station',
    colors: { left: '#dbeafe', right: '#93c5fd', roof: '#1e3a8a', accent: '#3b82f6', glass: '#38bdf8' },
    words: [
      { id: 'bh1', german: 'Fahrkarte', article: 'die', turkish: 'ulaşım bileti', type: 'noun', example: 'Ich kaufe eine Fahrkarte nach Wien.' },
      { id: 'bh2', german: 'Flughafen', article: 'der', turkish: 'havalimanı', type: 'noun', example: 'Sie fahren mit dem Auto zum Flughafen.' },
      { id: 'bh3', german: 'Stau', article: 'der', turkish: 'trafik sıkışıklığı', type: 'noun', example: 'Auf der Autobahn gibt es einen Stau.' },
      { id: 'bh4', german: 'Umleitung', article: 'die', turkish: 'sapak / alternatif yol', type: 'noun', example: 'Wegen der Baustelle gibt es eine Umleitung.' },
      { id: 'bh5', german: 'Baustelle', article: 'die', turkish: 'inşaat / yol çalışması', type: 'noun', example: 'Vor dem Bahnhof ist eine große Baustelle.' },
      { id: 'bh6', german: 'Vorfahrt', article: 'die', turkish: 'geçiş üstünlüğü', type: 'noun', example: 'Rechts vor links hat Vorfahrt.' },
      { id: 'bh7', german: 'Zebrastreifen', article: 'der', turkish: 'yaya geçidi', type: 'noun', example: 'Fußgänger nutzen den Zebrastreifen.' },
      { id: 'bh8', german: 'überqueren', article: null, turkish: 'karşıdan karşıya geçmek', type: 'verb', example: 'Wir überqueren die Straße.' },
      { id: 'bh9', german: 'einsteigen', article: null, turkish: '(araca) binmek', type: 'verb', example: 'Bitte einsteigen, der Zug fährt ab!' },
      { id: 'bh10', german: 'außer Betrieb', article: null, turkish: 'hizmet dışı / bozuk', type: 'idiom', example: 'Der Fahrkartenautomat ist außer Betrieb.' }
    ]
  },
  {
    id: 'sportstadion',
    name: 'Sportstadion',
    article: 'das',
    level: 'A2',
    theme: 'Sport, Verein & Fitness (Netzwerk Neu A2)',
    buildCost: 1350,
    managerCost: 2100,
    managerMinMastery: 9,
    basePassive: 3.2,
    workReward: 19,
    decayPerMin: 7,
    arch: 'stadium',
    colors: { left: '#e2e8f0', right: '#94a3b8', roof: '#166534', accent: '#22c55e', glass: '#38bdf8' },
    words: [
      { id: 'st1', german: 'Sportverein', article: 'der', turkish: 'spor kulübü / derneği', type: 'noun', example: 'Seit einem Jahr bin ich Mitglied im Sportverein.' },
      { id: 'st2', german: 'Mannschaft', article: 'die', turkish: 'takım / ekip', type: 'noun', example: 'Unsere Mannschaft hat gestern 3:1 gewonnen.' },
      { id: 'st3', german: 'Wettkampf', article: 'der', turkish: 'müsabaka / yarışma', type: 'noun', example: 'Am Samstag findet ein wichtiger Wettkampf statt.' },
      { id: 'st4', german: 'Zuschauer', article: 'der', turkish: 'seyirci / izleyici', type: 'noun', example: 'Im Stadion jubeln tausende Zuschauer.' },
      { id: 'st5', german: 'Sieg', article: 'der', turkish: 'galibiyet / zafer', type: 'noun', example: 'Nach dem Sieg feiert das ganze Team.' },
      { id: 'st6', german: 'Niederlage', article: 'die', turkish: 'yenilgi / mağlubiyet', type: 'noun', example: 'Trotz der Niederlage haben wir gut gespielt.' },
      { id: 'st7', german: 'trainieren', article: null, turkish: 'antrenman yapmak', type: 'verb', example: 'Ich trainiere dreimal pro Woche im Fitnessstudio.' },
      { id: 'st8', german: 'gewinnen', article: null, turkish: 'kazanmak', type: 'verb', example: 'Wer wird dieses Jahr die Meisterschaft gewinnen?' },
      { id: 'st9', german: 'verlieren', article: null, turkish: 'kaybetmek', type: 'verb', example: 'Niemand möchte das Finale verlieren.' },
      { id: 'st10', german: 'spannend', article: null, turkish: 'heyecan verici / sürükleyici', type: 'adj', example: 'Das Fußballspiel war bis zur letzten Minute spannend.' }
    ]
  },
  {
    id: 'einkaufszentrum',
    name: 'Einkaufszentrum',
    article: 'das',
    level: 'A2',
    theme: 'Einkaufen, Bank, Geld & Medien (Netzwerk Neu A2)',
    buildCost: 2500,
    managerCost: 3800,
    managerMinMastery: 10,
    basePassive: 5.0,
    workReward: 25,
    decayPerMin: 7,
    arch: 'mall',
    colors: { left: '#f8fafc', right: '#cbd5e1', roof: '#0369a1', accent: '#f59e0b', glass: '#38bdf8' },
    words: [
      { id: 'ek1', german: 'Angebot', article: 'das', turkish: 'kampanya / teklif / fırsat', type: 'noun', example: 'Diese Jacke ist heute im Sonderangebot.' },
      { id: 'ek2', german: 'Rabatt', article: 'der', turkish: 'indirim / iskonto', type: 'noun', example: 'Mit dem Studentenausweis bekomme ich 20% Rabatt.' },
      { id: 'ek3', german: 'Kassenzettel', article: 'der', turkish: 'alışveriş fişi', type: 'noun', example: 'Bewahren Sie den Kassenzettel für einen Umtausch auf.' },
      { id: 'ek4', german: 'Konto', article: 'das', turkish: 'banka hesabı', type: 'noun', example: 'Ich möchte ein neues Konto bei der Bank eröffnen.' },
      { id: 'ek5', german: 'Überweisung', article: 'die', turkish: 'havale / banka transferi', type: 'noun', example: 'Ich bezahle die Miete per Überweisung.' },
      { id: 'ek6', german: 'Geldautomat', article: 'der', turkish: 'ATM / bankamatik', type: 'noun', example: 'Ich muss kurz Bargeld am Geldautomaten abheben.' },
      { id: 'ek7', german: 'umtauschen', article: null, turkish: '(ürün) değiştirmek', type: 'verb', example: 'Der Pullover ist zu klein, kann ich ihn umtauschen?' },
      { id: 'ek8', german: 'anprobieren', article: null, turkish: '(kıyafet) denemek', type: 'verb', example: 'Wo kann ich diese Hose anprobieren?' },
      { id: 'ek9', german: 'sparen', article: null, turkish: 'para biriktirmek / tasarruf etmek', type: 'verb', example: 'Ich spare jeden Monat für meinen Sommerurlaub.' },
      { id: 'ek10', german: 'günstig', article: null, turkish: 'uygun fiyatlı / hesaplı', type: 'adj', example: 'Auf dem Flohmarkt findet man oft günstige Sachen.' }
    ]
  },
  {
    id: 'raetselhaus',
    name: 'Rätselhaus',
    article: 'das',
    level: 'A1',
    isHangman: true,
    theme: 'Adam Asmaca Kulesi (Özel Bina)',
    buildCost: 520,
    managerCost: 0,
    managerMinMastery: 0,
    basePassive: 0,
    workReward: 120,
    decayPerMin: 0,
    arch: 'tower',
    colors: { left: '#ddd6fe', right: '#a78bfa', roof: '#4c1d95', accent: '#8b5cf6', glass: '#fde047' },
    words: [] // Açılmış tüm binaların kelimelerini ortak havuzdan çeker
  },
  {
    id: 'krankenhaus',
    name: 'Krankenhaus',
    article: 'das',
    level: 'B1',
    theme: 'Gesundheit & Reflexive Verben',
    buildCost: 4200,
    managerCost: 6500,
    managerMinMastery: 10,
    basePassive: 7.5,
    workReward: 32,
    decayPerMin: 7,
    arch: 'hospital',
    colors: { left: '#f1f5f9', right: '#cbd5e1', roof: '#0f172a', accent: '#ef4444', glass: '#38bdf8' },
    words: [
      { id: 'k1', german: 'Blutprobe', article: 'die', turkish: 'kan tahlili / örneği', type: 'noun', example: 'Der Arzt nimmt eine Blutprobe.' },
      { id: 'k2', german: 'Röntgenbild', article: 'das', turkish: 'röntgen filmi', type: 'noun', example: 'Auf dem Röntgenbild sieht man den Knochen.' },
      { id: 'k3', german: 'Erleichterung', article: 'die', turkish: 'rahatlama / ferahlama', type: 'noun', example: 'Das gute Ergebnis war eine große Erleichterung.' },
      { id: 'k4', german: 'Salbe', article: 'die', turkish: 'merhem / krem', type: 'noun', example: 'Tragen Sie die Salbe zweimal täglich auf.' },
      { id: 'k5', german: 'Verband', article: 'der', turkish: 'sargı / bandaj', type: 'noun', example: 'Die Ärztin legt einen Verband an.' },
      { id: 'k6', german: 'sich erkälten', article: null, turkish: 'üşütmek / soğuk algınlığı kapmak', type: 'reflexive', example: 'Gestern war es so kalt, dass ich mich erkältet habe.' },
      { id: 'k7', german: 'sich erholen', article: null, turkish: 'dinlenip toparlanmak', type: 'reflexive', example: 'Ich habe mich im Urlaub gut erholt.' },
      { id: 'k8', german: 'sich entspannen', article: null, turkish: 'rahatlamak / gevşemek', type: 'reflexive', example: 'Du musst dich jetzt erst einmal entspannen.' },
      { id: 'k9', german: 'untersuchen', article: null, turkish: 'muayene etmek', type: 'verb', example: 'Die Ärztin untersucht den Patienten.' },
      { id: 'k10', german: 'geschwollen', article: null, turkish: 'şişmiş', type: 'adj', example: 'Mein Fußgelenk ist geschwollen.' }
    ]
  },
  {
    id: 'reisebuero',
    name: 'Reisebüro',
    article: 'das',
    level: 'B1',
    theme: 'Reise, Freizeit & Reflexive Verben',
    buildCost: 9200,
    managerCost: 14000,
    managerMinMastery: 10,
    basePassive: 13.5,
    workReward: 42,
    decayPerMin: 7,
    arch: 'modern',
    colors: { left: '#ccfbf1', right: '#5eead4', roof: '#0f766e', accent: '#14b8a6', glass: '#e0f2fe' },
    words: [
      { id: 'r1', german: 'Aufenthaltsdauer', article: 'die', turkish: 'kalış süresi', type: 'noun', example: 'Wie lange ist Ihre Aufenthaltsdauer?' },
      { id: 'r2', german: 'Reiseführer', article: 'der', turkish: 'seyahat rehberi', type: 'noun', example: 'Ich nehme immer einen Reiseführer mit.' },
      { id: 'r3', german: 'Führung', article: 'die', turkish: 'rehberli tur', type: 'noun', example: 'Die Führung im Museum beginnt um 14 Uhr.' },
      { id: 'r4', german: 'Ermäßigung', article: 'die', turkish: 'indirim', type: 'noun', example: 'Gibt es für Studenten eine Ermäßigung?' },
      { id: 'r5', german: 'Versicherung', article: 'die', turkish: 'sigorta', type: 'noun', example: 'Eine Reiseversicherung ist sehr wichtig.' },
      { id: 'r6', german: 'sich freuen auf', article: null, turkish: 'gelecek bir şeye sevinmek', type: 'reflexive', example: 'Wir freuen uns auf unsere Sommerferien.' },
      { id: 'r7', german: 'sich freuen über', article: null, turkish: 'olan bir şeye sevinmek', type: 'reflexive', example: 'Sie hat sich sehr über ihre Noten gefreut.' },
      { id: 'r8', german: 'sich beschweren über', article: null, turkish: 'şikayet etmek', type: 'reflexive', example: 'Die Studenten haben sich über das Essen beschwert.' },
      { id: 'r9', german: 'sich kümmern um', article: null, turkish: 'ilgilenmek / üstlenmek', type: 'reflexive', example: 'Kannst du dich um die Rechnung kümmern?' },
      { id: 'r10', german: 'sich beeilen', article: null, turkish: 'acele etmek', type: 'reflexive', example: 'Die Besprechung beginnt gleich, ich muss mich beeilen.' }
    ]
  },
  {
    id: 'business_tower',
    name: 'Business-Tower',
    article: 'der',
    level: 'B2',
    theme: 'Job & Verben mit Präpositionen',
    buildCost: 16000,
    managerCost: 24000,
    managerMinMastery: 12,
    basePassive: 20,
    workReward: 56,
    decayPerMin: 6,
    arch: 'skyscraper',
    colors: { left: '#94a3b8', right: '#475569', roof: '#0f172a', accent: '#38bdf8', glass: '#0ea5e9' },
    words: [
      { id: 'bt1', german: 'Arbeitgeber', article: 'der', turkish: 'işveren', type: 'noun', example: 'Ein guter Arbeitgeber fördert sein Team.' },
      { id: 'bt2', german: 'Arbeitnehmer', article: 'der', turkish: 'çalışan / işçi', type: 'noun', example: 'Die Arbeitnehmer wünschen sich flexible Zeiten.' },
      { id: 'bt3', german: 'Vorstellungsgespräch', article: 'das', turkish: 'iş görüşmesi', type: 'noun', example: 'Morgen habe ich ein Vorstellungsgespräch.' },
      { id: 'bt4', german: 'Lebenslauf', article: 'der', turkish: 'özgeçmiş (CV)', type: 'noun', example: 'Bitte schicken Sie Ihren aktuellen Lebenslauf.' },
      { id: 'bt5', german: 'Leistung', article: 'die', turkish: 'performans / başarı', type: 'noun', example: 'Der Chef lobt ihre gute Leistung.' },
      { id: 'bt6', german: 'teilnehmen an (+Dat)', article: null, turkish: 'katılmak', type: 'prep_verb', example: 'Wir nehmen an dem Workshop teil.' },
      { id: 'bt7', german: 'vorbereiten auf (+Akk)', article: null, turkish: 'hazırlamak', type: 'prep_verb', example: 'Sie bereitet sich auf die Prüfung vor.' },
      { id: 'bt8', german: 'achten auf (+Akk)', article: null, turkish: 'dikkat etmek', type: 'prep_verb', example: 'Achten Sie auf die Details im Vertrag.' },
      { id: 'bt9', german: 'vergleichen mit (+Dat)', article: null, turkish: 'karşılaştırmak', type: 'prep_verb', example: 'Man sollte Angebote miteinander vergleichen.' },
      { id: 'bt10', german: 'sich bewerben um (+Akk)', article: null, turkish: 'başvurmak', type: 'prep_verb', example: 'Er bewirbt sich um eine Stelle in Berlin.' }
    ]
  },
  {
    id: 'tech_hub',
    name: 'Tech-Hub',
    article: 'das',
    level: 'B2',
    theme: 'Im Netz & Nomen-Verb-Verbindungen',
    buildCost: 26000,
    managerCost: 38000,
    managerMinMastery: 12,
    basePassive: 30,
    workReward: 70,
    decayPerMin: 6,
    arch: 'tech',
    colors: { left: '#e0e7ff', right: '#818cf8', roof: '#1e1b4b', accent: '#6366f1', glass: '#38bdf8' },
    words: [
      { id: 'th1', german: 'eine Entscheidung treffen', article: null, turkish: 'karar vermek', type: 'nvv', example: 'Wir müssen heute eine Entscheidung treffen.' },
      { id: 'th2', german: 'in Betracht ziehen', article: null, turkish: 'göz önünde bulundurmak', type: 'nvv', example: 'Man sollte alle Risiken in Betracht ziehen.' },
      { id: 'th3', german: 'zur Verfügung stehen', article: null, turkish: 'kullanıma hazır olmak', type: 'nvv', example: 'Die Daten stehen allen Teams zur Verfügung.' },
      { id: 'th4', german: 'in Betrieb nehmen', article: null, turkish: 'işletmeye açmak / çalıştırmak', type: 'nvv', example: 'Morgen nehmen wir den neuen Server in Betrieb.' },
      { id: 'th5', german: 'Einfluss ausüben auf', article: null, turkish: 'üzerinde etki yaratmak', type: 'nvv', example: 'Soziale Medien üben großen Einfluss aus.' },
      { id: 'th6', german: 'in Frage stellen', article: null, turkish: 'sorgulamak', type: 'nvv', example: 'Niemand stellt das Ergebnis in Frage.' },
      { id: 'th7', german: 'unter Druck setzen', article: null, turkish: 'baskı altına almak', type: 'nvv', example: 'Die knappe Frist setzt uns unter Druck.' },
      { id: 'th8', german: 'einen Beitrag leisten', article: null, turkish: 'katkıda bulunmak', type: 'nvv', example: 'Jeder kann einen Beitrag leisten.' },
      { id: 'th9', german: 'zur Diskussion stellen', article: null, turkish: 'tartışmaya açmak', type: 'nvv', example: 'Er stellt seinen Vorschlag zur Diskussion.' },
      { id: 'th10', german: 'außer Acht lassen', article: null, turkish: 'göz ardı etmek', type: 'nvv', example: 'Wir dürfen diesen Faktor nicht außer Acht lassen.' }
    ]
  },
  {
    id: 'forschungslabor',
    name: 'Forschungslabor',
    article: 'das',
    level: 'B2',
    theme: 'Wissenschaft, KI & TestDaF Redemittel',
    buildCost: 40000,
    managerCost: 58000,
    managerMinMastery: 14,
    basePassive: 42,
    workReward: 85,
    decayPerMin: 6,
    arch: 'dome',
    colors: { left: '#e2e8f0', right: '#94a3b8', roof: '#0284c7', accent: '#06b6d4', glass: '#67e8f9' },
    words: [
      { id: 'fl1', german: 'Anhand der Grafik lässt sich erkennen', article: null, turkish: 'Grafiğe dayanarak görülebilir', type: 'redemittel', example: 'Anhand der Grafik lässt sich erkennen, dass die Zahl steigt.' },
      { id: 'fl2', german: 'im Vergleich zum Vorjahr', article: null, turkish: 'geçen yıla kıyasla', type: 'redemittel', example: 'Im Vergleich zum Vorjahr ist der Anteil gestiegen.' },
      { id: 'fl3', german: 'eine deutliche Tendenz zeigen', article: null, turkish: 'belirgin bir eğilim göstermek', type: 'redemittel', example: 'Die Kurve zeigt eine deutliche steigende Tendenz.' },
      { id: 'fl4', german: 'meines Erachtens', article: null, turkish: 'kanaatimce / bence', type: 'redemittel', example: 'Meines Erachtens ist KI eine große Chance.' },
      { id: 'fl5', german: 'Ich vertrete den Standpunkt', article: null, turkish: 'şu görüşü savunuyorum', type: 'redemittel', example: 'Ich vertrete den Standpunkt, dass Bildung frei sein sollte.' },
      { id: 'fl6', german: 'zusammenfassend lässt sich feststellen', article: null, turkish: 'özetle tespit edilebilir', type: 'redemittel', example: 'Zusammenfassend lässt sich feststellen, dass wir handeln müssen.' },
      { id: 'fl7', german: 'sowohl ... als auch', article: null, turkish: 'hem ... hem de', type: 'redemittel', example: 'Das Projekt hat sowohl Vorteile als auch Risiken.' },
      { id: 'fl8', german: 'je mehr ..., desto ...', article: null, turkish: 'ne kadar çok ..., o kadar ...', type: 'redemittel', example: 'Je mehr man übt, desto sicherer spricht man.' },
      { id: 'fl9', german: 'Fortschritt', article: 'der', turkish: 'ilerleme / gelişme', type: 'noun', example: 'Die Forschung macht schnelle Fortschritte.' },
      { id: 'fl10', german: 'Meinungsumfrage', article: 'die', turkish: 'kamuoyu anketi', type: 'noun', example: 'Laut einer Meinungsumfrage sind 70% dafür.' }
    ]
  },
  {
    id: 'sprachschule',
    name: 'Sprachschule',
    article: 'die',
    level: 'A2',
    theme: 'Genel Fiiller, Sıfatlar & Bağlaçlar (A2)',
    buildCost: 900,
    managerCost: 1400,
    managerMinMastery: 8,
    basePassive: 2.6,
    workReward: 18,
    decayPerMin: 8,
    arch: 'school',
    colors: { left: '#fef9c3', right: '#fde047', roof: '#ca8a04', accent: '#eab308', glass: '#38bdf8' },
    words: [
      { id: 'sp1', german: 'bedeuten', article: null, turkish: 'anlamına gelmek', type: 'verb', example: 'Was bedeutet dieses Wort auf Türkisch?' },
      { id: 'sp2', german: 'erklären', article: null, turkish: 'açıklamak', type: 'verb', example: 'Kannst du mir diese Regel erklären?' },
      { id: 'sp3', german: 'erlauben', article: null, turkish: 'izin vermek', type: 'verb', example: 'Meine Eltern erlauben mir das nicht.' },
      { id: 'sp4', german: 'gehören', article: null, turkish: 'ait olmak (+Dat)', type: 'verb', example: 'Wem gehört dieser Schlüssel?' },
      { id: 'sp5', german: 'ändern', article: null, turkish: 'değiştirmek', type: 'verb', example: 'Wir müssen unseren Plan ändern.' },
      { id: 'sp6', german: 'häufig', article: null, turkish: 'sık sık', type: 'adj', example: 'Ich lerne häufig abends Deutsch.' },
      { id: 'sp7', german: 'ähnlich', article: null, turkish: 'benzer', type: 'adj', example: 'Diese beiden Wörter sind sehr ähnlich.' },
      { id: 'sp8', german: 'plötzlich', article: null, turkish: 'aniden / birdenbire', type: 'adj', example: 'Plötzlich begann es stark zu regnen.' },
      { id: 'sp9', german: 'obwohl', article: null, turkish: '-e rağmen (bağlaç)', type: 'conj', example: 'Ich lerne weiter, obwohl ich müde bin.' },
      { id: 'sp10', german: 'sobald', article: null, turkish: '-er -mez / olur olmaz', type: 'conj', example: 'Ruf mich an, sobald du zu Hause bist.' }
    ]
  },
  {
    id: 'rathaus',
    name: 'Rathaus',
    article: 'das',
    level: 'B1',
    theme: 'Genel Zarflar, Bağlaçlar & Soyut İsimler (B1)',
    buildCost: 5600,
    managerCost: 8500,
    managerMinMastery: 10,
    basePassive: 9.5,
    workReward: 36,
    decayPerMin: 7,
    arch: 'rathaus',
    colors: { left: '#e2e8f0', right: '#94a3b8', roof: '#1e293b', accent: '#f59e0b', glass: '#38bdf8' },
    words: [
      { id: 'rh1', german: 'Absicht', article: 'die', turkish: 'niyet / amaç', type: 'noun', example: 'Das habe ich nicht mit Absicht gemacht.' },
      { id: 'rh2', german: 'Ahnung', article: 'die', turkish: 'fikir / tahmin', type: 'noun', example: 'Ich habe leider keine Ahnung.' },
      { id: 'rh3', german: 'Folge', article: 'die', turkish: 'sonuç / netice', type: 'noun', example: 'Das hatte leider schlechte Folgen.' },
      { id: 'rh4', german: 'Unterschied', article: 'der', turkish: 'fark', type: 'noun', example: 'Was ist der Unterschied zwischen A und B?' },
      { id: 'rh5', german: 'Verantwortung', article: 'die', turkish: 'sorumluluk', type: 'noun', example: 'Jeder trägt Verantwortung für seine Stadt.' },
      { id: 'rh6', german: 'heutzutage', article: null, turkish: 'günümüzde', type: 'adj', example: 'Heutzutage nutzen fast alle Smartphones.' },
      { id: 'rh7', german: 'kaum', article: null, turkish: 'neredeyse hiç / zar zor', type: 'adj', example: 'Ich habe heute kaum Zeit.' },
      { id: 'rh8', german: 'vor allem', article: null, turkish: 'her şeyden önce / özellikle', type: 'adj', example: 'Ich mag Sport, vor allem Schwimmen.' },
      { id: 'rh9', german: 'vermeiden', article: null, turkish: 'kaçınmak / önlemek', type: 'verb', example: 'Wir sollten unnötige Fehler vermeiden.' },
      { id: 'rh10', german: 'weder ... noch', article: null, turkish: 'ne ... ne de', type: 'conj', example: 'Er trinkt weder Kaffee noch Tee.' }
    ]
  },
  {
    id: 'stripclub',
    name: 'Stripclub',
    article: 'der',
    level: 'B1',
    theme: 'Nachtleben, Club & Reeperbahn',
    buildCost: 7200,
    managerCost: 11000,
    managerMinMastery: 10,
    basePassive: 11.5,
    workReward: 38,
    decayPerMin: 7,
    arch: 'club',
    colors: { left: '#312e81', right: '#1e1b4b', roof: '#86198f', accent: '#ec4899', glass: '#f472b6' },
    words: [
      { id: 'sc1', german: 'Nachtleben', article: 'das', turkish: 'gece hayatı', type: 'noun', example: 'Das Nachtleben in Hamburg ist sehr bekannt.' },
      { id: 'sc2', german: 'Türsteher', article: 'der', turkish: 'kapı güvenliği / bouncer', type: 'noun', example: 'Der Türsteher kontrolliert am Eingang die Ausweise.' },
      { id: 'sc3', german: 'Trinkgeld', article: 'das', turkish: 'bahşiş', type: 'noun', example: 'Er gibt dem Barkeeper ein großzügiges Trinkgeld.' },
      { id: 'sc4', german: 'Bühne', article: 'die', turkish: 'sahne', type: 'noun', example: 'Die Lichter richten sich direkt auf die Bühne.' },
      { id: 'sc5', german: 'Eintritt', article: 'der', turkish: 'giriş / giriş ücreti', type: 'noun', example: 'Wie hoch ist heute Abend der Eintritt?' },
      { id: 'sc6', german: 'Garderobe', article: 'die', turkish: 'vestiyer', type: 'noun', example: 'Ich gebe meine Jacke an der Garderobe ab.' },
      { id: 'sc7', german: 'Stammgast', article: 'der', turkish: 'müdavim / daimi müşteri', type: 'noun', example: 'Der Barkeeper kennt jeden Stammgast beim Namen.' },
      { id: 'sc8', german: 'Barkeeper', article: 'der', turkish: 'barmen', type: 'noun', example: 'Der Barkeeper mixt einen fruchtigen Cocktail.' },
      { id: 'sc9', german: 'Scheinwerferlicht', article: 'das', turkish: 'spot ışığı', type: 'noun', example: 'Im Scheinwerferlicht sieht die Show beeindruckend aus.' },
      { id: 'sc10', german: 'Stimmung', article: 'die', turkish: 'ortam havası / atmosfer', type: 'noun', example: 'Im Club herrscht heute eine großartige Stimmung.' }
    ]
  },
  {
    id: 'kulturzentrum',
    name: 'Kulturzentrum',
    article: 'das',
    level: 'C1',
    theme: 'Idiomatische Wendungen & Deyimler',
    buildCost: 75000,
    managerCost: 105000,
    managerMinMastery: 15,
    basePassive: 65,
    workReward: 110,
    decayPerMin: 5,
    arch: 'culture',
    colors: { left: '#fef3c7', right: '#fcd34d', roof: '#92400e', accent: '#f59e0b', glass: '#38bdf8' },
    words: [
      { id: 'cz1', german: 'ein Auge zudrücken', article: null, turkish: 'göz yummak / hoş görmek', type: 'idiom', example: 'Bei diesem kleinen Fehler drücke ich ein Auge zu.' },
      { id: 'cz2', german: 'am Ball bleiben', article: null, turkish: 'peşini bırakmamak / istikrarlı olmak', type: 'idiom', example: 'Beim Deutschlernen muss man am Ball bleiben!' },
      { id: 'cz3', german: 'auf die lange Bank schieben', article: null, turkish: 'sürekli ertelemek', type: 'idiom', example: 'Schieb die Prüfung nicht auf die lange Bank.' },
      { id: 'cz4', german: 'ins Fettnäpfchen treten', article: null, turkish: 'pot kırmak', type: 'idiom', example: 'Mit dieser Bemerkung ist er ins Fettnäpfchen getreten.' },
      { id: 'cz5', german: 'die Daumen drücken', article: null, turkish: 'şans dilemek', type: 'idiom', example: 'Ich drücke dir für den TestDaF die Daumen!' },
      { id: 'cz6', german: 'das Eis brechen', article: null, turkish: 'buzları eritmek', type: 'idiom', example: 'Ein kleiner Witz hat sofort das Eis gebrochen.' },
      { id: 'cz7', german: 'im gleichen Boot sitzen', article: null, turkish: 'aynı gemide olmak', type: 'idiom', example: 'Vor der Prüfung sitzen wir alle im gleichen Boot.' },
      { id: 'cz8', german: 'den Faden verlieren', article: null, turkish: 'ipin ucunu kaçırmak', type: 'idiom', example: 'Entschuldigung, ich habe kurz den Faden verloren.' },
      { id: 'cz9', german: 'es kommt darauf an', article: null, turkish: 'duruma göre değişir', type: 'idiom', example: 'Kommst du mit? Es kommt darauf an.' },
      { id: 'cz10', german: 'auf eigenen Beinen stehen', article: null, turkish: 'kendi ayakları üzerinde durmak', type: 'idiom', example: 'Nach dem Studium möchte sie auf eigenen Beinen stehen.' }
    ]
  }
];

// 13 modern izometrik parsel koordinatı (yollar arasına yerleştirilmiş)
export const CITY_PLOTS = [
  { id: 'p0', gx: 1, gy: 1, defaultBuilding: 'baeckerei' },
  { id: 'p1', gx: 3, gy: 1 },
  { id: 'p2', gx: 5, gy: 1 },
  { id: 'p3', gx: 1, gy: 3 },
  { id: 'p4', gx: 3, gy: 3 },
  { id: 'p5', gx: 5, gy: 3 },
  { id: 'p6', gx: 1, gy: 5 },
  { id: 'p7', gx: 3, gy: 5 },
  { id: 'p8', gx: 5, gy: 5 },
  { id: 'p9', gx: 1, gy: 7 },
  { id: 'p10', gx: 3, gy: 7 },
  { id: 'p11', gx: 5, gy: 7 },
  { id: 'p12', gx: 7, gy: 3 },
  { id: 'p13', gx: 7, gy: 1 },
  { id: 'p14', gx: 7, gy: 5 }
];

export const QUEST_TEMPLATES = [
  { id: 'q_solve5', title: 'İlk Adım: 8 kelime doğru çöz', metric: 'totalCorrect', target: 8, reward: 90 },
  { id: 'q_article3', title: 'Artikel Ustası: 5 artikeli doğru bil', metric: 'articleCorrect', target: 5, reward: 140 },
  { id: 'q_manager1', title: 'Otomasyon: İlk Müdürünü kirala', metric: 'managersHired', target: 1, reward: 220 },
  { id: 'q_build3', title: 'Şehir Büyüyor: 3 bina inşa et', metric: 'buildingsCount', target: 3, reward: 320 },
  { id: 'q_hangman1', title: 'Bulmaca Kulesi: Adam Asmaca kazan', metric: 'hangmanWins', target: 1, reward: 380 },
  { id: 'q_review1', title: 'Verim Koruyucu: 1 müdür tekrarı yap', metric: 'reviewsDone', target: 1, reward: 260 },
  { id: 'q_a2', title: 'A2 Seviyesine Ulaş', metric: 'levelIndex', target: 1, reward: 280 },
  { id: 'q_b1', title: 'B1 Seviyesine Ulaş', metric: 'levelIndex', target: 2, reward: 750 },
  { id: 'q_b2', title: 'B2 / TestDaF Metropolüne Ulaş', metric: 'levelIndex', target: 3, reward: 2000 }
];

// Her binanın kelime havuzunu genişletilmiş Goethe + TAU listesiyle birleştir (~290+ kelime)
BUILDINGS.forEach((b) => {
  const extra = EXTRA_WORDS_BY_BUILDING[b.id];
  if (extra && extra.length) {
    b.words.push(...extra);
  }
});

export function getBuildingDef(id) {
  return BUILDINGS.find((b) => b.id === id);
}

export function getAllWords() {
  return BUILDINGS.flatMap((b) => b.words.map((w) => ({ ...w, buildingId: b.id, level: b.level })));
}
