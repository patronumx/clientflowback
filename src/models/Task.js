import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String },
    employeeId: { type: String, required: true },
    customerId: { type: String, required: true, index: true },
    status: {
        type: String,
        enum: ['DRAFT', 'ASSIGNED', 'SUBMITTED', 'REVISION_REQUESTED_INTERNAL', 'DELIVERED', 'REVISION_REQUESTED_CLIENT', 'APPROVED', 'INVOICED', 'PAID', 'CANCELLED', 'CLOSED'],
        default: 'ASSIGNED',
        index: true
    },
    price: { type: Number, default: 0 },
    tenantId: { type: String, required: true, index: true },
    dueDate: { type: Date, index: true },
    priority: { type: String, enum: ['LOW', 'MEDIUM', 'HIGH'], default: 'MEDIUM' },
    pricingType: { type: String, enum: ['FIXED', 'HOURLY'], default: 'FIXED' },
    draftUrl: { type: String },
    revisions: [{
        version: Number,
        requestedBy: String,
        reason: String,
        timestamp: { type: Date, default: Date.now },
        resubmittedAt: Date
    }],
    logs: [{
        timestamp: { type: Date, default: Date.now },
        action: String,
        by: String,
        comment: String
    }]
}, { timestamps: true });

// Compound index for frequent tenant-based status queries
taskSchema.index({ tenantId: 1, status: 1 });
taskSchema.index({ tenantId: 1, customerId: 1 });

export const Task = mongoose.model('Task', taskSchema);
