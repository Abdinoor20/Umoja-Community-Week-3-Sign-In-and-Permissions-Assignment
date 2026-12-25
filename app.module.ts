import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { UsersModule } from './core/users/users.module';
import { MembershipsModule } from './core/memberships/memberships.module';
import { CommunitiesModule } from './core/communities/communities.module';
import { AuthModule } from './core/auth/auth.module';
import { JwtAuthGuard } from './core/common/guards/jwt-auth.guard';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forRoot(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/umoja-community'),
    UsersModule,
    MembershipsModule,
    CommunitiesModule,
    AuthModule,
  ],
  providers: [{ provide: APP_GUARD, useClass: JwtAuthGuard }],
})
export class AppModule {}
