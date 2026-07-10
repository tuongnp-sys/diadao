import type { AlertLevel } from '../types';

export type TensionPhase = 'calm' | 'rising' | 'hot' | 'desperate';

export interface TensionSnapshot {
  phase: TensionPhase;
  patrolSpeedMul: number;
  digNoiseMul: number;
  timerUrgent: boolean;
  tip?: string;
  screenPulse: number; // 0..1 for vignette / camera feel
}

/**
 * Keeps missions from feeling flat: tension rises with time, progress, and noise —
 * easy early teach, hard late finish (Hotline-style pressure without unfair open).
 */
export class TensionDirector {
  private elapsed = 0;
  private lastTipAt = -999;
  private tipQueue: string[] = [
    'Shift: đổi tư thế · E: đào khi đứng gần ô nâu',
    'Hành lang tối hơn = hẹp — phải cúi/bò',
    'Thanh ồn đỏ = địch nghe thấy. Bò êm hơn chạy',
  ];

  update(deltaMs: number, digsDone: number, alert: AlertLevel, timeLeft?: number): TensionSnapshot {
    this.elapsed += deltaMs / 1000;

    let phase: TensionPhase = 'calm';
    if (this.elapsed > 25 || digsDone >= 1) phase = 'rising';
    if (this.elapsed > 55 || digsDone >= 2 || alert === 'investigate') phase = 'hot';
    if ((timeLeft !== undefined && timeLeft < 35) || digsDone >= 2 || alert === 'alert') {
      phase = 'desperate';
    }

    const patrolSpeedMul =
      phase === 'calm' ? 0.85 : phase === 'rising' ? 1.05 : phase === 'hot' ? 1.25 : 1.45;
    const digNoiseMul = phase === 'desperate' ? 1.35 : phase === 'hot' ? 1.15 : 1;
    const timerUrgent = timeLeft !== undefined && timeLeft < 40;

    let tip: string | undefined;
    if (this.tipQueue.length && this.elapsed - this.lastTipAt > 9 && phase !== 'desperate') {
      tip = this.tipQueue.shift();
      this.lastTipAt = this.elapsed;
    } else if (phase === 'desperate' && this.elapsed - this.lastTipAt > 12) {
      tip = timerUrgent
        ? 'Bình minh gần kề — đào nhanh, bò êm!'
        : 'Áp lực tăng — tránh mặt đất, giữ tiếng ồn thấp';
      this.lastTipAt = this.elapsed;
    }

    const screenPulse =
      alert === 'alert' ? 0.9 : alert === 'investigate' ? 0.55 : phase === 'desperate' ? 0.4 : 0.15;

    return { phase, patrolSpeedMul, digNoiseMul, timerUrgent, tip, screenPulse };
  }

  onDig(countAfter: number): string | undefined {
    if (countAfter === 1) return 'Một đoạn xong — còn phải giữ im lặng!';
    if (countAfter === 2) return 'Địch bắt đầu chú ý… đừng chạy!';
    if (countAfter === 3) return 'Đủ 3 đoạn — bình minh sắp tới!';
    return undefined;
  }
}
