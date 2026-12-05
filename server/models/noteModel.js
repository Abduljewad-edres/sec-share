import mongoose from 'mongoose';

const noteSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      default: 'Untitled',
    },
    content: {
      type: String,
      default: '',
    },
    updated_at: {
      type: Date,
      default: Date.now,
    },
    created_at: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: false,
  }
);

export const Note = mongoose.models.Note || mongoose.model('Note', noteSchema);

export const getNotesByUser = async (userId) => {
  if (!userId) return [];
  const notes = await Note.find({ user_id: userId }).sort({ updated_at: -1 });
  return notes.map((n) => ({
    id: n._id.toString(),
    _id: n._id.toString(),
    title: n.title,
    content: n.content,
    updated_at: n.updated_at,
    created_at: n.created_at,
  }));
};

export const getNoteById = async (id, userId) => {
  if (!id || !mongoose.Types.ObjectId.isValid(id)) return null;
  const note = await Note.findOne({ _id: id, user_id: userId });
  if (!note) return null;
  return {
    id: note._id.toString(),
    _id: note._id.toString(),
    user_id: note.user_id.toString(),
    title: note.title,
    content: note.content,
    updated_at: note.updated_at,
    created_at: note.created_at,
  };
};

export const createNote = async (userId, title, content) => {
  const now = new Date();
  const note = await Note.create({
    user_id: userId,
    title: title || 'Untitled',
    content: content || '',
    updated_at: now,
    created_at: now,
  });
  return note._id.toString();
};

export const updateNote = async (id, userId, title, content) => {
  if (!id || !mongoose.Types.ObjectId.isValid(id)) return;
  await Note.updateOne(
    { _id: id, user_id: userId },
    {
      $set: {
        title: title || 'Untitled',
        content: content || '',
        updated_at: new Date(),
      },
    }
  );
};

export const deleteNote = async (id, userId) => {
  if (!id || !mongoose.Types.ObjectId.isValid(id)) return;
  await Note.deleteOne({ _id: id, user_id: userId });
};
