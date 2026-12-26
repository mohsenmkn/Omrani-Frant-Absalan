<script setup>
import { ref, watch } from 'vue'
import { projectService } from '@/services/projectService'

const props = defineProps({
  visible: Boolean,
  projectId: { type: [Number, String], default: null },
})

const emit = defineEmits(['update:visible', 'saved'])

const defaultForm = () => ({
  company_id: null,
  code: '',
  name: '',
  type: null,
  location: '',
  start_date: null,
  end_date: null,
  total_budget: null,
  status: 'active',
  manager_id: null,
  description: '',
})

const form = ref(defaultForm())
const loading = ref(false)
const companies = ref([])
const managers = ref([])
const errors = ref({})
const optionsError = ref('')
const formError = ref('')

const typeOptions = [
  { label: 'مسکونی', value: 'residential' },
  { label: 'تجاری', value: 'commercial' },
  { label: 'صنعتی', value: 'industrial' },
]

const statusOptions = [
  { label: 'در حال برنامه‌ریزی', value: 'planning' },
  { label: 'فعال', value: 'active' },
  { label: 'تکمیل‌شده', value: 'completed' },
  { label: 'متوقف', value: 'on_hold' },
  { label: 'لغوشده', value: 'cancelled' },
]

async function loadDropdowns() {
  const response = await projectService.formOptions()
  const payload = response.data?.data ?? response.data ?? {}
  companies.value = (payload.companies || []).map(item => ({
    id: Number(item.id),
    name: item.name ?? item.label ?? '',
  })).filter(item => item.name)
  managers.value = (payload.managers || []).map(item => {
    const user = item.user ?? item
    return {
      id: Number(user.id ?? item.id),
      name: user.name ?? user.full_name ?? item.name ?? '',
    }
  }).filter(item => item.name)
  return payload
}

function toDateInputValue(value) {
  if (!value) return null
  // The Persian date picker expects its model in the configured `format`,
  // which is Gregorian here. Keep the API's YYYY-MM-DD value as a string so
  // the browser timezone cannot shift the calendar day.
  const match = String(value).match(/^(\d{4}-\d{2}-\d{2})/)
  return match ? match[1] : null
}

let loadRequestId = 0
watch(() => [props.visible, props.projectId], async ([visible, projectId]) => {
  const requestId = ++loadRequestId
  errors.value = {}
  optionsError.value = ''
  formError.value = ''
  if (!visible) return
  loading.value = true

  let options
  try {
    options = await loadDropdowns()
  } catch (error) {
    console.error('Project form options request failed:', error)
    optionsError.value = error.response?.data?.message || 'دریافت فهرست شرکت‌ها و کاربران ممکن نشد.'
    loading.value = false
    return
  }

  if (requestId !== loadRequestId || !props.visible) return

  if (projectId !== null && projectId !== undefined && projectId !== '') {
    try {
      const response = await projectService.get(projectId)
      if (requestId !== loadRequestId || !props.visible) return
      const body = response.data
      const p = body?.data?.data ?? body?.data ?? body?.project ?? body
      if (!p || typeof p !== 'object' || !p.id) {
        throw new Error('Project details response did not contain a project record.')
      }
      form.value = {
        ...defaultForm(),
        ...p,
        company_id: p.company_id == null ? null : Number(p.company_id),
        manager_id: p.manager_id == null ? null : Number(p.manager_id),
        total_budget: p.total_budget === null || p.total_budget === ''
          ? null
          : Number(p.total_budget),
        start_date: toDateInputValue(p.start_date),
        end_date: toDateInputValue(p.end_date),
      }
    } catch (error) {
      console.error('Project details request failed:', error)
      formError.value = error.response?.data?.message || 'اطلاعات پروژه برای ویرایش دریافت نشد.'
    }
  } else {
    form.value = defaultForm()
    const preferredCompany = companies.value.find(company => /گهر\s*ترابر|گهرترابر|gohar\s*tarabar/i.test(company.name || ''))
    form.value.company_id = preferredCompany?.id ?? null
    form.value.code = options.suggested_code || ''
  }
  if (requestId === loadRequestId) loading.value = false
})

