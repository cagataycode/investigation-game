import { audio } from './audio.js'
const sound = audio(DATA)
sound.start() on first pointerdown or keydown. Safe to repeat. Call on Start too.
sound.play(name, volume = 1) for intro, paper, door, torch, clue, bell, fright, end, bus, whisper, ritual, thunder, knock, arrest
sound.stopIntro() on skip
sound.step(surface) for stone, wood or dirt
sound.mute(boolean)
sound.update(dt, { x, z, yaw, area, night, mode, danger }) each frame including title. dt in seconds. yaw radians increasing toward -X from -Z. area station/town/village. night and danger 0..1. mode title/intro/play/ritual/end/pause/menu.
Call sound.play('intro') once at the start of the 22 second scene. Subtitle seconds follow.
0.2–2.05   Sit tight a minute, Ward.
2.55–4.8   Half the station’s down with the flu.
5.3–9.55   I’m due at the inquest in York, so you’re alone till Monday.
10.5–16.25 Now, three shops on Market Street have rung about a smell in the yard they share.
17–19.35   Find out which building it’s coming from.
19.9–21.45 Start with the grocer.

Sound generated the original chamber strings (lament), sergeant (ward), thunder (storm), bell (toll), pub (taproom) and mill (wheel). Remaining recordings come from Sisli Köy. OpenAI Sound generated soil1–3 and stone1–3. ElevenLabs generated the other reused effects.
