export interface RawCommit {
  hash: string;
  author: string;
  email: string;
  date: Date;
  message: string;
  files: string[];
}

export interface GitStats {
  repoName: string;
  targetYear: number;
  authorName?: string;
  totalCommits: number;
  
  // Thời gian & thói quen
  hourlyDistribution: number[]; // 0 -> 23
  lateNightCommits: number;      // 0h -> 5h
  lateNightRatio: number;        // lateNight / total
  weekendCommits: number;        // T7 + CN
  weekendRatio: number;
  weekdayCommits: number;
  
  // Commit message
  lazyCommits: number;           // < 10 chars hoặc 'fix', 'wip', 'asdf'...
  lazyRatio: number;
  shortestMessage: string;
  longestMessage: string;
  avgMessageLength: number;
  
  // Streak & nhịp độ
  activeDaysCount: number;
  longestStreakDays: number;
  mostActiveDay: { date: string; count: number };
  
  // Tệp tin & Thể loại
  mostModifiedFiles: { path: string; count: number }[];
  fileExtensions: Record<string, number>;
  primaryDomain?: 'frontend' | 'backend' | 'devops' | 'mobile' | 'fullstack' | 'general';
}

export type TitleId =
  | 'TAO_DEM_KHUYA'      // Cú đêm 0h-5h
  | 'TAO_CUOI_TUAN'      // Cày cả thứ 7, chủ nhật
  | 'TAO_MESSAGE_COC_LOC'// fix, update, wip, asdf...
  | 'TAO_VA_LOI'         // Commit dồn dập sửa bug
  | 'TAO_CAN_CU'         // Streak dài, ngày nào cũng đẩy code
  | 'TAO_BOC_PHAT'       // Lâu lâu mới push một cục to đùng
  | 'TAO_TAP_SU'         // Dưới 5 commit / repo mới toe
  | 'TAO_FRONTEND'       // Toàn html, css, tsx, vue
  | 'TAO_BACKEND'        // Toàn go, rust, java, py, sql
  | 'TAO_DEVOPS';        // Docker, yaml, k8s, ci

export interface TaoTitle {
  id: TitleId;
  name: string;          // Ví dụ: "Táo Cú Đêm Canh Ba"
  tagline: string;       // Câu chốt ngắn
  rhyme: string[];       // 4-8 câu vè/lục bát
  relevanceScore: number;
  highlights: string[];
}

export interface TaoReport {
  repoName: string;
  year: number;
  author: string;
  stats: GitStats;
  titles: TaoTitle[];
  openingPoem: string[];
  closingPoem: string[];
  generatedAt: Date;
}

export interface CliOptions {
  repoPath: string;
  year: number;
  author?: string;
  noColor: boolean;
  ai: boolean;
  exportPath?: string;
  help?: boolean;
  version?: boolean;
}
