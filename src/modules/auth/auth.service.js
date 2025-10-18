import User from './auth.model.js';

export const createUser = async (userData) => {
  return await User.create(userData);
};

export const updateUserById = async (id, updateData) => {
  return await User.findByIdAndUpdate(id, updateData, { new: true });
};

export const deleteUserById = async (id) => {
  return await User.findByIdAndDelete(id);
};

export const countUsers = async (query = {}) => {
  return await User.countDocuments(query);
};

export const findUser = async (obj, select = '') => {
  if (select === '') {
    return await User.findOne(obj);
  }
  return await User.findOne(obj).select(select);
};

export const findUserById = async (id) => {
  return await User.findById(id);
};

export const findByEmail = async (email) => {
  return await User.findOne({ email });
};
