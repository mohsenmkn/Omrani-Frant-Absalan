<template>
  <section class="contractors-page" dir="rtl">
    <header class="page-header">
      <div><h1>مدیریت پیمانکاران</h1><p>اطلاعات پیمانکاران و حوزه‌های فعالیت آن‌ها را ثبت و مدیریت کنید.</p></div>
      <Button v-if="auth.can('contractors.create')" label="پیمانکار جدید" icon="pi pi-plus" @click="openCreate" />
    </header>
    <div class="filters">
      <Select v-model="companyId" :options="companies" option-label="name" option-value="id" placeholder="همه شرکت‌ها" show-clear class="company-filter" @change="loadContractors" />
      <InputText v-model="search" placeholder="جست‌وجوی نام، کد یا شناسه..." class="search-filter" @input="onSearchInput" />
      <Select v-model="status" :options="statusOptions" option-label="label" option-value="value" placeholder="همه وضعیت‌ها" show-clear class="status-filter" @change="page = 1; loadContractors()" />
    </div>
    <div v-if="loading" class="state-message">در حال دریافت اطلاعات...</div>
    <div v-else-if="contractors.length === 0" class="state-message">پیمانکاری برای نمایش پیدا نشد.</div>
    <div v-else class="table-wrap">
      <table><thead><tr><th>نام پیمانکار</th><th>کد</th><th>نوع</th><th>حوزه فعالیت</th><th>تعداد قرارداد</th><th>وضعیت</th><th>عملیات</th></tr></thead>
        <tbody><tr v-for="contractor in contractors" :key="contractor.id">
          <td>{{ contractor.name }}</td><td>{{ contractor.code || '—' }}</td>
          <td>{{ contractor.type_label || (contractor.type === 'legal' ? 'حقوقی' : 'حقیقی') }}</td>
          <td>{{ expertiseLabel(contractor.expertise) }}</td><td>{{ contractor.contracts_count ?? 0 }}</td>
          <td><Tag :value="contractor.status_label || statusLabel(contractor.status)" :severity="statusSeverity(contractor.status)" /></td>
          <td class="actions">
            <Button v-if="auth.can('contractors.update')" icon="pi pi-pencil" text rounded aria-label="ویرایش" @click="openEdit(contractor)" />
            <Button v-if="auth.can('contractors.delete') && !contractor.contracts_count" icon="pi pi-trash" text rounded severity="danger" aria-label="حذف" @click="confirmDelete(contractor)" />
          </td>
        </tr></tbody>
      </table>
      <Paginator v-if="total > perPage" :rows="perPage" :total-records="total" :first="(page - 1) * perPage" @page="changePage" />
    </div>
    <ContractorForm v-model:visible="formVisible" :contractor-id="editingId" :company-id="selectedCompanyId" @saved="onSaved" />
  </section>
</template>

<script setup>
import { computed, onMounted, onBeforeUnmount, ref } from 'vue'
import { useConfirm } from 'primevue/useconfirm'
import { useToast } from 'primevue/usetoast'
import { useAuthStore } from '@/stores/authold.js'
import { contractService } from '@/services/ContractService.js'
import companyService from '@/services/companyService.js'
import ContractorForm from './ContractorForm.vue'

const auth = useAuthStore()
const confirm = useConfirm()
const toast = useToast()
const companies = ref([])
const contractors = ref([])
const companyId = ref(null)
const search = ref('')
const status = ref(null)
const loading = ref(false)
const formVisible = ref(false)
const editingId = ref(null)
const page = ref(1)
const perPage = ref(15)
const total = ref(0)
let searchTimer
const statusOptions = [{ label: 'فعال', value: 'active' }, { label: 'غیرفعال', value: 'inactive' }, { label: 'تعلیق‌شده', value: 'suspended' }]
const selectedCompanyId = computed(() => companyId.value || companies.value[0]?.id || null)

