// models/User.js
const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true, required: true },
  password: { type: String, required: true },
  balance: { type: Number, default: 0 },
  referralCode: { type: String, unique: true },
  referredBy: { type: String }, // Code of the person who invited them
  activePlan: { type: mongoose.Schema.Types.ObjectId, ref: 'Plan' },
  lastTaskClaimed: { type: Date, default: null },
  isAdmin: { type: Boolean, default: false }
});

module.exports = mongoose.model('User', UserSchema);

// models/Transaction.js (For Deposits/Withdrawals)
const TransactionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  amount: Number,
  type: { type: String, enum: ['deposit', 'withdrawal'] },
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  proofImage: String, // URL to screenshot
  method: String, // UPI, Bank, or Crypto
  createdAt: { type: Date, default: Date.now }
});
// routes/user.js
router.post('/claim-task', authMiddleware, async (req, res) => {
  const user = await User.findById(req.user.id);
  const today = new Date().setHours(0, 0, 0, 0);

  if (user.lastTaskClaimed && user.lastTaskClaimed >= today) {
    return res.status(400).json({ msg: "Task already completed for today" });
  }

  if (!user.activePlan) return res.status(400).json({ msg: "No active plan" });

  // Assume Plan has a 'dailyEarning' field
  const plan = await Plan.findById(user.activePlan);
  user.balance += plan.dailyEarning;
  user.lastTaskClaimed = new Date();
  
  await user.save();
  res.json({ msg: `Successfully earned ₹${plan.dailyEarning}`, newBalance: user.balance });
});
// src/components/Dashboard.js
import React from 'react';

const Dashboard = ({ user }) => {
  return (
    <div className="min-h-screen bg-[#0f172a] text-white p-4 pb-24">
      {/* Top Card */}
      <div className="bg-gradient-to-br from-blue-600 to-cyan-500 rounded-3xl p-6 shadow-xl mb-6">
        <p className="text-blue-100 text-sm">Total Balance</p>
        <h1 className="text-4xl font-bold mt-1">₹{user.balance.toFixed(2)}</h1>
        <div className="flex gap-4 mt-6">
          <button className="flex-1 bg-white/20 backdrop-blur-md py-2 rounded-xl font-medium">Deposit</button>
          <button className="flex-1 bg-white text-blue-600 py-2 rounded-xl font-bold">Withdraw</button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-4 mb-8">
        <div className="bg-slate-800 p-4 rounded-2xl border border-slate-700">
          <p className="text-slate-400 text-xs">Active Plan</p>
          <p className="text-lg font-semibold">{user.planName || 'None'}</p>
        </div>
        <div className="bg-slate-800 p-4 rounded-2xl border border-slate-700">
          <p className="text-slate-400 text-xs">Referral Earned</p>
          <p className="text-lg font-semibold text-green-400">₹{user.refEarnings}</p>
        </div>
      </div>

      {/* Task Button */}
      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-5 text-center">
        <h3 className="text-xl font-bold mb-2">Daily Task</h3>
        <p className="text-slate-400 text-sm mb-4">Earn ₹55.00 by clicking the button below</p>
        <button className="w-full bg-gradient-to-r from-green-400 to-emerald-600 py-4 rounded-2xl font-black uppercase tracking-widest shadow-lg shadow-emerald-500/20 active:scale-95 transition-all">
          Claim Daily Reward
        </button>
      </div>

      {/* Referral Link */}
      <div className="mt-8 p-4 bg-slate-900 border-2 border-dashed border-slate-700 rounded-xl">
        <p className="text-xs text-slate-500 mb-2 uppercase">Your Referral Link</p>
        <div className="flex items-center justify-between">
          <code className="text-blue-400 text-sm">growthworld.com/reg?ref={user.refCode}</code>
          <button className="text-xs bg-slate-700 px-3 py-1 rounded">Copy</button>
        </div>
      </div>
    </div>
  );
};
