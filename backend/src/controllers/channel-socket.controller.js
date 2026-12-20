import { assertChannelAccessService } from '../services/channel.service.js';
import { JOIN_CHANNEL } from '../utils/common/event-constants.js';
import { socketEventHandler } from '../utils/common/socket-wrappers.js';

export default function channelSocketHandlers(io, socket) {
  // Errors thrown here are reported to the client by socketEventHandler
  const joinChannelHandler = socketEventHandler(async (data, cb) => {
    const roomId = data?.channelId;

    // Only members of the channel's workspace may join its room
    await assertChannelAccessService(roomId, socket.userId);

    socket.join(roomId);

    cb?.({
      success: true,
      message: 'Successfully joined the channel',
      data: roomId
    });
  });

  socket.on(JOIN_CHANNEL, joinChannelHandler);
}
