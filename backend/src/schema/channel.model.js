import mongoose from 'mongoose';

const channelSchema = new mongoose.Schema(
  {
    name: {
      required: [true, 'Channel Name is required'],
      type: String
    },
    workspaceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Workspace',
      required: [true, 'Workspace Id is required']
    }
  },
  { timestamps: true }
);

const ChannelModel = mongoose.model('Channel', channelSchema);

export default ChannelModel;
