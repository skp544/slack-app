import { createBullBoard } from '@bull-board/api';
import { BullMQAdapter } from '@bull-board/api/bullMQAdapter';
import { ExpressAdapter } from '@bull-board/express';

import mailQueue from '../queues/mail-queue.js';

export const BULL_BOARD_PATH = '/ui';

const bullServerAdapter = new ExpressAdapter();

bullServerAdapter.setBasePath(BULL_BOARD_PATH);

createBullBoard({
  queues: [new BullMQAdapter(mailQueue)],
  serverAdapter: bullServerAdapter
});

export const bullBoardRouter = bullServerAdapter.getRouter();
