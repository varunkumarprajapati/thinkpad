import createHttpError from "http-errors";
import type { Request, Response } from "express";
import type { UserService } from "./user.service.ts";
import type { UpdateUserBody } from "./user.schemas.ts";
import type { UpdateUserInput } from "./user.types.ts";

function getValidatedBody<T>(res: Response): T {
  const locals = res.locals as { validatedRequest: { body: T } };
  return locals.validatedRequest.body;
}

export class UserController {
  private readonly userService: UserService;

  constructor(userService: UserService) {
    this.userService = userService;
  }

  getUser = async (req: Request, res: Response): Promise<void> => {
    const userId = this.getUserId(req);
    const user = await this.userService.getUserById(userId);
    res.json(user);
  };

  updateUser = async (
    req: Request,
    res: Response,
  ): Promise<void> => {
    const userId = this.getUserId(req);
    const updates = getValidatedBody<UpdateUserBody>(res);
    const updateInput: UpdateUserInput = { _id: userId };

    if (updates.username !== undefined) {
      updateInput.username = updates.username;
    }
    if (updates.avatar !== undefined) {
      updateInput.avatar = updates.avatar;
    }

    await this.userService.updateUser(updateInput);
    res.json({ message: "User updated successfully" });
  };

  deleteUser = async (req: Request, res: Response): Promise<void> => {
    const userId = this.getUserId(req);
    await this.userService.deleteUser(userId);
    res.status(204).json();
  };

  private getUserId(req: Request): string {
    const userId = req.user?._id;
    if (!userId) throw createHttpError.Unauthorized("No Access Token Provided");
    return userId.toString();
  }
}
