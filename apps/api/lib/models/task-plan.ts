import mongoose, { Schema, type Model } from 'mongoose';

interface TaskPlanRecord {
  userId: mongoose.Types.ObjectId;
  instruction: string;
  inputMode: 'text' | 'voice';
  title: string;
  summary: string;
  steps: Array<{ title: string; description: string; action: string; target?: string; requiresConfirmation: boolean }>;
  clarificationNeeded?: string;
  status: 'pending' | 'approved' | 'cancelled' | 'expired';
  planHash: string;
  expiresAt: Date;
  decidedAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}
const stepSchema = new Schema({ title: { type: String, required: true }, description: { type: String, required: true }, action: { type: String, required: true, enum: ['open_app', 'send_message', 'set_alarm', 'search_web', 'create_note', 'ask_user'] }, target: { type: String, maxlength: 200 }, requiresConfirmation: { type: Boolean, required: true } }, { _id: false });
const schema = new Schema<TaskPlanRecord>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  instruction: { type: String, required: true, maxlength: 4000 }, inputMode: { type: String, enum: ['text', 'voice'], required: true },
  title: { type: String, required: true, maxlength: 120 }, summary: { type: String, required: true, maxlength: 600 },
  steps: { type: [stepSchema], required: true }, clarificationNeeded: { type: String, maxlength: 300 },
  status: { type: String, enum: ['pending', 'approved', 'cancelled', 'expired'], default: 'pending', required: true, index: true },
  planHash: { type: String, required: true, immutable: true }, expiresAt: { type: Date, required: true, index: true }, decidedAt: Date,
}, { timestamps: true });
schema.index({ userId: 1, createdAt: -1 });
export const TaskPlan = (mongoose.models.TaskPlan as Model<TaskPlanRecord> | undefined) ?? mongoose.model<TaskPlanRecord>('TaskPlan', schema);
