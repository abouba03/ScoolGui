"use client";
import dynamic from "next/dynamic";
import { useTheme } from "next-themes";

const ApexChart = dynamic(() => import("react-apexcharts"), { ssr: false });

export default function DashboardDonutChart({
  series,
  labels,
}: {
  series: number[];
  labels: string[];
}) {
  const { resolvedTheme } = useTheme?.() || {};

  return (
    <div className="relative flex items-center justify-center w-full h-full min-h-[180px]">
      {/* Modern glassmorphism background ring */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-36 h-36 sm:w-44 sm:h-44 rounded-full bg-gradient-to-br from-primary/20 via-secondary/10 to-accent/10 blur-2xl opacity-70" />
      </div>
      <div className="relative z-10 w-full h-full flex items-center justify-center">
        <ApexChart
          options={{
            chart: {
              type: "donut",
              background: "transparent",
              toolbar: { show: false },
            },
            labels,
            legend: { show: false },
            dataLabels: {
              enabled: true,
              style: {
                fontWeight: 700,
                fontSize: "15px",
                colors: [resolvedTheme === "dark" ? "#fff" : "#222"],
              },
              dropShadow: {
                enabled: true,
                top: 1,
                left: 1,
                blur: 2,
                color: "#000",
                opacity: 0.15,
              },
            },
            colors: [
              "hsl(var(--primary))",
              "hsl(var(--secondary))",
              "#ef4444",
            ],
            stroke: {
              width: 3,
              colors: [resolvedTheme === "dark" ? "#23272f" : "#fff"],
              lineCap: "round",
            },
            plotOptions: {
              pie: {
                donut: {
                  size: "78%",
                  background: "transparent",
                  labels: {
                    show: true,
                    name: {
                      show: true,
                      fontSize: "1.1rem",
                      fontWeight: 700,
                      color: resolvedTheme === "dark" ? "#fff" : "#222",
                      offsetY: -8,
                    },
                    value: {
                      show: true,
                      fontSize: "1.5rem",
                      fontWeight: 700,
                      color: resolvedTheme === "dark" ? "#fff" : "#222",
                      offsetY: 8,
                    },
                    total: {
                      show: true,
                      label: "Total",
                      fontSize: "1rem",
                      fontWeight: 600,
                      color: resolvedTheme === "dark" ? "#fff" : "#222",
                      formatter: () => series.reduce((a, b) => a + b, 0).toString(),
                    },
                  },
                },
              },
            },
            tooltip: {
              enabled: true,
              style: { fontSize: "14px" },
              theme: resolvedTheme === "dark" ? "dark" : "light",
            },
            grid: { padding: { top: 0, bottom: 0, left: 0, right: 0 } },
            responsive: [
              {
                breakpoint: 640,
                options: {
                  chart: { width: 180, height: 180 },
                  plotOptions: { pie: { donut: { size: "70%" } } },
                  dataLabels: { style: { fontSize: "12px" } },
                },
              },
              {
                breakpoint: 400,
                options: {
                  chart: { width: 120, height: 120 },
                  plotOptions: { pie: { donut: { size: "60%" } } },
                  dataLabels: { style: { fontSize: "10px" } },
                },
              },
            ],
          }}
          series={series}
          type="donut"
          width="100%"
          height="220"
        />
      </div>
    </div>
  );
}
