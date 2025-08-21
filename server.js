// server.js
const express = require('express');
const Queue = require('bullmq').Queue;
const { createBullBoard } = require('@bull-board/api');
const { BullMQAdapter } = require('@bull-board/api/bullMQAdapter');
const { ExpressAdapter } = require('@bull-board/express');
const { Worker } = require('bullmq');

const app = express();
app.use(express.json());

// Redis connection configuration
// Use 'redis' as the hostname, which is the service name in docker-compose
const redisConnection = {
    host: 'redis',
    port: 6379,
};

// Create the BullMQ Queue
const myQueue = new Queue('my-test-queue', { connection: redisConnection });

// Set up Bull-Board UI
const serverAdapter = new ExpressAdapter();
serverAdapter.setBasePath('/admin/queues');
createBullBoard({
    queues: [new BullMQAdapter(myQueue)],
    serverAdapter: serverAdapter,
});
app.use('/admin/queues', serverAdapter.getRouter());

// Worker that processes jobs
const myWorker = new Worker('my-test-queue', async job => {
    console.log(`Processing job ${job.id}`);
    const { shouldSucceed } = job.data;
    
    // Simulate a successful or failed job based on k6's random payload
    if (shouldSucceed) {
        console.log(`Job ${job.id} completed successfully.`);
        return { result: 'Job success' };
    } else {
        console.log(`Job ${job.id} failed.`);
        throw new Error('This job was designed to fail.');
    }
}, { connection: redisConnection });

// API endpoint to add jobs to the queue
app.post('/add-job', async (req, res) => {
    const { userId, shouldSucceed } = req.body;
    const jobName = shouldSucceed ? 'success_job' : 'fail_job';
    
    // Add the job to the queue
    const job = await myQueue.add(jobName, {
        userId,
        shouldSucceed
    });
    
    console.log(`Added job ${job.id} with name ${jobName}`);
    res.status(200).json({ status: 'Job added', jobId: job.id });
});

app.listen(3000, () => {
    console.log('Server is running on http://localhost:3000');
    console.log('Bull-Board UI is available at http://localhost:3000/admin/queues');
});
