"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  AlertTriangle,
  CalendarClock,
  Camera,
  CheckCircle2,
  ExternalLink,
  ImagePlus,
  Link2,
  Loader2,
  Play,
  RefreshCw,
  Save,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  Undo2,
  Upload,
} from "lucide-react";
import type { AdminDropRecord } from "@/lib/admin-drops";
import { DROP_CATEGORIES, type DropCategory } from "@/lib/types";
import { SaturationBadge } from "./SaturationBadge";

interface ConfigStatus {
  geminiConfigured: boolean;
  cjConfigured: boolean;
  beehiivConfigured: boolean;
}

interface AdminOverviewData {
  live: AdminDropRecord[];
  scheduled: AdminDropRecord[];
  drafts: AdminDropRecord[];
  nextId: string;
  nextScheduleSlot: string;
  configStatus: ConfigStatus;
}

interface AdminStudioProps {
  initialData: AdminOverviewData;
}

type AdminTab = "intake" | "drafts" | "live" | "affiliates";

interface AffiliateSummaryItem {
  slug: string;
  partner: string;
  label: string;
  displayTitle?: string;
  url: string;
  matchType: string;
  isCustomized: boolean;
  source: "override" | "env" | "global_fallback" | "default";
}

interface DropAffiliateRow {
  dropId: string;
  dropTitle: string;
  status: "draft" | "scheduled" | "live";
  cjSlug: string;
  aeSlug: string;
  cj: AffiliateSummaryItem | null;
  aliexpress: AffiliateSummaryItem | null;
}

function toDatetimeLocalValue(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) {
    return new Date(Date.now() + 86400_000).toISOString().slice(0, 16);
  }
  return d.toISOString().slice(0, 16);
}

