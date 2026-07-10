import type { MissionObjective } from '../types';

export class MissionSystem {
  private dugSites = new Set<string>();
  private escortStarted = false;
  private escortDone = false;
  private secretDoorOpen = false;
  private reachComplete = false;
  readonly objective: MissionObjective;

  constructor(objective: MissionObjective) {
    this.objective = objective;
  }

  get isEscort(): boolean {
    return this.objective.type === 'escort';
  }

  get isDig(): boolean {
    return this.objective.type === 'dig';
  }

  get isReach(): boolean {
    return this.objective.type === 'reach';
  }

  get isSurvive(): boolean {
    return this.objective.type === 'survive';
  }

  onDigComplete(siteId: string): void {
    this.dugSites.add(siteId);
  }

  startEscort(): void {
    this.escortStarted = true;
  }

  completeEscort(): void {
    this.escortDone = true;
  }

  openSecretDoor(): void {
    this.secretDoorOpen = true;
  }

  completeReach(): void {
    this.reachComplete = true;
  }

  get doorIsOpen(): boolean {
    return this.secretDoorOpen;
  }

  isDigged(siteId: string): boolean {
    return this.dugSites.has(siteId);
  }

  get escortActive(): boolean {
    return this.escortStarted && !this.escortDone;
  }

  get progressText(): string {
    if (this.objective.type === 'dig') {
      const primary = [...this.dugSites].filter((id) => id !== 'dig-4').length;
      return `Đã đào: ${Math.min(primary, this.objective.target)}/${this.objective.target}`;
    }
    if (this.objective.type === 'escort') {
      if (this.escortDone) return 'Mọi người đã vào hầm an toàn';
      if (this.escortStarted) return 'Đang đưa Bé Lan tới cửa hầm';
      return 'Chưa gặp Bé Lan — nhấn E';
    }
    if (this.objective.type === 'reach') {
      if (this.reachComplete) return 'Đã thoát qua cửa ngụy trang';
      if (this.secretDoorOpen) return 'Cửa đã mở — đi tới lối thoát (xanh)';
      return 'Tìm cửa ngụy trang — ký hiệu lá trên nền đất';
    }
    if (this.objective.type === 'survive') {
      return this.objective.description;
    }
    return this.objective.description;
  }

  isComplete(): boolean {
    if (this.objective.type === 'dig') {
      const primary = [...this.dugSites].filter((id) => id !== 'dig-4').length;
      return primary >= this.objective.target;
    }
    if (this.objective.type === 'escort') {
      return this.escortDone;
    }
    if (this.objective.type === 'reach') {
      return this.reachComplete;
    }
    return false;
  }
}
