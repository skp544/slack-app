import ChannelModel from '../schema/channel.model.js';
import crudRepository from './crud.repository.js';

const channelRepository = {
  ...crudRepository(ChannelModel),

  deleteManyChannels: (channelIds) =>
    ChannelModel.deleteMany({
      _id: {
        $in: channelIds
      }
    })
};

export default channelRepository;
