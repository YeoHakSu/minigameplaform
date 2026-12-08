// Fade on the audio clock, then let the final silent buffer reach the output.
export const AUDIO_FADE_SECONDS = .045;

export function holdAudioGain(gain, now, fallback = 0) {
  if (typeof gain.cancelAndHoldAtTime === 'function') {
    gain.cancelAndHoldAtTime(now);
  } else {
    const current = gain.value;
    gain.cancelScheduledValues(now);
    gain.setValueAtTime(Number.isFinite(current) ? current : fallback, now);
  }
}

export function fadeAudioGain(gain, now, target = 0) {
  holdAudioGain(gain, now, target);
  gain.linearRampToValueAtTime(target, now + AUDIO_FADE_SECONDS);
}

export function afterAudioFade(ctx, gain, finish, schedule = setTimeout) {
  if (ctx.state !== 'running') {
    finish();
    return undefined;
  }
  fadeAudioGain(gain, ctx.currentTime);
  const latency = Math.min(.20, Math.max(0, ctx.baseLatency || 0) + Math.max(0, ctx.outputLatency || 0));
  return schedule(finish, Math.ceil((AUDIO_FADE_SECONDS + latency) * 1000) + 16);
}
