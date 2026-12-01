import React from "react";
import Link from "next/link";
import { Card } from "./Card";
import { Icon } from "./Icon";
import { ChevronRight } from "lucide-react";

export interface TimelineEvent {
    id: string;
    title: string;
    subtitle: string;
    icon?: string;
    href?: string;
    isActive?: boolean;
    color?: string;
}

export interface TimelineWidgetProps {
    events: TimelineEvent[];
    className?: string;
}

export function TimelineWidget({ events, className = "" }: TimelineWidgetProps) {
    return (
        <Card className={`p-5 sm:p-6 border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-2xl shadow-sm ${className}`}>
            <div className="relative">
                {/* Vertical connector line */}
                <div className="absolute left-5 top-6 bottom-6 w-px bg-slate-200 dark:bg-slate-800" />

                <div className="space-y-3 relative z-10">
                    {events.map((event) => {
                        const bgColor = event.isActive
                            ? "bg-indigo-50 dark:bg-indigo-950/60"
                            : "bg-slate-100 dark:bg-slate-800";
                        const iconColor = event.isActive
                            ? "text-brand-indigo dark:text-indigo-400"
                            : "text-slate-500 dark:text-slate-400";
                        const borderColor = event.isActive
                            ? "border-brand-indigo/50 dark:border-indigo-500/50"
                            : "border-slate-200 dark:border-slate-700";

                        const content = (
                            <div className="flex items-center gap-4 group p-2 -mx-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors duration-200">
                                <div
                                    className={`w-10 h-10 rounded-full border ${borderColor} ${bgColor} flex items-center justify-center shrink-0 z-10`}
                                >
                                    <Icon name={event.icon || "event"} className={`text-[18px] ${iconColor}`} />
                                </div>

                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2">
                                        <h4
                                            className={`font-bold text-sm sm:text-base transition-colors duration-200 truncate ${
                                                event.isActive
                                                    ? "text-brand-indigo dark:text-indigo-400"
                                                    : "text-slate-900 dark:text-white group-hover:text-brand-indigo dark:group-hover:text-indigo-400"
                                            }`}
                                        >
                                            {event.title}
                                        </h4>
                                        {event.isActive && (
                                            <span className="text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/60 shrink-0">
                                                Active
                                            </span>
                                        )}
                                    </div>
                                    <span className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 block truncate mt-0.5">
                                        {event.subtitle}
                                    </span>
                                </div>

                                {event.href && (
                                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-brand-indigo dark:group-hover:text-indigo-400 shrink-0 transition-colors duration-200" />
                                )}
                            </div>
                        );

                        return (
                            <div key={event.id} className="relative">
                                {event.href ? (
                                    <Link href={event.href} className="block w-full">
                                        {content}
                                    </Link>
                                ) : (
                                    content
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>
        </Card>
    );
}