export function AdminStudio({ initialData }: AdminStudioProps) {
  const [data, setData] = useState<AdminOverviewData>(initialData);
  const [activeTab, setActiveTab] = useState<AdminTab>(
    initialData.drafts.length > 0 ? "drafts" : "intake"
  );
  const [toast, setToast] = useState<{
    type: "success" | "error" | "info";
    text: string;
  } | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  // Intake form state
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
  const [weightGrams, setWeightGrams] = useState("32");
  const [unitCost, setUnitCost] = useState("12");
  const [currency, setCurrency] = useState<"RMB" | "USD">("RMB");
  const [bundlePackSize, setBundlePackSize] = useState("3");
  const [category, setCategory] = useState<DropCategory>("Desk & EDC");
  const [hasMagnet, setHasMagnet] = useState(false);
  const [useNanoBanana, setUseNanoBanana] = useState(
    initialData.configStatus.geminiConfigured
  );
  const [studioMode, setStudioMode] = useState<
    "studio_hero" | "bundle_pack" | "in_hand_scale"
  >("studio_hero");
  const [customPhotoNote, setCustomPhotoNote] = useState("");
  const [rawNotes, setRawNotes] = useState("");
  const [cjUrl, setCjUrl] = useState("");
  const [aeUrl, setAeUrl] = useState("");
  const [submittingIntake, setSubmittingIntake] = useState(false);

  // Per-draft schedule dates & Nano Banana refinement
  const [scheduleInputs, setScheduleInputs] = useState<Record<string, string>>(
    {}
  );
  const [refineInputs, setRefineInputs] = useState<Record<string, string>>({});

  // Auto-source runner state
  const [runningAutoSource, setRunningAutoSource] = useState(false);
  const [autoSourceLog, setAutoSourceLog] = useState("");

  // Affiliate Links Manager state
  const [affiliateGlobals, setAffiliateGlobals] = useState<AffiliateSummaryItem[]>([]);
  const [affiliateDrops, setAffiliateDrops] = useState<DropAffiliateRow[]>([]);
  const [affiliateInputs, setAffiliateInputs] = useState<Record<string, string>>({});
  const [loadingAffiliates, setLoadingAffiliates] = useState(false);
  const [savingSlug, setSavingSlug] = useState<string | null>(null);

  async function loadAffiliates() {
    setLoadingAffiliates(true);
    try {
      const res = await fetch("/api/admin/affiliates", { cache: "no-store" });
      const json = await res.json();
      if (json.ok) {
        setAffiliateGlobals(json.globals ?? []);
        setAffiliateDrops(json.perDrop ?? []);
        const nextInputs: Record<string, string> = {};
        for (const g of json.globals ?? []) {
          nextInputs[g.slug] = g.url ?? "";
        }
        for (const d of json.perDrop ?? []) {
          if (d.cj?.slug) nextInputs[d.cj.slug] = d.cj.url ?? "";
          if (d.aliexpress?.slug) nextInputs[d.aliexpress.slug] = d.aliexpress.url ?? "";
        }
        setAffiliateInputs(nextInputs);
      }
    } catch {
      showToast("error", "加载推广链接列表失败。");
    } finally {
      setLoadingAffiliates(false);
    }
  }

  useEffect(() => {
    if (activeTab === "affiliates") {
      loadAffiliates();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  async function handleSaveAffiliate(slug: string, reset = false) {
    setSavingSlug(slug);
    setToast(null);
    try {
      const res = await fetch("/api/admin/affiliates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          reset
            ? { slug, reset: true }
            : { slug, url: (affiliateInputs[slug] ?? "").trim() }
        ),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        showToast("error", json.error || "保存推广链接失败。");
        return;
      }
      showToast(
        "success",
        reset
          ? `已恢复 /go/${slug} 为默认回退链接。`
          : `已保存私人推广链接 /go/${slug}，前台即刻生效！`
      );
      await loadAffiliates();
    } catch {
      showToast("error", "保存推广链接时网络出错。");
    } finally {
      setSavingSlug(null);
    }
  }

  async function refreshOverview() {
    const res = await fetch("/api/admin/drops", { cache: "no-store" });
    const json = await res.json();
    if (json.ok) {
      setData(json);
    }
  }

  function showToast(type: "success" | "error" | "info", text: string) {
    setToast({ type, text });
  }

  function handleSelectIntakePhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null;
    setPhotoFile(file);
    if (photoPreviewUrl) {
      URL.revokeObjectURL(photoPreviewUrl);
    }
    if (file) {
      setPhotoPreviewUrl(URL.createObjectURL(file));
    } else {
      setPhotoPreviewUrl(null);
    }
  }

  async function handleIntakeSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!photoFile) {
      showToast("error", "请先上传产品实拍图（JPG / PNG / WebP）。");
      return;
    }

    setSubmittingIntake(true);
    setToast(null);

    try {
      const formData = new FormData();
      formData.append("photo", photoFile);
      formData.append("weightGrams", weightGrams);
      formData.append("unitCost", unitCost);
      formData.append("currency", currency);
      formData.append("bundlePackSize", bundlePackSize);
      formData.append("category", category);
      formData.append("hasMagnet", String(hasMagnet));
      formData.append("useNanoBanana", String(useNanoBanana));
      formData.append("studioMode", studioMode);
      formData.append("customPhotoNote", customPhotoNote);
      formData.append("rawNotes", rawNotes);
      formData.append("cjUrl", cjUrl);
      formData.append("aeUrl", aeUrl);

      const res = await fetch("/api/admin/intake", {
        method: "POST",
        body: formData,
      });
      const json = await res.json();

      if (!res.ok || !json.ok) {
        showToast("error", json.error || "录入失败，请检查表单。");
        return;
      }

      const modeLabel =
        json.mode === "gemini"
          ? `Gemini AI 拆解完成（SOP 评分 ${json.sopScore}/100）`
          : "已按模板生成草稿（配置 GEMINI_API_KEY 后可启用全自动 AI 拆解）";

      const extraNote = json.rejectionReason
        ? ` ⚠ 红线预警：${json.rejectionReason}`
        : json.nanoBananaNote
        ? ` ${json.nanoBananaNote}`
        : "";

      showToast(
        json.passedSop ? "success" : "info",
        `Drop #${json.drop.id} 已存入草稿箱！${modeLabel}${extraNote}`
      );

      setRawNotes("");
      setCjUrl("");
      setAeUrl("");
      setCustomPhotoNote("");
      setPhotoFile(null);
      setPhotoPreviewUrl(null);

      await refreshOverview();
      setActiveTab("drafts");
    } catch {
      showToast("error", "网络请求失败，请检查本地开发服务日志。");
    } finally {
      setSubmittingIntake(false);
    }
  }

  async function runDraftAction(
    id: string,
    payload: Record<string, unknown>,
    successMsg: string
  ) {
    setBusyId(id);
    setToast(null);
    try {
      const res = await fetch(`/api/admin/drops/${encodeURIComponent(id)}/action`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        showToast("error", json.error || "操作失败。");
        return;
      }
      showToast("success", successMsg);
      await refreshOverview();
    } catch {
      showToast("error", "操作请求失败。");
    } finally {
      setBusyId(null);
    }
  }

  async function handleReplaceDraftPhoto(
    id: string,
    file: File,
    renderWithNanoBanana: boolean
  ) {
    setBusyId(id);
    setToast(null);
    try {
      const fd = new FormData();
      fd.append("photo", file);
      fd.append("useNanoBanana", String(renderWithNanoBanana));
      fd.append("studioMode", "studio_hero");
      if (refineInputs[id]) {
        fd.append("customRefinement", refineInputs[id]);
      }

      const res = await fetch(`/api/admin/drops/${encodeURIComponent(id)}/action`, {
        method: "POST",
        body: fd,
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        showToast("error", json.error || "上传实拍图失败。");
        return;
      }
      showToast(
        "success",
        renderWithNanoBanana
          ? `Drop #${id} 已保存实拍原图并用 Nano Banana 渲染棚拍主图！`
          : `Drop #${id} 实拍主图已更新！`
      );
      await refreshOverview();
    } catch {
      showToast("error", "上传图片失败。");
    } finally {
      setBusyId(null);
    }
  }

  async function handleRunAutoSource(dryRun: boolean) {
    setRunningAutoSource(true);
    setAutoSourceLog("");
    setToast(null);
    try {
      const res = await fetch("/api/admin/auto-source", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dryRun, limit: 3 }),
      });
      const json = await res.json();
      setAutoSourceLog(
        [json.output, json.stderr, json.error].filter(Boolean).join("\n\n")
      );
      if (res.ok && json.ok) {
        showToast(
          "success",
          dryRun
            ? "自动选品 Dry-Run 流程检查完成。"
            : "自动选品拉取完成，新草稿已写入草稿箱！"
        );
        await refreshOverview();
      } else {
        showToast("error", json.error || "自动选品脚本执行失败。");
      }
    } catch {
      showToast("error", "调用自动选品接口失败。");
    } finally {
      setRunningAutoSource(false);
    }
  }

  const parsedCostNum = Number(unitCost);
  const previewUsdCost =
    Number.isFinite(parsedCostNum) && parsedCostNum > 0
      ? currency === "RMB"
        ? (parsedCostNum / 7.2).toFixed(2)
        : parsedCostNum.toFixed(2)
      : "—";

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Header Banner */}
      <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-800">
              <ShieldCheck className="h-3.5 w-3.5" />
              Local-Only Admin · Hidden in Production
            </div>
            <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-zinc-950">
              Under200g 选品与审批工作台
            </h1>
            <p className="mt-1 text-sm text-zinc-600">
              实拍图录入 → Gemini AI 拆解 &amp; Nano Banana 棚拍重绘 → 人工审核排期 → 到点自动上线。
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={refreshOverview}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50 cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              刷新队列
            </button>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-950 px-3.5 py-2 text-xs font-medium text-white hover:bg-zinc-800"
            >
              预览前台首页
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Readiness Strip */}
        <div className="mt-5 grid gap-2.5 border-t border-zinc-100 pt-4 sm:grid-cols-4">
          <div className="rounded-xl border border-zinc-200/80 bg-zinc-50/70 px-3.5 py-2.5">
            <p className="text-[11px] text-zinc-500">Gemini AI + Nano Banana</p>
            <p
              className={`mt-0.5 text-xs font-semibold ${
                data.configStatus.geminiConfigured
                  ? "text-emerald-700"
                  : "text-amber-700"
              }`}
            >
              {data.configStatus.geminiConfigured
                ? "● 已连接 (GEMINI_API_KEY)"
                : "○ 未配置（当前为手动辅助模式）"}
            </p>
          </div>
          <div className="rounded-xl border border-zinc-200/80 bg-zinc-50/70 px-3.5 py-2.5">
            <p className="text-[11px] text-zinc-500">CJdropshipping 自动拉品</p>
            <p
              className={`mt-0.5 text-xs font-semibold ${
                data.configStatus.cjConfigured
                  ? "text-emerald-700"
                  : "text-zinc-600"
              }`}
            >
              {data.configStatus.cjConfigured
                ? "● 已连接 (CJ_API_KEY)"
                : "○ 待配置（支持 Dry-Run 演练）"}
            </p>
          </div>
          <div className="rounded-xl border border-zinc-200/80 bg-zinc-50/70 px-3.5 py-2.5">
            <p className="text-[11px] text-zinc-500">选品队列概览</p>
            <p className="mt-0.5 font-mono text-xs font-semibold text-zinc-900 tabular-nums">
              已上线 {data.live.length} · 定时 {data.scheduled.length} · 草稿{" "}
              {data.drafts.length}
            </p>
          </div>
          <div className="rounded-xl border border-zinc-200/80 bg-zinc-50/70 px-3.5 py-2.5">
            <p className="text-[11px] text-zinc-500">下个自动分配编号 &amp; 排期</p>
            <p className="mt-0.5 font-mono text-xs font-semibold text-zinc-900 tabular-nums">
              #{data.nextId} · {data.nextScheduleSlot.slice(0, 10)}
            </p>
          </div>
        </div>
      </div>

      {/* Toast Feedback */}
      {toast ? (
        <div
          className={`mt-4 flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm ${
            toast.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-950"
              : toast.type === "error"
              ? "border-red-200 bg-red-50 text-red-900"
              : "border-amber-200 bg-amber-50 text-amber-950"
          }`}
        >
          {toast.type === "success" ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
          ) : toast.type === "error" ? (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
          ) : (
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          )}
          <span className="leading-relaxed">{toast.text}</span>
        </div>
      ) : null}

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap gap-2 border-b border-zinc-200 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab("intake")}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
            activeTab === "intake"
              ? "bg-zinc-950 text-white"
              : "border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50"
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" />
          1. 新建选品（实拍录入 + AI 拆解）
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("drafts")}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
            activeTab === "drafts"
              ? "bg-zinc-950 text-white"
              : "border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50"
          }`}
        >
          <Camera className="h-3.5 w-3.5" />
          2. 草稿审核 &amp; 排期发布
          <span className="rounded-full bg-zinc-200/80 px-1.5 py-0.5 font-mono text-[10px] text-zinc-800">
            {data.drafts.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("live")}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
            activeTab === "live"
              ? "bg-zinc-950 text-white"
              : "border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50"
          }`}
        >
          <CalendarClock className="h-3.5 w-3.5" />
          3. 已上线 / 定时队列 &amp; CJ 自动选品
          <span className="rounded-full bg-zinc-200/80 px-1.5 py-0.5 font-mono text-[10px] text-zinc-800">
            {data.live.length + data.scheduled.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("affiliates")}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
            activeTab === "affiliates"
              ? "bg-zinc-950 text-white"
              : "border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50"
          }`}
        >
          <Link2 className="h-3.5 w-3.5" />
          4. 私人推广链接管理 (变现)
        </button>
      </div>

      {/* TAB 1: INTAKE STUDIO */}
      {activeTab === "intake" ? (
        <form
          onSubmit={handleIntakeSubmit}
          className="mt-6 grid gap-6 lg:grid-cols-12"
        >
          {/* Left: Real Photo Upload & Nano Banana Controls */}
          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-2xl border border-zinc-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-zinc-950">
                  第一步：上传真实产品实拍图（必填）
                </h2>
                <span className="font-mono text-[11px] text-zinc-500">
                  Drop #{data.nextId}
                </span>
              </div>
              <p className="mt-1 text-xs text-zinc-500">
                仅支持真实照片（JPG / PNG / WebP），禁止手绘/SVG 假图。
              </p>

              <label className="mt-4 flex aspect-[4/3] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-zinc-300 bg-zinc-50/70 transition-colors hover:border-zinc-500 hover:bg-zinc-100/60">
                {photoPreviewUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={photoPreviewUrl}
                    alt="Uploaded real product reference"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="px-4 text-center">
                    <ImagePlus className="mx-auto h-7 w-7 text-zinc-400" />
                    <p className="mt-2 text-xs font-medium text-zinc-700">
                      点击上传 1688 / 抖音 / 样品实拍图
                    </p>
                    <p className="mt-0.5 text-[11px] text-zinc-400">
                      支持带中文水印或杂乱背景，可交给 Nano Banana 1:1 重绘棚拍图
                    </p>
                  </div>
                )}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleSelectIntakePhoto}
                  className="hidden"
                />
              </label>

              {/* Nano Banana Options */}
              <div className="mt-4 rounded-xl border border-zinc-200 bg-zinc-50/70 p-3.5">
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={useNanoBanana}
                    onChange={(e) => setUseNanoBanana(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-zinc-300 text-zinc-950"
                  />
                  <div>
                    <p className="text-xs font-semibold text-zinc-900">
                      基于实拍图调用 Nano Banana 2.1 重绘 4:3 棚拍实物图
                    </p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-zinc-500">
                      严格保持原图外观与材质真实性，去除中文水印和杂乱背景，并保留原图供左右对比校验。
                    </p>
                  </div>
                </label>

                {useNanoBanana ? (
                  <div className="mt-3 space-y-2.5 border-t border-zinc-200/80 pt-3">
                    <div>
                      <label className="block text-[11px] font-medium text-zinc-600">
                        棚拍构图模式
                      </label>
                      <select
                        value={studioMode}
                        onChange={(e) =>
                          setStudioMode(
                            e.target.value as
                              | "studio_hero"
                              | "bundle_pack"
                              | "in_hand_scale"
                          )
                        }
                        className="mt-1 h-9 w-full rounded-lg border border-zinc-200 bg-white px-2.5 text-xs text-zinc-900"
                      >
                        <option value="studio_hero">
                          干净 4:3 棚拍单品主图（推荐）
                        </option>
                        <option value="bundle_pack">
                          Bundle 多件组合棚拍图（按下方件数生成）
                        </option>
                        <option value="in_hand_scale">
                          手持尺寸参考图（展示手掌大小）
                        </option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-zinc-600">
                        可选画面微调指令（英文或中文）
                      </label>
                      <input
                        type="text"
                        value={customPhotoNote}
                        onChange={(e) => setCustomPhotoNote(e.target.value)}
                        placeholder="例：保持半透明磨砂质感，柔和阴影"
                        className="mt-1 h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-xs text-zinc-900"
                      />
                    </div>
                    {!data.configStatus.geminiConfigured ? (
                      <p className="text-[11px] text-amber-700">
                        提示：检测到尚未配置 GEMINI_API_KEY，本次将先直接保存你的实拍原图。
                      </p>
                    ) : null}
                  </div>
                ) : null}
              </div>
            </div>
          </div>

          {/* Right: Specs, Raw Notes & Affiliate URLs */}
          <div className="space-y-4 lg:col-span-7">
            <div className="rounded-2xl border border-zinc-200 bg-white p-5 sm:p-6">
              <h2 className="text-sm font-semibold text-zinc-950">
                第二步：输入重量、成本与原始选品笔记
              </h2>
              <p className="mt-1 text-xs text-zinc-500">
                支持直接填 1688 人民币拿货价，系统自动换算为美元展示并核算 Bundle 毛利。
              </p>

              <div className="mt-4 grid gap-3.5 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-700">
                    单件克重 (g, 严格 &lt;200)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={199}
                    required
                    value={weightGrams}
                    onChange={(e) => setWeightGrams(e.target.value)}
                    className="mt-1 h-10 w-full rounded-lg border border-zinc-200 px-3 font-mono text-sm text-zinc-950"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-700">
                    单件拿货价（折合约 ${previewUsdCost}）
                  </label>
                  <div className="mt-1 flex">
                    <select
                      value={currency}
                      onChange={(e) =>
                        setCurrency(e.target.value as "RMB" | "USD")
                      }
                      className="h-10 rounded-l-lg border border-r-0 border-zinc-200 bg-zinc-50 px-2 font-mono text-xs font-semibold text-zinc-700"
                    >
                      <option value="RMB">¥ RMB</option>
                      <option value="USD">$ USD</option>
                    </select>
                    <input
                      type="number"
                      step="0.01"
                      min="0.1"
                      required
                      value={unitCost}
                      onChange={(e) => setUnitCost(e.target.value)}
                      className="h-10 w-full rounded-r-lg border border-zinc-200 px-3 font-mono text-sm text-zinc-950"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-700">
                    推荐 Bundle 件数
                  </label>
                  <input
                    type="number"
                    min={2}
                    max={6}
                    required
                    value={bundlePackSize}
                    onChange={(e) => setBundlePackSize(e.target.value)}
                    className="mt-1 h-10 w-full rounded-lg border border-zinc-200 px-3 font-mono text-sm text-zinc-950"
                  />
                </div>
              </div>

              <div className="mt-4 grid gap-3.5 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-zinc-700">
                    所属分类
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as DropCategory)}
                    className="mt-1 h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm text-zinc-950"
                  >
                    {DROP_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-end pb-1">
                  <label className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50/60 px-3 py-2 text-xs font-medium text-amber-950 cursor-pointer w-full">
                    <input
                      type="checkbox"
                      checked={hasMagnet}
                      onChange={(e) => setHasMagnet(e.target.checked)}
                      className="h-4 w-4 rounded border-amber-400"
                    />
                    <span>含弱磁铁（自动标琥珀色带磁专线提示）</span>
                  </label>
                </div>
              </div>

              <div className="mt-4">
                <label className="block text-xs font-medium text-zinc-700">
                  原始选品笔记（直接粘贴抖音/小红书爆点、玩法、声音特色或 1688 材质说明）
                </label>
                <textarea
                  rows={4}
                  required
                  value={rawNotes}
                  onChange={(e) => setRawNotes(e.target.value)}
                  placeholder="例：透明磨砂四键机械轴解压钥匙扣，抖音近7天桌搭视频点赞80万，按起来青轴声音特别脆，无电池纯塑料+机械轴，适合3件装盲盒卖给欧美办公族..."
                  className="mt-1 w-full rounded-lg border border-zinc-200 p-3 text-sm leading-relaxed text-zinc-950 placeholder:text-zinc-400"
                />
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-zinc-700">
                    CJdropshipping 单品货源链接（可选）
                  </label>
                  <input
                    type="url"
                    value={cjUrl}
                    onChange={(e) => setCjUrl(e.target.value)}
                    placeholder="https://cjdropshipping.com/product/..."
                    className="mt-1 h-9 w-full rounded-lg border border-zinc-200 px-3 text-xs text-zinc-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-700">
                    AliExpress 样品备用链接（可选）
                  </label>
                  <input
                    type="url"
                    value={aeUrl}
                    onChange={(e) => setAeUrl(e.target.value)}
                    placeholder="https://www.aliexpress.com/item/..."
                    className="mt-1 h-9 w-full rounded-lg border border-zinc-200 px-3 text-xs text-zinc-900"
                  />
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between gap-4 border-t border-zinc-100 pt-4">
                <p className="text-xs text-zinc-500">
                  生成后先进入<strong>草稿箱</strong>供人工核对外观与利润，绝不直接上线。
                </p>
                <button
                  type="submit"
                  disabled={submittingIntake}
                  className="inline-flex items-center gap-2 rounded-xl bg-zinc-950 px-5 py-2.5 text-sm font-semibold text-white hover:bg-zinc-800 disabled:opacity-60 cursor-pointer"
                >
                  {submittingIntake ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>正在生成拆解草稿...</span>
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      <span>生成草稿 &amp; 体检</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </form>
      ) : null}

      {/* TAB 2: DRAFT APPROVAL QUEUE */}
      {activeTab === "drafts" ? (
        <div className="mt-6 space-y-5">
          {data.drafts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-12 text-center">
              <p className="text-sm font-semibold text-zinc-900">
                草稿箱当前为空
              </p>
              <p className="mt-1 text-xs text-zinc-500">
                去「新建选品」上传实拍图录入新品，或在「自动选品」标签页拉取 CJ 候选品。
              </p>
            </div>
          ) : (
            data.drafts.map((rec) => {
              const { drop, validation } = rec;
              const isBusy = busyId === drop.id;
              const scheduleVal =
                scheduleInputs[drop.id] ??
                toDatetimeLocalValue(data.nextScheduleSlot);

              return (
                <div
                  key={drop.id}
                  className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xs"
                >
                  <div className="grid gap-5 p-5 lg:grid-cols-12">
                    {/* Visual Verification Column */}
                    <div className="space-y-3 lg:col-span-4">
                      <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100">
                        {rec.hasLocalHeroImage ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={drop.imageUrl}
                            alt={drop.title}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full flex-col items-center justify-center p-4 text-center">
                            <Camera className="h-7 w-7 text-amber-500" />
                            <p className="mt-2 text-xs font-semibold text-zinc-800">
                              待上传实拍主图
                            </p>
                            <p className="mt-0.5 text-[11px] text-zinc-500">
                              需补传真实产品照片（JPG/PNG/WebP）方可通过校验上线
                            </p>
                          </div>
                        )}
                        <span className="absolute left-2.5 top-2.5 rounded-md bg-zinc-950/90 px-2 py-0.5 font-mono text-xs font-semibold text-white">
                          #{drop.id}
                        </span>
                        <span className="absolute right-2.5 top-2.5 rounded-md bg-white/95 px-2 py-0.5 font-mono text-[10px] font-semibold text-zinc-700">
                          {drop.photoSource === "real_photo"
                            ? "Real Photo"
                            : "Nano Banana Ref"}
                        </span>
                      </div>

                      {/* Side-by-side original reference thumbnail when rendered via Nano Banana */}
                      {rec.hasLocalReferenceImage &&
                      drop.referenceImageUrl &&
                      drop.referenceImageUrl !== drop.imageUrl ? (
                        <div className="flex items-center gap-3 rounded-lg border border-zinc-200 bg-zinc-50 p-2">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={drop.referenceImageUrl}
                            alt="Original real reference"
                            className="h-14 w-18 shrink-0 rounded object-cover"
                          />
                          <div className="text-[11px] text-zinc-600">
                            <p className="font-semibold text-zinc-900">
                              原始实拍对照图
                            </p>
                            <p>核对上方棚拍图是否 100% 忠于实物外观。</p>
                          </div>
                        </div>
                      ) : null}

                      {/* Upload/Replace Real Photo right on draft card */}
                      <div className="flex flex-wrap gap-2">
                        <label className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-2.5 py-2 text-xs font-medium text-zinc-800 hover:bg-zinc-50">
                          <Upload className="h-3.5 w-3.5" />
                          <span>上传实拍图</span>
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            disabled={isBusy}
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                handleReplaceDraftPhoto(drop.id, file, false);
                              }
                            }}
                            className="hidden"
                          />
                        </label>

                        {data.configStatus.geminiConfigured ? (
                          <label className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-2 text-xs font-medium text-emerald-900 hover:bg-emerald-100">
                            <Sparkles className="h-3.5 w-3.5" />
                            <span>传图+棚拍重绘</span>
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              disabled={isBusy}
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  handleReplaceDraftPhoto(drop.id, file, true);
                                }
                              }}
                              className="hidden"
                            />
                          </label>
                        ) : null}
                      </div>

                      {/* Multi-turn Nano Banana refinement if reference photo exists */}
                      {data.configStatus.geminiConfigured &&
                      (rec.hasLocalReferenceImage || rec.hasLocalHeroImage) ? (
                        <div className="flex gap-1.5">
                          <input
                            type="text"
                            value={refineInputs[drop.id] ?? ""}
                            onChange={(e) =>
                              setRefineInputs((prev) => ({
                                ...prev,
                                [drop.id]: e.target.value,
                              }))
                            }
                            placeholder="棚拍微调（如：更柔和阴影 / 俯拍角度）"
                            className="h-8 flex-1 rounded-lg border border-zinc-200 px-2.5 text-[11px]"
                          />
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                              runDraftAction(
                                drop.id,
                                {
                                  action: "rerender_photo",
                                  studioMode: "studio_hero",
                                  customRefinement: refineInputs[drop.id],
                                },
                                `Drop #${drop.id} 已用 Nano Banana 重新渲染棚拍图！`
                              )
                            }
                            className="rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 text-[11px] font-medium text-zinc-800 hover:bg-zinc-100 cursor-pointer"
                          >
                            重绘
                          </button>
                        </div>
                      ) : null}
                    </div>

                    {/* Details & Approval Controls */}
                    <div className="flex flex-col justify-between lg:col-span-8">
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-md border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-xs font-medium text-zinc-700">
                              {drop.category}
                            </span>
                            <SaturationBadge level={drop.saturation} size="sm" />
                            {drop.sopScore ? (
                              <span className="rounded-md border border-zinc-200 bg-white px-2 py-0.5 font-mono text-[11px] font-semibold text-zinc-700">
                                SOP {drop.sopScore}/100
                              </span>
                            ) : null}
                            {drop.sourcingChannel ? (
                              <span className="text-[11px] text-zinc-400">
                                {drop.sourcingChannel}
                              </span>
                            ) : null}
                          </div>

                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                              validation.valid
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-red-50 text-red-700"
                            }`}
                          >
                            {validation.valid ? (
                              <>
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                体检通过 · 可发布
                              </>
                            ) : (
                              <>
                                <AlertCircle className="h-3.5 w-3.5" />
                                需补齐 {validation.errors.length} 项
                              </>
                            )}
                          </span>
                        </div>

                        <h3 className="mt-2.5 text-lg font-semibold text-zinc-950">
                          {drop.title}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-zinc-600">
                          {drop.shortSummary}
                        </p>

                        {/* Specs strip */}
                        <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl border border-zinc-100 bg-zinc-50 p-3 font-mono text-xs sm:grid-cols-4">
                          <div>
                            <span className="block font-sans text-[10px] text-zinc-500">
                              单件重 / 套装
                            </span>
                            <span className="font-semibold text-zinc-900">
                              {drop.specs.weightGrams}g /{" "}
                              {drop.specs.bundleWeightGrams}g
                            </span>
                          </div>
                          <div>
                            <span className="block font-sans text-[10px] text-zinc-500">
                              单件落地
                            </span>
                            <span className="font-semibold text-zinc-900">
                              ${drop.specs.estLandedCostUsd.toFixed(2)}
                            </span>
                          </div>
                          <div>
                            <span className="block font-sans text-[10px] text-zinc-500">
                              {drop.specs.bundlePackSize}x 售价
                            </span>
                            <span className="font-semibold text-zinc-900">
                              ${drop.specs.recommendedBundlePriceUsd.toFixed(2)}
                            </span>
                          </div>
                          <div>
                            <span className="block font-sans text-[10px] text-zinc-500">
                              预估毛利
                            </span>
                            <span className="font-semibold text-emerald-700">
                              +${drop.specs.estGrossMarginUsd.toFixed(2)}
                            </span>
                          </div>
                        </div>

                        {/* Validation Errors / Warnings */}
                        {validation.errors.length > 0 ? (
                          <ul className="mt-3 space-y-1 rounded-lg border border-red-200 bg-red-50/80 p-3 text-xs text-red-800">
                            {validation.errors.map((err) => (
                              <li key={err}>• {err}</li>
                            ))}
                          </ul>
                        ) : null}
                        {validation.warnings.length > 0 ? (
                          <ul className="mt-2 space-y-1 rounded-lg border border-amber-200 bg-amber-50/80 p-2.5 text-xs text-amber-900">
                            {validation.warnings.map((w) => (
                              <li key={w}>• {w}</li>
                            ))}
                          </ul>
                        ) : null}

                        {/* Viral Hook Preview */}
                        <div className="mt-3 rounded-lg border border-zinc-200 bg-zinc-950 p-3 font-mono text-[11px] leading-relaxed whitespace-pre-line text-zinc-200">
                          {drop.intelligence.viralHookScript}
                        </div>
                      </div>

                      {/* Approval & Scheduling Action Row */}
                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-100 pt-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <input
                            type="datetime-local"
                            value={scheduleVal}
                            onChange={(e) =>
                              setScheduleInputs((prev) => ({
                                ...prev,
                                [drop.id]: e.target.value,
                              }))
                            }
                            className="h-9 rounded-lg border border-zinc-200 px-2.5 font-mono text-xs text-zinc-800"
                          />
                          <button
                            type="button"
                            disabled={!validation.valid || isBusy}
                            onClick={() =>
                              runDraftAction(
                                drop.id,
                                {
                                  action: "approve",
                                  mode: "schedule",
                                  publishedAt: new Date(
                                    `${scheduleVal}:00Z`
                                  ).toISOString(),
                                },
                                `Drop #${drop.id} 已批准并排期至 ${scheduleVal} UTC 自动上线！`
                              )
                            }
                            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zinc-900 bg-white px-3 text-xs font-semibold text-zinc-950 hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                          >
                            <CalendarClock className="h-3.5 w-3.5" />
                            排期定时上线
                          </button>

                          <button
                            type="button"
                            disabled={!validation.valid || isBusy}
                            onClick={() =>
                              runDraftAction(
                                drop.id,
                                { action: "approve", mode: "now" },
                                `Drop #${drop.id} 已立即发布上线！`
                              )
                            }
                            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 text-xs font-semibold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                          >
                            {isBusy ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <CheckCircle2 className="h-3.5 w-3.5" />
                            )}
                            立即上线
                          </button>
                        </div>

                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            runDraftAction(
                              drop.id,
                              { action: "delete" },
                              `草稿 #${drop.id} 已删除。`
                            )
                          }
                          className="inline-flex h-9 items-center gap-1 rounded-lg border border-zinc-200 px-2.5 text-xs font-medium text-zinc-500 hover:border-red-200 hover:bg-red-50 hover:text-red-700 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          删除
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      ) : null}

      {/* TAB 3: LIVE, SCHEDULED & AUTO-SOURCING */}
      {activeTab === "live" ? (
        <div className="mt-6 space-y-8">
          {/* Scheduled Auto-Sourcing Runner Panel */}
          <section className="rounded-2xl border border-zinc-200 bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="text-base font-semibold text-zinc-950">
                  CJdropshipping 定时自动选品引擎（GitHub Actions + 本地触发）
                </h2>
                <p className="mt-1 max-w-2xl text-xs leading-relaxed text-zinc-600">
                  已配置每周一、周四自动运行的 GitHub Actions 任务（
                  <code className="rounded bg-zinc-100 px-1 py-0.5 font-mono">
                    .github/workflows/weekly-sourcing-radar.yml
                  </code>
                  ）：从 CJdropshipping 官方 API 拉取 &lt;200g 轻小新品与真实商品图 → 用 Gemini 4 按 100 分 SOP 筛选打分 → 仅写入{" "}
                  <code className="rounded bg-zinc-100 px-1 py-0.5 font-mono">
                    content/drafts/
                  </code>{" "}
                  并自动创建 PR，等待你审核后才上线。
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={runningAutoSource}
                  onClick={() => handleRunAutoSource(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-800 hover:bg-zinc-50 disabled:opacity-50 cursor-pointer"
                >
                  {runningAutoSource ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Play className="h-3.5 w-3.5" />
                  )}
                  Dry-Run 演练检查
                </button>
                <button
                  type="button"
                  disabled={runningAutoSource || !data.configStatus.cjConfigured}
                  onClick={() => handleRunAutoSource(false)}
                  title={
                    data.configStatus.cjConfigured
                      ? "从 CJ API 拉取真实新品草稿"
                      : "请先在 .env.local 配置 CJ_API_KEY"
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-950 px-3.5 py-2 text-xs font-semibold text-white hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  立即从 CJ API 拉取候选品
                </button>
              </div>
            </div>

            {autoSourceLog ? (
              <pre className="mt-4 max-h-64 overflow-auto rounded-xl bg-zinc-950 p-4 font-mono text-[11px] leading-relaxed text-zinc-200">
                {autoSourceLog}
              </pre>
            ) : null}
          </section>

          {/* Scheduled Queue */}
          <section>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-700">
              定时待发布队列 ({data.scheduled.length})
            </h2>
            {data.scheduled.length === 0 ? (
              <p className="mt-2 rounded-xl border border-dashed border-zinc-200 bg-white p-5 text-xs text-zinc-500">
                暂无未来定时排期的产品。在「草稿审核」中点击「排期定时上线」即可加入定时队列，到点自动对公网展示。
              </p>
            ) : (
              <div className="mt-3 space-y-2.5">
                {data.scheduled.map((rec) => (
                  <div
                    key={rec.drop.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/40 px-4 py-3"
                  >
                    <div>
                      <p className="text-sm font-semibold text-zinc-950">
                        <span className="mr-2 font-mono text-xs text-zinc-600">
                          #{rec.drop.id}
                        </span>
                        {rec.drop.title}
                      </p>
                      <p className="mt-0.5 font-mono text-xs text-amber-800">
                        Scheduled UTC: {rec.drop.publishedAt}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={busyId === rec.drop.id}
                      onClick={() =>
                        runDraftAction(
                          rec.drop.id,
                          { action: "unpublish" },
                          `Drop #${rec.drop.id} 已退回草稿箱。`
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 cursor-pointer"
                    >
                      <Undo2 className="h-3.5 w-3.5" />
                      退回草稿
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Live Drops */}
          <section>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-700">
              前台已上线产品 ({data.live.length})
            </h2>
            <div className="mt-3 space-y-2.5">
              {data.live.map((rec) => (
                <div
                  key={rec.drop.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white px-4 py-3"
                >
                  <div className="flex items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={rec.drop.imageUrl}
                      alt={rec.drop.title}
                      className="h-12 w-16 rounded-lg border border-zinc-200 object-cover"
                    />
                    <div>
                      <p className="text-sm font-semibold text-zinc-950">
                        <span className="mr-2 font-mono text-xs text-zinc-500">
                          #{rec.drop.id}
                        </span>
                        {rec.drop.title}
                      </p>
                      <p className="mt-0.5 font-mono text-xs text-zinc-500">
                        {rec.drop.specs.weightGrams}g · Landed $
                        {rec.drop.specs.estLandedCostUsd.toFixed(2)} · Margin +$
                        {rec.drop.specs.estGrossMarginUsd.toFixed(2)} · 短链 /
                        {rec.drop.id}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Link
                      href={`/drops/${rec.drop.slug}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-800 hover:bg-zinc-100"
                    >
                      查看详情
                      <ExternalLink className="h-3 w-3" />
                    </Link>
                    <button
                      type="button"
                      disabled={busyId === rec.drop.id}
                      onClick={() =>
                        runDraftAction(
                          rec.drop.id,
                          { action: "unpublish" },
                          `Drop #${rec.drop.id} 已下架并移回草稿箱。`
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-600 hover:bg-zinc-50 cursor-pointer"
                    >
                      <Undo2 className="h-3.5 w-3.5" />
                      下架至草稿
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      ) : null}

      {/* TAB 4: PERSONAL AFFILIATE LINKS MANAGER */}
      {activeTab === "affiliates" ? (
        <div className="mt-6 space-y-6">
          <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5 text-xs leading-relaxed text-amber-950">
            <p className="font-semibold text-sm">
              变现最佳实践（CJdropshipping + AliExpress 近似款双保险）：
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>
                <strong>第一步（全局必配）：</strong>在下方填入你的{" "}
                <code>CJdropshipping</code> 私人推广链接（<code>cj-home</code>）和{" "}
                <code>AliExpress Portals</code> 私人推广链接（<code>aliexpress-home</code>）。
                即使某个新品在 CJ 还没上架，所有商品页的 CJ 按钮也会自动跳转到你的私人推广链接（引导买家上传图片发 CJ 免费寻源请求），照样锁佣！
              </li>
              <li>
                <strong>第二步（单品提转化）：</strong>若 CJ 或 AliExpress 有<strong>同款或最接近的近似款</strong>，直接把生成的单品私人推广短链（如 <code>https://s.click.aliexpress.com/e/...</code>）填到对应 Drop 下方，转化率最高。
              </li>
            </ul>
          </div>

          {loadingAffiliates ? (
            <div className="flex items-center gap-2 rounded-2xl border border-zinc-200 bg-white p-6 text-xs text-zinc-600">
              <Loader2 className="h-4 w-4 animate-spin" />
              正在加载推广链接配置...
            </div>
          ) : (
            <>
              {/* Global Platform Links */}
              <section className="rounded-2xl border border-zinc-200 bg-white p-5 sm:p-6">
                <h2 className="text-sm font-semibold text-zinc-950">
                  全局平台私人推广链接（保存在 data/affiliate-overrides.json）
                </h2>
                <div className="mt-4 space-y-3">
                  {affiliateGlobals.map((item) => (
                    <div
                      key={item.slug}
                      className="rounded-xl border border-zinc-200 bg-zinc-50/50 p-3.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="rounded bg-zinc-900 px-2 py-0.5 font-mono text-[11px] font-semibold text-white">
                            /go/{item.slug}
                          </span>
                          <span className="text-xs font-semibold text-zinc-900">
                            {item.displayTitle || item.label}
                          </span>
                        </div>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                            item.isCustomized
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-zinc-200 text-zinc-700"
                          }`}
                        >
                          {item.isCustomized ? "已配置私人推广" : "未配置（默认官链）"}
                        </span>
                      </div>
                      <div className="mt-2.5 flex flex-col gap-2 sm:flex-row">
                        <input
                          type="url"
                          value={affiliateInputs[item.slug] ?? ""}
                          onChange={(e) =>
                            setAffiliateInputs((prev) => ({
                              ...prev,
                              [item.slug]: e.target.value,
                            }))
                          }
                          placeholder="https://..."
                          className="h-9 flex-1 rounded-lg border border-zinc-300 bg-white px-3 font-mono text-xs text-zinc-900"
                        />
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={savingSlug === item.slug}
                            onClick={() => handleSaveAffiliate(item.slug)}
                            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-zinc-950 px-3 text-xs font-semibold text-white hover:bg-zinc-800 disabled:opacity-50 cursor-pointer"
                          >
                            <Save className="h-3.5 w-3.5" />
                            保存
                          </button>
                          {item.source === "override" ? (
                            <button
                              type="button"
                              disabled={savingSlug === item.slug}
                              onClick={() => handleSaveAffiliate(item.slug, true)}
                              className="inline-flex h-9 items-center rounded-lg border border-zinc-300 bg-white px-2.5 text-xs font-medium text-zinc-600 hover:bg-zinc-100 cursor-pointer"
                            >
                              重置
                            </button>
                          ) : null}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Per-Drop CJ & AliExpress Similar-Item Affiliate Links */}
              <section className="rounded-2xl border border-zinc-200 bg-white p-5 sm:p-6">
                <h2 className="text-sm font-semibold text-zinc-950">
                  单品 CJdropshipping / AliExpress 近似款私人推广链接
                </h2>
                <p className="mt-1 text-xs text-zinc-500">
                  为每个 Drop 绑定最接近的同款/近似款推广短链；留空时会自动使用上方全局私人推广链接。
                </p>
                <div className="mt-4 space-y-4">
                  {affiliateDrops.map((row) => (
                    <div
                      key={row.dropId}
                      className="rounded-xl border border-zinc-200 p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-100 pb-2.5">
                        <p className="text-sm font-semibold text-zinc-950">
                          <span className="mr-2 font-mono text-xs text-zinc-500">
                            #{row.dropId}
                          </span>
                          {row.dropTitle}
                        </p>
                        <span
                          className={`rounded-full px-2 py-0.5 font-mono text-[11px] font-semibold uppercase ${
                            row.status === "live"
                              ? "bg-emerald-100 text-emerald-800"
                              : row.status === "scheduled"
                              ? "bg-blue-100 text-blue-800"
                              : "bg-zinc-100 text-zinc-700"
                          }`}
                        >
                          {row.status}
                        </span>
                      </div>

                      <div className="mt-3 grid gap-3 md:grid-cols-2">
                        {/* CJ Input */}
                        <div>
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-semibold text-zinc-800">
                              CJdropshipping (<code>/go/{row.cjSlug}</code>)
                            </span>
                            <span className="text-[11px] text-zinc-500">
                              {row.cj?.source === "override"
                                ? "单品推广已生效"
                                : row.cj?.source === "global_fallback"
                                ? "正使用全局 CJ 推广"
                                : "默认未锁佣"}
                            </span>
                          </div>
                          <div className="mt-1.5 flex gap-1.5">
                            <input
                              type="url"
                              value={affiliateInputs[row.cjSlug] ?? ""}
                              onChange={(e) =>
                                setAffiliateInputs((prev) => ({
                                  ...prev,
                                  [row.cjSlug]: e.target.value,
                                }))
                              }
                              placeholder="粘贴 CJ 单品/近似款私人推广链接"
                              className="h-9 flex-1 rounded-lg border border-zinc-300 bg-white px-2.5 font-mono text-xs text-zinc-900"
                            />
                            <button
                              type="button"
                              disabled={savingSlug === row.cjSlug}
                              onClick={() => handleSaveAffiliate(row.cjSlug)}
                              className="inline-flex h-9 items-center rounded-lg bg-zinc-950 px-3 text-xs font-semibold text-white hover:bg-zinc-800 cursor-pointer"
                            >
                              保存
                            </button>
                          </div>
                        </div>

                        {/* AliExpress Input */}
                        <div>
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-semibold text-zinc-800">
                              AliExpress 近似款样品 (<code>/go/{row.aeSlug}</code>)
                            </span>
                            <span className="text-[11px] text-zinc-500">
                              {row.aliexpress?.source === "override"
                                ? "单品推广已生效"
                                : row.aliexpress?.source === "global_fallback"
                                ? "正使用全局 AE 推广"
                                : "默认搜索未锁佣"}
                            </span>
                          </div>
                          <div className="mt-1.5 flex gap-1.5">
                            <input
                              type="url"
                              value={affiliateInputs[row.aeSlug] ?? ""}
                              onChange={(e) =>
                                setAffiliateInputs((prev) => ({
                                  ...prev,
                                  [row.aeSlug]: e.target.value,
                                }))
                              }
                              placeholder="粘贴 s.click.aliexpress.com 近似款推广短链"
                              className="h-9 flex-1 rounded-lg border border-zinc-300 bg-white px-2.5 font-mono text-xs text-zinc-900"
                            />
                            <button
                              type="button"
                              disabled={savingSlug === row.aeSlug}
                              onClick={() => handleSaveAffiliate(row.aeSlug)}
                              className="inline-flex h-9 items-center rounded-lg bg-zinc-950 px-3 text-xs font-semibold text-white hover:bg-zinc-800 cursor-pointer"
                            >
                              保存
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </>
          )}
        </div>
      ) : null}
    </div>
  );
}
