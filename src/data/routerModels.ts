import { RouterModel, RouterModelId, HttpMethod } from '../types/router';

export const ROUTER_MODELS: RouterModel[] = [
  {
    id: 'we-hg630-v2',
    name: 'WE / Huawei HG630 V2',
    vendor: 'Huawei',
    image: '/src/assets/images/router_huawei_hg630_1798625857866.jpg',
    defaultIp: '192.168.1.1',
    defaultUser: 'admin',
    protocol: 'HTTP Web API (JSON + CSRF)',
    authMethod: 'Session Cookie + X-Requested-With + CSRF Token',
    description: 'أكثر راوترات VDSL انتشاراً في مصر. يعتمد على واجهة ويب داخلية تطلب رمز CSRF مع كل تعديل.',
    notes: 'يدعم حظر الأجهزة عبر MAC Filter وتغيير الواي فاي بسهولة، لكنه أحادي النطاق (2.4GHz فقط) ولا يدعم تحديد الجيجابايت لكل جهاز داخلياً.',
    capabilities: {
      dualBand: false,
      macFilter: true,
      qosBandwidth: false,
      nativeQuota: false,
      snmp: true,
      sshTelnet: false,
      tr069: true,
    },
    endpoints: {
      login: '/api/system/user_login',
      stats: '/api/ntwk/dslinfo',
      wifi: '/api/ntwk/wlanbasic',
      devices: '/api/system/HostInfo',
      macFilter: '/api/ntwk/wlanmacfilter',
      qos: '/api/ntwk/qos_rule',
      reboot: '/api/service/reboot.cgi',
      adminPassword: '/api/system/useraccount',
      contentType: 'application/json; charset=UTF-8',
    },
  },
  {
    id: 'zte-h168n',
    name: 'ZTE ZXHN H168N',
    vendor: 'ZTE',
    image: '/src/assets/images/router_zte_h168n_1798625857091.jpg',
    defaultIp: '192.168.1.1',
    defaultUser: 'admin',
    protocol: 'HTTP Web Forms (XML + _sessionTOKEN)',
    authMethod: 'Cookie SID + SHA256 Challenge + _sessionTOKEN',
    description: 'موديل شائع في باقات VDSL، يستخدم نماذج POST بصيغة XML ومفتاح جلسة متغير في كل صفحة.',
    notes: 'يتطلب قراءة قيمة _sessionTOKEN من الصفحة قبل إرسال أي أمر POST. يدعم تحديد السرعة الأساسي عبر QoS وباند 5GHz في الإصدارات الأحدث.',
    capabilities: {
      dualBand: true,
      macFilter: true,
      qosBandwidth: true,
      nativeQuota: false,
      snmp: true,
      sshTelnet: false,
      tr069: true,
    },
    endpoints: {
      login: '/common_page/login_lua.lua',
      stats: '/getpage.lua?pid=123&nextpage=Internet_Admin_DSLInfo_t.lp',
      wifi: '/common_page/wlan_basic_lua.lua',
      devices: '/common_page/home_AssociateDevs_lua.lua',
      macFilter: '/common_page/wlan_macfilter_lua.lua',
      qos: '/common_page/qos_bandwidth_lua.lua',
      reboot: '/common_page/dev_restart_lua.lua',
      adminPassword: '/common_page/account_mgr_lua.lua',
      contentType: 'application/x-www-form-urlencoded',
    },
  },
  {
    id: 'tplink-archer-c6',
    name: 'TP-Link Archer C6',
    vendor: 'TP-Link',
    image: '/src/assets/images/router_tplink_archer_1798625856965.jpg',
    defaultIp: '192.168.0.1',
    defaultUser: 'admin',
    protocol: 'HTTP Encrypted Form (stok + AES)',
    authMethod: 'Bearer stok Token في رابط الطلب',
    description: 'راوتر ثنائي النطاق يوفر تحكماً دقيقاً في سرعة كل جهاز (QoS) وقواعد حظر الأجهزة.',
    notes: 'يدعم 2.4GHz و5GHz مع Bandwidth Control لكل جهاز عبر عنوان MAC أو IP. عنوانه الافتراضي عادةً 192.168.0.1.',
    capabilities: {
      dualBand: true,
      macFilter: true,
      qosBandwidth: true,
      nativeQuota: false,
      snmp: false,
      sshTelnet: false,
      tr069: false,
    },
    endpoints: {
      login: '/cgi-bin/luci/;stok=/login?form=login',
      stats: '/cgi-bin/luci/;stok={TOKEN}/admin/status?form=internet',
      wifi: '/cgi-bin/luci/;stok={TOKEN}/admin/wireless?form=wireless_2g',
      devices: '/cgi-bin/luci/;stok={TOKEN}/admin/dhcps?form=client',
      macFilter: '/cgi-bin/luci/;stok={TOKEN}/admin/access_control?form=black_list',
      qos: '/cgi-bin/luci/;stok={TOKEN}/admin/qos?form=settings',
      reboot: '/cgi-bin/luci/;stok={TOKEN}/admin/system?form=reboot',
      adminPassword: '/cgi-bin/luci/;stok={TOKEN}/admin/administration?form=account',
      contentType: 'application/x-www-form-urlencoded',
    },
  },
  {
    id: 'mikrotik-routeros',
    name: 'MikroTik RouterOS',
    vendor: 'MikroTik',
    image: '/src/assets/images/router_zte_h168n_1798625857091.jpg',
    defaultIp: '192.168.88.1',
    defaultUser: 'admin',
    protocol: 'RouterOS REST API / SSH',
    authMethod: 'HTTP Basic Auth (TLS على المنفذ 443)',
    description: 'نظام احترافي يوفر API موحّد ومباشر للتحكم الكامل في السرعات وحصص الجيجابايت لكل مستخدم.',
    notes: 'يدعم Queue Simple لتحديد السرعة والحصة الشهرية تلقائياً من داخل الراوتر نفسه بدون الحاجة لخدمة في الخلفية.',
    capabilities: {
      dualBand: true,
      macFilter: true,
      qosBandwidth: true,
      nativeQuota: true,
      snmp: true,
      sshTelnet: true,
      tr069: false,
    },
    endpoints: {
      login: '/rest/system/identity',
      stats: '/rest/interface/monitor-traffic',
      wifi: '/rest/interface/wireless',
      devices: '/rest/ip/dhcp-server/lease',
      macFilter: '/rest/ip/firewall/filter',
      qos: '/rest/queue/simple',
      reboot: '/rest/system/reboot',
      adminPassword: '/rest/user/set',
      contentType: 'application/json',
    },
  },
];

