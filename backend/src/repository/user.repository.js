import UserModel from '../schema/user.schema.js';
import crudRepository from './crud.repository.js';

const userRepository = {
  ...crudRepository(UserModel),

  getAll: () => UserModel.find().select('-password'),

  getUserByEmail: (email) => UserModel.findOne({ email }),

  getUserByUsername: (username) =>
    UserModel.findOne({ username }).select('-password')
};

export default userRepository;
