import { AppLanguage, HistoryAction, TicketCategory, TicketPriority, TicketStatus } from '../types/helpdesk';

export interface Translations {
  appName: string;
  signInTitle: string;
  signInSubtitle: string;
  continueWithGoogle: string;
  signingIn: string;
  authNoteWeb: string;
  authNoteAndroid: string;
  signOut: string;
  navDashboard: string;
  navMyTickets: string;
  navAllTickets: string;
  navCreateTicket: string;
  navNotifications: string;
  navEngineers: string;
  navAndroidProject: string;
  navSecurityRules: string;
  viewAs: string;
  roleCustomer: string;
  roleEngineer: string;
  roleAdmin: string;
  kpiTotal: string;
  kpiOpen: string;
  kpiInProgress: string;
  kpiPending: string;
  kpiResolved: string;
  kpiClosed: string;
  searchPlaceholder: string;
  filterAll: string;
  status: Record<TicketStatus, string>;
  priority: Record<TicketPriority, string>;
  category: Record<TicketCategory, string>;
  historyAction: Record<HistoryAction, string>;
  newTicketTitle: string;
  newTicketSubtitle: string;
  fieldTitle: string;
  fieldTitlePlaceholder: string;
  fieldDescription: string;
  fieldDescriptionPlaceholder: string;
  fieldCategory: string;
  fieldPriority: string;
  fieldAttachments: string;
  attachPhotoHint: string;
  uploadingPhoto: string;
  storageNotice: string;
  submitTicket: string;
  submitting: string;
  cancel: string;
  ticketColId: string;
  ticketColSubject: string;
  ticketColCategory: string;
  ticketColPriority: string;
  ticketColStatus: string;
  ticketColAssignee: string;
  ticketColUpdated: string;
  unassigned: string;
  emptyTicketsCustomer: string;
  emptyTicketsEngineer: string;
  emptyFiltered: string;
  loadSampleTickets: string;
  loadingSamples: string;
  ticketDetails: string;
  backToTickets: string;
  submittedBy: string;
  assignedTo: string;
  assignEngineer: string;
  assignToMe: string;
  engineerControls: string;
  updateStatus: string;
  updatePriority: string;
  resolutionNotes: string;
  resolutionPlaceholder: string;
  saveChanges: string;
  saving: string;
  changesSaved: string;
  closedTicketLocked: string;
  reopenNote: string;
  feedbackThread: string;
  noFeedbackYet: string;
  addFeedbackPlaceholder: string;
  addReplyPlaceholder: string;
  internalNote: string;
  internalNoteLabel: string;
  sendFeedback: string;
  sending: string;
  ticketHistory: string;
  noHistoryYet: string;
  notificationsTitle: string;
  notificationsSubtitle: string;
  markAllRead: string;
  noNotifications: string;
  openTicket: string;
  unreadCount: string;
  engineersTitle: string;
  engineersSubtitle: string;
  addEngineer: string;
  engineerUid: string;
  engineerName: string;
  engineerSpecialty: string;
  active: string;
  inactive: string;
  deactivate: string;
  activate: string;
  androidTitle: string;
  androidSubtitle: string;
  downloadZip: string;
  downloadingZip: string;
  copyFile: string;
  copied: string;
  filesCount: string;
  setupChecklistTitle: string;
  securityTitle: string;
  securitySubtitle: string;
  rbacMatrixTitle: string;
  firestoreRulesLabel: string;
  storageRulesLabel: string;
  noAttachments: string;
  attachmentsLabel: string;
  validationTitleMin: string;
  validationDescMin: string;
  remove: string;
  justNow: string;
  minutesAgo: string;
  hoursAgo: string;
  daysAgo: string;
}

