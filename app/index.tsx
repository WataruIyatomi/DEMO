import React, { useState, useEffect, useMemo } from 'react';
import { createRoot } from 'react-dom/client';
import { GoogleGenAI, Type } from "@google/genai";
import { 
  ClipboardCopy, 
  CheckCircle2, 
  AlertCircle, 
  FileText, 
  BarChart3, 
  User, 
  Briefcase, 
  Scale, 
  BrainCircuit,
  Terminal,
  Languages,
  RotateCcw,
  Check,
  ArrowRight,
  ShieldCheck,
  Zap,
  LogOut
} from 'lucide-react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';

// --- Types ---

interface CandidateData {
  id: string;
  position: string;
  experienceYears: number;
  skills: string[];
  motivation: string;
  achievements: string;
  other: string;
}

interface EvaluationScore {
  score: number; // 0-5
  reason: string;
}

interface EvaluationResult {
  scores: {
    skillFit: EvaluationScore;
    reproducibility: EvaluationScore;
    problemSolving: EvaluationScore;
    motivation: EvaluationScore;
    expectationFit: EvaluationScore; // Higher is better (Low gap)
  };
  interviewFocus: string[];
  uncertainties: string[];
}

type Rank = 'S' | 'A' | 'B' | 'C';
type Lang = 'ja' | 'en';
type View = 'landing' | 'app';

// --- Localization & Constants ---

const TRANSLATIONS = {
  ja: {
    title: "FairCheck",
    subtitle: "AI採用評価デモ",
    badge: "コンサルティング版",
    aiBadge: "AIによる客観評価",
    tabInput: "1. 応募データ入力",
    tabResult: "2. 評価レポート",
    loadPreset: "プリセットを読み込む",
    analyzeBtn: "AI評価を実行する",
    analyzing: "分析中...",
    analyzingDesc: "5つの評価軸に基づき、事実ベースで分析しています",
    position: "応募ポジション",
    experience: "経験年数",
    skills: "保有スキル",
    motivation: "志望動機",
    achievements: "実績・自己PR",
    other: "その他・特記事項",
    skillFit: "スキル適合度",
    reproducibility: "再現性",
    problemSolving: "論理的思考力",
    motivationAxis: "志望意欲",
    expectationFit: "期待値ギャップ",
    rankTitle: "総合ランク",
    nextStep: "次のアクション",
    proceed: "ケース面接へ進む",
    reject: "お見送り / ポジション変更検討",
    copyNote: "申し送り用メモをコピー",
    copied: "コピーしました！",
    interviewFocus: "次回面接での確認ポイント",
    uncertainties: "懸念点・不確実性",
    reset: "リセット",
    presetS: "【Sランク】即戦力・ハイパフォーマー",
    presetSDesc: "数値的根拠があり、論理構成が明確",
    presetB: "【Bランク】一般的な候補者",
    presetBDesc: "意欲はあるが具体性に欠ける",
    presetC: "【Cランク】ミスマッチ",
    presetCDesc: "スキルはあるが方向性が異なる",
    errorApi: "APIキーが設定されていません。",
    errorGen: "分析に失敗しました。もう一度お試しください。",
    placeholderMotivation: "なぜこの会社なのか？なぜこのポジションなのか？",
    placeholderAchievements: "具体的な成果、数値、プロジェクト規模など...",
    years: "年",
    recommendation: "推奨アクション",
    landingTitle: "採用判断に、公平性と根拠を。",
    landingSubtitle: "FairCheckは、AIを活用して「感覚的な採用」をなくし、事実に基づいた客観的なスクリーニングを実現する評価支援システムです。",
    startDemo: "デモを開始する",
    feature1Title: "客観的スコアリング",
    feature1Desc: "5つの固定評価軸に基づき、AIが事実ベースで採点。評価のバラつきを防ぎます。",
    feature2Title: "バイアスの排除",
    feature2Desc: "性別・年齢・学歴などの属性情報を自動的に除外し、スキルと経験のみを評価します。",
    feature3Title: "申し送りの自動化",
    feature3Desc: "次の面接官への「確認ポイント」や「評価理由」を自動生成。社内共有をスムーズに。",
    backToHome: "トップに戻る"
  },
  en: {
    title: "FairCheck",
    subtitle: "AI Recruitment Evaluation",
    badge: "Consulting Edition",
    aiBadge: "AI-Assisted Objective Evaluation",
    tabInput: "1. Applicant Data",
    tabResult: "2. Evaluation Report",
    loadPreset: "Load Preset Data",
    analyzeBtn: "Run Evaluation",
    analyzing: "Analyzing...",
    analyzingDesc: "Analyzing based on 5 axes using fact-based logic",
    position: "Target Position",
    experience: "Experience (Years)",
    skills: "Skills",
    motivation: "Motivation",
    achievements: "Achievements / Experience",
    other: "Other / Constraints",
    skillFit: "Skill Fit",
    reproducibility: "Reproducibility",
    problemSolving: "Problem Solving",
    motivationAxis: "Motivation",
    expectationFit: "Expectation Fit",
    rankTitle: "Overall Rank",
    nextStep: "Recommendation",
    proceed: "Proceed to Case Interview",
    reject: "Reject or Pivot Position",
    copyNote: "Copy Handoff Note",
    copied: "Copied!",
    interviewFocus: "Focus for Next Interview",
    uncertainties: "Risks & Uncertainties",
    reset: "Reset",
    presetS: "The High Performer (S)",
    presetSDesc: "Strong logic, quantified impact.",
    presetB: "The Generalist (B)",
    presetBDesc: "Good vibes, lacks specificity.",
    presetC: "The Mismatch (C)",
    presetCDesc: "Wrong role fit, high skills.",
    errorApi: "API Key is missing.",
    errorGen: "Failed to analyze. Please try again.",
    placeholderMotivation: "Why this company? Why this role?",
    placeholderAchievements: "Quantifiable results, specific projects...",
    years: "years",
    recommendation: "Recommendation",
    landingTitle: "Fairness & Evidence in Hiring.",
    landingSubtitle: "FairCheck leverages AI to eliminate 'gut feeling' hiring, providing objective, fact-based screening support.",
    startDemo: "Start Demo",
    feature1Title: "Objective Scoring",
    feature1Desc: "AI scores based on 5 fixed axes using facts, preventing evaluation inconsistency.",
    feature2Title: "Eliminate Bias",
    feature2Desc: "Automatically ignores attributes like gender, age, and university, focusing only on skills.",
    feature3Title: "Automated Handoffs",
    feature3Desc: "Generates 'Check Points' and 'Reasons' for the next interviewer, streamlining internal sharing.",
    backToHome: "Back to Home"
  }
};

