import mongoose, { Schema, type Document } from 'mongoose';

export interface ITeamMember extends Document {
  name: string;
  designation: string;
  department: string;
  profileImage?: string;
  profilePublicId?: string;
  biography: string;
  socialLinks: {
    linkedin?: string;
    email?: string;
  };
  order: number;
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const TeamMemberSchema = new Schema<ITeamMember>(
  {
    name: { type: String, required: true, trim: true },
    designation: { type: String, required: true, trim: true },
    department: { type: String, default: 'Executive Leadership' },
    profileImage: { type: String, default: '' },
    profilePublicId: { type: String, default: '' },
    biography: { type: String, default: '' },
    socialLinks: {
      linkedin: { type: String, default: '' },
      email: { type: String, default: '' },
    },
    order: { type: Number, default: 0, index: true },
    isPublished: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export const TeamMember =
  mongoose.models.TeamMember || mongoose.model<ITeamMember>('TeamMember', TeamMemberSchema);
