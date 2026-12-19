// A keyed mutex allows you to run asynchronous tasks in a mutually exclusive way, but only for a given key. Tasks with different keys can run concurrently.
export const createKeyedMutex = () => {
  const tails = new Map<string, Promise<unknown>>();

  const run = <T>(key: string, task: () => Promise<T>): Promise<T> => {
    const previous = tails.get(key) ?? Promise.resolve();
    const result = previous.then(task);
    const tail = result.catch(() => undefined); // a failed task must not block the next one
    tails.set(key, tail);
    void tail.then(() => {
      if (tails.get(key) === tail) tails.delete(key);
    });
    return result;
  };

  return { run };
};
