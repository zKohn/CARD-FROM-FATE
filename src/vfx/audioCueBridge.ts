import { sounds } from '../audio/soundSystem';
import type { ElementSuit, VfxCueName, VfxIntensity } from './types';

/** Callback de sincronia exata entre o motor de VFX Procedural e o sistema de áudio. */
export function createAudioCueHandler(
  intensity: VfxIntensity
): (cue: VfxCueName, suit: ElementSuit) => void {
  return (cue: VfxCueName, suit: ElementSuit) => {
    if (cue === 'cutInStart') {
      sounds.setSpellAudioFocus('cutin');
      sounds.playOverkillCharge();
      sounds.duckMusicForPeak(5.5, 1.8);
    } else if (cue === 'impactFrame') {
      sounds.playElementalSpellSfx(suit, 'ultimate');
      sounds.duckMusicForPeak(6.0, 0.9);
    } else if (cue === 'charge') {
      sounds.setSpellAudioFocus('cast');
    } else if (cue === 'hit') {
      const tier =
        intensity === 'supreme'
          ? 'ultimate'
          : intensity === 'high'
            ? 'heavy'
            : 'light';
      sounds.playElementalSpellSfx(suit, tier);
    } else if (cue === 'end') {
      sounds.setSpellAudioFocus('none');
    }
  };
}
