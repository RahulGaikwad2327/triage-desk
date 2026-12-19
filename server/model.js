import mongoose from 'mongoose';

export const STATUSES = ['Open', 'In progress', 'Resolved'];
export const PRIORITIES = ['Low', 'Medium', 'High'];

const issueSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, minlength: 3, maxlength: 100 },
  description: { type: String, required: true, trim: true, minlength: 3, maxlength: 1000 },
  status: { type: String, enum: STATUSES, default: 'Open' },
  priority: { type: String, enum: PRIORITIES, default: 'Medium' },
}, {
  timestamps: true,
  versionKey: false,
  bufferCommands: false,
  toJSON: {
    transform(_doc, { _id, ...rest }) {
      return { id: String(_id), ...rest };
    },
  },
});
issueSchema.index({ createdAt: -1, _id: -1 });

export const Issue = mongoose.model('Issue', issueSchema);

