<template>
  <Dialog
      v-model:visible="localVisible"
      :header="`گزارش پیشرفت: ${task?.title || ''}`"
      modal
      :style="{ width: 'min(760px, 95vw)' }"
      :breakpoints="{ '640px': '96vw' }"
  >
    <div v-if="localTask" class="progress-summary">
      <div><span>پیشرفت کل</span><strong>{{ Number(localTask.progress_percent || 0).toFixed(2) }}٪</strong></div>
      <div><span>انجام‌شده</span><strong>{{ formatNumber(localTask.completed_quantity || 0) }} {{ unit }}</strong></div>
      <div><span>مقدار هدف</span><strong>{{ formatNumber(localTask.target_quantity || 0) }} {{ unit }}</strong></div>
    </div>

    <form v-if="localTask && localTask.status !== 'completed'" class="progress-form" @submit.prevent="submit">
      <h3>ثبت پیشرفت جدید</h3>
      <div class="form-field">
        <label for="performed_quantity" class="required">مقدار انجام‌شده این گزارش ({{ unit }})</label>
        <InputNumber
            id="performed_quantity"
            v-model="form.quantity"
            :min="0.001"
            :max-fraction-digits="3"
            placeholder="مثلاً 100"
            class="w-full"
            :invalid="!!errors.quantity"
        />
        <small v-if="errors.quantity" class="error-text">{{ errors.quantity[0] }}</small>
      </div>
      <div class="form-field">
        <label for="progress_notes">شرح کار انجام‌شده</label>
        <Textarea id="progress_notes" v-model="form.notes" rows="3" auto-resize class="w-full" />
        <small v-if="errors.notes" class="error-text">{{ errors.notes[0] }}</small>
      </div>
      <div class="form-field">
        <label for="progress_file">پیوست مستند (اختیاری)</label>
        <input id="progress_file" type="file" @change="onFileChange" />
        <small v-if="form.file" class="helper-text">{{ form.file.name }} (حداکثر ۲۰ مگابایت)</small>
        <small v-if="errors.file" class="error-text">{{ errors.file[0] }}</small>
      </div>
      <div class="form-actions">
        <Button label="ثبت گزارش" icon="pi pi-check" type="submit" :loading="saving" />
      </div>
    </form>

    <section class="history-section">
      <div class="history-heading">
        <h3>سوابق پیشرفت</h3>
        <Button icon="pi pi-refresh" text rounded :loading="loading" aria-label="بارگذاری مجدد" @click="loadEntries" />
      </div>
      <div v-if="loading" class="empty-history">در حال دریافت گزارش‌ها…</div>
      <div v-else-if="!entries.length" class="empty-history">هنوز گزارشی برای این تسک ثبت نشده است.</div>
      <article v-for="entry in entries" :key="entry.id" class="history-entry">
        <div class="entry-heading">
          <strong>+{{ formatNumber(entry.quantity) }} {{ unit }}</strong>
          <Tag :value="`${Number(entry.progress_percent).toFixed(2)}٪ کل`" severity="info" />
        </div>
        <div class="entry-meta">
          {{ entry.creator?.name || 'کاربر' }} · {{ formatDate(entry.reported_at) }}
          · مجموع {{ formatNumber(entry.cumulative_quantity) }} {{ unit }}
        </div>
        <p v-if="entry.notes" class="entry-notes">{{ entry.notes }}</p>
        <div v-if="entry.documents?.length" class="entry-files">
          <Button
              v-for="document in entry.documents"
              :key="document.id"
              :label="document.file_name || document.title"
              icon="pi pi-download"
              text
              size="small"
              @click="downloadDocument(document.id)"
          />
        </div>
      </article>
    </section>
  </Dialog>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { useToast } from 'primevue/usetoast'
import { wbsService } from '@/services/wbsService'
import { documentService } from '@/services/documentService'

const props = defineProps({
  visible: { type: Boolean, default: false },
  task: { type: Object, default: null },
  wbsItemId: { type: [Number, String], required: true }
})

