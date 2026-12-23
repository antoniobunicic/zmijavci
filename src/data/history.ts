import type { ImageMetadata } from 'astro';
import type { Localized } from '../i18n/ui';
import basilica from '../assets/images/bazilika.webp';
import stecci from '../assets/images/stecci-brizine.webp';
import bridge from '../assets/images/zmijavacki-most.webp';
import cross from '../assets/images/kriz.webp';
import advent from '../assets/images/advent-panorama.webp';
import fortress from '../assets/images/izlet-topana.jpg';
import rampart from '../assets/images/povijest/liskovac.webp';
import diana from '../assets/images/povijest/dijana.webp';
import river from '../assets/images/povijest/matica.webp';
import bublin from '../assets/images/povijest/bublin.webp';
import stecak from '../assets/images/povijest/stecak.webp';
import map1675 from '../assets/images/povijest/karta-1675.webp';
import cliff from '../assets/images/povijest/topana.webp';
import petrovica from '../assets/images/povijest/petrovica-mlinica.webp';
import padica from '../assets/images/povijest/padica-mlinica.webp';
import djogica from '../assets/images/povijest/djogica-mlinica.webp';
import costume from '../assets/images/povijest/nosnja.webp';
import women from '../assets/images/povijest/zene.webp';
import musicians from '../assets/images/povijest/sviraci.webp';
import church from '../assets/images/povijest/crkva.webp';
import map1909 from '../assets/images/povijest/karta-1909.webp';
import oldHouses from '../assets/images/povijest/stare-kuce.webp';
import oldHouse from '../assets/images/povijest/stara-kuca.webp';
import mercedes from '../assets/images/povijest/mercedes.webp';
import train from '../assets/images/povijest/vlak.webp';

/** Zapis u kronici: kad se dogodilo ili gdje je nalazište, i što se o tome zna. */
interface ChronicleNote {
  when: Localized;
  what: Localized;
}

export interface Picture {
  /** Ime rasporeda u src/scripts/history/route.ts. */
  key: string;
  src: ImageMetadata;
  alt: Localized;
  /** Bez potpisa je slika koju opisuje potpis one ispred nje. */
  caption?: Localized;
}

export interface Era {
  id: string;
  /** Godina na brojaču dok se putuje između dva doba. Negativna je prije Krista. */
  year: number;
  /** Goleme brojke koje u letu stoje iza slike. */
  sign: Localized;
  /** Razdoblje koje traje: godina mu je uvijek trenutna. */
  isNow?: boolean;
  stamp: Localized;
  /** Kratka oznaka na vremenskoj crti. */
  tick: Localized;
  title: Localized;
  summary: Localized;
  notes: ChronicleNote[];
  pictures: Picture[];
  /** Hrvatski slug znamenitosti koju danas možete posjetiti. */
  landmark?: string;
}

export const historyCopy = {
  title: { hr: 'Povijest Zmijavaca', en: 'History of Zmijavci' },
  description: {
    hr: 'Prođite kroz četiri tisuće godina Zmijavaca: od brončanodobnih gradina i rimske ceste do bazilike, stećaka, starih karata, mostova na Vrljici i današnjeg sela.',
    en: 'Travel through four thousand years of Zmijavci: from Bronze Age hillforts and a Roman road to the basilica, stećci, old maps, the Vrljika bridges and the village of today.',
  },
  timeline: { hr: 'Vremenska crta', en: 'Timeline' },
  periods: { hr: 'Razdoblja', en: 'Periods' },
  beforeChrist: { hr: 'pr. Kr.', en: 'BC' },
  visit: { hr: 'Posjetite danas', en: 'Visit today' },
  nameTitle: { hr: 'Otkud ime Zmijavci?', en: 'Why is it called Zmijavci?' },
  nameLead: {
    hr: 'Pouzdanog odgovora nema. Jedni ga vežu uz zmije, drugi uz prezime Zmijarević. Arheolog Ljubomir Gudelj predložio je i treće objašnjenje: zaselci su se zbili uz zavojiti rub polja, koji u krajoliku vijuga poput zmije.',
    en: 'No one knows for certain. Some link it to snakes (zmija is Croatian for snake), others to the surname Zmijarević. Archaeologist Ljubomir Gudelj has proposed a third explanation: the hamlets cluster along the edge of the field, which winds through the landscape like a snake.',
  },
  interludeLead: { hr: 'Ljudi su ovdje živjeli davno prije tog imena.', en: 'People lived here long before that name.' },
  interlude: { hr: 'Krenimo od početka', en: 'Let’s start at the beginning' },
  chronicleTitle: { hr: 'Kronika', en: 'Chronicle' },
  sourcesTitle: { hr: 'Izvori', en: 'Sources' },
  creditsTitle: { hr: 'Slike i karte', en: 'Pictures and maps' },
  creditsNote: {
    hr: 'Slike su izrezane, nekima je uklonjena pozadina, a kartama i gravirama prilagođena je boja.',
    en: 'The images have been cropped, some have had their background removed, and the maps and engravings have been toned.',
  },
} satisfies Record<string, Localized>;

/** Za „Danas”; u letu je zamijeni godina u kojoj je posjetitelj (src/scripts/history/index.ts). */
const currentYear = new Date().getFullYear();

