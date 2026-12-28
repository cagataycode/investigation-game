# The Drowned Bell

Yorkshire, 1936. You’re PC Ward, the only officer on duty this weekend. Three Blackmere shopkeepers have complained about a smell in their shared yard. Start with the grocer.

**Content warning** — Graphic injuries, dead bodies, blood, sudden loud sounds and flashes of light.

## Play offline

Open `outputs/The Drowned Bell.html` in desktop Google Chrome with WebGL 2 enabled. Choose **Begin investigation**. The HTML contains the whole game. If movement feels sluggish, lower **Picture quality** in **Options**.

| Action | Controls |
| --- | --- |
| Walk | W A S D, hold Shift to move faster |
| Look | Click to capture the mouse, drag or use the arrow keys |
| Talk or examine | E |
| Choose a reply | Click or use the number keys |
| Toggle torch | F |
| Follow your lead | Hold Q |
| Map and casebook | M or J |
| Wait for the next shift | T when available |
| Close or pause | Esc |
| Skip the briefing | Space or Esc |

Residents change locations as the case advances. Walking around alone won’t advance the clock.

The game saves one case automatically in browser storage. Pause before closing. Reopen the same file in the same Chrome profile and choose **Continue**. Moving the file, clearing site data or using private browsing can make the save unavailable. Starting again replaces it. After the ending, **Continue** returns you to the case before your report.

## Build from source

With Node.js 22 or newer and npm installed, run `npm ci` then `npm run build` from the project root. This creates the HTML in `outputs/`. Run `npm test` to rebuild, check case logic and play through the game offline in an installed copy of Chrome.

## Assets

The title uses the original village dusk study (`village-dusk.png`). Character models, textures and sound effects were adapted from the local *Sisli Köy* project. The prepared assets are included. Only the optional resident model generator needs that project.

See [texture sources](Malzemeler.md), [audio sources](AUDIO.md) and the [Three.js licence](THREE-LICENSE.txt).
