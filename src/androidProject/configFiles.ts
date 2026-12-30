export interface ProjectFile {
  path: string;
  language: 'kotlin' | 'xml' | 'gradle' | 'toml' | 'rules' | 'json' | 'markdown' | 'properties' | 'yaml';
  group: 'Gradle & Config' | 'Core & Data' | 'Compose UI' | 'Resources (EN / AR)' | 'Firebase & Security';
  content: string;
}

export const androidConfigFiles: ProjectFile[] = [
  {
    path: 'settings.gradle.kts',
    language: 'gradle',
    group: 'Gradle & Config',
    content: `pluginManagement {
    repositories {
        google {
            content {
                includeGroupByRegex("com\\\\.android.*")
                includeGroupByRegex("com\\\\.google.*")
                includeGroupByRegex("androidx.*")
            }
        }
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "DeskFlowHelpdesk"
include(":app")
`,
  },
  {
    path: 'build.gradle.kts',
    language: 'gradle',
    group: 'Gradle & Config',
    content: `plugins {
    alias(libs.plugins.android.application) apply false
    alias(libs.plugins.kotlin.android) apply false
    alias(libs.plugins.kotlin.compose) apply false
    alias(libs.plugins.google.services) apply false
}
`,
  },
  {
    path: 'gradle.properties',
    language: 'properties',
    group: 'Gradle & Config',
    content: `org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
android.useAndroidX=true
kotlin.code.style=official
android.nonTransitiveRClass=true
`,
  },
  {
    path: 'gradle/libs.versions.toml',
    language: 'toml',
    group: 'Gradle & Config',
    content: `[versions]
agp = "8.7.3"
kotlin = "2.0.21"
coreKtx = "1.15.0"
lifecycle = "2.8.7"
activityCompose = "1.9.3"
composeBom = "2024.12.01"
navigationCompose = "2.8.5"
firebaseBom = "33.7.0"
googleServices = "4.4.2"
coil = "2.7.0"
coroutinesPlay = "1.9.0"
appcompat = "1.7.0"

[libraries]
androidx-core-ktx = { group = "androidx.core", name = "core-ktx", version.ref = "coreKtx" }
androidx-appcompat = { group = "androidx.appcompat", name = "appcompat", version.ref = "appcompat" }
androidx-lifecycle-runtime-ktx = { group = "androidx.lifecycle", name = "lifecycle-runtime-ktx", version.ref = "lifecycle" }
androidx-lifecycle-viewmodel-compose = { group = "androidx.lifecycle", name = "lifecycle-viewmodel-compose", version.ref = "lifecycle" }
androidx-activity-compose = { group = "androidx.activity", name = "activity-compose", version.ref = "activityCompose" }
androidx-compose-bom = { group = "androidx.compose", name = "compose-bom", version.ref = "composeBom" }
androidx-compose-ui = { group = "androidx.compose.ui", name = "ui" }
androidx-compose-ui-graphics = { group = "androidx.compose.ui", name = "ui-graphics" }
androidx-compose-ui-tooling-preview = { group = "androidx.compose.ui", name = "ui-tooling-preview" }
androidx-compose-ui-tooling = { group = "androidx.compose.ui", name = "ui-tooling" }
androidx-compose-material3 = { group = "androidx.compose.material3", name = "material3" }
androidx-compose-material-icons = { group = "androidx.compose.material", name = "material-icons-extended" }
androidx-navigation-compose = { group = "androidx.navigation", name = "navigation-compose", version.ref = "navigationCompose" }
firebase-bom = { group = "com.google.firebase", name = "firebase-bom", version.ref = "firebaseBom" }
firebase-auth-ktx = { group = "com.google.firebase", name = "firebase-auth-ktx" }
firebase-firestore-ktx = { group = "com.google.firebase", name = "firebase-firestore-ktx" }
firebase-storage-ktx = { group = "com.google.firebase", name = "firebase-storage-ktx" }
firebase-messaging-ktx = { group = "com.google.firebase", name = "firebase-messaging-ktx" }
kotlinx-coroutines-play-services = { group = "org.jetbrains.kotlinx", name = "kotlinx-coroutines-play-services", version.ref = "coroutinesPlay" }
coil-compose = { group = "io.coil-kt", name = "coil-compose", version.ref = "coil" }

[plugins]
android-application = { id = "com.android.application", version.ref = "agp" }
kotlin-android = { id = "org.jetbrains.kotlin.android", version.ref = "kotlin" }
kotlin-compose = { id = "org.jetbrains.kotlin.plugin.compose", version.ref = "kotlin" }
google-services = { id = "com.google.gms.google-services", version.ref = "googleServices" }
`,
  },
  {
    path: 'gradle/wrapper/gradle-wrapper.properties',
    language: 'properties',
    group: 'Gradle & Config',
    content: `distributionBase=GRADLE_USER_HOME
distributionPath=wrapper/dists
distributionUrl=https\\://services.gradle.org/distributions/gradle-8.10.2-bin.zip
networkTimeout=10000
validateDistributionUrl=true
zipStoreBase=GRADLE_USER_HOME
zipStorePath=wrapper/dists
`,
  },
  {
    path: '.github/workflows/build-apk.yml',
    language: 'yaml',
    group: 'Gradle & Config',
    content: `name: Build Android APK

on:
  workflow_dispatch:
  push:
    branches: [ main, master ]

jobs:
  build-debug-apk:
    runs-on: ubuntu-latest

    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Set up JDK 17
        uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: '17'

      - name: Set up Android SDK
        uses: android-actions/setup-android@v3

      - name: Set up Gradle
        uses: gradle/actions/setup-gradle@v4
        with:
          gradle-version: '8.10.2'

      - name: Provide google-services.json
        env:
          GOOGLE_SERVICES_JSON: \${{ secrets.GOOGLE_SERVICES_JSON }}
        run: |
          if [ ! -f app/google-services.json ]; then
            if [ -n "$GOOGLE_SERVICES_JSON" ]; then
              printf '%s' "$GOOGLE_SERVICES_JSON" > app/google-services.json
            else
              echo "ERROR: Missing app/google-services.json. Commit it to the repo or add a GOOGLE_SERVICES_JSON repository secret."
              exit 1
            fi
          fi

      - name: Build Debug APK
        run: gradle --no-daemon assembleDebug

      - name: Upload Debug APK
        uses: actions/upload-artifact@v4
        with:
          name: DeskFlowHelpdesk-debug-apk
          path: app/build/outputs/apk/debug/app-debug.apk
          if-no-files-found: error
`,
  },
  {
    path: 'app/build.gradle.kts',
    language: 'gradle',
    group: 'Gradle & Config',
    content: `plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.android)
    alias(libs.plugins.kotlin.compose)
    alias(libs.plugins.google.services)
}

android {
    namespace = "com.deskflow.helpdesk"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.deskflow.helpdesk"
        minSdk = 26
        targetSdk = 35
        versionCode = 1
        versionName = "1.0.0"

        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
        resourceConfigurations += listOf("en", "ar")
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }

    buildFeatures {
        compose = true
        buildConfig = true
    }
}

dependencies {
    implementation(libs.androidx.core.ktx)
    implementation(libs.androidx.appcompat)
    implementation(libs.androidx.lifecycle.runtime.ktx)
    implementation(libs.androidx.lifecycle.viewmodel.compose)
    implementation(libs.androidx.activity.compose)

    implementation(platform(libs.androidx.compose.bom))
    implementation(libs.androidx.compose.ui)
    implementation(libs.androidx.compose.ui.graphics)
    implementation(libs.androidx.compose.ui.tooling.preview)
    implementation(libs.androidx.compose.material3)
    implementation(libs.androidx.compose.material.icons)
    implementation(libs.androidx.navigation.compose)

    // Firebase Auth, Firestore, Storage, Cloud Messaging
    implementation(platform(libs.firebase.bom))
    implementation(libs.firebase.auth.ktx)
    implementation(libs.firebase.firestore.ktx)
    implementation(libs.firebase.storage.ktx)
    implementation(libs.firebase.messaging.ktx)
    implementation(libs.kotlinx.coroutines.play.services)

    // Image loading for attached ticket photos
    implementation(libs.coil.compose)

    debugImplementation(libs.androidx.compose.ui.tooling)
}
`,
  },
  {
    path: 'app/proguard-rules.pro',
    language: 'properties',
    group: 'Gradle & Config',
    content: `# Keep Firestore POJO models intact during R8 minification
-keep class com.deskflow.helpdesk.model.** { *; }
-keepclassmembers class com.deskflow.helpdesk.model.** {
    public <init>(...);
    <fields>;
    <methods>;
}
`,
  },
  {
    path: 'app/src/main/AndroidManifest.xml',
    language: 'xml',
    group: 'Gradle & Config',
    content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />

    <application
        android:name=".DeskFlowApp"
        android:allowBackup="false"
        android:icon="@android:drawable/sym_def_app_icon"
        android:label="@string/app_name"
        android:localeConfig="@xml/locales_config"
        android:supportsRtl="true"
        android:theme="@style/Theme.DeskFlow">

        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:windowSoftInputMode="adjustResize">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

        <service
            android:name=".data.HelpdeskMessagingService"
            android:exported="false">
            <intent-filter>
                <action android:name="com.google.firebase.MESSAGING_EVENT" />
            </intent-filter>
        </service>

    </application>
</manifest>
`,
  },
  {
    path: 'app/src/main/res/xml/locales_config.xml',
    language: 'xml',
    group: 'Resources (EN / AR)',
    content: `<?xml version="1.0" encoding="utf-8"?>
<locale-config xmlns:android="http://schemas.android.com/apk/res/android">
    <locale android:name="en" />
    <locale android:name="ar" />
</locale-config>
`,
  },
  {
    path: 'app/src/main/res/values/themes.xml',
    language: 'xml',
    group: 'Resources (EN / AR)',
    content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="Theme.DeskFlow" parent="Theme.AppCompat.DayNight.NoActionBar">
        <item name="android:statusBarColor">#1D4ED8</item>
        <item name="android:navigationBarColor">#FFFFFF</item>
    </style>
</resources>
`,
  },
  {
    path: 'app/src/main/res/values/strings.xml',
    language: 'xml',
    group: 'Resources (EN / AR)',
    content: `<resources>
    <string name="app_name">DeskFlow Helpdesk</string>
    <string name="sign_in">Sign In</string>
    <string name="register">Create Account</string>
    <string name="email">Work Email</string>
    <string name="password">Password</string>
    <string name="full_name">Full Name</string>
    <string name="role_customer">Customer</string>
    <string name="role_engineer">IT Engineer</string>
    <string name="my_tickets">My Tickets</string>
    <string name="all_tickets">Support Queue</string>
    <string name="new_ticket">New Ticket</string>
    <string name="notifications">Notifications</string>
    <string name="ticket_title">Ticket Title</string>
    <string name="ticket_description">Problem Description</string>
    <string name="category">Category</string>
    <string name="priority">Priority</string>
    <string name="attach_photos">Attach Photos</string>
    <string name="submit_ticket">Submit Ticket</string>
    <string name="status">Status</string>
    <string name="status_open">Open</string>
    <string name="status_in_progress">In Progress</string>
    <string name="status_pending">Pending</string>
    <string name="status_resolved">Resolved</string>
    <string name="status_closed">Closed</string>
    <string name="resolution_notes">Resolution Notes</string>
    <string name="save_updates">Save Ticket Updates</string>
    <string name="technical_feedback">Technical Feedback</string>
    <string name="internal_note">Internal engineer note</string>
    <string name="send">Send</string>
    <string name="ticket_history">Ticket History</string>
    <string name="sign_out">Sign Out</string>
    <string name="empty_tickets">No tickets found.</string>
    <string name="empty_notifications">No notifications yet.</string>
    <string name="mark_all_read">Mark all read</string>
    <string name="switch_language">العربية</string>
</resources>
`,
  },
  {
    path: 'app/src/main/res/values-ar/strings.xml',
    language: 'xml',
    group: 'Resources (EN / AR)',
    content: `<resources>
    <string name="app_name">ديسك فلو للدعم الفني</string>
    <string name="sign_in">تسجيل الدخول</string>
    <string name="register">إنشاء حساب</string>
    <string name="email">البريد الإلكتروني</string>
    <string name="password">كلمة المرور</string>
    <string name="full_name">الاسم الكامل</string>
    <string name="role_customer">عميل</string>
    <string name="role_engineer">مهندس تقني</string>
    <string name="my_tickets">تذاكري</string>
    <string name="all_tickets">قائمة التذاكر</string>
    <string name="new_ticket">تذكرة جديدة</string>
    <string name="notifications">الإشعارات</string>
    <string name="ticket_title">عنوان التذكرة</string>
    <string name="ticket_description">وصف المشكلة</string>
    <string name="category">التصنيف</string>
    <string name="priority">الأولوية</string>
    <string name="attach_photos">إرفاق صور</string>
    <string name="submit_ticket">إرسال التذكرة</string>
    <string name="status">الحالة</string>
    <string name="status_open">مفتوحة</string>
    <string name="status_in_progress">قيد المعالجة</string>
    <string name="status_pending">معلقة</string>
    <string name="status_resolved">تم الحل</string>
    <string name="status_closed">مغلقة</string>
    <string name="resolution_notes">ملاحظات الحل</string>
    <string name="save_updates">حفظ تحديثات التذكرة</string>
    <string name="technical_feedback">الملاحظات الفنية</string>
    <string name="internal_note">ملاحظة داخلية للمهندسين فقط</string>
    <string name="send">إرسال</string>
    <string name="ticket_history">سجل التعديلات</string>
    <string name="sign_out">تسجيل الخروج</string>
    <string name="empty_tickets">لا توجد تذاكر حالياً.</string>
    <string name="empty_notifications">لا توجد إشعارات بعد.</string>
    <string name="mark_all_read">تحديد الكل كمقروء</string>
    <string name="switch_language">English</string>
</resources>
`,
  },
  {
    path: 'firebase.json',
    language: 'json',
    group: 'Firebase & Security',
    content: `{
  "firestore": {
    "rules": "firestore.rules"
  },
  "storage": {
    "rules": "storage.rules"
  }
}
`,
  },
  {
    path: 'README.md',
    language: 'markdown',
    group: 'Firebase & Security',
    content: `# DeskFlow IT Helpdesk — Android Studio Project (Kotlin + Jetpack Compose + Firebase)

## 1. Prerequisites
- **Android Studio Ladybug (2024.2.1+)** or newer
- **JDK 17** (bundled with Android Studio)
- **Firebase Project** (Blaze/Spark plan with Auth, Firestore, Storage, and optional FCM)

## 2. Connect Your Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com/) and open your project (\`inbound-column-461319-j0\`) or create a new project.
2. Add an **Android App** with package name:
   \`com.deskflow.helpdesk\`
3. Download **\`google-services.json\`** and place it in:
   \`app/google-services.json\`
4. In Firebase Console, enable:
   - **Authentication → Sign-in method → Email/Password**
   - **Cloud Firestore** (preconfigured database ID in \`FirebaseRepository.kt\`: \`ai-studio-remixdeskflowith-7fb900a7-eee6-4c3a-86ce-d14d7f3700e9\`)
   - **Firebase Storage** (for ticket photo attachments)
   - **Firebase Cloud Messaging** (for background push notifications)

## 3. Deploy Backend Security Rules
From the project root using Firebase CLI:
\`\`\`bash
npm install -g firebase-tools
firebase login
firebase deploy --only firestore:rules,storage
\`\`\`

## 4. Grant IT Engineer Access
Customers register with \`role: "customer"\` automatically. To promote a verified user to **IT Engineer**, create a document in Cloud Firestore:
- Collection: \`engineers\`
- Document ID: \`<User's Firebase Auth UID>\`
- Fields:
  - \`uid\`: string (matches doc ID)
  - \`displayName\`: string
  - \`specialty\`: string (e.g., \`"Network & Security"\`)
  - \`active\`: boolean (\`true\`)
  - \`addedAt\`: timestamp (Server Timestamp)

## 5. Build the APK (2 Options)

### Option A: Cloud Build via GitHub Actions (No Android Studio Required)
1. Push this extracted folder to a GitHub repository.
2. Either commit \`app/google-services.json\` (private repo) **or** save its contents as a repository secret named \`GOOGLE_SERVICES_JSON\`.
3. Open the **Actions** tab → **Build Android APK** → **Run workflow**.
4. Download **\`DeskFlowHelpdesk-debug-apk\`** from the workflow run artifacts to get \`app-debug.apk\`.

### Option B: Local Build in Android Studio
1. Open this folder in **Android Studio** and wait for **Gradle Sync**.
2. Click **Build → Build Bundle(s) / APK(s) → Build APK(s)** (or run \`gradle assembleDebug\` in Terminal).
3. Output APK: \`app/build/outputs/apk/debug/app-debug.apk\`
4. Install directly on a USB-connected phone (API 26+):
   \`\`\`bash
   adb install -r app/build/outputs/apk/debug/app-debug.apk
   \`\`\`

## 6. English & Arabic (RTL) Support
The app uses AndroidX per-app locales (\`locales_config.xml\`) with full RTL layout mirroring via \`values/strings.xml\` and \`values-ar/strings.xml\`. Tap the language toggle button in the top bar at any time to switch between English and Arabic.
`,
  },
];
