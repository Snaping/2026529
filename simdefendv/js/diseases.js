const diseaseData = [
    {
        id: 1,
        name: '耐甲氧西林金黄色葡萄球菌感染',
        englishName: 'MRSA Infection',
        category: 'skin',
        categoryName: '皮肤软组织',
        bacteria: '金黄色葡萄球菌 (Staphylococcus aureus)',
        resistanceLevel: 'high',
        resistanceRate: 45,
        mortalityRate: 15,
        highRisk: true,
        description: 'MRSA是最常见的多重耐药菌之一，可引起皮肤感染、肺炎、血流感染等多种疾病。对β-内酰胺类抗生素广泛耐药。',
        detailedInfo: {
            overview: '耐甲氧西林金黄色葡萄球菌(MRSA)是一种对β-内酰胺类抗生素具有耐药性的金黄色葡萄球菌。自1961年首次发现以来，MRSA已成为全球医院感染的重要病原菌。',
            transmission: '主要通过接触传播，包括直接接触患者或间接接触被污染的物品。社区获得性MRSA(CA-MRSA)可在健康人群中传播。',
            symptoms: '皮肤感染表现为红肿、疼痛、脓疱；严重时可引起败血症、肺炎、心内膜炎等侵袭性感染。',
            riskFactors: ['长期住院', '手术史', '侵入性操作', '免疫功能低下', '抗生素使用史'],
            effectiveAntibiotics: ['万古霉素', '利奈唑胺', '达托霉素', '替加环素'],
            resistantAntibiotics: ['青霉素', '头孢菌素', '甲氧西林', '苯唑西林'],
            preventionMeasures: ['严格手卫生', '接触隔离', '合理使用抗生素', '环境清洁消毒'],
            statistics: {
                globalCases: '约200万/年',
                hospitalAcquired: '80%',
                communityAcquired: '20%'
            }
        }
    },
    {
        id: 2,
        name: '耐万古霉素肠球菌感染',
        englishName: 'VRE Infection',
        category: 'blood',
        categoryName: '血流感染',
        bacteria: '屎肠球菌/粪肠球菌',
        resistanceLevel: 'high',
        resistanceRate: 35,
        mortalityRate: 25,
        highRisk: true,
        description: 'VRE对万古霉素等糖肽类抗生素耐药，是医院感染的重要病原菌，治疗选择非常有限。',
        detailedInfo: {
            overview: '耐万古霉素肠球菌(VRE)是指对万古霉素产生耐药性的肠球菌属细菌，主要包括屎肠球菌和粪肠球菌。VRE感染病死率高，治疗困难。',
            transmission: '主要通过接触传播，可通过医护人员的手、被污染的医疗器械和环境传播。',
            symptoms: '可引起尿路感染、血流感染、腹腔感染、心内膜炎等，临床表现与感染部位相关。',
            riskFactors: ['长期住院', 'ICU入住', '广谱抗生素使用', '免疫抑制', '肾脏疾病'],
            effectiveAntibiotics: ['利奈唑胺', '达托霉素', '替加环素', '奎奴普丁/达福普汀'],
            resistantAntibiotics: ['万古霉素', '替考拉宁', '氨苄西林', '庆大霉素'],
            preventionMeasures: ['接触隔离', '严格手卫生', '环境消毒', '抗菌药物管理'],
            statistics: {
                globalCases: '约50万/年',
                icuInfections: '60%',
                mortality: '20-35%'
            }
        }
    },
    {
        id: 3,
        name: '碳青霉烯耐药肠杆菌科感染',
        englishName: 'CRE Infection',
        category: 'blood',
        categoryName: '血流感染',
        bacteria: '肺炎克雷伯菌、大肠杆菌等',
        resistanceLevel: 'high',
        resistanceRate: 28,
        mortalityRate: 40,
        highRisk: true,
        description: 'CRE被称为"超级细菌"，对几乎所有β-内酰胺类抗生素耐药，死亡率极高。',
        detailedInfo: {
            overview: '碳青霉烯耐药肠杆菌科(CRE)是指对碳青霉烯类抗生素耐药的肠杆菌科细菌。由于治疗选择极少，CRE感染被称为"噩梦细菌"。',
            transmission: '主要在医院内传播，通过接触患者、污染的环境和医疗器械传播。',
            symptoms: '可引起尿路感染、肺炎、血流感染、腹腔感染等，症状取决于感染部位。',
            riskFactors: ['长期住院', 'ICU入住', '机械通气', '留置导管', '器官移植'],
            effectiveAntibiotics: ['多粘菌素', '替加环素', '头孢他啶/阿维巴坦', '美罗培南/法硼巴坦'],
            resistantAntibiotics: ['亚胺培南', '美罗培南', '头孢菌素', '喹诺酮类'],
            preventionMeasures: ['强化感控措施', '接触隔离', '抗菌药物管理', '主动筛查'],
            statistics: {
                globalCases: '约100万/年',
                mortality: '40-50%',
                resistanceTrend: '逐年上升'
            }
        }
    },
    {
        id: 4,
        name: '多重耐药铜绿假单胞菌感染',
        englishName: 'MDR-PA Infection',
        category: 'respiratory',
        categoryName: '呼吸道感染',
        bacteria: '铜绿假单胞菌 (Pseudomonas aeruginosa)',
        resistanceLevel: 'high',
        resistanceRate: 38,
        mortalityRate: 22,
        highRisk: true,
        description: '铜绿假单胞菌是医院感染的重要病原菌，易产生多重耐药性，尤其在囊性纤维化患者中常见。',
        detailedInfo: {
            overview: '多重耐药铜绿假单胞菌(MDR-PA)是指对三类或三类以上抗生素耐药的铜绿假单胞菌，是医院获得性肺炎的重要病原菌。',
            transmission: '通过接触传播、空气传播，可在医院环境中长期存活。',
            symptoms: '肺炎表现为发热、咳嗽、咳痰、呼吸困难；也可引起伤口感染、尿路感染、血流感染等。',
            riskFactors: ['囊性纤维化', 'COPD', '机械通气', '长期住院', '免疫抑制'],
            effectiveAntibiotics: ['多粘菌素', '头孢洛扎/他唑巴坦', '亚胺培南-瑞来巴坦', '环丙沙星(敏感株)'],
            resistantAntibiotics: ['青霉素类', '头孢菌素', '碳青霉烯类', '氨基糖苷类'],
            preventionMeasures: ['严格手卫生', '设备消毒', '抗菌药物管理', '感染控制'],
            statistics: {
                globalCases: '约150万/年',
                ventilatorPneumonia: '25%',
                cysticFibrosis: '70%'
            }
        }
    },
    {
        id: 5,
        name: '耐多药结核病',
        englishName: 'MDR-TB',
        category: 'respiratory',
        categoryName: '呼吸道感染',
        bacteria: '结核分枝杆菌',
        resistanceLevel: 'high',
        resistanceRate: 18,
        mortalityRate: 20,
        highRisk: true,
        description: 'MDR-TB对异烟肼和利福平耐药，治疗周期长，费用高，治愈率低。',
        detailedInfo: {
            overview: '耐多药结核病(MDR-TB)是指结核分枝杆菌至少对异烟肼和利福平两种最有效的一线抗结核药物产生耐药性。',
            transmission: '通过呼吸道飞沫传播，传染性强。',
            symptoms: '长期咳嗽、咳痰、咯血、低热、盗汗、体重下降等。',
            riskFactors: ['治疗不规范', '中断治疗', '接触MDR-TB患者', 'HIV感染'],
            effectiveAntibiotics: ['贝达喹啉', '普托马尼', '利奈唑胺', '氯法齐明'],
            resistantAntibiotics: ['异烟肼', '利福平', '乙胺丁醇', '吡嗪酰胺'],
            preventionMeasures: ['规范治疗', '早期发现', '隔离治疗', '直接面视下服药(DOT)'],
            statistics: {
                globalCases: '约50万/年',
                treatmentSuccess: '57%',
                treatmentDuration: '18-24个月'
            }
        }
    },
    {
        id: 6,
        name: '产超广谱β-内酰胺酶细菌感染',
        englishName: 'ESBL Infection',
        category: 'urinary',
        categoryName: '泌尿道感染',
        bacteria: '大肠杆菌、肺炎克雷伯菌',
        resistanceLevel: 'medium',
        resistanceRate: 42,
        mortalityRate: 12,
        highRisk: false,
        description: 'ESBL可水解青霉素类和头孢菌素类抗生素，是社区和医院尿路感染的常见病原菌。',
        detailedInfo: {
            overview: '产超广谱β-内酰胺酶(ESBL)的细菌能够水解青霉素类、头孢菌素类和单环β-内酰胺类抗生素，导致这些药物失效。',
            transmission: '通过粪口途径、接触传播，可引起社区获得性感染。',
            symptoms: '尿路感染表现为尿频、尿急、尿痛；也可引起腹腔感染、血流感染等。',
            riskFactors: ['近期抗生素使用', '住院史', '留置导尿管', '老年患者'],
            effectiveAntibiotics: ['碳青霉烯类', '头孢他啶/阿维巴坦', '呋喃妥因', '磷霉素'],
            resistantAntibiotics: ['青霉素', '头孢菌素', '氨曲南'],
            preventionMeasures: ['合理使用抗生素', '严格手卫生', '导尿管护理'],
            statistics: {
                globalCases: '约300万/年',
                utiProportion: '40%',
                communityOnset: '50%'
            }
        }
    },
    {
        id: 7,
        name: '艰难梭菌感染',
        englishName: 'CDI',
        category: 'gastrointestinal',
        categoryName: '消化道感染',
        bacteria: '艰难梭菌 (Clostridioides difficile)',
        resistanceLevel: 'medium',
        resistanceRate: 25,
        mortalityRate: 10,
        highRisk: false,
        description: '抗生素相关腹泻的主要原因，可引起伪膜性肠炎，严重时可危及生命。',
        detailedInfo: {
            overview: '艰难梭菌感染(CDI)是抗生素相关性腹泻的最常见原因，可导致从轻度腹泻到致命性伪膜性肠炎的一系列临床表现。',
            transmission: '通过粪口途径传播，芽孢可在环境中长期存活。',
            symptoms: '水样便、腹痛、发热、白细胞升高，严重时可出现中毒性巨结肠、肠穿孔。',
            riskFactors: ['广谱抗生素使用', '长期住院', '老年患者', '质子泵抑制剂使用'],
            effectiveAntibiotics: ['非达霉素', '万古霉素(口服)', ' fidaxomicin'],
            resistantAntibiotics: ['克林霉素', '氟喹诺酮类', '头孢菌素类'],
            preventionMeasures: ['抗生素管理', '接触隔离', '环境消毒', '手卫生'],
            statistics: {
                globalCases: '约250万/年',
                recurrence: '20-30%',
                attributableCost: '$50亿/年'
            }
        }
    },
    {
        id: 8,
        name: '多重耐药鲍曼不动杆菌感染',
        englishName: 'MDR-AB Infection',
        category: 'respiratory',
        categoryName: '呼吸道感染',
        bacteria: '鲍曼不动杆菌 (Acinetobacter baumannii)',
        resistanceLevel: 'high',
        resistanceRate: 55,
        mortalityRate: 30,
        highRisk: true,
        description: '鲍曼不动杆菌具有极强的环境适应能力和耐药性发展能力，是ICU感染的重要病原菌。',
        detailedInfo: {
            overview: '多重耐药鲍曼不动杆菌(MDR-AB)是医院感染的重要病原菌，因其强大的耐药性和环境生存能力，被称为"革兰阴性MRSA"。',
            transmission: '通过接触传播、空气传播，可在物体表面存活数周。',
            symptoms: '可引起呼吸机相关性肺炎、血流感染、伤口感染、脑膜炎等。',
            riskFactors: ['ICU入住', '机械通气', '广谱抗生素', '手术', '创伤'],
            effectiveAntibiotics: ['多粘菌素', '替加环素', '头孢地尔', '米诺环素'],
            resistantAntibiotics: ['头孢菌素', '碳青霉烯类', '喹诺酮类', '氨基糖苷类'],
            preventionMeasures: ['强化感染控制', '环境消毒', '抗菌药物管理', '主动筛查'],
            statistics: {
                globalCases: '约100万/年',
                icuInfections: '20%',
                panDrugResistant: '15%'
            }
        }
    },
    {
        id: 9,
        name: '耐药淋病奈瑟菌感染',
        englishName: 'Drug-Resistant Gonorrhea',
        category: 'blood',
        categoryName: '性传播疾病',
        bacteria: '淋病奈瑟菌',
        resistanceLevel: 'medium',
        resistanceRate: 15,
        mortalityRate: 1,
        highRisk: false,
        description: '淋病治疗面临越来越多的耐药挑战，已出现对头孢曲松耐药的菌株。',
        detailedInfo: {
            overview: '耐药淋病奈瑟菌已成为全球公共卫生威胁，该菌已逐步对磺胺类、青霉素、四环素、喹诺酮类产生耐药性。',
            transmission: '通过性接触传播，也可母婴传播。',
            symptoms: '男性表现为尿道炎，女性多无症状或表现为宫颈炎，可引起盆腔炎、不育等并发症。',
            riskFactors: ['多个性伴侣', '无保护性行为', '性工作者', '既往淋病感染史'],
            effectiveAntibiotics: ['头孢曲松', '阿奇霉素(联合)', '大观霉素'],
            resistantAntibiotics: ['青霉素', '四环素', '环丙沙星', '头孢克肟'],
            preventionMeasures: ['安全性行为', '早期筛查治疗', '接触者追踪', '耐药监测'],
            statistics: {
                globalCases: '约8700万/年',
                drugResistant: '10-30%',
                ceftriaxoneResistance: '上升趋势'
            }
        }
    },
    {
        id: 10,
        name: '耐氟康唑念珠菌感染',
        englishName: 'Fluconazole-Resistant Candida',
        category: 'blood',
        categoryName: '血流感染',
        bacteria: '白色念珠菌及其他念珠菌',
        resistanceLevel: 'medium',
        resistanceRate: 12,
        mortalityRate: 20,
        highRisk: false,
        description: '念珠菌是最常见的侵袭性真菌感染病原菌，耐药性问题日益突出。',
        detailedInfo: {
            overview: '耐氟康唑念珠菌感染是免疫低下患者的重要并发症，尤其是白色念珠菌和光滑念珠菌的耐药问题突出。',
            transmission: '内源性感染为主，也可通过接触传播。',
            symptoms: '念珠菌血症表现为发热、寒战，可累及多个器官；黏膜感染表现为鹅口疮、阴道炎。',
            riskFactors: ['长期住院', 'ICU入住', '广谱抗生素', '中心静脉导管', '免疫抑制'],
            effectiveAntibiotics: ['棘白菌素类', '两性霉素B', '伏立康唑'],
            resistantAntibiotics: ['氟康唑', '伊曲康唑'],
            preventionMeasures: ['抗真菌药物管理', '导管护理', '感染控制', '高危患者预防'],
            statistics: {
                globalCases: '约70万/年',
                mortality: '15-35%',
                fluconazoleResistance: '10-15%'
            }
        }
    },
    {
        id: 11,
        name: '社区获得性耐药肺炎',
        englishName: 'Drug-Resistant CAP',
        category: 'respiratory',
        categoryName: '呼吸道感染',
        bacteria: '肺炎链球菌、流感嗜血杆菌',
        resistanceLevel: 'medium',
        resistanceRate: 20,
        mortalityRate: 8,
        highRisk: false,
        description: '社区获得性肺炎中耐药菌比例逐年增加，影响经验性治疗效果。',
        detailedInfo: {
            overview: '社区获得性肺炎(CAP)中肺炎链球菌等病原菌的耐药性问题日益严重，影响初始经验性治疗的成功率。',
            transmission: '通过呼吸道飞沫传播。',
            symptoms: '发热、咳嗽、咳痰、胸痛、呼吸困难等典型肺炎表现。',
            riskFactors: ['近期抗生素使用', '老年患者', '基础疾病', '住院史'],
            effectiveAntibiotics: ['呼吸喹诺酮类', 'β-内酰胺+大环内酯', '头孢曲松'],
            resistantAntibiotics: ['青霉素', '红霉素', '复方磺胺甲恶唑'],
            preventionMeasures: ['肺炎疫苗接种', '合理使用抗生素', '早期诊断'],
            statistics: {
                globalCases: '约1.5亿/年',
                pneumoResistance: '20-40%',
                macrolideResistance: '30-50%'
            }
        }
    },
    {
        id: 12,
        name: '耐药伤寒沙门菌感染',
        englishName: 'Drug-Resistant Typhoid',
        category: 'gastrointestinal',
        categoryName: '消化道感染',
        bacteria: '伤寒沙门菌',
        resistanceLevel: 'medium',
        resistanceRate: 25,
        mortalityRate: 5,
        highRisk: false,
        description: '多重耐药伤寒在南亚等地区流行，治疗选择有限。',
        detailedInfo: {
            overview: '耐药伤寒沙门菌感染，尤其是广泛耐药伤寒(XDR-Typhoid)的出现，给伤寒治疗带来严重挑战。',
            transmission: '粪口途径，通过污染的水和食物传播。',
            symptoms: '持续高热、腹痛、腹泻或便秘、玫瑰疹、肝脾肿大等。',
            riskFactors: ['疫区旅行', '饮用不洁水源', '卫生条件差'],
            effectiveAntibiotics: ['阿奇霉素', '头孢曲松', '美罗培南'],
            resistantAntibiotics: ['氨苄西林', '氯霉素', '复方磺胺甲恶唑', '环丙沙星'],
            preventionMeasures: ['安全饮用水', '疫苗接种', '食品安全', '手卫生'],
            statistics: {
                globalCases: '约1100万/年',
                MDRProportion: '25%',
                XDRCases: '上升趋势'
            }
        }
    }
];

const categoryNames = {
    respiratory: '呼吸道感染',
    urinary: '泌尿道感染',
    skin: '皮肤软组织',
    gastrointestinal: '消化道感染',
    blood: '血流感染'
};
