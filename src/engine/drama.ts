import type {
  GitStats,
  DramaScript,
  DramaScene,
  DramaLine,
  DramaCharacter,
} from '../types.ts';

export interface DramaOptions {
  ai?: boolean;
  ollamaUrl?: string;
  model?: string;
}

const CHARACTER_NAMES: Record<DramaCharacter, string> = {
  ngoc_hoang: '👑 Ngọc Hoàng',
  nam_tao: '📜 Nam Tào',
  bac_dau: '💅 Bắc Đẩu',
  tao_frontend: '🎨 Táo Frontend',
  tao_backend: '⚙️ Táo Backend',
  tao_devops: '🚀 Táo DevOps',
  narrator: '📢 Thiên Đình Thông Tấn',
};

export function getCharacterDisplayName(character: DramaCharacter): string {
  return CHARACTER_NAMES[character] || character;
}

/**
 * Sinh kịch bản hài kịch "Buổi Chầu Cuối Năm - Chuyện Nghề Code Thiên Đình"
 * Dựa trên số liệu git thực tế của repository
 */
export async function generateDramaScript(
  stats: GitStats,
  options: DramaOptions = {}
): Promise<DramaScript> {
  if (options.ai) {
    const aiScript = await tryGenerateAiDrama(stats, options.ollamaUrl, options.model);
    if (aiScript) {
      return aiScript;
    }
  }

  return generateTemplateDramaScript(stats);
}

/**
 * Sinh kịch bản mẫu thuần logic/template cực kỳ chi tiết, phong phú
 */
