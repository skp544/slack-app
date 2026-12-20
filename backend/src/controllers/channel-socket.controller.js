import { assertChannelAccessService } from '../services/channel.service.js';
import { JOIN_CHANNEL } from '../utils/common/event-constants.js';

export default function channelSocketHandlers(io, socket) {
  async function joinChannelHandler(data, cb) {
    try {
      const roomId = data?.channelId;

      // Only members of the channel's workspace may join its room
      await assertChannelAccessService(roomId, socket.userId);

      socket.join(roomId);

      cb?.({
        success: true,
        message: 'Successfully joined the channel',
        data: roomId
      });
    } catch (err) {
      console.log('Error in join channel handler: ', err);

      cb?.({
        success: false,
        message: err.message || 'Could not join the channel'
      });
    }
  }

  socket.on(JOIN_CHANNEL, joinChannelHandler);
}
