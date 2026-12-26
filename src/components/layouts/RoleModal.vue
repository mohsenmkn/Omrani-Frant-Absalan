<template>
  <Dialog :visible="isOpen" modal dir="rtl" :header="roleToEdit ? 'ویرایش نقش' : 'ایجاد نقش'" :style="{ width: 'min(640px, 95vw)' }" @update:visible="value => !value && emit('close')">
    <form class="space-y-4" @submit.prevent="save">
      <div class="grid gap-3 sm:grid-cols-2">
        <label class="space-y-1 text-sm">نام سیستمی<InputText v-model.trim="form.name" class="w-full" required /></label>
        <label class="space-y-1 text-sm">نام نمایشی<InputText v-model.trim="form.display_name" class="w-full" /></label>
      </div>
      <label class="block space-y-1 text-sm">دسترسی‌ها
        <MultiSelect v-model="form.permissions" :options="permissions" option-label="display_name" option-value="name" display="chip" filter class="w-full" placeholder="انتخاب دسترسی‌ها" />
      </label>
      <p v-if="error" class="text-sm text-red-600">{{ error }}</p>
      <div class="flex justify-end gap-2"><Button type="button" label="انصراف" severity="secondary" text @click="emit('close')" /><Button type="submit" label="ذخیره" /></div>
    </form>
  </Dialog>
</template>
<script setup>
import { reactive, ref, watch } from 'vue'
const props = defineProps({ isOpen: Boolean, roleToEdit: { type: Object, default: null }, permissions: { type: Array, default: () => [] } })
const emit = defineEmits(['close', 'save'])
const form = reactive({ name: '', display_name: '', permissions: [] })
const error = ref('')
watch(() => [props.isOpen, props.roleToEdit], () => {
  form.name = props.roleToEdit?.name || ''
  form.display_name = props.roleToEdit?.display_name || ''
  form.permissions = (props.roleToEdit?.permissions || []).map(item => typeof item === 'string' ? item : item.name)
  error.value = ''
}, { immediate: true })
function save() {
  if (!form.name) { error.value = 'نام سیستمی نقش الزامی است.'; return }
  emit('save', { ...form, id: props.roleToEdit?.id })
}
</script>
