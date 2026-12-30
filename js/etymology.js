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
  backen: 'Hint-Avrupa "*bhog-" (ısıtmak, kızartmak) kökünden gelir; İngilizce "bake" ile aynı köktür.',
  bestellen: '"be-" ön eki + "stellen" (koymak/düzenlemek) → bir şeyi kendisi için ayırtmak / sipariş vermek.',
  Tee: 'Çince (Min Nan lehçesi) "tê" kelimesinden Hollandalı denizciler yoluyla Avrupa dillerine geçmiştir.',
  Ei: 'Ortak Hint-Avrupa kökü "*ōwyóm" (yumurta) → Eski Almanca "ei", İngilizce "egg" ile akrabadır.',
  Fisch: 'Cermen kökü "*fiskaz" (balık) → İngilizce "fish" ve Latince "piscis" ile aynı Hint-Avrupa kökünden gelir.',
  Wasser: 'Hint-Avrupa "*wódr̥" (su) kökünden gelir; İngilizce "water" ile doğrudan akrabadır.',
  Fleisch: 'Eski Yüksek Almanca "fleisk" (et, kesilmiş parça) kökünden gelir; İngilizce "flesh" ile aynı köktür.',
  Salz: 'Hint-Avrupa "*sāl-" (tuz) kökünden gelir; İngilizce "salt" ve Latince "sal" (salata/maaş=salary) ile akrabadır.',
  Zucker: 'Sanskritçe "śarkarā" → Arapça "sukkar" → İtalyanca "zucchero" yoluyla Almancaya geçmiştir (Türkçe "şeker" ile aynı kök).',
  Butter: 'Yunanca "boutyron" (inek peyniri) → Latince "butyrum" → Eski Almanca "butera" üzerinden gelmiştir.',
  hungrig: '"Hunger" (açlık) + "-ig" (sıfat yapım eki) → "aç". İngilizce "hungry" ile aynı Cermen köküdür.',
  Zimmer: 'Eski Almanca "zimbar" (yapı kerestesi, İngilizce "timber") → keresteden yapılmış bölme / oda.',
  Küche: 'Latince "coquina" (pişirme yeri, kochen fiiliyle akraba) kelimesinden Eski Almancaya geçmiştir; İngilizce "kitchen" ile aynı köktür.',
  Balkon: 'İtalyanca "balcone" (ahşap kirişli çıkma; eski Cermen "Balken"=kiriş kelimesinden türemiştir) yoluyla Almancaya dönmüştür.',
  Miete: 'Eski Yüksek Almanca "mieta" (karşılık/ücret) kökünden gelir → "kira".',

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
  aufpassen: '"auf-" (yukarı/dikkat yönü) + "passen" (gözetmek / uymak, Fr. passer) → "dikkatini verip gözetmek / dersi dinlemek".',
  wiederholen: '"wieder" (tekrar/yeniden) + "holen" (getirmek/almak) → "tekrar geri getirmek / tekrar etmek".',
  verstehen: '"ver-" (tamamlama) + "stehen" (durmak) → tarihsel olarak "bir şeyin önünde/yanında durup kavramak" → "anlamak".',
  erledigen: '"er-" (tamamlama) + "ledig" (serbest/boş) → "bir işi bitirip kendini ondan serbest bırakmak / halletmek".',
  vorschlagen: '"vor-" (öne) + "schlagen" (vurmak/sürmek) → "bir fikri öne sürmek / önermek".',
  ausreichen: '"aus-" (sonuna kadar) + "reichen" (uzanmak/yetmek) → "tamamen yetmek / yeterli olmak".',
  empfehlen: '"emp-" + eski "fehlen" (emanet etmek) → "birini/bir şeyi güvenle tavsiye etmek".',
  überraschen: '"über-" (üzerinden/aniden) + "rasch" (hızlı/çabuk) → "beklenmedik anda çabucak yakalamak / şaşırtmak".',
  abholen: '"ab-" (bir yerden) + "holen" (gidip getirmek) → "birini veya bir şeyi gidip almak / karşılamak".',
  abfahren: '"ab-" (ayrılma) + "fahren" (sürmek/gitmek) → "istasyondan hareket etmek / kalkmak".',
  aufräumen: '"auf-" (yukarı/düzenleme) + "räumen" (boşaltmak/temizlemek, Raum=oda kökünden) → "ortalığı toplamak".',
  zurückgeben: '"zurück" (geri) + "geben" (vermek) → "geri vermek / iade etmek".',
  anprobieren: '"an-" (üzerine) + "probieren" (denemek, Lat. probare) → "kıyafeti üzerine giyip denemek".',
  überweisen: '"über-" (karşıya) + "weisen" (yönlendirmek) → "parayı karşı hesaba aktarmak / havale etmek".',
  abheben: '"ab-" (aşağı/ayırma) + "heben" (kaldırmak) → "hesaptan para çekmek" (ayrıca uçak için havalanmak).',
  besorgen: '"be-" + "sorgen" (ilgilenmek/sağlamak) → "bir şeyi temin edip almak".',
  ausschalten: '"aus-" (kapalı/dışarı) + "schalten" (anahtarı çevirmek/kumanda etmek) → "cihazı kapatmak".',
  mitmachen: '"mit-" (birlikte) + "machen" (yapmak) → "başkalarıyla birlikte katılmak".',
  untersuchen: '"unter-" (altında/derininde) + "suchen" (aramak) → "derinlemesine incelemek / muayene etmek".',
  verschreiben: '"ver-" + "schreiben" (yazmak) → doktorun hasta için "reçete yazması".',
  vermeiden: '"ver-" + "meiden" (uzak durmak/sakınmak) → "kaçınmak / önlemek".',
  erlauben: 'Eski Cermen "laub" (onay/sevgi, "glauben" ve "Urlaub" ile akraba) → "izin vermek".',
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
  // A2 Sportstadion & Einkaufszentrum (Netzwerk Neu A2)
  verlieren: '"ver-" (kayıp/uzaklaşma ön eki) + eski Cermen "*-leusan" (çözmek/ayırmak, İng. "lose" ile aynı kök) → "kaybetmek". (Öz Cermen köklüdür, Latince "-ieren" eki değildir.)',
  Rucksack: '"Rücken" (sırt) + "Sack" (çuval/torba) → "sırt çantası". (İngilizceye de Almancadan birebir geçmiştir.)',
  Trainer: 'İngilizce "to train" (eğitmek/çalıştırmak; Latince "trahere"=çekmek kökünden) → "antrenör / çalıştırıcı".',
  häufig: '"Haufen" (yığın/çokluk) + "-ig" sıfat eki → "yığınla / sık sık".',
  geschehen: '"ge-" (ayrılmaz ön ek — bu yüzden Perfekt\'te ikinci bir ge- almaz!) + eski Cermen "*skehanan" (aniden ortaya çıkmak) → "olmak / meydana gelmek".',
  Sportverein: '"Sport" + "Verein" (birlik/dernek, "ein"=bir kökünden) → "spor kulübü".',
  Mannschaft: '"Mann" (kişi/insan) + "-schaft" (topluluk eki) → "ekip / takım". "-schaft" alan tüm isimler "die" alır.',
  Wettkampf: '"Wette" (iddia/yarış) + "Kampf" (mücadele) → "müsabaka / yarışma".',
  Zuschauer: '"zu-" (yönelme) + "schauen" (bakmak/izlemek) + "-er" → "izleyen kişi / seyirci".',
  Niederlage: '"nieder" (aşağı) + "Lage" (düşme/konum, liegen fiilinden) → "yere düşme / yenilgi".',
  Schwimmbad: '"schwimmen" (yüzmek) + "Bad" (banyo/havuz) → "yüzme havuzu".',
  Schläger: '"schlagen" (vurmak) + "-er" (alet eki) → "topa vurma aleti / raket".',
  Ausflug: '"aus-" (dışarı) + "Flug" (uçuş, fliegen fiilinden) → "kısa süreli dışarı çıkma / günübirlik gezi".',
  Freizeit: '"frei" (serbest/boş) + "Zeit" (zaman) → "boş zaman".',
  Einkaufszentrum: '"Einkauf" (alışveriş) + "Zentrum" (merkez, Lat. centrum) → "alışveriş merkezi".',
  Angebot: '"an-" + "bieten" (sunmak) fiilinin gövdesinden → "sunulan fırsat / kampanya / teklif".',
  Rabatt: 'İtalyanca "rabatto" (fiyattan aşağı indirme, abbatere) → "indirim".',
  Kassenzettel: '"Kasse" (kasa, İt. cassa) + "Zettel" (küçük kâğıt/fiş) → "alışveriş fişi".',
  Überweisung: '"über-" (karşıya) + "weisen" (yönlendirmek) + "-ung" → "parayı karşı hesaba yönlendirme / havale".',
  Geldautomat: '"Geld" (para) + "Automat" (otomatik makine, Yunanca automatos) → "bankamatik / ATM".',
  umtauschen: '"um-" (değiştirme) + "tauschen" (takas etmek) → "ürünü değiştirmek".',
  Bargeld: '"bar" (açık/hazır/çıplak) + "Geld" (para) → "elle tutulan hazır para / nakit".',
  Bildschirm: '"Bild" (görüntü) + "Schirm" (perde/siper) → "görüntü perdesi / ekran".',
  Flohmarkt: '"Floh" (pire) + "Markt" (pazar) → Fransızca "marché aux puces" çevirisinden "bit pazarı".',
  kostenlos: '"Kosten" (masraf/ücret) + "-los" (-sız/-siz eki) → "ücretsiz".',
  ausverkauft: '"aus-" (tükenene kadar) + "verkauft" (satılmış) → "stokta kalmamış / tükenmiş".',
  herunterladen: '"herunter" (aşağıya doğru) + "laden" (yüklemek) → "bilgisayara/telefona indirmek (download)".',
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
  } else if (clean.endsWith('ieren') && !['verlieren', 'frieren', 'erfrieren'].includes(clean.toLowerCase())) {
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

  const STEM_GLOSSARY = {
    passen: 'gözetmek / uymak',
    holen: 'gidip getirmek / almak',
    nehmen: 'almak',
    geben: 'vermek',
    stellen: 'koymak / yerleştirmek',
    legen: 'yatırmak / koymak',
    setzen: 'oturtmak / koymak',
    machen: 'yapmak',
    gehen: 'gitmek / yürümek',
    kommen: 'gelmek',
    fahren: 'sürmek / araçla gitmek',
    steigen: 'tırmanmak / yükselmek',
    ziehen: 'çekmek',
    lassen: 'bırakmak / izin vermek',
    schlagen: 'vurmak',
    tragen: 'taşımak',
    bringen: 'getirmek',
    halten: 'tutmak / durmak',
    bleiben: 'kalmak',
    schlafen: 'uyumak',
    räumen: 'boşaltmak / toplamak',
    kaufen: 'satın almak',
    tauschen: 'takas etmek / değiştirmek',
    schalten: 'açıp kapamak / kumanda etmek',
    laden: 'yüklemek',
    sorgen: 'ilgilenmek / endişelenmek',
    zahlen: 'ödemek',
    schreiben: 'yazmak',
    lesen: 'okumak',
    sehen: 'görmek',
    hören: 'duymak / dinlemek',
    sprechen: 'konuşmak',
    denken: 'düşünmek',
    finden: 'bulmak',
    stehen: 'ayakta durmak',
    liegen: 'yatmak / bulunmak',
    sitzen: 'oturmak',
    kennen: 'tanımak',
    wissen: 'bilmek',
    führen: 'yönlendirmek / liderlik etmek',
    weisen: 'göstermek / yönlendirmek',
    treffen: 'buluşmak / isabet ettirmek',
    laufen: 'koşmak / yürümek',
    springen: 'zıplamak',
    suchen: 'aramak',
    rechnen: 'hesaplamak',
    stimmen: 'doğru olmak / akort etmek',
    bauen: 'inşa etmek',
    wohnen: 'ikamet etmek / yaşamak',
    schließen: 'kapatmak / kilitlemek',
    drücken: 'bastırmak',
    werfen: 'atmak / fırlatmak',
    wenden: 'çevirmek / döndürmek',
    trinken: 'içmek',
    essen: 'yemek',
    backen: 'fırında pişirmek',
    stoßen: 'itmek / çarpmak',
    warten: 'beklemek',
    sperren: 'kilitlemek / kapatmak',
    reichen: 'uzanmak / yetmek',
    meiden: 'uzak durmak / sakınmak',
    gleichen: 'benzemek / eşitlemek',
    heben: 'kaldırmak',
    schieben: 'itmek',
    treten: 'adım atmak / basmak',
    fallen: 'düşmek',
    brechen: 'kırmak',
    teilen: 'bölmek / paylaşmak',
    binden: 'bağlamak',
    greifen: 'kavramak / tutmak',
    hängen: 'asmak / asılı durmak',
    messen: 'ölçmek',
    fassen: 'kavramak / tutmak',
    folgen: 'takip etmek',
    schützen: 'korumak',
    nutzen: 'kullanmak / faydalanmak',
    prüfen: 'kontrol etmek / sınamak',
    bilden: 'oluşturmak / eğitmek',
    wirken: 'etki etmek',
    lösen: 'çözmek',
    stören: 'rahatsız etmek',
    schaffen: 'başarmak / yaratmak',
    decken: 'örtmek / karşılamak',
    arbeiten: 'çalışmak',
    lernen: 'öğrenmek',
    spielen: 'oynamak',
    leben: 'yaşamak',
    helfen: 'yardım etmek',
    zeigen: 'göstermek',
    fragen: 'sormak',
    antworten: 'cevap vermek',
    probieren: 'denemek',
    schicken: 'göndermek',
    melden: 'bildirmek',
    ändern: 'değiştirmek',
    bieten: 'sunmak',
    kauf: 'alım / alışveriş',
    fahrt: 'sürüş / yolculuk',
    kunft: 'geliş / varış',
    gabe: 'verme / teslim',
    sicht: 'bakış / görüş',
    druck: 'baskı / iz',
    trag: 'taşıma / tutar',
    schlag: 'vuruş / öneri',
    stand: 'durum / konum',
    fall: 'düşüş / durum',
    gang: 'gidiş / yürüyüş',
    flug: 'uçuş',
    zug: 'çekme / tren',
    tritt: 'adım',
    schluss: 'kapanış / bitiş',
    halt: 'duruş / tutuş',
    sicher: 'güvenli / emin',
    klar: 'açık / net',
    spät: 'geç',
    leicht: 'hafif / kolay',
    lang: 'uzun',
    kurz: 'kısa',
    neu: 'yeni',
    alt: 'eski / yaşlı',
    groß: 'büyük',
    klein: 'küçük',
    gut: 'iyi',
    schlecht: 'kötü'
  };

  const lower = clean.toLowerCase();
  for (const [label, pfx, desc] of prefixes) {
    if (lower.startsWith(pfx) && lower.length > pfx.length + 3) {
      const stem = clean.slice(pfx.length);
      const stemLow = stem.toLowerCase();
      const gloss = STEM_GLOSSARY[stemLow] || STEM_GLOSSARY[stemLow.replace(/(ung|heit|keit|er|in|en)$/, '')] || null;
      const stemText = gloss ? `"${stem}" (${gloss})` : `"${stem}"`;
      notes.push(`"${label}" (${desc}) + ${stemText} kökünden oluşur.`);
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
      return `Bu kelimeyi tek başına "${word.german}" değil, mutlaka artikeliyle "${word.article} ${word.german}" şeklinde blok olarak ezberle.`;
    }
    return `Günlük kısa cümlelerde bu kelimeyi özne + fiil sırasıyla sesli kurmaya çalış.`;
  }
  if (userLevel === 'A2') {
    return `Günlük deneyimlerini anlatırken bu kelimeyi Perfekt (geçmiş zaman) ve "weil / dass" yan cümleleriyle birlikte kullanmaya çalış.`;
  }
  if (userLevel === 'B1') {
    return `Konuşma ve yazmada (Stufenprüfung) bu ifadeyi "weil / obwohl / deshalb" gibi bağlaçlarla yan cümle içinde kullanabilirsin.`;
  }
  return `Sınavda (SA/MA) tekdüze basit kelimeler yerine bu ifadeyi kullanmak dil puanını (Wortschatz) doğrudan yükseltir.`;
}

