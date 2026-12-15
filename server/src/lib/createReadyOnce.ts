// Wraps a setup task (like getting the database ready) so it runs once, when first needed.
// - Everyone asking at the same time shares the one attempt.
// - Once it has worked, its answer is reused and the task never runs again.
// - If it fails, the next ask tries again, so a database that was down can come back
//   without restarting the server.
export function createReadyOnce<T>(task: () => Promise<T>) {
  let attempt: Promise<T> | null = null

  return function getReady(): Promise<T> {
    attempt ??= task().catch((error) => {
      attempt = null // let the next ask try again
      throw error
    })
    return attempt
  }
}
