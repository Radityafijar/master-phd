"use client";

import { FormEvent, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { Priority, TaskStatus } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { dayBefore } from "@/lib/deadline-link";
import {
  TASK_PRIORITIES,
  TASK_PRIORITY_LABELS,
  TASK_STATUSES,
  TASK_STATUS_LABELS,
} from "@/lib/task-meta";

export type TaskFormOptions = {
  milestones: Array<{ id: string; title: string; goalTitle: string }>;
  applications: Array<{ id: string; label: string }>;
  prepModules: Array<{ id: string; title: string }>;
  deadlines: Array<{
    id: string;
    title: string;
    date: string;
    past: boolean;
    programName: string | null;
  }>;
  goals?: Array<{ id: string; title: string }>;
  tasks?: Array<{ id: string; title: string }>;
};

export function TaskForm({
  options,
  defaultStatus = "TODO",
  onSuccess,
}: {
  options: TaskFormOptions;
  defaultStatus?: TaskStatus;
  onSuccess?: () => void;
}) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<TaskStatus>(defaultStatus);
  const [priority, setPriority] = useState<Priority>("P2");
  const [startDate, setStartDate] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [milestoneId, setMilestoneId] = useState("");
  const [applicationId, setApplicationId] = useState("");
  const [prepModuleId, setPrepModuleId] = useState("");
  const [deadlineId, setDeadlineId] = useState("");
  const [dependsOnId, setDependsOnId] = useState("");
  const [error, setError] = useState<string | null>(null);

  const selectedDeadline = options.deadlines.find((item) => item.id === deadlineId);
  const suggestedDue = selectedDeadline && !dueDate ? dayBefore(selectedDeadline.date) : null;
  const taskChoices = useMemo(() => options.tasks ?? [], [options.tasks]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    const response = await fetch("/api/internal/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        description: description || null,
        status,
        priority,
        startDate: startDate || null,
        dueDate: dueDate || null,
        milestoneId: milestoneId || null,
        applicationId: applicationId || null,
        prepModuleId: prepModuleId || null,
        deadlineId: deadlineId || null,
        dependsOnIds: dependsOnId ? [dependsOnId] : [],
      }),
    });
    if (!response.ok) {
      const payload = (await response.json().catch(() => null)) as { error?: string } | null;
      setError(payload?.error ?? "Gagal membuat tugas");
      return;
    }
    setTitle("");
    setDescription("");
    setStatus(defaultStatus);
    setPriority("P2");
    setStartDate("");
    setDueDate("");
    setMilestoneId("");
    setApplicationId("");
    setPrepModuleId("");
    setDeadlineId("");
    setDependsOnId("");
    router.refresh();
    onSuccess?.();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
      <h2 className="font-semibold">Buat tugas</h2>
      <label className="block text-sm">
        Judul
        <Input
          className="mt-1"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          required
        />
      </label>
      <label className="block text-sm">
        Deskripsi
        <textarea
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
        />
      </label>
      <div className="grid gap-3 md:grid-cols-4">
        <label className="block text-sm">
          Status
          <select
            aria-label="Status tugas"
            className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
            value={status}
            onChange={(event) => setStatus(event.target.value as TaskStatus)}
          >
            {TASK_STATUSES.map((item) => (
              <option key={item} value={item}>
                {TASK_STATUS_LABELS[item]}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          Prioritas
          <select
            className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
            value={priority}
            onChange={(event) => setPriority(event.target.value as Priority)}
          >
            {TASK_PRIORITIES.map((item) => (
              <option key={item} value={item}>
                {item} · {TASK_PRIORITY_LABELS[item]}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          Tanggal mulai
          <Input
            className="mt-1"
            type="date"
            value={startDate}
            onChange={(event) => setStartDate(event.target.value)}
          />
        </label>
        <label className="block text-sm">
          Jatuh tempo
          <Input
            className="mt-1"
            type="date"
            value={dueDate}
            onChange={(event) => setDueDate(event.target.value)}
          />
        </label>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <label className="block text-sm">
          Milestone
          <select
            className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
            value={milestoneId}
            onChange={(event) => setMilestoneId(event.target.value)}
          >
            <option value="">Tidak ditautkan</option>
            {options.milestones.map((item) => (
              <option key={item.id} value={item.id}>
                {item.goalTitle} · {item.title}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          Aplikasi
          <select
            className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
            value={applicationId}
            onChange={(event) => setApplicationId(event.target.value)}
          >
            <option value="">Tidak ditautkan</option>
            {options.applications.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          Modul persiapan
          <select
            className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
            value={prepModuleId}
            onChange={(event) => setPrepModuleId(event.target.value)}
          >
            <option value="">Tidak ditautkan</option>
            {options.prepModules.map((item) => (
              <option key={item.id} value={item.id}>
                {item.title}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          Deadline
          <select
            className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
            value={deadlineId}
            onChange={(event) => setDeadlineId(event.target.value)}
          >
            <option value="">Tidak ditautkan</option>
            {options.deadlines.map((item) => (
              <option
                key={item.id}
                value={item.id}
                className={item.past ? "text-slate-400" : undefined}
                style={item.past ? { color: "#94a3b8" } : undefined}
              >
                {item.title}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm md:col-span-2">
          Bergantung pada
          <select
            aria-label="Bergantung pada"
            className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
            value={dependsOnId}
            onChange={(event) => setDependsOnId(event.target.value)}
          >
            <option value="">Tidak ada</option>
            {taskChoices.map((item) => (
              <option key={item.id} value={item.id}>
                {item.title}
              </option>
            ))}
          </select>
        </label>
      </div>
      {suggestedDue ? (
        <button
          type="button"
          className="text-sm font-medium text-indigo-700 hover:underline"
          onClick={() => setDueDate(suggestedDue)}
        >
          Set due date to {suggestedDue} (day before deadline)?
        </button>
      ) : null}
      {error ? <p className="text-sm text-rose-600">{error}</p> : null}
      <Button type="submit">Simpan tugas</Button>
    </form>
  );
}