const SYSTEM_INSTRUCTION_BASE = `
You are a Senior Hiring Partner at a top-tier Strategy Consulting Firm. 
Your task is to evaluate a candidate's application strictly based on FACTS provided.

**CORE RULES:**
1.  **ANONYMITY:** Do NOT consider age, gender, nationality, or university name. Focus ONLY on skills, experience, and logic.
2.  **FACT-BASED:** If a claim is vague (e.g., "I led a big project"), score it lower than specific claims (e.g., "Led 5-person team, increased revenue 20%").
3.  **SCORING:** Use a 0-5 integer scale for each axis.

**EVALUATION AXES:**
1.  **Skill Fit:** Does the candidate have the hard/soft skills required for the 'Position'?
2.  **Reproducibility:** Can their past success be repeated? (Look for quantifiable results and specific methodologies).
3.  **Problem Solving:** Is their writing logical, structured (MECE), and clear?
4.  **Motivation:** Is the reason for applying specific to THIS role/industry, or generic?
5.  **Expectation Fit (Gap):** 
    - Score 5: Perfect match, no gap in level/salary expectations (implied).
    - Score 1: Over/Under-qualified or unrealistic expectations.
    - Note: Treat this as "Fit Score". High score = Low Gap (Good).

**OUTPUT FORMAT:**
Return a JSON object.
`;

