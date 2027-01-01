// all.js: the film's pictures, gathered from the files that draw them
import { S1 } from './shots1.js'; import { S2 } from './shots2.js'; import { S3 } from './shots3.js'; import { S4 } from './shots4.js';
export const SHOTS = { ...S1, ...S2, ...S3, ...S4 };
