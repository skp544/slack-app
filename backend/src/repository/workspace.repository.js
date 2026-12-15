import WorkspaceModel from '../schema/workspace.model.js';
import crudRepository from './crud.repository.js';

// Repository methods only run queries. They return null when nothing matches,
// and the service layer decides whether that is an error.
const workspaceRepository = {
  ...crudRepository(WorkspaceModel),

  getWorkspaceByName: (name) => WorkspaceModel.findOne({ name }),

  getWorkspaceByJoinCode: (joinCode) => WorkspaceModel.findOne({ joinCode }),

  getWorkspaceDetailsById: (workspaceId) =>
    WorkspaceModel.findById(workspaceId).populate('channels'),

  // Returns null if the workspace doesn't exist or the member is already in it
  addMemberToWorkspace: (workspaceId, memberId, role) =>
    WorkspaceModel.findOneAndUpdate(
      { _id: workspaceId, 'members.memberId': { $ne: memberId } },
      { $push: { members: { memberId, role } } },
      { returnDocument: 'after', runValidators: true }
    ),

  addChannelToWorkspace: (workspaceId, channelId) =>
    WorkspaceModel.findByIdAndUpdate(
      workspaceId,
      { $addToSet: { channels: channelId } },
      { returnDocument: 'after' }
    ).populate('channels'),

  fetchAllWorkspaceByMemberId: (memberId) =>
    WorkspaceModel.find({ 'members.memberId': memberId }).populate(
      'members.memberId',
      'username email avatar'
    )
};

export default workspaceRepository;
