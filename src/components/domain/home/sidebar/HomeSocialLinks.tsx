import Image from 'next/image';

import { SOCIAL_ITEMS } from '@/constants/socialLinks';

function HomeSocialLinks() {
  return (
    <nav
      aria-label="피드배커 SNS"
      className="flex justify-center gap-4 rounded-lg bg-bg-default p-5"
    >
      {SOCIAL_ITEMS.map((item) => (
        <a
          key={item.href}
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex w-13 flex-col items-center gap-1.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="flex size-9 items-center justify-center rounded-full bg-gray-200 group-hover:bg-gray-300">
            <Image
              src={item.icon}
              alt=""
              width={item.sidebarWidth}
              height={item.sidebarHeight}
              unoptimized
            />
          </span>
          <span className="text-c2 text-text-default">{item.shortLabel}</span>
        </a>
      ))}
    </nav>
  );
}

export { HomeSocialLinks };
