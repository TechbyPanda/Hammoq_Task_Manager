// A task is a function: nothing happens until you call it. Calling it starts the work.
export type Task<T> = () => Promise<T>;

export type TaskResult<T> =
  | { status: "success"; value: T }
  | { status: "failed"; error: unknown };

// TODO(T1): run all the tasks, with at most `limit` running at the same time.
// The rules are in the ticket (exercise 06), and each one has a test in taskScheduler.test.ts.
// Question: why does this take functions (`Task<T>[]`) and not promises (`Promise<T>[]`)?
export async function runTasks<T>(tasks: Task<T>[], limit: number): Promise<TaskResult<T>[]> {
  if(!Number.isInteger(limit) || limit <= 0){
    throw new RangeError("limit must be a whole number, 1 or more");
  }
  
  const taskResult:TaskResult<T>[] = [];
  let nextIndex = 0;

  const cashier = async () => {
    while (nextIndex < tasks.length) {
      const index = nextIndex;
      nextIndex++;
  
      try {
        const value = await tasks[index]!();
        taskResult[index] = { status: "success", value };
      } catch (error) {
        taskResult[index] = { status: "failed", error };
      }
    }
  }

  const cashiers: Promise<void>[] = [];

  for(let i = 0; i < limit; i++){
    cashiers.push(cashier());
  }

  await Promise.all(cashiers);

  return taskResult;
}
