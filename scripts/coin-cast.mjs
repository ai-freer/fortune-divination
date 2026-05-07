#!/usr/bin/env node

import { randomHexagramCast } from '../packages/coin/src/coin-cast.mjs';

const cast = randomHexagramCast();
process.stdout.write(JSON.stringify(cast, null, 2) + '\n');
