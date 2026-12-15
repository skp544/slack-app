import mongoose from 'mongoose';

const workspaceSchema = new mongoose.Schema(
  {
    name: {
      required: [true, 'Workspace Name is required'],
      type: String,
      unique: [true, 'Workspace name should be unique']
    },

    description: {
      type: String
    },

    members: [
      {
        memberId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User'
        },
        role: {
          type: String,
          enum: ['admin', 'member'],
          default: 'member'
        }
      }
    ],
    joinCode: {
      type: String,
      required: [true, 'Join code is required'],
      unique: true,
      uppercase: true
    },
    channels: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Channel'
      }
    ]
  },
  { timestamps: true }
);

const WorkspaceModel = mongoose.model('Workspace', workspaceSchema);

export default WorkspaceModel;
