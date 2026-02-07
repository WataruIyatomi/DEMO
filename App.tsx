import React, { useState, useRef } from 'react';
import { 
  FileText, 
  Play, 
  CheckCircle, 
  AlertCircle, 
  Copy, 
  BarChart2, 
  Briefcase,
  ChevronRight,
  ShieldCheck,
  Info,
  Users,
  RefreshCw,
  UploadCloud,
  File,
  GraduationCap,
  MapPin,
  Clock,
  Search
} from 'lucide-react';

// --- Types ---
type ScenarioType = 'resume' | 'minutes';

interface CandidateProfile {
  id: string;
  name: string;
  age: number;
  gender: string;
  education: string;
  currentPosition: string;
  status: 'new' | 'interviewing' | 'rejected';
  faceColor: string;
}

interface EvaluationAxis {
  id: string;
  label: string;
  score: number; // 0-5
  maxScore: number;
  reason: string;
}

interface EvaluationResult {
  rank: string;
  totalScore: number;
  maxTotalScore: number;
  axes: EvaluationAxis[];
  summary: string;
  nextActions: string[];
}

interface Scenario {
  id: string;
  type: ScenarioType;
  title: string;
  subtitle: string;
  profile: CandidateProfile;
  documentContent: string; // Plain text representation of the file
  fileName: string;
  output: EvaluationResult;
}

// --- Radar Chart Component (SVG) ---
const RadarChart = ({ axes }: { axes: EvaluationAxis[] }) => {
  const size = 300;
  const center = size / 2;
  const radius = 100;
  const levels = 5;

  const getPoint = (value: number, max: number, index: number, total: number) => {
    const angle = (Math.PI * 2 * index) / total - Math.PI / 2;
    const r = (radius * value) / max;
    const x = center + r * Math.cos(angle);
    const y = center + r * Math.sin(angle);
    return { x, y };
  };

  const gridPolygons = [];
  for (let i = 1; i <= levels; i++) {
    const points = axes.map((_, index) => {
      const { x, y } = getPoint(i, levels, index, axes.length);
      return `${x},${y}`;
    }).join(' ');
    gridPolygons.push(points);
  }

  const dataPoints = axes.map((axis, index) => {
    const { x, y } = getPoint(axis.score, axis.maxScore, index, axes.length);
    return `${x},${y}`;
  }).join(' ');

  const labels = axes.map((axis, index) => {
    const angle = (Math.PI * 2 * index) / axes.length - Math.PI / 2;
    const labelRadius = radius + 30;
    const x = center + labelRadius * Math.cos(angle);
    const y = center + labelRadius * Math.sin(angle);
    return { x, y, text: axis.label };
  });

  return (
    <div className="flex justify-center items-center py-4 select-none">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="overflow-visible">
        {gridPolygons.reverse().map((points, i) => (
          <polygon
            key={i}
            points={points}
            fill={i === 0 ? "white" : "transparent"}
            stroke="#e2e8f0"
            strokeWidth="1"
          />
        ))}
        {axes.map((_, index) => {
          const { x, y } = getPoint(levels, levels, index, axes.length);
          return <line key={index} x1={center} y1={center} x2={x} y2={y} stroke="#e2e8f0" strokeWidth="1" />;
        })}
        <polygon points={dataPoints} fill="rgba(14, 165, 233, 0.2)" stroke="#0ea5e9" strokeWidth="2" />
        {axes.map((axis, index) => {
          const { x, y } = getPoint(axis.score, axis.maxScore, index, axes.length);
          return <circle key={index} cx={x} cy={y} r="4" fill="#0ea5e9" stroke="white" strokeWidth="2" />;
        })}
        {labels.map((label, index) => (
          <text
            key={index}
            x={label.x}
            y={label.y}
            textAnchor="middle"
            dominantBaseline="middle"
            className="text-[10px] sm:text-xs fill-slate-500 font-medium"
          >
            {label.text.split(/・|\s/).map((line, i) => (
              <tspan x={label.x} dy={i ? "1.2em" : 0} key={i}>{line}</tspan>
            ))}
          </text>
        ))}
      </svg>
    </div>
  );
};

