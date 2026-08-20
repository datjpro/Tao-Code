import type { TaoTitle, GitStats, TitleId } from '../types.ts';

export type TemplateCompiler = (stats: GitStats) => TaoTitle;

export const TITLE_TEMPLATES: Record<TitleId, TemplateCompiler> = {
  TAO_DEM_KHUYA: (stats: GitStats) => {
    const percent = Math.round(stats.lateNightRatio * 100);
    return {
      id: 'TAO_DEM_KHUYA',
      name: 'Táo Cú Đêm Canh Ba',
      tagline: 'Mặt trời lặn là lúc não thăng hoa',
      rhyme: [
        'Gà chưa kịp gáy canh năm,',
        `Táo ngồi cặm cụi ${stats.lateNightCommits} lần thâu đêm.`,
        'Bọ (bug) thì ẩn nấp quanh thềm,',
        `Chiếm ${percent}% log, mắt thâm đen xì!`,
        'Ngọc Hoàng phán bảo: "Kỳ ghê,',
        'Ngủ nghê chẳng chịu, đam mê gõ hoài!"',
      ],
      relevanceScore: stats.lateNightRatio * 100,
      highlights: [
        `${stats.lateNightCommits} commit vào khung giờ 0h - 5h sáng (${percent}% tổng số)`,
      ],
    };
  },

  TAO_CUOI_TUAN: (stats: GitStats) => {
    const percent = Math.round(stats.weekendRatio * 100);
    return {
      id: 'TAO_CUOI_TUAN',
      name: 'Táo Chiến Binh Không Nghỉ',
      tagline: 'Thứ Bảy Chủ Nhật vẫn miệt mài git push',
      rhyme: [
        'Người ta dạo phố cà phê,',
        'Táo ta bật máy say mê gõ bài.',
        `Cuối tuần ${stats.weekendCommits} phát dông dài,`,
        `Chiếm ${percent}% cả năm miệt mài không buông!`,
        'Thiên lôi ngơ ngác hỏi luôn:',
        '"Deadline dí sát hay cuồng gõ code?"',
      ],
      relevanceScore: stats.weekendRatio * 100,
      highlights: [
        `${stats.weekendCommits} commit vào ngày Thứ Bảy / Chủ Nhật (${percent}%)`,
      ],
    };
  },

  TAO_MESSAGE_COC_LOC: (stats: GitStats) => {
    const shortExample = stats.shortestMessage ? `"${stats.shortestMessage}"` : '"fix"';
    const percent = Math.round(stats.lazyRatio * 100);
    return {
      id: 'TAO_MESSAGE_COC_LOC',
      name: 'Táo Tiết Kiệm Lời',
      tagline: 'Commit message ngắn như một hơi thở',
      rhyme: [
        'Message ngắn tựa ngón tay,',
        `${shortExample} với lại "update" cả ngày triền miên.`,
        `Tận ${stats.lazyCommits} phát đảo điên,`,
        'Thiên đình tra soát hóa phiền lòng nhau!',
        'Ngọc Hoàng chau mặt gắt gao:',
        '"Sửa chi không nói, ai nào hiểu cho?!"',
      ],
      relevanceScore: stats.lazyRatio * 100,
      highlights: [
        `${stats.lazyCommits} commit siêu ngắn (<10 ký tự, chiếm ${percent}%)`,
        `Message tiêu biểu: ${shortExample}`,
      ],
    };
  },

  TAO_VA_LOI: (stats: GitStats) => ({
    id: 'TAO_VA_LOI',
    name: 'Táo Vá Lỗi Không Ngừng',
    tagline: 'Vừa deploy 5 phút đã phải đắp thêm 10 bản vá',
    rhyme: [
      'Tính năng vừa chạy bon bon,',
      'Hôm sau bug mọc lại tròn như xưa.',
      'Sửa ngày rồi lại vá trưa,',
      'Commit hotfix nối đuôi chưa ngừng!',
      'Thiên đình vỗ trán bưng bưng:',
      '"Thôi thì cần mẫn cũng mừng cho ngươi!"',
    ],
    relevanceScore: 65,
    highlights: ['Tần suất commit sửa lỗi và vá lỗ hổng liên tục quanh năm'],
  }),

  TAO_CAN_CU: (stats: GitStats) => ({
    id: 'TAO_CAN_CU',
    name: 'Táo Ong Vàng Chăm Chỉ',
    tagline: 'Streak xanh mướt mát, ngày nào cũng có commit',
    rhyme: [
      `Bền gan ${stats.longestStreakDays} ngày liền,`,
      'GitHub xanh mướt như tiền thiên lôi.',
      'Trời nghiêng đất ngả kệ đời,',
      'Mỗi ngày một phát rạng ngời GitHub!',
      'Ngọc Hoàng chấm điểm: "Rất cừ,',
      'Táo này chăm chỉ chẳng từ một ai!"',
    ],
    relevanceScore: Math.min(100, stats.longestStreakDays * 15),
    highlights: [
      `Chuỗi ${stats.longestStreakDays} ngày commit liên tục không nghỉ`,
      `Hoạt động trên ${stats.activeDaysCount} ngày khác nhau trong năm`,
    ],
  }),

  TAO_BOC_PHAT: (stats: GitStats) => ({
    id: 'TAO_BOC_PHAT',
    name: 'Táo Xả Đập Đột Biến',
    tagline: 'Cả tháng im ắng, bỗng một ngày push cả đống',
    rhyme: [
      'Bình thường im ắng như tờ,',
      'Tự nhiên một bữa xả bờ đê cao.',
      `Một ngày ${stats.mostActiveDay.count} phát ào ào,`,
      `Ngày ${stats.mostActiveDay.date || 'hoàng đạo'} khiến cồn cào máy chủ!`,
      'Thiên lôi ngỡ sét đánh đùng,',
      'Hóa ra bác Táo nổi khùng xả kho!',
    ],
    relevanceScore: 75,
    highlights: [
      `Ngày đỉnh điểm (${stats.mostActiveDay.date}): ${stats.mostActiveDay.count} commits`,
    ],
  }),

  TAO_TAP_SU: (stats: GitStats) => ({
    id: 'TAO_TAP_SU',
    name: 'Táo Mầm Non Tập Sự',
    tagline: 'Repo còn non, dấu chân còn bỡ ngỡ',
    rhyme: [
      'Mới vào mở bát đầu năm,',
      `Vỏn vẹn ${stats.totalCommits} phát chưa tròn mâm xôi.`,
      'Thôi thì khởi sự thế thôi,',
      'Chưa kịp phán tội đã trôi hết bài!',
      'Ngọc Hoàng ban chiếu khoan hồng:',
      '"Sang năm code khoẻ, thăng rồng nghe con!"',
    ],
    relevanceScore: 100,
    highlights: [`Tổng cộng mới chỉ có ${stats.totalCommits} commit trong năm`],
  }),

  TAO_FRONTEND: (stats: GitStats) => ({
    id: 'TAO_FRONTEND',
    name: 'Táo Mặt Tiền Lộng Lẫy',
    tagline: 'Chuyên căn giữa div, tinh chỉnh màu sắc và múa animation',
    rhyme: [
      'CSS với React say sưa,',
      'Chỉnh từng pixel từ trưa tới chiều.',
      'Flexbox lại hoá Grid siêu,',
      'Giao diện lóng lánh bao điều mộng mơ!',
      'Gặp màn hình nhỏ lại đơ,',
      'Lại ngồi media query thâu đêm!',
    ],
    relevanceScore: 80,
    highlights: ['Chủ yếu thay đổi trên các file Frontend (React, Vue, TSX, CSS, HTML)'],
  }),

  TAO_BACKEND: (stats: GitStats) => ({
    id: 'TAO_BACKEND',
    name: 'Táo Thợ Lặn Server',
    tagline: 'Cày SQL, optimize query và kiến trúc microservices',
    rhyme: [
      'Ẩn mình dưới đáy server,',
      'Query nghẽn mạng ngồi chờ optimize.',
      'Database khóa cả hai,',
      'Táo ngồi gỡ deadlock miệt mài ngày đêm!',
      'API trả mã năm trăm (500),',
      'Lại xem stacktrace đăm đăm sự tình!',
    ],
    relevanceScore: 80,
    highlights: ['Chủ yếu thay đổi trên các file Backend (Go, Rust, Python, Java, SQL)'],
  }),

  TAO_DEVOPS: (stats: GitStats) => ({
    id: 'TAO_DEVOPS',
    name: 'Táo Thầy Bói YAML',
    tagline: 'Chuyên phong thuỷ thụt lề, nắn pipeline CI/CD và ngắm cluster',
    rhyme: [
      'Docker với K8s tầng mây,',
      'YAML thụt lề sai một ly bay màu.',
      'Pipeline đỏ quạch rầu rầu,',
      'Push thêm chục phát mong cầu xanh tươi!',
      'Deploy thành công mỉm cười,',
      'Server bốc khói mười phần kinh hãi!',
    ],
    relevanceScore: 80,
    highlights: ['Chủ yếu thay đổi trên các file DevOps (Dockerfile, YAML, CI/CD, Scripts)'],
  }),

  // Phase 7 Humor Titles
  TAO_THU_SAU_MAU_CHAY: (stats: GitStats) => ({
    id: 'TAO_THU_SAU_MAU_CHAY',
    name: 'Táo Liều Mạng Deploy Thứ Sáu',
    tagline: 'Năm giờ chiều thứ 6 vẫn bấm nút deploy lên Production',
    rhyme: [
      'Chiều thứ Sáu máu chảy về tim,',
      'Người ta chuẩn bị đi tìm quán bia.',
      `Táo ta ${stats.fridayAfternoonCommits} phát push lia,`,
      'Deploy xong tắt máy, server đầm đìa khói bay!',
      'Cuối tuần trực hotline say,',
      'Khổ thân đồng đội gánh thay cả đoàn!',
    ],
    relevanceScore: stats.fridayAfternoonRatio * 150,
    highlights: [`${stats.fridayAfternoonCommits} lần push code sau 16h chiều Thứ 6`],
  }),

  TAO_HUYET_AP_CAO: (stats: GitStats) => ({
    id: 'TAO_HUYET_AP_CAO',
    name: 'Táo Huyết Áp Cao Ngất',
    tagline: 'Commit message ngập tràn cảm xúc than thở, ức chế và kêu cứu',
    rhyme: [
      'Message toàn tiếng than hờn,',
      '"Tại sao", "cứu với", giận hờn trần gian.',
      `Tận ${stats.rageCommits} phát thở than,`,
      'Đọc log mà thấy muôn vàn xót xa!',
      'Ngọc Hoàng gửi tặng chén trà:',
      '"Bình tâm code lại, việc nhà sẽ êm!"',
    ],
    relevanceScore: stats.rageRatio * 200,
    highlights: [`${stats.rageCommits} commit chứa từ khoá ức chế / than thở`],
  }),

  TAO_BOM_CUM: (stats: GitStats) => ({
    id: 'TAO_BOM_CUM',
    name: 'Táo Quăng Bom Cụm',
    tagline: 'Một commit sửa cả trăm file, reviewer đọc xong hoa mắt chóng mặt',
    rhyme: [
      'Gom cả đống lại một lần,',
      'Sửa mấy chục file một lần commit ghê.',
      'Reviewer thấy phát phê,',
      'Bấm Approve đại chẳng hề dám soi!',
      'Thiên đình ngơ ngác nhìn coi:',
      '"Bom to thế này nổ vỡ tan tành!"',
    ],
    relevanceScore: stats.megaPushCommits * 25,
    highlights: [`${stats.megaPushCommits} commit thay đổi trên 20 files cùng lúc`],
  }),
};
