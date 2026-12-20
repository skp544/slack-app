import { createMessageService } from '../services/message.service.js';
import {
  NEW_MESSAGE_EVENT,
  NEW_MESSAGE_RECEIVED_EVENT
} from '../utils/common/event-constants.js';

export default function messageHandlers(io, socket) {
  async function createMessageHandler(data, cb) {
    console.log(data, typeof data);

    const messageResponse = await createMessageService(data);

    socket.broadcast.emit(NEW_MESSAGE_RECEIVED_EVENT, messageResponse);

    cb({
      success: true,
      message: 'successfully created message',
      data: messageResponse
    });
  }

  socket.on(NEW_MESSAGE_EVENT, createMessageHandler);
}
