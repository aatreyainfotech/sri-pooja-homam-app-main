"""Pujas added to the Puja Vidhanam library after the first seed (22 Nov 2026).

Each one is inserted once on an existing site (see puja_library._add_new_pujas); the slug is then
remembered in dbo.puja_seed_log, so a puja the Super Admin deletes is not added again.
Mantras are traditional shlokas in Telugu script; the instructions are our own wording.
Telugu and English are published (to be reviewed by a pandit).
"""
from puja_library_seed import _s, _t, OPENING, ACHAMANAM, CONCLUSION, puja, _d

LANGS = {"te": "published", "en": "published"}


def _m(mantra, te="", en=""):
    """A mantra step with an optional short instruction."""
    return _s("mantra", te=te, en=en, mantra=mantra)


def _i(te, en):
    return _s("instruction", te=te, en=en)


def _sec(te, en, steps):
    return {"title": {"te": te, "en": en}, "steps": steps}


# ---------------------------------------------------------------- 1. Sri Varahi Devi Navaratri
VARAHI_NAMES = """ఓం వరాహవదనాయై నమః
ఓం వారాహ్యై నమః
ఓం వరరూపిణ్యై నమః
ఓం క్రోడాననాయై నమః
ఓం కోలముఖ్యై నమః
ఓం జగదంబాయై నమః
ఓం తారుణ్యై నమః
ఓం విశ్వేశ్వర్యై నమః
ఓం శంఖిన్యై నమః
ఓం చక్రిణ్యై నమః
ఓం ఖడ్గశూలగదాహస్తాయై నమః
ఓం ముసలధారిణ్యై నమః
ఓం హలసకాది సమాయుక్తాయై నమః
ఓం భక్తానాం అభయప్రదాయై నమః
ఓం ఇష్టార్థదాయిన్యై నమః
ఓం ఘోరాయై నమః
ఓం మహాఘోరాయై నమః
ఓం మహామాయాయై నమః
ఓం వార్తాళ్యై నమః
ఓం జగదీశ్వర్యై నమః
ఓం అంధే అంధిన్యై నమః
ఓం రుంధే రుంధిన్యై నమః
ఓం జంభే జంభిన్యై నమః
ఓం మోహే మోహిన్యై నమః
ఓం స్తంభే స్తంభిన్యై నమః
ఓం దేవేశ్యై నమః
ఓం శత్రునాశిన్యై నమః
ఓం అష్టభుజాయై నమః
ఓం చతుర్హస్తాయై నమః
ఓం ఉన్మత్తభైరవాంకస్థాయై నమః
ఓం కపిలలోచనాయై నమః
ఓం పంచమ్యై నమః
ఓం లోకేశ్యై నమః
ఓం నీలమణిప్రభాయై నమః
ఓం అంజనాద్రిప్రతీకాశాయై నమః
ఓం సింహారూఢాయై నమః
ఓం త్రిలోచనాయై నమః
ఓం శ్యామలాయై నమః
ఓం పరమాయై నమః
ఓం ఈశాన్యై నమః
ఓం నీలాయై నమః
ఓం ఇందీవరసన్నిభాయై నమః
ఓం ఘనస్తనసమోపేతాయై నమః
ఓం కపిలాయై నమః
ఓం కళాత్మికాయై నమః
ఓం అంబికాయై నమః
ఓం జగద్ధారిణ్యై నమః
ఓం భక్తాపద్రవనాశిన్యై నమః
ఓం సగుణాయై నమః
ఓం నిష్కళాయై నమః
ఓం విద్యాయై నమః
ఓం నిత్యాయై నమః
ఓం విశ్వవశంకర్యై నమః
ఓం మహారూపాయై నమః
ఓం మహేశ్వర్యై నమః
ఓం మహేంద్రితాయై నమః
ఓం విశ్వవ్యాపిన్యై నమః
ఓం దేవ్యై నమః
ఓం కాళికాయై నమః
ఓం భయదాయై నమః
ఓం పశూనామభయంకర్యై నమః
ఓం బలిమాంసమహాప్రియాయై నమః
ఓం జయభైరవ్యై నమః
ఓం కృష్ణాంగాయై నమః
ఓం పరమేశ్వరవల్లభాయై నమః
ఓం సుధాయై నమః
ఓం స్తుత్యై నమః
ఓం సురేశాన్యై నమః
ఓం బ్రహ్మాదివరదాయిన్యై నమః
ఓం స్వరూపిణ్యై నమః
ఓం సురాణాం అభయప్రదాయై నమః
ఓం వరాహదేహసంభూతాయై నమః
ఓం శ్రోణీవారాలసాయై నమః
ఓం క్రోధిన్యై నమః
ఓం నీలాస్యాయై నమః
ఓం శుభదాయై నమః
ఓం అశుభవారిణ్యై నమః
ఓం శత్రూణాం వాక్స్తంభనకారిణ్యై నమః
ఓం శత్రూణాం గతిస్తంభనకారిణ్యై నమః
ఓం శత్రూణాం మతిస్తంభనకారిణ్యై నమః
ఓం శత్రూణాం అక్షిస్తంభనకారిణ్యై నమః
ఓం శత్రూణాం ముఖస్తంభిన్యై నమః
ఓం శత్రూణాం జిహ్వాస్తంభిన్యై నమః
ఓం శత్రూణాం నిగ్రహకారిణ్యై నమః
ఓం శిష్టానుగ్రహకారిణ్యై నమః
ఓం సర్వశత్రుక్షయంకర్యై నమః
ఓం సర్వశత్రూత్సాదనకారిణ్యై నమః
ఓం సర్వశత్రువిద్వేషణకారిణ్యై నమః
ఓం భైరవీప్రియాయై నమః
ఓం మంత్రాత్మికాయై నమః
ఓం యంత్రరూపాయై నమః
ఓం తంత్రరూపిణ్యై నమః
ఓం పీఠాత్మికాయై నమః
ఓం దేవదేవ్యై నమః
ఓం శ్రేయస్కర్యై నమః
ఓం చింతితార్థప్రదాయిన్యై నమః
ఓం భక్తాలక్ష్మీవినాశిన్యై నమః
ఓం సంపత్ప్రదాయై నమః
ఓం సౌఖ్యకారిణ్యై నమః
ఓం బాహువారాహ్యై నమః
ఓం స్వప్నవారాహ్యై నమః
ఓం భగవత్యై నమః
ఓం ఈశ్వర్యై నమః
ఓం సర్వారాధ్యాయై నమః
ఓం సర్వమయాయై నమః
ఓం సర్వలోకాత్మికాయై నమః
ఓం మహిషాసనాయై నమః
ఓం బృహద్వారాహ్యై నమః"""

