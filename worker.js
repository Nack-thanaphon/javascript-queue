// worker.js
const { Worker } = require('bullmq');

// Redis connection configuration
const redisConnection = {
    host: 'redis', // 'redis' is the service name from docker-compose
    port: 6380,
};

// Worker that processes jobs
const myWorker = new Worker('my-test-queue', async job => {
    console.log(`Processing job ${job.id} from worker.`);
    const { shouldSucceed } = job.data;
    
    // Simulate a successful or failed job
    if (shouldSucceed) {
        console.log(`Job ${job.id} completed successfully.`);
        return { result: 'Job success' };
    } else {
        console.log(`Job ${job.id} failed.`);
        throw new Error('This job was designed to fail.');
    }
}, { connection: redisConnection });

console.log('BullMQ Worker started, waiting for jobs...');
