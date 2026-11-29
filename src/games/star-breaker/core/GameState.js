
export default class GameState {
  constructor(duration = 90) {
    this.initialDuration = duration;
    this.reset();
  }

  reset() {
    this.status = "ready";

    this.elapsedTime = 0;
    this.remainingTime = this.initialDuration;

    this.score = 0;
    this.kills = 0;

    this.level = 1;
    this.experience = 0;
    this.experienceToNextLevel = 100;

    this.paused = false;
    this.gameOver = false;
  }

  start() {
    if (this.status !== "ready") return;
    this.status = "running";
  }

  update(deltaTime) {
    if (this.status !== "running" || this.paused) return;

    this.elapsedTime += deltaTime;
    this.remainingTime = Math.max(
      0,
      this.remainingTime - deltaTime
    );

    if (this.remainingTime <= 0) {
      this.end();
    }
  }

  addKill(score = 100) {
    this.kills += 1;
    this.score += Math.max(0, score);
  }

  addExperience(amount) {
    if (amount <= 0 || this.status !== "running") return false;

    this.experience += amount;

    if (this.experience >= this.experienceToNextLevel) {
      this.experience -= this.experienceToNextLevel;
      this.level += 1;

      this.experienceToNextLevel = Math.floor(
        this.experienceToNextLevel * 1.25
      );

      this.paused = true;
      return true;
    }

    return false;
  }

  resumeAfterUpgrade() {
    this.paused = false;
  }

  extendTime(seconds) {
    if (this.status !== "running" || seconds <= 0) return;

    this.remainingTime += seconds;
  }

  pause() {
    if (this.status === "running") {
      this.paused = true;
    }
  }

  resume() {
    if (this.status === "running") {
      this.paused = false;
    }
  }

  end() {
    this.status = "ended";
    this.gameOver = true;
    this.paused = false;
  }

  getResult() {
    return {
      score: this.score,
      kills: this.kills,
      level: this.level,
      elapsedTime: this.elapsedTime,
      remainingTime: this.remainingTime,
    };
  }
}
