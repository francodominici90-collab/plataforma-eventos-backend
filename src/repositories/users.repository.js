import * as usersDao from "../dao/users.dao.js";

export async function getByEmail(email) {
  return usersDao.getByEmail(email);
}

export async function getByEmailWithPassword(email) {
  return usersDao.getByEmailWithPassword(email);
}

export async function getByGoogleId(googleId) {
  return usersDao.getByGoogleId(googleId);
}

export async function create(userData) {
  return usersDao.create(userData);
}