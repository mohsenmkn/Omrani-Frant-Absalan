<template>
  <div class="gantt-container">
    <div class="gantt-toolbar">
      <div>
        <h3 class="gantt-title">گانت چارت پروژه</h3>
        <p class="gantt-subtitle">برنامه زمان‌بندی تسک‌های WBS و میزان پیشرفت آن‌ها</p>
      </div>
      <div class="gantt-controls">
        <Select
          v-model="statusFilter"
          :options="statusOptions"
          option-label="label"
          option-value="value"
          placeholder="همه وضعیت‌ها"
          show-clear
          class="status-filter"
          @change="loadTasks"
        />
        <SelectButton v-model="zoom" :options="zoomOptions" option-label="label" option-value="value" />
        <Button icon="pi pi-refresh" text rounded :loading="loading" @click="loadTasks" />
      </div>
    </div>

    <div class="gantt-summary">
      <div><span>کل تسک‌ها</span><strong>{{ tasks.length }}</strong></div>
      <div><span>در حال انجام</span><strong class="in-progress">{{ inProgressCount }}</strong></div>
      <div><span>تکمیل شده</span><strong class="completed">{{ completedCount }}</strong></div>
      <div><span>پیشرفت میانگین</span><strong>{{ averageProgress }}٪</strong></div>
    </div>

    <div v-if="loading" class="gantt-loading"><ProgressSpinner /></div>
    <div v-else-if="!plannedTasks.length" class="gantt-empty">
      <i class="pi pi-calendar-clock"></i>
      <p>تسکی با تاریخ شروع و سررسید برای نمایش در گانت ثبت نشده است.</p>
    </div>
    <div v-else class="gantt-scroll">
      <div class="gantt-board" :style="{ minWidth: `${labelWidth + timelineWidth}px` }">
        <div class="gantt-header">
          <div class="task-header">تسک</div>
          <div class="timeline-header" :style="{ width: `${timelineWidth}px` }">
            <div
              v-for="segment in headerSegments"
              :key="segment.key"
              class="header-segment"
              :style="{ left: `${segment.left}px`, width: `${segment.width}px` }"
            >{{ segment.label }}</div>
          </div>
        </div>

        <div class="gantt-rows">
          <div v-for="task in plannedTasks" :key="task.id" class="gantt-row">
            <div class="task-cell">
              <strong>{{ task.title }}</strong>
              <span>{{ task.wbs_item?.code || '' }} {{ task.wbs_item?.name || 'بدون WBS' }}</span>
            </div>
            <div class="timeline-cell" :style="{ width: `${timelineWidth}px` }">
              <div class="timeline-grid" :style="gridStyle"></div>
              <div class="task-bar" :class="`status-${task.status}`" :style="barStyle(task)">
                <div class="task-progress" :style="{ width: `${Math.min(100, Number(task.progress_percent) || 0)}%` }"></div>
                <span>{{ task.progress_percent || 0 }}٪</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-if="unplannedTasks.length" class="unplanned-note">
      {{ unplannedTasks.length }} تسک به‌دلیل نداشتن تاریخ شروع یا سررسید در نمودار زمان‌بندی نمایش داده نشد.
    </div>
    <div class="gantt-legend">
      <span><i class="legend-dot pending"></i>در انتظار</span>
      <span><i class="legend-dot in-progress"></i>در حال انجام</span>
      <span><i class="legend-dot completed"></i>تکمیل شده</span>
      <span><i class="legend-dot blocked"></i>مسدود</span>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useToast } from 'primevue/usetoast'
import { wbsService } from '@/services/wbsService'

const props = defineProps({
  projectId: { type: [Number, String], required: true },
  project: { type: Object, default: null }
})

const toast = useToast()
const tasks = ref([])
const loading = ref(false)
const statusFilter = ref(null)
const zoom = ref('week')
const labelWidth = 280
const statusOptions = [
  { label: 'در انتظار', value: 'pending' },
  { label: 'در حال انجام', value: 'in_progress' },
  { label: 'تکمیل شده', value: 'completed' },
  { label: 'مسدود', value: 'blocked' }
]
const zoomOptions = [
  { label: 'روز', value: 'day' },
  { label: 'هفته', value: 'week' },
  { label: 'ماه', value: 'month' }
]

