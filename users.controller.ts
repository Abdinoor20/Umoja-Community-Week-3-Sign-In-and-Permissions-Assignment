import { Controller, Get, Param } from '@nestjs/common';
import { UsersService } from './users.service';
import { ParseObjectIdPipe } from '../common/pipes/parse-object-id.pipe';

@Controller('api/users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // Protected by the global JwtAuthGuard.
  @Get(':id')
  findOne(@Param('id', ParseObjectIdPipe) id: string) {
    return this.usersService.findOne(id);
  }
}