_VN = "ఓం శ్రీ వారాహీ దేవ్యై నమః"


def _vu(name_te, name_en, mantra):
    return _m(mantra, te=name_te, en=name_en)


VARAHI = {
    "slug": "varahi-navaratri-puja", "category": "festivals", "sort_order": 29,
    "title": _t("శ్రీ వారాహీ దేవి నవరాత్రి పూజ", "Sri Varahi Devi Navaratri Puja", ""),
    "subtitle": _t("ఆషాఢ శుద్ధ పాడ్యమి నుండి నవమి వరకు (గుప్త నవరాత్రులు)", "Ashadha Shukla Pratipada to Navami (Gupta Navaratri)", ""),
    "deity": _t("శ్రీ వారాహీ దేవి", "Sri Varahi Devi", ""),
    "duration": "1 hour", "languages": LANGS, "is_published": True,
    "sections": [
        _sec("పరిచయం", "Introduction", [_i(
            "శ్రీ వారాహీ దేవి వరాహ స్వామి శక్తి స్వరూపం, భూమాత. హిరణ్యాక్షుడు భూమిని జలాల్లోకి తీసుకువెళ్ళినప్పుడు శ్రీ మహావిష్ణువు వరాహ రూపంలో భూదేవిని రక్షించాడు. అమ్మవారు వరాహ ముఖంతో, ఎనిమిది చేతులలో శంఖం, చక్రం, నాగలి, రోకలి, పాశం, అంకుశం, వరద, అభయ ముద్రలతో దర్శనమిస్తారు. నాగలి, రోకలి ధరించడం వల్ల ఆమె పంటలను, సంపదను ఇచ్చే దేవత. ప్రతి సంవత్సరం ఆషాఢ శుద్ధ పాడ్యమి నుండి నవమి వరకు రాత్రి వేళ అమ్మవారిని పూజిస్తారు. వీటినే గుప్త నవరాత్రులు అంటారు. అమ్మవారిని పూజిస్తే శత్రు బాధలు, ఆపదలు తొలగి, కోరిన కోరికలు నెరవేరుతాయని భక్తుల విశ్వాసం.",
            "Sri Varahi Devi is the power (shakti) of Lord Varaha and a form of Mother Earth. When Hiranyaksha carried the earth into the waters, Lord Vishnu took the Varaha form and rescued Bhudevi. The Goddess has a boar's face and eight arms holding the conch, discus, plough, pestle, noose and goad, with the boon-giving and fear-removing gestures. Because she holds the plough and pestle, she is the goddess of harvests and plenty. Every year she is worshipped at night from Ashadha Shukla Pratipada to Navami; these nine nights are called Gupta Navaratri. Devotees believe her worship removes trouble from enemies and dangers and fulfils their wishes.")]),
        _sec("పూజకు కావాల్సిన సామాగ్రి", "Puja items", [_s("items",
            te="పసుపు, కుంకుమ, గంధం, అక్షతలు\nఎర్రని, పసుపు పువ్వులు, పూలమాల\nదీపం, నెయ్యి / నూనె, ఒత్తులు\nఅగరుబత్తి, కర్పూరం, గంట\nకొబ్బరికాయ, అరటిపండ్లు, తమలపాకులు, వక్కలు\nకలశం, శుద్ధ జలం, పంచామృతం\nశ్రీ వారాహీ అమ్మవారి చిత్రపటం\nఅమ్మవారికి కొత్త వస్త్రం\nనైవేద్యానికి: పాయసం లేదా బెల్లం పొంగలి, పండ్లు",
            en="Turmeric, kumkum, sandal paste, akshata\nRed and yellow flowers, a garland\nLamp, ghee or oil, cotton wicks\nIncense, camphor, a bell\nCoconut, bananas, betel leaves, betel nuts\nKalasham, clean water, panchamrutam\nPicture of Sri Varahi Devi\nA new cloth for the Goddess\nFor naivedyam: payasam or jaggery pongal, fruits")]),
        _sec("పూజకు ముందు సిద్ధం", "Preparation", [_i(
            "సూర్యాస్తమయం తరువాత స్నానం చేసి, శుభ్రమైన వస్త్రాలు ధరించండి. పూజా స్థలాన్ని శుభ్రం చేసి, పీట మీద కొత్త వస్త్రం పరిచి, బియ్యం మీద కలశాన్ని ఉంచండి. అమ్మవారి చిత్రపటాన్ని పెట్టి పసుపు, కుంకుమ, పువ్వులతో అలంకరించండి. తొమ్మిది రాత్రులూ ఇదే విధంగా పూజ చేసుకోవచ్చు.",
            "After sunset, bathe and wear clean clothes. Clean the puja place, spread a new cloth on a low stool and place the kalasham on rice. Keep the picture of the Goddess and decorate it with turmeric, kumkum and flowers. You may perform the same puja on all nine nights.")]),
        _sec("ప్రారంభం", "Opening", [
            OPENING,
            _m("దీపస్త్వం బ్రహ్మరూపోఽసి జ్యోతిషాం ప్రభురవ్యయః ।\nసౌభాగ్యం దేహి పుత్రాంశ్చ సర్వాన్ కామాంశ్చ దేహి మే ॥",
               te="దీపం వెలిగించి, ఈ శ్లోకంతో దీపానికి నమస్కరించండి (దీపారాధన).",
               en="Light the lamp and bow to it with this shloka (deeparadhana)."),
        ]),
        _sec("ఆచమనం, ప్రాణాయామం", "Achamanam and pranayamam", list(ACHAMANAM) + [
            _m("ఉత్తిష్ఠంతు భూతపిశాచాః ఏతే భూమిభారకాః ।\nఏతేషామవిరోధేన బ్రహ్మకర్మ సమారభే ॥",
               te="కొద్దిగా అక్షతలు వెనుకకు వేస్తూ ఈ శ్లోకం చెప్పండి.",
               en="Say this shloka while tossing a few akshata behind you."),
            _m("పూరకం కుంభకం చైవ రేచకం తదనంతరమ్ ।\nప్రాణాయామమిదం ప్రోక్తం సర్వదేవ వశంకరమ్ ॥",
               te="ముక్కుతో శ్వాస పీల్చి, కొద్దిసేపు ఆపి, నెమ్మదిగా వదలండి (ప్రాణాయామం).",
               en="Breathe in through the nose, hold for a moment and breathe out slowly (pranayamam)."),
        ]),
        _sec("సంకల్పం", "Sankalpam", [
            _m("మమోపాత్త సమస్త దురితక్షయద్వారా శ్రీ వారాహీ దేవతా ప్రీత్యర్థం,\nఅస్మాకం సహకుటుంబానాం క్షేమ స్థైర్య విజయ అభయ ఆయురారోగ్య ఐశ్వర్యాభివృద్ధ్యర్థం,\nధర్మార్థ కామ మోక్ష చతుర్విధ పురుషార్థ ఫలసిద్ధ్యర్థం, ఇష్టకామ్యార్థ సిద్ధ్యర్థం,\nమహాకాళీ మహాలక్ష్మీ మహాసరస్వతీ స్వరూప శ్రీ వారాహీ దేవతాం ఉద్దిశ్య\nయావచ్ఛక్తి ధ్యానావాహనాది షోడశోపచార పూజాం కరిష్యే ॥",
               te="కుడి చేతిలో అక్షతలు, నీరు తీసుకుని, మీ పేరు, గోత్రం చెప్పుకుని ఈ సంకల్పం పలికి, అక్షతలు నీరు పళ్లెంలో విడవండి.",
               en="Take akshata and water in the right hand, say your name and gotra, say this resolve and release the akshata and water into a plate."),
            _m("ఆగమార్థం తు దేవానాం గమనార్థం తు రక్షసామ్ ।\nకురు ఘంటారవం తత్ర దేవతాహ్వాన లాంఛనమ్ ॥",
               te="గంట మోగిస్తూ ఈ శ్లోకం చెప్పండి.", en="Ring the bell while saying this shloka."),
        ]),
        _sec("కలశారాధన, గణపతి పూజ", "Kalasha puja and Ganapati puja", [
            _m("కలశస్య ముఖే విష్ణుః కంఠే రుద్రః సమాశ్రితః ।\nమూలే తత్ర స్థితో బ్రహ్మా మధ్యే మాతృగణాః స్మృతాః ॥\nకుక్షౌ తు సాగరాః సర్వే సప్తద్వీపా వసుంధరా ।\nఋగ్వేదోఽథ యజుర్వేదః సామవేదో హ్యథర్వణః ॥\nఅంగైశ్చ సహితాః సర్వే కలశాంబు సమాశ్రితాః ।\nగంగే చ యమునే చైవ గోదావరి సరస్వతి ।\nనర్మదే సింధు కావేరి జలేఽస్మిన్ సన్నిధిం కురు ॥",
               te="కలశాన్ని కుడి చేతితో తాకి ఈ శ్లోకం చెప్పండి. తరువాత కలశంలోని నీటిని పుష్పంతో పూజా ద్రవ్యాల మీద, మీ మీద చల్లుకోండి.",
               en="Touch the kalasham with the right hand and say this shloka. Then sprinkle the kalasham water with a flower on the puja items and on yourself."),
            _m("సుముఖశ్చైకదంతశ్చ కపిలో గజకర్ణకః ।\nలంబోదరశ్చ వికటో విఘ్నరాజో గణాధిపః ॥\nధూమకేతుర్గణాధ్యక్షః ఫాలచంద్రో గజాననః ।\nవక్రతుండః శూర్పకర్ణో హేరంబః స్కందపూర్వజః ॥\nషోడశైతాని నామాని యః పఠేచ్ఛృణుయాదపి ।\nవిద్యారంభే వివాహే చ ప్రవేశే నిర్గమే తథా ।\nసంగ్రామే సర్వకార్యేషు విఘ్నస్తస్య న జాయతే ॥",
               te="పూజ నిర్విఘ్నంగా జరగాలని పసుపు గణపతిని ఈ పదహారు నామాలతో పూజించి, అక్షతలు సమర్పించండి.",
               en="So that the puja goes without obstacles, worship the turmeric Ganapati with these sixteen names and offer akshata."),
        ]),
        _sec("ధ్యానం, ఆవాహనం", "Dhyanam and avahanam", [
            _m("మేఘశ్యామరుచిం మనోహరకుచాం నేత్రత్రయోద్భాసితాం\nకోలాస్యాం శశిశేఖరామచలితైర్దంష్ట్రాతలైః శోభితామ్ ।\nబిభ్రాణాం స్వకరాంబుజైరసిలతాం చర్మాసి పాశం సృణిం\nవారాహీమనుచింతయేద్ధయవరారూఢాం శుభాలంకృతిమ్ ॥",
               te="అమ్మవారి రూపాన్ని మనసులో స్పష్టంగా తలచుకుంటూ ఈ ధ్యాన శ్లోకం చెప్పండి.",
               en="Picture the Goddess clearly in your mind as you say this meditation shloka."),
            _m("కృష్ణవర్ణాం తు వారాహీం మహిషస్థాం మహోదరీమ్ ।\nవరదాం దండినీం ఖడ్గం బిభ్రతీం దక్షిణే కరే ॥\nఖేటపాత్రాభయాన్ వామే సూకరాస్యాం భజామ్యహమ్ ॥\n" + _VN + " ధ్యాయామి ॥"),
            _m("ఉగ్రరూపాం మహాదేవీం శత్రునాశనతత్పరామ్ ।\nత్రిశక్తిరూపిణీమంబాం వందేఽహం కార్యసిద్ధయే ॥\n" + _VN + " ఆవాహయామి ॥",
               te="అక్షతలు, పువ్వులు చిత్రపటం దగ్గర ఉంచి అమ్మవారిని ఆహ్వానించండి.",
               en="Place akshata and flowers at the picture and invite the Goddess."),
        ]),
        _sec("షోడశోపచార పూజ", "Shodashopachara puja", [
            _vu("ఆసనం: అక్షతలు సమర్పించండి.", "Seat: offer akshata.",
                "సూర్యాయుతనిభస్ఫూర్తే స్ఫురద్రత్నవిభూషితే ।\nరత్నసింహాసనమిదం దండనాథే ప్రగృహ్యతామ్ ॥\n" + _VN + " ఆసనం సమర్పయామి ॥"),
            _vu("పాద్యం: పుష్పంతో నీరు చల్లండి.", "Water for the feet: sprinkle water with a flower.",
                "సురాసురమహామౌళి మాలామాణిక్యకాంతిభిః ।\nవిరాజితపదద్వంద్వే పాద్యం దేవి దదామ్యహమ్ ॥\n" + _VN + " పాదయోః పాద్యం సమర్పయామి ॥"),
            _vu("అర్ఘ్యం: చేతులకు నీరు.", "Water for the hands.",
                "పుష్పచందనదూర్వాది సంయుతం జాహ్నవీజలమ్ ।\nశంఖగర్భస్థితం శుద్ధం గృహ్యతాం సమయేశ్వరి ॥\n" + _VN + " హస్తయోః అర్ఘ్యం సమర్పయామి ॥"),
            _vu("ఆచమనీయం", "Water to sip",
                "పుణ్యతీర్థోదకం చైవ విశుద్ధం శుద్ధిదం సదా ।\nగృహాణాచమనం దేవి రిపుసంహారతాండవి ॥\n" + _VN + " ఆచమనీయం సమర్పయామి ॥"),
            _vu("స్నానం: పంచామృతంతో, తరువాత శుద్ధ జలంతో స్నానం.", "Bath: with panchamrutam, then with clean water.",
                "పయోదధిఘృతోపేతం శర్కరామధుసంయుతమ్ ।\nపంచామృతమిదం స్నానం గృహాణ సురపూజితే ॥\n" + _VN + " పంచామృత స్నానం సమర్పయామి ।\nశుద్ధోదక స్నానం సమర్పయామి ॥"),
            _vu("వస్త్రం: కొత్త వస్త్రం లేదా అక్షతలు.", "Cloth: a new cloth, or akshata.",
                "ధరణీ ధారిణీ ధేనుర్ధరిత్రీ ధావనీ ధవా ।\nకృష్ణాంబరం ప్రయచ్ఛామి విద్యుదంగజటాధరే ॥\n" + _VN + " వస్త్రయుగ్మం సమర్పయామి ॥"),
            _vu("యజ్ఞోపవీతం / ఆభరణాలు", "Sacred thread / ornaments",
                "ఋగ్యజుః సామరూపా చ పోత్రిణీ పరమేశ్వరీ ।\nసౌవర్ణం యజ్ఞసూత్రం తే దదామి పరమేశ్వరి ॥\n" + _VN + " యజ్ఞోపవీతం సమర్పయామి ॥"),
            _vu("గంధం: గంధం, పసుపు, కుంకుమ.", "Sandal paste, turmeric and kumkum.",
                "కస్తూరీకుంకుమైర్యుక్తం ఘనసారవిమిశ్రితమ్ ।\nమలయాచలసంభూతం చందనం ప్రతిగృహ్యతామ్ ॥\n" + _VN + " గంధం ధారయామి ।\nహరిద్రా కుంకుమాది సుగంధ ద్రవ్యాణి సమర్పయామి ॥"),
            _vu("పుష్పాలు, ఆభరణాలు", "Flowers and ornaments",
                "తురీయవనసంభూతం నానాగుణమనోహరమ్ ।\nఆనందసౌరభం పుష్పం గృహ్యతాం పరదేవతే ॥\n" + _VN + " పుష్పాభరణాని సమర్పయామి ॥"),
        ]),
        _sec("అంగ పూజ", "Anga puja", [_m(
            "ఓం శ్రీ వారాహ్యై నమః – పాదౌ పూజయామి\nఓం భక్తాపద్రవనాశిన్యై నమః – గుల్ఫౌ పూజయామి\nఓం పీఠాత్మికాయై నమః – జానునీ పూజయామి\nఓం ఉన్మత్తభైరవాంకస్థాయై నమః – ఊరూ పూజయామి\nఓం సింహవాహనాయై నమః – కటిం పూజయామి\nఓం నీలాస్యాయై నమః – నాభిం పూజయామి\nఓం పంచమ్యై నమః – ఉదరం పూజయామి\nఓం పరమేశ్వరవల్లభాయై నమః – హృదయం పూజయామి\nఓం ఘనస్తనసమోపేతాయై నమః – స్తనౌ పూజయామి\nఓం ముసలధారిణ్యై నమః – భుజద్వయం పూజయామి\nఓం భక్తానామభయప్రదాయై నమః – కంఠం పూజయామి\nఓం క్రోడాననాయై నమః – ముఖం పూజయామి\nఓం సునాసికాయై నమః – నాసికాం పూజయామి\nఓం కపిలలోచనాయై నమః – నేత్రే పూజయామి\nఓం చింతితార్థప్రదాయిన్యై నమః – కర్ణౌ పూజయామి\nఓం అశుభవారిణ్యై నమః – లలాటం పూజయామి\nఓం వరాహవదనాయై నమః – శిరః పూజయామి\nఓం శత్రునాశిన్యై నమః – సర్వాణ్యంగాని పూజయామి",
            te="ఒక్కో నామం చెబుతూ పాదాల నుండి శిరస్సు వరకు అమ్మవారి ఒక్కో అంగానికి అక్షతలు లేదా పువ్వులు సమర్పించండి.",
            en="Say each name and offer akshata or flowers to each part of the Goddess, from the feet up to the head.")]),
        _sec("అష్టోత్తర శతనామావళి", "108 names (ashtottaram)", [_m(
            VARAHI_NAMES,
            te="ఒక్కో నామానికి ఒక పువ్వు లేదా కొన్ని అక్షతలు / కుంకుమ సమర్పించండి (కుంకుమార్చన).",
            en="Offer a flower, a few akshata or a pinch of kumkum with each name (kumkumarchana).")]),
        _sec("ధూపం, దీపం, నైవేద్యం", "Incense, lamp and naivedyam", [
            _vu("ధూపం: అగరుబత్తి చూపించండి.", "Show the incense.",
                "వనస్పత్యుద్భవైర్దివ్యైః నానాగంధైః సుసంయుతః ।\nఆఘ్రేయః సర్వదేవానాం ధూపోఽయం ప్రతిగృహ్యతామ్ ॥\n" + _VN + " ధూపమాఘ్రాపయామి ॥"),
            _vu("దీపం చూపించండి.", "Show the lamp.",
                "జగచ్చక్షుః స్వరూపం చ ప్రాణరక్షణకారణమ్ ।\nప్రదీపం శుద్ధరూపం చ గృహ్యతాం పరమేశ్వరి ॥\n" + _VN + " దీపం దర్శయామి ॥"),
            _vu("నైవేద్యం: పాయసం / పొంగలి, పండ్లు నివేదించి, చుట్టూ నీరు చల్లండి.", "Offer payasam or pongal and fruits, and sprinkle water around them.",
                "శర్కరామధుసంయుక్తమాజ్యాద్యైరభిపూరితమ్ ।\nగృహాణ దేవి నైవేద్యం భక్తాపద్రవనాశిని ॥\n" + _VN + " నైవేద్యం సమర్పయామి ॥"),
            _vu("తాంబూలం", "Betel (tambulam)",
                "పూగీఫలైశ్చ కర్పూరైర్నాగవల్లీదళైర్యుతమ్ ।\nకర్పూరచూర్ణసంయుక్తం తాంబూలం ప్రతిగృహ్యతామ్ ॥\n" + _VN + " తాంబూలం సమర్పయామి ॥"),
        ]),
        _sec("నీరాజనం, మంత్రపుష్పం", "Arati and mantra-pushpam", [
            _vu("కర్పూర హారతి ఇవ్వండి.", "Offer the camphor arati.",
                "నీరాజనం సమానీతం కర్పూరేణ సమన్వితమ్ ।\nతుభ్యం దాస్యామ్యహం దేవి గృహ్యతాం హలధారిణి ॥\n" + _VN + " కర్పూర నీరాజనం సమర్పయామి ॥"),
            _vu("చేతిలో పువ్వులు, అక్షతలు తీసుకుని ఈ శ్లోకం చెప్పి అమ్మవారికి సమర్పించండి.", "Hold flowers and akshata, say this shloka and offer them to the Goddess.",
                "పంచమీ దండనాథా చ సంకేతా సమయేశ్వరీ ।\nతథా సమయసంకేతా వారాహీ పోత్రిణీ శివా ॥\nవార్తాలీ చ మహాసేనాప్యాజ్ఞాచక్రేశ్వరీ తథా ।\nఅరిఘ్నీ చేతి సంప్రోక్తం నామద్వాదశకం మునే ॥\n" + _VN + " మంత్రపుష్పం సమర్పయామి ॥"),
            _m("కిం దుష్కరం త్వయి మనోవిషయం గతాయాం\nకిం దుర్లభం త్వయి విధానువదర్చితాయామ్ ।\nకిం దుర్భరం త్వయి సకృత్స్మృతిమాగతాయాం\nకిం దుర్జయం త్వయి కృతస్తుతివాదపుంసామ్ ॥",
               te="అమ్మవారి అనుగ్రహాన్ని కోరుతూ ఈ స్తుతి చెప్పండి: అమ్మా, నిన్ను మనసులో తలచినవారికి, విధిగా పూజించినవారికి, ఒక్కసారి స్మరించినవారికి, స్తుతించినవారికి సాధించలేనిది ఏదీ లేదు.",
               en="Say this prayer for the Goddess's grace: Mother, for those who hold you in mind, worship you duly, remember you even once or praise you, nothing is hard, rare, heavy or unconquerable."),
        ]),
        _sec("ప్రదక్షిణ, క్షమాప్రార్థన, ఉద్వాసన", "Pradakshina, prayer for forgiveness and farewell", [
            _m("యాని కాని చ పాపాని జన్మాంతరకృతాని చ ।\nతాని తాని వినశ్యంతి ప్రదక్షిణ పదే పదే ॥\n" + _VN + " ఆత్మప్రదక్షిణ నమస్కారాన్ సమర్పయామి ॥",
               te="మీ చుట్టూ మీరే మూడు సార్లు ప్రదక్షిణ చేసి సాష్టాంగ నమస్కారం చేయండి.",
               en="Turn around yourself three times (pradakshina) and bow fully."),
            _m("మంత్రహీనం క్రియాహీనం భక్తిహీనం మహేశ్వరి ।\nయత్పూజితం మయా దేవి పరిపూర్ణం తదస్తు తే ॥\nఅనయా యథాశక్తి పూజయా భగవతీ సర్వాత్మికా శ్రీ వారాహీ దేవతా సుప్రీతా సుప్రసన్నా వరదా భవతు ॥",
               te="పూజలో మంత్ర, క్రియ, భక్తి లోపాలను క్షమించమని ప్రార్థించండి.",
               en="Pray that any lack in mantra, action or devotion be forgiven and the puja be complete."),
            _m(_VN + " యథాస్థానం ఉద్వాసయామి ।\nపునరాగమనాయ చ ॥\nలోకాః సమస్తాః సుఖినో భవంతు ॥",
               te="అక్షతలు అమ్మవారి మీద వేసి, మళ్ళీ రమ్మని ప్రార్థిస్తూ ఉద్వాసన చెప్పండి. ప్రసాదాన్ని అందరికీ పంచండి. తొమ్మిది రాత్రులూ ఈ పూజ చేసుకోవచ్చు.",
               en="Offer akshata to the Goddess and bid her farewell, praying that she comes again. Share the prasadam with everyone. You may repeat this puja on all nine nights."),
        ]),
    ],
}