async function loadCompanies() {
  try { const { data } = await companyService.getCompanies({ per_page: 100 }); companies.value = data.data || [] }
  catch { toast.add({ severity: 'error', summary: 'خطا', detail: 'دریافت فهرست شرکت‌ها انجام نشد.', life: 3500 }) }
}
async function loadContractors() {
  loading.value = true
  try {
    const params = { page: page.value, per_page: perPage.value, search: search.value || undefined, status: status.value || undefined, company_id: companyId.value || undefined }
    const { data } = await contractService.getContractors(params)
    contractors.value = data.data || []; total.value = data.meta?.total || 0
  } catch (error) { toast.add({ severity: 'error', summary: 'خطا', detail: error.response?.data?.message || 'دریافت فهرست پیمانکاران انجام نشد.', life: 3500 }) }
  finally { loading.value = false }
}
function onSearchInput() { clearTimeout(searchTimer); searchTimer = setTimeout(() => { page.value = 1; loadContractors() }, 300) }
function changePage(event) { page.value = event.page + 1; loadContractors() }
function openCreate() {
  if (!selectedCompanyId.value) { toast.add({ severity: 'warn', summary: 'انتخاب شرکت', detail: 'برای ثبت پیمانکار ابتدا یک شرکت در سامانه تعریف کنید.', life: 3500 }); return }
  editingId.value = null; formVisible.value = true
}
function openEdit(contractor) { editingId.value = contractor.id; formVisible.value = true }
function onSaved() { page.value = 1; loadContractors() }
function confirmDelete(contractor) {
  confirm.require({ header: 'حذف پیمانکار', message: `آیا از حذف پیمانکار «${contractor.name}» مطمئن هستید؟`, icon: 'pi pi-exclamation-triangle', acceptLabel: 'حذف', rejectLabel: 'انصراف', accept: async () => {
    try { await contractService.deleteContractor(contractor.id); toast.add({ severity: 'success', summary: 'موفق', detail: 'پیمانکار حذف شد.', life: 3000 }); loadContractors() }
    catch (error) { toast.add({ severity: 'error', summary: 'خطا', detail: error.response?.data?.message || 'حذف پیمانکار انجام نشد.', life: 3500 }) }
  } })
}
function expertiseLabel(value) {
  if (!Array.isArray(value) || !value.length) return '—'
  const labels = { construction: 'عمرانی', electrical: 'برقی', mechanical: 'مکانیکی', facilities: 'تأسیسات', software: 'نرم‌افزار', consulting: 'مشاوره', training: 'آموزش', supply: 'تأمین' }
  return value.map((item) => labels[item] || item).join('، ')
}
function statusLabel(value) { return statusOptions.find((item) => item.value === value)?.label || value || '—' }
function statusSeverity(value) { return value === 'active' ? 'success' : value === 'suspended' ? 'warn' : 'secondary' }
onMounted(async () => { await loadCompanies(); await loadContractors() })
onBeforeUnmount(() => clearTimeout(searchTimer))
</script>

<style scoped>
.contractors-page { display: grid; gap: 1.25rem; color: var(--text-color); }
.page-header { display: flex; align-items: center; justify-content: space-between; gap: 1rem; }
.page-header h1 { margin: 0; font-size: 1.5rem; }.page-header p { margin: .45rem 0 0; color: var(--text-color-secondary); }
.filters { display: flex; flex-wrap: wrap; gap: .75rem; padding: 1rem; background: var(--surface-card); border: 1px solid var(--surface-border); border-radius: 12px; }
.company-filter { min-width: 220px; }.search-filter { min-width: 260px; flex: 1; }.status-filter { min-width: 170px; }
.table-wrap { overflow-x: auto; background: var(--surface-card); border: 1px solid var(--surface-border); border-radius: 12px; }table { width: 100%; border-collapse: collapse; text-align: right; }
th, td { padding: .9rem 1rem; border-bottom: 1px solid var(--surface-border); white-space: nowrap; }th { color: var(--text-color-secondary); font-weight: 600; background: var(--surface-ground); }
.actions { display: flex; gap: .25rem; }.state-message { padding: 2.5rem; text-align: center; color: var(--text-color-secondary); background: var(--surface-card); border-radius: 12px; }
@media (max-width: 640px) { .page-header { align-items: stretch; flex-direction: column; }.search-filter, .company-filter, .status-filter { width: 100%; } }
</style>