// --- SCENARIO DATASETS ---
const SCENARIOS: Scenario[] = [
  {
    id: 's_strategy',
    type: 'resume',
    title: '即戦力: 戦略コンサル',
    subtitle: '西園寺 健 (32歳)',
    fileName: 'shokumu_keirekisho_saionji.pdf',
    profile: {
      id: 'C-2024-001',
      name: '西園寺 健',
      age: 32,
      gender: '男性',
      education: '東京大学 経済学部卒',
      currentPosition: '大手外資系コンサル シニアアソシエイト',
      status: 'new',
      faceColor: 'bg-blue-500'
    },
    documentContent: `【職務要約】
大学卒業後、外資系コンサルティングファームに入社。7年間にわたり、主に製造業・小売業のクライアントに対し、全社戦略策定、DX推進、コスト削減プロジェクトに従事。直近2年はプロジェクトリーダーとして4名のメンバーをマネジメント。

【スキル・強み】
・戦略策定: 中期経営計画の策定から実行支援まで
・データ分析: Python (Pandas/NumPy) を用いた大規模データ解析
・マネジメント: チームビルディングと若手育成

【主なプロジェクト実績】
1. 大手小売チェーン向けDX推進 (2022.4 - 現在)
   - 役割: プロジェクトリーダー
   - 課題: 店舗オペレーションの非効率と在庫ロスの増大
   - 施策: AI需要予測システムの導入要件定義、現場定着化支援
   - 成果: 在庫ロス率を15%削減、店舗作業時間を月間2000時間削減

2. 自動車部品メーカー向けコスト削減 (2020.10 - 2022.3)
   - 役割: メンバー (分析リード)
   - 施策: 調達データの可視化とサプライヤー集約シミュレーション
   - 成果: 年間調達コスト8億円の削減ポテンシャルを特定し実行

【志望動機】
現職では実行支援フェーズが中心ですが、より上流の「経営アジェンダの設定」から携わりたいと考えています。貴社のデータドリブンな戦略アプローチは、私の分析スキルと戦略思考を最も活かせる環境だと確信しております。`,
    output: {
      rank: "S",
      totalScore: 23,
      maxTotalScore: 25,
      axes: [
        { id: 'skill', label: 'スキル適合度', score: 5, maxScore: 5, reason: '戦略とテックの双方向において極めて高い適合性。' },
        { id: 'exp', label: '経験の再現性', score: 5, maxScore: 5, reason: '類似案件での成果とマネジメント経験があり即戦力。' },
        { id: 'logic', label: '論理的思考', score: 5, maxScore: 5, reason: '実績の因果関係が明確。数値成果へのこだわりが見える。' },
        { id: 'mot', label: '志望動機', score: 4, maxScore: 5, reason: 'キャリアパスと企業特性の合致度が高い。' },
        { id: 'risk', label: 'リスク低', score: 4, maxScore: 5, reason: '特になし。年収条件のみ要確認。' }
      ],
      summary: "文句なしの即戦力候補。プレイングマネージャーとしての活躍が期待できる。",
      nextActions: ["最短でのオファー提示を検討。", "具体的な担当可能プロジェクトを提示し、入社意欲を高める。"]
    }
  },
  {
    id: 'a_potential',
    type: 'resume',
    title: 'ポテンシャル: 若手',
    subtitle: '佐藤 翼 (25歳)',
    fileName: 'resume_t_sato_v2.pdf',
    profile: {
      id: 'C-2024-005',
      name: '佐藤 翼',
      age: 25,
      gender: '男性',
      education: '早稲田大学 商学部卒',
      currentPosition: '大手IT商社 法人営業',
      status: 'interviewing',
      faceColor: 'bg-emerald-500'
    },
    documentContent: `【職務要約】
新卒でIT商社に入社し、2年間法人営業を担当。SaaS製品の新規開拓営業に従事し、徹底した顧客分析と仮説提案営業により、新人賞を受賞。

【保有資格・スキル】
・TOEIC 850点
・日商簿記2級
・Excel (VLOOKUP, Pivot)

【主な実績】
■ クラウド会計ソフトの新規開拓営業 (2022.4 - 現在)
・実績: 
  - 2022年度: 目標比 105%達成 (新人賞受賞)
  - 2023年度: 目標比 120%達成 (部内トップ)
・工夫した点:
  単なる飛び込み営業ではなく、顧客の財務諸表(PL/BS)を簡易分析し、「コスト削減効果」を数値でシミュレーションした提案資料を作成。これにより決裁者へのアポイント率が部内平均の2倍となった。
  また、成功パターンをマニュアル化し、同期メンバーに共有することでチーム全体の底上げに貢献した。

【自己PR・志望動機】
現職では「売ること」がゴールになりがちですが、私は「顧客の課題を根本解決すること」に強い関心があります。営業で培った「仮説思考」と「行動力」をベースに、貴社で論理的思考力を磨き、真の課題解決者になりたいと考えています。`,
    output: {
      rank: "B+",
      totalScore: 17,
      maxTotalScore: 25,
      axes: [
        { id: 'skill', label: 'スキル適合度', score: 2, maxScore: 5, reason: 'コンサル未経験のためハードスキルは不足。学習が必要。' },
        { id: 'exp', label: '経験の再現性', score: 3, maxScore: 5, reason: '営業プロセス改善の経験はコンサル業務にも通じる要素あり。' },
        { id: 'logic', label: '論理的思考', score: 4, maxScore: 5, reason: '「分析→型化→全体貢献」という思考プロセスは非常に論理的。' },
        { id: 'mot', label: '志望動機', score: 5, maxScore: 5, reason: '成長意欲が高く、コンサルタントへの転身理由も腹落ちする。' },
        { id: 'risk', label: 'リスク低', score: 3, maxScore: 5, reason: '立ち上がりまでの教育コストがかかる。' }
      ],
      summary: "スキル不足はあるが、高い思考力と成長意欲を持つポテンシャル層。育成前提であれば採用圏内。",
      nextActions: ["フェルミ推定などで地頭の良さを再確認する。", "激務への耐性やストレス対処法を確認する。"]
    }
  },
  {
    id: 'minutes_ok',
    type: 'minutes',
    title: '課題: 議事録 (良)',
    subtitle: '田中 みのり (28歳)',
    fileName: 'assignment_minutes_tanaka.docx',
    profile: {
      id: 'C-2024-008',
      name: '田中 みのり',
      age: 28,
      gender: '女性',
      education: '慶應義塾大学 法学部卒',
      currentPosition: 'Webマーケティング会社 ディレクター',
      status: 'new',
      faceColor: 'bg-purple-500'
    },
    documentContent: `【課題: クライアントミーティングの議事録作成】
--------------------------------------------------
<元音声トランスクリプト>
クライアント: 「今期の優先順位はA事業です。予算は500万円までなら出せます。納期は来月末でお願いします。」
PM: 「承知しました。B事業についてはいかがしますか？」
クライアント: 「Bはリソースが足りないので、来期以降に回しましょう。」
--------------------------------------------------

<候補者作成のアウトプット>

件名: 【議事録】次期プロジェクト方針決定ミーティング
日時: 2024/05/20 10:00 - 11:00

【決定事項】
1. 最優先プロジェクト
   - A事業の推進を最優先とする。
   - B事業については、リソース不足のため来期以降へ延期。

2. 制約条件
   - 予算上限: 500万円
   - 納期: 来月末

【Next Action】
・弊社: A事業の詳細スケジュール案を作成 (担当: 田中, 期限: 5/23)
・貴社: 予算申請の承認フロー確認

以上`,
    output: {
      rank: "A",
      totalScore: 21,
      maxTotalScore: 25,
      axes: [
        { id: 'acc', label: '情報の正確性', score: 5, maxScore: 5, reason: '発言内容（予算・納期・優先度）を正確に抽出できている。' },
        { id: 'struct', label: '構造化能力', score: 5, maxScore: 5, reason: '決定事項とNext Actionに明確に分類されており読みやすい。' },
        { id: 'cons', label: '一貫性', score: 5, maxScore: 5, reason: '元データとの矛盾は一切なし。' },
        { id: 'speed', label: '要約力', score: 3, maxScore: 5, reason: '簡潔だが、背景情報の補足があっても良かった。' },
        { id: 'ins', label: '洞察・示唆', score: 3, maxScore: 5, reason: '事実の羅列に留まる（ジュニアクラスとしては十分）。' }
      ],
      summary: "基本に忠実でミスのない議事録。情報の取捨選択が適切に行われている。",
      nextActions: ["より複雑な議論の要約課題を課して、抽象化能力を測る。", "口頭での報告能力を確認する。"]
    }
  },
  {
    id: 'minutes_ng',
    type: 'minutes',
    title: '課題: 議事録 (悪)',
    subtitle: '鈴木 健太 (26歳)',
    fileName: 'assignment_k_suzuki.pdf',
    profile: {
      id: 'C-2024-009',
      name: '鈴木 健太',
      age: 26,
      gender: '男性',
      education: '地方国立大学 工学部卒',
      currentPosition: 'SIer システムエンジニア',
      status: 'rejected',
      faceColor: 'bg-slate-500'
    },
    documentContent: `【課題: クライアントミーティングの議事録作成】
--------------------------------------------------
<元音声トランスクリプト>
クライアント: 「A事業は一旦保留で、B事業を先に進めたい。予算は厳しいので300万で。」
PM: 「300万ですね、承知しました。」
--------------------------------------------------

<候補者作成のアウトプット>

ミーティングメモ

【サマリー】
A事業とB事業を並行して進める方針となりました。
両方のプロジェクトを進めるため、予算は500万程度確保可能です。

【詳細】
クライアントからA事業の重要性について言及あり。
B事業も急ぎのため、体制を強化して対応します。

所感：
予算に余裕がありそうなので、追加提案が可能かと思われます。`,
    output: {
      rank: "C",
      totalScore: 10,
      maxTotalScore: 25,
      axes: [
        { id: 'acc', label: '情報の正確性', score: 1, maxScore: 5, reason: '致命的エラー。「保留」を「並行」と誤認。「300万」を「500万」と誤記。' },
        { id: 'struct', label: '構造化能力', score: 3, maxScore: 5, reason: 'フォーマット自体は整っている。' },
        { id: 'cons', label: '一貫性', score: 1, maxScore: 5, reason: '元発言とアウトプットの内容が完全に矛盾している（ハルシネーション傾向あり）。' },
        { id: 'speed', label: '要約力', score: 3, maxScore: 5, reason: '文章量は適切。' },
        { id: 'ins', label: '洞察・示唆', score: 2, maxScore: 5, reason: '誤った事実に基づく示唆のため無価値。' }
      ],
      summary: "重要な事実情報の聞き間違い、または捏造が見られる。コンサルタントとしての適性に重大な懸念あり。",
      nextActions: ["不採用推奨。", "もし再評価するなら、筆記試験で基礎的な国語力を確認する。"]
    }
  }
];

