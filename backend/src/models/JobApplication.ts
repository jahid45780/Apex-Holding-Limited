import mongoose, { Schema, type Document, type Types } from 'mongoose';

export interface IJobApplication extends Document {
  careerId?: Types.ObjectId | null;
  candidateName: string;
  candidateEmail: string;
  phone?: string;
  gender: 'Male' | 'Female' | 'Other';
  category: string;
  resumeUrl?: string;
  resumePublicId?: string;
  resumeOriginalName: string;
  coverNote?: string;
  status: 'new' | 'reviewing' | 'shortlisted' | 'interviewed' | 'rejected' | 'hired';
  adminNotes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const JobApplicationSchema = new Schema<IJobApplication>(
  {
    careerId: { type: Schema.Types.ObjectId, ref: 'Career', default: null, index: true },
    candidateName: { type: String, required: true, trim: true },
    candidateEmail: { type: String, required: true, lowercase: true, trim: true, index: true },
    phone: { type: String, default: '' },
    gender: { type: String, enum: ['Male', 'Female', 'Other'], default: 'Male' },
    category: { type: String, required: true, trim: true },
    resumeUrl: { type: String, default: '' },
    resumePublicId: { type: String, default: '' },
    resumeOriginalName: { type: String, required: true },
    coverNote: { type: String, default: '' },
    status: {
      type: String,
      enum: ['new', 'reviewing', 'shortlisted', 'interviewed', 'rejected', 'hired'],
      default: 'new',
      index: true,
    },
    adminNotes: { type: String, default: '' },
  },
  { timestamps: true }
);

export const JobApplication =
  mongoose.models.JobApplication ||
  mongoose.model<IJobApplication>('JobApplication', JobApplicationSchema);
