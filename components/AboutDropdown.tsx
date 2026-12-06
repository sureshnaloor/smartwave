'use client';

import { Info, IdCard, Rocket, Mail, ChevronDown } from 'lucide-react';
import { useRouter, usePathname } from 'next/navigation';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function AboutDropdown() {
  const router = useRouter();
  const pathname = usePathname();
  const isAboutPage = pathname === '/about-smartwave' || pathname === '/about-xbeyond' || pathname === '/contact-us';

  const handleSmartwave = () => {
    router.push('/about-smartwave');
  };

  const handleXBeyond = () => {
    router.push('/about-xbeyond');
  };

  const handleContact = () => {
    router.push('/contact-us');
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={`group flex items-center gap-1.5 px-2.5 xl:px-3 py-1.5 rounded-full text-[13px] font-medium tracking-[-0.01em] whitespace-nowrap shrink-0 transition-all duration-200 focus:outline-none ${
          isAboutPage
            ? 'bg-smart-teal/15 text-teal-700 dark:text-teal-300 ring-1 ring-smart-teal/30'
            : 'text-slate-500 dark:text-slate-300/85 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-white/[0.07]'
        }`}
      >
        <Info
          className={`h-3.5 w-3.5 shrink-0 stroke-[1.75] transition-colors ${
            isAboutPage
              ? 'text-teal-600 dark:text-teal-300'
              : 'text-slate-400 dark:text-slate-400/90 group-hover:text-smart-teal'
          }`}
        />
        <span>About</span>
        <ChevronDown className="h-3 w-3 opacity-60 group-hover:opacity-100 transition-opacity" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuItem onClick={handleSmartwave} className="cursor-pointer">
          <IdCard className="mr-2 h-4 w-4" />
          <span>About Smartwave</span>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleXBeyond} className="cursor-pointer">
          <Rocket className="mr-2 h-4 w-4" />
          <span>About xBeyond</span>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleContact} className="cursor-pointer">
          <Mail className="mr-2 h-4 w-4" />
          <span>Contact</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
} 