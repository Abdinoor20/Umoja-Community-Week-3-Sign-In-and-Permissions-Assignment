import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { CommunitiesService } from './communities.service';
import { CreateCommunityDto } from './dto/create-community.dto';
import { UpdateCommunityDto } from './dto/update-community.dto';
import { ParseObjectIdPipe } from '../common/pipes/parse-object-id.pipe';
import { CurrentUser, AuthenticatedUser } from '../common/decorators/current-user.decorator';
import { CommunityRoles } from '../common/decorators/community-roles.decorator';
import { CommunityRolesGuard } from '../common/guards/community-roles.guard';

@Controller('api/communities')
export class CommunitiesController {
  constructor(private readonly communitiesService: CommunitiesService) {}

  @Get()
  findAll(@Query('search') search?: string) { return this.communitiesService.findAll(search); }

  @Get(':id')
  findOne(@Param('id', ParseObjectIdPipe) id: string) { return this.communitiesService.findOne(id); }

  @Post()
  create(
    @Body() dto: CreateCommunityDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.communitiesService.create(dto, user.userId);
  }

  // The signed-in user joins; the client does not choose a userId.
  @Post(':id/members')
  addCurrentUserAsMember(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.communitiesService.addCurrentUserAsMember(id, user.userId);
  }

  @Patch(':id')
  @CommunityRoles('admin')
  @UseGuards(CommunityRolesGuard)
  update(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: UpdateCommunityDto,
  ) {
    return this.communitiesService.update(id, dto);
  }
}
