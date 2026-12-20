import mongoose, { Schema, type Model } from 'mongoose';

interface ActionExecutionRecord {
  userId: mongoose.Types.ObjectId;
  taskId: mongoose.Types.ObjectId;
  stepIndex: number;
  planHash: string;
  action: string;
  status: 'running' | 'completed' | 'failed' | 'blocked';
  result?: { kind: 'note' | 'web_search' | 'unsupported'; noteId?: string; url?: string; message: string };
  createdAt?: Date;
  updatedAt?: Date;
}
const schema = new Schema<ActionExecutionRecord>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  taskId: { type: Schema.Types.ObjectId, ref: 'TaskPlan', required: true },
  stepIndex: { type: Number, required: true, min: 0, max: 7 },
  planHash: { type: String, required: true, immutable: true },
  action: { type: String, required: true, enum: ['open_app', 'send_message', 'set_alarm', 'search_web', 'create_note', 'ask_user'] },
  status: { type: String, required: true, enum: ['running', 'completed', 'failed', 'blocked'] },
  result: {
    kind: { type: String, enum: ['note', 'web_search', 'unsupported'] },
    noteId: String,
    url: String,
    message: { type: String, maxlength: 300 },
  },
}, { timestamps: true });
schema.index({ userId: 1, taskId: 1, stepIndex: 1 }, { unique: true });
schema.index({ userId: 1, createdAt: -1 });
export const ActionExecution = (mongoose.models.ActionExecution as Model<ActionExecutionRecord> | undefined) ?? mongoose.model<ActionExecutionRecord>('ActionExecution', schema);