export function getRouterModel(id: RouterModelId): RouterModel {
  return ROUTER_MODELS.find((m) => m.id === id) ?? ROUTER_MODELS[0];
}

export interface ProtocolGuideItem {
  name: string;
  support: string;
  pros: string;
  cons: string;
  bestFor: string;
}

export const PROTOCOL_GUIDE: ProtocolGuideItem[] = [
  {
    name: 'محاكاة المتصفح (HTTP POST / GET)',
    support: 'أغلب الراوترات المنزلية',
    pros: 'لا تحتاج إعدادات خاصة، وتتيح تنفيذ نفس ما يفعله المستخدم داخل صفحة 192.168.1.1.',
    cons: 'تتطلب كتابة مُحوّل (Adapter) مختلف لكل موديل بسبب اختلاف الـ Endpoints وصيغ الحماية.',
    bestFor: 'WE HG630 V2 وZTE H168N وTP-Link',
  },
  {
    name: 'TR-069 / CWMP',
    support: 'راوترات شركات الاتصالات',
    pros: 'بروتوكول قياسي للإدارة عن بُعد وتحديث الإعدادات ومراقبة حالة خط DSL.',
    cons: 'يكون معمولاً مقفولاً لصالح مزود الخدمة (ISP) ولا يُستخدم من تطبيق هاتف محلي.',
    bestFor: 'إدارة مزودي الخدمة (ISP ACS)',
  },
  {
    name: 'SNMP (قراءة الإحصائيات)',
    support: 'راوترات متوسطة واحترافية',
    pros: 'خفيف وسريع جداً لقراءة حجم الاستهلاك وسرعة التحميل والرفع بشكل دوري.',
    cons: 'معظم الراوترات المنزلية توقفه افتراضياً أو تسمح بالقراءة فقط دون تعديل.',
    bestFor: 'متابعة استهلاك الباقة لحظياً',
  },
  {
    name: 'REST API / SSH / Telnet',
    support: 'MikroTik وOpenWrt',
    pros: 'تحكم كامل في QoS وتحديد الجيجابايت وقواعد الجدار الناري بأوامر واضحة وموثقة.',
    cons: 'غير متاح في أغلب راوترات المنازل العادية المقفلة من الشركة المصنعة.',
    bestFor: 'تحديد السرعة والحصة بدقة من الراوتر',
  },
];

