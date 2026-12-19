"""Vrata katha (the traditional story) for the starter pujas.

Retold in simple Telugu and English from the well-known traditional versions
(Skanda Purana, Bhagavatam, Ramayana and the household vrata books). The
section is placed just before "Arati and conclusion", which is when the katha
is read; for the Satyanarayana Vratam it replaces the short placeholder.
A pandit should review the text before it is announced.
"""

KATHA_TITLE = {"te": "వ్రత కథ", "en": "Vrata katha", "hi": "व्रत कथा"}
STORY_TITLE = {"te": "కథ", "en": "The story", "hi": "कथा"}


def _p(te, en):
    return {"kind": "instruction", "text": {"te": te, "en": en}, "mantra": {}, "meaning": {}}


def _start(te="కథ చదివే ముందు కొన్ని అక్షతలు చేతిలోకి తీసుకుని, కుటుంబ సభ్యులంతా కూర్చుని భక్తితో వినండి.",
           en="Before the story, hold a few grains of akshata in your hand and let the whole family sit and listen with devotion."):
    return _p(te, en)


def _end(te="కథ పూర్తయ్యాక చేతిలోని అక్షతలను స్వామి పాదాల వద్ద ఉంచి, కొన్ని శిరస్సుపై వేసుకోండి.",
         en="When the story is over, place the akshata at the Lord's feet and sprinkle a few on your head as a blessing."):
    return _p(te, en)


