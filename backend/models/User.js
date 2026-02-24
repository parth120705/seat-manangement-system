const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { 
    type: String, 
    enum: ['standard', 'designated', 'admin'], 
    default: 'standard' 
  },
  batch: { 
    type: Number, 
    enum: [1, 2], 
    required: function() { return this.role === 'standard'; } 
  }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