const en: Translations = {
  appName: 'DeskFlow',
  signInTitle: 'IT Helpdesk & Support Desk',
  signInSubtitle:
    'Manage hardware, software, network, and access requests with role-based permissions, audit history, and real-time notifications. Download the complete Kotlin, Jetpack Compose, and Firebase Android Studio project inside.',
  continueWithGoogle: 'Continue with Google',
  signingIn: 'Signing in…',
  authNoteWeb: 'Google Sign-In connects directly to Firebase Authentication and Cloud Firestore for this live workspace.',
  authNoteAndroid: 'The downloadable Android Studio project also includes full Email/Password registration and secure Engineer login screens.',
  signOut: 'Sign out',
  navDashboard: 'Dashboard',
  navMyTickets: 'My Tickets',
  navAllTickets: 'Tickets',
  navCreateTicket: 'New Ticket',
  navNotifications: 'Notifications',
  navEngineers: 'Engineers',
  navAndroidProject: 'Android Project',
  navSecurityRules: 'Security Rules',
  viewAs: 'Workspace view',
  roleCustomer: 'Customer',
  roleEngineer: 'IT Engineer',
  roleAdmin: 'Lead Engineer',
  kpiTotal: 'Total',
  kpiOpen: 'Open',
  kpiInProgress: 'In Progress',
  kpiPending: 'Pending',
  kpiResolved: 'Resolved',
  kpiClosed: 'Closed',
  searchPlaceholder: 'Search tickets by ID, title, or requester…',
  filterAll: 'All',
  status: {
    open: 'Open',
    in_progress: 'In Progress',
    pending: 'Pending',
    resolved: 'Resolved',
    closed: 'Closed',
  },
  priority: {
    low: 'Low',
    medium: 'Medium',
    high: 'High',
    urgent: 'Urgent',
  },
  category: {
    hardware: 'Hardware',
    software: 'Software',
    network: 'Network',
    access: 'Access',
    email: 'Email',
    other: 'Other',
  },
  historyAction: {
    created: 'Created ticket',
    status_changed: 'Changed status',
    feedback_added: 'Added feedback',
    resolution_updated: 'Updated resolution',
    assigned: 'Assigned engineer',
    reopened: 'Reopened ticket',
  },
  newTicketTitle: 'Submit a Support Ticket',
  newTicketSubtitle: 'Describe the issue clearly and attach a screenshot or photo if helpful.',
  fieldTitle: 'Ticket Title',
  fieldTitlePlaceholder: 'e.g., Office Wi-Fi drops on 3rd floor',
  fieldDescription: 'Problem Description',
  fieldDescriptionPlaceholder: 'Include device model, error message, and when the issue started…',
  fieldCategory: 'Category',
  fieldPriority: 'Priority',
  fieldAttachments: 'Photo Attachments',
  attachPhotoHint: 'Attach up to 5 images (PNG, JPG, WebP · max 5 MB each)',
  uploadingPhoto: 'Uploading photos…',
  storageNotice: 'Photo preview saved for this session. Enable Firebase Storage with storage.rules in Firebase Console to persist uploads across devices.',
  submitTicket: 'Submit Ticket',
  submitting: 'Submitting…',
  cancel: 'Cancel',
  ticketColId: 'ID',
  ticketColSubject: 'Ticket',
  ticketColCategory: 'Category',
  ticketColPriority: 'Priority',
  ticketColStatus: 'Status',
  ticketColAssignee: 'Assignee',
  ticketColUpdated: 'Updated',
  unassigned: 'Unassigned',
  emptyTicketsCustomer: 'You have not submitted any IT support tickets yet.',
  emptyTicketsEngineer: 'No tickets in your queue yet.',
  emptyFiltered: 'No tickets match your current filter or search.',
  loadSampleTickets: 'Load 4 Sample Tickets',
  loadingSamples: 'Loading samples…',
  ticketDetails: 'Ticket Details',
  backToTickets: 'Back to tickets',
  submittedBy: 'Submitted by',
  assignedTo: 'Assigned to',
  assignEngineer: 'Assign engineer',
  assignToMe: 'Assign to me',
  engineerControls: 'Engineer Controls',
  updateStatus: 'Ticket Status',
  updatePriority: 'Priority',
  resolutionNotes: 'Resolution Notes',
  resolutionPlaceholder: 'Document root cause, steps taken, and verification outcome…',
  saveChanges: 'Save Ticket Updates',
  saving: 'Saving…',
  changesSaved: 'Updates saved, logged to history, and customer notified.',
  closedTicketLocked: 'This ticket is closed. Only a Lead Engineer can reopen or modify closed records.',
  reopenNote: 'Lead Engineer access allows reopening closed tickets.',
  feedbackThread: 'Technical Feedback & Replies',
  noFeedbackYet: 'No feedback messages yet.',
  addFeedbackPlaceholder: 'Share technical diagnostics, next steps, or questions for the customer…',
  addReplyPlaceholder: 'Add a follow-up detail for the IT engineer…',
  internalNote: 'Internal engineer note (hidden from customer)',
  internalNoteLabel: 'Internal',
  sendFeedback: 'Send Message',
  sending: 'Sending…',
  ticketHistory: 'Ticket Audit History',
  noHistoryYet: 'No audit events recorded.',
  notificationsTitle: 'Notifications',
  notificationsSubtitle: 'Real-time updates when your ticket status changes or an engineer adds feedback.',
  markAllRead: 'Mark all read',
  noNotifications: 'No notifications yet. Updates will appear here when tickets change.',
  openTicket: 'Open ticket',
  unreadCount: 'unread',
  engineersTitle: 'IT Engineers',
  engineersSubtitle: 'Manage which Firebase user UIDs hold IT Engineer role permissions in Cloud Firestore.',
  addEngineer: 'Add Engineer',
  engineerUid: 'Firebase User UID',
  engineerName: 'Display Name',
  engineerSpecialty: 'Specialty',
  active: 'Active',
  inactive: 'Inactive',
  deactivate: 'Deactivate',
  activate: 'Activate',
  androidTitle: 'Android Studio Project',
  androidSubtitle: 'Complete Kotlin, Jetpack Compose, Material Design 3, and Firebase project ready to open, build, and install on an Android phone.',
  downloadZip: 'Download Project (.zip)',
  downloadingZip: 'Packaging ZIP…',
  copyFile: 'Copy file',
  copied: 'Copied',
  filesCount: 'project files',
  setupChecklistTitle: 'Quick Setup to Run on Android',
  securityTitle: 'Backend Security Rules',
  securitySubtitle: 'Deployed Cloud Firestore rules and Firebase Storage rules enforcing strict role isolation and immutable audit logs.',
  rbacMatrixTitle: 'Role Access Summary',
  firestoreRulesLabel: 'Cloud Firestore Rules (firestore.rules)',
  storageRulesLabel: 'Firebase Storage Rules (storage.rules)',
  noAttachments: 'No photo attachments.',
  attachmentsLabel: 'Attachments',
  validationTitleMin: 'Enter a clear ticket title (at least 3 characters).',
  validationDescMin: 'Provide a description of at least 5 characters.',
  remove: 'Remove',
  justNow: 'Just now',
  minutesAgo: 'm ago',
  hoursAgo: 'h ago',
  daysAgo: 'd ago',
};

