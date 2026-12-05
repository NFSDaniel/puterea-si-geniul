import type { SceneModule } from '../engine/Scene';
import { scene as s01 } from './act1/s01-curent';
import { scene as s02 } from './act1/s02-tema';
import { scene as s03 } from './act1/s03-solia';
import { scene as s04 } from './act1/s04-ospatul';
import { scene as s05 } from './act1/s05-caracterizare';
import { scene as s06 } from './act2/s06-curent';
import { scene as s07 } from './act2/s07-tema';
import { scene as s08 } from './act2/s08-chemari';
import { scene as s09 } from './act2/s09-zbor';
import { scene as s10 } from './act2/s10-hyperion';

/** Ordered: index 0..4 = Act I, 5..9 = Act II. */
export const SCENES: SceneModule[] = [s01, s02, s03, s04, s05, s06, s07, s08, s09, s10];
