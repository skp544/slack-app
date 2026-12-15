import ChannelModel from '../schema/channel.model.js';
import crudRepository from './crud.repository.js';

const channelRepository = {
  ...crudRepository(ChannelModel)
};

export default channelRepository;