export function generateTemplateDramaScript(stats: GitStats): DramaScript {
  const authorName = stats.authorName || 'Đồng chí Lập trình viên';
  const scenes: DramaScene[] = [];

  // ==========================================
  // HỒI 1: KHAI TRIỀU & ĐIỂM SỚ THIÊN ĐÌNH
  // ==========================================
  const scene1Lines: DramaLine[] = [
    {
      character: 'narrator',
      characterName: CHARACTER_NAMES.narrator,
      line: `Thiên Cung linh hiển, mây phủ rồng bay. Năm ${stats.targetYear} đại hạn deadline, buổi chầu cuối năm chính thức khai màn tại Thiên Đình repo "${stats.repoName}"!`,
      emotion: 'trang nghiêm',
      action: 'trống chiêng nổi lên vang rền chốn thiên môn',
    },
    {
      character: 'ngoc_hoang',
      characterName: CHARACTER_NAMES.ngoc_hoang,
      line: `Trẫm nghe hạ giới đồn rằng năm qua repo "${stats.repoName}" phong ba bão táp, ticket bay như bướm lượn. Nam Tào, Bắc Đẩu đâu, mau mang sổ Nam Tào ra cho Trẫm xem!`,
      emotion: 'nghiêm nghị',
      action: 'vuốt râu rồng, tựa ngai vàng nhìn xuống các Táo',
    },
    {
      character: 'nam_tao',
      characterName: CHARACTER_NAMES.nam_tao,
      line: `Dạ muôn tâu Bệ Hạ! Sổ Git History ghi rành rành: Năm nay toàn hạ giới repo gom được ${stats.totalCommits} lần git commit. Chuỗi cày ải (streak) dài nhất liên tục ${stats.longestStreakDays} ngày, tổng cộng ${stats.activeDaysCount} ngày bật máy gõ phím!`,
      emotion: 'khom lưng kính cẩn',
      action: 'rút cuộn sớ ngọc dài 8 thước ra đọc dõng dạc',
    },
  ];

  // Bình phẩm về commit lười / ngắn
  if (stats.lazyCommits > 0) {
    scene1Lines.push({
      character: 'bac_dau',
      characterName: CHARACTER_NAMES.bac_dau,
      line: `Eo ôi Bệ Hạ ơi! ${stats.totalCommits} commit thì có tới ${stats.lazyCommits} commit lười chảy thây (${Math.round(stats.lazyRatio * 100)}%)! Toàn message vỏn vẹn kiểu "${stats.shortestMessage || 'fix'}", "wip", "update", "asdf"... Đọc xong thần tưởng mật mã giải cứu thế giới không đó hà!`,
      emotion: 'chua ngoa, liếc xéo',
      action: 'dậm chân, phẩy quạt ngọc hồng phấn',
    });
  } else {
    scene1Lines.push({
      character: 'bac_dau',
      characterName: CHARACTER_NAMES.bac_dau,
      line: `Bệ Hạ ngự lãm, vị thần quân "${authorName}" này viết commit message ngoan đạo ra phết, không thấy chữ "fix" cộc lốc nào. Nhưng mà giấu bug kỹ quá thần soi mỏi cả mắt!`,
      emotion: 'tủm tỉm',
      action: 'ngắm nghía móng tay sơn đỏ',
    });
  }

  scenes.push({
    id: 'HOI_1_KHAI_CHIEU',
    title: 'Hồi I: Khai Triều Thiên Đình — Điểm Mặt Anh Tài',
    description: 'Ngọc Hoàng ngự triều, Nam Tào Bắc Đẩu mở sổ Git log điểm danh',
    lines: scene1Lines,
  });

  // ==========================================
  // HỒI 2: ĐẠI CHIẾN TAM TÁO — NGHỆ THUẬT ĐỔ LỖI
  // ==========================================
  const scene2Lines: DramaLine[] = [
    {
      character: 'ngoc_hoang',
      characterName: CHARACTER_NAMES.ngoc_hoang,
      line: `Các Táo mau dâng sớ! Năm nay tính năng mới thì ít, bug cũ thì trồi lên như nấm sau mưa. Rốt cuộc trách nhiệm thuộc về ai?!`,
      emotion: 'gõ mạnh ngọc trượng',
      action: 'ánh mắt sắc bén quét qua Táo Frontend, Backend và DevOps',
    },
  ];

  // 1. Táo Frontend biện hộ & đổ cho Backend
  scene2Lines.push({
    character: 'tao_frontend',
    characterName: CHARACTER_NAMES.tao_frontend,
    line: `Muôn tâu Ngọc Hoàng, thần bên Giao Diện ngày đêm trau chuốt từng pixel, căn lề từng cái button! Giao diện long lanh như tiên nữ giáng trần, nhưng hễ bấm nút gửi là ăn ngay HTTP 500 Internal Server Error! Rõ ràng Backend viết API như mê cung Bát Quái trận!`,
    emotion: 'ấm ức, mếu máo',
    action: 'lấy khăn tay chấm nước mắt, chỉ tay sang Táo Backend',
  });

  // 2. Táo Backend phản pháo & đổ cho DevOps
  scene2Lines.push({
    character: 'tao_backend',
    characterName: CHARACTER_NAMES.tao_backend,
    line: `Khoan đã ngậm máu phun người nha! API của thần chuẩn RESTful, trả status 200 ngon lành kèm body { "status": "failed", "error": "unknown" } đàng hoàng! Lỗi 500 là do ông DevOps dựng server Kubernetes thế nào mà Database đứt gánh giữa đường, connection pool rỗng tuếch!`,
    emotion: 'nổi đoá, đỏ mặt tía tai',
    action: 'rút bàn phím cơ gõ lách cách ra thanh minh',
  });

  // 3. Táo DevOps phản công
  const devopsArguments: string[] = [];
  if (stats.fridayAfternoonCommits > 0) {
    devopsArguments.push(
      `Các ông có nhớ ${stats.fridayAfternoonCommits} lần (${Math.round(stats.fridayAfternoonRatio * 100)}%) đè đầu cưỡi cổ deploy vào đúng chiều tối thứ Sáu máu chảy về tim không?`
    );
  }
  if (stats.lateNightCommits > 0) {
    devopsArguments.push(
      `Đêm hôm khuya khoắt 0h-5h sáng giã ${stats.lateNightCommits} commits (${Math.round(stats.lateNightRatio * 100)}%) rồi tự ý bấm merge vô nhánh main!`
    );
  }
  if (stats.megaPushCommits > 0) {
    devopsArguments.push(
      `Lại còn ${stats.megaPushCommits} quả bom tấn commit một phát sửa hơn 20 files, CI/CD runner nào gánh cho nổi!`
    );
  }
  if (devopsArguments.length === 0) {
    devopsArguments.push(
      `Các ông viết code trên máy mình thì bảo "It works on my machine", tới lúc đem lên production thì đổ tại con cá mập cắn cáp!`
    );
  }

  scene2Lines.push({
    character: 'tao_devops',
    characterName: CHARACTER_NAMES.tao_devops,
    line: `Thần lạy Bệ Hạ anh minh! Thần trực On-call 24/7, PagerDuty réo như còi cứu hỏa! ${devopsArguments.join(' ')} Server không sập mới là chuyện lạ chốn nhân gian!`,
    emotion: 'gào thét tức tưởi',
    action: 'ôm đầu, giơ màn hình dashboard đỏ rực toàn cảnh báo',
  });

  // 4. Bắc Đẩu & Nam Tào thêm dầu vào lửa dựa theo Stats
  if (stats.rageCommits > 0) {
    scene2Lines.push({
      character: 'bac_dau',
      characterName: CHARACTER_NAMES.bac_dau,
      line: `Chưa hết đâu nha! Bắc Đẩu em còn soi thấy ${stats.rageCommits} lần commit than thân trách phận, huyết áp tăng vọt văng cả từ ngữ nhạy cảm vào git log! Tội này phạt uống trà sữa không trân châu ba năm!`,
      emotion: 'bĩu môi trêu chọc',
      action: 'vỗ đùi cười ngặt nghẽo',
    });
  }

  if (stats.weekendCommits > 0) {
    scene2Lines.push({
      character: 'nam_tao',
      characterName: CHARACTER_NAMES.nam_tao,
      line: `Tâu Bệ Hạ, tra sổ còn thấy ${stats.weekendCommits} commit cày cả Thứ Bảy lẫn Chủ Nhật (${Math.round(stats.weekendRatio * 100)}%). Người yêu không có, bạn bè rủ đi ăn ốc cũng từ chối để ở nhà fix bug! Tinh thần thì đáng khen, nhưng nhan sắc thì tàn tạ!`,
      emotion: 'lắc đầu cảm thán',
      action: 'soi kính lúp vào sơ đồ nhiệt heatmap cuối tuần',
    });
  }

  if (stats.mostModifiedFiles && stats.mostModifiedFiles.length > 0) {
    const topFile = stats.mostModifiedFiles[0];
    scene2Lines.push({
      character: 'tao_frontend',
      characterName: CHARACTER_NAMES.tao_frontend,
      line: `Đấy, Bệ Hạ coi! File "${topFile.path}" bị các Táo xâu xé đè ra sửa tới ${topFile.count} lần trong năm! Merge conflict dài cả mét, thần sửa lòi cả mắt!`,
      emotion: 'phụng phịu',
      action: 'giơ file log dài dằng dặc',
    });
  }

  scenes.push({
    id: 'HOI_2_TAM_TAO_DAI_CHIEN',
    title: 'Hồi II: Tam Táo Đại Chiến — Nghệ Thuật Đổ Lỗi Đỉnh Cao',
    description: 'Frontend, Backend và DevOps thi nhau đùn đẩy trách nhiệm trước Thiên Đình',
    lines: scene2Lines,
  });

  // ==========================================
  // HỒI 3: NGỌC HOÀNG PHÁN XỬ & BAN SẮC LỆNH
  // ==========================================
  const scene3Lines: DramaLine[] = [
    {
      character: 'ngoc_hoang',
      characterName: CHARACTER_NAMES.ngoc_hoang,
      line: `TRẬT TỰ! Ba Táo các ngươi cãi nhau như chợ cá làng Vũ Đại! Thôi được rồi, công tội một năm qua Trẫm đã tường minh.`,
      emotion: 'uy nghiêm, vỗ bàn',
      action: 'cả thiên đình lập tức im phăng phắc, không ai dám ho he',
    },
    {
      character: 'ngoc_hoang',
      characterName: CHARACTER_NAMES.ngoc_hoang,
      line: `Năm qua kinh tế biến động, dev hạ giới vẫn miệt mài ${stats.totalCommits} lần đẩy code cho repo "${stats.repoName}", ấy là sự cần cù hiếm thấy. Trẫm xá miễn mọi lỗi lầm, ban sắc phong cho toàn thể thần dân!`,
      emotion: 'khoan dung, mỉm cười độ lượng',
      action: 'đứng dậy truyền chỉ',
    },
    {
      character: 'nam_tao',
      characterName: CHARACTER_NAMES.nam_tao,
      line: `Thừa chỉ Bệ Hạ! Sắc phong chiếu thư: Sang năm mới, chúc anh em lập trình viên: Code chạy mượt mà không crash, Test case xanh ngắt một màu, Không bao giờ dính bug đêm sâu!`,
      emotion: 'trang trọng',
      action: 'cung kính nâng chiếu chỉ Thiên Đình',
    },
    {
      character: 'bac_dau',
      characterName: CHARACTER_NAMES.bac_dau,
      line: `Chúc Backend không rớt DB, Frontend căn lề CSS ăn ngay phát một, DevOps đêm nằm ngủ thẳng giấc không bị PagerDuty réo! Lương thưởng nhân năm nhân mười nha mấy cưng! 🧧✨`,
      emotion: 'hớn hở, tươi cười rạng rỡ',
      action: 'thả tim, tung hoa chúc mừng khắp sân khấu',
    },
    {
      character: 'narrator',
      characterName: CHARACTER_NAMES.narrator,
      line: `Buổi Chầu Cuối Năm đến đây bế mạc trong tiếng hoan ca. Chúc toàn thể anh em Dev một năm mới đại thắng, sạch bóng bug! 🎆🥂`,
      emotion: 'hân hoan',
      action: 'tiếng pháo hoa nổ vang trời, màn nhung từ từ khép lại',
    },
  ];

  scenes.push({
    id: 'HOI_3_NGOC_HOANG_PHAN_XU',
    title: 'Hồi III: Ngọc Hoàng Phán Xử — Đại Hỷ Thiên Cung',
    description: 'Ngọc Hoàng định đoạt, ban sắc phong và lời chúc Tết an khang thịnh vượng',
    lines: scene3Lines,
  });

  // Flatten all lines
  const allLines = scenes.flatMap((s) => s.lines);

  return {
    title: `🎭 KỊCH BẢN TÁO QUÂN: BUỔI CHẦU CUỐI NĂM — REPO "${stats.repoName.toUpperCase()}"`,
    repoName: stats.repoName,
    year: stats.targetYear,
    scenes,
    lines: allLines,
    totalLines: allLines.length,
    stats,
    isAiGenerated: false,
  };
}

