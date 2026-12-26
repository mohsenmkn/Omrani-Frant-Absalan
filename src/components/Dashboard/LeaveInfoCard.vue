<template>
  <section class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
    <h2 class="mb-4 font-bold text-slate-800">مانده مرخصی</h2>
    <p v-if="loading" class="text-sm text-slate-500">در حال دریافت اطلاعات…</p>
    <p v-else class="text-3xl font-bold text-indigo-700">{{ remaining }} <span class="text-sm font-normal text-slate-500">روز</span></p>
  </section>
</template>
<script setup>
import { computed } from 'vue'
const props = defineProps({ leaveData: { type: Object, default: () => ({}) }, loading: Boolean })
const remaining = computed(() => props.leaveData?.summary?.current_remainder_days ?? props.leaveData?.summary?.total_remainder_days ?? props.leaveData?.current_remainder_days ?? '—')
</script>
