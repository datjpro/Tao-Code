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
  fridayAfternoonCommits: number;// 16h - 23h59 thứ 6
  fridayAfternoonRatio: number;
  
  // Commit message & cảm xúc
  lazyCommits: number;           // < 10 chars hoặc 'fix', 'wip', 'asdf'...
  lazyRatio: number;
  rageCommits: number;           // Từ khoá ức chế / than thở
  rageRatio: number;
  shortestMessage: string;
  longestMessage: string;
  avgMessageLength: number;
  
  // Streak & nhịp độ & quy mô
  activeDaysCount: number;
  longestStreakDays: number;
  mostActiveDay: { date: string; count: number };
  megaPushCommits: number;       // Sửa > 20 files trong 1 commit
  
  // Tệp tin & Thể loại
  mostModifiedFiles: { path: string; count: number }[];
  fileExtensions: Record<string, number>;
  primaryDomain?: 'frontend' | 'backend' | 'devops' | 'mobile' | 'fullstack' | 'general';
}

export type TitleId =
  | 'TAO_DEM_KHUYA'          // Cú đêm 0h-5h
  | 'TAO_CUOI_TUAN'          // Cày cả thứ 7, chủ nhật
  | 'TAO_MESSAGE_COC_LOC'    // fix, update, wip, asdf...
  | 'TAO_VA_LOI'             // Commit dồn dập sửa bug
  | 'TAO_CAN_CU'             // Streak dài, ngày nào cũng đẩy code
  | 'TAO_BOC_PHAT'           // Lâu lâu mới push một cục to đùng
  | 'TAO_TAP_SU'             // Dưới 5 commit / repo mới toe
  | 'TAO_FRONTEND'           // Toàn html, css, tsx, vue
  | 'TAO_BACKEND'            // Toàn go, rust, java, py, sql
  | 'TAO_DEVOPS'             // Docker, yaml, k8s, ci
  | 'TAO_THU_SAU_MAU_CHAY'   // Deploy chiều tối thứ 6
  | 'TAO_HUYET_AP_CAO'       // Rage/panic commit messages
  | 'TAO_BOM_CUM';           // Mega push > 20 files 1 commit

export interface TaoTitle {
  id: TitleId;
  name: string;              // Ví dụ: "Táo Cú Đêm Canh Ba"
  tagline: string;           // Câu chốt ngắn
  rhyme: string[];           // 4-8 câu vè/lục bát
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

export interface TeamMemberReport {
  authorName: string;
  email: string;
  commitsCount: number;
  percentage: number;
  stats: GitStats;
  titles: TaoTitle[];
  royalTitle: string;        // Danh hiệu trao tặng trong Đại Hội (Táo Chúa, Táo Cú Đêm...)
}

export interface TeamReport {
  repoName: string;
  year: number;
  totalCommits: number;
  totalAuthors: number;
  members: TeamMemberReport[];
  overallStats: GitStats;
  openingPoem: string[];
  closingPoem: string[];
  generatedAt: Date;
}

export interface DramaLine {
  character: DramaCharacter;
  characterName: string;
  line: string;
  emotion?: string;
  action?: string;
}

export type DramaCharacter =
  | 'ngoc_hoang'
  | 'nam_tao'
  | 'bac_dau'
  | 'tao_frontend'
  | 'tao_backend'
  | 'tao_devops'
  | 'narrator';

export interface DramaScene {
  id: string;
  title: string;
  description?: string;
  lines: DramaLine[];
}

export interface DramaScript {
  title: string;
  repoName: string;
  year: number;
  scenes: DramaScene[];
  lines: DramaLine[];
  totalLines: number;
  stats: GitStats;
  isAiGenerated?: boolean;
}

export interface RepoSummary {
  repoPath: string;
  repoName: string;
  stats: GitStats;
  report: TaoReport;
}

export interface MultiRepoReport {
  rootDir: string;
  year: number;
  totalRepositories: number;
  totalCommits: number;
  totalActiveDays: number;
  mostActiveRepo: { repoName: string; count: number } | null;
  mostLateNightRepo: { repoName: string; count: number } | null;
  mostWeekendRepo: { repoName: string; count: number } | null;
  longestStreakRepo: { repoName: string; streak: number } | null;
  primaryDomain?: GitStats['primaryDomain'];
  repositories: RepoSummary[];
  overallStats: GitStats;
  openingPoem: string[];
  closingPoem: string[];
  generatedAt: Date;
}

export interface CliOptions {
  repoPath: string;
  year: number;
  author?: string;
  team: boolean;             // Chế độ Đại Hội Táo Quân toàn team
  scan: boolean;             // Quét multi-repo trong workspace
  drama: boolean;            // Chế độ Hài kịch Buổi Chầu Cuối Năm
  animate: boolean;          // Hiệu ứng Typewriter Animation
  noColor: boolean;
  ai: boolean;
  exportPath?: string;
  remote?: string;           // GitHub repo owner/repo
  web: boolean;              // Mở web app tương tác
  help?: boolean;
  version?: boolean;
}
