import type { Direction, DirectionName } from '../types';
import { arcade } from './arcade';
import { doom } from './doom';
import { eternal } from './eternal';
import { gravure } from './gravure';
import { raven } from './raven';

export const directions: Record<DirectionName, Direction> = { gravure, doom, raven, eternal, arcade };
