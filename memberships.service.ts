import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Membership, MembershipDocument } from './schemas/membership.schema';

@Injectable()
export class MembershipsService {
  constructor(
    @InjectModel(Membership.name)
    private readonly membershipModel: Model<MembershipDocument>,
  ) {}

  async addMember(
    communityId: string,
    userId: string,
    role: 'admin' | 'member' = 'member',
  ) {
    return this.membershipModel.create({
      communityId: new Types.ObjectId(communityId),
      userId: new Types.ObjectId(userId),
      role,
    });
  }

  async isCommunityAdmin(communityId: string, userId: string) {
    return this.membershipModel.exists({
      communityId: new Types.ObjectId(communityId),
      userId: new Types.ObjectId(userId),
      role: 'admin',
    });
  }
}
