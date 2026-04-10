export class InMemoryModerationState {
  private readonly recentMessagesByUser = new Map<string, number[]>();
  private readonly recentMessageContentByUser = new Map<string, Array<{content: string; timestampMs: number}>>();

  getRecentMessageTimes(userId: string): number[] {
    return this.recentMessagesByUser.get(userId) ?? [];
  }

  setRecentMessageTimes(userId: string, timestamps: number[]): void {
    this.recentMessagesByUser.set(userId, timestamps);
  }

  getRecentMessageContents(userId: string): Array<{content: string; timestampMs: number}> {
    return this.recentMessageContentByUser.get(userId) ?? [];
  }

  setRecentMessageContents(userId: string, messages: Array<{content: string; timestampMs: number}>): void {
    this.recentMessageContentByUser.set(userId, messages);
  }
}
