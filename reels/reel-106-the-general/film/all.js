// all.js: the film's pictures, gathered from the files that draw them
import { SHOTS } from './shots.js'; import { S2 } from './shots2.js'; import { S3 } from './shots3.js';
Object.assign(SHOTS, S2, S3);
export { SHOTS };