# ---------------------------------------------------------------- 2. Vadapalli Venkateswara, 7 Saturdays
VADAPALLI = puja(
    slug="vadapalli-venkateswara-7-saturdays", cat="vratas", order=14,
    title=_t("వాడపల్లి శ్రీ వేంకటేశ్వర స్వామి ఏడు శనివారాల వ్రతం", "Vadapalli Sri Venkateswara Swamy 7 Saturdays Vratam", ""),
    subtitle=_t("వరుసగా ఏడు శనివారాలు స్వామిని సేవించే వ్రతం", "Worship of the Lord on seven Saturdays in a row", ""),
    deity=_t("వాడపల్లి శ్రీ వేంకటేశ్వర స్వామి", "Vadapalli Sri Venkateswara Swamy", ""),
    duration="45 min",
    intro=_t("కోనసీమ జిల్లాలోని వాడపల్లి శ్రీ వేంకటేశ్వర స్వామి ‘కోనసీమ తిరుపతి’గా ప్రసిద్ధి. కోరిన కోరికలు తీరాలని భక్తులు వరుసగా ఏడు శనివారాలు స్వామిని సేవించే వ్రతం చేసుకుంటారు. వీలైనవారు ప్రతి శనివారం ఆలయానికి వెళ్ళి ప్రదక్షిణలు చేసి స్వామిని దర్శించుకుంటారు. ఆలయానికి వెళ్ళలేని వారూ ఇంట్లో ప్రతి శనివారం ఈ పూజ చేసుకుని, ఏడవ శనివారం వ్రతాన్ని పూర్తి చేసుకోవచ్చు.",
            "Sri Venkateswara Swamy of Vadapalli in the Konaseema district is known as ‘Konaseema Tirupati’. Devotees take a vow to worship the Lord on seven Saturdays in a row, praying for their wishes to be fulfilled. Those who can, visit the temple every Saturday, walk around it (pradakshina) and have darshan. Those who cannot go may perform this puja at home every Saturday and complete the vow on the seventh Saturday.", ""),
    items=_t("శ్రీ వేంకటేశ్వర స్వామి చిత్రపటం\nతులసి దళాలు, తులసి మాల\nనామం (తిరునామం)\nనైవేద్యానికి: చక్కెర పొంగలి లేదా పులిహోర, వడపప్పు, పానకం, పండ్లు",
             "Picture of Lord Venkateswara\nTulasi leaves and a tulasi garland\nNamam (tirunamam)\nFor naivedyam: sweet pongal or pulihora, vadapappu, panakam, fruits", ""),
    prep=_t("మొదటి శనివారం ఉదయాన్నే స్నానం చేసి, స్వామి ఎదుట ‘ఏడు శనివారాలు ఈ వ్రతం చేస్తాను’ అని సంకల్పించుకోండి. స్వామి చిత్రపటానికి నామం పెట్టి తులసి మాల, పువ్వులతో అలంకరించి, నేతి దీపం వెలిగించండి. ప్రతి శనివారం ఇదే విధంగా పూజ చేసుకోండి.",
            "On the first Saturday, bathe early and resolve before the Lord: ‘I will perform this vratam for seven Saturdays.’ Apply the namam to the Lord's picture, decorate it with a tulasi garland and flowers, and light a ghee lamp. Perform the same puja every Saturday.", ""),
    dhyanam=[
        _d("శ్రియః కాంతాయ కళ్యాణనిధయే నిధయేఽర్థినామ్ ।\nశ్రీవేంకటనివాసాయ శ్రీనివాసాయ మంగళమ్ ॥",
           "లక్ష్మీదేవి భర్త, కళ్యాణ గుణాలకు నిధి, అడిగినవారికి నిధి వంటివాడు, వేంకటాచలంపై నివసించే శ్రీనివాసునికి మంగళం.",
           "Auspiciousness to Srinivasa, the beloved of Lakshmi, treasure of all good qualities and treasure for those who ask, who dwells on Venkata hill.", ""),
        _d("వినా వేంకటేశం న నాథో న నాథః\nసదా వేంకటేశం స్మరామి స్మరామి ।\nహరే వేంకటేశ ప్రసీద ప్రసీద\nప్రియం వేంకటేశ ప్రయచ్ఛ ప్రయచ్ఛ ॥",
           "వేంకటేశుడు తప్ప నాకు వేరే దిక్కు లేదు. ఎల్లప్పుడూ వేంకటేశుని స్మరిస్తాను. ఓ హరీ, వేంకటేశా, ప్రసన్నుడవై నాకు ప్రియమైనది ప్రసాదించు.",
           "Without Venkatesha I have no other refuge. I always remember Venkatesha. O Hari, Venkatesha, be gracious and grant what is dear to me.", ""),
    ],
    name_mantra="ఓం శ్రీ వేంకటేశ్వరాయ నమః", stem="వేంకటేశ్వరస్వామి",
    naivedyam=_t("చక్కెర పొంగలి లేదా పులిహోర, వడపప్పు, పానకం, పండ్లు తులసి దళంతో స్వామికి నివేదించండి.",
                 "Offer sweet pongal or pulihora, vadapappu, panakam and fruits to the Lord with a tulasi leaf.", ""),
    extra=[
        {"at": 9, "title": _t("నామ జపం, ప్రదక్షిణ", "Name japa and pradakshina", ""), "steps": [
            _s("mantra", te="స్వామి నామాన్ని 108 సార్లు జపించండి. తరువాత ‘గోవిందా గోవిందా’ అని స్మరిస్తూ ప్రదక్షిణలు చేయండి. ఆలయంలో అయితే ఆలయం చుట్టూ, ఇంట్లో అయితే మీ చుట్టూ మీరే ప్రదక్షిణ చేయండి.",
               en="Chant the Lord's name 108 times. Then walk around in pradakshina remembering ‘Govinda, Govinda’: around the temple if you are there, or turn around yourself at home.",
               mantra="ఓం నమో వేంకటేశాయ ॥"),
        ]},
        {"at": 10, "title": _t("వ్రత నియమాలు", "Vow guidelines", ""), "steps": [
            _s("instruction",
               te="వరుసగా ఏడు శనివారాలు ఈ పూజ చేయాలి. ఆ రోజుల్లో వీలైనంత వరకు సాత్విక ఆహారం తీసుకోండి; కొందరు ఒంటి పూట భోజనం చేస్తారు. ఏదైనా కారణంతో ఒక శనివారం తప్పిపోతే, మరుసటి శనివారం నుండి కొనసాగించి మొత్తం ఏడు పూర్తి చేయండి. మీ కుటుంబ ఆచారం లేదా పురోహితుని సూచన ఉంటే దానినే పాటించండి.",
               en="Perform this puja on seven Saturdays in a row. On those days eat simple sattvic food as far as possible; some take only one meal. If a Saturday is missed for some reason, continue from the next Saturday until all seven are complete. If your family custom or your priest says otherwise, follow that."),
        ]},
        {"at": 11, "title": _t("ఏడవ శనివారం – వ్రత సమాప్తి", "Seventh Saturday: completing the vow", ""), "steps": [
            _s("instruction",
               te="ఏడవ శనివారం పూజ తరువాత స్వామికి కృతజ్ఞతలు చెప్పి, మొక్కు ఉంటే చెల్లించండి. వీలైతే వాడపల్లి ఆలయానికి వెళ్ళి దర్శనం చేసుకోండి. అన్నదానం లేదా పేదలకు సహాయం చేయడం శుభప్రదం.",
               en="After the puja on the seventh Saturday, thank the Lord and fulfil any offering you promised. If possible, visit the Vadapalli temple for darshan. Giving food or helping the needy is considered auspicious."),
        ]},
    ],
)
VADAPALLI["languages"] = LANGS


