'use client';
import { useState } from "react";
import { runTasks } from "./taskScheduler";
import styles from "./styles.module.css";

type Job = {
    name: string,
    durationMs: number,
    fails?: boolean
}

type JobStatus = 'waiting' | 'running' | 'success' | 'failed';

// Fake work: each job only waits for its duration, so you can watch the scheduler's order.
const JOBS: Job[] = [
    { name: 'Resize images', durationMs: 3000 },
    { name: 'Send emails', durationMs: 1000 },
    { name: 'Export report', durationMs: 2000 },
    { name: 'Charge card', durationMs: 1500, fails: true },
    { name: 'Sync contacts', durationMs: 2500 },
    { name: 'Clear cache', durationMs: 500 },
    { name: 'Back up files', durationMs: 2000 },
    { name: 'Update search', durationMs: 1000 },
];

const LIMITS = [1, 2, 3, 4, 8];

const STATUS_LABELS: Record<JobStatus, string> = {
    waiting: 'Waiting',
    running: 'Running',
    success: 'Done',
    failed: 'Failed',
};

const allWaiting = (): JobStatus[] => JOBS.map(() => 'waiting');

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export default function Page() {
    const [limit, setLimit] = useState(2);
    const [statuses, setStatuses] = useState<JobStatus[]>(allWaiting);
    const [isRunning, setIsRunning] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState<string | null>(null);

    const runningCount = statuses.filter(status => status === 'running').length;

    const setStatus = (index: number, status: JobStatus) => {
        setStatuses(current => current.map((old, i) => (i === index ? status : old)));
    }

    // The scheduler knows nothing about React: each task updates its own row when it is called.
    const createTask = (job: Job, index: number) => async () => {
        setStatus(index, 'running');
        await wait(job.durationMs);

        if (job.fails) {
            setStatus(index, 'failed');
            throw new Error(`${job.name} failed`);
        }

        setStatus(index, 'success');
        return job.name;
    }

    const handleRun = async () => {
        setStatuses(allWaiting());
        setMessage('');
        setError(null);
        setIsRunning(true);
        const startedAt = performance.now();

        try {
            const results = await runTasks(JOBS.map(createTask), limit);
            const failedCount = results.filter(result => result.status === 'failed').length;
            const seconds = ((performance.now() - startedAt) / 1000).toFixed(1);
            setMessage(`Finished in ${seconds}s: ${results.length - failedCount} done, ${failedCount} failed.`);
        } catch (error: unknown) {
            setError(error instanceof Error ? error.message : 'Could not run the tasks.');
        } finally {
            setIsRunning(false);
        }
    }

    return (
        <main className={styles.scheduler}>
            <h1>Task scheduler</h1>

            <div className={styles.controls}>
                <label className={styles.limitField}>
                    Run at the same time
                    <select
                        value={limit}
                        disabled={isRunning}
                        onChange={(event) => setLimit(Number(event.target.value))}
                    >
                        {LIMITS.map(option => <option key={option} value={option}>{option}</option>)}
                    </select>
                </label>
                <button type="button" disabled={isRunning} onClick={handleRun}>
                    {isRunning ? 'Running…' : 'Run tasks'}
                </button>
            </div>

            <p>Running now: {runningCount} of {limit}</p>

            <ul className={styles.jobList}>
                {JOBS.map((job, index) => {
                    const status = statuses[index] ?? 'waiting';

                    return (
                        <li key={job.name} className={styles.job} data-status={status}>
                            <span className={styles.jobName}>{job.name}</span>
                            <span>{job.durationMs / 1000}s</span>
                            <span className={styles.status}>{STATUS_LABELS[status]}</span>
                            <span className={styles.track}>
                                <span
                                    className={styles.bar}
                                    style={{ animationDuration: `${job.durationMs}ms` }}
                                />
                            </span>
                        </li>
                    )
                })}
            </ul>

            <p role="status">{message}</p>
            {error && <p role="alert" className={styles.error}>{error}</p>}
        </main>
    );
}