const App: React.FC = () => {
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>(SCENARIOS[0].id);
  const [documentContent, setDocumentContent] = useState(SCENARIOS[0].documentContent);
  const [isEvaluated, setIsEvaluated] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Ref for the content editable area (or textarea)
  const textAreaRef = useRef<HTMLTextAreaElement>(null);

  // Current Scenario Data
  const currentScenario = SCENARIOS.find(s => s.id === selectedScenarioId) || SCENARIOS[0];
  const currentOutput = currentScenario.output;
  const profile = currentScenario.profile;

  const handleScenarioChange = (scenario: Scenario) => {
    setSelectedScenarioId(scenario.id);
    setDocumentContent(scenario.documentContent);
    setIsEvaluated(false);
    if(textAreaRef.current) {
        textAreaRef.current.scrollTop = 0;
    }
  };

  const handleEvaluate = () => {
    setIsProcessing(true);
    // Simulate AI processing delay
    setTimeout(() => {
      setIsProcessing(false);
      setIsEvaluated(true);
    }, 1200);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-brand-100 pb-12">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-brand-600 p-2 rounded-lg">
              <ShieldCheck className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-800 tracking-tight">FairEvaluate</h1>
              <p className="text-xs text-slate-500">公正・客観的採用評価システム</p>
            </div>
          </div>
          <div className="flex items-center gap-4 text-sm text-slate-500">
             <span className="hidden sm:inline-flex items-center gap-1 bg-slate-100 px-3 py-1 rounded-full border border-slate-200">
                <Info className="w-4 h-4 text-slate-400" />
                <span>AI Agent Mode: Active</span>
             </span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-4 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT COLUMN: Input & Document Viewer */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          
          {/* Scenario / Profile Selector */}
          <section className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
             <h2 className="font-semibold text-slate-700 flex items-center gap-2 mb-3 text-sm uppercase tracking-wider">
                <Users className="w-4 h-4 text-brand-500" />
                候補者リスト (デモデータ)
              </h2>
              <div className="flex flex-col gap-2 max-h-48 overflow-y-auto pr-1 custom-scrollbar">
                {SCENARIOS.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => handleScenarioChange(s)}
                    className={`text-left p-3 rounded-lg border transition-all flex items-center gap-3 ${
                      selectedScenarioId === s.id 
                      ? 'bg-brand-50 border-brand-200 ring-1 ring-brand-200' 
                      : 'bg-white border-slate-100 hover:border-brand-200 hover:bg-slate-50'
                    }`}
                  >
                     <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold shrink-0 ${s.profile.faceColor}`}>
                        {s.profile.name.charAt(0)}
                     </div>
                     <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                            <span className="font-bold text-slate-800 text-sm truncate">{s.profile.name}</span>
                            <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${
                                s.type === 'resume' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'
                            }`}>
                                {s.type === 'resume' ? '履歴書' : '課題'}
                            </span>
                        </div>
                        <div className="text-xs text-slate-500 truncate">{s.title}</div>
                     </div>
                  </button>
                ))}
              </div>
          </section>

          {/* Document Viewer Area */}
          <section className="flex flex-col h-[600px] relative group">
             {/* Simulated Upload Zone */}
             <div className="border-2 border-dashed border-slate-300 rounded-lg p-4 mb-2 flex items-center justify-center gap-3 text-slate-400 bg-slate-50/50 hover:bg-slate-50 hover:border-brand-400 hover:text-brand-500 transition-colors cursor-pointer group-hover:border-slate-400">
                <UploadCloud className="w-6 h-6" />
                <span className="text-sm font-medium">PDF/Wordファイルをドロップして解析 (デモ用)</span>
             </div>

             {/* The "Paper" */}
             <div className="flex-1 bg-white rounded-lg shadow-md border border-slate-200 overflow-hidden flex flex-col relative">
                {/* Document Header */}
                <div className="h-10 bg-slate-100 border-b border-slate-200 flex items-center justify-between px-4">
                    <div className="flex items-center gap-2">
                        <File className="w-4 h-4 text-slate-500" />
                        <span className="text-xs font-mono text-slate-600 truncate max-w-[200px]">{currentScenario.fileName}</span>
                    </div>
                    <div className="text-[10px] text-slate-400">Read-only Preview</div>
                </div>

                {/* Document Content (Editable Textarea styled as paper) */}
                <textarea
                    ref={textAreaRef}
                    className="flex-1 w-full resize-none p-8 font-serif leading-relaxed text-slate-800 text-sm focus:outline-none custom-scrollbar"
                    style={{ lineHeight: '1.8' }}
                    value={documentContent}
                    onChange={(e) => setDocumentContent(e.target.value)}
                    spellCheck={false}
                />
                
                {/* Floating Action Button */}
                <div className="absolute bottom-6 right-6">
                    <button 
                        className={`flex items-center justify-center gap-2 font-semibold py-3 px-6 rounded-full shadow-lg transition-all transform active:scale-[0.95] ${
                        isProcessing 
                        ? 'bg-slate-800 text-slate-400 cursor-wait' 
                        : 'bg-brand-600 hover:bg-brand-500 text-white hover:shadow-brand-500/25'
                        }`}
                        onClick={handleEvaluate}
                        disabled={isProcessing}
                    >
                        {isProcessing ? (
                        <>
                            <RefreshCw className="w-5 h-5 animate-spin" />
                            <span>解析中...</span>
                        </>
                        ) : (
                        <>
                            <Play className="w-5 h-5 fill-current" />
                            <span>AI評価</span>
                        </>
                        )}
                    </button>
                </div>
             </div>
          </section>
        </div>

        {/* RIGHT COLUMN: Output */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          
          {/* Candidate Profile Card */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col sm:flex-row items-start sm:items-center gap-6">
             <div className={`w-20 h-20 rounded-full flex items-center justify-center text-3xl font-bold text-white shadow-md shrink-0 ${profile.faceColor}`}>
                {profile.name.charAt(0)}
             </div>
             <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3 w-full">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800 mb-1">{profile.name} <span className="text-base font-normal text-slate-500 ml-2">({profile.age}歳)</span></h2>
                    <p className="text-slate-500 text-sm flex items-center gap-1.5">
                        <Briefcase className="w-4 h-4 text-slate-400" />
                        {profile.currentPosition}
                    </p>
                </div>
                <div className="space-y-2 text-sm text-slate-600">
                    <div className="flex items-center gap-2">
                        <GraduationCap className="w-4 h-4 text-slate-400" />
                        {profile.education}
                    </div>
                    <div className="flex items-center gap-2">
                         <div className={`w-2 h-2 rounded-full ${
                             profile.status === 'new' ? 'bg-blue-500' : 
                             profile.status === 'interviewing' ? 'bg-amber-500' : 'bg-slate-400'
                         }`} />
                         <span className="capitalize text-slate-500">
                            Status: {profile.status === 'new' ? '新規応募' : profile.status === 'interviewing' ? '面接中' : '過去選考'}
                         </span>
                    </div>
                </div>
             </div>
          </div>

          {/* Results Area */}
          <div className="flex items-center justify-between mt-2">
            <h2 className="font-semibold text-slate-700 flex items-center gap-2">
              <BarChart2 className="w-5 h-5 text-brand-500" />
              AI評価レポート
            </h2>
            {isEvaluated && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-green-100 text-green-700 text-sm font-medium border border-green-200 animate-in fade-in zoom-in duration-300">
                <CheckCircle className="w-4 h-4" />
                解析完了
              </span>
            )}
          </div>

          {isEvaluated ? (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              
              {/* Top Section: Radar Chart & Score */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Score Card */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex flex-col justify-between relative overflow-hidden h-[320px]">
                   {/* Background Decor */}
                   <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br opacity-10 rounded-bl-full pointer-events-none ${
                     currentOutput.rank === 'S' || currentOutput.rank === 'A' ? 'from-blue-500 to-cyan-400' : 
                     currentOutput.rank === 'B' || currentOutput.rank === 'B+' ? 'from-amber-400 to-orange-400' : 'from-red-500 to-rose-400'
                   }`}></div>

                   <div className="z-10">
                     <span className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-1 block">Recommended Rank</span>
                     <div className={`text-7xl font-black text-transparent bg-clip-text bg-gradient-to-br mb-2 ${
                       currentOutput.rank === 'S' || currentOutput.rank === 'A' ? 'from-blue-600 to-indigo-800' : 
                       currentOutput.rank === 'B' || currentOutput.rank === 'B+' ? 'from-amber-500 to-orange-700' : 'from-red-600 to-rose-800'
                     }`}>
                       {currentOutput.rank}
                     </div>
                   </div>
                   
                   <div className="z-10">
                     <div className="flex items-end justify-between mb-2">
                        <span className="text-slate-500 text-sm font-medium">Total Score</span>
                        <span className="text-4xl font-bold text-slate-800 tracking-tight">
                          {currentOutput.totalScore} <span className="text-lg text-slate-400 font-normal">/ {currentOutput.maxTotalScore}</span>
                        </span>
                     </div>
                     <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden mb-2">
                        <div 
                          className={`h-full rounded-full transition-all duration-1000 ease-out ${
                             currentOutput.totalScore >= 20 ? 'bg-brand-600' : currentOutput.totalScore >= 15 ? 'bg-amber-500' : 'bg-red-500'
                          }`}
                          style={{ width: `${(currentOutput.totalScore / currentOutput.maxTotalScore) * 100}%` }}
                        ></div>
                     </div>
                     <p className="text-[10px] text-slate-400 text-right">
                       合格ライン: 20点以上 (Sランク基準: 23点)
                     </p>
                   </div>
                </div>

                {/* Radar Chart Card */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col items-center justify-center p-2 relative h-[320px]">
                  <span className="absolute top-4 left-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider border border-slate-100 bg-slate-50 px-2 py-1 rounded">
                    Analysis Visualization
                  </span>
                  <RadarChart axes={currentOutput.axes} />
                </div>
              </div>

              {/* Detailed Axis Breakdown */}
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
                  <h3 className="font-semibold text-slate-800">評価項目別詳細</h3>
                </div>
                <div className="divide-y divide-slate-100">
                  {currentOutput.axes.map((axis) => (
                    <div key={axis.id} className="p-4 sm:px-6 hover:bg-slate-50 transition-colors group">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-medium text-slate-700 text-sm flex items-center gap-2">
                           {axis.score <= 2 && <AlertCircle className="w-3.5 h-3.5 text-red-500" />}
                           {axis.label}
                        </span>
                        <div className="flex items-center gap-2">
                          <div className="flex gap-0.5">
                            {[1,2,3,4,5].map(star => (
                              <div key={star} className={`w-2 h-2 rounded-full ${star <= axis.score ? 'bg-brand-500' : 'bg-slate-200'}`}></div>
                            ))}
                          </div>
                          <span className="font-mono font-bold text-slate-900 ml-2">{axis.score}</span>
                        </div>
                      </div>
                      <p className="text-xs text-slate-500 leading-relaxed border-l-2 border-slate-200 pl-2 mt-1">
                        <span className="font-semibold text-slate-600">Reason:</span> {axis.reason}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Handover Note */}
              <div className="bg-slate-800 text-white rounded-xl shadow-lg border border-slate-700 overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-700 flex items-center justify-between bg-slate-900/50">
                  <h3 className="font-semibold flex items-center gap-2">
                    <Briefcase className="w-5 h-5 text-blue-400" />
                    AI Summary & Next Actions
                  </h3>
                  <button className="text-xs bg-slate-700 hover:bg-slate-600 text-slate-200 px-3 py-1.5 rounded-md flex items-center gap-1.5 transition-colors">
                    <Copy className="w-3.5 h-3.5" />
                    Copy
                  </button>
                </div>
                <div className="p-6 space-y-4">
                  <div>
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Executive Summary</h4>
                    <p className="text-sm text-slate-300 leading-relaxed">
                      {currentOutput.summary}
                    </p>
                  </div>
                  
                  <div className="bg-slate-700/50 rounded-lg p-4">
                    <h4 className="text-xs font-bold text-blue-300 uppercase tracking-wider mb-3">
                      Recommended Next Steps
                    </h4>
                    <ul className="space-y-2">
                      {currentOutput.nextActions.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-sm text-slate-200">
                          <ChevronRight className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  
                  <div className="text-xs text-slate-500 italic text-center pt-2">
                    ※ 本システムは採用プロセスの効率化・公平化を支援するものであり、最終的な採用決定は人間が行ってください。
                  </div>
                </div>
              </div>

            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center bg-white rounded-xl border border-dashed border-slate-300 text-slate-400 p-12 min-h-[500px]">
              <div className="bg-slate-50 p-6 rounded-full mb-6">
                 <Search className="w-12 h-12 text-slate-300" />
              </div>
              <p className="text-xl font-medium text-slate-500">ドキュメント待ち</p>
              <p className="text-sm mt-2 text-slate-400 text-center max-w-xs">
                左側のビューワーからドキュメントの内容を確認し、「AI評価」ボタンをクリックして分析を開始してください。
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default App;