const parseDate = (value) => {
  if (!value) return null
  const date = new Date(`${String(value).slice(0, 10)}T00:00:00`)
  return Number.isNaN(date.getTime()) ? null : date
}
const startOfDay = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate())
const addDays = (date, days) => {
  const result = new Date(date)
  result.setDate(result.getDate() + days)
  return result
}
const dayDiff = (a, b) => Math.round((startOfDay(b) - startOfDay(a)) / 86400000)
const formatShortDate = (date) => new Intl.DateTimeFormat('fa-IR', { month: 'short', day: 'numeric' }).format(date)

const plannedTasks = computed(() => tasks.value.filter(task => parseDate(task.start_date) && parseDate(task.due_date)))
const unplannedTasks = computed(() => tasks.value.filter(task => !parseDate(task.start_date) || !parseDate(task.due_date)))
const inProgressCount = computed(() => tasks.value.filter(task => task.status === 'in_progress').length)
const completedCount = computed(() => tasks.value.filter(task => task.status === 'completed').length)
const averageProgress = computed(() => tasks.value.length
  ? Math.round(tasks.value.reduce((sum, task) => sum + (Number(task.progress_percent) || 0), 0) / tasks.value.length)
  : 0)

const rangeStart = computed(() => {
  const dates = plannedTasks.value.map(task => parseDate(task.start_date))
  const projectStart = parseDate(props.project?.start_date)
  return startOfDay(new Date(Math.min(...dates.concat(projectStart || []))))
})
const rangeEnd = computed(() => {
  const dates = plannedTasks.value.map(task => parseDate(task.due_date))
  const projectEnd = parseDate(props.project?.end_date)
  return startOfDay(new Date(Math.max(...dates.concat(projectEnd || []))))
})
const totalDays = computed(() => Math.max(1, dayDiff(rangeStart.value, rangeEnd.value) + 1))
const pixelsPerDay = computed(() => ({ day: 42, week: 18, month: 6 }[zoom.value] || 18))
const timelineWidth = computed(() => totalDays.value * pixelsPerDay.value)
const gridStyle = computed(() => ({
  backgroundSize: `${pixelsPerDay.value}px 100%`
}))

const headerSegments = computed(() => {
  const result = []
  for (let index = 0; index < totalDays.value; index += 1) {
    const date = addDays(rangeStart.value, index)
    const show = zoom.value === 'day' || date.getDate() === 1 || index === 0 || date.getDay() === 6
    if (show) result.push({
      key: date.toISOString(),
      label: formatShortDate(date),
      left: index * pixelsPerDay.value,
      width: Math.max(pixelsPerDay.value, zoom.value === 'month' ? pixelsPerDay.value * 7 : pixelsPerDay.value * (zoom.value === 'week' ? 7 : 1))
    })
  }
  return result
})

const barStyle = (task) => {
  const start = parseDate(task.start_date)
  const end = parseDate(task.due_date)
  const left = dayDiff(rangeStart.value, start) * pixelsPerDay.value
  const width = Math.max(pixelsPerDay.value, (dayDiff(start, end) + 1) * pixelsPerDay.value)
  return { left: `${left}px`, width: `${width}px` }
}

const loadTasks = async () => {
  loading.value = true
  try {
    const response = await wbsService.projectTasks(props.projectId, statusFilter.value ? { status: statusFilter.value } : {})
    tasks.value = response.data.data || []
  } catch (error) {
    toast.add({ severity: 'error', summary: 'خطا', detail: 'بارگذاری داده‌های گانت‌چارت انجام نشد', life: 3000 })
  } finally {
    loading.value = false
  }
}

onMounted(loadTasks)
</script>

