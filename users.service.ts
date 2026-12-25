import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from './schemas/user.schema';
import { CreateUserDto } from './dto/create-user.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,
  ) {}

  async create(dto: CreateUserDto, passwordHash: string) {
    const { bio, location, avatar, skills, password: _password, ...userData } = dto;
    const user = await this.userModel.create({
      ...userData,
      passwordHash,
      profile: { bio, location, avatar },
      skills: skills ?? [],
    });
    return this.toSafeUser(user);
  }

  async findByEmailForAuth(email: string) {
    return this.userModel.findOne({ email: email.toLowerCase() })
      .select('+passwordHash +refreshTokenHash').exec();
  }

  async findByIdForRefresh(id: string) {
    return this.userModel.findById(id).select('+refreshTokenHash').exec();
  }

  async setRefreshTokenHash(userId: string, hash: string | null) {
    await this.userModel.findByIdAndUpdate(userId, {
      $set: { refreshTokenHash: hash },
    }).exec();
  }

  async findOne(id: string) {
    const user = await this.userModel.findById(id).exec();
    if (!user) throw new NotFoundException('User not found');
    return this.toSafeUser(user);
  }

  private toSafeUser(user: any) {
    const obj = user.toObject ? user.toObject() : { ...user };
    delete obj.passwordHash;
    delete obj.refreshTokenHash;
    return obj;
  }
}
