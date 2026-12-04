// Delivers a value to a view. A view can throw or reject after it is detached;
// that failure is isolated so other views and later work still run.
export async function deliver<T>(listener: (value: T) => unknown, value: T) {
  try {
    await listener(value);
  } catch {
    // The failing view is gone; nothing else depends on it.
  }
}