const ar: Translations = {
  appName: 'ديسك فلو',
  signInTitle: 'نظام تذاكر الدعم الفني',
  signInSubtitle:
    'إدارة طلبات الأجهزة والبرمجيات والشبكات والصلاحيات مع تحكم مبني على الأدوار وسجل تعديلات كامل وإشعارات فورية، بالإضافة إلى مشروع Android Studio كامل بلغة Kotlin وJetpack Compose وFirebase.',
  continueWithGoogle: 'المتابعة باستخدام Google',
  signingIn: 'جارٍ تسجيل الدخول…',
  authNoteWeb: 'يرتبط تسجيل الدخول عبر Google مباشرة بمصادقة Firebase وCloud Firestore في هذه المساحة المباشرة.',
  authNoteAndroid: 'يتضمن مشروع Android Studio القابل للتحميل شاشات تسجيل الدخول وإنشاء الحساب بالبريد الإلكتروني وكلمة المرور.',
  signOut: 'تسجيل الخروج',
  navDashboard: 'لوحة التحكم',
  navMyTickets: 'تذاكري',
  navAllTickets: 'التذاكر',
  navCreateTicket: 'تذكرة جديدة',
  navNotifications: 'الإشعارات',
  navEngineers: 'المهندسون',
  navAndroidProject: 'مشروع Android',
  navSecurityRules: 'قواعد الأمان',
  viewAs: 'وضع العرض',
  roleCustomer: 'عميل',
  roleEngineer: 'مهندس تقني',
  roleAdmin: 'رئيس الفريق التقني',
  kpiTotal: 'الإجمالي',
  kpiOpen: 'مفتوحة',
  kpiInProgress: 'قيد المعالجة',
  kpiPending: 'معلقة',
  kpiResolved: 'تم الحل',
  kpiClosed: 'مغلقة',
  searchPlaceholder: 'ابحث برقم التذكرة أو العنوان أو مقدم الطلب…',
  filterAll: 'الكل',
  status: {
    open: 'مفتوحة',
    in_progress: 'قيد المعالجة',
    pending: 'معلقة',
    resolved: 'تم الحل',
    closed: 'مغلقة',
  },
  priority: {
    low: 'منخفضة',
    medium: 'متوسطة',
    high: 'عالية',
    urgent: 'عاجلة',
  },
  category: {
    hardware: 'الأجهزة',
    software: 'البرمجيات',
    network: 'الشبكات',
    access: 'الصلاحيات',
    email: 'البريد الإلكتروني',
    other: 'أخرى',
  },
  historyAction: {
    created: 'إنشاء التذكرة',
    status_changed: 'تغيير الحالة',
    feedback_added: 'إضافة ملاحظة فنية',
    resolution_updated: 'تحديث ملاحظات الحل',
    assigned: 'تعيين مهندس',
    reopened: 'إعادة فتح التذكرة',
  },
  newTicketTitle: 'إنشاء تذكرة دعم فني جديدة',
  newTicketSubtitle: 'اشرح المشكلة بوضوح وأرفق صورة أو لقطة شاشة لتسريع الحل.',
  fieldTitle: 'عنوان التذكرة',
  fieldTitlePlaceholder: 'مثال: انقطاع شبكة Wi-Fi في الطابق الثالث',
  fieldDescription: 'وصف المشكلة',
  fieldDescriptionPlaceholder: 'اذكر نوع الجهاز ورسالة الخطأ ومتى بدأت المشكلة…',
  fieldCategory: 'التصنيف',
  fieldPriority: 'الأولوية',
  fieldAttachments: 'الصور المرفقة',
  attachPhotoHint: 'أرفق حتى 5 صور (PNG أو JPG أو WebP · بحد أقصى 5 ميجابايت)',
  uploadingPhoto: 'جارٍ رفع الصور…',
  storageNotice: 'تم حفظ معاينة الصورة لهذه الجلسة. فعّل Firebase Storage مع ملف storage.rules لحفظ المرفقات عبر جميع الأجهزة.',
  submitTicket: 'إرسال التذكرة',
  submitting: 'جارٍ الإرسال…',
  cancel: 'إلغاء',
  ticketColId: 'الرقم',
  ticketColSubject: 'التذكرة',
  ticketColCategory: 'التصنيف',
  ticketColPriority: 'الأولوية',
  ticketColStatus: 'الحالة',
  ticketColAssignee: 'المسؤول',
  ticketColUpdated: 'آخر تحديث',
  unassigned: 'غير معيّن',
  emptyTicketsCustomer: 'لم تقم بإرسال أي تذاكر دعم فني بعد.',
  emptyTicketsEngineer: 'لا توجد تذاكر في قائمتك حالياً.',
  emptyFiltered: 'لا توجد تذاكر مطابقة للتصفية أو البحث الحالي.',
  loadSampleTickets: 'تحميل 4 تذاكر تجريبية',
  loadingSamples: 'جارٍ التحميل…',
  ticketDetails: 'تفاصيل التذكرة',
  backToTickets: 'العودة للتذاكر',
  submittedBy: 'مقدمة من',
  assignedTo: 'معيّنة إلى',
  assignEngineer: 'تعيين مهندس',
  assignToMe: 'تعيين لي',
  engineerControls: 'إدارة المهندس',
  updateStatus: 'حالة التذكرة',
  updatePriority: 'الأولوية',
  resolutionNotes: 'ملاحظات الحل',
  resolutionPlaceholder: 'وثّق السبب الجذري والخطوات المتخذة ونتيجة التحقق…',
  saveChanges: 'حفظ تحديثات التذكرة',
  saving: 'جارٍ الحفظ…',
  changesSaved: 'تم حفظ التحديثات وتوثيقها في السجل وإشعار العميل.',
  closedTicketLocked: 'هذه التذكرة مغلقة. لا يمكن تعديلها إلا من قبل رئيس الفريق التقني.',
  reopenNote: 'يمكن لرئيس الفريق التقني إعادة فتح التذاكر المغلقة.',
  feedbackThread: 'الملاحظات الفنية والردود',
  noFeedbackYet: 'لا توجد ملاحظات فنية بعد.',
  addFeedbackPlaceholder: 'أضف التشخيص الفني أو الخطوات التالية أو استفسارك للعميل…',
  addReplyPlaceholder: 'أضف تفاصيل إضافية لمهندس الدعم الفني…',
  internalNote: 'ملاحظة داخلية للمهندسين فقط (مخفية عن العميل)',
  internalNoteLabel: 'داخلية',
  sendFeedback: 'إرسال الرسالة',
  sending: 'جارٍ الإرسال…',
  ticketHistory: 'سجل تعديلات التذكرة',
  noHistoryYet: 'لا توجد أحداث مسجلة بعد.',
  notificationsTitle: 'الإشعارات',
  notificationsSubtitle: 'تنبيهات فورية عند تغيّر حالة التذكرة أو إضافة ملاحظة من المهندس.',
  markAllRead: 'تحديد الكل كمقروء',
  noNotifications: 'لا توجد إشعارات حالياً. ستظهر التحديثات هنا تلقائياً.',
  openTicket: 'عرض التذكرة',
  unreadCount: 'غير مقروء',
  engineersTitle: 'المهندسون التقنيون',
  engineersSubtitle: 'إدارة معرفات المستخدمين المصرّح لهم بصلاحية المهندس في Cloud Firestore.',
  addEngineer: 'إضافة مهندس',
  engineerUid: 'معرف المستخدم (Firebase UID)',
  engineerName: 'الاسم الكامل',
  engineerSpecialty: 'التخصص',
  active: 'نشط',
  inactive: 'غير نشط',
  deactivate: 'إيقاف',
  activate: 'تفعيل',
  androidTitle: 'مشروع Android Studio',
  androidSubtitle: 'مشروع متكامل بلغة Kotlin وJetpack Compose وMaterial Design 3 وFirebase جاهز للبناء والتثبيت على هاتف أندرويد.',
  downloadZip: 'تحميل المشروع (ZIP)',
  downloadingZip: 'جارٍ التجهيز…',
  copyFile: 'نسخ الملف',
  copied: 'تم النسخ',
  filesCount: 'ملفات المشروع',
  setupChecklistTitle: 'خطوات التشغيل السريع على أندرويد',
  securityTitle: 'قواعد الأمان الخلفية',
  securitySubtitle: 'قواعد Cloud Firestore وFirebase Storage لفرض صلاحيات الأدوار وحماية سجل التعديلات.',
  rbacMatrixTitle: 'ملخص صلاحيات الأدوار',
  firestoreRulesLabel: 'قواعد Cloud Firestore (firestore.rules)',
  storageRulesLabel: 'قواعد Firebase Storage (storage.rules)',
  noAttachments: 'لا توجد صور مرفقة.',
  attachmentsLabel: 'المرفقات',
  validationTitleMin: 'أدخل عنواناً واضحاً لا يقل عن 3 أحرف.',
  validationDescMin: 'أدخل وصفاً لا يقل عن 5 أحرف.',
  remove: 'حذف',
  justNow: 'الآن',
  minutesAgo: 'د',
  hoursAgo: 'س',
  daysAgo: 'ي',
};

export const translations: Record<AppLanguage, Translations> = { en, ar };
