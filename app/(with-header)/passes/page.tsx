"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { AdminPass } from "@/lib/admin/pass"; // Interface only
import {
    Search, MapPin, Calendar, Clock, Bell, User, QrCode, Users,
    Ticket, Building2, ShoppingBag, Music, PartyPopper, Briefcase,
    ChevronRight, CreditCard, Wallet, Church, Heart, UsersRound, Plus,
    FileText, Clock3
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

type Pass = Omit<AdminPass, "_id" | "createdByAdminId" | "createdAt" | "updatedAt" | "dateStart" | "dateEnd"> & {
    _id: string;
    createdByAdminId: string;
    createdAt: string;
    updatedAt: string;
    dateStart?: string;
    dateEnd?: string;
    membershipStatus?: "pending" | "approved" | "rejected" | null;
    membershipId?: string | null;
    pendingMembershipsCount?: number;
};

type CategoryType = "all" | "concerts" | "workplace" | "events" | "retail" | "access" | "community" | "temples" | "spiritual";


export default function PassesPage() {
    const router = useRouter();
    const { status } = useSession();
    const [publicPasses, setPublicPasses] = useState<Pass[]>([]);
    const [corporatePasses, setCorporatePasses] = useState<Pass[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [activeTab, setActiveTab] = useState<'upcoming' | 'available' | 'requested' | 'expired' | 'draft' | 'corporate' | 'my-passes'>('upcoming');
    const [activeCategory, setActiveCategory] = useState<CategoryType>("all");
    const [isEmployee, setIsEmployee] = useState(false);
    const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
    const [locationEnabled, setLocationEnabled] = useState(false);
    const [requestStatus, setRequestStatus] = useState<"none" | "pending" | "approved" | "rejected">("none");
    const [requestLoading, setRequestLoading] = useState(false);
    const [isPublicAdmin, setIsPublicAdmin] = useState(false);
    const [myPasses, setMyPasses] = useState<Pass[]>([]);
    const [userRole, setUserRole] = useState<string>("user");

    // Protection check
    useEffect(() => {
        if (status === "unauthenticated") {
            router.push("/auth/signin?callbackUrl=/passes");
        }
    }, [status, router]);

    // Get user's location
    useEffect(() => {
        if (status !== "authenticated") return;
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    setUserLocation({
                        lat: position.coords.latitude,
                        lng: position.coords.longitude,
                    });
                    setLocationEnabled(true);
                },
                (error) => {
                    console.log("Location access denied or unavailable", error);
                    setLocationEnabled(false);
                }
            );
        }
    }, [status]);

    // Fetch passes with filters
    useEffect(() => {
        if (status !== "authenticated") return;
        const params = new URLSearchParams();
        // ... fetch logic ...
        if (activeCategory !== "all") {
            params.append("category", activeCategory);
        }
        if (locationEnabled && userLocation) {
            params.append("lat", userLocation.lat.toString());
            params.append("lng", userLocation.lng.toString());
            params.append("radius", "500"); // Increased to 500km radius for better discovery
        }

        const url = `/api/passes${params.toString() ? `?${params.toString()}` : ""}`;

        fetch(url)
            .then((res) => res.json())
            .then((data) => {
                setPublicPasses(data.passes || []);
                setCorporatePasses(data.corporate || []);
                setIsEmployee(!!data.isEmployee);
                setIsPublicAdmin(!!data.isPublicAdmin);

                // Auto-switch to corporate tab for employees
                if (data.isEmployee && data.corporate && data.corporate.length > 0) {
                    setActiveTab('corporate');
                }
            })
            .catch((err) => {
                console.error(err);
            })
            .finally(() => setLoading(false));

        // Fetch request status
        fetch("/api/user/public-admin-request")
            .then(res => res.json())
            .then(data => {
                setRequestStatus(data.status || "none");
            })
            .catch(() => { });
    }, [activeCategory, locationEnabled, userLocation, status]);

    // Fetch my passes when isPublicAdmin changes
    useEffect(() => {
        if (isPublicAdmin) {
            fetch("/api/admin/passes")
                .then(res => res.json())
                .then(data => {
                    setMyPasses(data.passes || []);
                })
                .catch(() => { });
        }
    }, [isPublicAdmin]);

    const handleRequestAdmin = async () => {
        setRequestLoading(true);
        try {
            const res = await fetch("/api/user/public-admin-request", { method: "POST" });
            const data = await res.json();
            if (res.ok) {
                setRequestStatus("pending");
            } else {
                alert(data.error || "Failed to submit request");
            }
        } catch {
            alert("Network error");
        } finally {
            setRequestLoading(false);
        }
    };


    // Filter passes based on active tab
    const getFilteredPasses = () => {
        const now = new Date();

        switch (activeTab) {
            case 'upcoming':
                return publicPasses.filter(p =>
                    p.membershipStatus === 'approved' &&
                    (!p.dateEnd || new Date(p.dateEnd) > now)
                );
            case 'available':
                return publicPasses.filter(p =>
                    p.status === 'active' &&
                    !p.membershipStatus &&
                    (!p.dateEnd || new Date(p.dateEnd) > now)
                );
            case 'requested':
                return publicPasses.filter(p => p.membershipStatus === 'pending');
            case 'expired':
                return publicPasses.filter(p =>
                    p.membershipStatus === 'approved' &&
                    p.dateEnd && new Date(p.dateEnd) <= now
                );
            case 'draft':
                return publicPasses.filter(p => p.status === 'draft');
            case 'corporate':
                return corporatePasses;
            case 'my-passes':
                return myPasses;
            default:
                return publicPasses;
        }
    };

    const filteredView = getFilteredPasses().filter(p =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.location?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.description?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const upcomingPasses = filteredView.filter(p => p.type === 'event').sort((a, b) => {
        const da = a.dateStart ? new Date(a.dateStart).getTime() : 0;
        const db = b.dateStart ? new Date(b.dateStart).getTime() : 0;
        return da - db;
    });

    const accessPasses = filteredView.filter(p => p.type === 'access');


    const categories = [
        { icon: Ticket, label: "All Passes", value: "all" as CategoryType },
        { icon: Music, label: "Concerts", value: "concerts" as CategoryType },
        { icon: Briefcase, label: "Workplace", value: "workplace" as CategoryType },
        { icon: PartyPopper, label: "Events", value: "events" as CategoryType },
        { icon: ShoppingBag, label: "Retail", value: "retail" as CategoryType },
        { icon: Building2, label: "Access", value: "access" as CategoryType },
        { icon: UsersRound, label: "Community", value: "community" as CategoryType },
        { icon: Church, label: "Temples", value: "temples" as CategoryType },
        { icon: Heart, label: "Spiritual", value: "spiritual" as CategoryType },
    ];

    return (
        <div className="min-h-screen bg-white dark:bg-black">
            <div className="container mx-auto px-4 py-8 space-y-8">
                <section className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 p-5 md:p-6">
                    <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-5">
                        <div className="max-w-xl">
                            <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-slate-900 dark:text-white mb-2">
                                Discover your <span className="text-gradient">digital passes</span>
                            </h1>
                            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                                Access events, office buildings, and organization memberships in one place. Add them to Apple Wallet or Google Pay.
                            </p>
                            {locationEnabled && (
                                <div className="mt-3 flex items-center gap-1.5 text-xs text-smart-teal">
                                    <MapPin className="w-3.5 h-3.5" />
                                    <span>Showing passes near your location</span>
                                </div>
                            )}
                        </div>
                        <div className="flex items-center bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg h-9 px-3 w-full md:max-w-xs">
                            <Search className="w-4 h-4 text-slate-400 mr-2 shrink-0" />
                            <input
                                type="text"
                                placeholder="Search passes"
                                className="bg-transparent border-none outline-none text-sm w-full placeholder:text-slate-400 text-slate-900 dark:text-white"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-5">
                        {requestStatus === "none" && !isEmployee && (
                            <Button
                                onClick={handleRequestAdmin}
                                disabled={requestLoading}
                                className="h-9 px-3 text-sm font-medium bg-smart-teal hover:bg-smart-teal/90 text-slate-900"
                            >
                                {requestLoading ? "Submitting" : "Request admin access"}
                            </Button>
                        )}
                        {requestStatus === "pending" && (
                            <Badge variant="outline" className="border-amber-500 text-amber-600 text-xs font-medium">
                                Admin request pending
                            </Badge>
                        )}
                        {requestStatus === "rejected" && (
                            <Badge variant="outline" className="border-red-500 text-red-600 text-xs font-medium">
                                Admin request rejected
                            </Badge>
                        )}
                    </div>
                </section>



                {/* Tabs Section */}
                <section className="border-b border-slate-200 dark:border-white/10">
                    <div className="flex gap-5 overflow-x-auto">
                        {/* Corporate tab - ONLY for employees */}
                        {isEmployee && (
                            <button
                                onClick={() => setActiveTab('corporate')}
                                className={`pb-2.5 text-sm font-medium transition-colors relative whitespace-nowrap ${activeTab === 'corporate' ? 'text-smart-teal' : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'}`}
                            >
                                <span className="flex items-center gap-2">
                                    <Building2 className="w-4 h-4" />
                                    Corporate
                                </span>
                                {activeTab === 'corporate' && (
                                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-smart-teal rounded-full"></div>
                                )}
                            </button>
                        )}

                        {/* Upcoming - Approved & future-dated passes */}
                        <button
                            onClick={() => setActiveTab('upcoming')}
                            className={`pb-2.5 text-sm font-medium transition-colors relative whitespace-nowrap ${activeTab === 'upcoming' ? 'text-smart-teal' : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'}`}
                        >
                            <span className="flex items-center gap-2">
                                <Calendar className="w-4 h-4" />
                                Upcoming
                            </span>
                            {activeTab === 'upcoming' && (
                                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-smart-teal rounded-full"></div>
                            )}
                        </button>

                        {/* Available - Active passes not yet requested */}
                        <button
                            onClick={() => setActiveTab('available')}
                            className={`pb-2.5 text-sm font-medium transition-colors relative whitespace-nowrap ${activeTab === 'available' ? 'text-smart-teal' : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'}`}
                        >
                            <span className="flex items-center gap-2">
                                <Ticket className="w-4 h-4" />
                                Available
                            </span>
                            {activeTab === 'available' && (
                                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-smart-teal rounded-full"></div>
                            )}
                        </button>

                        {/* Requested - Pending approval */}
                        <button
                            onClick={() => setActiveTab('requested')}
                            className={`pb-2.5 text-sm font-medium transition-colors relative whitespace-nowrap ${activeTab === 'requested' ? 'text-smart-teal' : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'}`}
                        >
                            <span className="flex items-center gap-2">
                                <Clock className="w-4 h-4" />
                                Requested
                            </span>
                            {activeTab === 'requested' && (
                                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-smart-teal rounded-full"></div>
                            )}
                        </button>

                        {/* Expired - Past-dated approved passes */}
                        <button
                            onClick={() => setActiveTab('expired')}
                            className={`pb-2.5 text-sm font-medium transition-colors relative whitespace-nowrap ${activeTab === 'expired' ? 'text-smart-teal' : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'}`}
                        >
                            <span className="flex items-center gap-2">
                                <Clock3 className="w-4 h-4" />
                                Expired
                            </span>
                            {activeTab === 'expired' && (
                                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-smart-teal rounded-full"></div>
                            )}
                        </button>

                        {/* Draft - Draft status passes (for public admins or if user has access) */}
                        <button
                            onClick={() => setActiveTab('draft')}
                            className={`pb-2.5 text-sm font-medium transition-colors relative whitespace-nowrap ${activeTab === 'draft' ? 'text-smart-teal' : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'}`}
                        >
                            <span className="flex items-center gap-2">
                                <FileText className="w-4 h-4" />
                                Draft
                            </span>
                            {activeTab === 'draft' && (
                                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-smart-teal rounded-full"></div>
                            )}
                        </button>

                        {/* My Passes tab - ONLY for public admins */}
                        {isPublicAdmin && (
                            <button
                                onClick={() => setActiveTab('my-passes')}
                                className={`pb-2.5 text-sm font-medium transition-colors relative whitespace-nowrap ${activeTab === 'my-passes' ? 'text-smart-teal' : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'}`}
                            >
                                <span className="flex items-center gap-2">
                                    <Users className="w-4 h-4" />
                                    My Created
                                </span>
                                {activeTab === 'my-passes' && (
                                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-smart-teal rounded-full"></div>
                                )}
                            </button>
                        )}
                    </div>
                </section>


                {/* Upcoming Events Grid */}
                <section className="space-y-4">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-semibold flex items-center gap-2 text-slate-900 dark:text-white">
                            <span className="w-1 h-4 bg-smart-teal rounded-full"></span>
                            {activeTab === 'corporate' ? 'Corporate Events' :
                                activeTab === 'my-passes' ? 'My Events' :
                                    activeTab === 'upcoming' ? 'Upcoming Events' :
                                        activeTab === 'available' ? 'Available Events' :
                                            activeTab === 'requested' ? 'Requested Events' :
                                                activeTab === 'expired' ? 'Expired Events' :
                                                    activeTab === 'draft' ? 'Draft Events' : 'Events'}
                        </h2>
                        {activeTab === 'my-passes' ? (
                            <div className="flex items-center gap-4">
                                <Link href="/admin/passes/memberships" className="flex items-center h-9 px-3 bg-smart-amber text-slate-900 rounded-lg text-sm font-medium">
                                    <Users className="w-4 h-4 mr-2" /> Manage Requests
                                </Link>
                                <Link href="/admin/passes/create" className="flex items-center h-9 px-3 bg-smart-teal text-slate-900 rounded-lg text-sm font-medium">
                                    <Plus className="w-4 h-4 mr-2" /> Create New Pass
                                </Link>
                            </div>
                        ) : (
                            <Link href="#" className="hidden md:flex items-center text-sm font-medium text-smart-teal hover:underline">
                                View all <ChevronRight className="w-4 h-4 ml-1" />
                            </Link>
                        )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                        {loading ? (
                            Array.from({ length: 4 }).map((_, i) => (
                                <div key={i} className="h-64 bg-slate-50 dark:bg-white/5 rounded-xl animate-pulse border border-slate-200 dark:border-white/10"></div>
                            ))
                        ) : upcomingPasses.length > 0 ? (
                            upcomingPasses.map(pass => (
                                <PassCard key={pass._id} pass={pass} showEdit={activeTab === 'my-passes'} />
                            ))
                        ) : (
                            <div className="col-span-full py-10 flex flex-col items-center justify-center text-slate-500 border border-dashed border-slate-200 dark:border-white/10 rounded-xl bg-slate-50/60 dark:bg-white/[0.02]">
                                <Calendar className="w-8 h-8 mb-2 text-slate-300" />
                                <p className="text-sm">
                                    {activeTab === 'upcoming' ? 'No upcoming events found.' :
                                        activeTab === 'available' ? 'No available events found.' :
                                            activeTab === 'requested' ? 'No requested events found.' :
                                                activeTab === 'expired' ? 'No expired events found.' :
                                                    activeTab === 'draft' ? 'No draft events found.' :
                                                        activeTab === 'corporate' ? 'No corporate events found.' :
                                                            activeTab === 'my-passes' ? 'No events created yet.' : 'No events found.'}
                                </p>
                            </div>
                        )}
                    </div>
                </section>

                {/* Access Passes */}
                <section className="space-y-4">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-semibold flex items-center gap-2 text-slate-900 dark:text-white">
                            <span className="w-1 h-4 bg-smart-amber rounded-full"></span>
                            {activeTab === 'corporate' ? 'Corporate Access' :
                                activeTab === 'my-passes' ? 'My Access' :
                                    activeTab === 'upcoming' ? 'Upcoming Access' :
                                        activeTab === 'available' ? 'Available Access' :
                                            activeTab === 'requested' ? 'Requested Access' :
                                                activeTab === 'expired' ? 'Expired Access' :
                                                    activeTab === 'draft' ? 'Draft Access' : 'Access & Memberships'}
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {loading ? (
                            Array.from({ length: 3 }).map((_, i) => (
                                <div key={i} className="h-28 bg-slate-50 dark:bg-white/5 rounded-xl animate-pulse border border-slate-200 dark:border-white/10"></div>
                            ))
                        ) : accessPasses.length > 0 ? (
                            accessPasses.map(pass => (
                                <AccessCard key={pass._id} pass={pass} showEdit={activeTab === 'my-passes'} />
                            ))
                        ) : (
                            <div className="col-span-full py-10 flex flex-col items-center justify-center text-slate-500 border border-dashed border-slate-200 dark:border-white/10 rounded-xl bg-slate-50/60 dark:bg-white/[0.02]">
                                <CreditCard className="w-8 h-8 mb-2 text-slate-300" />
                                <p className="text-sm">
                                    {activeTab === 'upcoming' ? 'No upcoming access passes found.' :
                                        activeTab === 'available' ? 'No available access passes found.' :
                                            activeTab === 'requested' ? 'No requested access passes found.' :
                                                activeTab === 'expired' ? 'No expired access passes found.' :
                                                    activeTab === 'draft' ? 'No draft access passes found.' :
                                                        activeTab === 'corporate' ? 'No corporate access passes found.' :
                                                            activeTab === 'my-passes' ? 'No access passes created yet.' : 'No access passes found.'}
                                </p>
                            </div>
                        )}
                    </div>
                </section>
            </div>
        </div>
    );
}

function PassCard({ pass, showEdit }: { pass: Pass, showEdit?: boolean }) {
    const formattedDate = pass.dateStart ? new Date(pass.dateStart).toLocaleDateString(undefined, {
        weekday: 'short', month: 'short', day: 'numeric'
    }) : "Date TBA";

    const getMembershipBadge = () => {
        if (!pass.membershipStatus) return null;

        const badges = {
            pending: { text: "Pending Approval", color: "bg-amber-500/90" },
            approved: { text: "Approved", color: "bg-green-500/90" },
            rejected: { text: "Rejected", color: "bg-red-500/90" },
        };

        const badge = badges[pass.membershipStatus];
        return (
            <div className={`${badge.color} backdrop-blur-md px-2 py-0.5 rounded-full text-[10px] font-medium text-white`}>
                {badge.text}
            </div>
        );
    };

    return (
        <Link href={`/passes/${pass._id}`} className="group block h-full">
            <div className="h-full bg-white dark:bg-smart-charcoal/20 border border-slate-200 dark:border-white/10 group-hover:border-smart-teal rounded-xl overflow-hidden transition-colors flex flex-col relative">
                <div className="h-32 bg-slate-50 dark:bg-white/5 relative overflow-hidden">
                    <div className="absolute inset-0 bg-smart-teal/0 group-hover:bg-smart-teal/5 transition-colors duration-500"></div>

                    <div className="absolute top-4 right-4 flex gap-2 z-10">
                        {showEdit && (pass.pendingMembershipsCount || 0) > 0 && (
                            <Link
                                href="/admin/passes/memberships"
                                onClick={(e) => e.stopPropagation()}
                                className="bg-red-500 px-2 py-0.5 rounded-full text-[10px] font-medium text-white z-10"
                            >
                                {pass.pendingMembershipsCount} REQUESTS
                            </Link>
                        )}
                        {pass.status === 'draft' && (
                            <div className="bg-red-500/90 px-2 py-0.5 rounded-full text-[10px] font-medium text-white">
                                DRAFT
                            </div>
                        )}
                        {getMembershipBadge()}
                        <div className="bg-slate-900/80 px-2 py-0.5 rounded-full text-[10px] font-medium text-white capitalize">
                            {pass.type}
                        </div>
                    </div>

                    <div className="absolute inset-0 flex items-center justify-center opacity-10 group-hover:opacity-20 transition-opacity duration-500 scale-150 group-hover:scale-110">
                        <Ticket className="w-16 h-16 text-smart-teal" />
                    </div>

                    <div className="absolute bottom-0 left-0 right-0 px-3 py-2 bg-gradient-to-t from-black/60 to-transparent">
                        <p className="text-white text-xs font-medium flex items-center">
                            <Calendar className="w-3.5 h-3.5 mr-1.5 text-smart-teal" /> {formattedDate}
                        </p>
                    </div>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                    <div>
                        <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-1 line-clamp-2 leading-snug group-hover:text-smart-teal">
                            {pass.name}
                        </h3>
                        {pass.location?.name && (
                            <p className="text-xs text-slate-600 dark:text-slate-300 flex items-center">
                                <MapPin className="w-3.5 h-3.5 mr-1 text-smart-teal/70" />
                                <span className="line-clamp-1">{pass.location.name}</span>
                            </p>
                        )}
                    </div>

                    <div className="pt-3 border-t border-slate-100 dark:border-white/5 flex items-center justify-between">
                        {showEdit ? (
                            <Link
                                href={`/admin/passes/${pass._id}/edit`}
                                className="text-xs font-medium text-smart-teal hover:underline z-20"
                                onClick={(e) => e.stopPropagation()}
                            >
                                Edit
                            </Link>
                        ) : (
                            <span className="text-xs font-medium text-slate-500 group-hover:text-smart-teal">
                                {pass.membershipStatus === 'approved' ? 'View pass' : 'Get pass'}
                            </span>
                        )}
                        <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-smart-teal" />
                    </div>
                </div>
            </div>
        </Link>
    );
}

function AccessCard({ pass, showEdit }: { pass: Pass, showEdit?: boolean }) {
    return (
        <Link href={`/passes/${pass._id}`} className="group block">
            <div className="bg-white dark:bg-smart-charcoal/20 border border-slate-200 dark:border-white/10 hover:border-smart-amber rounded-xl p-4 transition-colors flex items-start gap-3 relative group/card">
                <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 flex items-center justify-center shrink-0">
                    <Building2 className="w-5 h-5 text-slate-500" />
                </div>

                <div className="flex-1">
                    <div className="flex items-center gap-2 mb-3">
                        <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300 capitalize">
                            {pass.type}
                        </span>
                        {pass.status === 'draft' && (
                            <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-medium bg-red-500/15 text-red-600">
                                DRAFT
                            </span>
                        )}
                        {showEdit && (
                            <Link
                                href={`/admin/passes/${pass._id}/edit`}
                                className="inline-block px-2 py-0.5 rounded-full text-[10px] font-medium bg-smart-teal/15 text-smart-teal z-20"
                                onClick={(e) => e.stopPropagation()}
                            >
                                Edit
                            </Link>
                        )}
                        {showEdit && (pass.pendingMembershipsCount || 0) > 0 && (
                            <Link
                                href="/admin/passes/memberships"
                                className="inline-block px-2 py-0.5 rounded-full text-[10px] font-medium bg-red-500 text-white z-20"
                                onClick={(e) => e.stopPropagation()}
                            >
                                {pass.pendingMembershipsCount} Requests
                            </Link>
                        )}
                    </div>

                    <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-1 leading-snug">
                        {pass.name}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-2 mb-3 leading-relaxed">
                        {pass.description || "Secure access membership."}
                    </p>

                    <div className="flex items-center text-xs font-medium">
                        <div className={`w-2.5 h-2.5 rounded-full mr-3 animate-pulse shadow-glow ${pass.status === 'draft' ? 'bg-smart-amber shadow-smart-amber/50' : 'bg-green-500 shadow-green-500/50'}`}></div>
                        <span className={pass.status === 'draft' ? 'text-smart-amber' : 'text-green-500'}>
                            {pass.status === 'draft' ? 'Draft' : 'Active'}
                        </span>
                    </div>
                </div>

                <ChevronRight className="w-4 h-4 text-slate-400 shrink-0 mt-1" />
            </div>
        </Link>
    );
}
