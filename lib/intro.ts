let introDone = false;
const listeners = new Set<() => void>();

export const markIntroDone = () => {
  introDone = true;
  listeners.forEach((listener) => listener());
  listeners.clear();
};

export const onIntroDone = (callback: () => void) => {
  if (introDone) {
    callback();
    return () => {};
  }
  listeners.add(callback);
  return () => {
    listeners.delete(callback);
  };
};
