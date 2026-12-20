import mongoose, { Schema, type Model } from 'mongoose';

interface NoteRecord {
  userId: mongoose.Types.ObjectId;
  taskId: mongoose.Types.ObjectId;
  stepIndex: number;
  title: string;
  content: string;
  createdAt?: Date;
  updatedAt?: Date;
}
const schema = new Schema<NoteRecord>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  taskId: { type: Schema.Types.ObjectId, ref: 'TaskPlan', required: true },
  stepIndex: { type: Number, required: true, min: 0, max: 7 },
  title: { type: String, required: true, maxlength: 100 },
  content: { type: String, required: true, maxlength: 500 },
}, { timestamps: true });
schema.index({ userId: 1, taskId: 1, stepIndex: 1 }, { unique: true });
schema.index({ userId: 1, createdAt: -1 });
export const Note = (mongoose.models.Note as Model<NoteRecord> | undefined) ?? mongoose.model<NoteRecord>('Note', schema);
