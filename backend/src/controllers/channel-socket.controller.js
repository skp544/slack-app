import { JOIN_CHANNEL } from '../utils/common/event-constants.js';

export default function channelSocketHandlers(io, socket) {
  async function joinChannelHandler(data, cb) {
    const roomId = data.channelId;

    socket.join(roomId);

    cb({
      success: true,
      message: 'Successfully joined the channel',
      data: roomId
    });
  }

  socket.on(JOIN_CHANNEL, joinChannelHandler);
}