export const eras: Era[] = [
  {
    id: 'gradine',
    year: -2000,
    sign: { hr: '2000. pr. Kr.', en: '2000 BC' },
    stamp: { hr: 'Brončano doba', en: 'Bronze Age' },
    tick: { hr: 'Brončano doba', en: 'Bronze Age' },
    title: { hr: 'Prve utvrde na brdima', en: 'The first hillforts' },
    summary: {
      hr: 'Već u ranom brončanom dobu ljudi se utvrđuju na brdima iznad polja. Na Liskovcu, na 542 metra, i danas se vidi suhozidni bedem koji je štitio naselje.',
      en: 'As early as the Early Bronze Age, people fortified the hills above the field. On Liskovac, at 542 metres, the dry-stone rampart that protected the settlement can still be seen.',
    },
    notes: [
      {
        when: { hr: 'Liskovac', en: 'Liskovac' },
        what: {
          hr: 'Bedem okružuje ovalan prostor promjera 80 do 100 metara. Unutar njega naziru se zidovi kuća i nalaze ulomci posuđa.',
          en: 'The rampart encloses an oval area 80 to 100 metres across. Traces of house walls and fragments of pottery survive inside it.',
        },
      },
      {
        when: { hr: 'Todorića gradina', en: 'Todorića gradina' },
        what: {
          hr: 'Utvrda na 488 metara, s ovalnim vrhom od 70 × 50 metara. Ulomci keramike upućuju na rano brončano doba.',
          en: 'A hillfort at 488 metres with an oval summit measuring 70 × 50 metres. Pottery fragments point to the Early Bronze Age.',
        },
      },
      {
        when: { hr: 'Oko Liskovca', en: 'Around Liskovac' },
        what: {
          hr: 'Sačuvani su ostaci četrdesetak kamenih grobnih gomila.',
          en: 'The remains of some forty stone burial mounds have survived.',
        },
      },
    ],
    pictures: [
      {
        key: 'liskovac',
        src: rampart,
        alt: { hr: 'Kameni nasip prapovijesne utvrde', en: 'Stone rampart of a prehistoric hillfort' },
        caption: { hr: 'Urušeni bedem na Liskovcu', en: 'The collapsed rampart on Liskovac' },
      },
    ],
  },
  {
    id: 'rim',
    year: 150,
    sign: { hr: '150.', en: '150' },
    stamp: { hr: '2. – 3. stoljeće', en: '2nd – 3rd century' },
    tick: { hr: '2. – 3. st.', en: '2nd – 3rd c.' },
    title: { hr: 'Uz rimsku cestu', en: 'Beside the Roman road' },
    summary: {
      hr: 'Preko Bublina prolazi cesta koja spaja Runoviće i prijelaz preko Vrljike kod Kamena Mosta. U Runovićima se pretpostavlja središte rimskoga grada Novae.',
      en: 'A road crosses Bublin, linking Runovići with the river crossing at Kamen Most. Runovići is thought to have been the centre of the Roman town of Novae.',
    },
    notes: [
      {
        when: { hr: 'Bublin', en: 'Bublin' },
        what: {
          hr: 'Nađeni su dijelovi žrtvenika, nadgrobnih spomenika i urni iz 2. i 3. stoljeća te natpis posvećen Jupiteru i Geniju municipija.',
          en: 'Finds include parts of altars, tombstones and urns from the 2nd and 3rd centuries, and an inscription dedicated to Jupiter and the Genius of the municipium.',
        },
      },
      {
        when: { hr: 'Brnasuša', en: 'Brnasuša' },
        what: {
          hr: 'U zaselku Garci 2005. istraženi su temelji dviju antičkih zgrada i mala cisterna za kišnicu.',
          en: 'In the hamlet of Garci, the foundations of two Roman-era buildings and a small rainwater cistern were excavated in 2005.',
        },
      },
    ],
    pictures: [
      {
        key: 'dijana',
        src: diana,
        alt: { hr: 'Kameni reljef božice Dijane s psom', en: 'Stone relief of the goddess Diana with a dog' },
        caption: { hr: 'Reljef Dijane iz Imotskog, 2. – 4. st. Čuva se u Arheološkom muzeju u Splitu.', en: 'Relief of Diana from Imotski, 2nd – 4th century, now in the Split Archaeological Museum.' },
      },
      {
        key: 'matica',
        src: river,
        alt: { hr: 'Mirna rijeka među drvećem', en: 'A calm river between trees' },
        caption: { hr: 'Vrljika u Zmijavcima, koju mještani zovu Matica', en: 'The Vrljika in Zmijavci, known locally as the Matica' },
      },
    ],
  },
  {
    id: 'bazilika',
    year: 500,
    sign: { hr: '500.', en: '500' },
    stamp: { hr: '5. – 6. stoljeće', en: '5th – 6th century' },
    tick: { hr: '5. – 6. st.', en: '5th – 6th c.' },
    title: { hr: 'Crkva s dva krsna zdenca', en: 'A church with two fonts' },
    summary: {
      hr: 'Na Bublinu nastaje ranokršćanska crkva. Graditelji u nju ugrađuju i stare rimske žrtvenike i nadgrobnike. Jedan je krsni zdenac u crkvi, a drugi, u obliku križa, u zasebnoj krstionici.',
      en: 'An early Christian church rises at Bublin. Its builders reuse old Roman altars and tombstones. One baptismal font stands in the church; the other, shaped like a cross, in a separate baptistery.',
    },
    notes: [
      {
        when: { hr: '5. – 6. st.', en: '5th – 6th c.' },
        what: {
          hr: 'Uz crkvu se grade krstionica i grobnice. Kada je i zašto svetište napušteno, nije poznato.',
          en: 'A baptistery and tombs are built beside the church. When and why the sanctuary was abandoned is unknown.',
        },
      },
      {
        when: { hr: '1897.', en: '1897' },
        what: {
          hr: 'Mještanin fra Ivan Tonković otkriva ostatke crkve, a potom objavljuje njihov opis i tlocrt.',
          en: 'Local friar Ivan Tonković uncovers the remains of the church, later publishing a description and ground plan.',
        },
      },
    ],
    landmark: 'ranokrscanska-bazilika',
    pictures: [
      {
        key: 'bazilika',
        src: basilica,
        alt: { hr: 'Temelji ranokršćanske bazilike iz zraka', en: 'Foundations of the early Christian basilica from the air' },
        caption: { hr: 'Bublin iz zraka. Križni krsni zdenac vidi se gore lijevo.', en: 'Bublin from the air. The cross-shaped font is at the upper left.' },
      },
      {
        key: 'bublin',
        src: bublin,
        alt: { hr: 'Niski kameni zidovi u travi', en: 'Low stone walls in the grass' },
        caption: { hr: 'Zidovi bazilike na Bublinu', en: 'The basilica walls at Bublin' },
      },
    ],
  },
  {
    id: 'stecci',
    year: 1400,
    sign: { hr: '1400.', en: '1400' },
    stamp: { hr: '14. – 15. stoljeće', en: '14th – 15th century' },
    tick: { hr: '14. – 15. st.', en: '14th – 15th c.' },
    title: { hr: 'Groblja pod stećcima', en: 'Graves beneath the stećci' },
    summary: {
      hr: 'Na Brižinama i Dikovači pokojnici se pokapaju pod velikim kamenim stećcima. Na jednom su uklesani muškarac i žena koji se drže za ruke.',
      en: 'At Brižine and Dikovača the dead are buried beneath massive stone stećci. One is carved with a man and a woman holding hands.',
    },
    notes: [
      {
        when: { hr: 'Brižine', en: 'Brižine' },
        what: {
          hr: 'Najveća skupina u mjestu: popisan je 31 stećak.',
          en: 'The largest group in the village: 31 stećci have been recorded.',
        },
      },
      {
        when: { hr: 'Dikovača', en: 'Dikovača' },
        what: {
          hr: 'Osam stećaka stoji na glavici koju su ljudi koristili još u prapovijesti.',
          en: 'Eight stećci stand on a mound that was already in use in prehistory.',
        },
      },
    ],
    landmark: 'stecci-brizine',
    pictures: [
      {
        key: 'brizine',
        src: stecci,
        alt: { hr: 'Stećci na Brižinama iz zraka', en: 'The stećci at Brižine from the air' },
        caption: { hr: 'Stećci na Brižinama', en: 'The stećci at Brižine' },
      },
      {
        key: 'stecak',
        src: stecak,
        alt: { hr: 'Visoki stećak na kamenom postolju', en: 'A tall stećak on a stone base' },
        caption: { hr: 'Stećak iz okolice Imotskog', en: 'A stećak from the Imotski area' },
      },
    ],
  },
  {
    id: '1717',
    year: 1717,
    sign: { hr: '1717.', en: '1717' },
    stamp: { hr: '1717.', en: '1717' },
    tick: { hr: '1717.', en: '1717' },
    title: { hr: 'Kraj osmanske vlasti', en: 'The end of Ottoman rule' },
    summary: {
      hr: 'Mletačka vojska početkom kolovoza 1717. zauzima Imotski. Nakon više od dva stoljeća kraj izlazi iz Osmanskog Carstva i postaje dio mletačke Dalmacije.',
      en: 'In early August 1717 Venetian forces take Imotski. After more than two centuries the region leaves the Ottoman Empire and becomes part of Venetian Dalmatia.',
    },
    notes: [
      {
        when: { hr: '1718.', en: '1718' },
        what: {
          hr: 'Požarevačkim mirom mletački posjedi u Dalmaciji šire se do Imotskog i Cetine.',
          en: 'Under the Treaty of Passarowitz, Venetian possessions in Dalmatia extend to Imotski and the Cetina.',
        },
      },
      {
        when: { hr: '1748.', en: '1748' },
        what: {
          hr: 'Na mjestu današnje župne crkve već se spominje manja crkva.',
          en: 'A smaller church is already recorded on the site of today’s parish church.',
        },
      },
      {
        when: { hr: '1798.', en: '1798' },
        what: {
          hr: 'Zapadni dio sela pripada župi Podbablje, a ostatak župi Runovići. Podjela traje do 20. stoljeća.',
          en: 'The western part of the village is assigned to the parish of Podbablje, the rest to Runovići. The division lasts into the 20th century.',
        },
      },
    ],
    pictures: [
      {
        key: 'karta1675',
        src: map1675,
        alt: { hr: 'Stara francuska karta Dalmacije s točkastom granicom', en: 'Old French map of Dalmatia with a dotted border' },
        caption: { hr: 'Karta iz 1675. „Imota” je još s osmanske strane granice.', en: 'A map from 1675. “Imota” still lies on the Ottoman side of the border.' },
      },
      {
        key: 'topana',
        src: cliff,
        alt: { hr: 'Tvrđava na vrhu visoke stijene', en: 'A fortress on top of a high cliff' },
        caption: { hr: 'Tvrđava Topana nad Modrim jezerom', en: 'Topana fortress above the Blue Lake' },
      },
      {
        key: 'tvrdava',
        src: fortress,
        alt: { hr: 'Zidine tvrđave Topana iznad polja', en: 'The walls of Topana fortress above the field' },
        caption: { hr: 'Topana i Imotsko polje', en: 'Topana and the Imotski field' },
      },
    ],
  },
  {
    id: 'mostovi',
    year: 1821,
    sign: { hr: '1821.', en: '1821' },
    stamp: { hr: '19. stoljeće', en: '19th century' },
    tick: { hr: '19. st.', en: '19th c.' },
    title: { hr: 'Mostovi i mlinice', en: 'Bridges and watermills' },
    summary: {
      hr: 'Život se okreće oko Vrljike, koju Zmijavčani zovu Matica. Preko nje se početkom stoljeća gradi most sa šest lukova, a vodenice melju žito za selo i okolna brda.',
      en: 'Life turns around the Vrljika, which locals call the Matica. A six-arched bridge is built across it early in the century, and watermills grind grain for the village and the surrounding hills.',
    },
    notes: [
      {
        when: { hr: 'Početak stoljeća', en: 'Early 1800s' },
        what: {
          hr: 'Podignut je Zmijavački most, dug oko 23,5 metara.',
          en: 'The Zmijavci bridge is built, about 23.5 metres long.',
        },
      },
      {
        when: { hr: '1821.', en: '1821' },
        what: {
          hr: 'Fra Andrija Šabić s 28 zmijavačkih obitelji proširuje staru crkvu.',
          en: 'Friar Andrija Šabić and 28 local families enlarge the old church.',
        },
      },
      {
        when: { hr: 'Kraj stoljeća', en: 'Late 1800s' },
        what: {
          hr: 'Gradi se i most na Bublinu, uz Petrovića mlinicu.',
          en: 'A second bridge is built at Bublin, beside the Petrovića mill.',
        },
      },
    ],
    landmark: 'zmijavacki-most',
    pictures: [
      {
        key: 'most',
        src: bridge,
        alt: { hr: 'Zmijavački most preko Vrljike u jesen', en: 'The Zmijavci bridge over the Vrljika in autumn' },
        caption: { hr: 'Zmijavački most', en: 'The Zmijavci bridge' },
      },
      {
        key: 'petrovica',
        src: petrovica,
        alt: { hr: 'Kamena mlinica s crvenim krovom', en: 'Stone watermill with a red roof' },
        caption: { hr: 'Petrovića mlinica', en: 'Petrovića mill' },
      },
      {
        key: 'padica',
        src: padica,
        alt: { hr: 'Ruševina kamene mlinice uz rijeku', en: 'Ruined stone watermill by the river' },
        caption: { hr: 'Padića mlinica', en: 'Padića mill' },
      },
      {
        key: 'djogica',
        src: djogica,
        alt: { hr: 'Kamena mlinica pod velikim stablom', en: 'Stone watermill beneath a large tree' },
        caption: { hr: 'Gornja Đogića mlinica', en: 'Upper Đogića mill' },
      },
    ],
  },
  {
    id: '1864',
    year: 1864,
    sign: { hr: '1864.', en: '1864' },
    stamp: { hr: '1864.', en: '1864' },
    tick: { hr: '1864.', en: '1864' },
    title: { hr: 'Lica zaleđa', en: 'Faces of the hinterland' },
    summary: {
      hr: 'Francuski crtač Théodore Valério objavljuje niz bakropisa iz Dalmacije. Ljude iz zaleđa crta oko Splita i Solina: žene u nošnji, trgovce peradi, svirače s mješinama.',
      en: 'French artist Théodore Valério publishes a series of etchings from Dalmatia. Around Split and Solin he draws the people of the hinterland: women in traditional dress, poultry sellers, bagpipers.',
    },
    notes: [
      {
        when: { hr: '1851. – 1852.', en: '1851 – 1852' },
        what: {
          hr: 'Valério putuje Ugarskom i Balkanom te crta nošnje i običaje.',
          en: 'Valério travels through Hungary and the Balkans, drawing costumes and customs.',
        },
      },
      {
        when: { hr: '1864.', en: '1864' },
        what: {
          hr: 'Izlazi njegov niz „Dalmacija”. Prizori nisu iz Zmijavaca, ali su iz istog vremena i kraja.',
          en: 'His “Dalmatia” series is published. The scenes are not from Zmijavci itself, but from the same time and region.',
        },
      },
    ],
    pictures: [
      {
        key: 'sviraci',
        src: musicians,
        alt: { hr: 'Bakropis svirača s mješinama i dječaka sa sviralom', en: 'Etching of two bagpipers and a boy playing a pipe' },
        caption: { hr: 'Svirači u Solinu', en: 'Musicians in Solin' },
      },
      {
        key: 'zene',
        src: women,
        alt: { hr: 'Bakropis triju žena u nošnji s ovcama', en: 'Etching of three women in traditional dress with sheep' },
        caption: { hr: 'Žene iz okolice Splita', en: 'Women from around Split' },
      },
      {
        key: 'nosnja',
        src: costume,
        alt: { hr: 'Bakropis muškarca i žene u nošnji', en: 'Etching of a man and woman in traditional dress' },
        caption: { hr: 'Seljaci iz okolice Splita', en: 'Villagers from around Split' },
      },
    ],
  },
  {
    id: '1895',
    year: 1895,
    sign: { hr: '1895.', en: '1895' },
    stamp: { hr: '1895.', en: '1895' },
    tick: { hr: '1895.', en: '1895' },
    title: { hr: 'Crkva Svih svetih', en: 'All Saints’ Church' },
    summary: {
      hr: 'Na Tonkića glavici, na temeljima starije crkve, selo gradi novu kamenu crkvu. Gradnju pokreće fra Ante Rako, koji u njoj na Božić 1895. slavi prvu misu.',
      en: 'On Tonkića glavica, on the foundations of an older church, the village builds a new one in stone. Friar Ante Rako drives the project and celebrates the first Mass here at Christmas 1895.',
    },
    notes: [
      {
        when: { hr: '1895.', en: '1895' },
        what: {
          hr: 'Crkva je duga oko 26, a široka 11 metara. Na pročelju je zvonik na preslicu s tri zvona.',
          en: 'The church is about 26 metres long and 11 metres wide, with a bell gable for three bells above the façade.',
        },
      },
      {
        when: { hr: 'Početak 20. st.', en: 'Early 1900s' },
        what: {
          hr: 'Nabavljen je veliki drveni oltar tirolske izrade.',
          en: 'A large wooden altar made in Tyrol is acquired.',
        },
      },
      {
        when: { hr: '1922. – 1936.', en: '1922 – 1936' },
        what: {
          hr: 'Zvonik na preslicu urušava se u vrijeme župnika fra Silvestra Kutleše, koji ga daje ponovno sazidati.',
          en: 'The bell gable collapses during the tenure of parish priest Friar Silvestar Kutleša, who has it rebuilt.',
        },
      },
    ],
    landmark: 'crkva-svih-svetih',
    pictures: [
      {
        key: 'crkva',
        src: church,
        alt: { hr: 'Kamena crkva sa zvonikom na preslicu i tri zvona', en: 'Stone church with a bell gable and three bells' },
        caption: { hr: 'Obrađena fotografija, bez zvonika iz 2002.', en: 'Edited photo, without the 2002 bell tower' },
      },
    ],
  },
  {
    id: '1909',
    year: 1909,
    sign: { hr: '1909.', en: '1909' },
    stamp: { hr: '1909.', en: '1909' },
    tick: { hr: '1909.', en: '1909' },
    title: { hr: 'Selo na vojnoj karti', en: 'The village on a military map' },
    summary: {
      hr: 'Austrougarski kartografi ucrtavaju zaselke Milas, Gudelj, Karoglan, Šabić, Puljić i Jukić, nanizane uz rub polja. Most preko Vrljike upisuju kao „Smievački most”.',
      en: 'Austro-Hungarian cartographers record the hamlets of Milas, Gudelj, Karoglan, Šabić, Puljić and Jukić, strung along the edge of the field. The bridge over the Vrljika is labelled “Smievački most”.',
    },
    notes: [
      {
        when: { hr: '1909.', en: '1909' },
        what: {
          hr: 'List „Imotski und Macarsca” dio je specijalne karte Austro-Ugarske. Izvornik čuva Njujorška javna knjižnica.',
          en: 'The sheet “Imotski und Macarsca” is part of the special map of Austria-Hungary. A copy is held by the New York Public Library.',
        },
      },
    ],
    pictures: [
      {
        key: 'karta1909',
        src: map1909,
        alt: { hr: 'Austrougarska karta polja s ucrtanim zaselcima i mostom', en: 'Austro-Hungarian map of the field with hamlets and the bridge' },
        caption: { hr: 'Zmijavački most zaokružen je crveno.', en: 'The Zmijavci bridge is circled in red.' },
      },
    ],
  },
  {
    id: '1971',
    year: 1971,
    sign: { hr: '1971.', en: '1971' },
    stamp: { hr: '20. stoljeće', en: '20th century' },
    tick: { hr: '1971.', en: '1971' },
    title: { hr: 'Put u Njemačku', en: 'The road to Germany' },
    summary: {
      hr: 'Polje ne može prehraniti sve. Popis iz 1971. bilježi da više od 18 % stanovnika općine Imotski, kojoj tada pripadaju i Zmijavci, živi u inozemstvu, najviše u Njemačkoj. Kući se vraćaju o blagdanima, a mercedes postaje znak uspjeha.',
      en: 'The field cannot feed everyone. The 1971 census shows more than 18% of the people of the municipality of Imotski, which then includes Zmijavci, living abroad, most of them in Germany. They come home for the holidays, and a Mercedes becomes the sign of success.',
    },
    notes: [
      {
        when: { hr: 'Prije 1914.', en: 'Before 1914' },
        what: {
          hr: 'Mnogi iz Imotske krajine odlaze raditi preko oceana.',
          en: 'Many people from the Imotski region leave to work overseas.',
        },
      },
      {
        when: { hr: '1941. – 1945.', en: '1941 – 1945' },
        what: {
          hr: 'Drugi svjetski rat i poraće odnose živote mještana. Na njih danas podsjeća križ na Todorića gradini.',
          en: 'The Second World War and its aftermath claim lives in the village. The cross on Todorića gradina now commemorates them.',
        },
      },
      {
        when: { hr: 'Nakon 1950.', en: 'After 1950' },
        what: {
          hr: 'Brdski zaselci ostaju prazni prije nego što je do njih stigla struja. Dio stanovnika seli bliže polju.',
          en: 'The hill hamlets empty out before electricity ever reaches them. Some of their residents move closer to the field.',
        },
      },
      {
        when: { hr: '1971.', en: '1971' },
        what: {
          hr: 'Općina Imotski ima 47 417 stanovnika, a na radu u inozemstvu popisano ih je 8767.',
          en: 'The municipality of Imotski has 47,417 residents, and 8,767 are recorded as working abroad.',
        },
      },
      {
        when: { hr: '1974.', en: '1974' },
        what: {
          hr: 'Osnovan je nogometni klub Croatia, a na Okrugljači je uređeno novo groblje.',
          en: 'The football club Croatia is founded, and a new cemetery is laid out at Okrugljača.',
        },
      },
      {
        when: { hr: '1980-e', en: '1980s' },
        what: {
          hr: 'Svake subote iz Imotskog za Njemačku kreće dvanaest punih autobusa.',
          en: 'Every Saturday twelve full buses leave Imotski for Germany.',
        },
      },
    ],
    pictures: [
      {
        key: 'mercedes',
        src: mercedes,
        alt: { hr: 'Bijeli Mercedes-Benz W115', en: 'White Mercedes-Benz W115' },
        caption: {
          hr: 'Mercedes W115, u Imotskoj krajini „minika”. Na fotografiji vlaka: talijanski radnici kreću kući za Božić, Freiburg 1966.',
          en: 'Mercedes W115, known around Imotski as the “minika”. In the train photo: Italian workers heading home for Christmas, Freiburg 1966.',
        },
      },
      {
        key: 'vlak',
        src: train,
        alt: { hr: 'Talijanski radnici mašu s prozora vlaka, 1966.', en: 'Italian workers waving from the windows of a train, 1966' },
      },
      {
        key: 'stareKuce',
        src: oldHouses,
        alt: { hr: 'Napuštene kamene kuće u zelenilu', en: 'Abandoned stone houses overgrown with greenery' },
        caption: { hr: 'Napuštene kamene kuće u Zmijavcima', en: 'Abandoned stone houses in Zmijavci' },
      },
      {
        key: 'staraKuca',
        src: oldHouse,
        alt: { hr: 'Kamena kuća obrasla bršljanom', en: 'Stone house covered in ivy' },
        caption: { hr: 'Bršljan preuzima stare zidove', en: 'Ivy takes over the old walls' },
      },
    ],
  },
  {
    id: '1998',
    year: 1998,
    sign: { hr: '1998.', en: '1998' },
    stamp: { hr: '1982. – 1998.', en: '1982 – 1998' },
    tick: { hr: '1998.', en: '1998' },
    title: { hr: 'Vlastita župa i općina', en: 'A parish and municipality of its own' },
    summary: {
      hr: 'Podijeljeno selo 1982. dobiva vlastitu župu, a 1997. i samostalnu općinu. Godinu poslije na Todorića gradini podignut je zavjetni križ, visok petnaestak metara.',
      en: 'The divided village gains its own parish in 1982 and its own municipality in 1997. A year later a votive cross some fifteen metres tall is raised on Todorića gradina.',
    },
    notes: [
      {
        when: { hr: '1992.', en: '1992' },
        what: {
          hr: 'Zmijavci postaju sjedište zajedničke općine s Runovićima.',
          en: 'Zmijavci becomes the seat of a joint municipality with Runovići.',
        },
      },
      {
        when: { hr: '1997.', en: '1997' },
        what: {
          hr: 'Novi zakon Zmijavce navodi kao zasebnu općinu.',
          en: 'A new law lists Zmijavci as a separate municipality.',
        },
      },
      {
        when: { hr: '1998.', en: '1998' },
        what: {
          hr: 'Križ je zahvala što je mjesto u Domovinskom ratu pošteđeno razaranja i spomen na poginule.',
          en: 'The cross gives thanks that the village was spared destruction in the Croatian War of Independence, and commemorates the dead.',
        },
      },
    ],
    landmark: 'todorica-gradina',
    pictures: [
      {
        key: 'kriz',
        src: cross,
        alt: { hr: 'Zavjetni križ na Todorića gradini iznad polja', en: 'The votive cross on Todorića gradina above the field' },
        caption: { hr: 'Zavjetni križ na Todorića gradini', en: 'The votive cross on Todorića gradina' },
      },
    ],
  },
  {
    id: 'danas',
    year: currentYear,
    sign: { hr: `${currentYear}.`, en: `${currentYear}` },
    isNow: true,
    stamp: { hr: 'Danas', en: 'Today' },
    tick: { hr: 'Danas', en: 'Today' },
    title: { hr: 'Živo selo na rubu polja', en: 'A living village by the field' },
    summary: {
      hr: 'U Zmijavcima živi 1654 ljudi, prema popisu iz 2021. Kuće i dalje prate zavojiti rub polja, a u prosincu mještane i goste okuplja Advent.',
      en: 'Zmijavci has 1,654 residents, according to the 2021 census. The houses still follow the winding edge of the field, and every December Advent brings locals and visitors together.',
    },
    notes: [
      {
        when: { hr: '2002.', en: '2002' },
        what: { hr: 'Uz crkvu Svih svetih podignut je novi zvonik.', en: 'A new bell tower is raised beside All Saints’ Church.' },
      },
      {
        when: { hr: '2003.', en: '2003' },
        what: { hr: 'Dovršena je i blagoslovljena crkva sv. Josipa.', en: 'The Church of St Joseph is completed and blessed.' },
      },
      {
        when: { hr: '1991. – 2021.', en: '1991 – 2021' },
        what: {
          hr: 'Broj stanovnika pada s 2535 na 1654.',
          en: 'The population falls from 2,535 to 1,654.',
        },
      },
    ],
    pictures: [
      {
        key: 'advent',
        src: advent,
        alt: { hr: 'Advent u Zmijavcima noću, iz zraka', en: 'Advent in Zmijavci at night, from the air' },
        caption: { hr: 'Advent u Zmijavcima', en: 'Advent in Zmijavci' },
      },
    ],
  },
];

