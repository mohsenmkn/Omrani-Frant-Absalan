import {
    LayoutDashboard, Users, ShieldCheck, Wallet, FileText, SquareStack, Clock,
    FolderKanban, Handshake, Warehouse, Package, FolderTree, ArrowLeftRight, GitBranch,
    BarChart3, TrendingDown, UserCog, CalendarCheck, Building2, LibraryBig,Link,
    BookOpen, Bookmark, Book, BookmarkCheck, MessageSquareWarning, PlusCircle,DollarSign,
    ShieldAlert, List, Network, FileSignature, Inbox,User,Activity, AlertTriangle, Eye, Mail, Calendar, Phone, CreditCard,
    Briefcase, Lock, Shield, Settings, Bell, Search, X, Check, Plus, Edit, Trash2,Truck,
    Save,Filter,Download,Upload,RefreshCw,Info,HelpCircle,LogOut, ChevronDown,UsersRound,MapPin, Receipt,
    ChevronLeft, ChevronRight, ArrowLeft, ArrowRight,ClipboardCheck,ClipboardList,FileBarChart,Gauge,Database,Wrench
} from 'lucide-vue-next'

export const menuItems = [
    // ═══════ داشبورد ═══════
    {
        key: 'dashboard',
        label: 'داشبورد',
        to: '/dashboard',
        access: 'dashboard.view',
        icon: LayoutDashboard,
        badge: null,
    },


    // ═══════ کنترل پروژه عمرانی ═══════

    {
        key: 'projects',
        label: 'کنترل پروژه عمرانی',
        icon: Building2,
        access: 'projects.read',
        children: [
            {
                key: 'projects-list',
                label: 'پروژه‌ها',
                to: '/projects',
                access: 'projects.read',
                icon: FolderKanban,
            },
            {
                key: 'contracts',
                label: 'قراردادها',
                to: '/contracts',
                access: 'contracts.read',
                icon: Handshake,
            },
            {
                key: 'contractors',
                label: 'پیمانکاران',
                to: '/contractors',
                access: 'contractors.read',
                icon: UsersRound,
            },
            {
                key: 'warehouse',
                label: 'انبار',
                icon: Warehouse,
                access: 'warehouse.read',
                children: [
                    {
                        key: 'inventory',
                        label: 'لیست کالاها',
                        to: '/inventory',
                        access: 'Material.read',
                        icon: Package,
                    },
                    {
                        key: 'categories',
                        label: 'دسته‌بندی کالاها',
                        to: '/inventory/categories',
                        access: 'categories.read',
                        icon: FolderTree,
                    },
                    {
                        key: 'transactions',
                        label: 'تراکنش‌ها',
                        to: '/inventory/transactions',
                        access: 'transactions.read',
                        icon: ArrowLeftRight,
                    },
                    {
                        key: 'stock-report',
                        label: 'گزارش موجودی',
                        to: '/inventory/stock',
                        access: 'stock.view',
                        icon: BarChart3,
                    },
                    {
                        key: 'low-stock',
                        label: 'موجودی کم',
                        to: '/inventory/low-stock',
                        access: 'low-stock.view',
                        icon: AlertTriangle,
                        badge: 3,
                        badgeColor: 'red',
                    },
                    {
                        key: 'consumption',
                        label: 'گزارش مصرف',
                        to: '/inventory/consumption',
                        access: 'consumption.view',
                        icon: TrendingDown,
                    },
                ],
            },
        ],
    },



    // ═══════ تنظیمات سیستم ═══════
    {
        key: 'system',
        label: 'تنظیمات سیستم',
        icon: Settings,
        access: 'users.read',
        children: [
            {
                key: 'roles',
                label: 'مدیریت نقش‌ها',
                to: '/roles',
                access: 'roles.read',
                icon: ShieldCheck,
            },
            {
                key: 'users',
                label: 'کاربران',
                to: '/users',
                access: 'users.read',
                icon: Users,
                badge: 0, // 🔑 نمونه badge
                badgeColor: 'red',
            },
            {
                key: 'notifications',
                label: 'اعلان‌ها',
                to: '/notifications',
                access: 'notifications.read',
                icon: Bell,
                badge: 5,
                badgeColor: 'orange',
            },
            {
                key: 'profile',
                label: 'پروفایل من',
                to: '/profile',
                icon: Users,
            },
            {
                key: 'settings',
                label: 'تنظیمات',
                to: '/settings',
                icon: Settings,
            },
            // ═══════ آیتم جدید: مدیریت اتصالات دیتابیس ═══════
            {
                key: 'database-connections',
                label: 'اتصالات دیتابیس',
                to: '/system-settings/database-connections',
                access: 'system_settings.manage_database',
                icon: Database,
                badge: null,
                badgeColor: 'blue',
            },
            {
                key: 'groups',
                label: 'گروه‌های کاربری',
                to: '/groups',
                access: 'groups.read',
                icon: UsersRound,
            },
            {
                key: 'equipment-access',
                label: 'مدیریت دسترسی تجهیزات',
                to: '/finance/equipment-access',
                access: 'users.read',
                icon: ShieldCheck,
            },
        ],
    },











    // ✅ منوی جدید: Warehouse Gtrabar
    // {
    //     key: 'warehouse-gtrabar',
    //     label: 'انبار (Gtrabar)',
    //     access: 'warehouse_gtrabar.view',
    //     icon: Warehouse,
    //     children: [
    //         {
    //             key: 'wg-stock',
    //             label: 'موجودی انبار',
    //             to: '/warehouse-gtrabar/stock',
    //             access: 'warehouse_gtrabar.stock_view',
    //             icon: Package,
    //         },
    //         {
    //             key: 'wg-equipment',
    //             label: 'تجهیزات',
    //             to: '/warehouse-gtrabar/equipment',
    //             access: 'warehouse_gtrabar.equipment_view',
    //             icon: Truck,
    //         },
    //         {
    //             key: 'wg-part-trace',
    //             label: 'ردیابی قطعات',
    //             to: '/warehouse-gtrabar/part-trace',
    //             access: 'warehouse_gtrabar.part_trace_view',
    //             icon: GitBranch,
    //         },
    //     ],
    // },





];
