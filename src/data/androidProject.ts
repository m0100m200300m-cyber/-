export interface AndroidSourceFile {
  name: string;
  path: string;
  description: string;
  content: string;
}

export const ANDROID_ZIP_NAME = 'router-control-multi-android.zip';

export const ANDROID_PROJECT_FILES: AndroidSourceFile[] = [
  {
    name: 'README-BUILD-APK.txt',
    path: 'README-BUILD-APK.txt',
    description: 'خطوات بسيطة لإخراج ملف APK جاهز للتثبيت على هاتفك بدون تثبيت Android Studio.',
    content: `طريقة استخراج ملف APK جاهز للتثبيت على الهاتف (4 خطوات فقط):

1. فك الضغط عن هذا الملف.
2. أنشئ مستودعاً جديداً (Repository) على حسابك في GitHub وارفع كل الملفات الموجودة هنا بداخله (شاملة مجلد .github).
3. ادخل تبويب Actions داخل GitHub — سيبدأ بناء التطبيق تلقائياً (يستغرق دقيقتين تقريباً).
4. عند انتهاء البناء، اضغط على الملف الناتج "router-control-apk" لتحميل app-debug.apk وثبّته مباشرة على تليفونك.

بعد التثبيت:
- افتح التطبيق وأنت متصل بنفس شبكة الواي فاي.
- سيكتشف عنوان الراوتر تلقائياً (192.168.1.1 أو 192.168.0.1).
- اختر نوع الراوتر (WE/Huawei HG630 V2 أو ZTE H168N أو TP-Link أو MikroTik) وسجّل الدخول مباشرة بدون أي جسر أو Node.js!`,
  },
  {
    name: 'build-apk.yml',
    path: '.github/workflows/build-apk.yml',
    description: 'ملف بناء تلقائي على GitHub Actions يُخرج لك ملف app-debug.apk جاهزاً للتثبيت.',
    content: `name: Build Router Control APK

on:
  push:
    branches: [ main, master ]
  workflow_dispatch:

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Set up JDK 17
        uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: '17'

      - name: Setup Android SDK
        uses: android-actions/setup-android@v3

      - name: Install SDK Platform 34
        run: sdkmanager "platforms;android-34" "build-tools;34.0.0"

      - name: Setup Gradle
        uses: gradle/actions/setup-gradle@v4
        with:
          gradle-version: '8.7'

      - name: Build Debug APK
        run: gradle assembleDebug --no-daemon --stacktrace

      - name: Upload APK
        uses: actions/upload-artifact@v4
        with:
          name: router-control-apk
          path: app/build/outputs/apk/debug/app-debug.apk
`,
  },
  {
    name: 'gradle.properties',
    path: 'gradle.properties',
    description: 'إعدادات Gradle الضرورية لتفعيل AndroidX والذاكرة عند بناء الـ APK.',
    content: `org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
android.useAndroidX=true
android.nonTransitiveRClass=true
kotlin.code.style=official
`,
  },
  {
    name: 'strings.xml',
    path: 'app/src/main/res/values/strings.xml',
    description: 'اسم التطبيق بالعربية.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">راوتر كنترول</string>
</resources>
`,
  },
  {
    name: 'settings.gradle.kts',
    path: 'settings.gradle.kts',
    description: 'إعداد مشروع Gradle.',
    content: `pluginManagement {
    repositories {
        google()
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
rootProject.name = "RouterControl"
include(":app")
`,
  },
  {
    name: 'build.gradle.kts (root)',
    path: 'build.gradle.kts',
    description: 'إصدارات Android Gradle Plugin وKotlin.',
    content: `plugins {
    id("com.android.application") version "8.5.2" apply false
    id("org.jetbrains.kotlin.android") version "1.9.24" apply false
}
`,
  },
  {
    name: 'app/build.gradle.kts',
    path: 'app/build.gradle.kts',
    description: 'إعدادات التطبيق والمكتبات (OkHttp وCoroutines وEncryptedSharedPreferences).',
    content: `plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "com.routercontrol"
    compileSdk = 34

    defaultConfig {
        applicationId = "com.routercontrol"
        minSdk = 24
        targetSdk = 34
        versionCode = 1
        versionName = "1.0.0"
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions {
        jvmTarget = "17"
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.13.1")
    implementation("androidx.appcompat:appcompat:1.7.0")
    implementation("com.google.android.material:material:1.12.0")
    implementation("com.squareup.okhttp3:okhttp:4.12.0")
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-android:1.8.1")
    implementation("androidx.security:security-crypto:1.1.0-alpha06")
}
`,
  },
  {
    name: 'AndroidManifest.xml',
    path: 'app/src/main/AndroidManifest.xml',
    description: 'صلاحيات الواي فاي والشبكة مع السماح بالاتصال المحلي HTTP (192.168.1.1).',
    content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
    <uses-permission android:name="android.permission.ACCESS_WIFI_STATE" />

    <application
        android:allowBackup="false"
        android:label="راوتر كنترول"
        android:supportsRtl="true"
        android:usesCleartextTraffic="true"
        android:theme="@style/Theme.Material3.DayNight.NoActionBar">

        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:windowSoftInputMode="adjustResize">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>
`,
  },
  {
    name: 'RouterAdapter.kt',
    path: 'app/src/main/java/com/routercontrol/RouterAdapter.kt',
    description: 'واجهة موحّدة (Adapter Pattern) تدعم إضافة أي نوع راوتر جديد بسهولة.',
    content: `package com.routercontrol

enum class RouterVendor(val displayName: String, val defaultIp: String) {
    HUAWEI_HG630("WE / Huawei HG630 V2", "192.168.1.1"),
    ZTE_H168N("ZTE ZXHN H168N", "192.168.1.1"),
    TP_LINK("TP-Link Archer / WR", "192.168.0.1"),
    MIKROTIK("MikroTik RouterOS", "192.168.88.1"),
}

data class RouterActionResult(
    val ok: Boolean,
    val message: String,
    val rawResponse: String = "",
    val statusCode: Int = 0,
)

interface RouterAdapter {
    val vendor: RouterVendor
    suspend fun login(ip: String, user: String, pass: String): RouterActionResult
    suspend fun getDevices(ip: String): RouterActionResult
    suspend fun setMacBlocked(ip: String, mac: String, block: Boolean): RouterActionResult
    suspend fun updateWifi(ip: String, ssid: String, password: String, hidden: Boolean): RouterActionResult
    suspend fun reboot(ip: String): RouterActionResult
}
`,
  },
  {
    name: 'HuaweiHG630Adapter.kt',
    path: 'app/src/main/java/com/routercontrol/adapters/HuaweiHG630Adapter.kt',
    description: 'مُحوّل WE / Huawei HG630 V2 (JSON + CSRF Token + Cookie).',
    content: `package com.routercontrol.adapters

import com.routercontrol.RouterActionResult
import com.routercontrol.RouterAdapter
import com.routercontrol.RouterVendor
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import org.json.JSONObject

class HuaweiHG630Adapter(private val client: OkHttpClient) : RouterAdapter {
    override val vendor = RouterVendor.HUAWEI_HG630
    private var csrfToken = ""
    private val jsonType = "application/json; charset=UTF-8".toMediaType()

    private fun extractCsrf(html: String): String {
        val m = Regex("""csrf_token["']\\s+content=["']([^"']+)["']""").find(html)
        return m?.groupValues?.getOrNull(1).orEmpty()
    }

    override suspend fun login(ip: String, user: String, pass: String): RouterActionResult =
        withContext(Dispatchers.IO) {
            runCatching {
                val base = "http://$ip"
                val homeHtml = client.newCall(Request.Builder().url("$base/").build())
                    .execute().use { it.body?.string().orEmpty() }
                csrfToken = extractCsrf(homeHtml)

                val body = JSONObject()
                    .put("UserName", user)
                    .put("Password", pass)
                    .toString()

                val req = Request.Builder()
                    .url("$base/api/system/user_login")
                    .addHeader("X-Requested-With", "XMLHttpRequest")
                    .addHeader("Referer", "$base/")
                    .apply { if (csrfToken.isNotEmpty()) addHeader("X-CSRF-Token", csrfToken) }
                    .post(body.toRequestBody(jsonType))
                    .build()

                client.newCall(req).execute().use { resp ->
                    val raw = resp.body?.string().orEmpty()
                    val ok = resp.isSuccessful &&
                        (raw.contains("\\"ok\\"") || raw.contains("\\"errcode\\":0") || raw.contains("csrf_token"))
                    RouterActionResult(
                        ok = ok,
                        message = if (ok) "تم الدخول إلى WE / Huawei HG630 V2" else "رفض الراوتر بيانات الدخول (HTTP \${resp.code})",
                        rawResponse = raw.take(1500),
                        statusCode = resp.code,
                    )
                }
            }.getOrElse {
                RouterActionResult(false, "تعذر الوصول للراوتر: \${it.message}")
            }
        }

    override suspend fun getDevices(ip: String): RouterActionResult = withContext(Dispatchers.IO) {
        runCatching {
            val req = Request.Builder()
                .url("http://$ip/api/system/HostInfo")
                .addHeader("X-Requested-With", "XMLHttpRequest")
                .get()
                .build()
            client.newCall(req).execute().use { resp ->
                val raw = resp.body?.string().orEmpty()
                RouterActionResult(resp.isSuccessful, "تم جلب قائمة الأجهزة", raw.take(2500), resp.code)
            }
        }.getOrElse { RouterActionResult(false, "خطأ في قراءة الأجهزة: \${it.message}") }
    }

    override suspend fun setMacBlocked(ip: String, mac: String, block: Boolean): RouterActionResult =
        withContext(Dispatchers.IO) {
            runCatching {
                val payload = JSONObject()
                    .put("Mode", "Blacklist")
                    .put("Action", if (block) "ADD" else "DELETE")
                    .put("MACAddress", mac.uppercase())
                    .toString()
                val req = Request.Builder()
                    .url("http://$ip/api/ntwk/wlanmacfilter")
                    .addHeader("X-Requested-With", "XMLHttpRequest")
                    .apply { if (csrfToken.isNotEmpty()) addHeader("X-CSRF-Token", csrfToken) }
                    .post(payload.toRequestBody(jsonType))
                    .build()
                client.newCall(req).execute().use { resp ->
                    RouterActionResult(
                        resp.isSuccessful,
                        if (block) "تم إرسال أمر حظر $mac" else "تم إرسال أمر فك حظر $mac",
                        resp.body?.string().orEmpty().take(1200),
                        resp.code,
                    )
                }
            }.getOrElse { RouterActionResult(false, "فشل تحديث MAC Filter: \${it.message}") }
        }

    override suspend fun updateWifi(
        ip: String,
        ssid: String,
        password: String,
        hidden: Boolean
    ): RouterActionResult = withContext(Dispatchers.IO) {
        runCatching {
            val payload = JSONObject()
                .put("Ssid", ssid)
                .put("PreSharedKey", password)
                .put("HideBroadcast", hidden)
                .toString()
            val req = Request.Builder()
                .url("http://$ip/api/ntwk/wlanbasic")
                .addHeader("X-Requested-With", "XMLHttpRequest")
                .apply { if (csrfToken.isNotEmpty()) addHeader("X-CSRF-Token", csrfToken) }
                .post(payload.toRequestBody(jsonType))
                .build()
            client.newCall(req).execute().use { resp ->
                RouterActionResult(
                    resp.isSuccessful,
                    "تم إرسال إعدادات الواي فاي الجديدة",
                    resp.body?.string().orEmpty().take(1200),
                    resp.code,
                )
            }
        }.getOrElse { RouterActionResult(false, "فشل تحديث الواي فاي: \${it.message}") }
    }

    override suspend fun reboot(ip: String): RouterActionResult = withContext(Dispatchers.IO) {
        runCatching {
            val req = Request.Builder()
                .url("http://$ip/api/service/reboot.cgi")
                .addHeader("X-Requested-With", "XMLHttpRequest")
                .apply { if (csrfToken.isNotEmpty()) addHeader("X-CSRF-Token", csrfToken) }
                .post("{}".toRequestBody(jsonType))
                .build()
            client.newCall(req).execute().use { resp ->
                RouterActionResult(resp.isSuccessful, "تم إرسال أمر إعادة التشغيل", resp.body?.string().orEmpty(), resp.code)
            }
        }.getOrElse { RouterActionResult(false, "فشلت إعادة التشغيل: \${it.message}") }
    }
}
`,
  },
  {
    name: 'ZteH168NAdapter.kt',
    path: 'app/src/main/java/com/routercontrol/adapters/ZteH168NAdapter.kt',
    description: 'مُحوّل ZTE ZXHN H168N (_sessionTOKEN + Form POST).',
    content: `package com.routercontrol.adapters

import com.routercontrol.RouterActionResult
import com.routercontrol.RouterAdapter
import com.routercontrol.RouterVendor
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import okhttp3.FormBody
import okhttp3.OkHttpClient
import okhttp3.Request

class ZteH168NAdapter(private val client: OkHttpClient) : RouterAdapter {
    override val vendor = RouterVendor.ZTE_H168N
    private var sessionToken = ""

    private fun extractToken(html: String): String {
        val m = Regex("""_sessionTOKEN["']\\s*[:=]\\s*["']([^"']+)["']""").find(html)
            ?: Regex("""name=["']_sessionTOKEN["'][^>]*value=["']([^"']+)["']""").find(html)
        return m?.groupValues?.getOrNull(1).orEmpty()
    }

    override suspend fun login(ip: String, user: String, pass: String): RouterActionResult =
        withContext(Dispatchers.IO) {
            runCatching {
                val base = "http://$ip"
                val homeHtml = client.newCall(Request.Builder().url("$base/").build())
                    .execute().use { it.body?.string().orEmpty() }
                sessionToken = extractToken(homeHtml)

                val form = FormBody.Builder()
                    .add("action", "login")
                    .add("Username", user)
                    .add("Password", pass)
                    .add("_sessionTOKEN", sessionToken)
                    .build()

                val req = Request.Builder()
                    .url("$base/common_page/login_lua.lua")
                    .addHeader("Referer", "$base/")
                    .post(form)
                    .build()

                client.newCall(req).execute().use { resp ->
                    val raw = resp.body?.string().orEmpty()
                    val ok = resp.isSuccessful && !raw.contains("login_error", ignoreCase = true)
                    RouterActionResult(
                        ok = ok,
                        message = if (ok) "تم الاتصال بـ ZTE H168N" else "فشل الدخول (راجع تشفير الفيرموير أو كلمة المرور)",
                        rawResponse = raw.take(1500),
                        statusCode = resp.code,
                    )
                }
            }.getOrElse { RouterActionResult(false, "تعذر الوصول لـ ZTE: \${it.message}") }
        }

    override suspend fun getDevices(ip: String): RouterActionResult = withContext(Dispatchers.IO) {
        runCatching {
            val req = Request.Builder()
                .url("http://$ip/common_page/home_AssociateDevs_lua.lua")
                .get()
                .build()
            client.newCall(req).execute().use { resp ->
                RouterActionResult(resp.isSuccessful, "استجابة الأجهزة (ZTE)", resp.body?.string().orEmpty().take(2500), resp.code)
            }
        }.getOrElse { RouterActionResult(false, "خطأ في قراءة الأجهزة: \${it.message}") }
    }

    override suspend fun setMacBlocked(ip: String, mac: String, block: Boolean): RouterActionResult =
        withContext(Dispatchers.IO) {
            runCatching {
                val form = FormBody.Builder()
                    .add("IF_ACTION", if (block) "Apply" else "Delete")
                    .add("MACAddress", mac.uppercase())
                    .add("_sessionTOKEN", sessionToken)
                    .build()
                val req = Request.Builder()
                    .url("http://$ip/common_page/wlan_macfilter_lua.lua")
                    .post(form)
                    .build()
                client.newCall(req).execute().use { resp ->
                    RouterActionResult(resp.isSuccessful, "تم إرسال قاعدة MAC Filter", resp.body?.string().orEmpty().take(1200), resp.code)
                }
            }.getOrElse { RouterActionResult(false, "فشل تحديث MAC Filter: \${it.message}") }
        }

    override suspend fun updateWifi(
        ip: String,
        ssid: String,
        password: String,
        hidden: Boolean
    ): RouterActionResult = withContext(Dispatchers.IO) {
        runCatching {
            val form = FormBody.Builder()
                .add("ESSID", ssid)
                .add("KeyPassphrase", password)
                .add("ESSIDHideEnable", if (hidden) "1" else "0")
                .add("_sessionTOKEN", sessionToken)
                .build()
            val req = Request.Builder()
                .url("http://$ip/common_page/wlan_basic_lua.lua")
                .post(form)
                .build()
            client.newCall(req).execute().use { resp ->
                RouterActionResult(resp.isSuccessful, "تم إرسال إعدادات الواي فاي (ZTE)", resp.body?.string().orEmpty().take(1200), resp.code)
            }
        }.getOrElse { RouterActionResult(false, "فشل تحديث الواي فاي: \${it.message}") }
    }

    override suspend fun reboot(ip: String): RouterActionResult = withContext(Dispatchers.IO) {
        runCatching {
            val form = FormBody.Builder()
                .add("IF_ACTION", "devrestart")
                .add("_sessionTOKEN", sessionToken)
                .build()
            val req = Request.Builder()
                .url("http://$ip/common_page/dev_restart_lua.lua")
                .post(form)
                .build()
            client.newCall(req).execute().use { resp ->
                RouterActionResult(resp.isSuccessful, "تم إرسال أمر إعادة التشغيل (ZTE)", resp.body?.string().orEmpty(), resp.code)
            }
        }.getOrElse { RouterActionResult(false, "فشلت إعادة التشغيل: \${it.message}") }
    }
}
`,
  },
  {
    name: 'TpLinkAdapter.kt',
    path: 'app/src/main/java/com/routercontrol/adapters/TpLinkAdapter.kt',
    description: 'مُحوّل TP-Link Archer / WR (stok token).',
    content: `package com.routercontrol.adapters

import com.routercontrol.RouterActionResult
import com.routercontrol.RouterAdapter
import com.routercontrol.RouterVendor
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import okhttp3.FormBody
import okhttp3.OkHttpClient
import okhttp3.Request
import org.json.JSONObject

class TpLinkAdapter(private val client: OkHttpClient) : RouterAdapter {
    override val vendor = RouterVendor.TP_LINK
    private var stok = ""

    override suspend fun login(ip: String, user: String, pass: String): RouterActionResult =
        withContext(Dispatchers.IO) {
            runCatching {
                val form = FormBody.Builder()
                    .add("operation", "login")
                    .add("username", user)
                    .add("password", pass)
                    .build()
                val req = Request.Builder()
                    .url("http://$ip/cgi-bin/luci/;stok=/login?form=login")
                    .post(form)
                    .build()
                client.newCall(req).execute().use { resp ->
                    val raw = resp.body?.string().orEmpty()
                    val json = runCatching { JSONObject(raw) }.getOrNull()
                    stok = json?.optJSONObject("data")?.optString("stok").orEmpty()
                    val ok = resp.isSuccessful && stok.isNotEmpty()
                    RouterActionResult(
                        ok = ok,
                        message = if (ok) "تم الدخول إلى TP-Link" else "قد يتطلب هذا الموديل تشفير AES في صفحة الدخول — استخدم زر فتح صفحة الراوتر المدمجة.",
                        rawResponse = raw.take(1500),
                        statusCode = resp.code,
                    )
                }
            }.getOrElse { RouterActionResult(false, "تعذر الوصول لـ TP-Link: \${it.message}") }
        }

    override suspend fun getDevices(ip: String): RouterActionResult = withContext(Dispatchers.IO) {
        runCatching {
            val req = Request.Builder()
                .url("http://$ip/cgi-bin/luci/;stok=$stok/admin/dhcps?form=client&operation=load")
                .get()
                .build()
            client.newCall(req).execute().use { resp ->
                RouterActionResult(resp.isSuccessful, "الأجهزة المتصلة (TP-Link)", resp.body?.string().orEmpty().take(2500), resp.code)
            }
        }.getOrElse { RouterActionResult(false, "خطأ في قراءة الأجهزة: \${it.message}") }
    }

    override suspend fun setMacBlocked(ip: String, mac: String, block: Boolean): RouterActionResult =
        withContext(Dispatchers.IO) {
            runCatching {
                val form = FormBody.Builder()
                    .add("operation", if (block) "insert" else "remove")
                    .add("mac", mac.uppercase())
                    .build()
                val req = Request.Builder()
                    .url("http://$ip/cgi-bin/luci/;stok=$stok/admin/access_control?form=black_list")
                    .post(form)
                    .build()
                client.newCall(req).execute().use { resp ->
                    RouterActionResult(resp.isSuccessful, "تم إرسال قاعدة الحظر (TP-Link)", resp.body?.string().orEmpty().take(1200), resp.code)
                }
            }.getOrElse { RouterActionResult(false, "فشل تحديث الحظر: \${it.message}") }
        }

    override suspend fun updateWifi(
        ip: String,
        ssid: String,
        password: String,
        hidden: Boolean
    ): RouterActionResult = withContext(Dispatchers.IO) {
        runCatching {
            val form = FormBody.Builder()
                .add("operation", "write")
                .add("ssid", ssid)
                .add("psk_key", password)
                .add("hidden", if (hidden) "on" else "off")
                .build()
            val req = Request.Builder()
                .url("http://$ip/cgi-bin/luci/;stok=$stok/admin/wireless?form=wireless_2g")
                .post(form)
                .build()
            client.newCall(req).execute().use { resp ->
                RouterActionResult(resp.isSuccessful, "تم إرسال إعدادات الواي فاي (TP-Link)", resp.body?.string().orEmpty().take(1200), resp.code)
            }
        }.getOrElse { RouterActionResult(false, "فشل تحديث الواي فاي: \${it.message}") }
    }

    override suspend fun reboot(ip: String): RouterActionResult = withContext(Dispatchers.IO) {
        runCatching {
            val form = FormBody.Builder().add("operation", "write").build()
            val req = Request.Builder()
                .url("http://$ip/cgi-bin/luci/;stok=$stok/admin/system?form=reboot")
                .post(form)
                .build()
            client.newCall(req).execute().use { resp ->
                RouterActionResult(resp.isSuccessful, "تم إرسال أمر إعادة التشغيل (TP-Link)", resp.body?.string().orEmpty(), resp.code)
            }
        }.getOrElse { RouterActionResult(false, "فشلت إعادة التشغيل: \${it.message}") }
    }
}
`,
  },
  {
    name: 'MikroTikAdapter.kt',
    path: 'app/src/main/java/com/routercontrol/adapters/MikroTikAdapter.kt',
    description: 'مُحوّل MikroTik RouterOS REST API الرسمي.',
    content: `package com.routercontrol.adapters

import android.util.Base64
import com.routercontrol.RouterActionResult
import com.routercontrol.RouterAdapter
import com.routercontrol.RouterVendor
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import org.json.JSONObject

class MikroTikAdapter(private val client: OkHttpClient) : RouterAdapter {
    override val vendor = RouterVendor.MIKROTIK
    private var authHeader = ""
    private val jsonType = "application/json".toMediaType()

    override suspend fun login(ip: String, user: String, pass: String): RouterActionResult =
        withContext(Dispatchers.IO) {
            runCatching {
                val rawCreds = "$user:$pass".toByteArray(Charsets.UTF_8)
                authHeader = "Basic " + Base64.encodeToString(rawCreds, Base64.NO_WRAP)
                val req = Request.Builder()
                    .url("http://$ip/rest/system/identity")
                    .addHeader("Authorization", authHeader)
                    .get()
                    .build()
                client.newCall(req).execute().use { resp ->
                    val raw = resp.body?.string().orEmpty()
                    RouterActionResult(
                        ok = resp.isSuccessful,
                        message = if (resp.isSuccessful) "تم الدخول إلى MikroTik" else "بيانات الدخول مرفوضة (HTTP \${resp.code})",
                        rawResponse = raw.take(1500),
                        statusCode = resp.code,
                    )
                }
            }.getOrElse { RouterActionResult(false, "تعذر الوصول إلى MikroTik: \${it.message}") }
        }

    override suspend fun getDevices(ip: String): RouterActionResult = withContext(Dispatchers.IO) {
        runCatching {
            val req = Request.Builder()
                .url("http://$ip/rest/ip/dhcp-server/lease")
                .addHeader("Authorization", authHeader)
                .get()
                .build()
            client.newCall(req).execute().use { resp ->
                RouterActionResult(resp.isSuccessful, "الأجهزة المتصلة (DHCP Leases)", resp.body?.string().orEmpty().take(3000), resp.code)
            }
        }.getOrElse { RouterActionResult(false, "خطأ في قراءة الأجهزة: \${it.message}") }
    }

    override suspend fun setMacBlocked(ip: String, mac: String, block: Boolean): RouterActionResult =
        withContext(Dispatchers.IO) {
            runCatching {
                val payload = JSONObject()
                    .put("chain", "forward")
                    .put("src-mac-address", mac.uppercase())
                    .put("action", if (block) "drop" else "accept")
                    .put("comment", "RouterControl")
                    .toString()
                val req = Request.Builder()
                    .url("http://$ip/rest/ip/firewall/filter/add")
                    .addHeader("Authorization", authHeader)
                    .post(payload.toRequestBody(jsonType))
                    .build()
                client.newCall(req).execute().use { resp ->
                    RouterActionResult(resp.isSuccessful, "تم تحديث قاعدة الجدار الناري", resp.body?.string().orEmpty().take(1200), resp.code)
                }
            }.getOrElse { RouterActionResult(false, "فشل تحديث الحظر: \${it.message}") }
        }

    override suspend fun updateWifi(
        ip: String,
        ssid: String,
        password: String,
        hidden: Boolean
    ): RouterActionResult = withContext(Dispatchers.IO) {
        runCatching {
            val payload = JSONObject()
                .put("ssid", ssid)
                .put("hide-ssid", hidden)
                .toString()
            val req = Request.Builder()
                .url("http://$ip/rest/interface/wireless/set")
                .addHeader("Authorization", authHeader)
                .post(payload.toRequestBody(jsonType))
                .build()
            client.newCall(req).execute().use { resp ->
                RouterActionResult(resp.isSuccessful, "تم إرسال إعدادات الواي فاي (MikroTik)", resp.body?.string().orEmpty().take(1200), resp.code)
            }
        }.getOrElse { RouterActionResult(false, "فشل تحديث الواي فاي: \${it.message}") }
    }

    override suspend fun reboot(ip: String): RouterActionResult = withContext(Dispatchers.IO) {
        runCatching {
            val req = Request.Builder()
                .url("http://$ip/rest/system/reboot")
                .addHeader("Authorization", authHeader)
                .post("{}".toRequestBody(jsonType))
                .build()
            client.newCall(req).execute().use { resp ->
                RouterActionResult(resp.isSuccessful, "تم إرسال أمر إعادة التشغيل (MikroTik)", resp.body?.string().orEmpty(), resp.code)
            }
        }.getOrElse { RouterActionResult(false, "فشلت إعادة التشغيل: \${it.message}") }
    }
}
`,
  },
  {
    name: 'SecurePrefs.kt',
    path: 'app/src/main/java/com/routercontrol/SecurePrefs.kt',
    description: 'حفظ بيانات الدخول مشفرة داخل الهاتف عبر EncryptedSharedPreferences.',
    content: `package com.routercontrol

import android.content.Context
import androidx.security.crypto.EncryptedSharedPreferences
import androidx.security.crypto.MasterKey

class SecurePrefs(context: Context) {
    private val masterKey = MasterKey.Builder(context)
        .setKeyScheme(MasterKey.KeyScheme.AES256_GCM)
        .build()

    private val prefs = EncryptedSharedPreferences.create(
        context,
        "router_secure_prefs",
        masterKey,
        EncryptedSharedPreferences.PrefKeyEncryptionScheme.AES256_SIV,
        EncryptedSharedPreferences.PrefValueEncryptionScheme.AES256_GCM
    )

    fun save(ip: String, user: String, pass: String, vendorName: String) {
        prefs.edit()
            .putString("ip", ip)
            .putString("user", user)
            .putString("pass", pass)
            .putString("vendor", vendorName)
            .apply()
    }

    fun getIp(): String = prefs.getString("ip", "").orEmpty()
    fun getUser(): String = prefs.getString("user", "admin").orEmpty()
    fun getPass(): String = prefs.getString("pass", "").orEmpty()
    fun getVendor(): RouterVendor {
        val name = prefs.getString("vendor", RouterVendor.HUAWEI_HG630.name)
        return runCatching { RouterVendor.valueOf(name!!) }.getOrDefault(RouterVendor.HUAWEI_HG630)
    }
}
`,
  },
  {
    name: 'MainActivity.kt',
    path: 'app/src/main/java/com/routercontrol/MainActivity.kt',
    description: 'الشاشة الرئيسية الكاملة بالعربية: اكتشاف IP تلقائياً، اختيار نوع الراوتر، دخول حقيقي، أجهزة، حظر MAC، واي فاي، إعادة تشغيل، ومتصفح مدمج احتياطي.',
    content: `package com.routercontrol

import android.content.Context
import android.graphics.Typeface
import android.net.ConnectivityManager
import android.os.Bundle
import android.text.InputType
import android.view.View
import android.view.ViewGroup
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.*
import androidx.appcompat.app.AppCompatActivity
import com.routercontrol.adapters.HuaweiHG630Adapter
import com.routercontrol.adapters.MikroTikAdapter
import com.routercontrol.adapters.TpLinkAdapter
import com.routercontrol.adapters.ZteH168NAdapter
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancel
import kotlinx.coroutines.launch
import okhttp3.Cookie
import okhttp3.CookieJar
import okhttp3.HttpUrl
import okhttp3.OkHttpClient
import java.util.concurrent.TimeUnit

class MainActivity : AppCompatActivity() {
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.Main)
    private val cookieStore = mutableMapOf<String, MutableList<Cookie>>()

    private val client = OkHttpClient.Builder()
        .connectTimeout(8, TimeUnit.SECONDS)
        .readTimeout(12, TimeUnit.SECONDS)
        .cookieJar(object : CookieJar {
            override fun saveFromResponse(url: HttpUrl, cookies: List<Cookie>) {
                cookieStore[url.host] = cookies.toMutableList()
            }
            override fun loadForRequest(url: HttpUrl): List<Cookie> =
                cookieStore[url.host] ?: emptyList()
        })
        .build()

    private lateinit var prefs: SecurePrefs
    private lateinit var adapter: RouterAdapter

    private fun buildAdapter(vendor: RouterVendor): RouterAdapter = when (vendor) {
        RouterVendor.HUAWEI_HG630 -> HuaweiHG630Adapter(client)
        RouterVendor.ZTE_H168N -> ZteH168NAdapter(client)
        RouterVendor.TP_LINK -> TpLinkAdapter(client)
        RouterVendor.MIKROTIK -> MikroTikAdapter(client)
    }

    private fun detectGatewayIp(): String {
        val cm = getSystemService(Context.CONNECTIVITY_SERVICE) as ConnectivityManager
        val net = cm.activeNetwork ?: return "192.168.1.1"
        val props = cm.getLinkProperties(net) ?: return "192.168.1.1"
        return props.routes.firstOrNull { it.isDefaultRoute && it.gateway != null }
            ?.gateway?.hostAddress ?: "192.168.1.1"
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        prefs = SecurePrefs(this)
        window.decorView.layoutDirection = View.LAYOUT_DIRECTION_RTL

        val root = ScrollView(this)
        val box = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(48, 56, 48, 56)
        }
        root.addView(box)

        val title = TextView(this).apply {
            text = "راوتر كنترول"
            textSize = 24f
            setTypeface(null, Typeface.BOLD)
        }
        val subtitle = TextView(this).apply {
            text = "اتصال مباشر بالراوتر على شبكة الواي فاي بدون أي سيرفر أو وسيط."
            textSize = 13f
            setPadding(0, 8, 0, 28)
        }

        val vendorSpinner = Spinner(this)
        val vendors = RouterVendor.values()
        vendorSpinner.adapter = ArrayAdapter(
            this,
            android.R.layout.simple_spinner_dropdown_item,
            vendors.map { it.displayName }
        )
        val savedVendor = prefs.getVendor()
        vendorSpinner.setSelection(vendors.indexOf(savedVendor))
        adapter = buildAdapter(savedVendor)

        val ipInput = EditText(this).apply {
            hint = "IP الراوتر"
            setText(prefs.getIp().ifEmpty { detectGatewayIp() })
            textDirection = View.TEXT_DIRECTION_LTR
        }
        val userInput = EditText(this).apply {
            hint = "اسم المستخدم"
            setText(prefs.getUser())
            textDirection = View.TEXT_DIRECTION_LTR
        }
        val passInput = EditText(this).apply {
            hint = "كلمة المرور"
            inputType = InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_VARIATION_PASSWORD
            setText(prefs.getPass())
            textDirection = View.TEXT_DIRECTION_LTR
        }

        vendorSpinner.onItemSelectedListener = object : AdapterView.OnItemSelectedListener {
            override fun onItemSelected(p: AdapterView<*>?, v: View?, pos: Int, id: Long) {
                adapter = buildAdapter(vendors[pos])
            }
            override fun onNothingSelected(p: AdapterView<*>?) {}
        }

        val statusText = TextView(this).apply {
            textSize = 13f
            setPadding(0, 20, 0, 16)
        }

        val macInput = EditText(this).apply {
            hint = "MAC للحظر مثل A4:83:E7:2B:41:90"
            textDirection = View.TEXT_DIRECTION_LTR
        }
        val ssidInput = EditText(this).apply { hint = "اسم الواي فاي الجديد (SSID)" }
        val wifiPassInput = EditText(this).apply { hint = "باسورد الواي فاي الجديد" }

        val webView = WebView(this).apply {
            visibility = View.GONE
            layoutParams = LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 900)
            settings.javaScriptEnabled = true
            settings.domStorageEnabled = true
            webViewClient = WebViewClient()
        }

        val btnLogin = Button(this).apply { text = "تسجيل دخول حقيقي" }
        val btnDevices = Button(this).apply { text = "جلب الأجهزة المتصلة" }
        val btnBlockMac = Button(this).apply { text = "حظر MAC" }
        val btnUpdateWifi = Button(this).apply { text = "تحديث الواي فاي" }
        val btnReboot = Button(this).apply { text = "إعادة تشغيل الراوتر" }
        val btnOpenWeb = Button(this).apply { text = "فتح صفحة الراوتر داخل التطبيق" }

        btnLogin.setOnClickListener {
            val ip = ipInput.text.toString().trim()
            val user = userInput.text.toString().trim()
            val pass = passInput.text.toString()
            prefs.save(ip, user, pass, adapter.vendor.name)
            statusText.text = "جاري الاتصال بـ $ip..."
            scope.launch {
                val res = adapter.login(ip, user, pass)
                statusText.text = "\${res.message}\\n\${res.rawResponse.take(350)}"
            }
        }

        btnDevices.setOnClickListener {
            scope.launch {
                val res = adapter.getDevices(ipInput.text.toString().trim())
                statusText.text = "\${res.message}\\n\${res.rawResponse.take(500)}"
            }
        }

        btnBlockMac.setOnClickListener {
            val mac = macInput.text.toString().trim()
            if (mac.isEmpty()) {
                statusText.text = "أدخل عنوان MAC أولاً."
                return@setOnClickListener
            }
            scope.launch {
                val res = adapter.setMacBlocked(ipInput.text.toString().trim(), mac, true)
                statusText.text = res.message
            }
        }

        btnUpdateWifi.setOnClickListener {
            scope.launch {
                val res = adapter.updateWifi(
                    ipInput.text.toString().trim(),
                    ssidInput.text.toString().trim(),
                    wifiPassInput.text.toString(),
                    false
                )
                statusText.text = res.message
            }
        }

        btnReboot.setOnClickListener {
            scope.launch {
                val res = adapter.reboot(ipInput.text.toString().trim())
                statusText.text = res.message
            }
        }

        btnOpenWeb.setOnClickListener {
            webView.visibility = View.VISIBLE
            webView.loadUrl("http://\${ipInput.text.toString().trim()}/")
        }

        listOf(
            title, subtitle, vendorSpinner, ipInput, userInput, passInput,
            btnLogin, statusText, btnDevices,
            macInput, btnBlockMac,
            ssidInput, wifiPassInput, btnUpdateWifi,
            btnReboot, btnOpenWeb, webView
        ).forEach { box.addView(it) }

        setContentView(root)
    }

    override fun onDestroy() {
        super.onDestroy()
        scope.cancel()
    }
}
`,
  },
];