export interface Source {
  text: Localized;
  url?: string;
}

const same = (text: string): Localized => ({ hr: text, en: text });

export const sources: Source[] = [
  {
    text: same('Ljubomir Gudelj: Arheološka slika Zmijavaca, Starohrvatska prosvjeta III/39, 2012.'),
    url: 'https://hrcak.srce.hr/clanak/136213',
  },
  {
    text: { hr: 'Franjevačka provincija Presvetog Otkupitelja: župa Zmijavci', en: 'Franciscan Province of the Most Holy Redeemer: parish of Zmijavci' },
    url: 'https://www.franjevci-split.hr/zmijavci/',
  },
  {
    text: { hr: 'Splitsko-makarska nadbiskupija: župa Zmijavci', en: 'Archdiocese of Split-Makarska: parish of Zmijavci' },
    url: 'https://smn.hr/zmijavci',
  },
  {
    text: {
      hr: '130. obljetnica gradnje crkve Svih svetih, župni list Zmijavci 1 (39), 2025.',
      en: '130th anniversary of All Saints’ Church, Zmijavci parish newsletter 1 (39), 2025',
    },
    url: 'https://www.franjevci-split.hr/izdavastvo/zupni_listovi/Zmijavci/Zmijavci_2025.pdf',
  },
  {
    text: same('Total Croatia News: 2nd August, Imotski Celebrates 300 Years, 2017.'),
    url: 'https://total-croatia-news.com/news/made-in-croatia/2nd-august-imotski-celebrates-300-years/',
  },
  {
    text: { hr: 'Wikipedija: Théodore Valerio', en: 'Wikipedia: Théodore Valerio' },
    url: 'https://fr.wikipedia.org/wiki/Th%C3%A9odore_Valerio',
  },
  {
    text: { hr: 'Kunsthalle Bremen: Valério, niz „Dalmacija”, 1864.', en: 'Kunsthalle Bremen: Valério, “Dalmatia” series, 1864' },
    url: 'https://onlinekatalog.kunsthalle-bremen.de/werk/download-pdf?id=93017',
  },
  {
    text: same('Wikipedia: Imotski'),
    url: 'https://en.wikipedia.org/wiki/Imotski',
  },
  {
    text: same('Sara Žerić, Ulf Brunnbauer: “The gastarbeiters built everything for us”, Contemporary Southeastern Europe 11(1), 2024.'),
    url: 'https://www.contemporarysee.org/allfiles/documents/file-145-the-gastarbeiters-built-everything-for-us-migrations-memories-and-emptiness-in-the-dalmatian-hinterland.pdf',
  },
  {
    text: { hr: 'Radio Imotski: NK Croatia Zmijavci slavi 50. godišnjicu osnutka, 2024.', en: 'Radio Imotski: NK Croatia Zmijavci marks its 50th anniversary, 2024' },
    url: 'https://radioimotski.hr/2024/11/28/nk-croatia-zmijavci-slavi-50-godisnjicu-osnutka/',
  },
  {
    text: {
      hr: 'Zakon o područjima županija, gradova i općina, Narodne novine 90/1992',
      en: 'Act on the Territories of Counties, Towns and Municipalities, Official Gazette 90/1992',
    },
    url: 'https://narodne-novine.nn.hr/clanci/sluzbeni/1992_12_90_2333.html',
  },
  {
    text: {
      hr: 'Zakon o područjima županija, gradova i općina, Narodne novine 10/1997',
      en: 'Act on the Territories of Counties, Towns and Municipalities, Official Gazette 10/1997',
    },
    url: 'https://narodne-novine.nn.hr/clanci/sluzbeni/1997_01_10_151.html',
  },
  {
    text: {
      hr: 'Popisi stanovništva Državnog zavoda za statistiku, prema hrvatskoj Wikipediji',
      en: 'Censuses of the Croatian Bureau of Statistics, via Croatian Wikipedia',
    },
    url: 'https://hr.wikipedia.org/wiki/Zmijavci',
  },
];