const emit = defineEmits(['update:visible', 'saved'])
const toast = useToast()
const localVisible = computed({
  get: () => props.visible,
  set: value => emit('update:visible', value)
})
const unit = computed(() => props.task?.wbs_item?.unit || '')
const localTask = ref(null)
const entries = ref([])
const loading = ref(false)
const saving = ref(false)
const errors = ref({})
const form = reactive({ quantity: null, notes: '', file: null })

const formatNumber = value => new Intl.NumberFormat('fa-IR', { maximumFractionDigits: 3 }).format(Number(value) || 0)
const formatDate = value => value ? new Date(value).toLocaleString('fa-IR') : '—'

const loadEntries = async () => {
  if (!props.task?.id) return
  loading.value = true
  try {
    const response = await wbsService.getTaskProgress(props.wbsItemId, props.task.id)
    entries.value = response.data.data || []
  } catch (error) {
    toast.add({ severity: 'error', summary: 'خطا', detail: 'بارگذاری سوابق پیشرفت انجام نشد.', life: 3500 })
  } finally {
    loading.value = false
  }
}

const onFileChange = event => {
  form.file = event.target.files?.[0] || null
}

const submit = async () => {
  errors.value = {}
  saving.value = true
  try {
    const response = await wbsService.addTaskProgress(props.wbsItemId, props.task.id, form)
    Object.assign(localTask.value, response.data.task || {})
    Object.assign(form, { quantity: null, notes: '', file: null })
    const fileInput = document.getElementById('progress_file')
    if (fileInput) fileInput.value = ''
    await loadEntries()
    emit('saved')
    toast.add({ severity: 'success', summary: 'ثبت شد', detail: 'گزارش پیشرفت ثبت شد.', life: 3000 })
  } catch (error) {
    errors.value = error.response?.data?.errors || {}
    if (!Object.keys(errors.value).length) {
      toast.add({ severity: 'error', summary: 'خطا', detail: error.response?.data?.message || 'ثبت گزارش انجام نشد.', life: 4000 })
    }
  } finally {
    saving.value = false
  }
}

const downloadDocument = id => documentService.download(id)

watch(() => [props.visible, props.task?.id], ([visible]) => {
  if (visible) {
    localTask.value = props.task ? { ...props.task } : null
    Object.assign(form, { quantity: null, notes: '', file: null })
    errors.value = {}
    loadEntries()
  }
})
</script>

<style scoped>
.progress-summary { display: grid; grid-template-columns: repeat(3, 1fr); gap: .75rem; margin-bottom: 1.25rem; }
.progress-summary > div { display: flex; flex-direction: column; gap: .35rem; padding: .8rem; border-radius: .65rem; background: #f8fafc; }
.progress-summary span, .entry-meta, .helper-text { color: #64748b; font-size: .82rem; }
.progress-form { display: grid; gap: .9rem; padding: 1rem; border: 1px solid #e2e8f0; border-radius: .75rem; }
h3 { margin: 0; font-size: 1rem; }
.form-field { display: grid; gap: .4rem; }
.required::after { content: ' *'; color: #dc2626; }
.error-text { color: #dc2626; }
.form-actions { display: flex; justify-content: flex-end; }
.history-section { margin-top: 1.5rem; }
.history-heading, .entry-heading { display: flex; justify-content: space-between; align-items: center; gap: .75rem; }
.history-entry { margin-top: .75rem; padding: .9rem 1rem; border: 1px solid #e2e8f0; border-radius: .65rem; }
.entry-meta { margin-top: .45rem; }
.entry-notes { margin: .6rem 0 0; white-space: pre-wrap; }
.entry-files { display: flex; flex-wrap: wrap; margin-top: .35rem; }
.empty-history { padding: 1rem 0; color: #64748b; }
@media (max-width: 640px) { .progress-summary { grid-template-columns: 1fr; } }
</style>
