let clerkSignOut: null | (() => Promise<void>) = null;

export const setClerkSignOut = (fn: () => Promise<void>) => {
  clerkSignOut = fn;
};

export const callClerkSignOut = async () => {
  if (clerkSignOut) {
    await clerkSignOut();
  }
};