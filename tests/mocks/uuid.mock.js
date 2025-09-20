// Mock for uuid package to work with Jest
const { v4: uuidv4, v5: uuidv5, v3: uuidv3, v1: uuidv1 } = require('uuid');

module.exports = {
  v4: uuidv4,
  v5: uuidv5,
  v3: uuidv3,
  v1: uuidv1,
  default: uuidv4
};