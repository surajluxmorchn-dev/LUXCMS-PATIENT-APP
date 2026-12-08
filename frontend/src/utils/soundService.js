import { Platform, Vibration } from 'react-native';

let audioPlayer = null;

export function preloadPaymentSound() {
  try {
    const ExpoAudio = require('expo-audio');
    if (ExpoAudio && typeof ExpoAudio.createAudioPlayer === 'function') {
      if (!audioPlayer) {
        audioPlayer = ExpoAudio.createAudioPlayer(require('../assets/sounds/gpay-chime.wav'));
      }
    }
  } catch (e) {
  }
}

export async function playPaymentSuccessSound() {
  try {
    if (Platform.OS === 'android' || Platform.OS === 'ios') {
      Vibration.vibrate([0, 70, 50, 90]);
    }
  } catch (e) {
  }

  try {
    const ExpoAudio = require('expo-audio');
    if (ExpoAudio && typeof ExpoAudio.createAudioPlayer === 'function') {
      if (audioPlayer) {
        try {
          await audioPlayer.seekTo(0);
          audioPlayer.play();
          return;
        } catch (seekErr) {
          audioPlayer = null;
        }
      }

      audioPlayer = ExpoAudio.createAudioPlayer(require('../assets/sounds/gpay-chime.wav'));
      audioPlayer.play();
      return;
    }
  } catch (audioErr) {
  }

  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        if (ctx.state === 'suspended') {
          await ctx.resume();
        }

        const now = ctx.currentTime;
        const playTone = (freq, startOffset, duration, gainLevel = 0.25) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now + startOffset);

          gain.gain.setValueAtTime(0.001, now + startOffset);
          gain.gain.exponentialRampToValueAtTime(gainLevel, now + startOffset + 0.01);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + duration);

          osc.connect(gain);
          gain.connect(ctx.destination);

          osc.start(now + startOffset);
          osc.stop(now + startOffset + duration);
        };

        playTone(659.25, 0.00, 0.30, 0.35);
        playTone(830.61, 0.04, 0.30, 0.40);
        playTone(987.77, 0.08, 0.35, 0.45);

        playTone(1318.51, 0.10, 1.25, 0.50);
        playTone(1661.22, 0.10, 1.20, 0.35);
        playTone(1975.53, 0.10, 1.15, 0.25);
        playTone(2637.02, 0.10, 0.90, 0.15);
      }
    } catch (e) {
    }
  }
}
