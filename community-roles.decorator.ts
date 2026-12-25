import { SetMetadata } from '@nestjs/common';

export const COMMUNITY_ROLES_KEY = 'communityRoles';
export type CommunityRole = 'admin' | 'member';

export const CommunityRoles = (...roles: CommunityRole[]) =>
  SetMetadata(COMMUNITY_ROLES_KEY, roles);