export interface Credit {
  text: Localized;
  author: Localized;
  licence: Localized;
  licenceUrl?: string;
  url: string;
}

/** Slike s Wikimedijina spremišta; licence traže da se navedu autor i uvjeti. */
export const credits: Credit[] = [
  {
    text: { hr: 'Liskovac', en: 'Liskovac' },
    author: same('KO Imotski'),
    licence: same('CC BY-SA 3.0 hr'),
    licenceUrl: 'https://creativecommons.org/licenses/by-sa/3.0/hr/deed.en',
    url: 'https://commons.wikimedia.org/wiki/File:Arheolo%C5%A1ko_nalazi%C5%A1te_Liskovac.jpg',
  },
  {
    text: { hr: 'Reljef Dijane', en: 'Relief of Diana' },
    author: same('Carole Raddato'),
    licence: same('CC BY-SA 2.0'),
    licenceUrl: 'https://creativecommons.org/licenses/by-sa/2.0',
    url: 'https://commons.wikimedia.org/wiki/File:Relief_of_Diana,_2nd-4th_century_AD,_with_votive_inscription_and_signature_of_the_sculptor_Maximinus,_from_Itmoski,_Split_Archaeological_Museum_(10420187485).jpg',
  },
  {
    text: { hr: 'Vrljika (Matica)', en: 'Vrljika (Matica)' },
    author: same('Mailtosap'),
    licence: same('CC BY-SA 4.0'),
    licenceUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
    url: 'https://commons.wikimedia.org/wiki/File:Zmijavci_Matica.jpg',
  },
  {
    text: { hr: 'Bazilika na Bublinu', en: 'Basilica at Bublin' },
    author: { hr: 'nepoznat autor', en: 'unknown author' },
    licence: same('CC BY-SA 3.0 hr'),
    licenceUrl: 'https://creativecommons.org/licenses/by-sa/3.0/hr/deed.en',
    url: 'https://commons.wikimedia.org/wiki/File:Starokr%C5%A1%C4%87anska_bazilika_u_Crkvini_na_Bublinu.jpg',
  },
  {
    text: { hr: 'Stećak iz okolice Imotskog', en: 'Stećak from the Imotski area' },
    author: same('Modzzak'),
    licence: same('CC BY-SA 3.0'),
    licenceUrl: 'http://creativecommons.org/licenses/by-sa/3.0/',
    url: 'https://commons.wikimedia.org/wiki/File:Ste%C4%87ci,_croatian_medieval_tombstones.JPG',
  },
  {
    text: { hr: 'La Dalmatie, P. Du Val, 1675', en: 'La Dalmatie, P. Du Val, 1675' },
    author: same('BnF / Gallica'),
    licence: { hr: 'javno dobro', en: 'public domain' },
    url: 'https://commons.wikimedia.org/wiki/File:La_Dalmatie,_o%C3%B9_l%27on_voit_ce_qui_appartient_aux_Venitiens,_%C3%A0_la_Maison_d%27Austriche,_%C3%A0_la_R%C3%A9publique_de_Raguse,_et_aux_Turcs_-_par_P._Du-Val..._-_btv1b53177623h_(1_of_2).jpg',
  },
  {
    text: { hr: 'Topana', en: 'Topana' },
    author: same('Saxum'),
    licence: same('CC BY-SA 4.0'),
    licenceUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
    url: 'https://commons.wikimedia.org/wiki/File:Topana_overlooking_the_Blue_Lake_in_Imotski,_2021.jpg',
  },
  {
    text: { hr: 'Petrovića mlinica', en: 'Petrovića mill' },
    author: same('Mailtosap'),
    licence: same('CC BY-SA 4.0'),
    licenceUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
    url: 'https://commons.wikimedia.org/wiki/File:Zmijavci_Petrovi%C4%87a_Mlinica.jpg',
  },
  {
    text: { hr: 'Padića mlinica', en: 'Padića mill' },
    author: same('Mailtosap'),
    licence: same('CC BY-SA 4.0'),
    licenceUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
    url: 'https://commons.wikimedia.org/wiki/File:Zmijavci_Padi%C4%87a_Mlinica_3.jpg',
  },
  {
    text: { hr: 'Gornja Đogića mlinica', en: 'Upper Đogića mill' },
    author: same('Mailtosap'),
    licence: same('CC BY-SA 4.0'),
    licenceUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
    url: 'https://commons.wikimedia.org/wiki/File:Zmijavci_Gornja_%C4%90ogi%C4%87a_Mlinica.jpg',
  },
  {
    text: { hr: 'Paysan Morlaques des environs de Spalato, 1864', en: 'Paysan Morlaques des environs de Spalato, 1864' },
    author: same('Théodore Valério'),
    licence: { hr: 'javno dobro', en: 'public domain' },
    url: 'https://commons.wikimedia.org/wiki/File:Valerio_-_Paysan_Morlaques_des_environs_de_Spalato_2,_1864.jpg',
  },
  {
    text: { hr: 'Paysannes Morlaques des environs de Spalato, 1864', en: 'Paysannes Morlaques des environs de Spalato, 1864' },
    author: same('Théodore Valério'),
    licence: { hr: 'javno dobro', en: 'public domain' },
    url: 'https://commons.wikimedia.org/wiki/File:Valerio_-_Paysannes_Morlaques_des_environs_de_Spalato,_1864.jpg',
  },
  {
    text: { hr: 'Musiciens Morlaques (Salone), 1864', en: 'Musiciens Morlaques (Salone), 1864' },
    author: same('Théodore Valério'),
    licence: { hr: 'javno dobro', en: 'public domain' },
    url: 'https://commons.wikimedia.org/wiki/File:Valerio_-_Musiciens_Morlaques_(Salone),_1864.jpg',
  },
  {
    text: { hr: 'Mercedes-Benz W115 (obrađeno: uklonjena pozadina)', en: 'Mercedes-Benz W115 (edited: background removed)' },
    author: same('Rudolf Stricker'),
    licence: { hr: 'slobodno uz navođenje autora', en: 'free use with attribution' },
    url: 'https://commons.wikimedia.org/wiki/File:Mercedes-Benz_W115_front_20080816.jpg',
  },
  {
    text: { hr: 'Talijanski radnici na vlaku, Freiburg, 16. 12. 1966.', en: 'Italian workers on a train, Freiburg, 16 December 1966' },
    author: same('Willy Pragher, Landesarchiv Baden-Württemberg'),
    licence: same('CC BY 4.0'),
    licenceUrl: 'https://creativecommons.org/licenses/by/4.0',
    url: 'https://commons.wikimedia.org/wiki/File:Freiburg-_Hauptbahnhof;_Italienische_%22Gastarbeiter%22_im_Zug_-_LABW_-_Staatsarchiv_Freiburg_W_134_Nr._072192d.jpeg',
  },
  {
    text: { hr: 'Crkva Svih svetih (obrađeno: uklonjeni zvonik i okolina)', en: 'All Saints’ Church (edited: bell tower and surroundings removed)' },
    author: same('Mailtosap'),
    licence: same('CC BY-SA 4.0'),
    licenceUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
    url: 'https://commons.wikimedia.org/wiki/File:Zmijavci_Crkva_Svih_Svetih_1.jpg',
  },
  {
    text: { hr: 'Imotski und Macarsca, 1909', en: 'Imotski und Macarsca, 1909' },
    author: same('New York Public Library'),
    licence: same('CC0'),
    licenceUrl: 'http://creativecommons.org/publicdomain/zero/1.0/deed.en',
    url: 'https://commons.wikimedia.org/wiki/File:Imotski_und_Macarsca._NYPL1227011.tiff',
  },
  {
    text: { hr: 'Napuštene kuće (1)', en: 'Abandoned houses (1)' },
    author: same('Mailtosap'),
    licence: same('CC BY-SA 4.0'),
    licenceUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
    url: 'https://commons.wikimedia.org/wiki/File:Zmijavci_alte_H%C3%A4user_1.jpg',
  },
  {
    text: { hr: 'Napuštene kuće (2)', en: 'Abandoned houses (2)' },
    author: same('Mailtosap'),
    licence: same('CC BY-SA 4.0'),
    licenceUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
    url: 'https://commons.wikimedia.org/wiki/File:Zmijavci_alte_H%C3%A4user_2.jpg',
  },
];
