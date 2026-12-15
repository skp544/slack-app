import mongoose from 'mongoose';

const channelSchema = new mongoose.Schema(
  {
    name: {
      required: [true, 'Channel Name is required'],
      type: String
    }
  },
  { timestamps: true }
);

const ChannelModel = mongoose.model('Channel', channelSchema);

export default ChannelModel;