async function submit() {
  loading.value = true
  errors.value = {} // پاک‌سازی خطاهای قبلی
  try {
    const payload = {
      ...form.value,
      total_budget: form.value.total_budget === null || form.value.total_budget === ''
        ? null
        : Number(form.value.total_budget),
      start_date: form.value.start_date || null,
      end_date: form.value.end_date || null,
    }

    if (props.projectId) {
      await projectService.update(props.projectId, payload)
    } else {
      await projectService.create(payload)
    }

    emit('saved')
  } catch (err) {
    if (err.response?.status === 422) {
      errors.value = err.response.data.errors ?? {}
    }
  } finally {
    loading.value = false
  }
}

</script>

<template>
  <Dialog
      :visible="visible"
      @update:visible="emit('update:visible', $event)"
      :header="projectId ? 'ویرایش پروژه' : 'پروژه جدید'"
      :style="{ width: '720px' }"
      modal
      dir="rtl"
  >
    <div v-if="optionsError || formError" class="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{{ optionsError || formError }}</div>
    <div class="grid grid-cols-2 gap-4">

      <div class="flex flex-col gap-1">
        <label>شرکت <span class="text-red-500">*</span></label>
        <Select
            v-model="form.company_id"
            :options="companies"
            option-label="name"
            option-value="id"
            placeholder="انتخاب شرکت"
            filter/>
        <small v-if="errors.company_id" class="text-red-500">
          {{ errors.company_id?.[0] }}
        </small>
      </div>

      <div class="flex flex-col gap-1">
        <label>مدیر پروژه</label>
        <Select
            v-model="form.manager_id"
            :options="managers"
            option-label="name"
            option-value="id"
            placeholder="انتخاب مدیر"
            filter
            show-clear
        />
      </div>

      <div class="flex flex-col gap-1">
        <label>کد پروژه <span class="text-red-500">*</span></label>
        <InputText v-model="form.code" />
        <small v-if="errors.code" class="text-red-500">{{ errors.code[0] }}</small>
      </div>

      <div class="flex flex-col gap-1">
        <label>نام پروژه <span class="text-red-500">*</span></label>
        <InputText v-model="form.name" />
        <small v-if="errors.name" class="text-red-500">
          {{ errors.name[0] }}
        </small>
      </div>

      <div class="flex flex-col gap-1">
        <label>نوع پروژه</label>
        <Select
            v-model="form.type"
            :options="typeOptions"
            option-label="label"
            option-value="value"
            placeholder="انتخاب نوع"
        />
        <small v-if="errors.type" class="text-red-500">
          {{ errors.type[0] }}
        </small>
      </div>

      <div class="flex flex-col gap-1">
        <label>وضعیت</label>
        <Select
            v-model="form.status"
            :options="statusOptions"
            option-label="label"
            option-value="value"
        />
      </div>

      <div class="flex flex-col gap-1">
        <label>تاریخ شروع</label>
        <DatePicker
            v-model="form.start_date"
            format="YYYY-MM-DD"
            display-format="jYYYY/jMM/jDD"
            show-icon
        />
      </div>

      <div class="flex flex-col gap-1">
        <label>تاریخ پایان</label>
        <DatePicker
            v-model="form.end_date"
            format="YYYY-MM-DD"
            display-format="jYYYY/jMM/jDD"
            show-icon
        />
      </div>

      <div class="flex flex-col gap-1">
        <label>بودجه کل (ریال)</label>
        <InputNumber
            v-model="form.total_budget"
            :min="0"
            :min-fraction-digits="0"
            :max-fraction-digits="2"
            :use-grouping="true"
            locale="en-US"
            mode="decimal"
            inputmode="decimal"
        />
      </div>

      <div class="flex flex-col gap-1">
        <label>محل اجرا</label>
        <InputText v-model="form.location" />
      </div>

      <div class="flex flex-col gap-1 col-span-2">
        <label>توضیحات</label>
        <Textarea v-model="form.description" rows="3" />
      </div>

    </div>

    <template #footer>
      <Button
          label="انصراف"
          severity="secondary"
          @click="emit('update:visible', false)"
      />
      <Button
          :label="projectId ? 'ذخیره تغییرات' : 'ثبت پروژه'"
          :loading="loading"
          :disabled="loading || Boolean(formError)"
          @click="submit"
      />
    </template>
  </Dialog>
</template>
