// DeutschStadt — Almanca Etimoloji, Kök & Ek (Wortbildung) Analiz Motoru

const CURATED_ETYMOLOGY = {
  // A1 Bäckerei & Essen
  Brot: 'Eski Yüksek Almanca "brōt" (mayalanmış/pişmiş hamur) kökünden gelir; İngilizce "bread" ile aynı Cermen köküdür.',
  Brötchen: '"Brot" (ekmek) + "-chen" (küçültme eki) → "küçük ekmek". Almancada "-chen" ile biten tüm isimler daima "das" artikelini alır.',
  Kuchen: 'Eski Cermen "kōkō" (yuvarlak hamur) kökünden gelir; İngilizce "cake" ve "cook" (kochen) ile akrabadır.',
  Käse: 'Latince "caseus" (peynir) kelimesinden Eski Almancaya geçmiştir; İngilizce "cheese" ile aynı Latince köke dayanır.',
  Milch: 'Cermen kökü "*meluk" (sağmak / melken fiilinden) gelir; İngilizce "milk" ile doğrudan akrabadır.',
  Apfel: 'Ortak Hint-Avrupa/Cermen kökü "*apla-" (elma) → İngilizce "apple" ile aynı kökten gelir.',
  Besteck: '"bestecken" (kılıfa/kutuya yerleştirmek) fiilinden türemiştir; eskiden çatal-bıçak takımının taşındığı kılıfı anlatırdı.',
  Geschmack: '"Ge-" (topluluk/sonuç ön eki) + "schmecken" (tatmak) → "tat duyusu / lezzet".',
  probieren: 'Latince "probare" (denemek, test etmek) kökünden + "-ieren" fiil ekiyle Almancaya girmiştir.',
  satt: 'Hint-Avrupa "*sā-" (doymak) kökünden gelir; İngilizce "satisfied" ve "sad" kelimeleriyle tarihsel akrabadır.',
  Getränk: '"Ge-" ön eki + "trinken" (içmek) fiilinin gövdesinden türeyen isim → "içilen şey / içecek".',
  Gemüse: '"Ge-" + Eski Almanca "muos" (yemek/lapa) → "yemeklik bitkiler / sebze".',
  Obst: 'Eski Yüksek Almanca "obaz" (ek yemek / ana yemeğin yanında yenen meyve) kökünden gelir.',
  Kaffee: 'Arapça "qahwa" → Osmanlı Türkçesi "kahve" → İtalyanca "caffè" yoluyla Almancaya geçmiştir.',
  Rechnung: '"rechnen" (hesaplamak) + "-ung" isim eki → "hesap / fatura". "-ung" ile biten tüm isimler "die" alır.',
  backen: 'Hint-Avrupa "*bʰōg-" (ısıtmak, kızartmak) kökünden gelir; İngilizce "bake" ile aynı köktür.',
  bestellen: '"be-" ön eki + "stellen" (koymak/düzenlemek) → bir şeyi kendisi için ayırtmak / sipariş vermek.',

  // A1 Wohnhaus
  Wohnung: '"wohnen" (yaşamak/oturmak) + "-ung" eki → "yaşanılan yer / daire". "-ung" nedeniyle artikeli "die".',
  Schlüssel: '"schließen" (kilitlemek/kapatmak) fiilinin gövdesinden türemiştir → "kilidi açıp kapatan alet / anahtar".',
  Schublade: '"Schub" (itmek/çekmek, schieben fiilinden) + "Lade" (kutu/sandık) → "çekilip itilen kutu / çekmece".',
  Dachboden: '"Dach" (çatı) + "Boden" (zemin/kat) → "çatı altındaki zemin / çatı katı".',
  Klimaanlage: '"Klima" (iklim, Yunanca klima) + "Anlage" (tesisat/sistem) → "iklimlendirme sistemi / klima".',
  Fernbedienung: '"fern" (uzak) + "Bedienung" (hizmet/kullanım, bedienen fiilinden) → "uzaktan kumanda".',
  aufschließen: '"auf-" (açma yönü) + "schließen" (kilitlemek) → "kilidini açmak".',
  ausschlafen: '"aus-" (sonuna kadar/tamamlama) + "schlafen" (uyumak) → "uykusunu sonuna kadar almak".',
  Kühlschrank: '"kühl" (serin/soğuk) + "Schrank" (dolap) → "soğutucu dolap / buzdolabı".',
  Badezimmer: '"baden" (banyo yapmak) + "Zimmer" (oda) → "banyo odası".',
  Wohnzimmer: '"wohnen" (yaşamak) + "Zimmer" (oda) → "oturma odası".',
  Schlafzimmer: '"schlafen" (uyumak) + "Zimmer" (oda) → "yatak odası".',
  umziehen: '"um-" (yer/yön değiştirme) + "ziehen" (çekmek/gitmek) → "başka eve taşınmak".',
  Aufzug: '"auf-" (yukarı) + "Zug" (çekme, ziehen fiilinden) → "yukarı çeken mekanizma / asansör".',
  Nachbar: 'Eski Almanca "nāh" (yakın, nah) + "būr" (oturan/çiftçi) → "yakında oturan kişi / komşu". İngilizce "neighbor" ile aynı kök.',

  // A1 Bahnhof & Verkehr
  Fahrkarte: '"fahren" (gitmek/sürmek) + "Karte" (kart) → "yolculuk kartı / bilet".',
  Flughafen: '"Flug" (uçuş, fliegen fiilinden) + "Hafen" (liman) → "uçuş limanı / havalimanı".',
  Stau: '"stauen" (suyu/akışı durdurup biriktirmek) fiilinden → "trafiğin birikmesi / sıkışıklık".',
  Umleitung: '"um-" (etrafından dolaşma) + "Leitung" (yönlendirme, leiten fiilinden) → "alternatif yol / sapak".',
  Baustelle: '"bauen" (inşa etmek) + "Stelle" (yer/nokta) → "inşaat yeri".',
  Vorfahrt: '"vor-" (önde/önce) + "Fahrt" (sürüş, fahren fiilinden) → "öncelikli geçiş hakkı".',
  Zebrastreifen: '"Zebra" + "Streifen" (şerit) → siyah-beyaz çizgilerinden dolayı "yaya geçidi".',
  überqueren: '"über-" (karşı tarafa) + "quer" (enine/çapraz) → "karşıdan karşıya geçmek".',
  einsteigen: '"ein-" (içeri) + "steigen" (adım atmak/tırmanmak) → "araca binmek".',
  umsteigen: '"um-" (değiştirme) + "steigen" (binmek) → "başka araca aktarma yapmak".',
  aussteigen: '"aus-" (dışarı) + "steigen" (adım atmak) → "araçtan inmek".',
  Haltestelle: '"halten" (durmak) + "Stelle" (yer) → "durulan yer / durak".',
  Straßenbahn: '"Straße" (cadde) + "Bahn" (ray/hat) → "cadde raylı aracı / tramvay".',
  Verkehrsmittel: '"Verkehr" (trafik/ulaşım) + "Mittel" (araç/vasıta) → "ulaşım aracı".',
  Verspätung: '"ver-" + "spät" (geç) + "-ung" → "gecikme / rötar".',

  // Sprachschule & Rathaus (Genel)
  bedeuten: '"be-" + "deuten" (işaret etmek, göstermek; "deutsch" kelimesiyle aynı eski kök: halkın anladığı dil) → "anlamına gelmek".',
  erklären: '"er-" (tamamlama) + "klar" (açık/net) → "netleştirmek, açıklamak".',
  gehören: '"ge-" + "hören" (dinlemek/itaat etmek) → tarihsel olarak "birinin sözünü dinlemek" → "birine ait olmak".',
  plötzlich: 'Eski Almanca "plotz" (ani düşme/çarpma sesi — yansıma sözcük) + "-lich" → "birdenbire".',
  obwohl: '"ob" (eğer/olsa da) + "wohl" (gerçi/elbette) → "her ne kadar ... olsa da / -e rağmen".',
  Absicht: '"ab-" + "Sicht" (bakış, sehen fiilinden) → "gözünü diktiği hedef / niyet".',
  Unterschied: '"unter-" (arasında) + "scheiden" (ayırmak) → "iki şey arasındaki ayrım / fark".',
  Verantwortung: '"ver-" + "Antwort" (cevap) + "-ung" → "hesap/cevap verebilme durumu / sorumluluk".',
  heutzutage: '"heute" (bugün) + "zu Tage" (gün yüzünde/günlerde) → "günümüzde".',
  Missverständnis: '"miss-" (yanlış/olumsuz ön ek) + "Verständnis" (anlayış, verstehen fiilinden) → "yanlış anlaşılma".',
  Eindruck: '"ein-" (içeri) + "Druck" (baskı/iz) → "zihinde bırakılan iz / izlenim".',
  Gewohnheit: '"gewohnt" (alışık) + "-heit" isim eki → "alışkanlık". "-heit" alan isimler daima "die" alır.',

  // B1 Krankenhaus & Reisebüro
  Blutprobe: '"Blut" (kan) + "Probe" (örnek/deneme, Lat. proba) → "kan örneği / tahlili".',
  Röntgenbild: 'X-ışınlarını keşfeden Alman fizikçi Wilhelm Conrad Röntgen + "Bild" (görüntü) → "röntgen filmi".',
  Erleichterung: '"er-" + "leicht" (hafif) + "-ung" → "yükün hafiflemesi / rahatlama".',
  Aufenthaltsdauer: '"Aufenthalt" (kalış/ikamet) + "Dauer" (süre) → "kalış süresi".',
  Reiseführer: '"Reise" (seyahat) + "Führer" (rehber, führen=yönlendirmek) → "seyahat rehberi".',
  Sehenswürdigkeit: '"sehen" (görmek) + "würdig" (değer/layık) + "-keit" → "görülmeye değer yer".',
  Ermäßigung: '"er-" + "Maß" (ölçü) + "-igung" → "fiyatın ölçülü hale getirilmesi / indirim".',
  Versicherung: '"ver-" + "sicher" (güvenli) + "-ung" → "güvence altına alma / sigorta".',

  // B2 Business, Tech, Forschung & C1 Kultur
  Arbeitgeber: '"Arbeit" (iş) + "Geber" (veren, geben fiilinden) → "işi veren / işveren".',
  Arbeitnehmer: '"Arbeit" (iş) + "Nehmer" (alan, nehmen fiilinden) → "işi alan / çalışan".',
  Vorstellungsgespräch: '"Vorstellung" (kendini tanıtma) + "Gespräch" (görüşme) → "iş görüşmesi".',
  Lebenslauf: '"Leben" (hayat) + "Lauf" (akış/koşu) → "hayatın akışı / özgeçmiş (CV)".',
  Fortschritt: '"fort-" (ileriye doğru) + "Schritt" (adım) → "ileri adım / gelişme".',
  Meinungsumfrage: '"Meinung" (görüş) + "Umfrage" (etrafta soru sorma/anket) → "kamuoyu anketi".',
  Hochschulabschluss: '"Hochschule" (yüksekokul/üniversite) + "Abschluss" (bitirme/kapanış) → "üniversite diploması".',
  Wissenschaft: '"wissen" (bilmek) + "-schaft" (alan/bütünlük eki) → "bilgi bütünü / bilim".',

  // B1 Stripclub / Nachtleben & Reeperbahn
  Nachtleben: '"Nacht" (gece) + "Leben" (hayat) → "gece hayatı".',
  Türsteher: '"Tür" (kapı) + "stehen" (durmak) + "-er" → "kapıda duran görevli / bouncer".',
  Trinkgeld: '"trinken" (içmek) + "Geld" (para) → eskiden hizmet edene bir içecek ısmarlama parası ("bahşiş").',
  Bühne: 'Eski Yüksek Almanca "büne" (yükseltilmiş ahşap zemin/platform) kökünden gelir → "sahne".',
  Eintritt: '"ein-" (içeri) + "Tritt" (adım, treten fiilinden) → "içeri adım atma / giriş ücreti".',
  Garderobe: 'Fransızca "garder" (korumak) + "robe" (giysi) → "giysilerin korunduğu yer / vestiyer".',
  Stammgast: '"Stamm" (ağaç gövdesi / kalıcı kök) + "Gast" (misafir) → "sürekli gelen misafir / müdavim".',
  Scheinwerferlicht: '"Schein" (parıltı) + "werfen" (atmak) + "Licht" (ışık) → "spot ışığı".',
  Stimmung: '"stimmen" (müzik aletini akort etmek) + "-ung" → "ortamın uyumu / atmosfer". "-ung" daima "die" alır.',
  Reeperbahn: 'Aşağı Almanca "Reep" (gemi halatı) + "Bahn" (uzun yol) → eskiden gemi halatlarının örüldüğü uzun cadde.',
  Rotlichtviertel: '"rot" (kırmızı) + "Licht" (ışık) + "Viertel" (mahalle/çeyrek) → "kırmızı fener bölgesi".',
  Warteschlange: '"warten" (beklemek) + "Schlange" (yılan) → yılan gibi kıvrılan bekleme kuyruğu.',
  Sperrstunde: '"sperren" (kapatmak/kilitlemek) + "Stunde" (saat) → "kapanış saati".',
  Tanzfläche: '"tanzen" (dans etmek) + "Fläche" (yüzey/alan) → "dans pisti".',
  Mischpult: '"mischen" (karıştırmak) + "Pult" (masa/kürsü) → "ses karıştırma masası / DJ mikseri".',
  Gästeliste: '"Gäste" (misafirler) + "Liste" (liste) → "davetli listesi".',
  Kleiderordnung: '"Kleider" (giysiler) + "Ordnung" (düzen/kural) → "kıyafet kuralı / dresscode".',
  Barhocker: '"Bar" + "Hocker" (tabure, hocken=oturmak/çömelmek fiilinden) → "bar taburesi".',
  Feierabend: '"Feier" (dinlenme/kutlama) + "Abend" (akşam) → iş bitimi sonrası akşam dinlenmesi.',
  Lautstärke: '"laut" (sesli/yüksek) + "Stärke" (güç/şiddet) → "ses yüksekliği".',
  feiern: 'Latince "feriae" (bayram/tatil günleri) kelimesinden Eski Almancaya geçmiştir.',
  anstoßen: '"an-" (temas) + "stoßen" (hafifçe vurmak/dokundurmak) → "kadeh tokuşturmak".',
  reinlassen: '"rein-" (herein = içeri) + "lassen" (bırakmak/izin vermek) → "içeri almak".'
};

