// Обертка для async-контроллеров, чтобы не писать try/catch в каждом маршруте.
export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};
