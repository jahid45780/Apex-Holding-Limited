import mongoose, { Schema, type Document } from 'mongoose';

export interface ITrackingSettings extends Document {
  gtmEnabled: boolean;
  gtmContainerId: string;
  ga4Enabled: boolean;
  ga4MeasurementId: string;
  preferGtmOverDirectGa4: boolean;
  ga4TrackPageViews: boolean;
  ga4TrackEvents: {
    contactFormSubmission: boolean;
    productView: boolean;
    divisionView: boolean;
    ctaClick: boolean;
    brochureDownload: boolean;
  };
  metaPixelEnabled: boolean;
  metaPixelId: string;
  metaStandardEvents: {
    pageView: boolean;
    viewContent: boolean;
    contact: boolean;
    lead: boolean;
    completeRegistration: boolean;
  };
  metaCustomEvents: { name: string; trigger: string; isEnabled: boolean }[];
  requireCookieConsent: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const TrackingSettingsSchema = new Schema<ITrackingSettings>(
  {
    gtmEnabled: { type: Boolean, default: false },
    gtmContainerId: { type: String, default: '', trim: true },
    ga4Enabled: { type: Boolean, default: false },
    ga4MeasurementId: { type: String, default: '', trim: true },
    preferGtmOverDirectGa4: { type: Boolean, default: true },
    ga4TrackPageViews: { type: Boolean, default: true },
    ga4TrackEvents: {
      contactFormSubmission: { type: Boolean, default: true },
      productView: { type: Boolean, default: true },
      divisionView: { type: Boolean, default: true },
      ctaClick: { type: Boolean, default: true },
      brochureDownload: { type: Boolean, default: true },
    },
    metaPixelEnabled: { type: Boolean, default: false },
    metaPixelId: { type: String, default: '', trim: true },
    metaStandardEvents: {
      pageView: { type: Boolean, default: true },
      viewContent: { type: Boolean, default: true },
      contact: { type: Boolean, default: true },
      lead: { type: Boolean, default: true },
      completeRegistration: { type: Boolean, default: false },
    },
    metaCustomEvents: [
      {
        name: { type: String, required: true },
        trigger: { type: String, default: '' },
        isEnabled: { type: Boolean, default: true },
      },
    ],
    requireCookieConsent: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const TrackingSettings =
  mongoose.models.TrackingSettings ||
  mongoose.model<ITrackingSettings>('TrackingSettings', TrackingSettingsSchema);
