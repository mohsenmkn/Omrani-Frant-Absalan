import { createRouter, createWebHistory } from 'vue-router'
import LoginViewold from '../views/Auth/LoginViewold.vue'
import ForgotPasswordViewold from '../views/Auth/ForgotPasswordViewold.vue'

import UsersView from '@/views/User/UsersView.vue'
import DashbordLayout from '@/components/layouts/DashboardLayout.vue'
import ForbiddenPage from '@/views/ForbiddenPage.vue'

import { useAuthStore } from '@/stores/authold.js'
import RoleList from "@/views/User/RoleList.vue";

import CategoryList from "@/views/Warehouse/CategoryList.vue";
import MaterialList from "@/views/Warehouse/MaterialList.vue";

import GroupsView from "@/views/Acl/GroupsView.vue"




const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes: [
        { path: '/', redirect: '/dashboard' },

        {
            path: '/login',
            name: 'login',
            component: LoginViewold,
            meta: { requiresGuest: true },
        },
        {
            path: '/forgot-password',
            name: 'forgot-password',
            component: ForgotPasswordViewold,
            meta: { requiresGuest: true },
        },

        {
            path: '/',
            component: DashbordLayout,
            meta: { requiresAuth: true },
            children: [
                {
                    path: '/dashboard',
                    name: 'Dashboard',
                    component: () => import('@/views/Dashboard/Dashboard.vue'),
                    meta: {title:'صفحه اصلی', requiresAuth: true }
                },
                {
                    path: 'users',
                    name: 'users.index',
                    component: UsersView,
                    meta: {title:'کاربران', permission: 'users.read' },
                },
                {
                    path: '403',
                    name: 'forbidden',
                    component: ForbiddenPage,
                },
                {
                    path: '/contracts',
                    name: 'contracts.index',
                    component: () => import('@/views/Contract/ContractList.vue'),
                    meta: {title:'قراردادها', requiresAuth: true }
                },
                {
                    path: '/contracts/:id',
                    name: 'contracts.detail',
                    component: () => import('@/views/Contract/ContractDetail.vue'),
                    meta: {title:'قراردادها', requiresAuth: true }
                },
                {
                    path: 'roles',
                    name: 'roles.index',
                    component: RoleList,
                    meta: {title:'نقش ها', permission: 'roles.read' },
                },
                {
                    path: '/projects',
                    name: 'projects.index',
                    component: () => import('@/views/projects/ProjectList.vue'),
                    meta: { requiresAuth: true }
                },
                {
                    path: '/projects/:id',
                    name: 'projects.detail',
                    component: () => import('@/views/projects/ProjectDetail.vue'),
                    meta: { requiresAuth: true }
                },
                {
                    path: '/companies',
                    name: 'companies.index',
                    component: () => import('@/views/Company/CompanyList.vue'),
                    //meta: { permission: 'companies.read' },
                },
                // ============ ✅ مدیریت انبار ============
                // لیست کالاها
                {
                    path: 'inventory',
                    name: 'inventory.index',
                    component: MaterialList,
                    meta: {title:'لیست کالاها', requiresAuth: true }
                },
                // دسته‌بندی کالاها
                {
                    path: 'inventory/categories',
                    name: 'inventory.categories',
                    component: CategoryList,
                    meta: {title:'دسته‌بندی کالاها', requiresAuth: true }
                },
                // تراکنش‌های انبار
                {
                    path: 'inventory/transactions',
                    name: 'inventory.transactions',
                    component: () => import('@/views/Warehouse/TransactionList.vue'),
                    meta: { requiresAuth: true }
                },
                // گزارش موجودی
                {
                    path: 'inventory/stock',
                    name: 'inventory.stock',
                    component: () => import('@/views/Warehouse/StockReport.vue'),
                    meta: {title:'گزارش موجودی', requiresAuth: true }
                },

                // گزارش موجودی کم
                {
                    path: 'inventory/low-stock',
                    name: 'inventory.low-stock',
                    component: () => import('@/views/Warehouse/LowStockReport.vue'),
                    meta: {title:'گزارش موجودی کم', requiresAuth: true }
                },
                // گزارش مصرف
                {
                    path: 'inventory/consumption',
                    name: 'inventory.consumption',
                    component: () => import('@/views/Warehouse/ConsumptionReport.vue'),
                    meta: {title: 'گزارش مصرف', requiresAuth: true }
                },






// ═══════ پروفایل کاربر ═══════
                {
                    path: '/profile',
                    name: 'profile',
                    component: () => import('@/views/User/Profile.vue'),
                    meta: {
                        title: 'پروفایل من',
                        requiresAuth: true,
                    },
                },
                {
                    path: '/settings',
                    name: 'settings',
                    component: () => import('@/views/User/Settings.vue'),
                    meta: {
                        title: 'تنظیمات',
                        requiresAuth: true,
                    },
                },



                //Sitteng System

                {
                    path: '/system-settings/database-connections',
                    name: 'database-connections',
                    component: () => import('@/views/User/DatabaseConnections.vue'),
                    meta: {
                        title: 'مدیریت اتصالات دیتابیس',
                        requiresAuth: true,
                        permission: 'system_settings.manage_database',
                    },
                },

                {
                    path: '/assessment/my-report',
                    name: 'assessment/my-report',
                    component: () => import('@/views/Assessment/MyAssessmentReport.vue'),
                    meta: { title: 'روش‌های رفع خلا', requiresAuth: true, permission: 'assessment.manage' },
                },
                //Group
                {
                    path: 'groups',
                    name: 'groups.index',
                    component: GroupsView,
                    meta: { title: 'گروه‌های کاربری', permission: 'groups.read' },
                },
                {
                    path: '/assessment/auto-assign',
                    name: 'assessment.auto-assign',
                    component: () => import('@/views/Assessment/AssessmentAutoAssign.vue'),
                    meta: { title: 'تخصیص خودکار شایستگی', requiresAuth: true, permission: 'assessment.manage' },
                },


// ═══════════════════════════════════════
// Warehouse Gtrabar Routes
// ═══════════════════════════════════════
                {
                    path: '/warehouse-gtrabar',
                    name: 'warehouse-gtrabar',
                    meta: {
                        title: 'انبار (Gtrabar)',
                        requiresAuth: true,
                        permission: 'warehouse_gtrabar.view'
                    },
                    children: [
                        // موجودی انبار
                        {
                            path: 'stock',
                            name: 'wg.stock',
                            component: () => import('@/views/WarehouseGtrabar/StockList.vue'),
                            meta: {
                                title: 'موجودی انبار',
                                requiresAuth: true,
                                permission: 'warehouse_gtrabar.stock_view',
                            },
                        },
                        // تجهیزات
                        {
                            path: 'equipment',
                            name: 'wg.equipment',
                            component: () => import('@/views/WarehouseGtrabar/EquipmentList.vue'),
                            meta: {
                                title: 'تجهیزات',
                                requiresAuth: true,
                                permission: 'warehouse_gtrabar.equipment_view',
                            },
                        },
                        {
                            path: 'equipment/create',
                            name: 'wg.equipment.create',
                            component: () => import('@/views/WarehouseGtrabar/EquipmentForm.vue'),
                            meta: {
                                title: 'ایجاد تجهیز',
                                requiresAuth: true,
                                permission: 'warehouse_gtrabar.equipment_manage',
                            },
                        },
                        {
                            path: 'equipment/:id/edit',
                            name: 'wg.equipment.edit',
                            component: () => import('@/views/WarehouseGtrabar/EquipmentForm.vue'),
                            meta: {
                                title: 'ویرایش تجهیز',
                                requiresAuth: true,
                                permission: 'warehouse_gtrabar.equipment_manage',
                            },
                        },
                        // ردیابی قطعات
                        {
                            path: 'part-trace',
                            name: 'wg.part-trace',
                            component: () => import('@/views/WarehouseGtrabar/PartTraceList.vue'),
                            meta: {
                                title: 'ردیابی قطعات',
                                requiresAuth: true,
                                permission: 'warehouse_gtrabar.part_trace_view',
                            },
                        },
                        {
                            path: 'part-trace/install',
                            name: 'wg.part-trace.install',
                            component: () => import('@/views/WarehouseGtrabar/PartInstallationForm.vue'),
                            meta: {
                                title: 'نصب قطعه',
                                requiresAuth: true,
                                permission: 'warehouse_gtrabar.part_trace_manage',
                            },
                        },

                        // ═══════ ماژول مالی - گزارش هزینه تجهیزات ═══════
                        {
                            path: '/finance/equipment-costs',
                            name: 'finance.equipment-costs',
                            component: () => import('@/views/Finance/EquipmentCostReport.vue'),
                            meta: {
                                title: 'گزارش هزینه تجهیزات',
                                requiresAuth: true,
                                permission: 'equipment_costs.view',
                            },
                        },


                        {
                            path: '/finance/equipment-access',
                            name: 'finance.equipment-access',
                            component: () => import('@/views/User/EquipmentAccessManagement.vue'),
                            meta: {
                                title: 'مدیریت دسترسی تجهیزات',
                                requiresAuth: true,
                                permission: 'equipment_costs.manage',
                            },
                        },
                    ]
                }

            ],
        },
    ],
})

