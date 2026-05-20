export const emitLibraryUpdate = (io, type, payload = {}) => {
  if (!io) return;
  io.emit('library:update', { type, ...payload, at: new Date().toISOString() });
};

export const emitUserUpdate = (io, userId, type, payload = {}) => {
  if (!io || !userId) return;
  io.to(`user:${userId}`).emit('user:update', { type, ...payload, at: new Date().toISOString() });
};

export const emitActivity = (io, activity) => {
  if (!io) return;
  io.emit('activity:new', { ...activity, at: new Date().toISOString() });
};
