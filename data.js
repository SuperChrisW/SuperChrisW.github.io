// Shared links and contact information
const profile = {
  "scholar": "https://scholar.google.com/citations?user=KFPXEWsAAAAJ&hl=zh-CN",
  "orcid": "https://orcid.org/0009-0002-3209-7110",
  "github": "https://github.com/SuperChrisW",
  "linkedin": "https://www.linkedin.com/in/liyao-wang",
  "email": "mailto:liyao-wang@qq.com",
  "cv": "Liyao-Wang-CV.pdf",
  "lab": "https://www.tsudalab.org/en/"
}

// Newest publications first. Use the DOI without its URL prefix.
const papers = [
  {
    "year": 2026,
    "title": "Ensemble-conditioned inverse folding enables scalable and diverse protein binder design",
    "authors": [
      "Andrejs Tučs",
      "Liyao Wang",
      "Takanori Uzawa",
      "Koji Tsuda"
    ],
    "journal": "Communications Biology",
    "ref": "",
    "doi": "10.1038/s42003-026-10807-7"
  },
  {
    "year": 2026,
    "title": "Decentralized Biosynthesis of the Spiro-DKP Alkaloid Chevalinulin A Enabled by Nonclustered P450 and Intermolecular [4 + 2] Cyclase",
    "authors": [
      "Ling-Hong Meng",
      "Li-Yao Wang",
      "Zhen Ying",
      "Xiao-Ming Li",
      "Xin Li",
      "Li-Hong Yan",
      "Bin-Gui Wang"
    ],
    "journal": "Journal of the American Chemical Society",
    "ref": "148 (44), 48524–48535",
    "doi": "10.1021/jacs.6c17478"
  },
  {
    "year": 2025,
    "title": "HDXRank: A Deep Learning Framework for Ranking Protein Complex Predictions with Hydrogen–Deuterium Exchange Data",
    "authors": [
      "Liyao Wang",
      "Andrejs Tučs",
      "Songting Ding",
      "Koji Tsuda",
      "Adnan Sljoka"
    ],
    "journal": "Journal of Chemical Theory and Computation",
    "ref": "21 (14), 7173–7187",
    "doi": "10.1021/acs.jctc.5c00175",
    "full": "https://pmc.ncbi.nlm.nih.gov/articles/PMC12288001/",
    "code": "https://github.com/tsudalab/HDXRank"
  }
]

// Shared names and dates with localized locations.
const internships = [
  {
    "organization": "Ailux, Xtalpi",
    "year": "2025",
    "location": {
      "en": "Shanghai, China",
      "zh": "中国上海",
      "ja": "中国・上海"
    }
  },
  {
    "organization": "RIKEN",
    "year": "2024",
    "location": {
      "en": "Tokyo, Japan",
      "zh": "日本东京",
      "ja": "日本・東京"
    }
  }
]

