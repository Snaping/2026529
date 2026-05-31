export interface Team {
  id: string
  name: string
  institution: string
  leader: string
  direction: string
  achievement: string
  year: number
  color: string
}

export const teams: Team[] = [
  {
    id: 'zhangfeng',
    name: '张锋团队',
    institution: '麻省理工学院 / Broad研究所',
    leader: '张锋',
    direction: 'CRISPR-Cas9基因编辑技术开发',
    achievement: '首次在真核细胞中实现CRISPR-Cas9基因编辑，开发CRISPR-Cas13RNA编辑系统，开创基因编辑治疗新纪元',
    year: 2013,
    color: '#00ffc8',
  },
  {
    id: 'gaojun',
    name: '高彩霞团队',
    institution: '中国科学院遗传与发育生物学研究所',
    leader: '高彩霞',
    direction: '植物基因编辑与精准育种',
    achievement: '开发植物高效基因编辑工具包，实现小麦、水稻等主粮作物精准编辑，推动CRISPR在农业育种领域的突破性应用',
    year: 2016,
    color: '#4da6ff',
  },
  {
    id: 'weiwensheng',
    name: '魏文胜团队',
    institution: '北京大学',
    leader: '魏文胜',
    direction: '碱基编辑与先导编辑',
    achievement: '开发新型碱基编辑器LEAPER，实现高效RNA碱基编辑；在先导编辑领域取得重要进展',
    year: 2019,
    color: '#ff6b35',
  },
  {
    id: 'liuzhen',
    name: '刘如谦团队',
    institution: '哈佛大学 / Broad研究所',
    leader: '刘如谦',
    direction: '碱基编辑与先导编辑技术',
    achievement: '发明碱基编辑器(Base Editor)和先导编辑器(Prime Editor)，实现不产生双链断裂的精准基因编辑，大幅降低脱靶风险',
    year: 2016,
    color: '#ffdd00',
  },
  {
    id: 'chenling',
    name: '陈玲玲团队',
    institution: '中国科学院分子细胞科学卓越创新中心',
    leader: '陈玲玲',
    direction: 'CRISPR与环形RNA研究',
    achievement: '利用CRISPR技术研究环形RNA功能，开发新型RNA编辑策略，拓展基因编辑在RNA层面的应用',
    year: 2020,
    color: '#ff2d7b',
  },
  {
    id: 'yangluzhe',
    name: '杨璐团队',
    institution: '浙江大学',
    leader: '杨璐',
    direction: '基因编辑与细胞治疗',
    achievement: '推动CRISPR-Cas9在CAR-T细胞治疗中的临床应用，实现异体通用型CAR-T细胞的基因编辑改造',
    year: 2022,
    color: '#a855f7',
  },
]

export interface TimelineEvent {
  year: number
  title: string
  description: string
  color: string
}

export const timelineEvents: TimelineEvent[] = [
  {
    year: 2012,
    title: 'CRISPR-Cas9系统发现',
    description: 'Jennifer Doudna和Emmanuelle Charpentier发现CRISPR-Cas9可作为可编程基因编辑工具',
    color: '#00ffc8',
  },
  {
    year: 2013,
    title: '张锋团队突破',
    description: '张锋团队首次在哺乳动物细胞中实现CRISPR-Cas9基因编辑，开启基因编辑新时代',
    color: '#00ffc8',
  },
  {
    year: 2015,
    title: '基因编辑婴儿事件',
    description: '基因编辑伦理争议引发全球讨论，推动基因编辑监管框架建设',
    color: '#ff2d7b',
  },
  {
    year: 2016,
    title: '碱基编辑器诞生',
    description: '刘如谦团队发明碱基编辑器，高彩霞团队实现植物CRISPR编辑突破',
    color: '#ffdd00',
  },
  {
    year: 2019,
    title: 'LEAPER技术发布',
    description: '魏文胜团队开发LEAPER RNA编辑技术，实现高效精准RNA碱基编辑',
    color: '#ff6b35',
  },
  {
    year: 2020,
    title: '诺贝尔化学奖',
    description: 'Doudna和Charpentier因CRISPR-Cas9基因编辑技术获诺贝尔化学奖',
    color: '#4da6ff',
  },
  {
    year: 2022,
    title: '临床转化加速',
    description: '杨璐等推动CRISPR在CAR-T细胞治疗中的临床应用，多个基因编辑疗法进入临床试验',
    color: '#a855f7',
  },
  {
    year: 2023,
    title: 'Casgevy获批上市',
    description: '全球首个CRISPR基因编辑疗法Casgevy获批，用于治疗镰状细胞病和β-地中海贫血',
    color: '#00ffc8',
  },
  {
    year: 2025,
    title: '体内编辑突破',
    description: 'CRISPR体内编辑技术取得重大进展，直接在患者体内进行基因编辑成为现实',
    color: '#ff6b35',
  },
]