KATHAS = {
    # ------------------------------------------------------------------ Vinayaka
    "vinayaka-chavithi": (KATHA_TITLE, [
        _start(),
        _p("వినాయకుని జననం — ఒకనాడు పార్వతీదేవి స్నానానికి వెళ్తూ, నలుగుపిండితో ఒక బాలుని బొమ్మను చేసి ప్రాణం పోసింది. ఎవరినీ లోపలికి రానివ్వవద్దని ఆ బాలుని ద్వారం వద్ద కాపలా ఉంచింది. అప్పుడు వచ్చిన పరమశివుని కూడా ఆ బాలుడు అడ్డుకున్నాడు. కోపించిన శివుడు త్రిశూలంతో బాలుని శిరస్సును ఖండించాడు.",
           "The birth of Vinayaka — One day, before her bath, Goddess Parvati shaped a boy from turmeric paste and gave him life. She asked him to guard the door and let no one in. When Lord Shiva came, the boy stopped him too. In anger, Shiva cut off the boy's head with his trident."),
        _p("పార్వతి దుఃఖాన్ని చూసి, శివుడు తన గణాలను ఉత్తర దిక్కుకు పంపి, మొదట కనిపించిన ఏనుగు శిరస్సును తెప్పించి బాలునికి అతికించి ప్రాణం పోశాడు. గజముఖుడైన ఆ బాలునికి గణాధిపత్యాన్ని ఇచ్చి, ఏ పని ప్రారంభించినా ముందుగా ఆయననే పూజించాలని వరమిచ్చాడు. అందుకే ఆయన విఘ్నేశ్వరుడు, వినాయకుడు.",
           "Seeing Parvati's grief, Shiva sent his ganas to the north. They brought back the head of the first creature they met, an elephant. Shiva placed it on the boy and gave him life again. He made the elephant-faced boy the lord of the ganas and blessed him to be worshipped first before every undertaking. That is why he is Vighneshwara, Vinayaka."),
        _p("చంద్రుని శాపం — ఒక చవితి నాడు భక్తులు సమర్పించిన ఉండ్రాళ్లు, కుడుములు కడుపారా తిని, వినాయకుడు సాయంత్రం కైలాసానికి వచ్చి తల్లిదండ్రులకు నమస్కరించబోతుండగా, పొట్ట బరువుతో వంగలేకపోయాడు. అది చూసి ఆకాశంలోని చంద్రుడు నవ్వాడు. ఆ దిష్టికి వినాయకుని పొట్ట పగిలింది. కోపించిన పార్వతి, 'నిన్ను చూసినవారికి నీలాపనిందలు కలుగుగాక' అని చంద్రుని శపించింది.",
           "The curse on the Moon — On one Chaturthi, after eating his fill of the undrallu and kudumulu offered by devotees, Vinayaka returned to Kailasa in the evening and tried to bow to his parents, but could not bend because of his full belly. The Moon in the sky laughed at the sight, and Vinayaka's belly burst under that evil eye. Angry, Parvati cursed the Moon: 'Whoever looks at you shall suffer false blame.'"),
        _p("దేవతలు, ఋషులు ప్రార్థించగా, పార్వతి శాపాన్ని సడలించింది: 'భాద్రపద శుద్ధ చవితి నాడు మాత్రమే చంద్రుని చూసినవారికి నీలాపనిందలు వస్తాయి. ఆ రోజు వినాయకుని పూజించి, ఈ కథ విని అక్షతలు శిరస్సుపై వేసుకున్నవారికి ఆ దోషం ఉండదు.' అందుకే వినాయక చవితి నాడు చంద్రుని చూడకూడదు అంటారు.",
           "When the gods and sages prayed, Parvati softened the curse: 'Only those who see the Moon on Bhadrapada Shukla Chaturthi will suffer false blame. Whoever worships Vinayaka that day, listens to this story and puts the akshata on their head will be free of that fault.' That is why one should not look at the Moon on Vinayaka Chavithi."),
        _p("శమంతకమణి కథ — ద్వాపరయుగంలో శ్రీకృష్ణుడు ఒక చవితి నాడు పాలలో చంద్రుని ప్రతిబింబం చూశాడు. సత్రాజిత్తు దగ్గర సూర్యుడు ఇచ్చిన శమంతకమణి ఉండేది. అతని తమ్ముడు ప్రసేనుడు ఆ మణి ధరించి వేటకు వెళ్లగా ఒక సింహం అతన్ని చంపి మణిని తీసుకుపోయింది. ఆ సింహాన్ని జాంబవంతుడు చంపి, మణిని తన కుమార్తె జాంబవతికి ఆటబొమ్మగా ఇచ్చాడు. మణి కోసం కృష్ణుడే ప్రసేనుని చంపాడని నింద వచ్చింది.",
           "The Shamantaka jewel — In the Dvapara age, Sri Krishna once saw the Moon's reflection in milk on Chaturthi. Satrajit owned the Shamantaka jewel, a gift from the Sun god. His brother Prasena wore it on a hunt; a lion killed him and took the jewel. Jambavan killed the lion and gave the jewel to his daughter Jambavati as a toy. People blamed Krishna, saying he had killed Prasena for the jewel."),
        _p("ఆ నిందను పోగొట్టుకోవడానికి కృష్ణుడు అడవిలో వెతుకుతూ జాంబవంతుని గుహకు చేరాడు. ఇద్దరి మధ్య ఇరవై ఎనిమిది రోజులు ఘోర యుద్ధం జరిగింది. చివరకు జాంబవంతుడు ఆయనే శ్రీరాముడని గుర్తించి, మణితో పాటు తన కుమార్తె జాంబవతిని కృష్ణునికి సమర్పించాడు. కృష్ణుడు మణిని సత్రాజిత్తుకు తిరిగి ఇవ్వగా, అతను పశ్చాత్తాపంతో మణిని, తన కుమార్తె సత్యభామను కృష్ణునికి ఇచ్చాడు.",
           "To clear his name, Krishna searched the forest and reached Jambavan's cave. They fought fiercely for twenty-eight days. At last Jambavan recognised him as Sri Rama himself and offered him the jewel along with his daughter Jambavati. Krishna returned the jewel to Satrajit, who, full of remorse, gave Krishna both the jewel and his daughter Satyabhama in marriage."),
        _p("ఫలశ్రుతి — భగవంతుడైన కృష్ణునికే చవితి చంద్రదర్శనం వల్ల నింద తప్పలేదు. అందుకే ఈ రోజు వినాయకుని భక్తితో పూజించి, ఈ శమంతకోపాఖ్యానాన్ని విన్నవారికి నీలాపనిందలు రావు, కోరిన కోరికలు నెరవేరుతాయి.",
           "The blessing — Even Lord Krishna could not escape blame after seeing the Moon on Chaturthi. So whoever worships Vinayaka with devotion today and listens to this story of the Shamantaka jewel is freed from false blame, and their wishes are fulfilled."),
        _end(),
    ]),

    # -------------------------------------------------------------- Satyanarayana
    "satyanarayana-vratam": (KATHA_TITLE, [
        _p("వ్రత కథలో ఐదు అధ్యాయాలు ఉన్నాయి. కుటుంబ సభ్యులంతా కలిసి భక్తితో చదవండి లేదా వినండి. ప్రతి అధ్యాయం చివర కొన్ని అక్షతలు స్వామికి సమర్పించండి.",
           "The vrata katha has five chapters. Read or listen to them together as a family, and offer a few grains of akshata to the Lord at the end of each chapter."),
        _p("ప్రథమాధ్యాయం — ఒకనాడు నారద మహర్షి భూలోకంలో ప్రజలు అనేక కష్టాలు పడటం చూసి వైకుంఠానికి వెళ్లి శ్రీమహావిష్ణువును ప్రార్థించాడు: 'స్వామీ, కలియుగంలో ప్రజల కష్టాలు తీరే సులువైన మార్గం చెప్పండి.' అప్పుడు విష్ణువు, 'సత్యనారాయణ వ్రతం భక్తితో చేసినవారికి దుఃఖాలు తొలగి, సుఖసంపదలు కలుగుతాయి. ఏ రోజైనా, ముఖ్యంగా పౌర్ణమి నాడు, సాయంకాలం బంధుమిత్రులతో కలిసి ఈ వ్రతం చేసి, సపాద భక్ష్యం నివేదించి, కథ విని, ప్రసాదం అందరికీ పంచాలి' అని చెప్పాడు.",
           "Chapter one — Seeing people on earth suffering, the sage Narada went to Vaikuntha and prayed to Lord Vishnu: 'Lord, tell me an easy way for people in the Kali age to end their sorrows.' Vishnu said: 'Whoever performs the Satyanarayana Vratam with devotion is freed from sorrow and gains happiness and prosperity. On any day, especially a Purnima, perform it in the evening with family and friends, offer the sapada bhakshyam, listen to the story and share the prasadam with everyone.'"),
        _p("ద్వితీయాధ్యాయం — కాశీ నగరంలో ఒక నిరుపేద బ్రాహ్మణుడు భిక్షాటనతో బతుకుతుండేవాడు. స్వామి ఒక వృద్ధ బ్రాహ్మణుని రూపంలో వచ్చి అతనికి ఈ వ్రతం గురించి చెప్పాడు. అతను భక్తితో వ్రతం చేయగా దారిద్ర్యం తొలగి సంపన్నుడయ్యాడు. ఒకసారి అతను వ్రతం చేస్తుండగా ఒక కట్టెలు కొట్టేవాడు చూసి, తానూ వ్రతం చేశాడు. అతనికీ ఐశ్వర్యం కలిగి, చివరకు సత్యలోకం చేరాడు.",
           "Chapter two — In Kashi lived a very poor brahmin who lived on alms. The Lord came to him as an old brahmin and told him about this vrata. He performed it with devotion, his poverty ended and he became prosperous. Once, while he was performing the vrata, a woodcutter watched and performed it too. He also became wealthy and in the end reached the Lord's abode."),
        _p("తృతీయాధ్యాయం — ఉల్కాముఖుడనే రాజు నదీతీరంలో భార్యతో కలిసి వ్రతం చేస్తుండగా, సాధువు అనే వర్తకుడు చూసి, 'నాకు సంతానం కలిగితే ఈ వ్రతం చేస్తాను' అని మొక్కుకున్నాడు. అతనికి కళావతి అనే కుమార్తె పుట్టింది. కానీ 'పెళ్లి నాడు చేస్తాను' అని వాయిదా వేశాడు; పెళ్లి అయ్యాక కూడా మరచిపోయాడు. అల్లునితో కలిసి వ్యాపారానికి వెళ్లగా, రత్నసానుపుర రాజు చంద్రకేతుని ధనం దొంగిలించారనే తప్పుడు నేరం మీద ఇద్దరూ చెరసాల పాలయ్యారు. ఇంటివద్ద భార్య లీలావతి, కళావతి కూడా దొంగతనానికి సర్వం పోగొట్టుకుని దుఃఖపడ్డారు.",
           "Chapter three — King Ulkamukha was performing the vrata with his queen on a river bank. A merchant named Sadhu saw it and vowed, 'If I am blessed with a child, I will perform this vrata.' A daughter, Kalavati, was born, but he put it off till her wedding, and even after the wedding he forgot. He went trading with his son-in-law, and both were wrongly jailed for stealing King Chandraketu's treasure. At home, his wife Lilavati and Kalavati lost everything to thieves and lived in sorrow."),
        _p("చతుర్థాధ్యాయం — ఒకనాడు కళావతి ఒక ఇంట్లో సత్యనారాయణ వ్రతం జరగడం చూసి, తల్లితో కలిసి భక్తితో వ్రతం చేసింది. స్వామి చంద్రకేతు రాజుకు కలలో కనిపించగా, రాజు వర్తకులను విడిపించి, రెట్టింపు ధనం ఇచ్చి పంపాడు. తిరుగు ప్రయాణంలో స్వామి సన్యాసి రూపంలో వచ్చి 'పడవలో ఏముంది?' అని అడిగాడు. వర్తకుడు అహంకారంతో 'ఆకులు, తీగలు' అన్నాడు; వెంటనే ధనమంతా అలాగే మారిపోయింది. పశ్చాత్తాపంతో క్షమాపణ వేడుకోగా, ధనం తిరిగి వచ్చింది.",
           "Chapter four — One day Kalavati saw the Satyanarayana Vratam being performed in a house, and she performed it with her mother with devotion. The Lord appeared in King Chandraketu's dream, and the king freed the merchants and sent them home with double the wealth. On the way, the Lord came as a sanyasi and asked, 'What is in your boat?' The proud merchant said, 'Only leaves and creepers,' and at once his wealth turned into exactly that. When he begged forgiveness, it was restored."),
        _p("ఇంటికి చేరే సమయానికి కళావతి వ్రతం చేస్తోంది. భర్త వచ్చాడన్న సంతోషంలో ప్రసాదం తీసుకోకుండానే పరుగెత్తింది. వెంటనే పడవ, అందులోని భర్త నీటిలో మునిగిపోయారు. కళావతి దుఃఖిస్తుండగా, 'ప్రసాదం స్వీకరించి రా' అని ఆకాశవాణి వినిపించింది. ఆమె వెనక్కి వెళ్లి ప్రసాదం తీసుకుని రాగా, భర్త పడవతో సహా క్షేమంగా పైకి వచ్చాడు. అప్పటినుండి ఆ కుటుంబం ప్రతి పౌర్ణమికి వ్రతం చేస్తూ సుఖంగా జీవించింది.",
           "When they reached home, Kalavati was in the middle of the vrata. Overjoyed that her husband had come, she ran out without taking the prasadam. At once the boat, with her husband in it, sank. As she wept, a voice from the sky said, 'Go back and accept the prasadam.' She did so, and her husband rose safely with the boat. From then on the family performed the vrata every Purnima and lived happily."),
        _p("పంచమాధ్యాయం — తుంగధ్వజుడనే రాజు వేటకు వెళ్లి వస్తూ, గోపాలకులు ఒక చెట్టు కింద సత్యనారాయణ వ్రతం చేయడం చూశాడు. వారు ఇచ్చిన ప్రసాదాన్ని గర్వంతో తీసుకోకుండా వెళ్లిపోయాడు. ఫలితంగా అతని సంతానం, సంపద నశించాయి. తన తప్పు తెలుసుకుని తిరిగి వచ్చి, గోపాలకులతో కలిసి భక్తితో వ్రతం చేసి ప్రసాదం స్వీకరించాడు. పోయినదంతా తిరిగి పొందాడు.",
           "Chapter five — King Tungadhwaja, returning from a hunt, saw cowherds performing the vrata under a tree. Out of pride he left without accepting the prasadam they offered. As a result he lost his children and his wealth. Realising his mistake, he went back, performed the vrata with the cowherds and accepted the prasadam, and he regained all that he had lost."),
        _p("ఫలశ్రుతి — ఈ వ్రతాన్ని భక్తితో చేసి, కథ విని, ప్రసాదాన్ని గౌరవంగా స్వీకరించినవారికి సత్యనారాయణ స్వామి అనుగ్రహం వల్ల సుఖం, సంపద, సంతానం, శాంతి కలుగుతాయి. ప్రసాదాన్ని ఎప్పుడూ నిరాకరించకూడదు, మొక్కును వాయిదా వేయకూడదు అన్నదే ఈ కథ సందేశం.",
           "The blessing — Whoever performs this vrata with devotion, listens to the story and accepts the prasadam with respect receives happiness, wealth, children and peace by the grace of Lord Satyanarayana. The message of the story: never refuse the Lord's prasadam, and never put off a vow."),
        _end(),
    ]),

    # --------------------------------------------------------------- Varalakshmi
    "varalakshmi-vratam": (KATHA_TITLE, [
        _start(),
        _p("ఒకనాడు కైలాసంలో పార్వతీదేవి పరమశివుని అడిగింది: 'స్వామీ, స్త్రీలకు సర్వసౌభాగ్యాలు, సుఖసంతోషాలు కలిగించే వ్రతం ఏదైనా చెప్పండి.' అప్పుడు శివుడు వరలక్ష్మీ వ్రతం గురించి ఈ కథ చెప్పాడు.",
           "One day in Kailasa, Goddess Parvati asked Lord Shiva: 'Lord, tell me a vrata that brings women every good fortune, happiness and well-being.' Then Shiva told her this story of the Varalakshmi Vratam."),
        _p("మగధ దేశంలోని కుండిన నగరంలో చారుమతి అనే గృహిణి ఉండేది. ఆమె భర్తను, అత్తమామలను భక్తితో సేవిస్తూ, ఇంటి పనులను శ్రద్ధగా చేసుకుంటూ ఉండేది. ఆమె సద్గుణాలకు మెచ్చిన వరలక్ష్మీదేవి ఒకనాడు ఆమె కలలో కనిపించి, 'శ్రావణ మాసం పౌర్ణమికి ముందు వచ్చే శుక్రవారం నాడు నన్ను పూజించు; నీవు కోరిన వరాలన్నీ ఇస్తాను' అని చెప్పింది.",
           "In the city of Kundina in the land of Magadha lived a housewife named Charumati. She served her husband and his parents with love and looked after her home with care. Pleased with her goodness, Goddess Varalakshmi appeared in her dream and said: 'Worship me on the Friday before the full moon of Shravana, and I will grant all that you wish for.'"),
        _p("చారుమతి నిద్రలేచి ఆ కలను కుటుంబానికి, ఇరుగుపొరుగు స్త్రీలకు చెప్పింది. ఆ శుక్రవారం అందరూ తలస్నానం చేసి, కొత్త వస్త్రాలు ధరించి, కలశం పెట్టి అమ్మవారిని ఆవాహన చేసి, భక్తితో పూజించారు. తొమ్మిది ముడుల తోరం కట్టుకుని, అమ్మవారికి నైవేద్యం సమర్పించారు.",
           "Charumati woke up and told her family and the women of the neighbourhood about the dream. On that Friday they all bathed, wore new clothes, set up a kalasham, invoked the Goddess and worshipped her with devotion. They tied the thoram with nine knots and offered naivedyam to the Goddess."),
        _p("వారు ప్రదక్షిణలు చేస్తుండగా మొదటి ప్రదక్షిణకు కాళ్లకు అందెలు, రెండవ దానికి చేతులకు బంగారు కంకణాలు, మూడవ దానికి సర్వాభరణాలు కలిగాయి. వారి ఇళ్లు ధనధాన్యాలతో నిండిపోయాయి. అప్పటినుండి వారు ప్రతి సంవత్సరం ఈ వ్రతం చేస్తూ సుఖసంతోషాలతో జీవించారు.",
           "As they walked around in pradakshina, anklets appeared on their feet after the first round, golden bangles on their wrists after the second, and every ornament after the third. Their homes filled with wealth and grain. From then on they performed the vrata every year and lived in happiness."),
        _p("ఫలశ్రుతి — ఈ కథను విని, అక్షతలు శిరస్సుపై వేసుకుని, ముత్తైదువులకు తాంబూలం ఇచ్చి వ్రతం పూర్తి చేసినవారికి వరలక్ష్మీదేవి అనుగ్రహంతో సౌభాగ్యం, సంతానం, ఐశ్వర్యం కలుగుతాయి.",
           "The blessing — Whoever hears this story, puts the akshata on their head, gives tambulam to married women and completes the vrata receives good fortune, children and prosperity by the grace of Goddess Varalakshmi."),
        _end(),
    ]),

    # ------------------------------------------------------------------ Deepavali
    "deepavali-lakshmi-puja": (STORY_TITLE, [
        _start(),
        _p("నరకాసుర వధ — భూదేవి కుమారుడైన నరకాసురుడు ప్రాగ్జ్యోతిషపురాన్ని పాలిస్తూ, వరగర్వంతో దేవతలను, ఋషులను బాధించాడు. ఇంద్రుని తల్లి అదితి కుండలాలను అపహరించి, పదహారు వేల మంది రాజకుమార్తెలను బంధించాడు. దేవతల ప్రార్థనతో శ్రీకృష్ణుడు సత్యభామతో కలిసి గరుడవాహనంపై వెళ్లి యుద్ధం చేశాడు.",
           "The end of Narakasura — Narakasura, son of Bhudevi, ruled Pragjyotishapura and, proud of his boons, tormented the gods and sages. He stole the earrings of Aditi, mother of Indra, and imprisoned sixteen thousand princesses. When the gods prayed, Sri Krishna rode out on Garuda with Satyabhama and fought him."),
        _p("ఆశ్వయుజ బహుళ చతుర్దశి నాడు సత్యభామ, కృష్ణుడు కలిసి నరకాసురుని సంహరించారు. చనిపోయే ముందు నరకాసురుడు, 'నా మరణ దినాన్ని ప్రజలు దీపాలతో పండుగగా జరుపుకోవాలి' అని వరం కోరాడు. అందుకే ఆ రోజు నరక చతుర్దశిగా, మరుసటి అమావాస్య దీపావళిగా జరుపుకుంటాము.",
           "On Ashvayuja Bahula Chaturdashi, Satyabhama and Krishna together slew Narakasura. Before dying, he asked that people celebrate the day of his death with lamps. So that day is kept as Naraka Chaturdashi, and the new moon that follows as Deepavali."),
        _p("లక్ష్మీదేవి ఆగమనం — దేవదానవులు క్షీరసాగరాన్ని మథించినప్పుడు శ్రీమహాలక్ష్మి ఆవిర్భవించి శ్రీమహావిష్ణువును వరించింది. దీపావళి అమావాస్య రాత్రి లక్ష్మీదేవి ఇంటింటా సంచరిస్తుందని, శుభ్రంగా ఉండి దీపాలతో వెలిగే ఇళ్లలో నివసిస్తుందని నమ్మకం. అందుకే ఆ రాత్రి ఇల్లంతా దీపాలు వెలిగించి లక్ష్మీపూజ చేస్తాము.",
           "The coming of Lakshmi — When the gods and asuras churned the ocean of milk, Sri Mahalakshmi rose from it and chose Lord Vishnu. It is believed that on the new-moon night of Deepavali, Lakshmi visits every home and stays where the house is clean and bright with lamps. That is why we light lamps all through the house and worship Lakshmi that night."),
        _p("ఈ పండుగ చీకటిపై వెలుగు, చెడుపై మంచి సాధించిన విజయానికి సంకేతం. భక్తితో లక్ష్మీపూజ చేసినవారి ఇంట ధనధాన్యాలు, శాంతి నిలుస్తాయి.",
           "The festival marks the victory of light over darkness and of good over evil. In homes where Lakshmi is worshipped with devotion, wealth, plenty and peace remain."),
        _end(),
    ]),

    # ------------------------------------------------------------ Karthika Shiva
    "karthika-somavaram-shiva-puja": (STORY_TITLE, [
        _start(),
        _p("సోమవారం శివునికి ప్రీతి ఎందుకు — దక్షప్రజాపతి తన ఇరవై ఏడుగురు కుమార్తెలను (నక్షత్రాలను) చంద్రునికి ఇచ్చి వివాహం చేశాడు. చంద్రుడు రోహిణి పట్ల మాత్రమే ప్రేమ చూపడంతో, మిగతా కుమార్తెల ఫిర్యాదు విని దక్షుడు 'నీవు క్షయవ్యాధితో క్షీణించిపోదువుగాక' అని శపించాడు.",
           "Why Monday is dear to Shiva — Daksha Prajapati gave his twenty-seven daughters, the nakshatras, in marriage to Chandra, the Moon. Chandra loved only Rohini, and when the other daughters complained, Daksha cursed him: 'May you waste away with a wasting disease.'"),
        _p("రోజురోజుకు క్షీణిస్తున్న చంద్రుడు ప్రభాస క్షేత్రంలో శివలింగాన్ని ప్రతిష్ఠించి, మహామృత్యుంజయ మంత్రంతో ఘోర తపస్సు చేశాడు. ప్రసన్నుడైన పరమశివుడు, 'పక్షం రోజులు క్షీణించి, పక్షం రోజులు వృద్ధి చెందుతావు' అని శాపాన్ని సడలించి, చంద్రుని తన జటాజూటంలో ధరించాడు. అందుకే శివుడు చంద్రశేఖరుడు, సోముని పేరుతో వచ్చే సోమవారం శివునికి ప్రీతికరం.",
           "Growing weaker every day, Chandra installed a Shiva lingam at Prabhasa and did intense penance with the Mahamrityunjaya mantra. Pleased, Lord Shiva softened the curse: the Moon would wane for one fortnight and wax for the next. Shiva then placed the Moon in his matted hair. So Shiva is Chandrashekhara, and Monday, Soma-vara, the Moon's day, is dear to him."),
        _p("కార్తీక మాస మహిమ — కార్తీక మాసం శివకేశవులిద్దరికీ ప్రీతికరం. ఈ మాసంలో తెల్లవారుజామున నదీస్నానం, సాయంకాలం శివాలయంలో గానీ ఇంట్లో గానీ దీపారాధన చేస్తే పాపాలు తొలగుతాయని కార్తీక పురాణం చెబుతుంది. కార్తీక సోమవారాల్లో ఉపవాసం ఉండి, సాయంత్రం శివునికి అభిషేకం చేసి దీపం వెలిగించి, నక్షత్ర దర్శనం తర్వాత భోజనం చేయడం ఆచారం.",
           "The glory of Karthika — The month of Karthika is dear to both Shiva and Vishnu. The Karthika Purana says that bathing in a river at dawn and lighting a lamp in the evening, at a Shiva temple or at home, washes away sins. On Karthika Mondays it is the custom to fast, perform abhishekam to Shiva in the evening, light a lamp and eat only after seeing the stars."),
        _p("ఫలశ్రుతి — భక్తితో కార్తీక సోమవార వ్రతం చేసినవారికి ఆరోగ్యం, దీర్ఘాయువు, మనశ్శాంతి కలుగుతాయి; చంద్రునికి లాగే కష్టాలు తొలగిపోతాయి.",
           "The blessing — Those who keep the Karthika Monday vrata with devotion are blessed with health, long life and peace of mind, and like the Moon, they are freed from their troubles."),
        _end(),
    ]),

    # ------------------------------------------------------------------- Navaratri
    "navaratri-durga-puja": (STORY_TITLE, [
        _start(),
        _p("మహిషాసురుడనే రాక్షసుడు బ్రహ్మను గురించి తపస్సు చేసి, 'ఏ పురుషుని చేతిలోనూ మరణం ఉండకూడదు' అని వరం పొందాడు. ఆ వరగర్వంతో దేవతలను జయించి స్వర్గాన్ని ఆక్రమించాడు. దేవతలు బ్రహ్మ, విష్ణు, మహేశ్వరులను శరణు వేడారు.",
           "The asura Mahisha did penance to Brahma and won the boon that no man could kill him. Proud of this boon, he defeated the gods and seized heaven. The gods went to Brahma, Vishnu and Shiva for refuge."),
        _p("త్రిమూర్తుల, దేవతలందరి కోపాగ్ని నుండి ఒక దివ్య తేజస్సు ఉద్భవించి, అది దుర్గాదేవిగా రూపం దాల్చింది. శివుడు త్రిశూలాన్ని, విష్ణువు చక్రాన్ని, ఇంద్రుడు వజ్రాన్ని, హిమవంతుడు సింహవాహనాన్ని ఇచ్చారు. దశభుజాలతో, సర్వాయుధాలతో అమ్మవారు సింహవాహనంపై యుద్ధానికి బయలుదేరింది.",
           "From the blazing anger of the Trimurti and all the gods arose a divine radiance, which took the form of Goddess Durga. Shiva gave her his trident, Vishnu his discus, Indra his thunderbolt, and Himavan a lion to ride. With ten arms and every weapon, the Goddess rode out to battle."),
        _p("తొమ్మిది రోజులు, తొమ్మిది రాత్రులు అమ్మవారు మహిషాసురుని సేనలతో యుద్ధం చేసింది. రాక్షసుడు దున్నపోతు, సింహం, ఏనుగు వంటి రూపాలు మార్చుకుంటూ పోరాడాడు. పదవ రోజున అమ్మవారు అతన్ని సంహరించి మహిషాసురమర్దినిగా పూజలందుకుంది. ఆ విజయ దినమే విజయదశమి.",
           "For nine days and nine nights the Goddess fought Mahishasura's armies. The asura kept changing form, into a buffalo, a lion and an elephant. On the tenth day she slew him and was worshipped as Mahishasuramardini. That day of victory is Vijayadashami."),
        _p("విజయదశమి నాడే పాండవులు అజ్ఞాతవాసం ముగించి, శమీవృక్షంపై దాచిన ఆయుధాలను తీసుకున్నారు; శ్రీరాముడు రావణునిపై విజయం సాధించాడు. అందుకే ఆ రోజు శమీపూజ చేసి, కొత్త పనులు ప్రారంభిస్తాము. నవరాత్రుల్లో అమ్మవారిని భక్తితో పూజించినవారికి ధైర్యం, విజయం, సర్వమంగళం కలుగుతాయి.",
           "It was also on Vijayadashami that the Pandavas ended their year in hiding and took back the weapons they had hidden in the Shami tree, and that Sri Rama won victory over Ravana. So on that day we worship the Shami tree and begin new work. Those who worship the Goddess with devotion during Navaratri are blessed with courage, victory and every good thing."),
        _end(),
    ]),

    # ---------------------------------------------------------------- Janmashtami
    "krishna-janmashtami": (STORY_TITLE, [
        _start(),
        _p("మథుర రాజైన కంసుడు తన చెల్లెలు దేవకిని వసుదేవునికి ఇచ్చి వివాహం చేసి, రథం నడుపుతుండగా, 'దేవకి ఎనిమిదవ గర్భంలో పుట్టేవాడే నిన్ను చంపుతాడు' అని ఆకాశవాణి పలికింది. భయపడిన కంసుడు దేవకీ వసుదేవులను చెరసాలలో బంధించి, పుట్టిన ఆరుగురు శిశువులను చంపాడు. ఏడవ గర్భాన్ని యోగమాయ రోహిణి గర్భానికి మార్చగా బలరాముడు జన్మించాడు.",
           "Kamsa, king of Mathura, married his sister Devaki to Vasudeva. As he drove their chariot, a voice from the sky said: 'Devaki's eighth child will kill you.' In fear, Kamsa threw Devaki and Vasudeva into prison and killed their first six children. Yogamaya moved the seventh child to Rohini's womb, and Balarama was born."),
        _p("శ్రావణ బహుళ అష్టమి నాడు, రోహిణి నక్షత్రంలో, అర్ధరాత్రి చెరసాలలో శ్రీకృష్ణుడు శంఖ చక్ర గదా పద్మాలతో దేవకీ వసుదేవులకు దర్శనమిచ్చి, తర్వాత పసిబాలునిగా మారాడు. ఆయన ఆజ్ఞతో సంకెళ్లు వీడిపోయాయి, తలుపులు తెరుచుకున్నాయి, కాపలాదారులు నిద్రలోకి జారుకున్నారు.",
           "On Shravana Bahula Ashtami, under the Rohini star, at midnight in the prison, Sri Krishna appeared to Devaki and Vasudeva with conch, discus, mace and lotus, and then became a baby. At his will the chains fell away, the doors opened and the guards fell asleep."),
        _p("వసుదేవుడు శిశువును బుట్టలో పెట్టుకుని, జోరున కురుస్తున్న వర్షంలో యమునా నదిని దాటాడు. ఆదిశేషుడు పడగ విప్పి గొడుగు పట్టాడు, యమున దారి ఇచ్చింది. గోకులంలో నందుని ఇంట యశోదకు పుట్టిన యోగమాయను తీసుకుని, కృష్ణుని అక్కడ ఉంచి తిరిగి వచ్చాడు.",
           "Vasudeva placed the baby in a basket and crossed the Yamuna in pouring rain. Adishesha spread his hoods as an umbrella, and the river made way. In Gokulam, at Nanda's house, he left Krishna beside Yashoda and returned with her newborn daughter, Yogamaya."),
        _p("ఉదయం కంసుడు ఆ శిశువును చంపబోగా, ఆమె చేతినుండి జారి ఆకాశానికి ఎగిరి, 'నిన్ను చంపేవాడు ఇప్పటికే పుట్టి, క్షేమంగా పెరుగుతున్నాడు' అని చెప్పి అదృశ్యమైంది. గోకులంలో కృష్ణుడు యశోదానందుల ముద్దుబిడ్డగా పెరిగి, చివరకు కంసుని సంహరించి ధర్మాన్ని నిలిపాడు.",
           "In the morning, when Kamsa tried to kill the baby, she slipped from his hands, rose into the sky and said: 'The one who will kill you is already born and growing up safely,' and vanished. In Gokulam Krishna grew up as the darling of Yashoda and Nanda, and in time he slew Kamsa and restored dharma."),
        _p("ఆ రోజు ఉపవాసం ఉండి, అర్ధరాత్రి కృష్ణునికి పూజ చేసి, పాలు, వెన్న, అటుకులు నివేదించి, ఉట్టి కొట్టే వేడుక జరుపుకుంటాము. భక్తితో కృష్ణాష్టమి జరుపుకున్నవారి ఇంట ఆనందం, సంతాన సౌభాగ్యం నిలుస్తాయి.",
           "On this day we fast, worship Krishna at midnight, offer milk, butter and poha, and celebrate by breaking the hanging pot (utti). Homes that keep Krishnashtami with devotion are filled with joy and blessed with children."),
        _end(),
    ]),

    # -------------------------------------------------------------- Rama Navami
    "sri-rama-navami": (STORY_TITLE, [
        _start(),
        _p("అయోధ్య రాజైన దశరథ మహారాజుకు చాలా కాలం సంతానం లేదు. వసిష్ఠుని సలహాతో ఋష్యశృంగ మహర్షి చేత పుత్రకామేష్టి యాగం చేయించాడు. యజ్ఞకుండం నుండి ఒక దివ్యపురుషుడు పాయసపాత్రతో వచ్చి రాజుకు ఇచ్చాడు. ఆ పాయసాన్ని రాజు కౌసల్య, సుమిత్ర, కైకేయిలకు పంచాడు.",
           "King Dasharatha of Ayodhya had no children for a long time. On Vasishtha's advice, he had the sage Rishyashringa perform the Putrakameshti yagna. A divine being rose from the sacred fire with a bowl of payasam and gave it to the king, who shared it among his queens Kausalya, Sumitra and Kaikeyi."),
        _p("చైత్ర శుద్ధ నవమి నాడు, పునర్వసు నక్షత్రంలో, మధ్యాహ్న సమయంలో కౌసల్యకు శ్రీరాముడు జన్మించాడు. కైకేయికి భరతుడు, సుమిత్రకు లక్ష్మణ శత్రుఘ్నులు జన్మించారు. శ్రీమహావిష్ణువే రావణ సంహారం కోసం, ధర్మ స్థాపన కోసం శ్రీరామునిగా అవతరించాడు.",
           "On Chaitra Shukla Navami, under the Punarvasu star, at midday, Sri Rama was born to Kausalya. Bharata was born to Kaikeyi, and Lakshmana and Shatrughna to Sumitra. Lord Vishnu himself took birth as Rama to end Ravana and establish dharma."),
        _p("విశ్వామిత్రునితో వెళ్లి యాగరక్షణ చేసి, మిథిలలో శివధనుస్సును విరిచి సీతాదేవిని వివాహమాడాడు. తండ్రి మాట కోసం పద్నాలుగేళ్లు వనవాసం చేశాడు. రావణుడు సీతను అపహరించగా, హనుమంతుడు, సుగ్రీవుల సహాయంతో లంకపై యుద్ధం చేసి రావణుని సంహరించి, సీతతో అయోధ్యకు తిరిగి వచ్చి పట్టాభిషిక్తుడయ్యాడు. ఆయన పాలనే రామరాజ్యం.",
           "He went with Vishvamitra to protect his yagna, broke Shiva's bow in Mithila and married Sita. To keep his father's word, he lived fourteen years in the forest. When Ravana carried Sita away, Rama, with Hanuman and Sugriva, waged war on Lanka, slew Ravana, returned to Ayodhya with Sita and was crowned. His rule is remembered as Rama Rajya."),
        _p("శ్రీరామనవమి నాడే సీతారాముల కళ్యాణం జరిగిందని భావించి, భద్రాచలం సహా ఆలయాల్లో, ఇళ్లలో సీతారామ కళ్యాణం జరుపుతారు. పానకం, వడపప్పు ప్రసాదంగా పంచుతారు. భక్తితో రామనామం జపించినవారికి సకల శుభాలు కలుగుతాయి.",
           "Sita Rama Kalyanam is also celebrated on Sri Rama Navami, at Bhadrachalam and other temples and in homes. Panakam and vadapappu are shared as prasadam. Whoever chants the name of Rama with devotion is blessed with every good thing."),
        _end(),
    ]),

    # ----------------------------------------------------------- Vasant Panchami
    "vasant-panchami-saraswati-puja": (STORY_TITLE, [
        _start(),
        _p("సృష్టి ప్రారంభంలో బ్రహ్మదేవుడు లోకాలను, జీవులను సృష్టించాడు. కానీ ఎక్కడా శబ్దం, మాట, సంగీతం లేక సృష్టి అంతా నిశ్శబ్దంగా, నిస్తేజంగా ఉంది. అసంతృప్తితో బ్రహ్మ తన కమండలంలోని జలాన్ని చల్లగా, ఒక దివ్య తేజస్సు నుండి శ్వేతవస్త్రధారిణి, వీణాపాణి అయిన సరస్వతీదేవి ఆవిర్భవించింది.",
           "At the beginning of creation, Brahma made the worlds and all living beings. But there was no sound, no speech, no music; the whole creation was silent and dull. Unhappy, Brahma sprinkled water from his kamandalu, and from a divine light arose Goddess Saraswati, dressed in white, holding a veena."),
        _p("అమ్మవారు వీణ మీటగానే లోకమంతా నాదంతో నిండిపోయింది. నదులు గలగలలాడాయి, పక్షులు కిలకిలలాడాయి, జీవులకు మాట వచ్చింది. బ్రహ్మ ఆమెను వాగ్దేవిగా, విద్యకు, జ్ఞానానికి, కళలకు అధిదేవతగా ప్రతిష్ఠించాడు. ఆ రోజే మాఘ శుద్ధ పంచమి — వసంత పంచమి, శ్రీపంచమి.",
           "As she played her veena, the world filled with sound. Rivers began to murmur, birds began to sing and living beings found speech. Brahma honoured her as Vagdevi, the goddess of speech, learning, wisdom and the arts. That day was Magha Shukla Panchami: Vasant Panchami, also called Sri Panchami."),
        _p("అందుకే ఈ రోజు పిల్లలకు అక్షరాభ్యాసం చేయిస్తారు, విద్యార్థులు పుస్తకాలు, కలాలు, సంగీత వాద్యాలు అమ్మవారి ముందు ఉంచి పూజిస్తారు. బాసర వంటి సరస్వతీ క్షేత్రాల్లో విశేష ఉత్సవాలు జరుగుతాయి. భక్తితో పూజించినవారికి విద్య, బుద్ధి, వాక్శుద్ధి కలుగుతాయి.",
           "That is why children begin their first letters (aksharabhyasam) on this day, and students place their books, pens and musical instruments before the Goddess and worship them. Saraswati shrines such as Basara hold special festivities. Those who worship her with devotion are blessed with learning, wisdom and pure speech."),
        _end(),
    ]),

    # -------------------------------------------------------------- Ratha Saptami
    "ratha-saptami-surya-puja": (STORY_TITLE, [
        _start(),
        _p("కశ్యప మహర్షికి, అదితి దేవికి మాఘ శుద్ధ సప్తమి నాడు సూర్యభగవానుడు జన్మించాడని పురాణాలు చెబుతాయి. అందుకే ఈ రోజు సూర్య జయంతి. ఈ రోజు నుండి సూర్యుడు ఏడు గుర్రాలు పూన్చిన తన రథాన్ని ఉత్తర దిశగా మళ్లిస్తాడని, వసంతానికి, పంటలకు ప్రారంభం అని భావిస్తారు. అందుకే రథసప్తమి.",
           "The Puranas say that the Sun god was born to the sage Kashyapa and Aditi on Magha Shukla Saptami, so this day is Surya Jayanti. From this day the Sun is said to turn his chariot of seven horses towards the north, marking the start of spring and the growing season. Hence the name Ratha Saptami."),
        _p("పూర్వం కాంభోజ దేశపు రాజు యశోవర్మకు చాలా కాలం తర్వాత పుట్టిన కుమారుడు ఎప్పుడూ అనారోగ్యంతో బాధపడేవాడు. ఋషుల సలహాతో రాజు రథసప్తమి వ్రతం చేసి, సూర్యుని భక్తితో పూజించాడు. ఆ పుణ్యంతో కుమారుడు సంపూర్ణ ఆరోగ్యవంతుడై, గొప్ప రాజుగా పేరు పొందాడు.",
           "Long ago, King Yashovarma of Kamboja had a son after many years, but the boy was always ill. On the advice of the sages, the king kept the Ratha Saptami vrata and worshipped the Sun with devotion. By that merit the prince became completely healthy and grew into a renowned king."),
        _p("ఈ రోజు సూర్యోదయానికి ముందు తలపై, భుజాలపై ఏడు జిల్లేడు (అర్క) ఆకులు, రేగుపండ్లు పెట్టుకుని స్నానం చేస్తారు. ముగ్గులో రథం వేసి, ఆవుపిడకల మంటపై పాలు పొంగించి పరమాన్నం వండి, చిక్కుడు ఆకులపై సూర్యునికి నివేదిస్తారు. భక్తితో సూర్యుని ఆరాధించినవారికి ఆరోగ్యం, తేజస్సు, ఏడు జన్మల పాపాల నుండి విముక్తి కలుగుతాయి.",
           "On this day, before sunrise, people bathe with seven arka (jilledu) leaves and regi berries placed on the head and shoulders. They draw a chariot in rangoli, boil milk over a fire of cow-dung cakes, cook paramannam and offer it to the Sun on broad-bean leaves. Those who worship the Sun with devotion are blessed with health and radiance and are freed from the sins of seven lives."),
        _end(),
    ]),

    # -------------------------------------------------------------------- Hanuman
    "hanuman-puja": (STORY_TITLE, [
        _start(),
        _p("అంజనాదేవి, కేసరిల కుమారునిగా వాయుదేవుని అనుగ్రహంతో హనుమంతుడు జన్మించాడు. పసితనంలో ఉదయిస్తున్న సూర్యుని పండు అనుకుని పట్టుకోవడానికి ఆకాశంలోకి ఎగిరాడు. ఇంద్రుడు వజ్రాయుధంతో కొట్టగా దవడ (హనువు) దెబ్బతిన్నది; అందుకే ఆయన హనుమంతుడు అయ్యాడు.",
           "Hanuman was born to Anjana Devi and Kesari, by the blessing of Vayu, the wind god. As a baby he took the rising sun for a ripe fruit and leapt into the sky to catch it. Indra struck him with his thunderbolt and injured his jaw (hanu), and so he came to be called Hanuman."),
        _p("కుమారుని దెబ్బకు కోపించిన వాయుదేవుడు లోకమంతా గాలి ఆపేశాడు. దేవతలంతా వచ్చి వాయుదేవుని శాంతింపజేసి, హనుమంతునికి చిరంజీవిత్వం, అపారమైన బలం, బుద్ధి, ఏ ఆయుధమూ హాని చేయలేని వరాలిచ్చారు.",
           "Angry at his son's injury, Vayu stopped the wind across the world. The gods came to calm him, and they blessed Hanuman with immortality, boundless strength and wisdom, and protection from every weapon."),
        _p("సుగ్రీవుని మంత్రిగా ఉన్న హనుమంతుడు శ్రీరాముని కలిసి, ఆయనకు పరమభక్తుడయ్యాడు. సముద్రాన్ని దాటి లంకలో సీతమ్మను కనుగొని రాముని ఉంగరం ఇచ్చాడు, లంకను దహనం చేశాడు. యుద్ధంలో లక్ష్మణుడు మూర్ఛపోగా సంజీవని పర్వతాన్నే ఎత్తుకొచ్చి ప్రాణాలు కాపాడాడు.",
           "As Sugriva's minister, Hanuman met Sri Rama and became his greatest devotee. He leapt across the ocean, found Sita in Lanka, gave her Rama's ring and set Lanka on fire. When Lakshmana fell unconscious in battle, Hanuman carried back the whole Sanjeevani mountain and saved his life."),
        _p("మంగళవారం, శనివారం హనుమంతుని పూజించి, సిందూరం, తమలపాకుల మాల సమర్పించి, హనుమాన్ చాలీసా పఠించినవారికి భయం, గ్రహదోషాలు తొలగి, ధైర్యం, ఆరోగ్యం, విజయం కలుగుతాయి.",
           "Those who worship Hanuman on Tuesdays and Saturdays, offer sindoor and a garland of betel leaves and recite the Hanuman Chalisa are freed from fear and planetary afflictions and blessed with courage, health and success."),
        _end(),
    ]),

    # --------------------------------------------------------- Subrahmanya Shashti
    "subrahmanya-shashti": (STORY_TITLE, [
        _start(),
        _p("తారకాసురుడు తపస్సు చేసి, 'శివుని కుమారుని చేతిలో తప్ప మరెవరి చేతిలోనూ మరణం ఉండకూడదు' అని వరం పొందాడు. సతీదేవి వియోగంతో శివుడు తపస్సులో ఉండటంతో తనకు మరణం లేదని భావించి, దేవతలను బాధించాడు.",
           "The asura Taraka did penance and won the boon that only a son of Shiva could kill him. Since Shiva, grieving for Sati, was absorbed in penance, Taraka believed he could never die, and he tormented the gods."),
        _p("పార్వతీదేవి తపస్సుతో శివుని వివాహమాడింది. శివుని తేజస్సును అగ్ని, గంగ మోసుకుని శరవణ పొదలో ఉంచగా, అక్కడ ఆరుగురు శిశువులు జన్మించారు. కృత్తికలు వారిని పెంచారు. పార్వతి వారిని ఆలింగనం చేసుకోగా ఆరు ముఖాలతో ఒకే బాలునిగా మారాడు — షణ్ముఖుడు, కార్తికేయుడు, సుబ్రహ్మణ్యుడు.",
           "Through her penance, Parvati married Shiva. Shiva's radiance was carried by Agni and the Ganga to a bed of reeds (sharavana), where six babies were born and were raised by the Krittika stars. When Parvati embraced them, they became one boy with six faces: Shanmukha, Kartikeya, Subrahmanya."),
        _p("దేవసేనాధిపతిగా నియమితుడైన సుబ్రహ్మణ్యుడు మార్గశిర శుద్ధ షష్ఠి నాడు తారకాసురుని సంహరించి దేవతలను కాపాడాడు. ఆయన దేవసేనను, వల్లిని వివాహమాడాడు. తెలుగు ప్రాంతాల్లో ఆయనను నాగరూపంలో కూడా పూజిస్తారు; అందుకే ఈ రోజు పుట్టలో పాలు పోసే ఆచారం ఉంది.",
           "Made commander of the gods' army, Subrahmanya slew Tarakasura on Margashira Shukla Shashti and saved the gods. He married Devasena and Valli. In the Telugu lands he is also worshipped in serpent form, which is why people pour milk into anthills on this day."),
        _p("భక్తితో షష్ఠి వ్రతం చేసినవారికి సంతానం, ఆరోగ్యం కలుగుతాయి, సర్పదోషాలు, చర్మవ్యాధులు తొలగుతాయని విశ్వాసం.",
           "It is believed that those who keep the Shashti vrata with devotion are blessed with children and good health, and are freed from serpent afflictions (sarpa dosha) and skin ailments."),
        _end(),
    ]),

    # --------------------------------------------------------- Ksheerabdi Dwadashi
    "ksheerabdi-dwadashi-tulasi-puja": (STORY_TITLE, [
        _start(),
        _p("ఆషాఢ శుద్ధ ఏకాదశి నాడు యోగనిద్రలోకి వెళ్లిన శ్రీమహావిష్ణువు కార్తీక శుద్ధ ఏకాదశి నాడు మేల్కొంటాడు. మరుసటి రోజు, కార్తీక శుద్ధ ద్వాదశి నాడు లక్ష్మీదేవితో, బ్రహ్మాది దేవతలతో కలిసి బృందావనానికి (తులసి వనానికి) వస్తాడని, దేవదానవులు క్షీరసాగర మథనం ప్రారంభించింది కూడా ఈ రోజేనని పురాణాలు చెబుతాయి. అందుకే ఇది క్షీరాబ్ది ద్వాదశి.",
           "Lord Vishnu, who goes into yoga-nidra on Ashadha Shukla Ekadashi, wakes on Karthika Shukla Ekadashi. The Puranas say that on the next day, Karthika Shukla Dwadashi, he comes to Brindavan, the tulasi grove, with Lakshmi, Brahma and the gods, and that the churning of the ocean of milk also began on this day. So it is called Ksheerabdi Dwadashi."),
        _p("తులసి కథ — రాక్షసరాజు జలంధరుని భార్య బృంద మహా పతివ్రత. ఆమె పాతివ్రత్య బలంతో జలంధరుడు అజేయుడై దేవతలను బాధించాడు. లోకరక్షణ కోసం విష్ణువు ఆమె పాతివ్రత్యాన్ని భంగపరచగా, జలంధరుడు శివుని చేతిలో హతుడయ్యాడు. నిజం తెలిసిన బృంద విష్ణువును శిలగా మారమని శపించి, తాను అగ్నిలో ప్రవేశించింది.",
           "The story of Tulasi — Vrinda, wife of the asura king Jalandhara, was a woman of great virtue. Her virtue made Jalandhara invincible, and he tormented the gods. To protect the worlds, Vishnu broke her vow, and Jalandhara was slain by Shiva. When Vrinda learned the truth, she cursed Vishnu to become a stone and entered the fire."),
        _p("ఆమె భక్తికి మెచ్చిన విష్ణువు, 'నీవు తులసిగా పుట్టి లోకమంతా పూజలందుకుంటావు; నేను సాలగ్రామ శిలగా నిన్ను ఎప్పుడూ ధరిస్తాను; తులసి దళం లేని పూజను నేను స్వీకరించను' అని వరమిచ్చాడు. అందుకే ఈ రోజు తులసి కోట వద్ద ఉసిరి కొమ్మను, విష్ణువు ప్రతిమను ఉంచి తులసీ కళ్యాణం జరుపుతారు.",
           "Moved by her devotion, Vishnu blessed her: 'You will be born as Tulasi and be worshipped across the world. As the Shaligrama stone I will always keep you with me, and I will not accept any worship offered without a tulasi leaf.' That is why on this day an amla branch and an image of Vishnu are placed at the tulasi plant and Tulasi Kalyanam is celebrated."),
        _p("ఈ రోజు సాయంత్రం తులసి కోట వద్ద దీపాలు వెలిగించి పూజించిన స్త్రీలకు సౌభాగ్యం, కుటుంబానికి సుఖశాంతులు కలుగుతాయని విశ్వాసం.",
           "It is believed that women who light lamps and worship at the tulasi plant this evening are blessed with good fortune, and their families with happiness and peace."),
        _end(),
    ]),

    # ---------------------------------------------------------------- Venkateswara
    "venkateswara-puja": (STORY_TITLE, [
        _start(),
        _p("ఒకసారి ఋషులు యజ్ఞఫలాన్ని త్రిమూర్తుల్లో ఎవరికి సమర్పించాలో తెలుసుకోవడానికి భృగు మహర్షిని పంపారు. వైకుంఠంలో విష్ణువు తనను చూడలేదని భావించి, భృగువు కోపంతో ఆయన వక్షస్థలాన్ని కాలితో తన్నాడు. విష్ణువు కోపించకుండా మహర్షి పాదాలు ఒత్తి సేవించాడు. కానీ తాను నివసించే వక్షస్థలానికి అవమానం జరిగిందని లక్ష్మీదేవి వైకుంఠాన్ని వీడి భూలోకానికి వెళ్లిపోయింది.",
           "Once the sages sent Bhrigu Maharshi to find out which of the Trimurti should receive the fruit of their yagna. In Vaikuntha, feeling that Vishnu had ignored him, Bhrigu angrily kicked the Lord's chest. Vishnu did not get angry; instead he pressed and served the sage's feet. But Lakshmi, who dwells on that chest, felt insulted, left Vaikuntha and went down to earth."),
        _p("లక్ష్మిని వెతుకుతూ విష్ణువు భూలోకానికి వచ్చి వేంకటాద్రి (శేషాచలం) మీద ఒక పుట్టలో తపస్సు చేశాడు. బ్రహ్మ, శివులు ఆవు, దూడల రూపంలో చోళరాజు ఆలమందలో చేరి, రోజూ ఆ పుట్టలో పాలు ధారపోసేవారు. ఇది తెలిసిన గోపాలకుడు గొడ్డలి విసరగా, స్వామి దానికి అడ్డు నిలిచి గాయపడ్డాడు. తర్వాత వకుళమాత సంరక్షణలో శ్రీనివాసునిగా నివసించాడు.",
           "Searching for Lakshmi, Vishnu came to earth and sat in penance inside an anthill on Venkatadri, the Seshachalam hills. Brahma and Shiva joined the Chola king's herd as a cow and a calf and poured their milk into the anthill every day. When the cowherd found out and threw his axe, the Lord took the blow himself and was wounded. He then lived as Srinivasa in the care of Vakula Devi."),
        _p("ఒకనాడు వేటకు వెళ్లిన శ్రీనివాసుడు ఆకాశరాజు కుమార్తె పద్మావతిని చూసి, ఇద్దరూ ఒకరినొకరు ఇష్టపడ్డారు. వివాహ ఖర్చుల కోసం శ్రీనివాసుడు కుబేరుని వద్ద ఋణం తీసుకున్నాడు. బ్రహ్మాది దేవతల సమక్షంలో వైభవంగా శ్రీనివాస పద్మావతుల కళ్యాణం జరిగింది. ఆ ఋణాన్ని తీర్చడానికే స్వామి కలియుగాంతం వరకు తిరుమలలో నిలిచి, భక్తుల కానుకలు స్వీకరిస్తున్నాడని విశ్వాసం.",
           "One day, while hunting, Srinivasa met Padmavati, daughter of King Akasha Raja, and they came to love each other. For the wedding expenses Srinivasa took a loan from Kubera. Srinivasa and Padmavati were married in grand style in the presence of Brahma and all the gods. It is believed that the Lord stays at Tirumala till the end of the Kali age, accepting his devotees' offerings, to repay that loan."),
        _p("శనివారం వేంకటేశ్వర స్వామిని భక్తితో పూజించి, గోవింద నామాలు స్మరించినవారి కష్టాలు తొలగి, కోరిన కోరికలు నెరవేరుతాయి. 'కలౌ వేంకటనాయకః' — కలియుగంలో వేంకటేశ్వరుడే ప్రత్యక్ష దైవం.",
           "Those who worship Lord Venkateswara with devotion on Saturdays and chant the names of Govinda are freed from their troubles and their wishes are fulfilled. 'Kalau Venkatanayakah': in the Kali age, Venkateswara is the living god."),
        _end(),
    ]),
}


def add_katha(item: dict) -> dict:
    """Put the story section in a starter puja (before the final Arati section)."""
    k = KATHAS.get(item.get("slug"))
    if not k:
        return item
    title, steps = k
    sections = item["sections"]
    for sec in sections:          # Satyanarayana already has a short "Vrata katha" section: fill it in
        if (sec.get("title") or {}).get("en") == "Vrata katha":
            sec["steps"] = list(steps)
            return item
    sections.insert(max(len(sections) - 1, 0), {"title": dict(title), "steps": list(steps)})
    return item
