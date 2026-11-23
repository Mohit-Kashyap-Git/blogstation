// Shared styling for text inputs, textareas, and selects.
export function controlClass(hasError) {
  return `w-full rounded-lg border bg-white px-3 py-2.5 text-sm placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-indigo-500 dark:bg-slate-950 ${
    hasError ? 'border-red-500' : 'border-slate-300 dark:border-slate-700'
  }`
}