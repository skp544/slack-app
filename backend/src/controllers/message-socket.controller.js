import { assertChannelAccessService } from '../services/channel.service.js';
import { createMessageService } from '../services/message.service.js';
import {
  NEW_MESSAGE_EVENT,
  NEW_MESSAGE_RECEIVED_EVENT
} from '../utils/common/event-constants.js';

export default function messageHandlers(io, socket) {
  async function createMessageHandler(data, cb) {
    try {
      const { channelId, body, image } = data ?? {};

      const channel = await assertChannelAccessService(
        channelId,
        socket.userId
      );

      // senderId comes from the authenticated socket and workspaceId from
      // the channel itself, so neither can be spoofed by the client
      const messageResponse = await createMessageService({
        body,
        image,
        channelId,
        senderId: socket.userId,
        workspaceId: channel.workspaceId._id
      });

      io.to(channelId).emit(NEW_MESSAGE_RECEIVED_EVENT, messageResponse);

      cb?.({
        success: true,
        message: 'successfully created message',
        data: messageResponse
      });
    } catch (err) {
      console.log('Error in create message handler: ', err);

      cb?.({
        success: false,
        message: err.message || 'Could not create the message'
      });
    }
  }

  socket.on(NEW_MESSAGE_EVENT, createMessageHandler);
}
