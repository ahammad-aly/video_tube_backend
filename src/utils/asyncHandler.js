const asyncHandler = (requestHandle) => {
  return (res, req, next) => {
    Promise.resolve(requestHandle(res, req, next)).catch((err) => next(err));
  };
};

export { asyncHandler };
