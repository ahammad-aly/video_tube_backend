import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiErrors } from "../utils/apiErrors.js";
import { ApiRespons } from "../utils/apiRespons.js";
const healthcheck = asyncHandler(async (req, res) => {
  //TODO: build a healthcheck response that simply returns the OK status as json with a message

  const userId = req.user?._id;

  if (!userId) {
    throw new ApiErrors(401, "User doesn't exit!");
  }

  return res.status(200).json(new ApiRespons(200, {}, "Everything is good"));
});

export { healthcheck };
