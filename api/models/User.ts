import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
  userId: string;
  name: string;
  email: string;
  passwordHash?: string;
  emailVerified: boolean;
  verificationCode?: string;
  resetCode?: string;
  resetCodeExpiresAt?: Date;
  authProvider: 'email' | 'google';
  plan: 'free' | 'premium';
  subscriptionStatus: 'none' | 'active' | 'canceled' | 'past_due';
  billingCycle: 'monthly' | 'annual' | null;
  stripeCustomerId?: string;
  stripeSubscriptionId?: string;
  selectedTutorId: string;
  onboarding: Record<string, unknown>;
  preferences: Record<string, unknown>;
  referralCode: string;
  invitedCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema: Schema = new Schema(
  {
    userId: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    passwordHash: { type: String },
    emailVerified: { type: Boolean, default: false },
    verificationCode: { type: String },
    resetCode: { type: String },
    resetCodeExpiresAt: { type: Date },
    authProvider: { type: String, enum: ['email', 'google'], default: 'email' },
    plan: { type: String, enum: ['free', 'premium'], default: 'free' },
    subscriptionStatus: { type: String, enum: ['none', 'active', 'canceled', 'past_due'], default: 'none' },
    billingCycle: { type: String, enum: ['monthly', 'annual', null], default: null },
    stripeCustomerId: { type: String },
    stripeSubscriptionId: { type: String },
    selectedTutorId: { type: String, default: 'clara' },
    onboarding: { type: Schema.Types.Mixed, default: {} },
    preferences: { type: Schema.Types.Mixed, default: {} },
    referralCode: { type: String, required: true },
    invitedCount: { type: Number, default: 0 }
  },
  { timestamps: true }
);

export const User = mongoose.models.User || mongoose.model<IUser>('User', UserSchema);