export function buildCurlSnippet(params: {
  method: HttpMethod;
  url: string;
  headers: Record<string, string>;
  payload: string;
}): string {
  const headerLines = Object.entries(params.headers)
    .map(([k, v]) => `  -H "${k}: ${v}"`)
    .join(' \\\n');
  const dataLine =
    params.method !== 'GET' && params.payload.trim().length > 0
      ? ` \\\n  -d '${params.payload.replace(/'/g, "'\\''")}'`
      : '';
  return `curl -X ${params.method} "${params.url}" \\\n${headerLines}${dataLine}`;
}

export function buildKotlinOkHttpSnippet(params: {
  model: RouterModel;
  method: HttpMethod;
  url: string;
  payload: string;
  actionLabel: string;
}): string {
  const escapedPayload = params.payload
    .replace(/\\/g, '\\\\')
    .replace(/"/g, '\\"')
    .replace(/\n/g, '\\n');

  const bodyCode =
    params.method === 'GET'
      ? ''
      : `val body = "${escapedPayload}".toRequestBody("${params.model.endpoints.contentType}".toMediaType())\n`;

  const methodCall =
    params.method === 'GET'
      ? '.get()'
      : `.${params.method.toLowerCase()}(body)`;

  return `// ${params.actionLabel} — ${params.model.name}
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody

val client = OkHttpClient.Builder()
    .cookieJar(sessionCookieJar) // يحفظ Session Cookie تلقائياً
    .build()

${bodyCode}val request = Request.Builder()
    .url("${params.url}")
    .addHeader("X-Requested-With", "XMLHttpRequest")
    .addHeader("Referer", "http://${params.model.defaultIp}/")
    ${methodCall}
    .build()

val response = client.newCall(request).execute()
val result = response.body?.string()`;
}

export const ANDROID_GATEWAY_SNIPPET = `import android.content.Context
import android.net.ConnectivityManager

fun getDefaultGatewayIp(context: Context): String? {
    val cm = context.getSystemService(Context.CONNECTIVITY_SERVICE) as ConnectivityManager
    val activeNetwork = cm.activeNetwork ?: return null
    val linkProps = cm.getLinkProperties(activeNetwork) ?: return null

    // استخراج عنوان الراوتر الافتراضي (غالباً 192.168.1.1 أو 192.168.0.1)
    return linkProps.routes
        .firstOrNull { it.isDefaultRoute && it.gateway != null }
        ?.gateway
        ?.hostAddress
}`;

export const ANDROID_ENCRYPTED_PREFS_SNIPPET = `import android.content.Context
import androidx.security.crypto.EncryptedSharedPreferences
import androidx.security.crypto.MasterKey

fun saveRouterCredentials(context: Context, ip: String, user: String, pass: String) {
    val masterKey = MasterKey.Builder(context)
        .setKeyScheme(MasterKey.KeyScheme.AES256_GCM)
        .build()

    val prefs = EncryptedSharedPreferences.create(
        context,
        "router_secure_prefs",
        masterKey,
        EncryptedSharedPreferences.PrefKeyEncryptionScheme.AES256_SIV,
        EncryptedSharedPreferences.PrefValueEncryptionScheme.AES256_GCM
    )

    prefs.edit()
        .putString("gateway_ip", ip)
        .putString("admin_user", user)
        .putString("admin_pass", pass)
        .apply()
}`;
