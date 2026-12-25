import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { CommunitiesController } from './communities.controller';
import { CommunitiesService } from './communities.service';
import { Community, CommunitySchema } from './schemas/community.schema';
import { MembershipsModule } from '../memberships/memberships.module';
import { CommunityRolesGuard } from '../common/guards/community-roles.guard';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Community.name, schema: CommunitySchema }]),
    MembershipsModule,
  ],
  controllers: [CommunitiesController],
  providers: [CommunitiesService, CommunityRolesGuard],
})
export class CommunitiesModule {}