// Almanca Fiil Zamanları (Präteritum & Perfekt) — Güçlü/Düzensiz/sein-yardımcılı Fiiller + Akıllı Düzenli Çekim
const CURATED_VERB_FORMS = {
  backen: { prat: 'buk / backte', perf: 'hat gebacken' },
  aufschließen: { prat: 'schloss auf', perf: 'hat aufgeschlossen' },
  ausschlafen: { prat: 'schlief aus', perf: 'hat ausgeschlafen' },
  umziehen: { prat: 'zog um', perf: 'ist umgezogen' },
  einsteigen: { prat: 'stieg ein', perf: 'ist eingestiegen' },
  umsteigen: { prat: 'stieg um', perf: 'ist umgestiegen' },
  aussteigen: { prat: 'stieg aus', perf: 'ist ausgestiegen' },
  abfahren: { prat: 'fuhr ab', perf: 'ist abgefahren' },
  geschehen: { prat: 'geschah', perf: 'ist geschehen' },
  vorschlagen: { prat: 'schlug vor', perf: 'hat vorgeschlagen' },
  empfehlen: { prat: 'empfahl', perf: 'hat empfohlen' },
  verstehen: { prat: 'verstand', perf: 'hat verstanden' },
  gewinnen: { prat: 'gewann', perf: 'hat gewonnen' },
  verlieren: { prat: 'verlor', perf: 'hat verloren' },
  schwimmen: { prat: 'schwamm', perf: 'ist geschwommen' },
  laufen: { prat: 'lief', perf: 'ist gelaufen' },
  springen: { prat: 'sprang', perf: 'ist gesprungen' },
  klettern: { prat: 'kletterte', perf: 'ist geklettert' },
  zurückgeben: { prat: 'gab zurück', perf: 'hat zurückgegeben' },
  überweisen: { prat: 'überwies', perf: 'hat überwiesen' },
  abheben: { prat: 'hob ab', perf: 'hat abgehoben' },
  herunterladen: { prat: 'lud herunter', perf: 'hat heruntergeladen' },
  verschreiben: { prat: 'verschrieb', perf: 'hat verschrieben' },
  leiden: { prat: 'litt', perf: 'hat gelitten' },
  verlaufen: { prat: 'verlief sich', perf: 'hat sich verlaufen' },
  teilnehmen: { prat: 'nahm teil', perf: 'hat teilgenommen' },
  vergleichen: { prat: 'verglich', perf: 'hat verglichen' },
  bewerben: { prat: 'bewarb sich', perf: 'hat sich beworben' },
  vermeiden: { prat: 'vermied', perf: 'hat vermieden' },
  anstoßen: { prat: 'stieß an', perf: 'hat angestoßen' },
  reinlassen: { prat: 'ließ rein', perf: 'hat reingelassen' },
  entscheiden: { prat: 'entschied', perf: 'hat entschieden' },
  beitragen: { prat: 'trug bei', perf: 'hat beigetragen' },
  abhängen: { prat: 'hing ab', perf: 'hat abgehangen' },
  bestehen: { prat: 'bestand', perf: 'hat bestanden' },
  beginnen: { prat: 'begann', perf: 'hat begonnen' },
  finden: { prat: 'fand', perf: 'hat gefunden' },
  sprechen: { prat: 'sprach', perf: 'hat gesprochen' },
  denken: { prat: 'dachte', perf: 'hat gedacht' },
  wissen: { prat: 'wusste', perf: 'hat gewusst' },
  helfen: { prat: 'half', perf: 'hat geholfen' },
  bitten: { prat: 'bat', perf: 'hat gebeten' },
  halten: { prat: 'hielt', perf: 'hat gehalten' },
  ziehen: { prat: 'zog', perf: 'hat gezogen' },
  treffen: { prat: 'traf', perf: 'hat getroffen' },
  nehmen: { prat: 'nahm', perf: 'hat genommen' },
  geben: { prat: 'gab', perf: 'hat gegeben' },
  kommen: { prat: 'kam', perf: 'ist gekommen' },
  gehen: { prat: 'ging', perf: 'ist gegangen' },
  bleiben: { prat: 'blieb', perf: 'ist geblieben' },
  fahren: { prat: 'fuhr', perf: 'ist gefahren' },
  fliegen: { prat: 'flog', perf: 'ist geflogen' },
  schreiben: { prat: 'schrieb', perf: 'hat geschrieben' },
  lesen: { prat: 'las', perf: 'hat gelesen' },
  sehen: { prat: 'sah', perf: 'hat gesehen' },
  essen: { prat: 'aß', perf: 'hat gegessen' },
  trinken: { prat: 'trank', perf: 'hat getrunken' },
  schlafen: { prat: 'schlief', perf: 'hat geschlafen' },
  tragen: { prat: 'trug', perf: 'hat getragen' },
  stehen: { prat: 'stand', perf: 'hat gestanden' },
  liegen: { prat: 'lag', perf: 'hat gelegen' },
  sitzen: { prat: 'saß', perf: 'hat gesessen' },
  streiten: { prat: 'stritt', perf: 'hat gestritten' },
  wenden: { prat: 'wandte / wendete', perf: 'hat gewandt / gewendet' },
  erkennen: { prat: 'erkannte', perf: 'hat erkannt' },
  verbringen: { prat: 'verbrachte', perf: 'hat verbracht' },
  einladen: { prat: 'lud ein', perf: 'hat eingeladen' }
};

