import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import morgan from 'morgan';
import { authorize, tenantEnforcer } from './middleware/security.js';
import taskRoutes from './routes/tasks.js';

dotenv.config();

const app = express();

// Security Middleware
app.use(helmet());
app.use(cors({
    origin: '*',
    credentials: true
}));

// Rate Limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    message: 'Too many requests from this IP, please try again after 15 minutes'
});
app.use('/api', limiter);

// Built-in Middleware
app.use(express.json());
app.use(morgan('dev'));

// Database Connection
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/clientflow';
mongoose.connect(MONGO_URI)
    .then(() => console.log('✅ Connected to MongoDB'))
    .catch((err) => console.error('❌ MongoDB Connection Error:', err));

// Routes Placeholders
// app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);

// Stripe Webhook Endpoint (Critical for Payment Lifecycle)
app.post('/api/webhooks/stripe', express.raw({ type: 'application/json' }), (req, res) => {
    const sig = req.headers['stripe-signature'];
    let event;

    try {
        // In a real app: event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
        event = JSON.parse(req.body);
    } catch (err) {
        return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    // Handle the event
    switch (event.type) {
        case 'invoice.paid':
            const invoicePaid = event.data.object;
            console.log(`💰 Payment Success: Invoice ${invoicePaid.id}`);
            // TODO: Update Task Status to 'PAID' in Database
            // updateTaskStatus(invoicePaid.metadata.taskId, 'PAID');
            break;
        case 'invoice.payment_failed':
            const paymentFailed = event.data.object;
            console.log(`❌ Payment Failed: Invoice ${paymentFailed.id}`);
            // TODO: Trigger notification or update status to 'OVERDUE'
            break;
        case 'invoice.created':
            console.log('📄 Invoice Created (Draft)');
            break;
        case 'invoice.finalized':
            console.log('✉️ Invoice Sent to Client');
            break;
        default:
            console.log(`Unhandled event type ${event.type}`);
    }

    res.json({ received: true });
});

// Root Route
app.get('/', (req, res) => {
    res.json({
        message: 'ClientFlow API Node.js/Express version is running',
        stack: {
            backend: 'Node/Express/MongoDB',
            security: ['Helmet', 'CORS', 'Rate-Limit'],
            auth: 'JWT (Access + Refresh)'
        }
    });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
});
