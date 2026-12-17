import ChannelModel from '../schema/channel.model.js';
import crudRepository from './crud.repository.js';

const channelRepository = {
  ...crudRepository(ChannelModel),

  deleteManyChannels: (channelIds) =>
    ChannelModel.deleteMany({
      _id: {
        $in: channelIds
      }
    }),

  getChannelWithWorkspaceDetails: (channelId) =>
    ChannelModel.findById(channelId).populate('workspaceId')
};

export default channelRepository;
