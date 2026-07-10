import type { LocaleTable } from '../types';

export const vi: LocaleTable = {
  // Language toggle
  'lang.vi': 'VI',
  'lang.en': 'EN',

  // Common
  'common.back': '← Quay lại',
  'common.close': 'Đóng',
  'common.start': 'Bắt đầu',
  'common.continue': 'Tiếp tục',
  'common.menu': '← Menu',
  'common.yes': 'Có',
  'common.no': 'Không',

  // Main menu
  'menu.title': 'Địa Đạo',
  'menu.subtitle': 'diadao',
  'menu.tagline': 'Khám phá · Sinh tồn · Học lịch sử',
  'menu.disclaimer':
    'Lấy cảm hứng từ lịch sử địa đạo Củ Chi, có yếu tố hư cấu phục vụ trải nghiệm.',
  'menu.btn.simulation': '[ Mô phỏng ]',
  'menu.btn.simulation.hint': 'Khám phá địa đạo Củ Chi — 3 đoạn ngắn',
  'menu.btn.play': '[ Play ]',
  'menu.btn.play.hint': 'Mê cung arcade · trận chiến hư cấu',
  'menu.btn.history': 'Địa đạo Củ Chi',
  'menu.btn.history.hint': 'Đọc lịch sử — cuộn giấy da',

  // Simulation menu
  'sim.title': 'Mô phỏng địa đạo Củ Chi',
  'sim.subtitle': 'Địa đạo Củ Chi',
  'sim.pick': 'Chọn một đoạn để khám phá',
  'sim.intro.title': 'Bạn sẽ khám phá',
  'sim.intro.body':
    '· Đào hầm ban đêm — giữ im lặng, làm việc dưới lòng đất\n· Càn quét trên mặt đất — đưa mọi người vào hầm an toàn\n· Cửa hầm ngụy trang — chỉ vừa một người, khó phát hiện',
  'sim.intro.fact': 'Mỗi đoạn kết thúc có đoạn đọc ngắn về lịch sử.',
  'sim.intro.btn': '[ Bắt đầu khám phá ]',
  'sim.hint.desktop': 'Đoạn 1 có hướng dẫn · WASD / Shift / E trên bàn phím',
  'sim.hint.touch': 'Dùng cần điều khiển trái + nút phải khi chơi trên máy tính bảng',

  // Simulation missions
  'mission.ch1-1.label': 'Đoạn 1 · Đêm đào hầm',
  'mission.ch1-1.hint': 'Mô phỏng đào hầm ban đêm · ~5 phút',
  'mission.ch1-1.tagline': 'Làm việc dưới lòng đất — giữ im lặng khi đào',
  'mission.ch1-2.label': 'Đoạn 2 · Tiếng còi xe tăng',
  'mission.ch1-2.hint': 'Mô phỏng càn quét & đưa dân vào hầm · ~6 phút',
  'mission.ch1-2.tagline': 'Càn quét trên mặt đất — đưa mọi người vào hầm',
  'mission.ch1-3.label': 'Đoạn 3 · Cửa hầm ngụy trang',
  'mission.ch1-3.hint': 'Mô phỏng cửa vào che giấu · ~4 phút',
  'mission.ch1-3.tagline': 'Cửa vào che lá — chỉ vừa một người',

  // Battle / Play menu
  'battle.title': 'Play',
  'battle.subtitle': 'Trận chiến hư cấu · Mê cung arcade',
  'battle.pick': 'Chọn trận hoặc mê cung',
  'battle.maze.featured': 'Mê cung Arcade',
  'battle.maze.tagline': 'Vô tận · 3 kích cỡ · khó dần theo level',
  'battle.maze.pickSize': 'Chọn kích cỡ mê cung',
  'battle.maze.tier.s': 'Nhỏ (S)',
  'battle.maze.tier.m': 'Vừa (M)',
  'battle.maze.tier.l': 'Lớn (L)',
  'battle.maze.level': 'Level {level}',
  'battle.hint.desktop': 'WASD di chuyển · E tương tác · Esc menu',
  'battle.hint.touch': 'Cần điều khiển ảo · nút hành động',
  'battle.intro.title': 'Mê cung Arcade',
  'battle.intro.body':
    '· Chọn Nhỏ / Vừa / Lớn — mỗi size level riêng\n· Thoát = level +1 — không có mê cung cuối\n· Map ngẫu nhiên, khó hơn dần',
  'battle.intro.footer': 'Trận kịch bản ngắn (Nhánh Ba…) ở hàng dưới.',
  'battle.intro.btn': '[ Chọn kích cỡ ]',
  'battle.storyDivider': '— Trận kịch bản (ngắn) —',
  'battle.maze.footer': 'Mê cung: level riêng từng size · Không có level cuối',
  'battle.maze.taglinePick': 'Chọn Nhỏ / Vừa / Lớn',
  'battle.maze.play': '▶ Chơi',
  'battle.maze.close': '[ Đóng ]',
  'battle.maze.escapes': 'Đã thoát: {count} lần',
  'battle.maze.cells': '{w}×{h} ô',
  'battle.maze.locked': '🔒 Hoàn thành trận «{name}»',
  'battle.disclaimer': 'Kịch bản hư cấo phục vụ trải nghiệm · Không mô tả một trận lịch sử cụ thể.',

  // Pause menu
  'pause.title': 'Tạm dừng',
  'pause.resume': '[ Tiếp tục ]',
  'pause.quit': '[ Về menu ]',
  'pause.quitConfirm': 'Thoát về menu? Tiến độ màn này sẽ mất.',
  'pause.msg.maze': 'Dừng level này và về menu?\nTiến trình level hiện tại không được lưu.',
  'pause.msg.level': 'Dừng màn chơi và về menu?\nTiến trình màn này không được lưu.',

  // Result scene
  'result.win': 'Hoàn thành!',
  'result.lose': 'Thất bại',
  'result.stars': 'Sao',
  'result.retry': 'Chơi lại',
  'result.retryLevel': 'Chơi lại level',
  'result.tryAgain': 'Thử lại',
  'result.next': 'Màn tiếp',
  'result.menu': 'Về menu',
  'result.maze.next': '▶ Level {level}',
  'result.maze.pick': 'Chọn mê cung khác',
  'result.time': 'Thời gian: {time}s · Tiếng ồn đỉnh: {noise}',
  'result.noise': 'Tiếng ồn cao nhất: {noise}',
  'result.title.tourDone': 'HOÀN THÀNH MÔ PHỎNG',
  'result.title.battleDone': 'HOÀN THÀNH PLAY',
  'result.title.mazeEscape': 'THOÁT LEVEL',
  'result.title.battleEscape': 'THOÁT TRẬN',
  'result.title.segmentDone': 'HOÀN THÀNH ĐOẠN',
  'result.title.failed': 'CHƯA XONG',
  'result.tourDone': 'Bạn đã khám phá 3 đoạn về địa đạo Củ Chi',
  'result.maze.flavor': 'Ánh sáng lạnh từ khe hở — có lẽ đó là phía bên kia.',
  'result.maze.nextLabel': 'Tiếp theo: {label}',
  'result.readMore': '📖 Đọc thêm',
  'result.readMoreRef': 'Chi tiết: LICH_SU_CU_CHI.md {section}',
  'result.menu.sim': '[ Danh sách đoạn ]',
  'result.menu.battle': '[ Danh sách trận ]',
  'result.menu.tour': '[ Về menu mô phỏng ]',
  'result.nextSoon': '(sắp có)',

  // History panel chrome
  'history.open': 'Địa đạo Củ Chi',
  'history.close': 'Đóng',
  'history.scrollHint': '↓ Cuộn để đọc tiếp',
  'history.endHint': '— Hết bài đọc —',
  'history.langAria': 'Chọn ngôn ngữ đọc (chỉ trong panel này)',
};
