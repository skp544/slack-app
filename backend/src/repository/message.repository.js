import MessageModel from '../schema/message.model.js';
import crudRepository from './crud.repository.js';

const messageRepository = {
  ...crudRepository(MessageModel),

  getPaginatedMessages: async (messageParams, page, limit) =>
    MessageModel.find(messageParams)
      .sort({
        createdAt: -1
      })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('senderId', 'username email avatar')
};

export default messageRepository;
