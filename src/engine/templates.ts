import type { TaoTitle, GitStats, TitleId } from '../types.ts';

export type TemplateCompiler = (stats: GitStats) => TaoTitle;

export const TITLE_TEMPLATES: Record<TitleId, TemplateCompiler> = {
  TAO_DEM_KHUYA: (stats: GitStats) => ({
    id: 'TAO_DEM_KHUYA',
    name: 'Táo Cú Đêm Canh Ba',
    tagline: 'Mặt trời lặn là lúc code lên ngôi',
    rhyme: [
      'Gà chưa kịp gáy canh năm,',
      `Táo ngồi gõ phím ${stats.lateNightCommits} lần thâu đêm.`,
      'Bọ (bug) thì lẩn quất quanh thềm,',
      'Mắt thâm như gấu vẫn chưa chịu nằm!',
    ],
    relevanceScore: stats.lateNightRatio * 100,
    highlights: [`${stats.lateNightCommits} commit vào khung 0h - 5h sáng`],
  }),

  TAO_CUOI_TUAN: (stats: GitStats) => ({
    id: 'TAO_CUOI_TUAN',
    name: 'Táo Không Biết Nghỉ',
    tagline: 'Thứ Bảy Chủ Nhật vẫn miệt mài git push',
    rhyme: [
      'Người ta dạo phố cà phê,',
      'Táo ta ôm máy say mê push bài.',
      `Cuối tuần ${stats.weekendCommits} phát dông dài,`,
      'Hỏi sao deadline vẫn bám hoài không buông!',
    ],
    relevanceScore: stats.weekendRatio * 100,
    highlights: [`${stats.weekendCommits} commit vào cuối tuần (${Math.round(stats.weekendRatio * 100)}%)`],
  }),

  TAO_MESSAGE_COC_LOC: (stats: GitStats) => ({
    id: 'TAO_MESSAGE_COC_LOC',
    name: 'Táo Tiết Kiệm Lời',
    tagline: 'Fix, update, wip — thế là xong một commit',
    rhyme: [
      'Message ngắn tựa ngón tay,',
      `"${stats.shortestMessage || 'fix'}" hay "update" cả ngày triền miên.`,
      'Thiên đình đọc thấy phát phiền,',
      'Hỏi sửa cái gì chẳng thèm biên đôi câu!',
    ],
    relevanceScore: stats.lazyRatio * 100,
    highlights: [`${stats.lazyCommits} commit cụt lủn dưới 10 ký tự`],
  }),

  TAO_VA_LOI: (stats: GitStats) => ({
    id: 'TAO_VA_LOI',
    name: 'Táo Vá Lỗi Không Ngừng',
    tagline: 'Vừa sửa xong tính năng là phải đắp thêm 10 bản vá',
    rhyme: [
      'Tính năng vừa chạy bon bon,',
      'Hôm sau bug mọc lại tròn như xưa.',
      'Sửa ngày rồi lại sửa trưa,',
      'Vá đi vá lại vẫn chưa hết sầu!',
    ],
    relevanceScore: 60,
    highlights: ['Tần suất commit hotfix và fix liên tục'],
  }),

  TAO_CAN_CU: (stats: GitStats) => ({
    id: 'TAO_CAN_CU',
    name: 'Táo Ong Vàng Chăm Chỉ',
    tagline: 'Streak dài bền bỉ, ngày nào cũng có commit xanh lè',
    rhyme: [
      `Bền gan ${stats.longestStreakDays} ngày liền,`,
      'Git graph xanh mướt như tiền thiên lôi.',
      'Trời nghiêng đất ngả kệ đời,',
      'Mỗi ngày một phát rạng ngời GitHub!',
    ],
    relevanceScore: Math.min(100, stats.longestStreakDays * 10),
    highlights: [`Chuỗi ${stats.longestStreakDays} ngày commit liên tục không đứt`],
  }),

  TAO_BOC_PHAT: (stats: GitStats) => ({
    id: 'TAO_BOC_PHAT',
    name: 'Táo Đột Biến Ngẫu Hứng',
    tagline: 'Cả tháng im hơi lặng tiếng, bỗng một ngày push cả nghìn dòng',
    rhyme: [
      'Bình thường im ắng như tờ,',
      'Tự nhiên một bữa xả bờ đê cao.',
      `Một ngày ${stats.mostActiveDay.count} phát ào ào,`,
      'Thiên đình tưởng sập nghẹn ngào server!',
    ],
    relevanceScore: 50,
    highlights: [`Ngày cao điểm push tận ${stats.mostActiveDay.count} commit`],
  }),

  TAO_TAP_SU: (stats: GitStats) => ({
    id: 'TAO_TAP_SU',
    name: 'Táo Tập Sự Đầu Năm',
    tagline: 'Repo còn non, bước chân còn bỡ ngỡ',
    rhyme: [
      'Mới vào mở bát đầu năm,',
      `Vỏn vẹn ${stats.totalCommits} phát chưa tròn mâm xôi.`,
      'Thôi thì khởi sự thế thôi,',
      'Năm sau cố gắng nhân mười nhé Táo!',
    ],
    relevanceScore: 100,
    highlights: [`Chỉ có ${stats.totalCommits} commit trong năm`],
  }),

  TAO_FRONTEND: (stats: GitStats) => ({
    id: 'TAO_FRONTEND',
    name: 'Táo Mặt Tiền Lộng Lẫy',
    tagline: 'Chuyên căn giữa div, đổi màu nút và vẽ UI',
    rhyme: [
      'CSS với React say sưa,',
      'Chỉnh từng pixel từ trưa tới chiều.',
      'Flexbox lại hoá Grid siêu,',
      'Giao diện lóng lánh bao điều mộng mơ!',
    ],
    relevanceScore: 70,
    highlights: ['Chiếm phần lớn thay đổi trên file .tsx, .vue, .css, .html'],
  }),

  TAO_BACKEND: (stats: GitStats) => ({
    id: 'TAO_BACKEND',
    name: 'Táo Hậu Cần Ẩn Danh',
    tagline: 'Cày SQL, API, microservices ngầm bên dưới',
    rhyme: [
      'Ẩn mình dưới đáy server,',
      'Query nghẽn mạng ngồi chờ optimize.',
      'Database khóa cả hai,',
      'Táo ngồi gỡ rối miệt mài ngày đêm!',
    ],
    relevanceScore: 70,
    highlights: ['Chiếm phần lớn thay đổi trên file backend/database'],
  }),

  TAO_DEVOPS: (stats: GitStats) => ({
    id: 'TAO_DEVOPS',
    name: 'Táo Cầu Nối Mây Trời',
    tagline: 'Thầy phong thuỷ YAML, chuyên sửa CI/CD pipeline',
    rhyme: [
      'Docker với K8s tầng mây,',
      'YAML thụt lề sai một ly bay màu.',
      'Pipeline đỏ quạch rầu rầu,',
      'Push thêm chục phát mong cầu xanh tươi!',
    ],
    relevanceScore: 70,
    highlights: ['Chiếm phần lớn thay đổi trên file Dockerfile, .yaml, .yml'],
  }),
};