// Research vision and numbered directions in each language.
const research = {
  "en": {
    "title": "Learning the Principles of Life, Designing Its Functions",
    "intro": "I am interested in how we can build machines that learn biology through experimentation, and how deeply we must understand biology to design it from first principles.",
    "directions": [
      {
        "title": "Autonomous Biological Discovery",
        "summary": "I envision a future in which AI takes an active role in scientific discovery, with human researchers guiding scientific objectives and providing domain expertise. I am interested in developing autonomous research systems that integrate high-throughput experimentation, multimodal biophysical measurements, and deep learning within a closed-loop framework. Through active learning, these systems would continuously refine their understanding of biomolecular properties, formulate new hypotheses, and select informative experiments, accelerating the discovery and optimization of functional biomolecules."
      },
      {
        "title": "Understanding and Designing Protein Function from First Principles",
        "summary": "I am fascinated by how amino acid sequences encode the complex physical behaviors that give rise to biological function. By integrating experimental observations, physics-based modeling, and deep learning, I aim to uncover the fundamental principles linking protein sequences, conformational ensembles, dynamics, and function. My long-term goal is to make protein function a directly programmable property, enabling the de novo design of proteins with prescribed molecular behaviors from first principles."
      }
    ]
  },
  "zh": {
    "title": "理解生命的原理，设计生命的功能",
    "intro": "我希望探索如何让机器通过实验自主学习生物学，以及我们需要将生命系统理解到何种程度，才能从第一性原理出发设计其功能。",
    "directions": [
      {
        "title": "AI 驱动的自主生物学研究",
        "summary": "我希望探索一种由 AI 主导科学探索、人类研究者引导科学目标并提供领域知识的新型研究范式。通过将高通量实验、多模态生物物理测量与深度学习整合到闭环研究系统中，使 AI 能够借助主动学习持续深化对生物大分子性质的理解，自主提出假设、选择具有信息价值的实验，并在反复的设计与验证中加速功能性生物大分子的发现与优化。"
      },
      {
        "title": "从第一性原理理解与设计蛋白质功能",
        "summary": "我着迷于氨基酸序列如何编码复杂的物理行为，并由此产生多样的生物学功能。我希望结合实验观测、物理建模与深度学习，揭示连接蛋白质序列、构象集合、动力学与功能的基本规律。我的长期目标是使蛋白质功能成为一种可以直接编程的属性，最终实现从第一性原理出发、具有预定分子行为的蛋白质从头设计。"
      }
    ]
  },
  "ja": {
    "title": "生命の原理を学び、その機能を設計する",
    "intro": "機械が実験を通じて自律的に生物学を学ぶには、どうすればよいのでしょうか。また、生命の機能を第一原理から設計するには、生命システムをどこまで深く理解する必要があるのでしょうか。私はこの二つの問いに関心を持っています。",
    "directions": [
      {
        "title": "AIが駆動する自律的な生物学研究",
        "summary": "人間の研究者が科学的な目標を定め、専門知識を提供しながら、AIが科学的発見を主導する未来を思い描いています。私が関心を持っているのは、ハイスループット実験、多様な生物物理学的計測、深層学習を一つの閉ループに統合した自律型研究システムの開発です。能動学習を通じて、AIは生体分子の性質について理解を深め、新たな仮説を立て、多くの情報が得られる実験を選びます。このサイクルを繰り返すことで、機能性生体分子の発見と最適化を加速することを目指しています。"
      },
      {
        "title": "第一原理からタンパク質の機能を理解し、設計する",
        "summary": "生物学的な機能を生み出す複雑な物理的挙動が、アミノ酸配列にどのようにコードされているのかに魅力を感じています。実験観測、物理モデル、深層学習を組み合わせ、タンパク質の配列、構造アンサンブル、ダイナミクス、機能を結ぶ基本原理を明らかにしたいと考えています。長期的な目標は、タンパク質の機能を直接プログラムできるようにし、狙いどおりの分子挙動を示すタンパク質を第一原理からデノボ設計することです。"
      }
    ]
  }
}