# ---------------------------------------------------------------- 3. Sri Bagalamukhi shodashopachara
_BN = "ఓం శ్రీ బగళాముఖ్యై నమః"


def _bu(te, en, what):
    return _m(f"{_BN} {what} ॥", te=te, en=en)


BAGALAMUKHI = {
    "slug": "bagalamukhi-shodasopachara-puja", "category": "weekly", "sort_order": 33,
    "title": _t("శ్రీ బగళాముఖీ షోడశోపచార పూజ", "Sri Bagalamukhi Shodashopachara Puja", ""),
    "subtitle": _t("పీతాంబరాదేవి పూజ – పసుపు పువ్వులు, పసుపు నైవేద్యంతో", "Worship of Pitambara Devi with yellow flowers and yellow naivedyam", ""),
    "deity": _t("శ్రీ బగళాముఖీ దేవి (పీతాంబరా)", "Sri Bagalamukhi Devi (Pitambara)", ""),
    "duration": "45 min", "languages": LANGS, "is_published": True,
    "sections": [
        _sec("పరిచయం", "Introduction", [_i(
            "శ్రీ బగళాముఖీ దేవి దశ మహావిద్యలలో ఎనిమిదవది. పసుపు రంగు అమ్మవారికి ప్రీతికరం కనుక ఆమెను పీతాంబరాదేవి అంటారు. శత్రువుల దుష్ట వాక్కును, దుష్ట ప్రయత్నాలను స్తంభింపజేసి భక్తులను రక్షించే తల్లిగా ఆమెను పూజిస్తారు. వైశాఖ శుద్ధ అష్టమి బగళాముఖీ జయంతి. ఈ పూజలో అమ్మవారి నామాలు, ధ్యాన శ్లోకాలు మాత్రమే ఉన్నాయి; బీజాక్షరాలతో కూడిన మూల మంత్రాన్ని గురువు ద్వారా ఉపదేశం పొందిన తరువాతే జపించాలి.",
            "Sri Bagalamukhi Devi is the eighth of the ten Mahavidyas. Yellow is dear to her, so she is called Pitambara Devi. She is worshipped as the Mother who stills the evil words and plans of enemies and protects her devotees. Vaishakha Shukla Ashtami is Bagalamukhi Jayanti. This puja uses only her names and meditation shlokas; her root mantra with seed syllables should be chanted only after receiving it from a guru.")]),
        _sec("పూజకు కావాల్సిన సామాగ్రి", "Puja items", [_s("items",
            te="పసుపు, కుంకుమ, గంధం, పసుపు అక్షతలు\nపసుపు రంగు పువ్వులు (చామంతి, బంతి), పూలమాల\nపసుపు వస్త్రం (అమ్మవారికి, మీకు వీలైతే)\nదీపం, నెయ్యి, ఒత్తులు, అగరుబత్తి, కర్పూరం, గంట\nకొబ్బరికాయ, అరటిపండ్లు, తమలపాకులు, వక్కలు\nకలశం, శుద్ధ జలం\nశ్రీ బగళాముఖీ అమ్మవారి చిత్రపటం\nనైవేద్యానికి: శనగపప్పు పాయసం / కేసరి / పసుపు అన్నం, అరటిపండ్లు",
            en="Turmeric, kumkum, sandal paste, yellow akshata\nYellow flowers (chrysanthemum, marigold), a garland\nA yellow cloth for the Goddess (and for you, if possible)\nLamp, ghee, wicks, incense, camphor, a bell\nCoconut, bananas, betel leaves, betel nuts\nKalasham, clean water\nPicture of Sri Bagalamukhi Devi\nFor naivedyam: chana dal payasam, kesari or yellow (turmeric) rice, bananas")]),
        _sec("పూజకు ముందు సిద్ధం", "Preparation", [_i(
            "స్నానం చేసి, వీలైతే పసుపు రంగు వస్త్రాలు ధరించండి. పీట మీద పసుపు వస్త్రం పరిచి, అమ్మవారి చిత్రపటాన్ని ఉంచి పసుపు పువ్వులతో అలంకరించండి. కలశం, దీపం సిద్ధం చేసుకోండి. మంగళవారం, గురువారం లేదా అష్టమి తిథి ఈ పూజకు అనుకూలం అని చాలామంది పాటిస్తారు.",
            "Bathe and, if possible, wear yellow clothes. Spread a yellow cloth on a low stool, place the picture of the Goddess and decorate it with yellow flowers. Keep the kalasham and lamp ready. Many devotees prefer Tuesday, Thursday or the Ashtami tithi for this puja.")]),
        _sec("ప్రారంభ శ్లోకం", "Opening shloka", [OPENING]),
        _sec("ఆచమనం", "Achamanam", list(ACHAMANAM)),
        _sec("సంకల్పం", "Sankalpam", [_m(
            "మమోపాత్త సమస్త దురితక్షయద్వారా శ్రీ బగళాముఖీ దేవతా ప్రీత్యర్థం,\nఅస్మాకం సహకుటుంబానాం క్షేమ స్థైర్య విజయ అభయ ఆయురారోగ్యాభివృద్ధ్యర్థం,\nసర్వ శత్రుబాధా నివృత్త్యర్థం, ఇష్టకామ్యార్థ సిద్ధ్యర్థం,\nశ్రీ బగళాముఖీ దేవతాం ఉద్దిశ్య యావచ్ఛక్తి ధ్యానావాహనాది షోడశోపచార పూజాం కరిష్యే ॥",
            te="కుడి చేతిలో పసుపు అక్షతలు, నీరు తీసుకుని, మీ పేరు, గోత్రం చెప్పుకుని ఈ సంకల్పం పలికి, అక్షతలు నీరు పళ్లెంలో విడవండి.",
            en="Take yellow akshata and water in the right hand, say your name and gotra, say this resolve and release the akshata and water into a plate.")]),
        _sec("గణపతి ప్రార్థన", "Prayer to Ganapati", [_m(
            "వక్రతుండ మహాకాయ సూర్యకోటి సమప్రభ ।\nనిర్విఘ్నం కురు మే దేవ సర్వకార్యేషు సర్వదా ॥\nఓం మహాగణపతయే నమః ॥",
            te="పూజ నిర్విఘ్నంగా జరగాలని గణపతిని ప్రార్థించి, అక్షతలు సమర్పించండి.",
            en="Pray to Ganapati that the puja goes without obstacles, and offer akshata.")]),
        _sec("ధ్యానం", "Dhyanam", [
            _m("మధ్యే సుధాబ్ధి మణిమండప రత్నవేద్యాం\nసింహాసనోపరిగతాం పరిపీతవర్ణామ్ ।\nపీతాంబరాభరణ మాల్యవిభూషితాంగీం\nదేవీం స్మరామి ధృతముద్గర వైరిజిహ్వామ్ ॥",
               te="అమృత సముద్రం మధ్యలో, మణి మండపంలో రత్న వేదికపై సింహాసనం మీద కూర్చుని, పసుపు వర్ణంతో, పసుపు వస్త్రాలు, ఆభరణాలు, మాలలు ధరించి, ఒక చేతిలో ముద్గరం (గద), మరో చేతిలో శత్రువు నాలుక పట్టుకున్న అమ్మవారిని ధ్యానించండి.",
               en="Meditate on the Goddess seated on a throne on a jewelled platform in a gem pavilion amid the ocean of nectar, golden-yellow in colour, wearing yellow garments, ornaments and garlands, holding a mace in one hand and the enemy's tongue in the other."),
            _m("జిహ్వాగ్రమాదాయ కరేణ దేవీం\nవామేన శత్రూన్ పరిపీడయంతీమ్ ।\nగదాభిఘాతేన చ దక్షిణేన\nపీతాంబరాఢ్యాం ద్విభుజాం నమామి ॥\n" + _BN + " ధ్యాయామి ॥"),
        ]),
        _sec("షోడశోపచార పూజ", "Shodashopachara puja", [
            _bu("అమ్మవారిని ఆహ్వానించండి: అక్షతలు, పువ్వులు చిత్రపటం దగ్గర ఉంచండి.", "Invite the Goddess: place akshata and flowers at the picture.", "ఆవాహయామి"),
            _bu("ఆసనం: పసుపు అక్షతలు.", "Seat: yellow akshata.", "రత్నసింహాసనం సమర్పయామి"),
            _bu("పాద్యం: పుష్పంతో నీరు చల్లండి.", "Water for the feet.", "పాదయోః పాద్యం సమర్పయామి"),
            _bu("అర్ఘ్యం: చేతులకు నీరు.", "Water for the hands.", "హస్తయోః అర్ఘ్యం సమర్పయామి"),
            _bu("ఆచమనీయం", "Water to sip.", "ముఖే ఆచమనీయం సమర్పయామి"),
            _bu("స్నానం: శుద్ధ జలం / పంచామృతం.", "Bath: clean water or panchamrutam.", "స్నానం సమర్పయామి ।\nస్నానానంతరం ఆచమనీయం సమర్పయామి"),
            _bu("వస్త్రం: పసుపు వస్త్రం లేదా పసుపు అక్షతలు.", "Cloth: a yellow cloth or yellow akshata.", "పీతాంబర వస్త్రం సమర్పయామి"),
            _bu("ఆభరణాలు", "Ornaments.", "ఆభరణాని సమర్పయామి"),
            _bu("గంధం, పసుపు, కుంకుమ", "Sandal paste, turmeric and kumkum.", "గంధం ధారయామి ।\nహరిద్రా కుంకుమం సమర్పయామి"),
            _bu("అక్షతలు", "Akshata.", "అక్షతాన్ సమర్పయామి"),
            _bu("పసుపు పువ్వులు, పూలమాల", "Yellow flowers and the garland.", "పీతపుష్పాణి పుష్పమాలాం చ సమర్పయామి"),
        ]),
        _sec("నామ పూజ", "Name puja", [_m(
            "ఓం బగళాముఖ్యై నమః\nఓం పీతాంబరాయై నమః\nఓం పీతవర్ణాయై నమః\nఓం మహావిద్యాయై నమః\nఓం స్తంభిన్యై నమః\nఓం శత్రునాశిన్యై నమః\nఓం జగన్మాత్రే నమః\nఓం భక్తాభయప్రదాయై నమః\nఓం సర్వమంగళాయై నమః\nఓం శ్రీ బగళాముఖీ దేవ్యై నమః\nనానావిధ పరిమళ పత్రపుష్పాణి సమర్పయామి ॥",
            te="ఒక్కో నామం చెబుతూ ఒక పసుపు పువ్వు లేదా పసుపు అక్షతలు సమర్పించండి. మీకు అమ్మవారి అష్టోత్తర శతనామావళి వస్తే ఇక్కడ దానిని చదవవచ్చు.",
            en="With each name offer a yellow flower or yellow akshata. If you know her 108 names (ashtottaram), you may read them here.")]),
        _sec("ధూపం, దీపం, నైవేద్యం", "Incense, lamp and naivedyam", [
            _bu("అగరుబత్తి చూపించండి.", "Show the incense.", "ధూపమాఘ్రాపయామి"),
            _bu("నేతి దీపం చూపించండి.", "Show the ghee lamp.", "దీపం దర్శయామి"),
            _bu("శనగపప్పు పాయసం / కేసరి / పసుపు అన్నం, అరటిపండ్లు నివేదించి, చుట్టూ నీరు చల్లండి.", "Offer chana dal payasam, kesari or yellow rice and bananas, and sprinkle water around them.", "నైవేద్యం సమర్పయామి"),
            _bu("తాంబూలం", "Betel (tambulam).", "తాంబూలం సమర్పయామి"),
        ]),
        _sec("నీరాజనం, మంత్రపుష్పం", "Arati and mantra-pushpam", [
            _bu("కర్పూర హారతి ఇవ్వండి.", "Offer the camphor arati.", "కర్పూర నీరాజనం సమర్పయామి"),
            _m("ఓం బగళాముఖ్యై చ విద్మహే స్తంభిన్యై చ ధీమహి ।\nతన్నో దేవీ ప్రచోదయాత్ ॥\n" + _BN + " మంత్రపుష్పం సమర్పయామి ॥",
               te="చేతిలో పువ్వులు, అక్షతలు తీసుకుని అమ్మవారి గాయత్రి చెప్పి సమర్పించండి.",
               en="Hold flowers and akshata, say the Goddess's Gayatri and offer them."),
        ]),
        _sec("ప్రదక్షిణ, క్షమాప్రార్థన", "Pradakshina and prayer for forgiveness", [
            _m("యాని కాని చ పాపాని జన్మాంతరకృతాని చ ।\nతాని తాని వినశ్యంతి ప్రదక్షిణ పదే పదే ॥\n" + _BN + " ప్రదక్షిణ నమస్కారాన్ సమర్పయామి ॥",
               te="మీ చుట్టూ మీరే మూడు సార్లు ప్రదక్షిణ చేసి నమస్కరించండి.",
               en="Turn around yourself three times (pradakshina) and bow."),
            _m("మంత్రహీనం క్రియాహీనం భక్తిహీనం మహేశ్వరి ।\nయత్పూజితం మయా దేవి పరిపూర్ణం తదస్తు తే ॥\nఅనయా పూజయా శ్రీ బగళాముఖీ దేవతా సుప్రీతా సుప్రసన్నా వరదా భవతు ॥",
               te="పూజలో లోపాలను క్షమించమని ప్రార్థించి, ప్రసాదాన్ని అందరికీ పంచండి.",
               en="Pray that any mistakes be forgiven, then share the prasadam with everyone."),
        ]),
    ],
}


ADDITIONS = [VARAHI, VADAPALLI, BAGALAMUKHI]