const SEPARABLE_PFX = [
  'zurück', 'herunter', 'zusammen', 'weiter', 'wieder', 'vorbei', 'teil',
  'auf', 'aus', 'ein', 'mit', 'vor', 'weg', 'ab', 'an', 'um', 'zu', 'bei', 'rein', 'fest'
];
const INSEPARABLE_PFX = ['be', 'emp', 'ent', 'er', 'ge', 'miss', 'ver', 'zer', 'über', 'unter', 'wieder'];

export function getVerbForms(word) {
  if (!word || !['verb', 'reflexive', 'prep_verb'].includes(word.type)) return null;
  const raw = (word.german || '').replace(/\s*\(.*?\)/g, '').trim();
  if (!raw) return null;

  const isReflexive = raw.startsWith('sich ');
  const withoutSich = isReflexive ? raw.slice(5).trim() : raw;
  // İlk kelime fiilin kendisidir (edatlı fiillerde: "achten auf" -> "achten")
  const verb = withoutSich.split(/\s+/)[0].toLowerCase();
  if (!verb || verb.length < 3) return null;

  if (CURATED_VERB_FORMS[verb]) {
    const f = CURATED_VERB_FORMS[verb];
    // Reflexive ise ve tabloda zaten "sich" yoksa ekle
    if (isReflexive && !f.prat.includes('sich')) {
      return { prat: `${f.prat} sich`, perf: f.perf.replace(/^(hat|ist)\s+/, '$1 sich ') };
    }
    return f;
  }

  // Düzenli (zayıf / schwach) fiil morfolojik çekimi
  const refl = isReflexive ? ' sich' : '';
  const isIeren = verb.endsWith('ieren');
  const stem = verb.endsWith('en') ? verb.slice(0, -2) : verb.endsWith('n') ? verb.slice(0, -1) : verb;
  const needsE = /(t|d|chn|ffn|tm|gn)$/.test(stem);
  const tEnd = needsE ? 'et' : 't';
  const teEnd = needsE ? 'ete' : 'te';

  // 1. Ayrılmaz ön ekler (be-, ver-, er-, ent-, emp-, ge-, zer-, über-, unter-) veya -ieren
  if (isIeren || INSEPARABLE_PFX.some((p) => verb.startsWith(p) && verb.length > p.length + 3 && p !== 'wieder')) {
    return {
      prat: `${stem}${teEnd}${refl}`,
      perf: `hat${refl} ${stem}${tEnd}`
    };
  }
  if (verb === 'wiederholen') {
    return { prat: 'wiederholte', perf: 'hat wiederholt' };
  }

  // 2. Ayrılabilen ön ekler (auf-, aus-, ein-, ab-, an-, mit-, vor-, um-, zurück-, ...)
  for (const p of SEPARABLE_PFX) {
    if (verb.startsWith(p) && verb.length > p.length + 3) {
      const rest = verb.slice(p.length);
      const rStem = rest.endsWith('en') ? rest.slice(0, -2) : rest.slice(0, -1);
      const rNeedsE = /(t|d|chn|ffn|tm|gn)$/.test(rStem);
      const rT = rNeedsE ? 'et' : 't';
      const rTe = rNeedsE ? 'ete' : 'te';
      const pp = rest.endsWith('ieren') ? `${p}${rStem}${rT}` : `${p}ge${rStem}${rT}`;
      return {
        prat: `${rStem}${rTe}${refl} ${p}`,
        perf: `hat${refl} ${pp}`
      };
    }
  }

  // 3. Standart düzenli fiil (ör. kaufen -> kaufte, hat gekauft)
  return {
    prat: `${stem}${teEnd}${refl}`,
    perf: `hat${refl} ge${stem}${tEnd}`
  };
}