// Profile, biography, education and interface translations.
const locale = {
  "en": {
    "name": "Liyao Wang",
    "role": "PhD Student in Computational Biology",
    "uni": "The University of Tokyo",
    "topics": "Computational Biology · Protein Design · Machine Learning",
    "intro": "I am interested in understanding and designing proteins through the integration of machine learning, structural biology, and experimental data.",
    "about": "About",
    "research": "Research",
    "interests": "Research Vision",
    "pub": "Publications",
    "exp": "Experience",
    "contact": "Contact",
    "scroll": "Scroll to explore",
    "cv": "CV",
    "mail": "Email",
    "full": "Full text",
    "code": "Code",
    "education": "Education",
    "training": "Research internships",
    "gallery": "Photography & interests",
    "blank": "No photographs published yet.",
    "back": "Home",
    "menu": "Menu",
    "lang": "Language",
    "bio": "I’m a PhD student in computational biology at the University of Tokyo. I studied pharmaceutical science at Tianjin University and natural product chemistry at the University of Tokyo before turning to protein modeling and design.",
    "structure": "The two proteins on this page are UDG and its inhibitor, UGI. Their complex, PDB 1UGH, is one of the reference structures in our work on HDXRank, a method for ranking predicted protein complexes using hydrogen–deuterium exchange data.",
    "field": "Computational Biology",
    "labName": "Tsuda Lab",
    "educationItems": [
      {
        "degree": "PhD student in Computational Biology",
        "institution": "The University of Tokyo",
        "dates": "2023 – Present"
      },
      {
        "degree": "M.S. in Natural Product Chemistry",
        "institution": "The University of Tokyo",
        "dates": "2021 – 2023"
      },
      {
        "degree": "B.S. in Pharmaceutical Science",
        "institution": "Tianjin University",
        "dates": "2016 – 2020"
      }
    ]
  },
  "zh": {
    "name": "王立尧",
    "role": "计算生物学博士研究生",
    "uni": "东京大学",
    "topics": "计算生物学 · 蛋白质设计 · 机器学习",
    "intro": "我希望结合机器学习、结构生物学与实验数据，理解蛋白质的作用机制，并以此指导蛋白质设计。",
    "about": "关于我",
    "research": "研究兴趣",
    "interests": "研究愿景",
    "pub": "已发表论文",
    "exp": "个人经历",
    "contact": "联系方式",
    "scroll": "向下滚动",
    "cv": "简历",
    "mail": "邮箱",
    "full": "全文",
    "code": "代码",
    "education": "教育背景",
    "training": "科研实习",
    "gallery": "摄影与兴趣",
    "blank": "暂未发布摄影作品。",
    "back": "首页",
    "menu": "菜单",
    "lang": "语言",
    "bio": "我在东京大学攻读计算生物学博士学位。本科在天津大学学习药学，硕士在东京大学学习天然药物化学，之后转向蛋白质建模与设计。",
    "structure": "页面中的两条链分别是尿嘧啶 DNA 糖基化酶（UDG）和它的抑制剂（UGI）。它们形成的复合物 1UGH 是我们在 HDXRank 研究中使用的参考结构之一。这项工作利用氢氘交换数据对预测的蛋白质复合物结构进行排序。",
    "field": "计算生物学",
    "labName": "津田研究室",
    "educationItems": [
      {
        "degree": "计算生物学 · 博士在读",
        "institution": "东京大学",
        "dates": "2023 – 至今"
      },
      {
        "degree": "天然药物化学 · 硕士",
        "institution": "东京大学",
        "dates": "2021 – 2023"
      },
      {
        "degree": "药学 · 学士",
        "institution": "天津大学",
        "dates": "2016 – 2020"
      }
    ]
  },
  "ja": {
    "name": "Liyao Wang",
    "role": "計算生物学分野 博士課程",
    "uni": "東京大学",
    "topics": "計算生物学 · タンパク質設計 · 機械学習",
    "intro": "機械学習と構造生物学に実験データを組み合わせ、タンパク質の仕組みを理解し、その知見を分子設計に生かすことに関心があります。",
    "about": "自己紹介",
    "research": "研究テーマ",
    "interests": "研究ビジョン",
    "pub": "発表論文",
    "exp": "経歴",
    "contact": "連絡先",
    "scroll": "スクロール",
    "cv": "履歴書",
    "mail": "メール",
    "full": "全文",
    "code": "コード",
    "education": "学歴",
    "training": "研究インターンシップ",
    "gallery": "写真と趣味",
    "blank": "現在、公開中の写真はありません。",
    "back": "ホーム",
    "menu": "メニュー",
    "lang": "言語",
    "bio": "東京大学の博士課程で計算生物学を研究しています。天津大学で薬学を、東京大学の修士課程で天然物化学を学び、その後、タンパク質の構造モデリングと設計に研究の軸を移しました。",
    "structure": "このページに登場するのは、ウラシルDNAグリコシラーゼ（UDG）とその阻害タンパク質（UGI）です。両者の複合体（PDB 1UGH）は、水素重水素交換データを用いてタンパク質複合体の予測構造を順位付けする手法「HDXRank」の研究で参照した構造の一つです。",
    "field": "計算生物学",
    "labName": "津田研究室",
    "educationItems": [
      {
        "degree": "計算生物学 博士課程在学中",
        "institution": "東京大学",
        "dates": "2023 – 現在"
      },
      {
        "degree": "天然物化学 修士",
        "institution": "東京大学",
        "dates": "2021 – 2023"
      },
      {
        "degree": "薬学 学士",
        "institution": "天津大学",
        "dates": "2016 – 2020"
      }
    ]
  }
}