const DUMMY_CANDIDATES_JA: Record<string, CandidateData> = {
  strong: {
    id: 'c_ja_001',
    position: '戦略コンサルタント',
    experienceYears: 6,
    skills: ['財務モデリング', '市場参入戦略', 'Python', 'SQL', 'クライアント折衝'],
    motivation: "小売業界特化のブティックファームで6年間経験を積みました。貴社は小売業界のDX変革において市場リーダーであり、私が最近取得したデータサイエンスの資格と知見を最も活かせると考え志望しました。「オペレーション改革」プラクティスにおいて、戦略策定だけでなく実装までリードしたいと考えています。",
    achievements: "1. 米国小売企業の日本市場参入プロジェクトをリード。50人以上の専門家インタビューを実施し、売上予測モデルを構築（精度95%）。クライアントの10億円の投資決裁を獲得。\n2. アパレルブランドのサプライチェーン最適化。SQLを用いた200万行のトランザクション分析でボトルネックを特定し、リードタイムを15%（3日）短縮、物流コストを年間5,000万円削減。",
    other: "即日入社可能。全国出張対応可。"
  },
  average: {
    id: 'c_ja_002',
    position: '経営コンサルタント',
    experienceYears: 3,
    skills: ['プロジェクト管理', 'コミュニケーション', 'Excel', 'PowerPoint'],
    motivation: "問題解決を通じて企業の役に立ちたいと考えています。貴社の自由闊達な社風に魅力を感じており、優秀な方々と働くことで成長したいです。前職でのゼネラリストとしての経験は貴社でも活きると確信しています。",
    achievements: "前職ではチームの業務効率化を担当しました。新しい会議体を導入し、みんなが意見を言いやすい雰囲気を作りました。営業活動もサポートし、新規顧客の獲得に貢献しました。社内の月間MVPを2回受賞しました。",
    other: ""
  },
  mismatch: {
    id: 'c_ja_003',
    position: 'AIエンジニア',
    experienceYears: 10,
    skills: ['Java', 'C++', 'システムアーキテクチャ', 'レガシーマイグレーション'],
    motivation: "安定した環境とワークライフバランスを求めています。これまで技術畑でやってきましたが、そろそろ上流工程も少し見てみたいです。",
    achievements: "大手銀行の勘定系システムの保守を10年間担当。99.99%の稼働率を維持しました。COBOLからJavaへのバックエンド刷新プロジェクトにおいて、詳細設計と実装を担当。",
    other: "顧客折衝は苦手なので、開発に専念できる環境を希望。"
  }
};

const DUMMY_CANDIDATES_EN: Record<string, CandidateData> = {
  strong: {
    id: 'c_en_001',
    position: 'Senior Strategy Consultant',
    experienceYears: 6,
    skills: ['Financial Modeling', 'Market Entry Strategy', 'Python', 'SQL', 'Client Management'],
    motivation: "I have 6 years of experience in boutique consulting focusing on the retail sector. I am applying because your firm is the market leader in DX transformation for retail, which aligns with my recent certification in Data Science. I want to leverage my strategic background to lead digital implementation projects, which is a specific strength of your 'Operations' practice.",
    achievements: "1. Led a market entry project for a US retailer entering Japan. Conducted 50+ expert interviews and built a sizing model that predicted revenue with 95% accuracy. Client approved $10M investment.\n2. Optimized supply chain for a fashion brand. Identified bottlenecks using SQL analysis of 2M transaction rows. Reduced lead time by 15% (3 days) and cut logistics costs by $500k annually.",
    other: "Available to start immediately."
  },
  average: {
    id: 'c_en_002',
    position: 'Strategy Consultant',
    experienceYears: 3,
    skills: ['Project Management', 'Communication', 'Excel'],
    motivation: "I enjoy solving problems and working with people. I have heard great things about your company culture and I want to learn from the best. I believe my experience in general management will be useful.",
    achievements: "In my previous job, I was responsible for improving team efficiency. I introduced a new meeting structure that everyone liked. I also helped with sales and brought in new customers. I was awarded Employee of the Month twice.",
    other: ""
  },
  mismatch: {
    id: 'c_en_003',
    position: 'AI Engineer',
    experienceYears: 10,
    skills: ['Java', 'C++', 'System Architecture', 'Legacy Migration'],
    motivation: "I am looking for a stable job with good work-life balance. I have done a lot of coding in the past.",
    achievements: "Maintained legacy banking systems for 10 years. Ensured 99.9% uptime. Rewrote the backend module in Java.",
    other: "I prefer working alone and not interacting with clients."
  }
};

// --- Helper Functions ---

const calculateRank = (scores: EvaluationResult['scores']): { rank: Rank, total: number } => {
  const values = Object.values(scores).map(s => s.score);
  const total = values.reduce((a, b) => a + b, 0);
  
  if (total >= 22 && scores.skillFit.score >= 4) return { rank: 'S', total };
  if (total >= 18) return { rank: 'A', total };
  if (total >= 14) return { rank: 'B', total };
  return { rank: 'C', total };
};

const getRankColor = (rank: Rank) => {
  switch(rank) {
    case 'S': return 'bg-violet-600 text-white border-violet-700';
    case 'A': return 'bg-blue-600 text-white border-blue-700';
    case 'B': return 'bg-yellow-500 text-white border-yellow-600';
    case 'C': return 'bg-gray-500 text-white border-gray-600';
  }
};

// --- Components ---

