import mongoose, { Schema, type Document } from 'mongoose';

export type InquiryStatus = 'New' | 'In Progress' | 'Contacted' | 'Completed' | 'Rejected';

export interface IContactInquiry extends Document {
  fullName: string;
  companyName: string;
  email: string;
  phone: string;
  country: string;
  inquiryType: string;
  interestedDivision: string;
  interestedProduct: string;
  subject: string;
  message: string;
  attachmentUrl?: string;
  attachmentPublicId?: string;
  attachmentName?: string;
  status: InquiryStatus;
  adminNotes: string;
  createdAt: Date;
  updatedAt: Date;
}

const ContactInquirySchema = new Schema<IContactInquiry>(
  {
    fullName: { type: String, required: true, trim: true },
    companyName: { type: String, default: '', trim: true },
    email: { type: String, required: true, lowercase: true, trim: true, index: true },
    phone: { type: String, default: '', trim: true },
    country: { type: String, default: '', trim: true },
    inquiryType: { type: String, default: 'B2B Partnership', trim: true },
    interestedDivision: { type: String, default: '', trim: true, index: true },
    interestedProduct: { type: String, default: '', trim: true },
    subject: { type: String, default: '', trim: true },
    message: { type: String, required: true },
    attachmentUrl: { type: String, default: '' },
    attachmentPublicId: { type: String, default: '' },
    attachmentName: { type: String, default: '' },
    status: {
      type: String,
      enum: ['New', 'In Progress', 'Contacted', 'Completed', 'Rejected'],
      default: 'New',
      index: true,
    },
    adminNotes: { type: String, default: '' },
  },
  { timestamps: true }
);

ContactInquirySchema.index({
  fullName: 'text',
  companyName: 'text',
  email: 'text',
  subject: 'text',
  interestedDivision: 'text',
});
ContactInquirySchema.index({ status: 1, createdAt: -1 });

export const ContactInquiry =
  mongoose.models.ContactInquiry ||
  mongoose.model<IContactInquiry>('ContactInquiry', ContactInquirySchema);