/**
 * Thử gọi Ollama sinh kịch bản thoại Táo Quân bằng AI
 */
export async function tryGenerateAiDrama(
  stats: GitStats,
  ollamaUrl: string = 'http://localhost:11434',
  model: string = 'qwen2.5-coder'
): Promise<DramaScript | null> {
  const prompt = `Bạn là biên kịch hài kịch Táo Quân cuối năm.
Hãy viết một kịch bản ngắn (khoảng 10-15 câu thoại đối đáp) giữa:
- Ngọc Hoàng (ngoc_hoang)
- Nam Tào (nam_tao)
- Bắc Đẩu (bac_dau)
- Táo Frontend (tao_frontend)
- Táo Backend (tao_backend)
- Táo DevOps (tao_devops)

Dựa trên số liệu git năm ${stats.targetYear} của repo "${stats.repoName}":
- Tổng số commit: ${stats.totalCommits}
- Commit đêm khuya: ${stats.lateNightCommits}
- Commit cuối tuần: ${stats.weekendCommits}
- Commit lười/ngắn: ${stats.lazyCommits}
- Deploy chiều thứ 6: ${stats.fridayAfternoonCommits}
- Commit ức chế: ${stats.rageCommits}

Định dạng trả về JSON thuần túy (không kèm markdown thừa):
[
  { "character": "ngoc_hoang", "emotion": "nghiêm nghị", "action": "vuốt râu", "line": "..." },
  { "character": "nam_tao", "emotion": "kính cẩn", "action": "mở sớ", "line": "..." },
  ...
]`;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000);

    const res = await fetch(`${ollamaUrl}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        prompt,
        stream: false,
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!res.ok) return null;

    const data = (await res.json()) as { response?: string };
    if (!data.response) return null;

    // Trích xuất JSON mảng từ AI response
    const jsonMatch = data.response.match(/\[\s*\{[\s\S]*\}\s*\]/);
    if (!jsonMatch) return null;

    const parsedLines = JSON.parse(jsonMatch[0]) as Array<{
      character: string;
      line: string;
      emotion?: string;
      action?: string;
    }>;

    if (!Array.isArray(parsedLines) || parsedLines.length < 4) {
      return null;
    }

    const dramaLines: DramaLine[] = parsedLines.map((item) => {
      const charKey = (item.character || 'narrator').toLowerCase() as DramaCharacter;
      const validChar: DramaCharacter = CHARACTER_NAMES[charKey] ? charKey : 'narrator';
      return {
        character: validChar,
        characterName: CHARACTER_NAMES[validChar] || 'Thiên Đình',
        line: item.line,
        emotion: item.emotion,
        action: item.action,
      };
    });

    const scene: DramaScene = {
      id: 'HOI_AI_DIEN_XUAT',
      title: 'Hồi Hài Kịch AI Sáng Tác — Thiên Triều Đối Thoại',
      description: 'Kịch bản do AI sáng tác tự động dựa trên số liệu Git',
      lines: dramaLines,
    };

    return {
      title: `🎭 KỊCH BẢN TÁO QUÂN AI: BUỔI CHẦU CUỐI NĂM — REPO "${stats.repoName.toUpperCase()}"`,
      repoName: stats.repoName,
      year: stats.targetYear,
      scenes: [scene],
      lines: dramaLines,
      totalLines: dramaLines.length,
      stats,
      isAiGenerated: true,
    };
  } catch {
    return null;
  }
}