export function getEtymologyExplanation(word, level = 'A1') {
  const raw = word.german || '';
  const clean = raw.replace(/\s*\(.*?\)/g, '').trim();

  // 1. Önce özenle hazırlanmış etimoloji sözlüğüne bak
  if (CURATED_ETYMOLOGY[clean]) {
    return CURATED_ETYMOLOGY[clean];
  }

  // 2. Özel dil yapılarına göre (NVV, Deyim, Redemittel, Dönüşlü, Edatlı Fiil) etimolojik & yapısal çözümleme
  if (word.type === 'nvv') {
    const parts = clean.split(' ');
    const verb = parts[parts.length - 1];
    return `Bu bir Nomen-Verb-Verbindung (NVV) kalıbıdır: Anlam ağırlığı isimde, dilbilgisi yükü ise işlev fiilindedir ("${verb}"). B2/TestDaF yazımında tek fiil yerine bu yapı akademik üslup kazandırır.`;
  }
  if (word.type === 'idiom') {
    return `Almanca mecazi bir deyimdir (Redewendung): Kelimelerin birebir sözlük anlamından değil, günlük hayattaki somut bir görüntü/benzetmeden türemiştir ("${clean}").`;
  }
  if (word.type === 'redemittel') {
    return `TestDaF / DSH akademik metin ve sunumlarında kullanılan kalıp ifadedir. Cümleler arası mantıksal geçişi ve nesnel (objektif) akademik tonu sağlar.`;
  }
  if (word.type === 'reflexive') {
    const baseVerb = clean.replace(/^sich\s+/, '');
    return `"sich" dönüşlü zamiri eylemin özneye (kişinin kendisine) geri döndüğünü gösterir ("${baseVerb}"). Cümlede özneye göre mich/dich/sich/uns şeklinde çekimlenir.`;
  }
  if (word.type === 'prep_verb') {
    const hasAkk = raw.includes('Akk');
    const hasDat = raw.includes('Dat');
    const caseNote = hasAkk ? 'Akkusativ (-i hali)' : hasDat ? 'Dativ (-e/-de hali)' : 'sabit hal';
    return `Sabit edatlı fiil (Verb mit Präposition): Fiilin anlamı yanındaki edatla bütünleşmiştir ve her zaman ${caseNote} gerektirir.`;
  }

  // 3. Morfolojik Kök / Ek / Artikel Kuralı Analizi (her kelimeye özel akıllı çözümleme)
  const notes = [];
  if (clean.endsWith('ung')) {
    notes.push(`"-ung" eki fiilden isim türetir ve Almancada "-ung" ile biten tüm isimler daima "die" artikeli alır.`);
  } else if (clean.endsWith('heit') || clean.endsWith('keit')) {
    notes.push(`"-heit / -keit" soyut isim yapım ekidir (Türkçedeki "-lık/-lik" gibi) ve daima "die" artikeli alır.`);
  } else if (clean.endsWith('schaft')) {
    notes.push(`"-schaft" topluluk veya durum bildiren isim ekidir ve daima "die" artikeli alır.`);
  } else if (clean.endsWith('chen') || clean.endsWith('lein')) {
    notes.push(`"-chen / -lein" küçültme ekidir ve daima "das" artikeli alır.`);
  } else if (clean.endsWith('ieren')) {
    notes.push(`"-ieren" eki Latince veya Fransızca kökenli fiilleri Almancaya uyarlar (Perfekt halinde "ge-" almaz).`);
  }

  const prefixes = [
    ['ver-', 'ver', 'değişim, tamamlama veya tersine çevirme anlamı katan ayrılmaz ön ek'],
    ['be-', 'be', 'fiili geçişli (nesne alan) yapan ayrılmaz ön ek'],
    ['er-', 'er', 'sonuca ulaşma veya başlangıç bildiren ayrılmaz ön ek'],
    ['ent-', 'ent', 'uzaklaştırma veya ayırma bildiren ayrılmaz ön ek'],
    ['auf-', 'auf', 'yukarı veya açma yönü veren ayrılabilen ön ek'],
    ['aus-', 'aus', 'dışarı veya sonuna kadar tamamlama bildiren ayrılabilen ön ek'],
    ['ab-', 'ab', 'ayrılma veya azalma bildiren ayrılabilen ön ek'],
    ['an-', 'an', 'yaklaşma veya başlatma bildiren ayrılabilen ön ek'],
    ['um-', 'um', 'etrafında dönme veya değiştirme bildiren ön ek'],
    ['über-', 'über', 'üstünden geçme veya aşma bildiren ön ek'],
    ['vor-', 'vor', 'önde olma veya önceden yapma bildiren ön ek'],
    ['zusammen-', 'zusammen', '"birlikte / bir araya" anlamı katan ön ek']
  ];

  const lower = clean.toLowerCase();
  for (const [label, pfx, desc] of prefixes) {
    if (lower.startsWith(pfx) && lower.length > pfx.length + 3) {
      const stem = clean.slice(pfx.length);
      notes.push(`"${label}" (${desc}) + "${stem}" kökünden oluşur.`);
      break;
    }
  }

  if (notes.length) return notes.join(' ');

  if (word.article) {
    return `Temel Cermen/Almanca köklü isim (${word.article} ${clean}). ${level === 'A1' ? 'Artikeliyle birlikte sesli tekrar etmek kalıcı hafızayı hızlandırır.' : 'Bağlam içinde artikeli ve çekimiyle birlikte öğrenilmesi önerilir.'}`;
  }

  return `Almanca temel kök yapılı ${word.type === 'verb' ? 'fiil' : 'sözcük'} ("${clean}"). Örnek cümledeki kullanım kalıbıyla birlikte zihne yerleşir.`;
}

export function getLevelGuidance(word, userLevel = 'A1') {
  if (userLevel === 'A1') {
    if (word.article) {
      return `A1 İpucu: Bu kelimeyi tek başına "${word.german}" değil, mutlaka artikeliyle "${word.article} ${word.german}" şeklinde blok olarak ezberle.`;
    }
    return `A1 İpucu: Günlük kısa cümlelerde bu kelimeyi özne + fiil sırasıyla sesli kurmaya çalış.`;
  }
  if (userLevel === 'B1') {
    return `B1 İpucu: Konuşma ve yazmada (Stufenprüfung) bu ifadeyi "weil / obwohl / deshalb" gibi bağlaçlarla yan cümle içinde kullanabilirsin.`;
  }
  return `B2/TestDaF İpucu: Sınavda (SA/MA) tekdüze basit kelimeler yerine bu ifadeyi kullanmak dil puanını (Wortschatz) doğrudan yükseltir.`;
}
