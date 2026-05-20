export const resolveMongoUri = async () => {
  return process.env.MONGODB_URI;
};

export const stopMemoryServer = async () => {
  // No-op for local MongoDB setup
  return null;
};
