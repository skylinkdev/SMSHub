import { headers } from "next/headers";
import QRCode from "qrcode";
import CopyButton from "@/components/CopyButton";
import versionMeta from "@/public/apk/version.json";

export const dynamic = "force-dynamic";

const APK_URL = "/apk/app-release.apk";

function formatSize(bytes: number) {
  if (!bytes || Number.isNaN(bytes)) return "";
  const mb = bytes / (1024 * 1024);
  return `${mb.toFixed(1)} MB`;
}

const STEPS = [
  {
    title: "下载并安装",
    desc: "用手机浏览器打开本页，点击下载 APK，安装时允许「安装未知来源应用」。",
  },
  {
    title: "授予必要权限",
    desc: "允许短信、通知权限，并在系统设置里关闭该应用的电池优化，避免后台被系统回收。",
  },
  {
    title: "填写服务器地址",
    desc: "打开 App，粘贴下方服务器地址，点击「测试连接」，看到成功提示即完成配置。",
  },
];

const FAQ = [
  {
    q: "微信里点下载没反应？",
    a: "微信内置浏览器会拦截 APK 下载。点右上角「···」，选择「在浏览器打开」后再下载。",
  },
  {
    q: "提示「应用未安装」或解析包错误？",
    a: "多为旧版本签名不一致导致，先卸载旧版再安装。也可检查系统是否允许安装未知来源应用。",
  },
  {
    q: "后台收不到短信 / 过一段时间就断连？",
    a: "在系统设置中允许该应用自启动、后台活动，并关闭省电优化。App 内已使用前台服务常驻。",
  },
  {
    q: "升级新版本会丢配置吗？",
    a: "不会。使用同一签名覆盖安装，服务器地址、待上传队列都会保留。",
  },
];

export default async function DownloadPage() {
  const h = await headers();
  const host = h.get("host") ?? "localhost:3000";
  const forwardedProto = h.get("x-forwarded-proto")?.split(",")[0]?.trim();
  const proto =
    forwardedProto || (host.startsWith("localhost") || host.startsWith("127.") ? "http" : "https");
  const origin = `${proto}://${host}`;
  const ua = h.get("user-agent") ?? "";
  const isWeChat = /MicroMessenger/i.test(ua);
  const isIOS = /iPhone|iPad|iPod/i.test(ua);

  const qrSvg = await QRCode.toString(origin, {
    type: "svg",
    margin: 1,
    width: 208,
    errorCorrectionLevel: "M",
    color: { dark: "#0f172a", light: "#ffffff" },
  });

  const sizeText = formatSize(versionMeta.size);

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-sm font-bold text-white">
              S
            </div>
            <span className="font-semibold text-slate-900">SMSHub</span>
            <span className="hidden text-xs text-slate-400 sm:inline">安卓客户端</span>
          </div>
          <a
            href="/"
            className="text-sm text-slate-500 transition hover:text-indigo-600"
          >
            进入控制台 →
          </a>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-5 py-8 sm:py-12">
        {isWeChat && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-400 text-xs font-bold text-white">
              !
            </span>
            <p className="text-sm leading-relaxed text-amber-800">
              当前在微信内打开，无法直接下载 APK。请点击右上角「···」，选择
              <span className="font-medium">「在浏览器打开」</span>
              后重新访问本页。
            </p>
          </div>
        )}

        {/* 主卡片 */}
        <section className="grid gap-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-9 md:grid-cols-[1fr_240px]">
          <div className="flex flex-col">
            <div className="flex items-start gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg shadow-indigo-200">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.8}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-8 w-8 text-white"
                >
                  <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                </svg>
              </div>
              <div className="min-w-0">
                <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
                  SMSHub 安卓客户端
                </h1>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
                  装到手机上，短信到达后自动同步到本服务器，随时在网页端查看。
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700">
                v{versionMeta.versionName}
              </span>
              {sizeText && (
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                  {sizeText}
                </span>
              )}
              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                {versionMeta.releasedAt} 发布
              </span>
              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                Android {versionMeta.minAndroid} 及以上
              </span>
            </div>

            <div className="mt-7">
              {isIOS ? (
                <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
                  当前设备为 iOS，本客户端仅支持 Android。请用安卓手机访问本页下载。
                </div>
              ) : (
                <a
                  href={APK_URL}
                  download={`smshub-v${versionMeta.versionName}.apk`}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-medium text-white shadow-sm shadow-indigo-200 transition hover:bg-indigo-700 active:scale-[0.99]"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-4 w-4"
                  >
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <path d="M7 10l5 5 5-5" />
                    <path d="M12 15V3" />
                  </svg>
                  下载 APK{sizeText ? ` · ${sizeText}` : ""}
                </a>
              )}
              <p className="mt-3 text-xs text-slate-400">
                安装时如提示风险，属于非应用商店分发的正常提示，选择「继续安装」即可。
              </p>
            </div>
          </div>

          {/* 二维码（手机上无意义，仅在平板/桌面显示） */}
          <div className="hidden flex-col items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 p-4 md:flex">
            <div className="rounded-xl bg-white p-2 shadow-sm">
              <div
                className="h-[152px] w-[152px] [&>svg]:h-full [&>svg]:w-full"
                dangerouslySetInnerHTML={{ __html: qrSvg }}
              />
            </div>
            <p className="mt-3 text-center text-xs leading-relaxed text-slate-500">
              手机扫码
              <br />
              在浏览器中打开本页
            </p>
          </div>
        </section>

        {/* 安装步骤 */}
        <section className="mt-8">
          <h2 className="text-sm font-semibold text-slate-900">三步完成配置</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            {STEPS.map((step, i) => (
              <div
                key={step.title}
                className="rounded-2xl border border-slate-200 bg-white p-5"
              >
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 text-xs font-bold text-indigo-600">
                  {i + 1}
                </div>
                <h3 className="mt-3 text-sm font-semibold text-slate-900">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 服务器地址 */}
        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <h2 className="text-sm font-semibold text-slate-900">服务器地址</h2>
          <p className="mt-1 text-xs text-slate-500">
            在 App 首页的「服务器地址」输入框中填入以下内容：
          </p>
          <div className="mt-3 flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5">
            <code className="min-w-0 flex-1 truncate text-sm font-medium text-slate-800">
              {origin}
            </code>
            <CopyButton value={origin} />
          </div>
          <p className="mt-2 text-xs text-slate-400">
            手机与服务器需网络互通。若使用自建服务器，确保地址可被手机访问。
          </p>
        </section>

        {/* 更新说明 */}
        {versionMeta.changelog?.length > 0 && (
          <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
            <h2 className="text-sm font-semibold text-slate-900">
              v{versionMeta.versionName} 更新内容
            </h2>
            <ul className="mt-3 space-y-2">
              {versionMeta.changelog.map((item) => (
                <li key={item} className="flex items-start gap-2 text-xs text-slate-600">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-indigo-400" />
                  <span className="leading-relaxed">{item}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* FAQ */}
        <section className="mt-8">
          <h2 className="text-sm font-semibold text-slate-900">常见问题</h2>
          <div className="mt-3 divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white">
            {FAQ.map((item) => (
              <div key={item.q} className="px-5 py-4">
                <p className="text-sm font-medium text-slate-800">{item.q}</p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                  {item.a}
                </p>
              </div>
            ))}
          </div>
        </section>

        <footer className="mt-10 border-t border-slate-200 pt-6 pb-4 text-center text-xs text-slate-400">
          SMSHub · 仅供个人设备短信管理使用
        </footer>
      </main>
    </div>
  );
}