router.beforeEach(async (to) => {
    const auth = useAuthStore()


    if (auth.token && !auth.loaded) {
        try {
            if (typeof auth.initAuth === 'function') {
                await auth.initAuth()
            } else {
                await auth.fetchMe()
            }
        } catch (e) {
            // اگر fetchMe خطا دهد:
            // - اگر 401 باشد interceptor معمولاً clearAuth می‌کند
            // - اگر interceptor نداری، fetchMe خودت باید 401 را clearAuth کند
            // اینجا کاری نمی‌کنیم تا guard با state فعلی تصمیم بگیرد
        }
    } else if (!auth.token && !auth.loaded) {
        // اگر token نداریم، loaded را true کن تا guard دفعه بعد منتظر init نباشد
        auth.loaded = true
    }

    const isGuestOnly = !!to.meta.requiresGuest
    const requiresAuth = to.matched.some((r) => r.meta.requiresAuth)

    // 2) guest-only: اگر لاگین است، نگذار وارد login/forgot شود
    if (isGuestOnly && auth.token) {
        return { name: 'Dashboard' }
    }

    // 3) requiresAuth: اگر توکن ندارد => login + redirect
    if (requiresAuth && !auth.token) {
        return { name: 'login', query: { redirect: to.fullPath } }
    }

    // 4) permission check (از matched برای حالت‌های nested)
    const requiredPermission =
        [...to.matched]
            .reverse()
            .find((r) => r.meta && r.meta.permission)?.meta.permission || null

    if (requiredPermission) {
        // اگر هنوز user لود نشده، منطقی نیست permission چک کنی
        // ولی چون بالا initAuth زدیم، معمولاً user آماده است
        if (!(Array.isArray(requiredPermission) ? auth.canAny(requiredPermission) : auth.can(requiredPermission))) {
            return { name: 'forbidden' }
        }
    }

    return true
})

export default router
