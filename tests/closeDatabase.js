import { afterAll } from '@jest/globals';
import { db } from '../src/prisma/db.ts';

afterAll(async () => {
    await db.close();
});

