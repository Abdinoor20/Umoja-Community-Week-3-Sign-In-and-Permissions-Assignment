import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type CommunityDocument = HydratedDocument<Community>;

@Schema({ timestamps: true, versionKey: false })
export class Community {
  @Prop({ required: true, trim: true, maxlength: 120 }) name: string;
  @Prop({ required: true, trim: true, maxlength: 2000, default: '' }) description: string;
  @Prop({ required: true, trim: true, maxlength: 80, default: 'general' }) type: string;
  @Prop({ required: true, unique: true, lowercase: true, trim: true }) slug: string;
  @Prop({ type: Types.ObjectId, ref: 'User', required: true }) createdBy: Types.ObjectId;
}
export const CommunitySchema = SchemaFactory.createForClass(Community);
CommunitySchema.index({ name: 'text', description: 'text', type: 'text' });
