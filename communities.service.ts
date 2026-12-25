import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import slugify from 'slugify';
import { Community, CommunityDocument } from './schemas/community.schema';
import { CreateCommunityDto } from './dto/create-community.dto';
import { UpdateCommunityDto } from './dto/update-community.dto';
import { Types } from 'mongoose';
import { MembershipsService } from '../memberships/memberships.service';

@Injectable()
export class CommunitiesService {
  constructor(
    @InjectModel(Community.name)
    private readonly communityModel: Model<CommunityDocument>,
    private readonly memberships: MembershipsService,
  ) {}

  async findAll(search?: string) {
    const filter = search?.trim() ? { $text: { $search: search.trim() } } : {};
    return this.communityModel.find(filter).sort({ createdAt: -1 }).exec();
  }

  async findOne(id: string) {
    const community = await this.communityModel.findById(id).exec();
    if (!community) throw new NotFoundException('Community not found');
    return community;
  }

  async create(dto: CreateCommunityDto, signedInUserId: string) {
    const slug = slugify(dto.name, { lower: true, strict: true, trim: true });
    const community = await this.communityModel.create({
      name: dto.name,
      description: dto.description ?? '',
      type: 'general',
      slug,
      createdBy: signedInUserId,
    });

    // The authenticated creator automatically becomes the community admin.
    await this.memberships.addMember(community._id.toString(), signedInUserId, 'admin');
    return community;
  }

  async addCurrentUserAsMember(communityId: string, signedInUserId: string) {
    const communityExists = await this.communityModel.exists({
      _id: new Types.ObjectId(communityId),
    });
    if (!communityExists) throw new NotFoundException('Community not found');
    return this.memberships.addMember(communityId, signedInUserId, 'member');
  }

  async update(id: string, dto: UpdateCommunityDto) {
    const update: Record<string, unknown> = { ...dto };
    if (dto.name) update.slug = slugify(dto.name, { lower: true, strict: true, trim: true });

    const community = await this.communityModel.findByIdAndUpdate(
      id, { $set: update }, { new: true, runValidators: true },
    ).exec();

    if (!community) throw new NotFoundException('Community not found');
    return community;
  }
}
