import type { BattleDefinition, PathMarkingId } from '../../types/play';

/**
 * Play progression (tâm lý học / thiết kế):
 * 1. b1-1 random nhẹ — học luật + oracle Lan
 * 2. b1-2 fixed — làm chủ bản đồ, áp lực mưa
 * 3. b1-3 fixed — twist tin dấu vết hơn NPC
 * (Sau này: chế độ random replay / endless)
 */
export const BATTLE_MISSIONS = ['b0-maze', 'b1-1', 'b1-2', 'b1-3'] as const;
export type BattleId = (typeof BATTLE_MISSIONS)[number];

export const PLAY_DISCLAIMER =
  'Kịch bản hư cấo phục vụ trải nghiệm · Không mô tả một trận lịch sử cụ thể.';

export const BATTLES: Record<BattleId, BattleDefinition> = {
  'b0-maze': {
    id: 'b0-maze',
    name: 'Mê Cung',
    subtitle: 'Tìm lối ra',
    tagline: 'Ngõ ngách dài · fog · khám phá tự do — game mê cung độc lập',
    mapMode: 'classic_maze',
    estimatedMin: 12,
    oracleAvailable: false,
    playable: true,
    posterAccent: 'maze',
    acts: [
      { id: 'a1', title: 'Vào hầm', durationSec: 120, summary: 'Tối — chỉ thấy vài bước phía trước' },
      { id: 'a2', title: 'Ngõ ngách', durationSec: 480, summary: 'Đi ngang dọc · nhớ đường đã qua' },
      { id: 'a3', title: 'Bờ kia', durationSec: 180, summary: 'Tiếng nước xa — tìm vùng sáng xanh' },
    ],
    winLine: 'Ánh sáng lạnh từ khe hở — có lẽ đó là phía bên kia.',
    failThemes: ['mine', 'soldier', 'decoy_path'],
  },
  'b1-1': {
    id: 'b1-1',
    name: 'Nhánh Ba',
    subtitle: 'Lan chỉ một lần',
    tagline: 'Mê cung đổi mỗi lần chơi — nhớ dấu phấn, không nhớ đường',
    mapMode: 'random_skeleton',
    skeletonId: 'skeleton-fork-three',
    estimatedMin: 12,
    oracleAvailable: true,
    playable: true,
    posterAccent: 'fork',
    acts: [
      { id: 'a1', title: 'Cửa lớn là bẫy', durationSec: 90, summary: 'Ngã ba đầu — đừng cửa lớn, nhánh ||| mới sống' },
      { id: 'a2', title: 'Nhờ Lan', durationSec: 180, summary: 'Oracle một lần · dấu phấn ba vạch' },
      { id: 'a3', title: 'Cửa ba số', durationSec: 180, summary: 'Mảnh mật mã · gõ sai = lính' },
      { id: 'a4', title: 'Chạy mưa', durationSec: 120, summary: 'Hành lang yếu · bò mới sống' },
    ],
    winLine: 'Minh kéo Lan qua hatch — phía sau, hầm giả sập như chưa từng tồn tại.',
    failThemes: ['artillery', 'mine', 'soldier', 'collapse'],
  },
  'b1-2': {
    id: 'b1-2',
    name: 'Mưa Sập',
    subtitle: 'Bản đồ nhớ trong đầu',
    tagline: 'Cùng một mê cung — lần này đất yếu, không có thời gian do dự',
    mapMode: 'fixed',
    mapFile: 'b1-2.json',
    estimatedMin: 14,
    oracleAvailable: true,
    requiresBattleId: 'b1-1',
    playable: true,
    posterAccent: 'rain',
    acts: [
      { id: 'a1', title: 'Quay lại nhánh cũ', durationSec: 120, summary: 'Layout cố định — thử không Lan' },
      { id: 'a2', title: 'Mưa thấm', durationSec: 240, summary: 'Timer đất yếu · tile UNSTABLE' },
      { id: 'a3', title: 'Chìa đồng', durationSec: 180, summary: 'Backtrack có áp lực' },
      { id: 'a4', title: 'Thoát trước sập', durationSec: 120, summary: 'Noise = sập cục bộ' },
    ],
    winLine: 'Nước rỉ từ trần — nhưng hai người đã ở phía bên kia của cánh cửa.',
    failThemes: ['collapse', 'soldier', 'mine'],
  },
  'b1-3': {
    id: 'b1-3',
    name: 'Hầm Giả',
    subtitle: 'Đừng tin ai hết',
    tagline: 'Lan sợ hãi chỉ nhầm — chỉ dấu vết trên tường là thật',
    mapMode: 'fixed',
    mapFile: 'b1-3.json',
    estimatedMin: 15,
    oracleAvailable: true,
    requiresBattleId: 'b1-2',
    playable: true,
    posterAccent: 'fake',
    acts: [
      { id: 'a1', title: 'Lan run', durationSec: 90, summary: 'NPC la đi trái — phấn chỉ phải' },
      { id: 'a2', title: 'Hầm giả sâu', durationSec: 240, summary: 'Dead end có quân đợi sẵn' },
      { id: 'a3', title: 'Mìn vòng', durationSec: 180, summary: 'Phải đi đúng thứ tự đinh' },
      { id: 'a4', title: 'Lối sống duy nhất', durationSec: 150, summary: 'Phục kích 1 lần hoặc lẻn' },
    ],
    winLine: 'Lan khóc nhẹ: “Em tưởng đường kia… may anh nhìn tường.”',
    failThemes: ['soldier', 'mine', 'artillery', 'decoy_path'],
  },
};

export const PATH_MARKING_LEGEND: Record<
  PathMarkingId,
  { label: string; meaning: string; decoy?: boolean }
> = {
  chalk_3: { label: '||| phấn', meaning: 'Nhánh sống (du kích)' },
  chalk_2: { label: '|| phấn', meaning: 'Nhánh mồi — thường dẫn tới pháo', decoy: true },
  nail_slash: { label: 'đinh ↙', meaning: 'Rẽ theo hướng đinh xiên' },
  leaf_tri: { label: 'lá △', meaning: 'Gần cửa / hatch' },
  wood_rot: { label: 'gỗ mốc', meaning: 'Đất yếu hoặc mìn — đừi bước', decoy: false },
  scratch_low: { label: 'vết thấp', meaning: 'Trần thấp — phải bò' },
};

export function getBattle(id: string): BattleDefinition | undefined {
  return BATTLES[id as BattleId];
}

export function getNextBattleId(current: string): BattleId | null {
  const idx = BATTLE_MISSIONS.indexOf(current as BattleId);
  if (idx < 0 || idx >= BATTLE_MISSIONS.length - 1) return null;
  return BATTLE_MISSIONS[idx + 1];
}

export function isBattleUnlocked(battleId: BattleId, completed: Set<string>): boolean {
  const b = BATTLES[battleId];
  if (!b.requiresBattleId) return true;
  return completed.has(b.requiresBattleId);
}
