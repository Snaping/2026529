import { Dynasty } from '../types';

export const dynasties: Dynasty[] = [
  {
    id: 'xia',
    name: '夏朝',
    startYear: -2070,
    endYear: -1600,
    duration: 470,
    capital: '阳城、斟鄩',
    founder: '禹',
    primaryColor: '#1a1a2e',
    secondaryColor: '#4a4a6a',
    description: '中国历史上第一个世袭制朝代，标志着中国从原始社会进入奴隶制社会。夏朝共传十四代，十七后，延续约470年。',
    influence: '夏朝奠定了中国世袭制度的基础，"家天下"取代了"公天下"，对后世政治制度产生了深远影响。夏朝的青铜器制作技术也为商周青铜文明奠定了基础。',
    territory: '主要统治区域在今河南中西部、山西南部一带',
    persons: [
      {
        id: 'xia-yu',
        name: '禹',
        title: '夏朝开国君主',
        birthYear: -2120,
        deathYear: -2060,
        description: '因治水有功，舜禅位于禹。禹建立夏朝，是中国历史上第一个奴隶制国家的开创者。',
        achievement: '治理洪水、划分九州、建立夏朝',
        avatar: '👑'
      },
      {
        id: 'xia-qi',
        name: '启',
        title: '夏朝第二位君主',
        description: '禹之子，继承王位后，确立了世袭制度，"公天下"变为"家天下"。',
        achievement: '确立世袭制、巩固夏朝统治',
        avatar: '⚔️'
      },
      {
        id: 'xia-jie',
        name: '桀',
        title: '夏朝末代君主',
        description: '历史上有名的暴君，荒淫无度，最终导致夏朝被商汤所灭。',
        achievement: '夏朝亡国之君',
        avatar: '💀'
      }
    ],
    events: [
      {
        id: 'xia-event-1',
        name: '大禹治水',
        year: -2100,
        description: '大禹采用疏导的方法，历经十三年终于平息了洪水，三过家门而不入的故事流传至今。',
        impact: '大禹治水的成功，使人民安居乐业，为夏朝的建立奠定了基础。'
      },
      {
        id: 'xia-event-2',
        name: '禹传子启',
        year: -2070,
        description: '禹死后，其子启继位，打破了传统的禅让制，开始了世袭制。',
        impact: '"公天下"变为"家天下"，世袭制度延续了四千多年。'
      },
      {
        id: 'xia-event-3',
        name: '夏桀亡国',
        year: -1600,
        description: '夏桀荒淫无道，商汤起兵伐夏，夏朝灭亡。',
        impact: '结束了夏朝近500年的统治，开创了商朝的新纪元。'
      }
    ]
  },
  {
    id: 'shang',
    name: '商朝',
    startYear: -1600,
    endYear: -1046,
    duration: 554,
    capital: '亳、殷',
    founder: '商汤',
    primaryColor: '#2d2d44',
    secondaryColor: '#5a5a8a',
    description: '中国历史上第二个朝代，是中国第一个有直接同时期文字记载的王朝。商朝的甲骨文和青铜器达到了很高的水平。',
    influence: '商朝的甲骨文是中国已知最早的成熟文字系统，为汉字的发展奠定了基础。商朝的青铜文明达到了前所未有的高度，司母戊鼎是其代表。',
    territory: '主要统治区域在今河南、山东、河北一带',
    persons: [
      {
        id: 'shang-tang',
        name: '商汤',
        title: '商朝开国君主',
        description: '原是夏朝方国商国的君主，在伊尹辅佐下灭夏建商。',
        achievement: '灭夏建商、任用贤能、开创商朝盛世',
        avatar: '👑'
      },
      {
        id: 'shang-pan-geng',
        name: '盘庚',
        title: '商朝君主',
        description: '商朝第十九位君主，迁都于殷，使商朝再度兴盛。',
        achievement: '盘庚迁殷、稳定商朝政局',
        avatar: '🏛️'
      },
      {
        id: 'shang-zhou',
        name: '纣王',
        title: '商朝末代君主',
        description: '商纣王在位期间，屡次发动战争，同时荒淫无道，最终导致商朝灭亡。',
        achievement: '商朝亡国之君',
        avatar: '💀'
      },
      {
        id: 'shang-yi-yin',
        name: '伊尹',
        title: '商朝贤相',
        description: '商朝初年著名政治家、思想家，辅佐商汤灭夏，后来又辅佐多位商朝君主。',
        achievement: '辅佐商汤、治理国家、成为后世贤相典范',
        avatar: '📜'
      }
    ],
    events: [
      {
        id: 'shang-event-1',
        name: '商汤灭夏',
        year: -1600,
        description: '商汤在鸣条之战中击败夏桀，夏朝灭亡，商朝建立。',
        impact: '结束了夏朝的统治，开创了商朝长达五百多年的历史。'
      },
      {
        id: 'shang-event-2',
        name: '盘庚迁殷',
        year: -1300,
        description: '盘庚将都城从奄迁到殷，此后商朝都城稳定下来，商朝进入稳定发展时期。',
        impact: '商朝政治中心稳定，文化繁荣，"殷"成为商朝的代名词。'
      },
      {
        id: 'shang-event-3',
        name: '甲骨文出现',
        year: -1200,
        description: '商朝晚期出现了刻在龟甲和兽骨上的文字，用于占卜和记事。',
        impact: '甲骨文是中国已知最早的成熟文字，是汉字的源头。'
      },
      {
        id: 'shang-event-4',
        name: '武王伐纣',
        year: -1046,
        description: '周武王率领诸侯联军，在牧野之战中击败商纣王，商朝灭亡。',
        impact: '结束了商朝的统治，建立了周朝，开启了中国历史的新纪元。'
      }
    ]
  },
  {
    id: 'zhou',
    name: '周朝',
    startYear: -1046,
    endYear: -256,
    duration: 790,
    capital: '镐京、洛邑',
    founder: '周武王',
    primaryColor: '#8B4513',
    secondaryColor: '#D2691E',
    description: '中国历史上存在时间最长的朝代，分为西周和东周两个时期。周朝的礼乐制度、分封制度对后世影响深远。',
    influence: '周朝的礼乐制度、分封制、宗法制成为中国古代社会的基本制度。春秋战国时期的百家争鸣，奠定了中国传统文化的基础。',
    territory: '统治区域北至辽宁，南至长江流域，西至甘肃，东至大海',
    persons: [
      {
        id: 'zhou-wu',
        name: '周武王',
        title: '周朝开国君主',
        description: '周文王之子，继承父志，联合诸侯伐纣，建立周朝。',
        achievement: '武王伐纣、建立周朝、分封诸侯',
        avatar: '👑'
      },
      {
        id: 'zhou-gong',
        name: '周公旦',
        title: '周朝政治家',
        description: '周武王之弟，辅佐周成王，制定礼乐制度，是中国古代伟大的政治家、思想家。',
        achievement: '制礼作乐、辅佐成王、奠定周朝制度基础',
        avatar: '📜'
      },
      {
        id: 'zhou-confucius',
        name: '孔子',
        title: '思想家、教育家',
        birthYear: -551,
        deathYear: -479,
        description: '春秋时期鲁国人，儒家学派创始人，提出"仁"的思想，整理编订六经。',
        achievement: '创立儒家学派、兴办私学、整理文化典籍',
        avatar: '🎓'
      },
      {
        id: 'zhou-laozi',
        name: '老子',
        title: '思想家',
        description: '春秋时期楚国人，道家学派创始人，著有《道德经》。',
        achievement: '创立道家学派、著《道德经》、提出无为而治思想',
        avatar: '☯️'
      },
      {
        id: 'zhou-qinshihuang',
        name: '秦始皇',
        title: '秦朝开国皇帝',
        birthYear: -259,
        deathYear: -210,
        description: '战国末期秦国君主，统一六国，建立中国历史上第一个中央集权的大一统王朝。',
        achievement: '统一六国、建立帝制、统一文字度量衡',
        avatar: '⚔️'
      }
    ],
    events: [
      {
        id: 'zhou-event-1',
        name: '牧野之战',
        year: -1046,
        description: '周武王率领诸侯联军，在牧野击败商纣王，商朝灭亡。',
        impact: '结束了商朝的统治，建立了周朝，开创了中国历史上最长的朝代。'
      },
      {
        id: 'zhou-event-2',
        name: '周公制礼作乐',
        year: -1000,
        description: '周公旦制定礼乐制度，规范社会秩序。',
        impact: '礼乐制度成为中国古代社会的基本制度，影响深远。'
      },
      {
        id: 'zhou-event-3',
        name: '平王东迁',
        year: -770,
        description: '周平王将都城从镐京迁至洛邑，史称东周，中国历史进入春秋战国时期。',
        impact: '周朝王室衰微，诸侯争霸，中国进入大变革时代。'
      },
      {
        id: 'zhou-event-4',
        name: '百家争鸣',
        year: -500,
        description: '春秋战国时期，儒家、道家、法家、墨家等各家学派纷纷涌现，思想文化空前繁荣。',
        impact: '奠定了中国传统文化的基础，对后世产生了深远影响。'
      },
      {
        id: 'zhou-event-5',
        name: '秦灭六国',
        year: -221,
        description: '秦王嬴政先后灭掉六国，统一中国。',
        impact: '结束了春秋战国以来的分裂局面，建立了中国历史上第一个大一统王朝。'
      }
    ]
  },
  {
    id: 'qin',
    name: '秦朝',
    startYear: -221,
    endYear: -207,
    duration: 14,
    capital: '咸阳',
    founder: '秦始皇嬴政',
    primaryColor: '#0a0a0a',
    secondaryColor: '#333333',
    description: '中国历史上第一个中央集权的大一统王朝，虽然只存在了14年，但对后世影响深远。',
    influence: '秦朝建立的中央集权制度、郡县制、统一的文字度量衡货币等，奠定了中国两千多年政治制度的基本格局。',
    territory: '东至东海，西到陇西，北至长城一带，南达南海',
    persons: [
      {
        id: 'qin-shihuang',
        name: '秦始皇嬴政',
        title: '秦朝开国皇帝',
        birthYear: -259,
        deathYear: -210,
        description: '中国历史上第一个使用"皇帝"称号的君主，统一六国，建立中央集权制度。',
        achievement: '统一六国、建立帝制、统一文字度量衡、修筑长城',
        avatar: '👑'
      },
      {
        id: 'qin-li-si',
        name: '李斯',
        title: '秦朝丞相',
        description: '秦朝著名政治家、文学家，协助秦始皇统一六国，制定各项制度。',
        achievement: '协助统一六国、制定郡县制、统一文字',
        avatar: '📜'
      },
      {
        id: 'qin-ershi',
        name: '秦二世胡亥',
        title: '秦朝末代皇帝',
        description: '秦始皇第十八子，在赵高、李斯帮助下继位，后被赵高逼迫自杀。',
        achievement: '秦朝亡国之君',
        avatar: '💀'
      },
      {
        id: 'qin-chen-sheng',
        name: '陈胜',
        title: '农民起义领袖',
        description: '秦朝末年农民起义领袖，与吴广一起发动大泽乡起义，喊出"王侯将相宁有种乎"的口号。',
        achievement: '发动中国历史上第一次大规模农民起义',
        avatar: '⚔️'
      }
    ],
    events: [
      {
        id: 'qin-event-1',
        name: '秦统一六国',
        year: -221,
        description: '秦王嬴政先后灭掉韩、赵、魏、楚、燕、齐六国，完成统一。',
        impact: '结束了春秋战国以来的分裂局面，建立了中国历史上第一个大一统王朝。'
      },
      {
        id: 'qin-event-2',
        name: '统一文字度量衡',
        year: -220,
        description: '秦始皇下令统一文字、度量衡、货币，促进了各地区经济文化交流。',
        impact: '巩固了国家统一，促进了经济文化发展，影响深远。'
      },
      {
        id: 'qin-event-3',
        name: '修筑长城',
        year: -214,
        description: '秦始皇派蒙恬修筑万里长城，抵御北方匈奴入侵。',
        impact: '长城成为中华民族的象征，世界七大奇迹之一。'
      },
      {
        id: 'qin-event-4',
        name: '焚书坑儒',
        year: -213,
        description: '秦始皇采纳李斯建议，焚毁六国史书和诸子百家著作，坑杀儒生。',
        impact: '造成了文化浩劫，钳制了思想，但也统一了思想。'
      },
      {
        id: 'qin-event-5',
        name: '陈胜吴广起义',
        year: -209,
        description: '陈胜、吴广在大泽乡发动起义，揭开了秦末农民起义的序幕。',
        impact: '中国历史上第一次大规模农民起义，动摇了秦朝统治。'
      },
      {
        id: 'qin-event-6',
        name: '秦朝灭亡',
        year: -207,
        description: '刘邦攻入咸阳，秦王子婴投降，秦朝灭亡。',
        impact: '结束了秦朝14年的统治，为汉朝的建立奠定了基础。'
      }
    ]
  },
  {
    id: 'han',
    name: '汉朝',
    startYear: -202,
    endYear: 220,
    duration: 422,
    capital: '长安、洛阳',
    founder: '汉高祖刘邦',
    primaryColor: '#8B0000',
    secondaryColor: '#CD5C5C',
    description: '中国历史上继秦朝之后的大一统王朝，分为西汉和东汉两个时期，是中国历史上最强盛的时代之一。',
    influence: '汉朝的"汉"成为中华民族的名称，汉族、汉字、汉语等都源于汉朝。汉朝开辟了丝绸之路，促进了东西方文化交流。',
    territory: '东至朝鲜，西至葱岭，南至越南，北至阴山',
    persons: [
      {
        id: 'han-liu-bang',
        name: '刘邦',
        title: '汉朝开国皇帝',
        birthYear: -256,
        deathYear: -195,
        description: '秦末农民起义领袖，击败项羽，建立汉朝。',
        achievement: '建立汉朝、休养生息、稳定社会',
        avatar: '👑'
      },
      {
        id: 'han-wu-di',
        name: '汉武帝刘彻',
        title: '西汉皇帝',
        birthYear: -156,
        deathYear: -87,
        description: '西汉第七位皇帝，在位期间，汉朝达到鼎盛时期。',
        achievement: '罢黜百家独尊儒术、开疆拓土、开辟丝绸之路',
        avatar: '⚔️'
      },
      {
        id: 'han-sima-qian',
        name: '司马迁',
        title: '史学家',
        birthYear: -145,
        deathYear: -86,
        description: '西汉史学家、思想家，著有《史记》，被称为"史家之绝唱，无韵之离骚"。',
        achievement: '著《史记》、开创纪传体史书体例',
        avatar: '📜'
      },
      {
        id: 'han-zhang-qian',
        name: '张骞',
        title: '外交家、探险家',
        description: '西汉时期著名外交家，两次出使西域，开辟了丝绸之路。',
        achievement: '出使西域、开辟丝绸之路、促进东西方交流',
        avatar: '🐪'
      },
      {
        id: 'han-guang-wu',
        name: '光武帝刘秀',
        title: '东汉开国皇帝',
        birthYear: -5,
        deathYear: 57,
        description: '东汉开国皇帝，推翻王莽政权，恢复汉室，开创"光武中兴"。',
        achievement: '建立东汉、光武中兴、稳定社会',
        avatar: '👑'
      },
      {
        id: 'han-cai-lun',
        name: '蔡伦',
        title: '发明家',
        description: '东汉宦官，改进造纸术，使纸成为主要书写材料。',
        achievement: '改进造纸术、促进文化传播',
        avatar: '📄'
      }
    ],
    events: [
      {
        id: 'han-event-1',
        name: '刘邦建汉',
        year: -202,
        description: '刘邦击败项羽，在汜水之阳称帝，建立汉朝。',
        impact: '结束了秦末以来的战乱，建立了大一统的汉朝。'
      },
      {
        id: 'han-event-2',
        name: '文景之治',
        year: -180,
        description: '汉文帝、汉景帝在位期间，实行休养生息政策，社会经济得到恢复和发展。',
        impact: '为汉武帝时期的鼎盛奠定了物质基础。'
      },
      {
        id: 'han-event-3',
        name: '汉武帝即位',
        year: -141,
        description: '汉武帝刘彻即位，在位期间，汉朝达到鼎盛。',
        impact: '汉朝在政治、经济、军事、文化等方面都达到了前所未有的高度。'
      },
      {
        id: 'han-event-4',
        name: '张骞出使西域',
        year: -138,
        description: '张骞第一次出使西域，开辟了丝绸之路。',
        impact: '促进了东西方经济文化交流，丝绸之路成为东西方文明的桥梁。'
      },
      {
        id: 'han-event-5',
        name: '王莽篡汉',
        year: 8,
        description: '王莽篡汉，建立新朝，西汉灭亡。',
        impact: '结束了西汉210年的统治，但王莽改制失败，引发绿林赤眉起义。'
      },
      {
        id: 'han-event-6',
        name: '光武中兴',
        year: 25,
        description: '刘秀建立东汉，史称"光武中兴"。',
        impact: '恢复了汉室统治，社会经济得到恢复和发展。'
      },
      {
        id: 'han-event-7',
        name: '造纸术改进',
        year: 105,
        description: '蔡伦改进造纸术，使纸成为主要书写材料。',
        impact: '促进了文化传播，是中国古代四大发明之一。'
      },
      {
        id: 'han-event-8',
        name: '黄巾起义',
        year: 184,
        description: '张角领导的黄巾起义，揭开了东汉末年乱世的序幕。',
        impact: '动摇了东汉统治，导致三国鼎立局面的形成。'
      }
    ]
  },
  {
    id: 'tang',
    name: '唐朝',
    startYear: 618,
    endYear: 907,
    duration: 289,
    capital: '长安',
    founder: '唐高祖李渊',
    primaryColor: '#FFD700',
    secondaryColor: '#FFA500',
    description: '中国历史上最强盛的朝代之一，政治、经济、文化、艺术都达到了前所未有的高度，对世界影响深远。',
    influence: '唐朝的文化、制度、艺术等对周边国家产生了深远影响，日本、朝鲜等国深受唐朝影响。海外华人聚居地被称为"唐人街"。',
    territory: '东至朝鲜半岛，西至中亚咸海，南至越南顺化一带，北至贝加尔湖',
    persons: [
      {
        id: 'tang-li-yuan',
        name: '李渊',
        title: '唐朝开国皇帝',
        birthYear: 566,
        deathYear: 635,
        description: '隋朝末年起兵反隋，建立唐朝。',
        achievement: '建立唐朝、统一全国',
        avatar: '👑'
      },
      {
        id: 'tang-li-shi-min',
        name: '李世民',
        title: '唐太宗',
        birthYear: 598,
        deathYear: 649,
        description: '唐朝第二位皇帝，开创了"贞观之治"，是中国历史上最伟大的帝王之一。',
        achievement: '贞观之治、开疆拓土、虚心纳谏',
        avatar: '👑'
      },
      {
        id: 'tang-wu-ze-tian',
        name: '武则天',
        title: '武周皇帝',
        birthYear: 624,
        deathYear: 705,
        description: '中国历史上唯一的女皇帝，在位期间，社会经济继续发展。',
        achievement: '成为中国历史上唯一女皇帝、发展科举、开创殿试',
        avatar: '👸'
      },
      {
        id: 'tang-xuan-zong',
        name: '李隆基',
        title: '唐玄宗',
        birthYear: 685,
        deathYear: 762,
        description: '唐朝在位时间最长的皇帝，开创了"开元盛世"，后爆发"安史之乱"。',
        achievement: '开元盛世、发展经济文化',
        avatar: '🎭'
      },
      {
        id: 'tang-li-bai',
        name: '李白',
        title: '诗仙',
        birthYear: 701,
        deathYear: 762,
        description: '唐代伟大的浪漫主义诗人，被誉为"诗仙"。',
        achievement: '创作大量诗歌、开创浪漫主义诗风',
        avatar: '🍶'
      },
      {
        id: 'tang-du-fu',
        name: '杜甫',
        title: '诗圣',
        birthYear: 712,
        deathYear: 770,
        description: '唐代伟大的现实主义诗人，被誉为"诗圣"，其诗被称为"诗史"。',
        achievement: '创作大量现实主义诗歌、反映社会现实',
        avatar: '📝'
      },
      {
        id: 'tang-xuan-zang',
        name: '玄奘',
        title: '高僧、翻译家',
        description: '唐代著名高僧，西行天竺取经，著有《大唐西域记》。',
        achievement: '西行取经、翻译佛经、促进中印文化交流',
        avatar: '🪷'
      }
    ],
    events: [
      {
        id: 'tang-event-1',
        name: '唐朝建立',
        year: 618,
        description: '李渊在长安称帝，建立唐朝。',
        impact: '结束了隋朝末年的战乱，开启了唐朝近三百年的统治。'
      },
      {
        id: 'tang-event-2',
        name: '玄武门之变',
        year: 626,
        description: '李世民发动玄武门之变，杀死太子李建成和齐王李元吉，后即位为唐太宗。',
        impact: '李世民即位，开创了"贞观之治"。'
      },
      {
        id: 'tang-event-3',
        name: '贞观之治',
        year: 627,
        description: '唐太宗在位期间，政治清明，经济发展，文化繁荣，史称"贞观之治"。',
        impact: '奠定了唐朝盛世的基础，成为后世明君治国的典范。'
      },
      {
        id: 'tang-event-4',
        name: '武则天称帝',
        year: 690,
        description: '武则天改唐为周，自称圣神皇帝，成为中国历史上唯一的女皇帝。',
        impact: '打破了男性垄断皇权的传统，社会经济继续发展。'
      },
      {
        id: 'tang-event-5',
        name: '开元盛世',
        year: 713,
        description: '唐玄宗开元年间，唐朝达到鼎盛，史称"开元盛世"。',
        impact: '唐朝在政治、经济、文化等方面都达到了前所未有的高度。'
      },
      {
        id: 'tang-event-6',
        name: '安史之乱',
        year: 755,
        description: '安禄山、史思明发动叛乱，持续八年，唐朝由盛转衰。',
        impact: '唐朝由盛转衰，藩镇割据局面形成。'
      },
      {
        id: 'tang-event-7',
        name: '唐朝灭亡',
        year: 907,
        description: '朱温废掉唐哀帝，建立后梁，唐朝灭亡。',
        impact: '结束了唐朝近三百年的统治，中国进入五代十国时期。'
      }
    ]
  },
  {
    id: 'song',
    name: '宋朝',
    startYear: 960,
    endYear: 1279,
    duration: 319,
    capital: '东京开封府、临安府',
    founder: '宋太祖赵匡胤',
    primaryColor: '#2E8B57',
    secondaryColor: '#3CB371',
    description: '中国历史上商品经济、文化教育、科学创新高度繁荣的时代，分为北宋和南宋两个时期。',
    influence: '宋朝的经济、文化、科技都达到了很高的水平，四大发明中的三项（印刷术、指南针、火药）在宋朝得到广泛应用。',
    territory: '北宋：东至东海，南至南海，西至青海东部，北至海河一带；南宋：偏安江南',
    persons: [
      {
        id: 'song-zhao-kuang-yin',
        name: '赵匡胤',
        title: '宋朝开国皇帝',
        birthYear: 927,
        deathYear: 976,
        description: '后周大将，通过陈桥兵变建立宋朝。',
        achievement: '建立宋朝、杯酒释兵权、加强中央集权',
        avatar: '👑'
      },
      {
        id: 'song-wang-an-shi',
        name: '王安石',
        title: '政治家、改革家',
        birthYear: 1021,
        deathYear: 1086,
        description: '北宋著名政治家、文学家，主持熙宁变法。',
        achievement: '主持熙宁变法、改革政治经济',
        avatar: '📜'
      },
      {
        id: 'song-sima-guang',
        name: '司马光',
        title: '史学家',
        birthYear: 1019,
        deathYear: 1086,
        description: '北宋著名史学家，主编《资治通鉴》。',
        achievement: '主编《资治通鉴》、开创编年体通史体例',
        avatar: '📚'
      },
      {
        id: 'song-su-shi',
        name: '苏轼',
        title: '文学家、书法家',
        birthYear: 1037,
        deathYear: 1101,
        description: '北宋著名文学家、书法家、画家，"唐宋八大家"之一。',
        achievement: '诗词文书画俱佳、开创豪放派词风',
        avatar: '🎨'
      },
      {
        id: 'song-yue-fei',
        name: '岳飞',
        title: '抗金名将',
        birthYear: 1103,
        deathYear: 1142,
        description: '南宋著名抗金将领，精忠报国的典范，后被秦桧陷害致死。',
        achievement: '抗击金兵、精忠报国、岳家军威震天下',
        avatar: '⚔️'
      },
      {
        id: 'song-zhu-xi',
        name: '朱熹',
        title: '理学家',
        birthYear: 1130,
        deathYear: 1200,
        description: '南宋著名理学家，程朱理学的集大成者。',
        achievement: '集理学之大成、编著《四书章句集注》',
        avatar: '🎓'
      }
    ],
    events: [
      {
        id: 'song-event-1',
        name: '陈桥兵变',
        year: 960,
        description: '赵匡胤在陈桥驿发动兵变，黄袍加身，建立宋朝。',
        impact: '结束了五代十国的分裂局面，建立了宋朝。'
      },
      {
        id: 'song-event-2',
        name: '杯酒释兵权',
        year: 961,
        description: '宋太祖通过酒宴方式，解除武将兵权，加强中央集权。',
        impact: '解决了唐末以来藩镇割据的问题，但也导致了宋朝"重文轻武"的局面。'
      },
      {
        id: 'song-event-3',
        name: '王安石变法',
        year: 1069,
        description: '王安石主持变法，试图改变北宋积贫积弱的局面。',
        impact: '变法取得一定成效，但最终失败，加剧了北宋党争。'
      },
      {
        id: 'song-event-4',
        name: '靖康之变',
        year: 1127,
        description: '金军攻破东京，俘虏宋徽宗、宋钦宗，北宋灭亡。',
        impact: '北宋灭亡，南宋建立，宋室南渡。'
      },
      {
        id: 'song-event-5',
        name: '岳飞抗金',
        year: 1140,
        description: '岳飞率领岳家军在郾城大败金军，收复失地。',
        impact: '沉重打击了金军，但岳飞被秦桧陷害，抗金事业功败垂成。'
      },
      {
        id: 'song-event-6',
        name: '崖山海战',
        year: 1279,
        description: '南宋与元朝在崖山展开决战，南宋战败，陆秀夫背着幼帝跳海殉国，南宋灭亡。',
        impact: '南宋灭亡，元朝统一中国。'
      }
    ]
  },
  {
    id: 'ming',
    name: '明朝',
    startYear: 1368,
    endYear: 1644,
    duration: 276,
    capital: '南京、北京',
    founder: '明太祖朱元璋',
    primaryColor: '#DC143C',
    secondaryColor: '#F08080',
    description: '中国历史上最后一个由汉族建立的大一统王朝，政治、经济、文化都取得了很大成就。',
    influence: '明朝的郑和下西洋是世界航海史上的壮举，明朝的小说、戏曲、建筑等都达到了很高的水平。明朝的内阁制度对后世影响深远。',
    territory: '东起朝鲜，西据吐蕃，南包安南，北距大碛',
    persons: [
      {
        id: 'ming-zhu-yuan-zhang',
        name: '朱元璋',
        title: '明朝开国皇帝',
        birthYear: 1328,
        deathYear: 1398,
        description: '明朝开国皇帝，出身贫寒，参加元末农民起义，建立明朝。',
        achievement: '建立明朝、推翻元朝、休养生息',
        avatar: '👑'
      },
      {
        id: 'ming-zhu-di',
        name: '朱棣',
        title: '明成祖',
        birthYear: 1360,
        deathYear: 1424,
        description: '明朝第三位皇帝，通过靖难之役夺取皇位，开创了"永乐盛世"。',
        achievement: '永乐盛世、迁都北京、派郑和下西洋',
        avatar: '⚔️'
      },
      {
        id: 'ming-zheng-he',
        name: '郑和',
        title: '航海家',
        birthYear: 1371,
        deathYear: 1433,
        description: '明代著名航海家，七次下西洋，是世界航海史上的壮举。',
        achievement: '七下西洋、促进中外文化交流',
        avatar: '⛵'
      },
      {
        id: 'ming-qi-ji-guang',
        name: '戚继光',
        title: '抗倭名将',
        birthYear: 1528,
        deathYear: 1588,
        description: '明代抗倭名将，民族英雄，率领戚家军平定倭寇。',
        achievement: '平定倭寇、保卫海防',
        avatar: '⚔️'
      },
      {
        id: 'ming-li-shi-zhen',
        name: '李时珍',
        title: '医学家',
        birthYear: 1518,
        deathYear: 1593,
        description: '明代著名医学家，著有《本草纲目》，被称为"东方医学巨典"。',
        achievement: '著《本草纲目》、总结中医药学',
        avatar: '🌿'
      },
      {
        id: 'ming-wu-chen-en',
        name: '吴承恩',
        title: '小说家',
        birthYear: 1500,
        deathYear: 1582,
        description: '明代小说家，著有《西游记》，是中国古典四大名著之一。',
        achievement: '著《西游记》、开创浪漫主义长篇小说',
        avatar: '📖'
      }
    ],
    events: [
      {
        id: 'ming-event-1',
        name: '明朝建立',
        year: 1368,
        description: '朱元璋在应天府称帝，建立明朝，明军攻占大都，元朝灭亡。',
        impact: '结束了元朝在全国的统治，恢复了汉族政权。'
      },
      {
        id: 'ming-event-2',
        name: '靖难之役',
        year: 1399,
        description: '燕王朱棣以"清君侧"为名起兵，历时四年，夺取皇位。',
        impact: '朱棣即位，开创了"永乐盛世"。'
      },
      {
        id: 'ming-event-3',
        name: '郑和下西洋',
        year: 1405,
        description: '明成祖派郑和第一次下西洋，此后七次远航，最远到达非洲东海岸。',
        impact: '是世界航海史上的壮举，促进了中外文化交流。'
      },
      {
        id: 'ming-event-4',
        name: '迁都北京',
        year: 1421,
        description: '明成祖将都城从南京迁至北京，营建紫禁城。',
        impact: '北京成为明朝的政治中心，此后一直是中国的首都。'
      },
      {
        id: 'ming-event-5',
        name: '土木堡之变',
        year: 1449,
        description: '明英宗亲征瓦剌，在土木堡被俘，明朝由盛转衰。',
        impact: '明朝由盛转衰，此后政治日趋腐败。'
      },
      {
        id: 'ming-event-6',
        name: '戚继光抗倭',
        year: 1561,
        description: '戚继光率领戚家军在台州九战九捷，平定倭寇。',
        impact: '解除了东南沿海的倭患，保卫了海防。'
      },
      {
        id: 'ming-event-7',
        name: '李自成起义',
        year: 1644,
        description: '李自成率领农民起义军攻入北京，崇祯帝自缢，明朝灭亡。',
        impact: '结束了明朝276年的统治，清军乘机入关。'
      }
    ]
  },
  {
    id: 'qing',
    name: '清朝',
    startYear: 1644,
    endYear: 1912,
    duration: 268,
    capital: '北京',
    founder: '清世祖福临（顺治帝）',
    primaryColor: '#DAA520',
    secondaryColor: '#F4A460',
    description: '中国历史上最后一个封建王朝，由满族建立，在康乾盛世时期达到鼎盛，晚清时期逐渐衰落。',
    influence: '清朝奠定了现代中国的版图，康乾盛世是中国封建社会的最后一个盛世。晚清时期，中国逐渐沦为半殖民地半封建社会，也催生了近代化的探索。',
    territory: '西抵葱岭和巴尔喀什湖，西北包括唐努乌梁海，北至漠北和西伯利亚，东到太平洋（包括库页岛），南达南沙群岛',
    persons: [
      {
        id: 'qing-kang-xi',
        name: '爱新觉罗·玄烨',
        title: '康熙帝',
        birthYear: 1654,
        deathYear: 1722,
        description: '清朝第四位皇帝，在位61年，是中国历史上在位时间最长的皇帝，开创了"康乾盛世"。',
        achievement: '平定三藩、收复台湾、抗击沙俄、康乾盛世',
        avatar: '👑'
      },
      {
        id: 'qing-yong-zheng',
        name: '爱新觉罗·胤禛',
        title: '雍正帝',
        birthYear: 1678,
        deathYear: 1735,
        description: '清朝第五位皇帝，在位期间进行了一系列改革，为乾隆盛世奠定了基础。',
        achievement: '推行新政、整顿吏治、设立军机处',
        avatar: '📜'
      },
      {
        id: 'qing-qian-long',
        name: '爱新觉罗·弘历',
        title: '乾隆帝',
        birthYear: 1711,
        deathYear: 1799,
        description: '清朝第六位皇帝，在位60年，实际掌权63年，"康乾盛世"达到顶峰。',
        achievement: '康乾盛世、十全武功、编修《四库全书》',
        avatar: '👑'
      },
      {
        id: 'qing-lin-ze-xu',
        name: '林则徐',
        title: '政治家',
        birthYear: 1785,
        deathYear: 1850,
        description: '清朝著名政治家，主持虎门销烟，是近代中国开眼看世界的第一人。',
        achievement: '虎门销烟、抗击英国侵略',
        avatar: '🚬'
      },
      {
        id: 'qing-ci-xi',
        name: '叶赫那拉·杏贞',
        title: '慈禧太后',
        birthYear: 1835,
        deathYear: 1908,
        description: '清朝晚期实际统治者，统治中国近半个世纪。',
        achievement: '晚清实际统治者、发动洋务运动、也阻碍改革',
        avatar: '👸'
      },
      {
        id: 'qing-pu-yi',
        name: '爱新觉罗·溥仪',
        title: '宣统帝',
        birthYear: 1906,
        deathYear: 1967,
        description: '清朝末代皇帝，也是中国历史上最后一个皇帝。',
        achievement: '清朝亡国之君、中国最后一位皇帝',
        avatar: '👶'
      }
    ],
    events: [
      {
        id: 'qing-event-1',
        name: '清军入关',
        year: 1644,
        description: '吴三桂引清军入关，清军击败李自成，占领北京。',
        impact: '清朝开始统治全国，建立了中国历史上最后一个封建王朝。'
      },
      {
        id: 'qing-event-2',
        name: '康熙平定三藩',
        year: 1681,
        description: '康熙帝历时八年，平定三藩叛乱，巩固了清朝统治。',
        impact: '加强了中央集权，巩固了国家统一。'
      },
      {
        id: 'qing-event-3',
        name: '收复台湾',
        year: 1683,
        description: '康熙帝派施琅收复台湾，设台湾府，隶属福建省。',
        impact: '台湾重新纳入中国版图，加强了台湾与大陆的联系。'
      },
      {
        id: 'qing-event-4',
        name: '尼布楚条约',
        year: 1689,
        description: '中俄签订《尼布楚条约》，划定了中俄东段边界。',
        impact: '这是中国与西方国家签订的第一个平等条约。'
      },
      {
        id: 'qing-event-5',
        name: '鸦片战争',
        year: 1840,
        description: '英国发动鸦片战争，中国战败，签订《南京条约》。',
        impact: '中国开始沦为半殖民地半封建社会，是中国近代史的开端。'
      },
      {
        id: 'qing-event-6',
        name: '太平天国运动',
        year: 1851,
        description: '洪秀全领导的太平天国运动，是中国历史上规模最大的农民起义。',
        impact: '沉重打击了清朝统治，加速了清朝的灭亡。'
      },
      {
        id: 'qing-event-7',
        name: '洋务运动',
        year: 1861,
        description: '清朝统治者发起的自强运动，创办近代企业，建立新式军队。',
        impact: '开启了中国近代化的进程，但最终失败。'
      },
      {
        id: 'qing-event-8',
        name: '甲午战争',
        year: 1894,
        description: '中日甲午战争，中国战败，签订《马关条约》。',
        impact: '中国民族危机空前严重，列强掀起瓜分中国的狂潮。'
      },
      {
        id: 'qing-event-9',
        name: '辛亥革命',
        year: 1911,
        description: '孙中山领导的辛亥革命，推翻了清朝统治。',
        impact: '结束了清朝268年的统治，也结束了中国两千多年的封建帝制。'
      }
    ]
  }
];

export const getDynastyById = (id: string): Dynasty | undefined => {
  return dynasties.find(dynasty => dynasty.id === id);
};

export const getDynastyIndex = (id: string): number => {
  return dynasties.findIndex(dynasty => dynasty.id === id);
};

export const getTotalDynasties = (): number => {
  return dynasties.length;
};
