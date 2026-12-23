// lib/staleModel.ts
import mongoose from 'mongoose';

/**
 * Call this right before a model is defined. `next dev` keeps Mongoose in
 * memory while it reloads our files, so an edited schema would never replace
 * the first one: new fields are then dropped on save without an error.
 * Production loads each model once and needs nothing.
 */
export function dropStaleModel(name: string) {
  if (process.env.NODE_ENV === 'development' && mongoose.models[name]) {
    mongoose.deleteModel(name);
  }
}
