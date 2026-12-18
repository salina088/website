"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { ArrowUpRight, Plus } from "lucide-react";
import { formatAdminDate, useAdmin } from "../../../components/admin/context";

export default function AdminDashboardPage() {
  const { submissions } = useAdmin();

  const todayInfo = useMemo(() => {
    const now = new Date();
    return {
      date: now.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
      day: now.toLocaleDateString("en-US", { weekday: "long" }),
    };
  }, []);

  const recentActivity = useMemo(() => {
    const entries = [
      ...submissions.inquiries.map((item) => ({
        id: `inq-${item._id}`,
        title: "New project inquiry",
        sub: `${item.fullName || item.name || "Client"} • ${
          item.projectType || item.email || ""
        }`,
        date: item.createdAt,
        href: "/admin/dashboard/projects",
      })),
      ...submissions.enrollments.map((item) => ({
        id: `enr-${item._id}`,
        title: "New training enrollment",
        sub: `${item.fullName || item.name || "Student"} • ${
          item.course || item.email || ""
        }`,
        date: item.createdAt,
        href: "/admin/dashboard/enrollments",
      })),
      ...submissions.messages.map((item) => ({
        id: `msg-${item._id}`,
        title: "New contact message",
        sub: `${item.fullName || item.name || "Visitor"} • ${item.email || ""}`,
        date: item.createdAt,
        href: "/admin/dashboard/contact",
      })),
      ...submissions.applications.map((item) => ({
        id: `app-${item._id}`,
        title: "New career application",
        sub: `${item.fullName || item.name || "Applicant"} • ${
          item.roleTitle || item.email || ""
        }`,
        date: item.createdAt,
        href: "/admin/dashboard/careers",
      })),
    ];

    return entries
      .sort(
        (a, b) => new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime()
      )
      .slice(0, 6);
  }, [submissions]);

  return (
    <div className="space-y-5 min-w-0">
      <section className="rounded-2xl bg-gradient-to-r from-[#eef5fc] via-white to-[#e6f0fa] border border-[#c9dcf0] px-5 py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-medium text-[#3569a6]">Welcome back</p>
          <h1 className="text-xl font-bold text-[#10243d] mt-0.5">
            Welcome to SynthBit Admin Dashboard
          </h1>
          <p className="text-sm text-slate-600 mt-0.5 max-w-3xl">
            Manage your homepage CMS, review training enrollments, project
            inquiries, contact messages, and career applications in one place.
          </p>
        </div>
        <div className="text-left md:text-right shrink-0">
          <div className="text-xs font-semibold text-[#10243d]">
            {todayInfo.date}
          </div>
          <div className="text-xs text-slate-500">{todayInfo.day}</div>
        </div>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          {
            label: "Project Inquiries",
            value: submissions.inquiries.length,
            href: "/admin/dashboard/projects",
          },
          {
            label: "Enrollments",
            value: submissions.enrollments.length,
            href: "/admin/dashboard/enrollments",
          },
          {
            label: "Contact Messages",
            value: submissions.messages.length,
            href: "/admin/dashboard/contact",
          },
          {
            label: "Career Applications",
            value: submissions.applications.length,
            href: "/admin/dashboard/careers",
          },
        ].map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="text-left bg-white border border-slate-200 rounded-2xl p-4 hover:border-[#639CC5] transition min-w-0"
          >
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>{card.label}</span>
              <ArrowUpRight className="w-4 h-4 text-slate-400 shrink-0" />
            </div>
            <div className="text-2xl font-bold text-[#10243d] mt-1.5">
              {card.value}
            </div>
            <div className="text-[11px] text-emerald-600 mt-1">
              Live from MongoDB
            </div>
          </Link>
        ))}
      </section>

      <section className="space-y-2">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[#10243d]">Quick Actions</h2>
          <Link
            href="/admin/dashboard/home"
            className="text-xs font-medium text-[#3569a6] hover:underline"
          >
            Edit Home CMS →
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              title: "Edit Home CMS",
              desc: "Hero, partners, tracks & footer",
              href: "/admin/dashboard/home",
            },
            {
              title: "Project Inquiries",
              desc: "Review Start Project leads",
              href: "/admin/dashboard/projects",
            },
            {
              title: "Enrollments",
              desc: "Check training signups",
              href: "/admin/dashboard/enrollments",
            },
            {
              title: "Social Settings",
              desc: "Update footer links",
              href: "/admin/dashboard/settings",
            },
          ].map((qa) => (
            <Link
              key={qa.title}
              href={qa.href}
              className="flex items-start gap-3 bg-white border border-slate-200 rounded-2xl p-3.5 text-left hover:bg-slate-50 transition min-w-0"
            >
              <span className="w-8 h-8 rounded-xl bg-[#eef4fc] text-[#10243d] flex items-center justify-center shrink-0">
                <Plus className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <div className="text-sm font-semibold text-[#10243d] truncate">
                  {qa.title}
                </div>
                <div className="text-xs text-slate-500 mt-0.5 truncate">
                  {qa.desc}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-5 max-h-64 overflow-y-auto min-w-0">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-[#10243d]">
              Recent Activity
            </h2>
            <Link
              href="/admin/dashboard/projects"
              className="text-xs font-medium text-[#3569a6] hover:underline"
            >
              View All →
            </Link>
          </div>
          {recentActivity.length === 0 ? (
            <p className="text-sm text-slate-500">
              No form submissions recorded yet.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentActivity.map((act) => (
                <Link
                  key={act.id}
                  href={act.href}
                  className="w-full py-2.5 flex items-center justify-between gap-4 text-left hover:bg-slate-50 px-2 rounded-lg transition"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-[#10243d] truncate">
                      {act.title}
                    </div>
                    <div className="text-xs text-slate-500 truncate">
                      {act.sub}
                    </div>
                  </div>
                  <span className="text-xs text-slate-400 shrink-0">
                    {formatAdminDate(act.date)}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col justify-between min-w-0">
          <h2 className="text-sm font-semibold text-[#10243d] mb-2">
            Quick Links
          </h2>
          <div className="space-y-1.5 text-sm">
            {[
              { label: "Home CMS Editor", href: "/admin/dashboard/home" },
              {
                label: "Start Project Form Leads",
                href: "/admin/dashboard/projects",
              },
              {
                label: "Enroll Form Submissions",
                href: "/admin/dashboard/enrollments",
              },
              { label: "Contact Us Messages", href: "/admin/dashboard/contact" },
              {
                label: "Career Applications",
                href: "/admin/dashboard/careers",
              },
              { label: "Website Settings", href: "/admin/dashboard/settings" },
            ].map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="w-full flex items-center justify-between px-3 py-1.5 rounded-xl border border-slate-100 hover:bg-[#eef4fc] text-[#10243d] font-medium transition"
              >
                <span className="truncate">{link.label}</span>
                <span className="shrink-0 ml-2">→</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}