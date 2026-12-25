/* tasks.js — 任务 & 步骤管理 */
(function () {

  function getActiveTask(data) {
    return data.tasks.find(t => !t.completedAt) || null;
  }

  function addTask(data, title, steps) {
    const task = {
      id: uid(),
      title: title.trim(),
      createdAt: Date.now(),
      completedAt: null,
      steps: steps.map((s, i) => ({
        id: uid(),
        text: s.text.trim(),
        difficulty: s.difficulty || 'easy',
        optional: s.optional || false,
        completed: false,
        completedAt: null,
        order: i,
      })),
    };
    data.tasks.push(task);
    return task;
  }

  function completeStep(data, taskId, stepId) {
    const task = data.tasks.find(t => t.id === taskId);
    if (!task) return null;
    const step = task.steps.find(s => s.id === stepId);
    if (!step || step.completed) return null;
    step.completed = true;
    step.completedAt = Date.now();

    // Check if all required steps are done
    const required = task.steps.filter(s => !s.optional);
    const allDone = required.every(s => s.completed);
    if (allDone) {
      task.completedAt = Date.now();
    }

    return { step, taskCompleted: !!task.completedAt };
  }

  function clearActiveTask(data) {
    const task = getActiveTask(data);
    if (task) task.completedAt = Date.now();   // mark as abandoned (completedAt set)
  }

  function getProgress(task) {
    if (!task) return { done: 0, total: 0 };
    const required = task.steps.filter(s => !s.optional);
    const done = required.filter(s => s.completed).length;
    return { done, total: required.length };
  }

  function uid() {
    return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
  }

  window.Tasks = {
    getActiveTask,
    addTask,
    completeStep,
    clearActiveTask,
    getProgress,
  };
})();
