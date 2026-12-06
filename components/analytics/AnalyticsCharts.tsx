"use client";

import { useEffect, useRef, useState } from "react";
import * as echarts from "echarts";
import type {
  CompanyBreakdownItem,
  IndustryBreakdownItem,
  TrendPoint,
} from "@/lib/analytics";

function useIsDarkMode(): boolean {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const check = () => setIsDark(document.documentElement.classList.contains("dark"));
    check();
    const observer = new MutationObserver(check);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => observer.disconnect();
  }, []);

  return isDark;
}

function EChartBox({
  option,
  height = 300,
}: {
  option: echarts.EChartsOption;
  height?: number;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const instanceRef = useRef<echarts.ECharts | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const chart = echarts.init(containerRef.current);
    instanceRef.current = chart;

    const resizeObserver = new ResizeObserver(() => {
      chart.resize();
    });
    resizeObserver.observe(containerRef.current);

    return () => {
      resizeObserver.disconnect();
      chart.dispose();
      instanceRef.current = null;
    };
  }, []);

  useEffect(() => {
    instanceRef.current?.setOption(option, { notMerge: true });
  }, [option]);

  return <div ref={containerRef} style={{ width: "100%", height }} />;
}

export function EngagementTrendChart({ data }: { data: TrendPoint[] }) {
  const isDark = useIsDarkMode();
  const textColor = isDark ? "#94a3b8" : "#475569";
  const gridLineColor = isDark ? "rgba(148, 163, 184, 0.14)" : "rgba(148, 163, 184, 0.25)";
  const tooltipBg = isDark ? "#0f172a" : "#ffffff";
  const tooltipBorder = isDark ? "#334155" : "#e2e8f0";
  const tooltipText = isDark ? "#f8fafc" : "#0f172a";

  const option: echarts.EChartsOption = {
    tooltip: {
      trigger: "axis",
      backgroundColor: tooltipBg,
      borderColor: tooltipBorder,
      textStyle: { color: tooltipText, fontSize: 12 },
    },
    legend: {
      top: 0,
      textStyle: { color: textColor, fontSize: 12 },
    },
    grid: {
      top: 40,
      left: 12,
      right: 16,
      bottom: 8,
      containLabel: true,
    },
    xAxis: {
      type: "category",
      boundaryGap: false,
      data: data.map((d) => d.label),
      axisLabel: { color: textColor, fontSize: 11 },
      axisLine: { lineStyle: { color: gridLineColor } },
    },
    yAxis: {
      type: "value",
      minInterval: 1,
      axisLabel: { color: textColor, fontSize: 11 },
      splitLine: { lineStyle: { color: gridLineColor, type: "dashed" } },
    },
    series: [
      {
        name: "Profile Visits",
        type: "line",
        smooth: true,
        symbolSize: 6,
        data: data.map((d) => d.profileVisits),
        itemStyle: { color: "#00c2a8" },
        lineStyle: { width: 2.5, color: "#00c2a8" },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: "rgba(0, 194, 168, 0.28)" },
            { offset: 1, color: "rgba(0, 194, 168, 0.02)" },
          ]),
        },
      },
      {
        name: "Added to Wallet",
        type: "line",
        smooth: true,
        symbolSize: 6,
        data: data.map((d) => d.walletAdds),
        itemStyle: { color: "#3b82f6" },
        lineStyle: { width: 2.5, color: "#3b82f6" },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: "rgba(59, 130, 246, 0.22)" },
            { offset: 1, color: "rgba(59, 130, 246, 0.02)" },
          ]),
        },
      },
      {
        name: "Resume & Achievements",
        type: "line",
        smooth: true,
        symbolSize: 6,
        data: data.map((d) => d.resumeVisits),
        itemStyle: { color: "#8b5cf6" },
        lineStyle: { width: 2.5, color: "#8b5cf6" },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: "rgba(139, 92, 246, 0.2)" },
            { offset: 1, color: "rgba(139, 92, 246, 0.02)" },
          ]),
        },
      },
    ],
  };

  return <EChartBox option={option} height={310} />;
}

export function CompanyBreakdownChart({ data }: { data: CompanyBreakdownItem[] }) {
  const isDark = useIsDarkMode();
  const textColor = isDark ? "#cbd5e1" : "#334155";
  const gridLineColor = isDark ? "rgba(148, 163, 184, 0.14)" : "rgba(148, 163, 184, 0.25)";
  const tooltipBg = isDark ? "#0f172a" : "#ffffff";
  const tooltipBorder = isDark ? "#334155" : "#e2e8f0";
  const tooltipText = isDark ? "#f8fafc" : "#0f172a";

  const top = data.slice(0, 8).reverse();

  const option: echarts.EChartsOption = {
    tooltip: {
      trigger: "axis",
      axisPointer: { type: "shadow" },
      backgroundColor: tooltipBg,
      borderColor: tooltipBorder,
      textStyle: { color: tooltipText, fontSize: 12 },
    },
    grid: { top: 10, left: 10, right: 24, bottom: 10, containLabel: true },
    xAxis: {
      type: "value",
      minInterval: 1,
      axisLabel: { color: textColor, fontSize: 11 },
      splitLine: { lineStyle: { color: gridLineColor, type: "dashed" } },
    },
    yAxis: {
      type: "category",
      data: top.map((c) => (c.company.length > 22 ? `${c.company.slice(0, 20)}…` : c.company)),
      axisLabel: { color: textColor, fontSize: 11 },
      axisLine: { lineStyle: { color: gridLineColor } },
    },
    series: [
      {
        name: "Visits & Actions",
        type: "bar",
        barMaxWidth: 20,
        data: top.map((c) => c.visits),
        itemStyle: {
          borderRadius: [0, 6, 6, 0],
          color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
            { offset: 0, color: "#0ea5e9" },
            { offset: 1, color: "#00d4aa" },
          ]),
        },
      },
    ],
  };

  return <EChartBox option={option} height={240} />;
}

const INDUSTRY_COLORS = [
  "#00c2a8",
  "#3b82f6",
  "#8b5cf6",
  "#f59e0b",
  "#ec4899",
  "#14b8a6",
  "#6366f1",
  "#ef4444",
];

export function IndustryBreakdownChart({ data }: { data: IndustryBreakdownItem[] }) {
  const isDark = useIsDarkMode();
  const textColor = isDark ? "#cbd5e1" : "#334155";
  const tooltipBg = isDark ? "#0f172a" : "#ffffff";
  const tooltipBorder = isDark ? "#334155" : "#e2e8f0";
  const tooltipText = isDark ? "#f8fafc" : "#0f172a";

  const option: echarts.EChartsOption = {
    color: INDUSTRY_COLORS,
    tooltip: {
      trigger: "item",
      formatter: "{b}: {c} ({d}%)",
      backgroundColor: tooltipBg,
      borderColor: tooltipBorder,
      textStyle: { color: tooltipText, fontSize: 12 },
    },
    legend: {
      bottom: 0,
      textStyle: { color: textColor, fontSize: 11 },
    },
    series: [
      {
        name: "Industry",
        type: "pie",
        radius: ["45%", "72%"],
        center: ["50%", "42%"],
        avoidLabelOverlap: true,
        itemStyle: {
          borderRadius: 6,
          borderColor: isDark ? "#0f172a" : "#ffffff",
          borderWidth: 2,
        },
        label: { show: false },
        data: data.map((i) => ({ name: i.industry, value: i.visits })),
      },
    ],
  };

  return <EChartBox option={option} height={240} />;
}