<style scoped>
.gantt-container { padding: 1rem; color: #1f2937; }
.gantt-toolbar { display: flex; justify-content: space-between; align-items: center; gap: 1rem; margin-bottom: 1rem; }
.gantt-title { margin: 0; font-size: 1.25rem; }
.gantt-subtitle { margin: .25rem 0 0; color: #6b7280; font-size: .875rem; }
.gantt-controls { display: flex; align-items: center; gap: .5rem; flex-wrap: wrap; }
.status-filter { min-width: 150px; }
.gantt-summary { display: grid; grid-template-columns: repeat(4, 1fr); gap: .75rem; margin-bottom: 1rem; }
.gantt-summary > div { background: #f8fafc; border: 1px solid #e5e7eb; border-radius: .5rem; padding: .7rem 1rem; display: flex; justify-content: space-between; gap: .5rem; }
.gantt-summary span { color: #6b7280; font-size: .85rem; }
.gantt-summary strong { font-size: 1.1rem; }
.gantt-summary .in-progress { color: #2563eb; }
.gantt-summary .completed { color: #16a34a; }
.gantt-scroll { overflow-x: auto; border: 1px solid #e5e7eb; border-radius: .5rem; background: #fff; }
.gantt-board { min-height: 120px; }
.gantt-header, .gantt-row { display: flex; min-height: 58px; border-bottom: 1px solid #eef2f7; }
.gantt-header { background: #f8fafc; font-weight: 600; }
.task-header, .task-cell { width: 280px; min-width: 280px; padding: .75rem 1rem; border-left: 1px solid #e5e7eb; direction: rtl; }
.task-cell { display: flex; flex-direction: column; justify-content: center; gap: .2rem; }
.task-cell span { color: #6b7280; font-size: .75rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.timeline-header, .timeline-cell { position: relative; direction: ltr; }
.timeline-header { height: 58px; overflow: hidden; }
.header-segment { position: absolute; top: 0; height: 100%; padding: 1rem .35rem; border-left: 1px solid #e5e7eb; color: #6b7280; font-size: .72rem; white-space: nowrap; }
.timeline-cell { min-height: 58px; }
.timeline-grid { position: absolute; inset: 0; background-image: linear-gradient(to right, #eef2f7 1px, transparent 1px); }
.task-bar { position: absolute; top: 17px; height: 24px; border-radius: 999px; background: #94a3b8; overflow: hidden; box-shadow: 0 1px 2px rgb(0 0 0 / 12%); color: white; font-size: .7rem; font-weight: 600; min-width: 28px; }
.task-bar span { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; z-index: 1; text-shadow: 0 1px 2px rgb(0 0 0 / 35%); }
.task-progress { position: absolute; inset: 0 auto 0 0; background: rgb(0 0 0 / 18%); }
.status-pending { background: #f59e0b; }.status-in_progress { background: #3b82f6; }.status-completed { background: #22c55e; }.status-blocked { background: #ef4444; }
.gantt-loading, .gantt-empty { display: flex; min-height: 240px; align-items: center; justify-content: center; flex-direction: column; gap: .75rem; color: #6b7280; }
.gantt-empty i { font-size: 2.25rem; color: #94a3b8; }
.unplanned-note { margin-top: .75rem; color: #92400e; background: #fffbeb; border: 1px solid #fde68a; padding: .65rem .85rem; border-radius: .4rem; font-size: .85rem; }
.gantt-legend { display: flex; gap: 1rem; flex-wrap: wrap; margin-top: 1rem; color: #6b7280; font-size: .8rem; }
.legend-dot { display: inline-block; width: .65rem; height: .65rem; border-radius: 50%; margin-left: .35rem; }.legend-dot.pending { background: #f59e0b; }.legend-dot.in-progress { background: #3b82f6; }.legend-dot.completed { background: #22c55e; }.legend-dot.blocked { background: #ef4444; }
@media (max-width: 800px) { .gantt-toolbar { align-items: stretch; flex-direction: column; }.gantt-summary { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 480px) { .gantt-summary { grid-template-columns: 1fr; } }
</style>