const RadarDisplay = ({ scores, t }: { scores: EvaluationResult['scores'], t: any }) => {
  const data = [
    { subject: t.skillFit, A: scores.skillFit.score, fullMark: 5 },
    { subject: t.reproducibility, A: scores.reproducibility.score, fullMark: 5 },
    { subject: t.problemSolving, A: scores.problemSolving.score, fullMark: 5 },
    { subject: t.motivationAxis, A: scores.motivation.score, fullMark: 5 },
    { subject: t.expectationFit, A: scores.expectationFit.score, fullMark: 5 },
  ];

  return (
    <div className="h-64 w-full flex justify-center items-center">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="70%" data={data}>
          <PolarGrid stroke="#cbd5e1" />
          <PolarAngleAxis dataKey="subject" tick={{ fill: '#475569', fontSize: 11, fontWeight: 600 }} />
          <PolarRadiusAxis angle={30} domain={[0, 5]} tick={false} axisLine={false} />
          <Radar
            name="Candidate"
            dataKey="A"
            stroke="#2563eb"
            strokeWidth={3}
            fill="#3b82f6"
            fillOpacity={0.3}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
};

const EvaluationCard = ({ title, score, reason, icon: Icon }: { title: string, score: number, reason: string, icon: any }) => (
  <div className="border border-slate-200 rounded-lg p-5 bg-white shadow-sm hover:shadow-md transition-all duration-300 flex flex-col h-full">
    <div className="flex justify-between items-start mb-3">
      <div className="flex items-center gap-2">
        <div className={`p-2 rounded-lg ${score >= 4 ? 'bg-green-100 text-green-700' : score <= 2 ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-700'}`}>
          <Icon size={20} strokeWidth={2.5} />
        </div>
        <h3 className="font-semibold text-slate-800 text-sm">{title}</h3>
      </div>
      <div className={`text-xl font-black ${score >= 4 ? 'text-green-600' : score <= 2 ? 'text-red-500' : 'text-slate-600'}`}>
        {score}<span className="text-sm font-normal text-slate-400">/5</span>
      </div>
    </div>
    <p className="text-sm text-slate-600 leading-relaxed border-t border-slate-50 pt-3 flex-grow">{reason}</p>
  </div>
);

const LandingPage = ({ onStart, t, lang, setLang }: { onStart: () => void, t: any, lang: Lang, setLang: (l: Lang) => void }) => (
  <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white flex flex-col">
    <div className="flex justify-end p-6">
      <button 
        onClick={() => setLang(lang === 'ja' ? 'en' : 'ja')}
        className="flex items-center gap-2 text-xs font-bold text-slate-300 bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-full border border-white/10 transition-colors"
      >
        <Languages size={14} />
        {lang === 'ja' ? 'English' : '日本語'}
      </button>
    </div>
    
    <div className="flex-grow flex flex-col justify-center items-center px-4 text-center max-w-4xl mx-auto">
      <div className="mb-6 animate-in fade-in slide-in-from-bottom-8 duration-700">
        <div className="inline-flex items-center justify-center p-3 bg-blue-500/10 rounded-2xl mb-6 ring-1 ring-blue-400/30">
          <Scale size={48} className="text-blue-400" strokeWidth={1.5} />
        </div>
        <h1 className="text-5xl md:text-7xl font-black tracking-tight mb-4 bg-clip-text text-transparent bg-gradient-to-r from-blue-200 to-indigo-400">
          FairCheck
        </h1>
        <p className="text-xl md:text-2xl text-slate-300 font-light mb-8 max-w-2xl mx-auto leading-relaxed">
          {t.landingSubtitle}
        </p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12 w-full animate-in fade-in slide-in-from-bottom-12 duration-1000 delay-200">
        <div className="bg-white/5 p-6 rounded-xl border border-white/10 hover:bg-white/10 transition-colors text-left">
          <ShieldCheck className="text-blue-400 mb-3" size={24} />
          <h3 className="font-bold text-lg mb-2">{t.feature1Title}</h3>
          <p className="text-sm text-slate-400">{t.feature1Desc}</p>
        </div>
        <div className="bg-white/5 p-6 rounded-xl border border-white/10 hover:bg-white/10 transition-colors text-left">
          <BrainCircuit className="text-purple-400 mb-3" size={24} />
          <h3 className="font-bold text-lg mb-2">{t.feature2Title}</h3>
          <p className="text-sm text-slate-400">{t.feature2Desc}</p>
        </div>
        <div className="bg-white/5 p-6 rounded-xl border border-white/10 hover:bg-white/10 transition-colors text-left">
          <Terminal className="text-green-400 mb-3" size={24} />
          <h3 className="font-bold text-lg mb-2">{t.feature3Title}</h3>
          <p className="text-sm text-slate-400">{t.feature3Desc}</p>
        </div>
      </div>

      <button 
        onClick={onStart}
        className="group relative inline-flex items-center justify-center px-8 py-4 font-bold text-white transition-all duration-200 bg-blue-600 font-lg rounded-full hover:bg-blue-500 focus:outline-none ring-offset-2 focus:ring-2 ring-blue-400 animate-in fade-in zoom-in duration-500 delay-300 shadow-[0_0_20px_rgba(37,99,235,0.5)] hover:shadow-[0_0_30px_rgba(37,99,235,0.7)]"
      >
        <span className="mr-2 text-lg">{t.startDemo}</span>
        <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
      </button>
      
      <p className="mt-8 text-xs text-slate-500">
        Powered by Gemini 3 Flash • Secure & Private
      </p>
    </div>
  </div>
);

const App = () => {
  const [lang, setLang] = useState<Lang>('ja');
  const [view, setView] = useState<View>('landing');
  const t = TRANSLATIONS[lang];
  
  const [activeTab, setActiveTab] = useState<'input' | 'result'>('input');
  const [candidate, setCandidate] = useState<CandidateData>(DUMMY_CANDIDATES_JA.strong);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<EvaluationResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Switch dummy data when language changes
  useEffect(() => {
    if (lang === 'ja') {
      setCandidate(DUMMY_CANDIDATES_JA.strong);
    } else {
      setCandidate(DUMMY_CANDIDATES_EN.strong);
    }
  }, [lang]);

  const handleEvaluate = async () => {
    if (!process.env.API_KEY) {
      setError(t.errorApi);
      return;
    }

    setIsAnalyzing(true);
    setError(null);
    setResult(null);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `
        Analyze the following candidate data against the 5-axis framework.

        Candidate Data:
        Position: ${candidate.position}
        Experience: ${candidate.experienceYears} years
        Skills: ${candidate.skills.join(', ')}
        Motivation: "${candidate.motivation}"
        Achievements: "${candidate.achievements}"
        Other: "${candidate.other}"
      `;

      // Append language instruction
      const langInstruction = lang === 'ja' 
        ? "OUTPUT IN JAPANESE. All reasons and comments MUST be in Japanese."
        : "OUTPUT IN ENGLISH.";

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION_BASE + "\n" + langInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              scores: {
                type: Type.OBJECT,
                properties: {
                  skillFit: { type: Type.OBJECT, properties: { score: { type: Type.INTEGER }, reason: { type: Type.STRING } } },
                  reproducibility: { type: Type.OBJECT, properties: { score: { type: Type.INTEGER }, reason: { type: Type.STRING } } },
                  problemSolving: { type: Type.OBJECT, properties: { score: { type: Type.INTEGER }, reason: { type: Type.STRING } } },
                  motivation: { type: Type.OBJECT, properties: { score: { type: Type.INTEGER }, reason: { type: Type.STRING } } },
                  expectationFit: { type: Type.OBJECT, properties: { score: { type: Type.INTEGER }, reason: { type: Type.STRING } } },
                }
              },
              interviewFocus: { type: Type.ARRAY, items: { type: Type.STRING } },
              uncertainties: { type: Type.ARRAY, items: { type: Type.STRING } }
            }
          }
        }
      });

      const jsonText = response.text;
      if (!jsonText) throw new Error("No response from AI");
      
      const parsedResult = JSON.parse(jsonText) as EvaluationResult;
      setResult(parsedResult);
      setActiveTab('result');

    } catch (e) {
      console.error(e);
      setError(t.errorGen);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const rankData = useMemo(() => {
    if (!result) return null;
    return calculateRank(result.scores);
  }, [result]);

  const handleCopy = () => {
    navigator.clipboard.writeText(generateHandoffNote());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const generateHandoffNote = () => {
    if (!result || !rankData) return "";
    return `
【${t.rankTitle}: ${rankData.rank}】 (Score: ${rankData.total}/25)
${t.position}: ${candidate.position}

[${t.tabResult}]
- ${t.skillFit}: ${result.scores.skillFit.score}/5
- ${t.reproducibility}: ${result.scores.reproducibility.score}/5
- ${t.problemSolving}: ${result.scores.problemSolving.score}/5
- ${t.motivationAxis}: ${result.scores.motivation.score}/5
- ${t.expectationFit}: ${result.scores.expectationFit.score}/5

[${t.interviewFocus}]
${result.interviewFocus.map(q => `- ${q}`).join('\n')}

[${t.uncertainties}]
${result.uncertainties.map(u => `- ? ${u}`).join('\n')}
    `.trim();
  };

  const currentCandidates = lang === 'ja' ? DUMMY_CANDIDATES_JA : DUMMY_CANDIDATES_EN;

  if (view === 'landing') {
    return <LandingPage onStart={() => setView('app')} t={t} lang={lang} setLang={setLang} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-blue-100 pb-20">
      {/* Header */}
      <header className="bg-slate-900 text-white p-4 shadow-lg sticky top-0 z-10 border-b border-slate-700">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Scale className="text-blue-400" strokeWidth={2.5} />
            <h1 className="text-xl font-bold tracking-tight">{t.title} <span className="text-slate-400 font-normal text-sm border-l border-slate-600 pl-2 ml-1 hidden sm:inline">{t.subtitle}</span></h1>
            <span className="text-xs bg-slate-800 text-slate-300 px-2 py-0.5 rounded border border-slate-700 ml-2 hidden sm:inline">{t.badge}</span>
          </div>
          
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setLang(l => l === 'ja' ? 'en' : 'ja')}
              className="flex items-center gap-2 text-xs font-bold text-slate-300 bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-full border border-slate-700 transition-colors"
            >
              <Languages size={14} />
              {lang === 'ja' ? 'English' : '日本語'}
            </button>
            <button
              onClick={() => setView('landing')}
              className="flex items-center gap-1 text-xs text-slate-400 hover:text-white transition-colors ml-2"
            >
              <LogOut size={14} />
              <span className="hidden sm:inline">{t.backToHome}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-4 md:p-8">
        
        {/* Tabs */}
        <div className="flex gap-6 mb-8 border-b border-slate-200">
          <button 
            onClick={() => setActiveTab('input')}
            className={`pb-3 px-1 font-semibold text-sm tracking-wide transition-all ${activeTab === 'input' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-slate-500 hover:text-slate-800'}`}
          >
            {t.tabInput}
          </button>
          <button 
            disabled={!result}
            onClick={() => setActiveTab('result')}
            className={`pb-3 px-1 font-semibold text-sm tracking-wide transition-all ${activeTab === 'result' ? 'border-b-2 border-blue-600 text-blue-600' : result ? 'text-slate-500 hover:text-slate-800' : 'text-slate-300 cursor-not-allowed'}`}
          >
            {t.tabResult}
          </button>
        </div>

        {activeTab === 'input' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Left Col: Controls & Presets */}
            <div className="lg:col-span-1 space-y-6">
              <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">{t.loadPreset}</h2>
                <div className="space-y-3">
                  <button 
                    onClick={() => setCandidate(currentCandidates.strong)}
                    className={`w-full text-left p-3 rounded-lg border transition-all ${candidate.id.includes('001') ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-100' : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'}`}
                  >
                    <div className="font-semibold text-slate-800 text-sm">{t.presetS}</div>
                    <div className="text-xs text-slate-500 mt-1">{t.presetSDesc}</div>
                  </button>
                  <button 
                    onClick={() => setCandidate(currentCandidates.average)}
                    className={`w-full text-left p-3 rounded-lg border transition-all ${candidate.id.includes('002') ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-100' : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'}`}
                  >
                    <div className="font-semibold text-slate-800 text-sm">{t.presetB}</div>
                    <div className="text-xs text-slate-500 mt-1">{t.presetBDesc}</div>
                  </button>
                  <button 
                    onClick={() => setCandidate(currentCandidates.mismatch)}
                    className={`w-full text-left p-3 rounded-lg border transition-all ${candidate.id.includes('003') ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-100' : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'}`}
                  >
                    <div className="font-semibold text-slate-800 text-sm">{t.presetC}</div>
                    <div className="text-xs text-slate-500 mt-1">{t.presetCDesc}</div>
                  </button>
                </div>
              </div>

              <div className="bg-indigo-50 p-6 rounded-xl border border-indigo-100 relative overflow-hidden">
                <div className="relative z-10">
                  <h3 className="flex items-center gap-2 text-indigo-900 font-bold mb-2">
                    <BrainCircuit size={18} />
                    AI Evaluation Engine
                  </h3>
                  <p className="text-xs text-indigo-700 mb-6 leading-relaxed">
                    {lang === 'ja' 
                      ? "事実ベースの情報と5つの評価軸（スキル・再現性・論理性・意欲・期待値）を用いて、公平なスクリーニングを行います。"
                      : "The system extracts specific evidence from text fields using the 5-axis framework to ensure fair screening."}
                  </p>
                  <button 
                    onClick={handleEvaluate}
                    disabled={isAnalyzing}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-bold py-3 px-4 rounded-lg shadow-md hover:shadow-lg transition-all flex justify-center items-center gap-2 transform active:scale-95"
                  >
                    {isAnalyzing ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                        {t.analyzing}
                      </>
                    ) : (
                      <>
                        <CheckCircle2 size={18} />
                        {t.analyzeBtn}
                      </>
                    )}
                  </button>
                  {error && (
                    <div className="mt-4 p-3 bg-red-50 border border-red-100 rounded text-red-600 text-xs flex gap-2">
                      <AlertCircle size={14} className="flex-shrink-0 mt-0.5" />
                      {error}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right Col: Form */}
            <div className="lg:col-span-2 bg-white p-8 rounded-xl shadow-sm border border-slate-200">
              <div className="flex justify-between items-center mb-6 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <FileText className="text-slate-400" />
                  <h2 className="text-lg font-bold text-slate-800">{t.tabInput}</h2>
                </div>
                <button 
                  onClick={() => setCandidate({...candidate, motivation: '', achievements: '', other: ''})}
                  className="text-xs text-slate-400 hover:text-slate-600 flex items-center gap-1"
                >
                  <RotateCcw size={12} /> {t.reset}
                </button>
              </div>
              
              <div className="grid grid-cols-2 gap-6 mb-6">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-2">{t.position}</label>
                  <input 
                    type="text" 
                    value={candidate.position}
                    onChange={e => setCandidate({...candidate, position: e.target.value})}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none transition-all font-medium text-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-2">{t.experience}</label>
                  <div className="relative">
                    <input 
                      type="number" 
                      value={candidate.experienceYears}
                      onChange={e => setCandidate({...candidate, experienceYears: parseInt(e.target.value) || 0})}
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none transition-all font-medium text-slate-800 pr-12"
                    />
                    <span className="absolute right-4 top-3.5 text-xs text-slate-400">{t.years}</span>
                  </div>
                </div>
              </div>

              <div className="mb-6">
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">{t.skills}</label>
                <div className="relative">
                  <input 
                    type="text" 
                    value={candidate.skills.join(', ')}
                    onChange={e => setCandidate({...candidate, skills: e.target.value.split(',').map(s => s.trim())})}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none transition-all font-medium text-slate-800 pl-10"
                  />
                  <Briefcase size={16} className="absolute left-3 top-3.5 text-slate-400" />
                </div>
              </div>

              <div className="mb-6">
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">{t.motivation}</label>
                <textarea 
                  rows={4}
                  value={candidate.motivation}
                  onChange={e => setCandidate({...candidate, motivation: e.target.value})}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none transition-all text-sm leading-relaxed text-slate-700"
                  placeholder={t.placeholderMotivation}
                />
              </div>

              <div className="mb-6">
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">{t.achievements}</label>
                <textarea 
                  rows={6}
                  value={candidate.achievements}
                  onChange={e => setCandidate({...candidate, achievements: e.target.value})}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none transition-all text-sm leading-relaxed text-slate-700"
                  placeholder={t.placeholderAchievements}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">{t.other}</label>
                <textarea 
                  rows={2}
                  value={candidate.other}
                  onChange={e => setCandidate({...candidate, other: e.target.value})}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none transition-all text-sm leading-relaxed text-slate-700"
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'result' && result && rankData && (
          <div className="animate-in fade-in slide-in-from-bottom-8 duration-500">
            {/* Top Summary Card */}
            <div className="bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden mb-8">
              <div className="grid grid-cols-1 md:grid-cols-3">
                <div className={`md:col-span-1 p-8 flex flex-col justify-center items-center text-center relative overflow-hidden ${getRankColor(rankData.rank)}`}>
                  <div className="absolute inset-0 bg-white opacity-10" style={{backgroundImage: 'radial-gradient(circle, #ffffff 1px, transparent 1px)', backgroundSize: '10px 10px'}}></div>
                  <div className="relative z-10">
                    <div className="text-xs uppercase font-bold tracking-widest opacity-80 mb-3">{t.rankTitle}</div>
                    <div className="text-9xl font-black tracking-tighter shadow-sm">{rankData.rank}</div>
                    <div className="inline-block px-4 py-1 bg-white/20 rounded-full text-sm font-semibold mt-4 backdrop-blur-sm">Score: {rankData.total} / 25</div>
                  </div>
                </div>
                <div className="md:col-span-2 p-6 flex flex-col md:flex-row items-center gap-8 bg-white">
                   <div className="flex-1 w-full h-full min-h-[250px] border-r border-slate-100 pr-6">
                      <RadarDisplay scores={result.scores} t={t} />
                   </div>
                   <div className="w-full md:w-72 space-y-5">
                      <div className="bg-slate-50 p-5 rounded-xl border border-slate-200">
                        <h4 className="font-bold text-slate-700 mb-3 flex items-center gap-2 text-sm uppercase tracking-wide"><Terminal size={14}/> {t.recommendation}</h4>
                        <ul className="text-sm space-y-2">
                           {rankData.rank === 'S' || rankData.rank === 'A' ? (
                             <li className="flex items-start gap-2 text-green-700 font-medium">
                               <CheckCircle2 size={18} className="mt-0.5" /> 
                               <span>{t.proceed}</span>
                             </li>
                           ) : (
                             <li className="flex items-start gap-2 text-slate-600 font-medium">
                               <AlertCircle size={18} className="mt-0.5" /> 
                               <span>{t.reject}</span>
                             </li>
                           )}
                        </ul>
                      </div>
                      <button 
                        onClick={handleCopy}
                        className={`w-full py-3 px-4 border rounded-lg flex items-center justify-center gap-2 text-sm font-bold transition-all shadow-sm active:translate-y-0.5 ${copied ? 'bg-green-50 border-green-200 text-green-700' : 'border-slate-300 hover:bg-slate-50 hover:border-slate-400 text-slate-700'}`}
                      >
                        {copied ? <Check size={16} /> : <ClipboardCopy size={16} />} 
                        {copied ? t.copied : t.copyNote}
                      </button>
                   </div>
                </div>
              </div>
            </div>

            {/* Detailed Scores Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
              <EvaluationCard 
                title={t.skillFit} 
                score={result.scores.skillFit.score} 
                reason={result.scores.skillFit.reason} 
                icon={Briefcase} 
              />
              <EvaluationCard 
                title={t.reproducibility} 
                score={result.scores.reproducibility.score} 
                reason={result.scores.reproducibility.reason} 
                icon={BarChart3} 
              />
              <EvaluationCard 
                title={t.problemSolving} 
                score={result.scores.problemSolving.score} 
                reason={result.scores.problemSolving.reason} 
                icon={BrainCircuit} 
              />
              <EvaluationCard 
                title={t.motivationAxis} 
                score={result.scores.motivation.score} 
                reason={result.scores.motivation.reason} 
                icon={User} 
              />
              <EvaluationCard 
                title={t.expectationFit} 
                score={result.scores.expectationFit.score} 
                reason={result.scores.expectationFit.reason} 
                icon={Scale} 
              />
            </div>

            {/* Interview Guidance */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <h3 className="font-bold text-slate-800 text-lg mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
                  <div className="bg-blue-100 p-1.5 rounded text-blue-600"><CheckCircle2 size={18} /></div>
                  {t.interviewFocus}
                </h3>
                <ul className="space-y-4">
                  {result.interviewFocus.map((item, i) => (
                    <li key={i} className="flex gap-4 text-slate-700 group">
                      <span className="bg-blue-50 text-blue-600 w-6 h-6 flex-shrink-0 flex items-center justify-center rounded-full text-xs font-bold border border-blue-100 group-hover:bg-blue-600 group-hover:text-white transition-colors">{i+1}</span>
                      <span className="text-sm leading-relaxed font-medium">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <h3 className="font-bold text-slate-800 text-lg mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
                  <div className="bg-amber-100 p-1.5 rounded text-amber-600"><AlertCircle size={18} /></div>
                  {t.uncertainties}
                </h3>
                <ul className="space-y-4">
                  {result.uncertainties.map((item, i) => (
                    <li key={i} className="flex gap-4 text-slate-700 group">
                      <span className="bg-amber-50 text-amber-600 w-6 h-6 flex-shrink-0 flex items-center justify-center rounded-full text-xs font-bold border border-amber-100 group-hover:bg-amber-500 group-hover:text-white transition-colors">?</span>
                      <span className="text-sm leading-relaxed font-medium">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            
            <div className="mt-12 text-center pb-8">
              <button 
                onClick={() => setActiveTab('input')}
                className="text-slate-400 hover:text-blue-600 font-medium text-sm transition-colors flex items-center justify-center gap-2 mx-auto"
              >
                <span>← Evaluate another candidate</span>
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

const root = createRoot(document.getElementById('root')!);
root.render(<App />);