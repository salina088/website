(()=>{"use strict";(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,"[project]/src/components/about/KeyMilestones.tsx [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "KeyMilestones",
    ()=>KeyMilestones
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$data$2f$about$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/data/about.ts [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
"use client";
;
;
function KeyMilestones() {
    _s();
    const milestones = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$data$2f$about$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["aboutData"].milestones ?? {
        badge: "Our Journey",
        title: "Key Milestones",
        subtitle: "A timeline of our growth and achievements",
        items: [
            {
                id: "company-founded",
                year: "2024",
                title: "Company Founded",
                description: "Synthbit was established with a vision to transform digital experiences."
            },
            {
                id: "first-major-client",
                year: "2025",
                title: "First Major Client",
                description: "Secured partnership with Fortune 500 company for digital transformation."
            },
            {
                id: "global-expansion",
                year: "2025",
                title: "Global Expansion",
                description: "Opened offices in Europe and Asia to serve international clients."
            },
            {
                id: "industry-recognition",
                year: "2025",
                title: "Industry Recognition",
                description: "Named 'Best Software Development Company' by Tech Weekly."
            }
        ]
    };
    const [visibleIds, setVisibleIds] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])({});
    const itemRefs = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])([]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "KeyMilestones.useEffect": ()=>{
            const observer = new IntersectionObserver({
                "KeyMilestones.useEffect": (entries)=>{
                    entries.forEach({
                        "KeyMilestones.useEffect": (entry)=>{
                            if (entry.isIntersecting) {
                                const id = entry.target.getAttribute("data-id");
                                if (id) {
                                    setVisibleIds({
                                        "KeyMilestones.useEffect": (prev)=>({
                                                ...prev,
                                                [id]: true
                                            })
                                    }["KeyMilestones.useEffect"]);
                                }
                            }
                        }
                    }["KeyMilestones.useEffect"]);
                }
            }["KeyMilestones.useEffect"], {
                threshold: 0.2
            });
            itemRefs.current.forEach({
                "KeyMilestones.useEffect": (el)=>{
                    if (el) observer.observe(el);
                }
            }["KeyMilestones.useEffect"]);
            return ({
                "KeyMilestones.useEffect": ()=>observer.disconnect()
            })["KeyMilestones.useEffect"];
        }
    }["KeyMilestones.useEffect"], []);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
        className: "relative overflow-hidden py-16 sm:py-24",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "pointer-events-none absolute top-1/2 left-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-700/15 blur-3xl"
            }, void 0, false, {
                fileName: "[project]/src/components/about/KeyMilestones.tsx",
                lineNumber: 70,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "relative z-10 mx-auto max-w-5xl px-6",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "mx-auto max-w-2xl text-center",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "inline-block rounded-full border border-violet-400/30 bg-violet-500/10 px-4 py-1 text-xs font-semibold tracking-wider text-violet-300",
                                children: milestones.badge
                            }, void 0, false, {
                                fileName: "[project]/src/components/about/KeyMilestones.tsx",
                                lineNumber: 74,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                className: "mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl",
                                children: milestones.title
                            }, void 0, false, {
                                fileName: "[project]/src/components/about/KeyMilestones.tsx",
                                lineNumber: 78,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                className: "mt-3 text-sm leading-relaxed text-slate-400 sm:text-base",
                                children: milestones.subtitle
                            }, void 0, false, {
                                fileName: "[project]/src/components/about/KeyMilestones.tsx",
                                lineNumber: 82,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/about/KeyMilestones.tsx",
                        lineNumber: 73,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "relative mt-14",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "absolute top-0 bottom-0 left-4 w-px bg-gradient-to-b from-transparent via-violet-500/50 to-transparent md:left-1/2 md:-translate-x-1/2"
                            }, void 0, false, {
                                fileName: "[project]/src/components/about/KeyMilestones.tsx",
                                lineNumber: 88,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "space-y-10",
                                children: milestones.items.map((item, index)=>{
                                    const isEven = index % 2 === 0;
                                    const isVisible = !!visibleIds[item.id];
                                    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        "data-id": item.id,
                                        ref: (el)=>{
                                            itemRefs.current[index] = el;
                                        },
                                        style: {
                                            transitionDelay: `${index * 120}ms`
                                        },
                                        className: `relative flex flex-col md:flex-row md:items-center ${isEven ? "md:justify-start" : "md:justify-end"} transition-all duration-700 ease-out ${isVisible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"}`,
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "absolute top-6 left-4 z-20 flex h-4 w-4 -translate-x-1/2 items-center justify-center md:top-1/2 md:left-1/2 md:-translate-y-1/2",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: `absolute h-6 w-6 rounded-full bg-violet-500/30 ${isVisible ? "animate-ping" : "opacity-0"}`,
                                                        style: {
                                                            animationDuration: "2.8s"
                                                        }
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/components/about/KeyMilestones.tsx",
                                                        lineNumber: 112,
                                                        columnNumber: 21
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "relative h-3 w-3 rounded-full border-2 border-violet-300 bg-[#070812] shadow-[0_0_12px_rgba(167,139,250,0.9)]"
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/components/about/KeyMilestones.tsx",
                                                        lineNumber: 118,
                                                        columnNumber: 21
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/src/components/about/KeyMilestones.tsx",
                                                lineNumber: 111,
                                                columnNumber: 19
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: `ml-11 md:ml-0 md:w-[45%] ${isEven ? "md:pr-4 md:text-right" : "md:pl-4 md:text-left"}`,
                                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "group rounded-2xl border border-violet-500/25 bg-gradient-to-b from-[#16132d] to-[#0d0e1d] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] transition duration-300 hover:-translate-y-1 hover:border-violet-400/55 hover:shadow-[0_12px_35px_rgba(124,58,237,0.22)]",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "inline-block rounded-full border border-violet-400/30 bg-violet-500/15 px-3 py-0.5 text-xs font-bold tracking-wider text-violet-300 transition group-hover:border-violet-300/60 group-hover:text-white",
                                                            children: item.year
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/components/about/KeyMilestones.tsx",
                                                            lineNumber: 127,
                                                            columnNumber: 23
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                                            className: "mt-3 text-lg font-bold text-white",
                                                            children: item.title
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/components/about/KeyMilestones.tsx",
                                                            lineNumber: 131,
                                                            columnNumber: 23
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                            className: "mt-2 text-xs leading-relaxed text-slate-400 sm:text-sm",
                                                            children: item.description
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/components/about/KeyMilestones.tsx",
                                                            lineNumber: 135,
                                                            columnNumber: 23
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/src/components/about/KeyMilestones.tsx",
                                                    lineNumber: 126,
                                                    columnNumber: 21
                                                }, this)
                                            }, void 0, false, {
                                                fileName: "[project]/src/components/about/KeyMilestones.tsx",
                                                lineNumber: 121,
                                                columnNumber: 19
                                            }, this)
                                        ]
                                    }, item.id, true, {
                                        fileName: "[project]/src/components/about/KeyMilestones.tsx",
                                        lineNumber: 96,
                                        columnNumber: 17
                                    }, this);
                                })
                            }, void 0, false, {
                                fileName: "[project]/src/components/about/KeyMilestones.tsx",
                                lineNumber: 90,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/about/KeyMilestones.tsx",
                        lineNumber: 87,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/about/KeyMilestones.tsx",
                lineNumber: 72,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/components/about/KeyMilestones.tsx",
        lineNumber: 69,
        columnNumber: 5
    }, this);
}
_s(KeyMilestones, "/Y0HlgqhbMbhm31eksGuI5JUZzg=");
_c = KeyMilestones;
var _c;
__turbopack_context__.k.register(_c, "KeyMilestones");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/data/about.ts [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "aboutData",
    ()=>aboutData
]);
const aboutData = {
    hero: {
        badge: "ABOUT SYNTHBIT",
        lineOne: "Your Strategic",
        lineTwo: "Partner in",
        highlightLine: "Digital",
        lineFour: "Transformation.",
        description: "Syntbit Technology Pvt. Ltd. is a technology company delivering innovative IT services, custom software development, AI integration, and digital solutions that help businesses improve efficiency, grow, and adapt.",
        heroImage: "/images/about/Collaborate.jpg"
    },
    features: [
        {
            id: "innovation-first",
            title: "Innovation First",
            description: "We turn bold ideas into scalable technology solutions.",
            icon: "bulb"
        },
        {
            id: "client-focused",
            title: "Client Focused",
            description: "Your goals, success and satisfaction are our priority.",
            icon: "user"
        },
        {
            id: "end-to-end-solutions",
            title: "End-to-End Solutions",
            description: "From strategy to deployment, we've got you covered.",
            icon: "gear"
        }
    ],
    overview: {
        badge: "WHO WE ARE",
        title: "Building Technology for a Smarter Tomorrow.",
        description: "Syntbit Technology Pvt. Ltd. is a team of passionate engineers, designers and problem-solvers, committed to building innovative and reliable digital solutions. We combine technology, creativity and strategy to help businesses achieve sustainable growth in a fast-changing world.",
        image: "/images/about-workspace.jpg"
    },
    goals: [
        {
            id: "mission",
            title: "Our Mission",
            description: "To deliver innovative, reliable and scalable technology solutions that create real value for our clients and communities.",
            icon: "target"
        },
        {
            id: "vision",
            title: "Our Vision",
            description: "To be a leading global technology partner, recognized for innovation, excellence and positive impact in the digital world.",
            icon: "eye"
        }
    ],
    coreValues: {
        badge: "What Drives Us",
        title: "Our Core Values",
        subtitle: "The principles that guide everything we do and every decision we make.",
        items: [
            {
                id: "innovation",
                title: "Innovation",
                description: "We constantly push boundaries and embrace cutting-edge technologies to deliver exceptional solutions.",
                icon: "bulb"
            },
            {
                id: "integrity",
                title: "Integrity",
                description: "We operate with transparency, honesty, and ethical practices in all our relationships.",
                icon: "heart"
            },
            {
                id: "security",
                title: "Security",
                description: "We prioritize the protection of your data and systems with robust security measures.",
                icon: "shield"
            },
            {
                id: "collaboration",
                title: "Collaboration",
                description: "We work closely with clients as true partners, ensuring shared success at every step.",
                icon: "users"
            }
        ]
    }
};
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
})]);})()

//# sourceMappingURL=src_0wpsslsa1q3kk._.js.map