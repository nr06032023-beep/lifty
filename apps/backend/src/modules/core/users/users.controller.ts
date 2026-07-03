import { Body, Controller, Delete, Get, Inject, Param, Patch, Post } from "@nestjs/common";

import { CreateUserDto } from "./dto/create-user.dto.js";
import { UpdateUserDto } from "./dto/update-user.dto.js";
import { UsersService } from "./users.service.js";

@Controller("core/users")
export class UsersController {
  constructor(@Inject(UsersService) private readonly users: UsersService) {}

  @Post()
  create(@Body() input: CreateUserDto) {
    return this.users.create(input);
  }

  @Get()
  list() {
    return this.users.list();
  }

  @Get(":id")
  findById(@Param("id") id: string) {
    return this.users.findById(id);
  }

  @Patch(":id")
  update(@Param("id") id: string, @Body() input: UpdateUserDto) {
    return this.users.update(id, input);
  }

  @Delete(":id")
  remove(@Param("id") id: string) {
    return this.users.remove(id);
  }
}
