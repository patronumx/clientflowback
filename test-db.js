import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { Task } from './src/models/Task.js';

dotenv.config();

async function testConnection() {
    try {
        const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/clientflow';
        console.log(`Connecting to: ${MONGO_URI}`);

        await mongoose.connect(MONGO_URI);
        console.log('✅ Connected to MongoDB');

        // Create a dummy task
        const dummyTask = new Task({
            title: 'Initial Database Setup',
            description: 'This is an automatically generated task to initialize the database.',
            employeeId: 'Sarah Dev',
            customerId: 'Alex Client',
            status: 'DRAFT',
            price: 0,
            tenantId: 'design-studio-123',
            logs: [{ timestamp: new Date(), action: 'Database Initialized', by: 'System Admin' }]
        });

        await dummyTask.save();
        console.log('🚀 Dummy task saved! The "clientflow" database should now appear in Compass.');

        await mongoose.connection.close();
        console.log('Connection closed.');
        process.exit(0);
    } catch (err) {
        console.error('❌ Error:', err);
        process.exit(1);
    }
}

testConnection();
